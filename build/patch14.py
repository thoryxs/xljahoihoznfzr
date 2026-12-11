import io
p='build/parts2.js'
s=io.open(p,encoding='utf-8').read()
old="""    if(typeof A6SCREEN!=="undefined"&&A6SCREEN){const v=document.createElement("video");v.src=A6SCREEN;v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.play&&v.play().catch(()=>0);
      const vt=new T.VideoTexture(v);vt.encoding=T.sRGBEncoding;vt.minFilter=T.LinearFilter;vt.generateMipmaps=false;
      const scr=new T.Mesh(new T.PlaneGeometry(w-.06,h-.06),new T.MeshBasicMaterial({map:vt,toneMapped:false}));scr.position.z=.0645;P[3].add(scr)}"""
new="""    window.__A6SCR=typeof A6SCREEN!=="undefined"?A6SCREEN:null;
    if(A6SCREEN){try{const v=document.createElement("video");v.src=A6SCREEN;v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;const pr=v.play&&v.play();pr&&pr.catch(()=>0);
      const vt=new T.VideoTexture(v);vt.encoding=T.sRGBEncoding;vt.minFilter=T.LinearFilter;vt.generateMipmaps=false;
      const scr=new T.Mesh(new T.PlaneGeometry(w-.06,h-.06),new T.MeshBasicMaterial({map:vt,toneMapped:false}));scr.position.z=.0645;P[3].add(scr);window.__scrVid=v;}catch(e){console.log("SCR FAIL",e&&e.message)}}"""
assert old in s, 'not found'
s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('patch14 OK')