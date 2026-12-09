import bpy, bmesh, numpy as np, sys, math, os
from mathutils import Matrix, Vector
from scipy.interpolate import PchipInterpolator
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
F0f = int(a[0]) if a else 0; F1f = int(a[1]) if len(a) > 1 else 10**9
SAMPLES = int(a[2]) if len(a) > 2 else 12
OUT = a[3] if len(a) > 3 else 'blender/out/v2/'
os.makedirs(OUT, exist_ok=True)
FPS = 24
rng = np.random.default_rng(7)

# ---------- timeline ----------
A = [3.4 + 5.0*k for k in range(5)]
F0 = 28.4; ZC = 3.5; END = F0 + 11.6
NF = int(END*FPS) + 1; F1f = min(F1f, NF-1)
SIDE = [1 if k % 2 == 0 else -1 for k in range(5)]

def sst(x): x = np.clip(x, 0, 1); return x*x*x*(x*(x*6-15)+10)
def eo3(x): x = np.clip(x, 0, 1); return 1-(1-x)**3
def eob(x, s=1.4): x = np.clip(x, 0, 1)-1; return 1+(s+1)*x**3+s*x**2

# ---------- shapes (JS coords: x right, y up, z toward viewer) ----------
def L(h): c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]; return np.array([(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4) for v in c])
P = {k: L(v) for k, v in dict(dk='1b1c20', dk2='2c2e33', kn='5a5d64', blk='0b0c0e', glass='163a4a', glass2='6fb7d6', ring='a7adb5', ceram='e8e2d6', gold='d9ad55', die1='5b2a9a', die2='1e8a8f', die3='b05a9a', bat='17191c', lab='2f333a', wht='dfe2e6', sky1='2f72d6', sky2='bfe3ff', snow='eef3f8', red='c41f2d', gld='b7893a', grey='5f6268', grey2='6c6f76').items()}
def pick(conds, vals, default):
    out = np.tile(default, (len(conds[0]), 1))
    for c, v in reversed(list(zip(conds, vals))):
        v = np.asarray(v); out = np.where(c[:, None], v if v.ndim == 2 else v[None, :], out)
    return out
