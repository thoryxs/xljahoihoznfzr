import os; os.makedirs('blender/out',exist_ok=True); os.makedirs('tests/out',exist_ok=True)
import bpy, bmesh, math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
S=72.8/494*0.01            # units per photo px
CX,CY=378,393.5
def px2u(x,y): return ((x-CX)*S, -(y-CY)*S)
def uv_of(co): return ((co.x/S+CX)/768.0, 1-((-co.y/S+CY)/768.0))
W,H,D=494*S,323*S,0.255
ZF=D/2
img=bpy.data.images.load('blender/front.jpg'); grain=bpy.data.images.load('blender/grain.png')
def mat(name,img=None,color=(0.1,0.1,0.1),rough=.8,metal=0.0,coat=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value=coat
    if img:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img; t.interpolation='Linear'
        if img.name.startswith('grain'): t.extension='REPEAT'
        else: t.extension='EXTEND'
        m.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(*color,1)
    return m
M_front=mat('front',img,rough=.72)
M_side=mat('side',grain,rough=.8)
M_screen=mat('screen',img,rough=.08,coat=1)
M_knurl=mat('knurl',color=(0.035,0.035,0.04),rough=.55)
M_cap=mat('cap',img,rough=.45)
M_glass=mat('glass',img,rough=.04,coat=1)
M_back=mat('backscreen',color=(0.002,0.0022,0.0026),rough=.04,coat=1)
M_bezel=mat('bezel',color=(0.012,0.012,0.014),rough=.35)
M_hole=mat('hole',color=(0.004,0.004,0.005),rough=.9)
M_seam=mat('seam',color=(0.03,0.031,0.035),rough=.7)
M_dark=mat('darkpart',color=(0.045,0.046,0.052),rough=.6)

def apply_mods(o):
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    o.select_set(False)

def finish(obj,proj_mats=None,side=None,thresh=.55,tile=2.2):
    apply_mods(obj); obj.data.materials.clear()
    if proj_mats is not None:
        obj.data.materials.append(proj_mats); obj.data.materials.append(side)
    else: obj.data.materials.append(side)
    me=obj.data; bm=bmesh.new(); bm.from_mesh(me)
    uvl=bm.loops.layers.uv.verify()
    for f in bm.faces:
        n=f.normal
        if proj_mats is not None and n.z>thresh:
            f.material_index=0
            for l in f.loops: l[uvl].uv=uv_of(l.vert.co)
        else:
            f.material_index=1 if proj_mats is not None else 0
            ax=max(range(3),key=lambda i:abs(n[i]))
            for l in f.loops:
                c=l.vert.co; a,b=[(c.y,c.z),(c.x,c.z),(c.x,c.y)][ax]
                l[uvl].uv=(a*tile,b*tile)
        f.smooth=True
    bm.to_mesh(me); bm.free()

# body
bpy.ops.mesh.primitive_cube_add(size=1); body=bpy.context.object; body.name='body'
body.scale=(W,H,D); bpy.ops.object.transform_apply(scale=True)
bv=body.modifiers.new('b','BEVEL'); bv.width=0.045; bv.segments=14; bv.profile=.55
apply_mods(body)
bv=body.modifiers.new('b2','BEVEL'); bv.width=.004; bv.segments=2; bv.limit_method='ANGLE'; bv.angle_limit=math.radians(25)
finish(body,M_front,M_side)

def rrect(name,x0,y0,x1,y1,r,z,mat_,proj=True,depth=0.0):
    (ux0,uy0),(ux1,uy1)=px2u(x0,y0),px2u(x1,y1)
    bpy.ops.mesh.primitive_plane_add(size=1); o=bpy.context.object; o.name=name
    o.scale=(abs(ux1-ux0),abs(uy1-uy0),1); o.location=((ux0+ux1)/2,(uy0+uy1)/2,z)
    bpy.ops.object.transform_apply(location=True,scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.bevel(offset=r*S,segments=8,affect='VERTICES'); bpy.ops.object.mode_set(mode='OBJECT')
    if proj:
        me=o.data; bm=bmesh.new(); bm.from_mesh(me); uvl=bm.loops.layers.uv.verify()
        for f in bm.faces:
            for l in f.loops: l[uvl].uv=uv_of(l.vert.co)
        bm.to_mesh(me); bm.free()
    o.data.materials.append(mat_); return o
rrect('screen',151,254,372,489,16,ZF+.0006,M_screen)
bz=rrect('backbezel',142,244,614,543,28,ZF+.0004,M_bezel,proj=False); bz.rotation_euler=(0,math.pi,0)
bpy.context.view_layer.objects.active=bz; bz.select_set(True); bpy.ops.object.transform_apply(rotation=True); bz.select_set(False)
bs=rrect('backscreen',156,256,600,531,20,ZF+.0008,M_back,proj=False); bs.rotation_euler=(0,math.pi,0)
bpy.context.view_layer.objects.active=bs; bs.select_set(True); bpy.ops.object.transform_apply(rotation=True); bs.select_set(False)
# lens
lx,ly=px2u(512,342); RK=134*S; RC=111*S; RG=61*S
LZ0,LZ1=ZF-0.01,ZF+0.072
bm=bmesh.new(); N=240
top=[];bot=[]
for i in range(N):
    a=2*math.pi*i/N; r=RK if (i//2)%2==0 else RK*0.965
    bot.append(bm.verts.new((lx+math.cos(a)*r,ly+math.sin(a)*r,LZ0)))
    top.append(bm.verts.new((lx+math.cos(a)*r,ly+math.sin(a)*r,LZ1-0.012)))
for i in range(N):
    j=(i+1)%N; bm.faces.new((bot[i],bot[j],top[j],top[i]))
# chamfer up to cap
ring=[bm.verts.new((lx+math.cos(2*math.pi*i/N)*(RK*0.93),ly+math.sin(2*math.pi*i/N)*(RK*0.93),LZ1)) for i in range(N)]
for i in range(N):
    j=(i+1)%N; bm.faces.new((top[i],top[j],ring[j],ring[i]))
me=bpy.data.meshes.new('knurl'); bm.to_mesh(me); bm.free()
kn=bpy.data.objects.new('knurl',me); bpy.context.collection.objects.link(kn); me.materials.append(M_knurl)
for p in me.polygons: p.use_smooth=True
# cap annulus (flat) with photo
bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=RK*0.93,depth=.004,location=(lx,ly,LZ1-0.002)); cap=bpy.context.object; cap.name='cap'
cap.select_set(True); bpy.context.view_layer.objects.active=cap; bpy.ops.object.transform_apply(location=True); cap.select_set(False)
finish(cap,M_cap,M_knurl,thresh=.5)
# glass dome
h=0.024; R=(RG**2+h**2)/(2*h)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=R,location=(lx,ly,LZ1-R+h))
gl=bpy.context.object; gl.name='glass'
bm=bmesh.new(); bm.from_mesh(gl.data)
cut=[v for v in bm.verts if v.co.z< R-h-1e-6]
bmesh.ops.delete(bm,geom=cut,context='VERTS'); bm.to_mesh(gl.data); bm.free()
bpy.context.view_layer.objects.active=gl; gl.select_set(True); bpy.ops.object.transform_apply(location=True); gl.select_set(False)
finish(gl,M_glass,M_glass,thresh=-1)
# top shutter button
bx,_=px2u(260,0)
bpy.ops.mesh.primitive_cube_add(size=1,location=(bx,H/2+0.006,-0.01)); tb=bpy.context.object; tb.scale=(70*S,0.016,0.13)
bpy.ops.object.transform_apply(scale=True); b=tb.modifiers.new('b','BEVEL'); b.width=.006; b.segments=4; apply_mods(tb); finish(tb,None,M_side)
# right side: QS/power panel and door latch
bpy.ops.mesh.primitive_cube_add(size=1,location=(W/2+0.004,0.07,0.04)); qs=bpy.context.object; qs.scale=(0.012,0.11,0.1)
bpy.ops.object.transform_apply(scale=True); b=qs.modifiers.new('b','BEVEL'); b.width=.012; b.segments=5; apply_mods(qs); finish(qs,None,M_dark)
bpy.ops.mesh.primitive_cube_add(size=1,location=(W/2+0.003,-0.07,0.0)); lt=bpy.context.object; lt.scale=(0.008,0.045,0.03)
bpy.ops.object.transform_apply(scale=True); b=lt.modifiers.new('b','BEVEL'); b.width=.006; b.segments=3; apply_mods(lt); finish(lt,None,M_dark)
# bottom mount fingers
for x in (-0.19,0.13):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-H/2-0.012,0)); f=bpy.context.object; f.scale=(0.11,0.028,0.21)
    bpy.ops.object.transform_apply(scale=True); b=f.modifiers.new('b','BEVEL'); b.width=.008; b.segments=3; apply_mods(f); finish(f,None,M_side)

