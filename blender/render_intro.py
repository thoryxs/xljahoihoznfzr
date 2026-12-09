import bpy, numpy as np, sys, math, os
from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
F0 = int(a[0]) if a else 0; F1 = int(a[1]) if len(a) > 1 else 10**9
SAMPLES = int(a[2]) if len(a) > 2 else 28
OUT = a[3] if len(a) > 3 else 'blender/out/vid/'
os.makedirs(OUT, exist_ok=True)
D = np.load('blender/out/dump.npz'); M, C = D['M'], D['C']; NF, N = M.shape[0], M.shape[1]//16
F1 = min(F1, NF-1)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
sc.cycles.max_bounces = 6; sc.cycles.glossy_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.transmission_bounces = 4
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '16'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)

R4 = Matrix.Rotation(math.pi/2, 4, 'X'); R4i = R4.inverted()
def tm(e): return Matrix([e[0:4], e[4:8], e[8:12], e[12:16]]).transposed()
def tp(x, y, z): return R4 @ Vector((x, y, z))

# rounded cube instance
bpy.ops.mesh.primitive_cube_add(size=1); cube = bpy.context.object; cube.name = 'rc'
bv = cube.modifiers.new('b', 'BEVEL'); bv.width = .16; bv.segments = 4; bv.limit_method = 'NONE'
bpy.ops.object.modifier_apply(modifier='b'); bpy.ops.object.shade_smooth()
cube.hide_render = True; cube.hide_viewport = True
mt = bpy.data.materials.new('cubes'); mt.use_nodes = True; nt = mt.node_tree
bs = nt.nodes['Principled BSDF']; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_type = 'INSTANCER'; at.attribute_name = 'col'
nt.links.new(at.outputs['Color'], bs.inputs['Base Color'])
bs.inputs['Metallic'].default_value = .88; bs.inputs['Roughness'].default_value = .2
bs.inputs['Coat Weight'].default_value = .5; bs.inputs['Coat Roughness'].default_value = .08
bs.inputs['Specular IOR Level'].default_value = .6
cube.data.materials.append(mt)

# point cloud driven by the dumped swarm
pm = bpy.data.meshes.new('pts'); pm.vertices.add(N)
pm.attributes.new('rot', 'FLOAT_VECTOR', 'POINT'); pm.attributes.new('scl', 'FLOAT', 'POINT'); pm.attributes.new('col', 'FLOAT_COLOR', 'POINT')
po = bpy.data.objects.new('swarm', pm); sc.collection.objects.link(po); po.matrix_world = R4
g = bpy.data.node_groups.new('sw', 'GeometryNodeTree')
g.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
g.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
n = g.nodes; gi = n.new('NodeGroupInput'); go = n.new('NodeGroupOutput')
m2p = n.new('GeometryNodeMeshToPoints'); iop = n.new('GeometryNodeInstanceOnPoints')
oi = n.new('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = cube
try: oi.inputs['As Instance'].default_value = True
except Exception: pass
ar = n.new('GeometryNodeInputNamedAttribute'); ar.data_type = 'FLOAT_VECTOR'; ar.inputs['Name'].default_value = 'rot'
asl = n.new('GeometryNodeInputNamedAttribute'); asl.data_type = 'FLOAT'; asl.inputs['Name'].default_value = 'scl'
L = g.links.new
L(gi.outputs[0], m2p.inputs['Mesh']); L(m2p.outputs[0], iop.inputs['Points'])
L(oi.outputs['Geometry'], iop.inputs['Instance'])
L(ar.outputs['Attribute'], iop.inputs['Rotation']); L(asl.outputs['Attribute'], iop.inputs['Scale'])
L(iop.outputs[0], go.inputs[0])
mod = po.modifiers.new('sw', 'NODES'); mod.node_group = g

# the real camera model
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath='blender/action6.glb')
new = set(bpy.data.objects) - before
mroot = bpy.data.objects.new('modelroot', None); sc.collection.objects.link(mroot)
for o in new:
    if o.parent is None: o.parent = mroot
mobjs = [o for o in mroot.children_recursive]