def sample(bb, inside, color, target):
    lo, hi = .01, .5
    for _ in range(18):
        d = (lo+hi)/2
        g = np.stack(np.meshgrid(*[np.arange(bb[i], bb[i+3]+1e-9, d) for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
        p = g[inside(*g.T)]
        if abs(len(p)-target) < target*.03: break
        if len(p) > target: lo = d
        else: hi = d
    p = p[rng.permutation(len(p))]
    if len(p) >= target: p = p[:target]
    else: p = np.concatenate([p, p[rng.integers(0, len(p), target-len(p))]])
    return p, color(*p.T), d*.9

def lens_in(x, y, z):
    r = np.hypot(x, y)
    return (r <= 1.02) & (((r > .78) & (z > -.28) & (z < .16)) | ((r > .58) & (r <= .78) & (z > -.28) & (z < .06)) | ((r <= .58) & (z > -.12) & (z < .06+.2*(1-r*r/.34))))
def lens_c(x, y, z):
    r = np.hypot(x, y); an = np.arctan2(y, x)
    return pick([(r > .9) & (np.sin(an*48) > 0), r > .9, (r > .78) & (z > .1) & (np.abs(np.sin(an*3)) < .12), r > .78, r > .58, r < .13, (x-y > .25) & (r < .45)],
                [P['kn'], P['dk2'], P['ring'], P['dk'], P['blk'], P['blk'], P['glass2']], P['glass'])
def sens_in(x, y, z):
    m = np.maximum(abs(x), abs(y))
    return ((m <= .78) & (abs(z) <= .07)) | ((m > .78) & (abs(y) <= .9) & (abs(x) <= .78) & (abs(z) < .03) & (((x*6+10) % 1) < .55))
def sens_c(x, y, z):
    m = np.maximum(abs(x), abs(y)); k = (x+y+1)/2
    return pick([m > .78, m > .64, m > .52, k < .4, k < .7], [P['gold'], P['ceram'], P['dk'], P['die1'], P['die2']], P['die3'])
def bat_in(x, y, z):
    return ((abs(x) <= .55) & (abs(y) <= .8) & (abs(z) <= .22)) | ((y > .8) & (y < .92) & (abs(x) < .32) & (abs(z) < .07) & (((x*5+10) % 1) < .7))
def bat_c(x, y, z):
    lab = (z > .18) & (y < .45) & (y > -.25)
    return pick([y > .8, lab & (y > .28) & (x < .3), lab], [P['gold'], P['wht'], P['lab']], P['bat'])
def scr_in(x, y, z):
    return ((abs(x-.15) <= .95) & (abs(y) <= .55) & (abs(z+.22) <= .05)) | ((abs(x+.62) <= .36) & (abs(y-.2) <= .38) & (abs(z-.25) <= .05))
def scr_c(x, y, z):
    rear = z < 0
    ix = np.where(rear, (abs(x-.15) < .86) & (abs(y) < .47), (abs(x+.62) < .3) & (abs(y-.2) < .32))
    yy = np.where(rear, (y+.47)/.94, (y-.2+.32)/.64); rn = rng.random(len(x)) < .06
    return pick([~ix, rn, yy < .3, yy < .6], [P['blk'], P['snow'], P['snow'], P['sky1']], P['sky2'])
def sd_in(x, y, z):
    return (abs(z) <= .04) & (abs(x) <= .55) & (abs(y) <= .8) & ~((x > .44) & (y > .05) & (y < .3))
def sd_c(x, y, z): return pick([y > -.35], [P['red']], P['gld'])
def cam_in(x, y, z):
    W, H, rr = 1.0, .66, .16
    corner = (abs(x) > W-rr) & (abs(y) > H-rr) & (np.hypot(abs(x)-(W-rr), abs(y)-(H-rr)) > rr)
    body = (abs(x) <= W) & (abs(y) <= H) & (abs(z) <= .45) & ~corner
    return body | ((np.hypot(x-.54, y-.21) <= .56) & (z > .44) & (z < .78))
def cam_c(x, y, z):
    r = np.hypot(x-.54, y-.21); an = np.arctan2(y-.21, x-.54); ln = (z > .44) & (r < .56)
    fs = (z > .4) & (x > -.92) & (x < -.28) & (y > -.4) & (y < .52)
    return pick([ln & (r > .48) & (np.sin(an*40) > 0), ln & (r > .48), ln & (r > .32), ln & (r < .08), ln, fs & (y > .25), fs & (y > -.1), fs,
                 (z > .4) & (x > -.32) & (x < -.12) & (y < -.45) & (y > -.6), (abs(z) > .38) | (abs(x) > .95) | (abs(y) > .6)],
                [P['kn'], P['dk2'], P['dk'], P['blk'], P['glass'], P['sky2'], P['sky1'], P['snow'], P['wht'], P['grey2']], P['grey'])
SH = [sample([-1.05, -1.05, -.3, 1.05, 1.05, .32], lens_in, lens_c, 2600),
      sample([-.92, -.92, -.08, .92, .92, .08], sens_in, sens_c, 2600),
      sample([-.6, -.85, -.25, .6, .95, .25], bat_in, bat_c, 2600),
      sample([-1.1, -.65, -.35, 1.1, .75, .35], scr_in, scr_c, 2600),
      sample([-.62, -.85, -.05, .62, .85, .05], sd_in, sd_c, 2200)]
FIN = sample([-1.05, -.72, -.5, 1.05, .72, .85], cam_in, cam_c, 3200)
NP, NPRE = 2600, 700; N = NP + NPRE
RIP_O = [np.array([1.3, .9, .6]), np.array([-1.0, 1.0, .5]), np.array([.7, 1.0, .5]), np.array([-1.3, .8, .5]), np.array([.7, 1.0, .3])]
RIP_O = [o*np.array([SIDE[k], 1, 1]) for k, o in enumerate(RIP_O)]
RIP_F = np.array([-1.2, .9, 1.0])

J2B = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)
def rot_x(t): c, s = np.cos(t), np.sin(t); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rot_y(t): c, s = np.cos(t), np.sin(t); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])

def part_frame(k, t):
    a = t-A[k]; sd = SIDE[k]; e = np.clip((a-4.4)/1.15, 0, 1)**2
    C = np.array([sd*1.7 + sd*.7*e, .9*(1-sst(a/3.2)), .05-6.8*e])
    yaw = -sd*.38+.14*np.sin(.45*t+k)+sd*.5*e; pitch = .22+.05*np.sin(.37*t)+1.0*e
    return C, J2B @ rot_y(yaw) @ rot_x(pitch), 1.3
def fin_frame(t):
    h = sst((t-F0-7.0)/4.6)
    yaw = -.5+.38*h+.04*np.sin(.5*t); pitch = .14-.04*h
    return np.array([0, 0, ZC]), J2B @ rot_y(yaw) @ rot_x(pitch), 1.3

# per-cube randoms
AX = rng.normal(size=(N, 3)); AX /= np.linalg.norm(AX, axis=1, keepdims=True); SP = rng.uniform(.6, 1.4, N); PH = rng.uniform(0, 6.28, N)
C1 = rng.normal(size=(N, 3)); C2 = rng.normal(size=(N, 3))
PRE_P = np.stack([rng.uniform(-13, -3, NPRE), rng.uniform(-1, 4, NPRE), rng.uniform(-2.3, 2.3, NPRE)], 1); PRE_S = rng.uniform(.022, .05, NPRE)
PRE_C = np.tile(rng.uniform(.25, .6, (NPRE, 1)), (1, 3))*np.array([1, .97, .93])
Q = []
for k in range(5):
    p = SH[k][0]; key = -SIDE[k]*p[:, 0]+rng.uniform(0, .5, len(p)); Q.append(np.argsort(np.argsort(key))/len(p))
