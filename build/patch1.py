import io,sys
p='build/parts.js'
s=io.open(p,encoding='utf-8').read()
old="""  function screen(w,h,label){const G=new T.Group();
    G.add(slab(w,h,.07,.06,.008,M.black()));
    const iw=w-.1,ih=h-.1,tex=cvTex(Math.round(900*iw/ih),900,()=>{});tex.userData.label=label;
    const disp=new T.Mesh(new T.PlaneGeometry(iw,ih),new T.MeshBasicMaterial({map:tex,toneMapped:false}));disp.position.z=.0361;G.add(disp);"""
new="""  function screen(w,h,label){const G=new T.Group();
    G.add(slab(w,h,.07,.06,.008,M.black()));
    const iw=w-.1,ih=h-.1;
    // ---- 4K-landschap: high-res canvas (getekend een keer), HUD los elke frame ----
    const LW=Math.round(2048*Math.min(2,Math.max(1,1.8*iw/ih))),LH=2048;
    const bgC=document.createElement("canvas");bgC.width=LW;bgC.height=LH;BGDRAW(bgC.getContext("2d"),LW,LH);
    const bgTex=new T.CanvasTexture(bgC);bgTex.encoding=T.sRGBEncoding;bgTex.anisotropy=ANI;
    const hudC=document.createElement("canvas");hudC.width=Math.round(900*iw/ih);hudC.height=900;
    const hudTex=new T.CanvasTexture(hudC);hudTex.encoding=T.sRGBEncoding;hudTex.anisotropy=ANI;
    const disp=new T.Mesh(new T.PlaneGeometry(iw,ih),new T.MeshBasicMaterial({map:bgTex,toneMapped:false}));disp.position.z=.0361;G.add(disp);
    const hud=new T.Mesh(new T.PlaneGeometry(iw,ih),new T.MeshBasicMaterial({map:hudTex,toneMapped:false,transparent:true,depthWrite:false}));hud.position.z=.0362;G.add(hud);"""
assert old in s; s=s.replace(old,new,1)

old2="""    G.userData={name:"screen",size:Math.max(w,h),tick(t){const g=tex.userData.g,W=tex.userData.cv.width,H=tex.userData.cv.height;
      const sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,"#2a4a78");sk.addColorStop(.55,"#d79a62");sk.addColorStop(.56,"#3b3226");sk.addColorStop(1,"#15120f");g.fillStyle=sk;g.fillRect(0,0,W,H);
      // bergen + weg die beweegt
      g.fillStyle="#1d2430";g.beginPath();g.moveTo(0,H*.56);for(let x=0;x<=W;x+=20)g.lineTo(x,H*.56-Math.abs(Math.sin((x+t*40)*.006)*Math.sin((x+t*40)*.017))*H*.2);g.lineTo(W,H*.56);g.fill();
      g.fillStyle="#5a4c3c";g.beginPath();g.moveTo(W*.47,H*.56);g.lineTo(W*.53,H*.56);g.lineTo(W*.9,H);g.lineTo(W*.1,H);g.fill();
      g.strokeStyle="#f2e6cf";g.lineWidth=8;g.setLineDash([60,70]);g.lineDashOffset=-t*420;g.beginPath();g.moveTo(W*.5,H*.56);g.lineTo(W*.5,H);g.stroke();g.setLineDash([]);
      g.fillStyle="rgba(0,0,0,.35)";g.fillRect(0,0,W,90);g.fillStyle="#fff";g.font="600 50px Inter,Arial,sans-serif";g.textBaseline="middle";
      if(Math.floor(t*2)%2===0){g.fillStyle="#ff3b30";g.beginPath();g.arc(50,45,16,0,7);g.fill()}g.fillStyle="#fff";
      const s=Math.floor(t),tc="00:"+String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");g.fillText(tc,85,47);g.textAlign="right";g.fillText(tex.userData.label,W-30,47);g.textAlign="left";
      g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=3;g.beginPath();g.moveTo(W*.3,H*.5);g.lineTo(W*.7,H*.5);g.stroke();
      tex.needsUpdate=true}};return G}"""
