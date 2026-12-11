import io,os,base64,re
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
# docs/index.html is nu de goedgekeurde film-build (634ca65). Alleen de schermen aanvullen met Thor's GIF:
# 1) screen.mp4 inladen als A6SCREEN data-URI
scr=base64.b64encode(open('docs/screen.mp4','rb').read()).decode()
s=io.open('docs/index.html',encoding='utf-8',newline='').read()
assert 'A6SCREEN' not in s
a='const FR='
assert a in s
s=s.replace(a,'const A6SCREEN="data:video/mp4;base64,%s";\nconst FR='%scr,1)
# 2) in film.js: video-textures op de 4 schermen; na de boot-logo fase doorblenden van canvas naar video
old='function mkScr(parent,w,h,front){'
assert old in s
add='''
// Thor's GIF als live-schermvideo; na de boot-fase faden we in op de schermen
let __A6V=null;
function a6vid(){if(__A6V!==null)return __A6V;__A6V=false;
  if(typeof A6SCREEN!=="undefined"&&A6SCREEN){try{const v=document.createElement("video");v.src=A6SCREEN;v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;
    const pr=v.play&&v.play();if(pr&&pr.catch)pr.catch(()=>0);
    const vt=new T.VideoTexture(v);vt.encoding=T.sRGBEncoding;vt.minFilter=T.LinearFilter;vt.generateMipmaps=false;
    window.__scrVid=v;__A6V=vt;}catch(e){console.log("A6SCR FAIL",e&&e.message)}}
  return __A6V}
'''
s=s.replace(old,add+'\n'+old,1)
# mkScr: geef screen-object een video-vulling zodra die er is (via __a6fill hook onderaan)
old2='function scr(s,u,on,boot,live){s.m.material.opacity=on;if(on<=0)return;if(u<live)scrDraw(s,"boot",cl((u-boot)/(live-boot-.2)),0);else scrDraw(s,"boot",1,0)}'
assert old2 in s
new2='''function scr(s,u,on,boot,live){s.m.material.opacity=on;if(on<=0)return;
  const vt=(u>=live+1.2&&s.__vt)?s.__vt:null;
  if(vt!==s.__cur){s.__cur=vt;s.m.material.map=vt||s.tx;s.m.material.color.setRGB(vt?1:1.4,vt?1:1.4,vt?1:1.4);s.m.material.needsUpdate=true}
  if(u<live)scrDraw(s,"boot",cl((u-boot)/(live-boot-.2)),0);else if(!vt)scrDraw(s,"boot",1,0)}'''
s=s.replace(old2,new2,1)
# hang video-textures onderaan film.js aan de 4 SC-objecten
s=s.rstrip()+'''
// na 1 frame: video-textures koppelen zodat schermen na de boot naar Thor's GIF faden
requestAnimationFrame(()=>{const vt=a6vid();if(!vt)return;
  Object.values(SC).forEach(s=>{s.__vt=vt;s.__cur=null});});
'''
io.open('docs/index.html','w',encoding='utf-8',newline='').write(s)
print('OK',len(s)//1024,'KB')