# finale streams: assign target sectors
fp = FIN[0]; ang = np.arctan2(fp[:, 1], fp[:, 0]); order = np.argsort(ang); M = 640
STREAM_T = [order[s*M:(s+1)*M] for s in range(5)]
STREAM_T = [st[np.argsort(-np.hypot(fp[st, 0], fp[st, 1]))] for st in STREAM_T]
STREAM_C = [SH[s][1][rng.integers(0, len(SH[s][1]), M)] for s in range(5)]
OFF = rng.normal(size=(5*M, 3))*np.array([.22, .22, .16])
FPHI = [s*2*np.pi/5 for s in range(5)]

def rodrigues(ax, ang):
    c, s = np.cos(ang)[:, None, None], np.sin(ang)[:, None, None]
    K = np.zeros((len(ax), 3, 3)); K[:, 0, 1] = -ax[:, 2]; K[:, 0, 2] = ax[:, 1]; K[:, 1, 0] = ax[:, 2]; K[:, 1, 2] = -ax[:, 0]; K[:, 2, 0] = -ax[:, 1]; K[:, 2, 1] = ax[:, 0]
    I = np.eye(3)[None]; return I + s*K + (1-c)*(K @ K)
def euler(Mt):
    y = np.arcsin(np.clip(-Mt[:, 2, 0], -1, 1)); x = np.arctan2(Mt[:, 2, 1], Mt[:, 2, 2]); z = np.arctan2(Mt[:, 1, 0], Mt[:, 0, 0])
    return np.stack([x, y, z], 1)
def bez(p0, p1, p2, p3, u):
    u = u[:, None]; v = 1-u; return v**3*p0+3*v*v*u*p1+3*v*u*u*p2+u**3*p3

def ripple(r, d):
    diff = r-d; return 1-sst(diff/.14), np.exp(-(diff/.1)**2)

def lead(s, tau):
    tp = tau-F0; th = FPHI[s]+2.1*tp; R = 1.5+.3*np.sin(tp+s)
    H = np.stack([R*np.cos(th), R*np.sin(th), -9+(ZC-.2+9)*eo3(tp/3.6)], 1)
    aa = 1.45*tp+FPHI[s]; sg = 1 if s % 2 else -1
    W = np.stack([2.5*np.sin(aa), 1.0*np.cos(aa+s), ZC+.95*sg*np.sin(2*aa)], 1)
    w = sst((tp-2.8)/1.4)[:, None]; return H*(1-w)+W*w

def state(t):
    pos = np.zeros((N, 3)); eul = np.zeros((N, 3)); scl = np.zeros(N); col = np.full((N, 3), .4)
    # pre field: tiny cubes sliding right behind "DJI presents"
    if t < 5:
        i = slice(NP, N); p = PRE_P.copy(); p[:, 0] += 1.6*t; p[:, 2] += .12*np.sin(.6*t+PH[i])
        pos[i] = p; scl[i] = PRE_S*(1-sst((t-3.3)/1.3)); col[i] = PRE_C
        eul[i] = euler(rodrigues(AX[i], SP[i]*t*1.5))
    active = [k for k in range(5) if A[k] <= t < A[k]+3.6]
    if active:
        k = active[0]; pl, cl, sz = SH[k]; n = len(pl); a = t-A[k]; sd = SIDE[k]
        C, Rf, sc = part_frame(k, t); T = C+(sc*pl) @ Rf.T
        S = np.array([sd*8.5, .4, -.3])+np.stack([np.zeros(n), rng.normal(0, .0001, n), np.zeros(n)], 1)
        S = S+C1[:n]*np.array([.15, .5, .35])
        p = np.clip((t-(A[k]+1.4*Q[k]))/1.3, 0, 1); u = eo3(p)
        P1 = S+np.array([-sd*3.0, 0, .9])+C1[:n]*np.array([.6, 1.2, .9])
        P2 = T+np.array([sd*1.6, 0, 0])+C2[:n]*np.array([.6, 1.0, 1.0])
        x = bez(S, P1, P2, T, u)
        fl = (np.sin(np.pi*p)*.3)[:, None]
        x = x+fl*np.stack([np.sin(x[:, 2]*1.7+t*1.3+PH[:n]), np.sin(x[:, 0]*1.9+t*1.1), np.cos(x[:, 0]*1.5+t*.9+PH[:n])], 1)
        r = (a-2.5)/.85*3.2; sh, bump = ripple(r, np.linalg.norm(pl-RIP_O[k], axis=1))
        x = x+bump[:, None]*.14*(Rf @ np.array([0, 0, 1.0]))
        pos[:n] = x; scl[:n] = sz*sc*np.clip(p*8, 0, 1)*sh*(p > 0)
        col[:n] = .42*(1-sst((p-.25)/.6))[:, None]+cl*sst((p-.25)/.6)[:, None]
        Rt = rodrigues(AX[:n], (1-u)*7*SP[:n]); eul[:n] = euler(Rf[None] @ Rt)
    if t >= F0-1:
        n = 5*M; Tf_c, Rf, sc = fin_frame(t)
        for s in range(5):
            sl = slice(s*M, (s+1)*M); j = np.arange(M); lam = 1.7*j/M
            base = lead(s, t-lam); tp = t-lam-F0; o = OFF[sl]; ca, sa = np.cos(2.4*tp), np.sin(2.4*tp)
            sp = base+np.stack([o[:, 0]*ca-o[:, 1]*sa, o[:, 0]*sa+o[:, 1]*ca, o[:, 2]], 1)
            tg = Tf_c+(sc*FIN[0][STREAM_T[s]]) @ Rf.T
            cj = F0+6.0+.95*j/M+.12*s; p = np.clip((t-cj)/.85, 0, 1); u = eob(p, 1.5)
            x = sp+(tg-sp)*u[:, None]
            rr = (t-(F0+7.6))/1.0*3.2; sh, bump = ripple(rr, np.linalg.norm(FIN[0][STREAM_T[s]]-RIP_F, axis=1))
            x = x+bump[:, None]*.14*(Rf @ np.array([0, 0, 1.0]))
            pos[sl] = x; scl[sl] = FIN[2]*sc*sh*(1+.25*(1-sst(p*2)))
            cc = sst((p-.1)/.8)[:, None]; col[sl] = STREAM_C[s]*(1-cc)+FIN[1][STREAM_T[s]]*cc
            uu = np.clip(u, 0, 1); Rt = rodrigues(AX[sl], (1-uu)*SP[sl]*t*3.0); eul[sl] = euler(Rf[None] @ Rt)
    return pos, eul, scl, col