def box(name,loc,size,bev,matl,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=name; o.scale=size
    bpy.ops.object.transform_apply(scale=True); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; finish(o,None,matl); return o
# lens collar
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=RK*1.02,depth=.012,location=(lx,ly,ZF-.002)); col=bpy.context.object
bpy.context.view_layer.objects.active=col; col.select_set(True); bpy.ops.object.transform_apply(location=True); col.select_set(False); finish(col,None,M_dark)
# right side door seam + door + latch
box('doorseam',(W/2+0.0008,-0.045,-0.01),(0.002,0.19,0.2),.02,M_seam)
box('door',(W/2+0.0018,-0.045,-0.01),(0.002,0.18,0.19),.018,M_side)
box('latch',(W/2+0.006,-0.03,0.055),(0.01,0.05,0.035),.005,M_dark)
for i in range(4): box(f'grille{i}',(W/2+0.0035,-0.17+i*0.016,0.075),(0.003,0.006,0.05),.002,M_hole,2)
# QS + power buttons on panel
box('qsbtn',(W/2+0.012,0.105,0.04),(0.006,0.05,0.06),.006,M_seam)
box('pwbtn',(W/2+0.012,0.045,0.04),(0.006,0.05,0.06),.006,M_seam)
# top: mic holes + shutter ring
for i in range(3):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=.004,depth=.002,location=(0.05+i*0.014,H/2+0.0005,0.06),rotation=(math.pi/2,0,0)); h=bpy.context.object; finish(h,None,M_hole)
# bottom: hinge bar for fingers
box('hinge',(-0.03,-H/2-0.006,0),(0.5,0.008,0.05),.004,M_dark)
# left side: small seam line + mic
box('lseam',(-W/2-0.0008,0,0.0),(0.002,0.3,0.002),.0008,M_seam,2)
for o in bpy.data.objects:
    if o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
