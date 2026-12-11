import io
p='build/parts2.js'
s=io.open(p,encoding='utf-8').read()
old="""    // 3: paneel (uit: diep zwart glas) + COF-strip met driver
    const panel=plate(w,h,.024,r,new T.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.06,clearcoat:.35,clearcoatRoughness:.04,reflectivity:.25,envMapIntensity:.4}),.01);panel.position.z=.064;P[3].add(panel);"""
new="""    // 3: paneel met Thor's GIF als emissive-scherm (A6SCREEN), anders diep zwart glas
    const panel=plate(w,h,.024,r,new T.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.06,clearcoat:.35,clearcoatRoughness:.04,reflectivity:.25,envMapIntensity:.4}),.01);panel.position.z=.064;P[3].add(panel);
    if(typeof A6SCREEN!=="undefined"&&A6SCREEN){const v=document.createElement("video");v.src=A6SCREEN;v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.play&&v.play().catch(()=>0);
      const vt=new T.VideoTexture(v);vt.encoding=T.sRGBEncoding;vt.minFilter=T.LinearFilter;vt.generateMipmaps=false;
      const scr=new T.Mesh(new T.PlaneGeometry(w-.06,h-.06),new T.MeshBasicMaterial({map:vt,toneMapped:false}));scr.position.z=.0645;P[3].add(scr)}"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('parts2 GIF-scherm OK')