# camera path (pchip, Blender coords)
ck = [(0, (0, -9.4, 0), (0, 0, 0))]
for k in range(5):
    sd = SIDE[k]; ck += [(A[k]+2.0, (sd*.55, -9.3, .15), (sd*.5, 0, .05)), (A[k]+4.3, (sd*.35, -9.0, .1), (sd*.45, 0, 0))]
ck += [(F0-.6, (0, -9.6, -.5), (0, 0, -1.4)), (F0+1.6, (.3, -9.6, .2), (0, 0, .6)), (F0+3.6, (.8, -9.4, 3.2), (0, 0, ZC)),
       (F0+5.4, (-1.3, -9.1, 3.9), (0, 0, ZC)), (F0+7.2, (.5, -8.8, 3.7), (0, 0, ZC)), (END, (.15, -6.4, 3.68), (.05, 0, ZC-.05))]
ct = np.array([c[0] for c in ck]); CP = PchipInterpolator(ct, np.array([c[1] for c in ck])); CT = PchipInterpolator(ct, np.array([c[2] for c in ck]))

# ---------- Blender scene ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc_ = bpy.context.scene
sc_.render.engine = 'CYCLES'; sc_.cycles.device = 'CPU'; sc_.cycles.samples = SAMPLES
sc_.cycles.use_adaptive_sampling = True; sc_.cycles.adaptive_threshold = .03; sc_.cycles.use_denoising = True
sc_.cycles.max_bounces = 6; sc_.cycles.glossy_bounces = 4; sc_.cycles.diffuse_bounces = 2; sc_.cycles.transparent_max_bounces = 8
sc_.render.resolution_x, sc_.render.resolution_y = 1280, 720; sc_.render.fps = FPS
sc_.render.use_motion_blur = True; sc_.render.motion_blur_shutter = .5
sc_.view_settings.view_transform = 'AgX'
try: sc_.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc_.render.image_settings.file_format = 'PNG'; sc_.render.image_settings.color_depth = '16'
w = bpy.data.worlds.new('w'); sc_.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)

before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath='blender/action6.glb'); new = set(bpy.data.objects)-before
IMG = bpy.data.images.get('front'); UVB = None
for o in new:
    if o.type == 'MESH':
        ids = [i for i, sl in enumerate(o.material_slots) if sl.material and sl.material.name == 'screen']
        if ids and o.data.uv_layers:
            uv = o.data.uv_layers.active.data; pts = [uv[li].uv[:] for p in o.data.polygons if p.material_index in ids for li in p.loop_indices]
            if pts: xs, ys = zip(*pts); UVB = (min(xs), min(ys), max(xs), max(ys))
