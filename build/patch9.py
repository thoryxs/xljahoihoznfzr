import io
# parts.js: embedded video-textuur i.p.v. static landschap
p='build/parts.js'
s=io.open(p,encoding='utf-8').read()
old="""    // ---- 4K-landschap: high-res canvas (getekend een keer), HUD los elke frame ----
    const LW=Math.round(2048*Math.min(2,Math.max(1,1.8*iw/ih))),LH=2048;
    const bgC=document.createElement("canvas");bgC.width=LW;bgC.height=LH;BGDRAW(bgC.getContext("2d"),LW,LH);
    const bgTex=new T.CanvasTexture(bgC);bgTex.encoding=T.sRGBEncoding;bgTex.anisotropy=ANI;"""
new="""    // ---- screens: Thor's eigen GIF (assets/screen.gif -> docs/screen.mp4), loopend video-textuur; HUD los elke frame ----
    let bgTex;
    try{const v=document.createElement("video");v.src=A6SCREEN;v.muted=true?v.muted=true:v.muted=true;v.loop=true?v.loop=true:v.loop=true;v.playsInline=true?v.playsInline=true:v.playsInline=true;v.autoplay=true;v.play&&v.play().catch(()=>0);
      bgTex=new T.VideoTexture(v);bgTex.encoding=T.sRGBEncoding;bgTex.minFilter=T.LinearFilter;bgTex.generateMipmaps=false;}
    catch(e){const LW=2048,LH=2048;const bgC=document.createElement("canvas");bgC.width=LW;bgC.height=LH;BGDRAW(bgC.getContext("2d"),LW,LH);bgTex=new T.CanvasTexture(bgC);bgTex.encoding=T.sRGBEncoding}
    bgTex.anisotropy=ANI;"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('parts.js video-textuur OK')

# integrate.py: A6SCREEN inline (base64 mp4) toevoegen
p='build/integrate.py'
s=io.open(p,encoding='utf-8').read()
old="""s=s.replace('<script>const ANC=','<script>const FR=%s;\\nconst A6GLB="%s";\\nconst ANC='%(json.dumps(fr),base64.b64encode(open('blender/action6.glb','rb').read()).decode()),1)"""
new="""scr=''
try: scr=base64.b64encode(open('docs/screen.mp4','rb').read()).decode()
except Exception: pass
s=s.replace('<script>const ANC=','<script>const FR=%s;\\nconst A6SCREEN="data:video/mp4;base64,%s";\\nconst A6GLB="%s";\\nconst ANC='%(json.dumps(fr),scr,base64.b64encode(open('blender/action6.glb','rb').read()).decode()),1)"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('integrate.py OK')