# camera
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cd.sensor_fit = 'VERTICAL'; cd.lens_unit = 'FOV'; cd.angle_y = math.radians(30); cd.clip_start = .05; cd.clip_end = 100
cd.dof.use_dof = True; cd.dof.aperture_fstop = 3.2

def area(name, loc, size, power, col, sy=None, cam_vis=False):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.color = col
    if sy: l.shape = 'RECTANGLE'; l.size = size; l.size_y = sy
    else: l.size = size
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = cam_vis; return o
area('key', tp(-5, 6, 7), 5, 2600, (1, .97, .93))
area('rim', tp(6, 2.5, -6), 3, 3800, (.72, .82, 1.0), sy=9)
area('rim2', tp(-6, -1, -5), 3, 1500, (1, .78, .55), sy=7)
area('top', tp(0, 8, 1), 10, 900, (1, 1, 1), sy=1.2)
area('fill', tp(2, -5, 7), 8, 260, (.8, .86, 1))
def point(name, col):
    l = bpy.data.lights.new(name, 'POINT'); l.color = col; l.shadow_soft_size = .35
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); return o
core = point('core', (1, .6, .25)); sweep = point('sweep', (1, .98, .95))
# soft reflection card for the metal, never seen directly
bpy.ops.mesh.primitive_plane_add(size=1); card = bpy.context.object; card.scale = (14, 4, 1)
card.location = tp(0, 7, 3); card.rotation_euler = (Vector((0, 0, 0)) - card.location).to_track_quat('Z', 'Y').to_euler()
em = bpy.data.materials.new('card'); em.use_nodes = True; e = em.node_tree.nodes['Principled BSDF']
e.inputs['Base Color'].default_value = (0, 0, 0, 1); e.inputs['Emission Color'].default_value = (1, 1, 1, 1); e.inputs['Emission Strength'].default_value = 1.4
card.data.materials.append(em); card.visible_camera = False; card.visible_diffuse = False; card.visible_shadow = False

def euler(Mf):
    m = Mf.reshape(N, 16); pos = m[:, 12:15]; c0 = m[:, 0:3]; s = np.linalg.norm(c0, axis=1)
    s1 = np.maximum(s, 1e-8)
    R00, R10, R20 = m[:, 0]/s1, m[:, 1]/s1, m[:, 2]/s1
    R21, R22 = m[:, 6]/s1, m[:, 10]/s1
    y = np.arcsin(np.clip(-R20, -1, 1)); x = np.arctan2(R21, R22); z = np.arctan2(R10, R00)
    return pos, np.stack([x, y, z], 1), s

for f in range(F0, F1+1):
    pos, rot, s = euler(M[f])
    if not D['mv'][f]: s = s*0
    pm.vertices.foreach_set('co', pos.ravel())
    pm.attributes['rot'].data.foreach_set('vector', rot.ravel())
    pm.attributes['scl'].data.foreach_set('value', s)
    c = C[f].reshape(N, 3); c4 = np.concatenate([c, np.ones((N, 1), np.float32)], 1)
    pm.attributes['col'].data.foreach_set('color', c4.ravel()); pm.update()
    cam.matrix_world = R4 @ tm(D['cam'][f])
    cd.dof.focus_distance = max(2, (cam.matrix_world.translation - (R4 @ Vector((D['core'][f][0], D['core'][f][1], 0)))).length)
    vis = bool(D['mdv'][f]); mroot.matrix_world = (R4 @ tm(D['md'][f]) @ R4i) if vis else Matrix.Identity(4)
    for o in mobjs: o.hide_render = not vis
    for nm, base in (('key',2600),('top',900),('fill',260)): bpy.data.objects[nm].data.energy = base*(.38 if vis else 1)
    bpy.data.objects['rim'].data.energy = 3800*(1.3 if vis else 1)
    cx, cy, cz, ci = D['core'][f]; core.location = tp(cx, cy, cz); core.data.energy = ci*14
    sx, sy, sz, si = D['sw'][f]; sweep.location = tp(sx, sy, sz); sweep.data.energy = si*60
    sc.render.filepath = OUT + 'f%04d.png' % f
    bpy.ops.render.render(write_still=True)
    print('done', f, flush=True)