new2="""    G.userData={name:"screen",size:Math.max(w,h),tick(t){const g=hudC.getContext("2d"),W=hudC.width,H=hudC.height;
      g.clearRect(0,0,W,H);
      const u=W/900;
      g.fillStyle="rgba(0,0,0,.38)";g.fillRect(0,0,W,90*u);
      g.fillStyle="#fff";g.font="600 "+Math.round(48*u)+"px Inter,Arial,sans-serif";g.textBaseline="middle";
      if(Math.floor(t*2)%2===0){g.fillStyle="#ff3b30";g.beginPath();g.arc(50*u,45*u,16*u,0,7);g.fill()}g.fillStyle="#fff";
      const s=Math.floor(t),tc="00:"+String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");g.fillText(tc,85*u,47*u);g.textAlign="right";g.fillText(label,W-30*u,47*u);g.textAlign="left";
      g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=3*u;g.beginPath();g.moveTo(W*.3,H*.5);g.lineTo(W*.7,H*.5);g.stroke();
      hudTex.needsUpdate=true}};return G}
  // high-res landschap: lucht, zon met gloed, wolklinten, 3 berglagen met atmosferische diepte + sneeuw, bomenrijen, weg
  function BGDRAW(g,W,H){
    let seed=1234;const rr=()=>{seed=(seed*16807)%2147483647;return seed/2147483646};
    const hz=H*.58;
    const sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,"#0e1c33");sky.addColorStop(.45,"#27436b");sky.addColorStop(.75,"#7a6a8a");sky.addColorStop(1,"#e8a05c");
    g.fillStyle=sky;g.fillRect(0,0,W,hz);
    const sx=W*.68,sy=hz-H*.055;
    {const gr=g.createRadialGradient(sx,sy,0,sx,sy,H*.4);gr.addColorStop(0,"rgba(255,240,214,.95)");gr.addColorStop(.08,"rgba(255,214,150,.55)");gr.addColorStop(.4,"rgba(255,170,110,.12)");gr.addColorStop(1,"rgba(255,160,100,0)");g.fillStyle=gr;g.fillRect(0,0,W,hz);
     g.fillStyle="#fff4dc";g.beginPath();g.arc(sx,sy,H*.028,0,7);g.fill()}
    for(let i=0;i<26;i++){const y=rr()*hz*.75,x=rr()*W,w=W*(.15+rr()*.45),h=H*(.008+rr()*.02),a=.05+rr()*.16;
      const gr=g.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,"rgba(255,225,200,0)");gr.addColorStop(.5,"rgba(255,228,205,"+a+")");gr.addColorStop(1,"rgba(255,225,200,0)");
      g.fillStyle=gr;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
    const step=Math.max(2,Math.round(W/900));
    const ridge=(baseY,amp,col,s2,snow)=>{seed=s2;
      g.fillStyle=col;g.beginPath();g.moveTo(0,H);
      for(let x=0;x<=W;x+=step){const n=Math.sin(x*.0016+s2)*.5+Math.sin(x*.0043+s2*2)*.3+Math.sin(x*.011+s2*3)*.15+Math.sin(x*.031)*.05;g.lineTo(x,baseY-Math.abs(n)*amp)}
      g.lineTo(W,H);g.closePath();g.fill();
      if(snow){g.fillStyle="rgba(255,244,232,.5)";for(let x=step;x<W-step;x+=step){const y=baseY-Math.abs(Math.sin(x*.0016+s2)*.5+Math.sin(x*.0043+s2*2)*.3+Math.sin(x*.011+s2*3)*.15)*amp;if(y<baseY-amp*.6){g.beginPath();g.moveTo(x,y);g.lineTo(x-W*.006,y+H*.018);g.lineTo(x+W*.006,y+H*.018);g.closePath();g.fill()}}}};
    ridge(hz+H*.01,H*.30,"#5d5f7e",7,1);
    ridge(hz+H*.04,H*.22,"#3c4157",21,1);
    ridge(hz+H*.08,H*.16,"#232838",55,0);
    {const gr=g.createLinearGradient(0,hz-H*.06,0,hz+H*.1);gr.addColorStop(0,"rgba(232,160,92,0)");gr.addColorStop(.5,"rgba(232,170,110,.16)");gr.addColorStop(1,"rgba(232,160,92,0)");g.fillStyle=gr;g.fillRect(0,hz-H*.06,W,H*.16)}
    {g.fillStyle="#141824";g.beginPath();g.moveTo(0,H);g.lineTo(0,hz+H*.14);for(let x=0;x<=W;x+=8){g.lineTo(x,hz+H*.14+Math.sin(x*.002+3)*H*.02)}g.lineTo(W,H);g.closePath();g.fill();
     for(const[dz,col,n]of[[0,"#0e1119",260],[1,"#0a0d13",180],[2,"#070a0e",120]]){
       for(let i=0;i<n;i++){const x=rr()*W,base=hz+H*(.16+dz*.03),hgt=H*(.012+rr()*.03)*(1-dz*.25);
         g.fillStyle=col;g.beginPath();g.moveTo(x,base-hgt);g.lineTo(x-hgt*.28,base);g.lineTo(x+hgt*.28,base);g.closePath();g.fill()}}}
    {const gr=g.createLinearGradient(0,hz+H*.2,0,H);gr.addColorStop(0,"#2c2620");gr.addColorStop(1,"#15110d");
     g.beginPath();g.moveTo(W*.47,hz+H*.2);g.lineTo(W*.53,hz+H*.2);g.lineTo(W*.92,H);g.lineTo(W*.08,H);g.closePath();g.fillStyle=gr;g.fill()}
  }"""
assert old2 in s; s=s.replace(old2,new2,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print("parts.js gepatcht")