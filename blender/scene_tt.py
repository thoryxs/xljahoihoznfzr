import bpy, math, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
MODE=sys.argv[-5]; NFR=int(sys.argv[-4]); RES=(int(sys.argv[-3]),int(sys.argv[-2])); SAMPLES=int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def tex_disp(obj,kind,size,strength,mid=0.5,seed=0,detail=8):
    t=bpy.data.textures.new(obj.name+'t',kind)
    if kind=='MUSGRAVE': t.noise_scale=size; t.octaves=detail; t.musgrave_type='RIDGED_MULTIFRACTAL'; t.offset=1.0; t.gain=2.4
    else: t.noise_scale=size; t.noise_depth=detail
    m=obj.modifiers.new('d','DISPLACE'); m.texture=t; m.strength=strength; m.mid_level=mid; m.texture_coords='GLOBAL'
    return m
def snowmat(name,rock=(0.025,0.026,0.03),thr=0.55,amt=1.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; Lk=nt.links
    b=N['Principled BSDF']
    geo=N.new('ShaderNodeNewGeometry'); sep=N.new('ShaderNodeSeparateXYZ'); Lk.new(geo.outputs['Normal'],sep.inputs[0])
    noi=N.new('ShaderNodeTexNoise'); noi.inputs['Scale'].default_value=18; noi.inputs['Detail'].default_value=12; noi.inputs['Roughness'].default_value=.65
    add=N.new('ShaderNodeMath'); add.operation='ADD'; Lk.new(sep.outputs['Z'],add.inputs[0]); mul=N.new('ShaderNodeMath'); mul.operation='MULTIPLY'; mul.inputs[1].default_value=.55
    Lk.new(noi.outputs['Fac'],mul.inputs[0]); Lk.new(mul.outputs[0],add.inputs[1])
    ramp=N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position=thr+.15; ramp.color_ramp.elements[1].position=thr+.32
    ramp.color_ramp.elements[0].color=(*rock,1); ramp.color_ramp.elements[1].color=(.5*amt,.53*amt,.6*amt,1)
    Lk.new(add.outputs[0],ramp.inputs[0]); Lk.new(ramp.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.85
    bump=N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.6; n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=60; n2.inputs['Detail'].default_value=14
    Lk.new(n2.outputs['Fac'],bump.inputs['Height']); Lk.new(bump.outputs['Normal'],b.inputs['Normal'])
    cd=N.new('ShaderNodeCameraData'); mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=12; mr.inputs['From Max'].default_value=160; mr.inputs['To Min'].default_value=0; mr.inputs['To Max'].default_value=.78
    Lk.new(cd.outputs['View Distance'],mr.inputs['Value'])
    em=N.new('ShaderNodeEmission'); em.inputs['Color'].default_value=(.022,.026,.038,1); em.inputs['Strength'].default_value=1
    mx=N.new('ShaderNodeMixShader'); Lk.new(mr.outputs[0],mx.inputs[0]); Lk.new(b.outputs[0],mx.inputs[1]); Lk.new(em.outputs[0],mx.inputs[2])
    Lk.new(mx.outputs[0],N['Material Output'].inputs['Surface'])
    return m
import numpy as np
from scipy.ndimage import zoom, gaussian_filter
rng=np.random.default_rng(11)
def fbm(nx,ny,base,oct=7,ridged=False,gain=.5):
    out=np.zeros((ny,nx)); amp=1; tot=0
    for o in range(oct):
        gx,gy=max(2,int(base*2**o*nx/ny)),max(2,int(base*2**o))
        g=rng.random((gy+3,gx+3)); z=zoom(g,((ny+3*ny/gy)/(gy+3),(nx+3*nx/gx)/(gx+3)),order=3)[:ny,:nx]
        if ridged: z=1-np.abs(2*z-1); z=z*z
        out+=z*amp; tot+=amp; amp*=gain
    return out/tot
def grid_mesh(name,x0,x1,y0,y1,nx,ny,H,mat):
    xs=np.linspace(x0,x1,nx); ys=np.linspace(y0,y1,ny); X,Y=np.meshgrid(xs,ys)
    verts=np.stack([X.ravel(),Y.ravel(),H.ravel()],1)
    idx=np.arange(nx*ny).reshape(ny,nx)
    q=np.stack([idx[:-1,:-1].ravel(),idx[:-1,1:].ravel(),idx[1:,1:].ravel(),idx[1:,:-1].ravel()],1)
    me=bpy.data.meshes.new(name); me.from_pydata(verts.tolist(),[],q.tolist()); me.update()
    for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); me.materials.append(mat); return o
# far range
nx,ny=800,300
h=fbm(nx,ny,2.0,9,ridged=True,gain=.5)
yy=np.linspace(0,1,ny)[:,None]
H=(h-.15)*np.clip(yy*1.3+.25,0,1.3)*34-3
grid_mesh('range',-170,170,48,170,nx,ny,H,snowmat('snow_far',thr=.8))
# mid peaks
nx,ny=520,260
h=fbm(nx,ny,3,9,ridged=True,gain=.5)
xs=np.linspace(-60,60,nx)[None,:]; ys=np.linspace(26,50,ny)[:,None]
env=np.exp(-((xs-24)/9)**2-((ys-36)/6)**2)*1.0+np.exp(-((xs+30)/12)**2-((ys-40)/7)**2)*.7
H=env*(15+h*11)-3+h*2
grid_mesh('peaks',-60,60,26,50,nx,ny,H,snowmat('snow_peak',thr=.72))
# rubble ground
nx,ny=700,400
x0,x1,y0,y1=-30,30,-8,48
xs=np.linspace(x0,x1,nx)[None,:]; ys=np.linspace(y0,y1,ny)[:,None]
n1=fbm(nx,ny,6,8,gain=.55); nb=fbm(nx,ny,2.5,6,gain=.5)
H=-1.7+(n1-.5)*1.1+np.clip(nb-.5,0,1)*2.6+np.clip((ys-20)/28,0,1)*1.5
grid_mesh('ground',x0,x1,y0,y1,nx,ny,H,snowmat('snow_ground',rock=(0.011,0.012,0.014),thr=.97,amt=.7))
# hero pedestal, fine
nx,ny=760,480
x0,x1,y0,y1=-3.4,4.4,-4.4,0.6
xs=np.linspace(x0,x1,nx)[None,:]; ys=np.linspace(y0,y1,ny)[:,None]
n1=fbm(nx,ny,3,9,gain=.55); n2=fbm(nx,ny,12,7,gain=.55); n3=fbm(nx,ny,40,5,gain=.5)
dome=np.exp(-(((xs-0.5)/2.2)**2+((ys+1.9)/1.25)**2)**1.4)
flat=np.exp(-((xs-0.5)/0.75)**2-((ys+1.95)/0.5)**2)
H=-1.75+dome*(1.95+(n1-.5)*.9)+(n2-.5)*.32*(.3+dome)+(n3-.5)*.06
H=H*(1-flat*.7)+flat*.7*0.18
grid_mesh('rock',x0,x1,y0,y1,nx,ny,H,snowmat('snow_rock',rock=(0.017,0.018,0.021),thr=.74,amt=.95))
# camera
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(-.3,-9.0,0.55); cam.lens=40
cam.dof.use_dof=True; cam.dof.focus_distance=7.35; cam.dof.aperture_fstop=2.0
tgt=bpy.data.objects.new('t',None); sc.collection.objects.link(tgt); tgt.location=(0,10,1.3)
c=co.constraints.new('TRACK_TO'); c.target=tgt; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'
# lights: moon key upper-left-behind, cool fill
sun=bpy.data.lights.new('moon','SUN'); sun.energy=2.8; sun.color=(.82,.88,1); sun.angle=math.radians(1.5)
so=bpy.data.objects.new('moon',sun); sc.collection.objects.link(so); so.rotation_euler=(math.radians(58),0,math.radians(-125))
fil=bpy.data.lights.new('fill','SUN'); fil.energy=.18; fil.color=(.6,.68,.9); fo=bpy.data.objects.new('fill',fil); sc.collection.objects.link(fo); fo.rotation_euler=(math.radians(70),0,math.radians(20))
# world sky gradient + mist
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; Lk=w.node_tree.links
bgn=N['Background']; tc=N.new('ShaderNodeTexCoord'); sepw=N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Generated'],sepw.inputs[0])
rp=N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.5; rp.color_ramp.elements[0].color=(.018,.021,.032,1); rp.color_ramp.elements[1].position=.75; rp.color_ramp.elements[1].color=(.004,.005,.008,1)
Lk.new(sepw.outputs['Z'],rp.inputs[0]); Lk.new(rp.outputs[0],bgn.inputs['Color']); bgn.inputs['Strength'].default_value=1
sc.render.engine='CYCLES'; sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True; sc.cycles.device='CPU'
sc.cycles.max_bounces=4; sc.cycles.volume_bounces=0
sc.render.resolution_x,sc.render.resolution_y=RES; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath='assets/bg_big.png'
bpy.context.view_layer.update()
# project pedestal top point (approx top centre of rock)
top=Vector((0.5,-1.95,0.18))
p=world_to_camera_view(sc,co,top)
left=world_to_camera_view(sc,co,top+Vector((-0.5,0,0))); right=world_to_camera_view(sc,co,top+Vector((0.5,0,0)))
json.dump({'x':p.x,'y':1-p.y,'unit_px':(right.x-left.x)},open('build/anchor.json','w'))

bpy.ops.import_scene.gltf(filepath='blender/cam_for_scene.glb')
objs=[o for o in sc.objects if o.select_get()]
piv=bpy.data.objects.new('piv',None); sc.collection.objects.link(piv)
for o in objs:
    if o.parent is None: o.parent=piv
SC=1.85
piv.scale=(SC,SC,SC); piv.location=(0.5,-1.95,0.18+0.262*SC-0.03)
for o in objs:
    if o.type=='MESH':
        for m in o.data.materials:
            if m and m.use_nodes and m.name.startswith(('glass','screen','backscreen')):
                b=m.node_tree.nodes.get('Principled BSDF')
                if b: b.inputs['Roughness'].default_value=min(b.inputs['Roughness'].default_value,.08)
sc.render.use_border=True; sc.render.use_crop_to_border=True
sc.render.border_min_x=.44; sc.render.border_max_x=.78; sc.render.border_min_y=.14; sc.render.border_max_y=.74
camcol=bpy.data.collections.new('camonly'); sc.collection.children.link(camcol)
for o in objs: camcol.objects.link(o)
kl=bpy.data.lights.new('camkey','AREA'); kl.energy=60; kl.size=2.5; kl.color=(.82,.88,1)
ko=bpy.data.objects.new('camkey',kl); sc.collection.objects.link(ko); ko.location=(-3.0,-6.5,3.2)
tk=ko.constraints.new('TRACK_TO'); tk.target=piv; tk.track_axis='TRACK_NEGATIVE_Z'; tk.up_axis='UP_Y'
ko.light_linking.receiver_collection=camcol
rl=bpy.data.lights.new('camrim','AREA'); rl.energy=40; rl.size=1.5; rl.color=(.75,.82,1)
ro=bpy.data.objects.new('camrim',rl); sc.collection.objects.link(ro); ro.location=(4,2,2.5)
tr=ro.constraints.new('TRACK_TO'); tr.target=piv; tr.track_axis='TRACK_NEGATIVE_Z'; tr.up_axis='UP_Y'
ro.light_linking.receiver_collection=camcol
sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.02
bpy.context.view_layer.update(); cam.dof.focus_distance=(co.matrix_world.translation-piv.matrix_world.translation).length
import os; os.makedirs('blender/out/tt2',exist_ok=True)
base=math.radians(-28)
frames=[0] if MODE=='test' else range(NFR)
for i in frames:
    piv.rotation_euler=(0,0,base+2*math.pi*i/NFR)
    sc.render.filepath=f'blender/out/tt2/f{i:03d}.png'
    bpy.ops.render.render(write_still=True)