print('UVB', UVB)
print('IMG', IMG and IMG.name, IMG and tuple(IMG.size))
def mat(name, base, metal=0., rough=.4, coat=0., emis=None, es=0., thin=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .05
    if emis is not None: b.inputs['Emission Color'].default_value = (*emis, 1); b.inputs['Emission Strength'].default_value = es
    if thin: b.inputs['Thin Film Thickness'].default_value = thin; b.inputs['Thin Film IOR'].default_value = 1.45
    return m
RIPV = {}
def wrap(m, root, origin, key):
    nt = m.node_tree; out = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]; src = out.inputs['Surface'].links[0].from_socket
    N_ = nt.nodes.new; Lk = nt.links.new
    tc = N_('ShaderNodeTexCoord'); tc.object = root
    vs = N_('ShaderNodeVectorMath'); vs.operation = 'SUBTRACT'; vs.inputs[1].default_value = tuple(origin); Lk(tc.outputs['Object'], vs.inputs[0])
    ln = N_('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; Lk(vs.outputs[0], ln.inputs[0])
    rv = N_('ShaderNodeValue'); rv.outputs[0].default_value = -5; RIPV.setdefault(key, []).append(rv)
    df = N_('ShaderNodeMath'); df.operation = 'SUBTRACT'; Lk(rv.outputs[0], df.inputs[0]); Lk(ln.outputs['Value'], df.inputs[1])
    vi = N_('ShaderNodeMath'); vi.operation = 'MULTIPLY'; vi.use_clamp = True; vi.inputs[1].default_value = 30; Lk(df.outputs[0], vi.inputs[0])
    dv = N_('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = .07; Lk(df.outputs[0], dv.inputs[0])
    pw = N_('ShaderNodeMath'); pw.operation = 'MULTIPLY'; Lk(dv.outputs[0], pw.inputs[0]); Lk(dv.outputs[0], pw.inputs[1])
    ng = N_('ShaderNodeMath'); ng.operation = 'MULTIPLY'; ng.inputs[1].default_value = -1; Lk(pw.outputs[0], ng.inputs[0])
    ex = N_('ShaderNodeMath'); ex.operation = 'EXPONENT'; Lk(ng.outputs[0], ex.inputs[0])
    rs = N_('ShaderNodeMath'); rs.operation = 'MULTIPLY'; rs.inputs[1].default_value = 7; Lk(ex.outputs[0], rs.inputs[0])
    em = N_('ShaderNodeEmission'); em.inputs['Color'].default_value = (1, .82, .55, 1); Lk(rs.outputs[0], em.inputs['Strength'])
    tr = N_('ShaderNodeBsdfTransparent'); mx = N_('ShaderNodeMixShader'); Lk(vi.outputs[0], mx.inputs[0]); Lk(tr.outputs[0], mx.inputs[1]); Lk(src, mx.inputs[2])
    ad = N_('ShaderNodeAddShader'); Lk(mx.outputs[0], ad.inputs[0]); Lk(em.outputs[0], ad.inputs[1]); Lk(ad.outputs[0], out.inputs['Surface'])

def link(o, root):
    sc_.collection.objects.link(o) if o.name not in sc_.collection.objects else None; o.parent = root; o.matrix_parent_inverse = Matrix.Identity(4)
def mesh_obj(name, verts, faces, m, root, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); o.data.materials.append(m); link(o, root); return o
def lathe(name, prof, m, root, seg=160, knurl=0.):
    vs, fs = [], []; n = len(prof)
    for i in range(seg):
        th = 2*math.pi*i/seg
        for (r, z) in prof:
            rr = r*(1+knurl*max(0, math.cos(48*th))**.5) if (knurl and r > 1.0) else r
            vs.append((rr*math.cos(th), rr*math.sin(th), z))
    for i in range(seg):
        j = (i+1) % seg
        for q in range(n-1): fs.append((i*n+q, j*n+q, j*n+q+1, i*n+q+1))
    o = mesh_obj(name, vs, fs, m, root); return o
def box(name, size, loc, m, root, bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'; bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.parent = root; o.matrix_parent_inverse = Matrix.Identity(4); o.location = loc; return o

roots = []
def new_root(nm):
    e = bpy.data.objects.new(nm, None); sc_.collection.objects.link(e); roots.append(e); return e
# --- smooth parts (JS-local coordinates) ---
R0 = new_root('lens')
lathe('knurl', [(.79, -.28), (1.02, -.28), (1.02, .13), (1.0, .16), (.8, .16), (.79, .13), (.79, -.28)], mat('kn', P['kn']*.7, 1, .32), R0, knurl=.02)
lathe('silv', [(.755, .055), (.79, .055), (.79, .11), (.755, .11), (.755, .055)], mat('silv', (.8, .8, .82), 1, .15), R0)
lathe('bl', [(0, -.2), (.78, -.2), (.78, .06), (.6, .06), (.58, .055), (0, .055)], mat('blk', P['blk'], 0, .35, .4), R0)
gp = [(.58*(1-i/24), .06+.2*(1-((.58*(1-i/24))**2)/.34)) for i in range(25)]
lathe('glass', [(.58, .05)]+gp, mat('glass', (.012, .05, .07), 0, .02, 1.0), R0)
lathe('pupil', [(0, .27), (.12, .262), (.12, .265), (0, .275)], mat('pup', (0, 0, 0), 0, .1, 1), R0)
R1 = new_root('sensor')
box('cer', (1.56, 1.56, .14), (0, 0, 0), mat('cer', P['ceram'], 0, .35, .3), R1, .015)
box('frm', (1.28, 1.28, .15), (0, 0, 0), mat('frm', P['dk'], 0, .3, .3), R1, .01)
dm = mat('die', (.2, .1, .3), .75, .1, 0, thin=380); nt = dm.node_tree; b = nt.nodes['Principled BSDF']
tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; nt.links.new(sp.outputs['X'], ad.inputs[0]); nt.links.new(sp.outputs['Y'], ad.inputs[1])
mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value = -1.04; mp.inputs['From Max'].default_value = 1.04; nt.links.new(ad.outputs[0], mp.inputs['Value'])
cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp; e.elements[0].color = (*P['die1'], 1); e.elements[1].color = (*P['die3'], 1); e.elements.new(.5).color = (*P['die2'], 1)
nt.links.new(mp.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color']); nt.links.new(cr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .35; b.inputs['Metallic'].default_value = .55; b.inputs['Roughness'].default_value = .14
br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 60; br.inputs['Mortar Size'].default_value = .08; br.offset = 0
nt.links.new(tc.outputs['Object'], br.inputs['Vector']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25
nt.links.new(br.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
box('die', (1.04, 1.04, .16), (0, 0, 0), dm, R1, .005)
gm = mat('gold', (1.0, .7, .3), 1, .18)
for yy in (.85, -.85):
    for i in range(10):
        x = -.75+i*(1.5/9); box('pin', (.08, .12, .04), (x, yy, 0), gm, R1, .01)
def text(body, size, loc, m, root, align='CENTER'):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = body; cu.size = size; cu.extrude = .004; cu.align_x = align; cu.align_y = 'CENTER'
    o = bpy.data.objects.new('t', cu); o.data.materials.append(m); link(o, root); o.location = loc; return o
txm = mat('txt', (.9, .9, .92), 0, .35, 0, emis=(1, 1, 1), es=.25)
R2 = new_root('battery')
box('bat', (1.1, 1.6, .44), (0, 0, 0), mat('bat', P['bat'], 0, .5, .2), R2, .06)
box('lab', (1.0, .7, .01), (0, .1, .222), mat('lab', P['lab'], .3, .35, .5), R2, 0)
text('1950 mAh', .2, (0, .22, .228), txm, R2); text('Li-ion  ·  7.38 V', .075, (0, .02, .228), txm, R2); box('ln', (.8, .006, .004), (0, -.08, .229), txm, R2, 0)
for i in range(4):
    box('ct', (.1, .12, .1), (-.24+i*.16, .86, 0), gm, R2, .01)
R3 = new_root('screens')
def screen_mat(nm):
    m = mat(nm, (0, 0, 0), 0, .05, 1.0); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp; e.elements[0].position = .28; e.elements[0].color = (*P['snow'], 1); e.elements[1].position = .75; e.elements[1].color = (*P['sky2'], 1)
    mid = e.elements.new(.45); mid.color = (*P['sky1'], 1)
    nt.links.new(sp.outputs['Y'], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.6
    if IMG is not None and UVB is not None:
        it = nt.nodes.new('ShaderNodeTexImage'); it.image = IMG; it.extension = 'EXTEND'
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (UVB[0], UVB[1], 0); mp.inputs['Scale'].default_value = (UVB[2]-UVB[0], UVB[3]-UVB[1], 1)
        nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], it.inputs[0]); nt.links.new(it.outputs[0], b.inputs['Emission Color'])
    return m
bm_ = mat('bez', (.01, .01, .012), 0, .25, .6)
box('rb', (1.9, 1.1, .1), (.15, 0, -.22), bm_, R3, .03); box('rs', (1.72, .94, .01), (.15, 0, -.168), screen_mat('s1'), R3, 0)
box('fb', (.72, .76, .1), (-.62, .2, .25), bm_, R3, .03); box('fs', (.6, .64, .01), (-.62, .2, .302), screen_mat('s2'), R3, 0)
R4 = new_root('storage')
poly = [(-.55, -.8), (.55, -.8), (.55, .05), (.44, .05), (.44, .3), (.55, .3), (.55, .8), (-.55, .8)]
bmm = bmesh.new(); vb = [bmm.verts.new((x, y, -.04)) for x, y in poly]; f = bmm.faces.new(vb)
ex = bmesh.ops.extrude_face_region(bmm, geom=[f]); bmesh.ops.translate(bmm, vec=(0, 0, .08), verts=[v for v in ex['geom'] if isinstance(v, bmesh.types.BMVert)])
bmesh.ops.recalc_face_normals(bmm, faces=bmm.faces); me = bpy.data.meshes.new('sd'); bmm.to_mesh(me)
sdo = bpy.data.objects.new('sd', me); sdo.data.materials.append(mat('sdred', (.42, .015, .02), 0, .22, .8)); link(sdo, R4)
bv = sdo.modifiers.new('b', 'BEVEL'); bv.width = .012; bv.segments = 2
for i in range(8): box('sdc', (.09, .22, .01), (-.44+i*.125, -.62, -.042), gm, R4, 0)
box('sdl', (.86, .62, .002), (-.06, .3, .041), mat('sdlab', (.03, .03, .035), 0, .3, .6), R4, 0); text('512', .2, (-.06, .38, .043), txm, R4); text('GB', .1, (-.06, .2, .043), txm, R4)
PARTS = [R0, R1, R2, R3, R4]
for k, r in enumerate(PARTS):
    for o in r.children_recursive:
        for sl in o.material_slots:
            if sl.material: sl.material = sl.material.copy(); wrap(sl.material, r, RIP_O[k], k)
# --- final real camera ---
RF = new_root('final')
mr = bpy.data.objects.new('mroot', None); sc_.collection.objects.link(mr); mr.parent = RF
mr.matrix_parent_inverse = Matrix.Identity(4)
Rj = Matrix.Rotation(math.pi/2, 4, 'X')  # three-local -> blender: the imported mesh already is Rj @ local
mr.matrix_basis = Matrix.Scale(2.0/.728, 4) @ Rj.inverted()
for o in new:
    if o.parent is None: o.parent = mr
ms = {s.material for o in mr.children_recursive for s in o.material_slots if s.material}
for m in ms: wrap(m, RF, RIP_F, 'F')

# --- swarm ---
bpy.ops.mesh.primitive_cube_add(size=1); cube = bpy.context.object; cube.name = 'rc'
bv = cube.modifiers.new('b', 'BEVEL'); bv.width = .16; bv.segments = 3; bv.limit_method = 'NONE'
bpy.ops.object.modifier_apply(modifier='b'); bpy.ops.object.shade_smooth(); cube.hide_render = True; cube.hide_viewport = True
cm = bpy.data.materials.new('cubes'); cm.use_nodes = True; nt = cm.node_tree; bs = nt.nodes['Principled BSDF']
at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_type = 'GEOMETRY'; at.attribute_name = 'col'; nt.links.new(at.outputs['Color'], bs.inputs['Base Color'])
bs.inputs['Metallic'].default_value = .88; bs.inputs['Roughness'].default_value = .2; bs.inputs['Coat Weight'].default_value = .5; bs.inputs['Coat Roughness'].default_value = .08
cube.data.materials.append(cm)
pm = bpy.data.meshes.new('pts'); pm.vertices.add(N)
pm.attributes.new('rot', 'FLOAT_VECTOR', 'POINT'); pm.attributes.new('scl', 'FLOAT', 'POINT'); pm.attributes.new('col', 'FLOAT_COLOR', 'POINT')
po = bpy.data.objects.new('swarm', pm); sc_.collection.objects.link(po)
g = bpy.data.node_groups.new('sw', 'GeometryNodeTree')
g.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
n = g.nodes; gi = n.new('NodeGroupInput'); go = n.new('NodeGroupOutput'); m2p = n.new('GeometryNodeMeshToPoints'); iop = n.new('GeometryNodeInstanceOnPoints')
oi = n.new('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = cube
try: oi.inputs['As Instance'].default_value = True
except Exception: pass
ar = n.new('GeometryNodeInputNamedAttribute'); ar.data_type = 'FLOAT_VECTOR'; ar.inputs['Name'].default_value = 'rot'
asl = n.new('GeometryNodeInputNamedAttribute'); asl.data_type = 'FLOAT'; asl.inputs['Name'].default_value = 'scl'
rl = n.new('GeometryNodeRealizeInstances'); Lg = g.links.new
Lg(gi.outputs[0], m2p.inputs['Mesh']); Lg(m2p.outputs[0], iop.inputs['Points']); Lg(oi.outputs['Geometry'], iop.inputs['Instance'])
Lg(ar.outputs['Attribute'], iop.inputs['Rotation']); Lg(asl.outputs['Attribute'], iop.inputs['Scale']); Lg(iop.outputs[0], rl.inputs[0]); Lg(rl.outputs[0], go.inputs[0])
po.modifiers.new('sw', 'NODES').node_group = g

# --- camera & lights ---
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); sc_.collection.objects.link(cam); sc_.camera = cam
cd.sensor_fit = 'VERTICAL'; cd.lens_unit = 'FOV'; cd.angle_y = math.radians(30); cd.clip_start = .05; cd.clip_end = 100
cd.dof.use_dof = True; cd.dof.aperture_fstop = 4.0
LT = {}
def area(nm, loc, size, power, colr, sy=None):
    l = bpy.data.lights.new(nm, 'AREA'); l.energy = power; l.color = colr
    if sy: l.shape = 'RECTANGLE'; l.size = size; l.size_y = sy
    else: l.size = size
    o = bpy.data.objects.new(nm, l); sc_.collection.objects.link(o); o.location = loc; o.visible_camera = False
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); LT[nm] = (o, power); return o
area('key', (-5, -7, 6), 5, 2600, (1, .97, .93)); area('rim', (6, 6, 2.5), 3, 3800, (.72, .82, 1.0), 9)
area('rim2', (-6, 5, -1), 3, 1500, (1, .78, .55), 7); area('top', (0, -1, 8), 10, 900, (1, 1, 1), 1.2); area('fill', (2, -7, -5), 8, 260, (.8, .86, 1))
cl = bpy.data.lights.new('core', 'POINT'); cl.color = (1, .6, .25); cl.shadow_soft_size = .4; core = bpy.data.objects.new('core', cl); sc_.collection.objects.link(core)
bpy.ops.mesh.primitive_plane_add(size=1); card = bpy.context.object; card.scale = (14, 4, 1); card.location = (0, -3, 7)
card.rotation_euler = (Vector((0, 0, 0)) - card.location).to_track_quat('Z', 'Y').to_euler()
em = mat('card', (0, 0, 0), emis=(1, 1, 1), es=1.4); card.data.materials.append(em); card.visible_camera = False; card.visible_diffuse = False; card.visible_shadow = False

def M4(C, R, s):
    m = Matrix.Identity(4)
    for i in range(3):
        for j in range(3): m[i][j] = R[i][j]*s
        m[i][3] = C[i]
    return m

def apply(t):
    # lights follow the action vertically
    lift = float(CT(min(t, END))[2])
    pos, eul, scl, col = state(t)
    pm.vertices.foreach_set('co', pos.astype(np.float32).ravel())
    pm.attributes['rot'].data.foreach_set('vector', eul.astype(np.float32).ravel())
    pm.attributes['scl'].data.foreach_set('value', scl.astype(np.float32))
    pm.attributes['col'].data.foreach_set('color', np.concatenate([col, np.ones((N, 1))], 1).astype(np.float32).ravel()); pm.update()
    prod = 0.
    for k, r in enumerate(PARTS):
        a = t-A[k]; vis = 2.3 <= a <= 6.2
        if vis:
            C, R, s = part_frame(k, t); r.matrix_world = M4(C, R, s); prod = max(prod, sst((a-2.4)/.8)*(1-sst((a-4.6)/.8)))
        for o in r.children_recursive: o.hide_render = not vis
        for v in RIPV[k]: v.outputs[0].default_value = (a-2.5)/.85*3.2
    fv = t >= F0+7.4
    if fv: C, R, s = fin_frame(t); RF.matrix_world = M4(C, R, s); prod = max(prod, sst((t-F0-7.5)/.8))
    for o in mr.children_recursive: o.hide_render = not fv
    for v in RIPV['F']: v.outputs[0].default_value = (t-(F0+7.6))/1.0*3.2
    for nm, (o, pw) in LT.items():
        f = .45 if nm in ('key', 'top', 'fill') else (1.3 if nm == 'rim' else 1)
        o.data.energy = pw*(1+(f-1)*prod)
        o.location.z = {'key': 6, 'rim': 2.5, 'rim2': -1, 'top': 8, 'fill': -5}[nm]+lift
    card.location.z = 7+lift
    # warm core glow while a shape assembles
    ga, gc = 0., (0, 0, 0)
    for k in range(5):
        a = t-A[k]
        if -.5 < a < 3.4: ga = sst(a/1.2)*(1-sst((a-2.4)/.8)); gc = part_frame(k, t)[0]
    if F0+5.5 < t < F0+8.4: ga = sst((t-F0-5.8)/.8)*(1-sst((t-F0-7.5)/.8))*1.4; gc = (0, -.4, ZC)
    core.location = gc; cl.energy = 260*ga
    p = CP(min(t, END)); tg = CT(min(t, END)); dr = np.array([np.sin(t*.21)*.12, 0, np.sin(t*.29)*.07])
    cam.location = Vector(p+dr); cam.rotation_euler = (Vector(tg)-Vector(p+dr)).to_track_quat('-Z', 'Y').to_euler()
    cd.dof.focus_distance = float(np.linalg.norm(np.array(tg)-(p+dr)))

def handler(scene, depsgraph=None):
    apply((scene.frame_current+scene.frame_subframe)/FPS)
bpy.app.handlers.frame_change_pre.append(handler)
sc_.frame_start = F0f; sc_.frame_end = F1f; sc_.render.filepath = OUT+'f'
if '--still' in sys.argv:
    for f in [int(x) for x in os.environ['FR'].split(',')]:
        sc_.frame_set(f); sc_.render.filepath = OUT+'f%04d.png' % f; bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
