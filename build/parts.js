// Procedurele, scherpe 3D-onderdelen (three r128). Gedeeld door intro en camera-modus.
window.A6P=function(T,R){
  const ANI=R?R.capabilities.getMaxAnisotropy():4;
  function cvTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");draw(g,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=ANI;t.userData=t.userData||{};t.userData.cv=c;t.userData.g=g;return t}
  const M={
    alu:()=>new T.MeshPhysicalMaterial({color:0x2b2d31,metalness:.85,roughness:.32,clearcoat:.4,clearcoatRoughness:.2}),
    black:()=>new T.MeshPhysicalMaterial({color:0x121315,metalness:.3,roughness:.42,clearcoat:.5,clearcoatRoughness:.25}),
    gloss:()=>new T.MeshPhysicalMaterial({color:0x07080a,metalness:.2,roughness:.08,clearcoat:1,clearcoatRoughness:.04}),
    silver:()=>new T.MeshPhysicalMaterial({color:0xc9ccd1,metalness:1,roughness:.18}),
    gold:()=>new T.MeshPhysicalMaterial({color:0xe0b25a,metalness:1,roughness:.22}),
    glass:()=>new T.MeshPhysicalMaterial({color:0x0a1222,metalness:.1,roughness:.03,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2}),
  };
  function rrect(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
  function slab(w,h,d,r,bev,mat){const g=new T.ExtrudeGeometry(rrect(w,h,r),{depth:d-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:10});g.translate(0,0,-(d-2*bev)/2);return new T.Mesh(g,mat)}
  function box(w,h,d,mat,x=0,y=0,z=0){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);return m}
  function lathe(pts,mat,seg=96){return new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg),mat)}

  // ---------- LENS ----------
  function lens(){const G=new T.Group(),A=M.alu(),B=M.black(),S=M.silver();
    // getrapte behuizing (lathe draait om y; draai naar +z)
    const L=new T.Group();L.rotation.x=Math.PI/2;G.add(L);
    L.add(lathe([[.33,-.2],[.56,-.2],[.56,-.06],[.585,-.04],[.585,.06],[.56,.08],[.5,.1],[.47,.1]],A));
    L.add(lathe([[.47,.1],[.47,.13],[.455,.14],[.42,.14],[.41,.12]],S));
    L.add(lathe([[.41,.12],[.4,.05],[.36,.04],[.33,-.02]],B));
    // kartel rond de buitenring
    const kn=new T.InstancedMesh(new T.BoxGeometry(.022,.1,.028),A,120),o=new T.Object3D();
    for(let i=0;i<120;i++){const a=i/120*Math.PI*2;o.position.set(Math.cos(a)*.592,Math.sin(a)*.592,.01);o.rotation.set(0,0,a);o.updateMatrix();kn.setMatrixAt(i,o.matrix)}G.add(kn);
    // tekstring
    const tr=cvTex(2048,128,(g,w,h)=>{g.fillStyle="#0d0e10";g.fillRect(0,0,w,h);g.fillStyle="#c8ccd2";g.font="600 52px Inter,Arial,sans-serif";g.textBaseline="middle";
      const s="f/2.0–4.0   ·   155° FOV   ·   1/1.1″ SENSOR   ·   4K/120   ·   ";g.fillText(s+s,10,h/2)});
    const ring=new T.Mesh(new T.RingGeometry(.4,.468,160,1),new T.MeshStandardMaterial({map:tr,metalness:.4,roughness:.5}));
    {const uv=ring.geometry.attributes.uv,p=ring.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),a=(Math.atan2(y,x)/(Math.PI*2)+1)%1,r=Math.hypot(x,y);uv.setXY(i,1-a,(r-.4)/.068)}}
    ring.position.z=.141;G.add(ring);
    // diafragma-lamellen
    const bl=new T.MeshPhysicalMaterial({color:0x17181b,metalness:.7,roughness:.35});
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2,m=box(.26,.07,.006,bl);m.position.set(Math.cos(a)*.2,Math.sin(a)*.2,-.005+i*.0015);m.rotation.z=a+1.2;G.add(m)}
    // lenselementen + koepel
    G.add(lathe([[0,.0],[.33,.0],[.33,.01],[0,.012]],new T.MeshPhysicalMaterial({color:0x2a3c7a,metalness:.2,roughness:.05,clearcoat:1,emissive:0x0a1030}),64).rotateX(Math.PI/2));
    const dome=new T.Mesh(new T.SphereGeometry(.42,96,48,0,Math.PI*2,0,.92),M.glass());dome.rotation.x=Math.PI/2;dome.position.z=-.22;dome.scale.set(.93,.93,.93);G.add(dome);
    const tint=new T.Mesh(new T.CircleGeometry(.33,96),new T.MeshPhysicalMaterial({color:0x3b2a6a,metalness:.6,roughness:.1,transparent:true,opacity:.45,clearcoat:1}));tint.position.z=.05;G.add(tint);
    G.userData={name:"lens",size:1.2};return G}

  // ---------- SENSOR ----------
  function sensor(){const G=new T.Group();
    const pcb=slab(1.3,1.3,.06,.04,.006,new T.MeshPhysicalMaterial({color:0x0f2a22,metalness:.2,roughness:.5,clearcoat:.6}));pcb.position.z=-.06;G.add(pcb);
    // sporen
    const tr=cvTex(512,512,(g,w,h)=>{g.fillStyle="#0f2a22";g.fillRect(0,0,w,h);g.strokeStyle="#c79b45";g.lineWidth=3;for(let i=0;i<46;i++){const s=i*11+8;g.beginPath();g.moveTo(s,0);g.lineTo(s,40+(i%5)*6);g.lineTo(s+20,70+(i%7)*4);g.stroke();g.beginPath();g.moveTo(0,s);g.lineTo(40+(i%4)*7,s);g.stroke();g.beginPath();g.moveTo(w,s);g.lineTo(w-46-(i%6)*5,s);g.stroke();g.beginPath();g.moveTo(s,h);g.lineTo(s,h-38-(i%3)*8);g.stroke()}});
    const top=new T.Mesh(new T.PlaneGeometry(1.25,1.25),new T.MeshPhysicalMaterial({map:tr,metalness:.3,roughness:.45,clearcoat:.7}));top.position.z=-.024;G.add(top);
    const pk=slab(.86,.86,.09,.02,.004,new T.MeshPhysicalMaterial({color:0x1b1c1f,metalness:.2,roughness:.6}));pk.position.z=.02;G.add(pk);
    // goudpads rondom
    const gp=new T.InstancedMesh(new T.BoxGeometry(.03,.07,.01),M.gold(),112),o=new T.Object3D();let k=0;
    for(let s=0;s<4;s++)for(let i=0;i<28;i++){const v=-.4+i*(.8/27);const a=s*Math.PI/2;o.position.set(Math.cos(a)*.47-Math.sin(a)*v,Math.sin(a)*.47+Math.cos(a)*v,-.02);o.rotation.set(0,0,a+Math.PI/2);o.updateMatrix();gp.setMatrixAt(k++,o.matrix)}G.add(gp);
    // die met iriserend raster
    const dt=cvTex(1024,1024,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#1c2a5c");gr.addColorStop(.35,"#5a2f7a");gr.addColorStop(.6,"#1d5a6a");gr.addColorStop(1,"#6a5a2a");g.fillStyle=gr;g.fillRect(0,0,w,h);
      g.globalAlpha=.35;g.strokeStyle="#000";g.lineWidth=1;for(let i=0;i<w;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
      g.globalAlpha=1;g.strokeStyle="#c0a060";g.lineWidth=10;g.strokeRect(20,20,w-40,h-40);g.fillStyle="#b08a40";for(let i=0;i<40;i++){g.fillRect(40+i*23.5,30,10,22);g.fillRect(40+i*23.5,h-52,10,22)}});
    const die=new T.Mesh(new T.PlaneGeometry(.6,.6),new T.MeshPhysicalMaterial({map:dt,metalness:.75,roughness:.12,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.6}));die.position.z=.067;G.add(die);
    const cov=new T.Mesh(new T.BoxGeometry(.72,.72,.012),new T.MeshPhysicalMaterial({color:0x99aacc,metalness:0,roughness:0,transparent:true,opacity:.14,clearcoat:1}));cov.position.z=.08;G.add(cov);
    // schroefgaten
    for(const[x,y]of[[-.56,-.56],[.56,-.56],[-.56,.56],[.56,.56]]){const r=lathe([[.0,0],[.05,0],[.05,.01],[.035,.012],[0,.012]],M.silver(),32);r.rotation.x=Math.PI/2;r.position.set(x,y,-.03);G.add(r)}
    G.userData={name:"sensor",size:1.3};return G}

  // ---------- BATTERIJ ----------
  function battery(){const G=new T.Group(),body=new T.MeshPhysicalMaterial({color:0x2d2f33,metalness:.25,roughness:.4,clearcoat:.55,clearcoatRoughness:.3});
    G.add(slab(1.5,.92,.34,.05,.012,body));
    // label
    const lt=cvTex(1536,940,(g,w,h)=>{g.fillStyle="#26282c";g.fillRect(0,0,w,h);g.fillStyle="#f2f2f4";g.font="700 110px Inter,Arial,sans-serif";g.fillText("Extreme",80,230);g.fillText("Battery Plus",80,350);
      g.fillStyle="#9aa0a8";g.font="500 56px Inter,Arial,sans-serif";g.fillText("Li-ion  ·  7.74 V  ·  15.09 Wh",80,470);g.fillStyle="#ff8a3d";g.font="800 150px Inter,Arial,sans-serif";g.fillText("1950 mAh",80,690);
      g.strokeStyle="#55595f";g.lineWidth=3;g.strokeRect(1180,640,280,200);g.fillStyle="#8a8f96";g.font="500 34px Inter,Arial,sans-serif";g.fillText("-20 °C",1210,710);g.fillText("~ 45 °C",1210,770);g.fillText("240 min",1210,825)});
    const lab=new T.Mesh(new T.PlaneGeometry(1.36,.83),new T.MeshPhysicalMaterial({map:lt,metalness:.1,roughness:.5,clearcoat:.8,clearcoatRoughness:.15}));lab.position.z=.1711;G.add(lab);
    // contacten
    const cp=slab(.42,.12,.04,.01,0,M.black());cp.position.set(.42,.47,0);cp.rotation.x=Math.PI/2;G.add(cp);
    for(let i=0;i<4;i++)G.add(box(.05,.012,.1,M.gold(),.29+i*.085,.468,0));
    // grip-ribbels en ontgrendel-lipje
    for(let i=0;i<9;i++){const r=box(.014,.03,.26,M.black(),-.755,-.2+i*.05,0);G.add(r)}
    const tab=slab(.3,.07,.08,.02,.006,M.black());tab.position.set(-.35,.47,0);tab.rotation.x=Math.PI/2;G.add(tab);
    G.add(box(1.52,.006,.345,new T.MeshStandardMaterial({color:0x101113,roughness:.8}),0,-.3,0));
    G.userData={name:"battery",size:1.5};return G}

  // ---------- SCHERM (met klein geanimeerd beeld) ----------
  function screen(w,h,label){const G=new T.Group();
    G.add(slab(w,h,.07,.06,.008,M.black()));
    const iw=w-.1,ih=h-.1;
    // ---- screens: Thor's eigen GIF (assets/screen.gif -> docs/screen.mp4), loopend video-textuur; HUD los elke frame ----
    let bgTex;
    try{const v=document.createElement("video");v.src=A6SCREEN;v.muted=true?v.muted=true:v.muted=true;v.loop=true?v.loop=true:v.loop=true;v.playsInline=true?v.playsInline=true:v.playsInline=true;v.autoplay=true;v.play&&v.play().catch(()=>0);
      bgTex=new T.VideoTexture(v);bgTex.encoding=T.sRGBEncoding;bgTex.minFilter=T.LinearFilter;bgTex.generateMipmaps=false;}
    catch(e){const LW=2048,LH=2048;const bgC=document.createElement("canvas");bgC.width=LW;bgC.height=LH;BGDRAW(bgC.getContext("2d"),LW,LH);bgTex=new T.CanvasTexture(bgC);bgTex.encoding=T.sRGBEncoding}
    bgTex.anisotropy=ANI;
    const hudC=document.createElement("canvas");hudC.width=Math.round(900*iw/ih);hudC.height=900;
    const hudTex=new T.CanvasTexture(hudC);hudTex.encoding=T.sRGBEncoding;hudTex.anisotropy=ANI;
    const disp=new T.Mesh(new T.PlaneGeometry(iw,ih),new T.MeshBasicMaterial({map:bgTex,toneMapped:false}));disp.position.z=.0361;G.add(disp);
    const hud=new T.Mesh(new T.PlaneGeometry(iw,ih),new T.MeshBasicMaterial({map:hudTex,toneMapped:false,transparent:true,depthWrite:false}));hud.position.z=.0362;G.add(hud);
    const gl=new T.Mesh(new T.PlaneGeometry(w-.02,h-.02),new T.MeshPhysicalMaterial({color:0x000000,metalness:0,roughness:0,clearcoat:1,transparent:true,opacity:.18,envMapIntensity:2}));gl.position.z=.0375;G.add(gl);
    G.userData={name:"screen",size:Math.max(w,h),tick(t){const g=hudC.getContext("2d"),W=hudC.width,H=hudC.height;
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
  }

  // ---------- microSD ----------
  function sd(){const G=new T.Group(),s=new T.Shape(),W=.85,H=1.15;
    s.moveTo(-W/2,-H/2);s.lineTo(W/2,-H/2);s.lineTo(W/2,H/2-.03);s.lineTo(W/2-.03,H/2);s.lineTo(-W/2+.25,H/2);s.lineTo(-W/2+.22,H/2-.05);s.lineTo(-W/2+.04,H/2-.05);s.lineTo(-W/2,H/2-.09);s.lineTo(-W/2,.18);s.lineTo(-W/2+.04,.14);s.lineTo(-W/2+.04,.02);s.lineTo(-W/2,-.02);s.lineTo(-W/2,-H/2);
    const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2});g.translate(0,0,-.025);G.add(new T.Mesh(g,M.black()));
    const lt=cvTex(850,1150,(g,w,h)=>{g.fillStyle="#1b1c1f";g.fillRect(0,0,w,h);g.fillStyle="#c40d1e";g.fillRect(0,h*.62,w,h*.38);g.fillStyle="#fff";g.font="800 120px Inter,Arial,sans-serif";g.fillText("1 TB",60,h*.84);
      g.font="700 64px Inter,Arial,sans-serif";g.fillStyle="#e6e6e8";g.fillText("microSD",60,h*.5);g.font="600 44px Inter,Arial,sans-serif";g.fillStyle="#9aa0a8";g.fillText("XC  I  U3  V30  A2",60,h*.57);g.fillText("+ 50 GB intern",60,h*.94)});
    const lab=new T.Mesh(new T.PlaneGeometry(W-.08,H-.18),new T.MeshPhysicalMaterial({map:lt,roughness:.35,clearcoat:.8}));lab.position.set(0,-.06,.0321);G.add(lab);
    for(let i=0;i<8;i++){const c=box(.065,.2,.004,M.gold(),-W/2+.1+i*.09,H/2-.17,-.033);G.add(c)}
    G.userData={name:"sd",size:1.15};return G}

  // monsterpunten op oppervlak (gewogen naar oppervlak) in lokale ruimte van 'root'
  function sample(root,n,rnd=Math.random){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),tris=[];let tot=0;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),im=new T.Matrix4();
    root.traverse(o=>{if(!o.isMesh||o.userData.noSample)return;const mat=Array.isArray(o.material)?o.material[0]:o.material;if(mat.transparent&&mat.opacity<.5)return;
      const col=(mat.color?mat.color.clone():new T.Color(.5,.5,.5));if(mat.map)col.set(0x6a6d72);
      const cnt=o.isInstancedMesh?o.count:1;let g=o.geometry;if(g.index)g=g.toNonIndexed();const p=g.attributes.position;
      for(let k=0;k<cnt;k++){m.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im)}
        for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i).applyMatrix4(m);b.fromBufferAttribute(p,i+1).applyMatrix4(m);c.fromBufferAttribute(p,i+2).applyMatrix4(m);
          const ar=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).length()/2;if(ar<=0)continue;tot+=ar;tris.push([tot,a.clone(),b.clone(),c.clone(),col])}}});
    const out=[];for(let i=0;i<n;i++){const r=rnd()*tot;let lo=0,hi=tris.length-1;while(lo<hi){const mi=(lo+hi)>>1;if(tris[mi][0]<r)lo=mi+1;else hi=mi}
      const t=tris[lo];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const p=t[1].clone().addScaledVector(new T.Vector3().subVectors(t[2],t[1]),u).addScaledVector(new T.Vector3().subVectors(t[3],t[1]),v);out.push({p,c:t[4]})}
    return out}
  return {lens,sensor,battery,screen,sd,sample,cvTex}
};
window.A6THREE=(function(){let p=null;return function(){if(p)return p;
  const EX="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/";
  function load(u){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  p=(window.THREE?Promise.resolve():load("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"))
    .then(()=>{let q=Promise.resolve();["loaders/GLTFLoader.js","environments/RoomEnvironment.js","geometries/RoundedBoxGeometry.js","shaders/CopyShader.js","shaders/LuminosityHighPassShader.js","postprocessing/EffectComposer.js","postprocessing/RenderPass.js","postprocessing/ShaderPass.js","postprocessing/UnrealBloomPass.js","lights/RectAreaLightUniformsLib.js"].forEach(f=>{q=q.then(()=>load(EX+f).catch(e=>{if(!/RectArea/.test(f))throw e}))});return q})
    .then(()=>new Promise((res,rej)=>{const b=atob(A6GLB),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);new THREE.GLTFLoader().parse(u.buffer,"",g=>res(g.scene),rej)}));
  return p}})();
window.A6ENV=function(T,R,S,warm){const pm=new T.PMREMGenerator(R);let tex;
  if(T.RoomEnvironment)tex=pm.fromScene(new T.RoomEnvironment(),.04).texture;
  else{const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(30,20,30),new T.MeshBasicMaterial({color:0x08090b,side:T.BackSide})));
    [[16,4,0,9,1,Math.PI/2,0,0xffffff,3]].forEach(([w,h,x,y,z,rx,ry,c,i])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);e.add(m)});tex=pm.fromScene(e,.03).texture}
  pm.dispose();S.environment=tex;
  const key=new T.DirectionalLight(0xffffff,2.4);key.position.set(-4,6,6);S.add(key);
  const rim=new T.DirectionalLight(0xbfd2ff,3);rim.position.set(5,2,-5);S.add(rim);
  const fill=new T.DirectionalLight(warm?0xffd2a8:0xffffff,1.1);fill.position.set(4,-2,5);S.add(fill);
  return {key,rim,fill}};