bpy.ops.export_scene.gltf(filepath='blender/action6.glb',export_format='GLB',export_apply=True,export_yup=False,export_cameras=False,export_lights=False,export_image_format='JPEG',export_jpeg_quality=92)
# preview render
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co)
co.location=(-0.75,0.35,1.45); emp=bpy.data.objects.new('t',None); bpy.context.collection.objects.link(emp)
tc=co.constraints.new('TRACK_TO'); tc.target=emp; tc.track_axis='TRACK_NEGATIVE_Z'; tc.up_axis='UP_Y'; cam.lens=60
bpy.context.scene.camera=co
for loc,e in [((-1,1.5,2),120),((2,0.5,1),60),((0.5,-1,-1.5),60)]:
    L=bpy.data.lights.new('l','AREA'); L.energy=e; L.size=1.5; lo=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(lo); lo.location=loc
    c2=lo.constraints.new('TRACK_TO'); c2.target=emp; c2.track_axis='TRACK_NEGATIVE_Z'; c2.up_axis='UP_Y'
w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0.08,0.085,0.1,1)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=8; sc.cycles.device='CPU'
sc.render.resolution_x=1100; sc.render.resolution_y=800; sc.render.filepath='blender/out/prev.png'
bpy.ops.render.render(write_still=True)
