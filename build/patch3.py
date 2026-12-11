import io

# ---- parts2.js: mindere edge-glow (clearcoat/reflectivity op glass-panelle), zachtere dekglas-flares ----
p='build/parts2.js'
s=io.open(p,encoding='utf-8').read()

old="""    const panel=plate(w,h,.024,r,new T.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.03,clearcoat:.5,clearcoatRoughness:0,reflectivity:.45,envMapIntensity:.6}),.01);panel.position.z=.064;P[3].add(panel);"""
new="""    const panel=plate(w,h,.024,r,new T.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.06,clearcoat:.35,clearcoatRoughness:.04,reflectivity:.25,envMapIntensity:.4}),.01);panel.position.z=.064;P[3].add(panel);"""
assert old in s; s=s.replace(old,new,1)

old="""    const cg=plate(w+.1,h+.1,.028,r+.05,new T.MeshPhysicalMaterial({color:0x0b0d12,metalness:0,roughness:0,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.22,envMapIntensity:.8,depthWrite:false}),.01);"""
new="""    const cg=plate(w+.1,h+.1,.028,r+.05,new T.MeshPhysicalMaterial({color:0x0b0d12,metalness:0,roughness:.02,clearcoat:.8,clearcoatRoughness:.03,transparent:true,opacity:.18,envMapIntensity:.5,depthWrite:false}),.01);"""
assert old in s; s=s.replace(old,new,1)

# clearcoat op de sensor-lens / coating: minder heftige randreflecties
old="""  function coat:()=>""" # noop guard
if old in s: pass

# sensor-glas (fe/sfeer) encoat: iets mindere envMapIntensity
old="""    const fe=new T.Mesh(new T.SphereGeometry(1.6,128,64,0,Math.PI*2,0,.62),new T.MeshPhysicalMaterial({color:0x0c1a12,metalness:.3,roughness:.05,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.4,emissive:0x02060a})"""
new="""    const fe=new T.Mesh(new T.SphereGeometry(1.6,128,64,0,Math.PI*2,0,.62),new T.MeshPhysicalMaterial({color:0x0c1a12,metalness:.3,roughness:.06,clearcoat:.9,clearcoatRoughness:.02,envMapIntensity:1.7,emissive:0x02060a})"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print("parts2.js OK")

# ---- intro4.js: studio-omgeving zachtere rand-reflecties (mindere intensiteiten op de zijkanten) ----
p='build/intro4.js'
s=io.open(p,encoding='utf-8').read()
old="""      box(14,5,0,16,3,0xffffff,3.6);box(1.4,16,-15,2,4,0xfff0e4,3.5);box(1.2,16,15,1,-3,0xc8dcff,7);box(18,1,0,4,-16,0xffffff,5);box(6,2,4,-10,8,0xffffff,.3);"""
new="""      box(14,5,0,16,3,0xffffff,3.2);box(1.4,16,-15,2,4,0xfff0e4,2.6);box(1.2,16,15,1,-3,0xc8dcff,5);box(18,1,0,4,-16,0xffffff,4);box(6,2,4,-10,8,0xffffff,.3);"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print("intro4 studio OK")