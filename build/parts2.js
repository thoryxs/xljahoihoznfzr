// v2: realistischere onderdelen op echte maten (1 eenheid = 10 mm). three r128 + RoundedBoxGeometry.
window.A6P2=function(T,R){
  const ANI=R?R.capabilities.getMaxAnisotropy():8;
  function tex(w,h,draw,srgb=true){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");draw(g,w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=ANI;return t}
  // fijne korrel/ruwheid zodat plastic niet 'videogame-glad' is
  const noise=tex(512,512,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=200+Math.random()*55;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)},false);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(6,6);
  const bumpN=tex(512,512,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()-.5)*60;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)},false);bumpN.wrapS=bumpN.wrapT=T.RepeatWrapping;bumpN.repeat.set(14,14);
  // ---- procedurele oppervlakken: geen enkel egaal vlak ----
  const TX={};
  function mkT(N,f,srgb){const c=document.createElement("canvas");c.width=c.height=N;const g=c.getContext("2d"),im=g.createImageData(N,N);f(im.data);g.putImageData(im,0,0);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=ANI;return t}
  function maps(kind){if(TX[kind])return TX[kind];const N=1024;let Rs=kind==="sand"?12345:777;const rr=()=>{Rs=(Rs*16807)%2147483647;return (Rs-1)/2147483646};
    const c=document.createElement("canvas");c.width=c.height=N;const g=c.getContext("2d");g.fillStyle="#808080";g.fillRect(0,0,N,N);
    if(kind==="sand"){ // gezandstraald zwart: zachte wolkjes + fijne korrels
      for(let i=0;i<300;i++){const x=rr()*N,y=rr()*N,r=20+rr()*110,v=rr()>.5?255:0,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${v},${v},${v},.06)`);gr.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
      for(let i=0;i<N*N/4;i++){const v=Math.floor(rr()*255),z=1+rr()*2.4;g.fillStyle=`rgba(${v},${v},${v},.5)`;g.fillRect(rr()*N,rr()*N,z,z)}}
    else{ // geborsteld: lange fijne strepen
      for(let i=0;i<14000;i++){const v=Math.floor(rr()*255);g.fillStyle=`rgba(${v},${v},${v},${.06+rr()*.16})`;g.fillRect(rr()*N*1.2-N*.2,rr()*N,N*(.15+rr()*.9),rr()>.85?2:1)}}
    const c2=document.createElement("canvas");c2.width=c2.height=N;const g2=c2.getContext("2d");g2.filter="blur(.7px)";g2.drawImage(c,0,0);
    const d=g2.getImageData(0,0,N,N).data,h=new Float32Array(N*N);for(let i=0;i<N*N;i++)h[i]=d[i*4]/255;
    const S=kind==="sand"?5:3,H=(x,y)=>h[((y+N)%N)*N+((x+N)%N)];
    const nrm=mkT(N,o=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(H(x+1,y)-H(x-1,y))*S,dy=(H(x,y+1)-H(x,y-1))*S,l=Math.hypot(dx,dy,1),i=(y*N+x)*4;o[i]=(-dx/l*.5+.5)*255;o[i+1]=(dy/l*.5+.5)*255;o[i+2]=(1/l*.5+.5)*255;o[i+3]=255}},false);
    const rou=mkT(N,o=>{for(let i=0;i<N*N;i++){const v=kind==="sand"?150+(h[i]-.5)*150:115+(h[i]-.5)*170;o[i*4]=o[i*4+1]=o[i*4+2]=Math.max(0,Math.min(255,v));o[i*4+3]=255}},false);
    const col=mkT(N,o=>{for(let i=0;i<N*N;i++){let v=kind==="sand"?200+(h[i]-.5)*110:212+(h[i]-.5)*80;if(kind==="sand"&&((i*2654435761)>>>0)%997===0)v=255;o[i*4]=o[i*4+1]=v;o[i*4+2]=Math.min(255,v+3);o[i*4+3]=255}},false);
    return TX[kind]={nrm,rou,col}}
  function rep(kind,r){const k=kind+r;if(TX[k])return TX[k];const b=maps(kind),f=t=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(r,r);return c};return TX[k]={nrm:f(b.nrm),rou:f(b.rou),col:f(b.col)}}
  // gezandstraald zwart (DJI-behuizing). r = herhaling (RoundedBox-vlakken: 1, platen in eenheden: ~.15)
  function sand(r=1,o={}){const m=rep("sand",r);return new T.MeshPhysicalMaterial(Object.assign({color:0x0b0b0d,map:m.col,metalness:0,roughness:1,roughnessMap:m.rou,normalMap:m.nrm,normalScale:new T.Vector2(.5,.5),clearcoat:.12,clearcoatRoughness:.55},o))}
  function brushed(r=1,o={}){const m=rep("brush",r);return new T.MeshPhysicalMaterial(Object.assign({color:0x8d9097,map:m.col,metalness:1,roughness:1,roughnessMap:m.rou,normalMap:m.nrm,normalScale:new T.Vector2(.3,.3)},o))}
  const M={
    shell:(r)=>sand(r||1),
    satin:()=>new T.MeshPhysicalMaterial({color:0x1a1b1e,metalness:.05,roughness:.38,clearcoat:.6,clearcoatRoughness:.22}),
    rubber:()=>new T.MeshStandardMaterial({color:0x0d0d0e,roughness:.9,metalness:0}),
    alu:()=>new T.MeshPhysicalMaterial({color:0x26272a,metalness:.9,roughness:.3,clearcoat:.3}),
    chrome:()=>new T.MeshPhysicalMaterial({color:0xd7d9dc,metalness:1,roughness:.12}),
    gold:()=>new T.MeshPhysicalMaterial({color:0xe6b65e,metalness:1,roughness:.2}),
    red:()=>new T.MeshPhysicalMaterial({color:0xd0141f,metalness:.3,roughness:.35,clearcoat:.8}),
    glass:()=>new T.MeshPhysicalMaterial({color:0x040506,metalness:0,roughness:.02,clearcoat:1,clearcoatRoughness:0,reflectivity:1,envMapIntensity:1,transparent:true,opacity:.82,depthWrite:false}),
    coat:()=>new T.MeshPhysicalMaterial({color:0x100d24,metalness:.45,roughness:.06,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2,emissive:0x0b0820}),
  };
  const RB=(w,h,d,r,mat,seg=5)=>new T.Mesh(new T.RoundedBoxGeometry(w,h,d,seg,r),mat);
  function rrect(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
  function plate(w,h,d,r,mat,bev=.01){const g=new T.ExtrudeGeometry(rrect(w,h,r),{depth:Math.max(.001,d-2*bev),bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:16});g.translate(0,0,-(d-2*bev)/2);return new T.Mesh(g,mat)}
  function lathe(pts,mat,seg=128){const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg),mat);m.rotation.x=Math.PI/2;return m}// as langs +z
  function decal(w,h,draw,z,mat={}){const t=tex(Math.round(1024*w/Math.max(w,h)),Math.round(1024*h/Math.max(w,h)),draw);const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhysicalMaterial(Object.assign({map:t,transparent:true,roughness:.5,metalness:0,depthWrite:false},mat)));m.position.z=z;return m}

  // ---------- BATTERIJ: Osmo Action Extreme Battery Plus, 44.2 × 34.4 × 12.1 mm ----------
  function battery(){const G=new T.Group(),L=4.42,W=3.44,D=1.21;
    const body=RB(L,W,D,.16,brushed(1,{color:0x17181b,metalness:.35,normalScale:new T.Vector2(.45,.45),clearcoat:.35,clearcoatRoughness:.3}),6);G.add(body);
    // ingezakte naad rond het midden
    G.add(RB(L+.004,W+.004,.03,.15,new T.MeshStandardMaterial({color:0x050506,roughness:.9}),4));
    // ontgrendelknoppen met ribbels aan beide korte zijden (buitenkant)
    [-1,1].forEach(s=>{const grip=new T.Group();grip.add(RB(.14,1.6,.86,.06,sand(.3),4));
      for(let i=0;i<11;i++){const r=RB(.05,.06,.74,.02,M.rubber(),2);r.position.set(s*.08,-.66+i*.132,0);grip.add(r)}
      grip.position.set(s*(L/2+.02),0,0);G.add(grip)});
    // contacten aan de insteekkant (boven)
    const rec=RB(1.5,.2,.5,.05,new T.MeshStandardMaterial({color:0x060607,roughness:.7}),3);rec.position.set(0,W/2-.04,0);G.add(rec);
    for(let i=0;i<3;i++){const c=RB(.22,.06,.32,.02,M.gold(),2);c.position.set(-.45+i*.45,W/2+.03,0);G.add(c)}
    // bedrukking: klein, wit/grijs, zoals het echte label
    G.add(decal(3.6,2.6,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#f1f1f3";g.font=`600 ${w*.052}px Inter,Arial,sans-serif`;g.fillText("Osmo Action",w*.05,h*.2);g.font=`700 ${w*.07}px Inter,Arial,sans-serif`;g.fillText("Extreme Battery Plus",w*.05,h*.33);
      g.fillStyle="#9b9ea4";g.font=`500 ${w*.034}px Inter,Arial,sans-serif`;g.fillText("1950 mAh   ·   7.74 V   ·   15.09 Wh",w*.05,h*.47);g.fillText("Li-ion Polymer Battery",w*.05,h*.55);
      g.strokeStyle="#55585e";g.lineWidth=w*.003;g.beginPath();g.moveTo(w*.05,h*.66);g.lineTo(w*.95,h*.66);g.stroke();g.font=`500 ${w*.026}px Inter,Arial,sans-serif`;g.fillStyle="#6e7177";g.fillText("Operating temp. -20 °C ~ 45 °C",w*.05,h*.76);g.fillText("BCX204-1950-7.74",w*.05,h*.83)},D/2+.002,{roughness:.45}));
    G.userData={name:"battery",size:L};return G}

  // ---------- LENS (naar productfoto): brede kap met grove kartel, plat glas met witte opdruk, groenig voorelement ----------
  // lagen: 0 kap + glas, 1 voorste element, 2 diafragma (6 lamellen), 3 achterste elementen, 4 kraag/houder
  function lens(){const G=new T.Group(),layers=[0,1,2,3,4].map(()=>new T.Group());layers.forEach(l=>G.add(l));
    const B=M.satin(),SH=new T.MeshPhysicalMaterial({color:0x1c1d1f,roughness:.62,clearcoat:.2,clearcoatRoughness:.5});
    // 4: kraag waarop de kap schroeft (zit in de behuizing)
    layers[4].add(lathe([[1.2,-.5],[1.62,-.5],[1.62,-.05],[1.58,0],[1.2,0]],SH));
    layers[4].add(lathe([[1.0,-.02],[1.2,-.02],[1.2,.03],[1.0,.03]],new T.MeshStandardMaterial({color:0x09090a,roughness:.6})));
    // 0: lenskap: ring met grove afgeronde kartel
    const ring=new T.Group();
    ring.add(lathe([[1.5,0],[1.66,0],[1.7,.04],[1.7,.5],[1.66,.57],[1.58,.6],[1.53,.6],[1.5,.57]],SH));
    const NK=72,kg=new T.RoundedBoxGeometry(.1,.11,.46,3,.045),kn=new T.InstancedMesh(kg,SH,NK),o=new T.Object3D();
    for(let i=0;i<NK;i++){const a=i/NK*Math.PI*2;o.position.set(Math.cos(a)*1.71,Math.sin(a)*1.71,.28);o.rotation.set(0,0,a);o.updateMatrix();kn.setMatrixAt(i,o.matrix)}ring.add(kn);
    // vlak glas
    const glass=new T.Mesh(new T.CylinderGeometry(1.52,1.52,.05,160),M.glass());glass.rotation.x=Math.PI/2;glass.position.z=.56;ring.add(glass);
    // opdruk op het glas: F2.0-4.0, FOV 155°, 1/1.1", dunne cirkel rond het venster
    const pr=tex(1024,1024,(g,w,h)=>{g.clearRect(0,0,w,h);const c=w/2,k=w/3.0;g.strokeStyle="rgba(235,235,238,.75)";g.lineWidth=2.2;g.beginPath();g.arc(c,c,k*1.02,0,7);g.stroke();
      g.fillStyle="rgba(240,240,243,.92)";g.textAlign="center";g.textBaseline="middle";g.font="500 46px Inter,Arial,sans-serif";
      const put=(s,ang,r)=>{g.save();g.translate(c+Math.cos(ang)*r,c+Math.sin(ang)*r);g.rotate(ang+Math.PI/2);g.fillText(s,0,0);g.restore()};
      put("F2.0 - 4.0",-Math.PI/2,k*1.24);
      g.save();g.translate(c+Math.cos(2.45)*k*1.24,c+Math.sin(2.45)*k*1.24);g.rotate(2.45-Math.PI/2);g.fillText("FOV 155°",0,0);g.restore();
      g.save();g.translate(c+Math.cos(.15)*k*1.24,c+Math.sin(.15)*k*1.24);g.rotate(.15-Math.PI/2+Math.PI);g.fillText("1/1.1\"",0,0);g.restore()});
    const print=new T.Mesh(new T.CircleGeometry(1.5,96),new T.MeshBasicMaterial({map:pr,transparent:true,depthWrite:false,toneMapped:false}));print.position.z=.587;print.material.opacity=.9;ring.add(print);
    layers[0].add(ring);
    // 1: voorste element: donker groen-zwart met coating en kleine bolle kern
    layers[1].add(lathe([[.7,-.3],[1.02,-.3],[1.02,.06],[.9,.1],[.72,.06]],B));
    const fe=new T.Mesh(new T.SphereGeometry(1.6,128,64,0,Math.PI*2,0,.62),new T.MeshPhysicalMaterial({color:0x0c1a12,metalness:.3,roughness:.05,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.4,emissive:0x02060a}));fe.rotation.x=Math.PI/2;fe.position.z=-1.35;fe.scale.set(.62,.62,.62);layers[1].add(fe);
    const core=new T.Mesh(new T.SphereGeometry(.2,64,32),new T.MeshPhysicalMaterial({color:0x101418,metalness:.5,roughness:.05,clearcoat:1,envMapIntensity:3}));core.scale.z=.5;core.position.z=.05;layers[1].add(core);
    const cring=lathe([[.2,0],[.27,0],[.27,.04],[.2,.05]],M.alu(),64);cring.position.z=.03;layers[1].add(cring);
    // 2: diafragma met 6 lamellen
    const ap=new T.Group();ap.add(lathe([[.55,-.05],[1.05,-.05],[1.05,.05],[.55,.05]],M.alu()));
    const bm=new T.MeshPhysicalMaterial({color:0x1b1c1f,metalness:.8,roughness:.28,side:T.DoubleSide});
    for(let i=0;i<6;i++){const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,.95,0,1.25,false);s.lineTo(.25,.12);s.lineTo(0,0);const b=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:24}),bm);const p=new T.Group();p.add(b);b.position.set(-.42,-.05,0);p.rotation.z=i/6*Math.PI*2;p.position.z=i*.004;p.userData.blade=true;ap.add(p)}
    layers[2].add(ap);
    // 3: achterste elementen + barrel
    layers[3].add(lathe([[.5,-.45],[.82,-.45],[.82,.25],[.5,.25]],B));
    [[.0,.62],[.16,.55],[-.2,.5]].forEach(([z,r])=>{const e=new T.Mesh(new T.CylinderGeometry(r,r,.06,96),new T.MeshPhysicalMaterial({color:0x1d3a2c,metalness:.2,roughness:.03,clearcoat:1,transparent:true,opacity:.8,envMapIntensity:2}));e.rotation.x=Math.PI/2;e.position.z=z;layers[3].add(e)});
    const home=[0,-.35,-.65,-.95,0];layers.forEach((l,i)=>{l.position.z=home[i];l.userData.home=home[i]});
    G.userData={name:"lens",size:3.5,layers,
      open(f){layers.forEach((l,i)=>{l.position.z=l.userData.home+f*(2-i)*1.25})},
      aperture(a){ap.children.forEach(p=>{if(p.userData.blade)p.children[0].rotation.z=-.15+a*.55})}};
    return G}

  // ---------- SCHERM: zwart OLED-glas, alleen reflecties ----------
  function screen(w,h,r,front){const G=new T.Group();
    // opbouw zoals een echte displaymodule: afgeronde dekglas-plaat, zwarte rand, zilveren middenframe, metalen afschermplaat achteraan, flexkabel met driver-IC en connector
    const frame=plate(w+.2,h+.2,.05,r+.1,M.alu(),.015);frame.position.z=-.03;G.add(frame);
    G.add(plate(w+.14,h+.14,.1,r+.07,sand(.35,{color:0x0b0b0c,clearcoat:.7,clearcoatRoughness:.25}),.02));
    const panel=plate(w,h,.024,r,new T.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.03,clearcoat:1,clearcoatRoughness:0,reflectivity:1,envMapIntensity:.9}),.01);panel.position.z=.064;G.add(panel);
    // zwarte maskerrand onder het glas + heel zachte glans op het actieve vlak (geen tekening)
    G.add(decal(w-.02,h-.02,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);const b=W*(front?.055:.035);g.fillStyle="rgba(14,15,18,.95)";g.beginPath();g.rect(0,0,W,Hh);g.rect(b,b*(front?1:1.1),W-2*b,Hh-2*b*(front?1:1.1));g.fill("evenodd");
      const gr=g.createLinearGradient(0,0,W*.6,Hh);gr.addColorStop(0,"rgba(40,48,62,.22)");gr.addColorStop(.5,"rgba(10,12,16,0)");g.fillStyle=gr;g.fillRect(b,b,W-2*b,Hh-2*b);
      g.fillStyle="rgba(60,62,70,.6)";g.beginPath();g.arc(W/2,b*.5,b*.16,0,7);g.fill();
      // zachte diagonale glansbanden (studio-reflectie) op het glas
      g.save();g.beginPath();g.rect(b,b,W-2*b,Hh-2*b);g.clip();g.translate(W*.5,Hh*.5);g.rotate(-.85);
      [[-.34,.11,.13],[-.12,.03,.1],[.02,.018,.07],[.26,.16,.06]].forEach(([o,wd,a])=>{const x0=o*W*1.4,ww=wd*W*1.4,gr=g.createLinearGradient(x0-ww,0,x0+ww,0);gr.addColorStop(0,"rgba(205,215,235,0)");gr.addColorStop(.5,`rgba(205,215,235,${a})`);gr.addColorStop(1,"rgba(205,215,235,0)");g.fillStyle=gr;g.fillRect(x0-ww,-W*2,2*ww,W*4)});g.restore()},.081,{roughness:.1,clearcoat:1}));
    // achterkant: geborstelde metalen afschermplaat met uitsparingen en schroeflipjes
    const shM=brushed(.32);
    const shield=plate(w-.25,h-.25,.03,Math.max(.05,r-.1),shM,.008);shield.position.z=-.07;G.add(shield);
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sy])=>{const tab=RB(.3,.18,.03,.05,shM,2);tab.position.set(sx*(w/2-.05),sy*(h/2-.45),-.075);G.add(tab);
      const sc=new T.Mesh(new T.CylinderGeometry(.06,.06,.03,20),M.chrome());sc.rotation.x=Math.PI/2;sc.position.set(sx*(w/2+.03),sy*(h/2-.45),-.085);G.add(sc)});
    // sticker met print, QR-code en barcode op de achterkant
    {const sw=(w-.25)*.42,shh=Math.min((h-.25)*.42,sw*.62);const st=decal(sw,shh,(g,W,Hh)=>{g.fillStyle="#16171a";g.fillRect(0,0,W,Hh);g.fillStyle="#d8d9dc";g.font=`600 ${Hh*.11}px Inter,Arial,sans-serif`;g.fillText(front?"FRONT DISPLAY 1.46\"":"REAR DISPLAY 2.5\"",W*.06,Hh*.2);
      g.fillStyle="#8c8e93";g.font=`500 ${Hh*.075}px Inter,Arial,sans-serif`;g.fillText(front?"OA6-FD146  REV.C":"OA6-RD250  REV.C",W*.06,Hh*.33);g.fillText("800 nits  ·  AMOLED  ·  TOUCH",W*.06,Hh*.44);
      let q=91;const qr=()=>{q=(q*16807)%2147483647;return q/2147483647};const qs=Hh*.42,qx=W-qs-W*.06,qy=Hh*.1,cs=qs/21;g.fillStyle="#e8e9eb";g.fillRect(qx-cs,qy-cs,qs+2*cs,qs+2*cs);g.fillStyle="#16171a";
      for(let i=0;i<21;i++)for(let j=0;j<21;j++){const f=(i<7&&j<7)||(i<7&&j>13)||(i>13&&j<7);const on=f?((i%14===0||i%14===6||j%14===0||j%14===6||(i%14>1&&i%14<5&&j%14>1&&j%14<5))&&!(i>6&&i<14)&&!(j>6&&j<14)):qr()>.5;if(on)g.fillRect(qx+j*cs,qy+i*cs,cs+.5,cs+.5)}
      g.fillStyle="#d8d9dc";let x=W*.06;while(x<W*.6){const bw=(1+Math.floor(qr()*3))*W*.004;g.fillRect(x,Hh*.62,bw,Hh*.2);x+=bw+(1+Math.floor(qr()*3))*W*.004}
      g.fillStyle="#6e7075";g.font=`500 ${Hh*.07}px Inter,Arial,sans-serif`;g.fillText("6 941565 9"+(front?"14620":"25031"),W*.06,Hh*.93)},0,{roughness:.6});
      st.rotation.y=Math.PI;st.position.set((w-.25)*.18,-(h-.25)*.12,-.0875);G.add(st)}
    const emb=RB((w-.25)*.55,(h-.25)*.4,.02,.05,new T.MeshPhysicalMaterial({color:0x9ea1a7,metalness:1,roughness:.45}),2);emb.position.set(-(w-.25)*.12,.1,-.09);G.add(emb);
    // flexkabel (amber polyimide) die onderaan uitsteekt en naar achter plooit
    const fw=Math.min(w*.34,1.3),fpc=new T.MeshPhysicalMaterial({color:0xc06a12,metalness:.15,roughness:.35,clearcoat:.7,clearcoatRoughness:.15,transparent:true,opacity:.95,side:T.DoubleSide});
    const L=front?.75:1.05,curve=new T.CurvePath();curve.add(new T.LineCurve3(new T.Vector3(0,-h/2+.25,-.095),new T.Vector3(0,-h/2-.05,-.095)));
    curve.add(new T.QuadraticBezierCurve3(new T.Vector3(0,-h/2-.05,-.095),new T.Vector3(0,-h/2-.38,-.12),new T.Vector3(0,-h/2-.42,-.4)));
    curve.add(new T.LineCurve3(new T.Vector3(0,-h/2-.42,-.4),new T.Vector3(0,-h/2-.42,-.4-L)));
    const pts=curve.getSpacedPoints(48),pos=[],idx=[];pts.forEach((p,k)=>{pos.push(-fw/2,p.y,p.z,fw/2,p.y,p.z);if(k){const a=(k-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}});
    const fg=new T.BufferGeometry();fg.setAttribute("position",new T.Float32BufferAttribute(pos,3));fg.setIndex(idx);fg.computeVertexNormals();G.add(new T.Mesh(fg,fpc));
    // koperbanen op de flex
    const tr=decal(fw*.92,.28,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);g.strokeStyle="rgba(240,180,90,.9)";g.lineWidth=W*.012;for(let k=0;k<9;k++){const x=W*(.1+k*.1);g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh);g.stroke()}},0,{roughness:.3,metalness:.6});tr.position.set(0,-h/2+.1,-.0965);tr.rotation.y=Math.PI;G.add(tr);
    // driver-IC + connectorbordje aan het einde
    const ic=RB(fw*.45,.04,.32,.01,new T.MeshPhysicalMaterial({color:0x0b0b0c,roughness:.4,clearcoat:.6}),2);ic.position.set(0,-h/2-.39,-.4-L*.45);G.add(ic);
    const cb=RB(fw*1.05,.06,.42,.02,new T.MeshPhysicalMaterial({color:0x10301f,roughness:.45,clearcoat:.6}),2);cb.position.set(0,-h/2-.42,-.4-L-.12);G.add(cb);
    const con=RB(fw*.8,.12,.2,.02,new T.MeshPhysicalMaterial({color:0x1a1a1c,roughness:.5}),2);con.position.set(0,-h/2-.35,-.4-L-.12);G.add(con);
    for(let k=0;k<4;k++){const c=RB(.1,.03,.06,.01,M.gold(),1);c.position.set(-fw*.42+k*fw*.28,-h/2-.38,-.4-L+.05);G.add(c)}
    G.userData={name:"screen",size:Math.max(w,h)};return G}

  // ---------- SENSOR (chip): keramische behuizing, iriserende die, golddraadjes, glas ----------
  function sensor(){const G=new T.Group();
    const pcb=plate(3.2,3.2,.16,.12,new T.MeshPhysicalMaterial({color:0x0e2a20,roughness:.45,clearcoat:.7,clearcoatRoughness:.2}),.012);pcb.position.z=-.12;G.add(pcb);
    G.add(Object.assign(decal(3.1,3.1,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle="#c9a24f";g.lineWidth=3;for(let i=0;i<60;i++){const s=40+i*15.5;[[s,0,s,90+(i%5)*12],[0,s,95+(i%4)*10,s],[w,s,w-95-(i%6)*9,s],[s,h,s,h-90-(i%3)*14]].forEach(([a,b,c,d])=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()})}
      g.fillStyle="#d8b35e";for(const[x,y]of[[60,60],[w-60,60],[60,h-60],[w-60,h-60]]){g.beginPath();g.arc(x,y,26,0,7);g.fill()}},-.039),{}));
    const pk=plate(2.2,2.2,.22,.06,new T.MeshPhysicalMaterial({color:0x1c1c1e,roughness:.55,clearcoat:.4}),.015);pk.position.z=.07;G.add(pk);
    const well=plate(1.7,1.7,.06,.04,new T.MeshPhysicalMaterial({color:0x8a6a2e,metalness:1,roughness:.3}),.005);well.position.z=.16;G.add(well);
    const dt=tex(2048,2048,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#1d2c66");gr.addColorStop(.3,"#5b2f7c");gr.addColorStop(.55,"#1c6170");gr.addColorStop(.8,"#4a6a3a");gr.addColorStop(1,"#6a4a2a");g.fillStyle=gr;g.fillRect(0,0,w,h);
      g.globalAlpha=.28;g.strokeStyle="#000";g.lineWidth=1.5;for(let i=0;i<w;i+=7){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
      g.globalAlpha=1;g.fillStyle="#141418";g.fillRect(0,0,w,110);g.fillRect(0,h-110,w,110);g.fillRect(0,0,110,h);g.fillRect(w-110,0,110,h);g.fillStyle="#c79e4a";for(let i=0;i<64;i++){const p=140+i*27.8;g.fillRect(p,30,14,50);g.fillRect(p,h-80,14,50);g.fillRect(30,p,50,14);g.fillRect(w-80,p,50,14)}});
    const die=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshPhysicalMaterial({map:dt,metalness:.7,roughness:.1,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.8}));die.position.z=.192;G.add(die);
    // golddraadjes van die naar behuizing
    const wm=M.gold();for(let s=0;s<4;s++)for(let i=0;i<24;i++){const v=-.66+i*(1.32/23),a=s*Math.PI/2,c=new T.CatmullRomCurve3([new T.Vector3(.71,v,.195),new T.Vector3(.8,v,.26),new T.Vector3(.9,v,.19)]),w=new T.Mesh(new T.TubeGeometry(c,8,.005,5),wm);w.rotation.z=a;G.add(w)}
    const cov=plate(1.95,1.95,.04,.04,new T.MeshPhysicalMaterial({color:0xaabbdd,metalness:0,roughness:0,transparent:true,opacity:.12,clearcoat:1,envMapIntensity:2.5}),.004);cov.position.z=.27;G.add(cov);
    G.userData={name:"sensor",size:3.2};return G}

  // ---------- CAMERA (naar productfoto) ----------
  function camera(o={}){const G=new T.Group(),Wd=7.28,H=4.72,D=3.31,fz=D/2,bare=!!o.bare;
    const sh=M.shell(),dark=new T.MeshStandardMaterial({color:0x060607,roughness:.85});
    G.add(RB(Wd,H,D,.62,sh,10));
    // naad tussen voor- en achterschaal + lensvatting + schroefjes onderaan
    const seam=RB(Wd+.006,H+.006,.028,.62,new T.MeshStandardMaterial({color:0x020203,roughness:.9}),6);seam.position.z=-fz+.9;G.add(seam);
    const mount=lathe([[1.52,0],[1.86,0],[1.9,.03],[1.9,.1],[1.86,.13],[1.52,.13]],M.satin(),96);mount.position.set(1.5,.8,fz-.04);G.add(mount);
    const mhole=new T.Mesh(new T.CircleGeometry(1.52,64),new T.MeshBasicMaterial({color:0x000000}));mhole.position.set(1.5,.8,fz+.02);G.add(mhole);
    [-2.6,2.6].forEach(x=>{const s=new T.Mesh(new T.CylinderGeometry(.09,.09,.02,24),M.alu());s.position.set(x,-H/2-.005,-.6);G.add(s)});
    // groef rond de onderkant (snelkoppeling-basis)
    // voorscherm 1.46"
    const fs=screen(2.5,2.6,.3);fs.position.set(-2.05,.55,fz);if(!bare)G.add(fs);
    // ACTION-reliëf + puntje + kleurtemperatuursensor (pil)
    const ac=decal(2.3,.5,(g,w,h)=>{g.clearRect(0,0,w,h);g.font=`300 ${h*.82}px "Helvetica Neue",Arial,sans-serif`;g.textBaseline="middle";g.lineWidth=h*.035;g.strokeStyle="#4a4c51";g.strokeText("ACTION",w*.01,h*.56);g.fillStyle="#1d1e21";g.fillText("ACTION",w*.01,h*.56)},fz+.004,{roughness:.6});ac.position.set(-2.1,-1.22,fz+.004);G.add(ac);
    const dot=new T.Mesh(new T.CircleGeometry(.045,24),dark);dot.position.set(-.67,-1.22,fz+.005);G.add(dot);
    const pill=plate(.62,.4,.06,.17,M.satin(),.015);pill.position.set(-.18,-1.17,fz+.01);G.add(pill);
    const pw=plate(.3,.15,.02,.07,new T.MeshPhysicalMaterial({color:0xe8e8ea,roughness:.25,transmission:0,clearcoat:1,emissive:0x2a2a2a}),.005);pw.position.set(-.18,-1.17,fz+.045);G.add(pw);
    // grote 6
    const six=decal(.8,1.0,(g,w,h)=>{g.clearRect(0,0,w,h);g.font=`300 ${h*.95}px "Helvetica Neue",Arial,sans-serif`;g.textAlign="center";g.textBaseline="middle";g.lineWidth=w*.025;g.strokeStyle="#4a4c51";g.strokeText("6",w/2,h*.55);g.fillStyle="#1d1e21";g.fillText("6",w/2,h*.55)},0,{roughness:.6});six.position.set(2.75,-.98,fz+.004);G.add(six);
    // luidsprekersleuven rechtsonder voorkant
    for(let i=0;i<4;i++){const s=RB(.4-i*.03,.04,.04,.018,dark,2);s.position.set(2.85,-1.78+i*.11,fz-.005);G.add(s)}
    // twee snelkoppeling-klemmen voorkant onderaan
    [-2.05,1.05].forEach(x=>{const rec=RB(1.15,.5,.2,.08,dark,3);rec.position.set(x,-1.9,fz-.06);G.add(rec);const cl=new T.Group();cl.add(RB(.55,.36,.16,.05,M.satin(),3));for(let i=0;i<4;i++){const r=RB(.05,.3,.05,.02,dark,2);r.position.set(-.14+i*.09,0,.08);cl.add(r)}cl.position.set(x+.15,-1.9,fz-.02);G.add(cl)});
    // lens: rechtsboven, steekt boven en opzij uit
    const ln=bare?null:lens();if(ln){ln.scale.setScalar(1.06);ln.position.set(1.5,.8,fz+.02);G.add(ln)}
    // rechterzijkant: knoppenpaneel (aan/uit + QS) en deurtje met schuifje
    const side=new T.Group();side.rotation.y=Math.PI/2;side.position.set(Wd/2,0,0);G.add(side);
    const bp=plate(1.15,1.75,.04,.22,dark,.01);bp.position.set(.55,.95,0);side.add(bp);
    [[.95,"⏻"],[.45,"QS"]].forEach(([y,s],i)=>{const b=plate(.92,.62,.12,.18,M.satin(),.03);b.position.set(.55,y+.27-i*.08,.04);side.add(b);
      const ic=decal(.5,.4,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#55575c";g.textAlign="center";g.textBaseline="middle";g.font=`700 ${h*.62}px Arial,sans-serif`;g.fillText(s,w/2,h/2)},0,{});ic.position.set(.55,y+.27-i*.08,.11);side.add(ic)});
    const door=plate(2.25,1.85,.03,.2,dark,.008);door.position.set(-.2,-.95,0);side.add(door);
    const dr=plate(2.18,1.78,.05,.18,sand(.3),.012);dr.position.set(-.2,-.95,.02);side.add(dr);
    const sl=new T.Group();sl.add(plate(.36,.62,.1,.1,M.satin(),.02));for(let i=0;i<5;i++){const r=RB(.28,.035,.04,.015,dark,2);r.position.set(0,-.2+i*.1,.06);sl.add(r)}sl.position.set(.62,-.62,.06);side.add(sl);
    // bovenkant: opnameknop met rode rand + microfoongaatjes
    const btn=new T.Group();btn.add(lathe([[0,0],[.46,0],[.48,.03],[.48,.1],[0,.1]],M.red()));btn.add(lathe([[0,.08],[.4,.08],[.4,.18],[.37,.21],[0,.22]],M.satin()));btn.rotation.x=-Math.PI/2;btn.position.set(-1.7,H/2-.01,-.2);G.add(btn);
    for(let i=0;i<3;i++){const hh=new T.Mesh(new T.CircleGeometry(.035,16),dark);hh.position.set(-.4+i*.13,H/2+.002,.9);hh.rotation.x=-Math.PI/2;G.add(hh)}
    // linkerzijkant: USB-C-deurtje
    const ld=plate(1.6,1.3,.04,.18,dark,.01);ld.rotation.y=-Math.PI/2;ld.position.set(-Wd/2-.005,-.3,0);G.add(ld);
    // achterscherm 2.5"
    const bs=screen(5.7,3.3,.32);bs.rotation.y=Math.PI;bs.position.set(0,.15,-fz);if(!bare)G.add(bs);
    G.userData={name:"camera",size:Wd,lens:ln,anchors:{
      lens:{p:new T.Vector3(1.5,.8,fz+.02),r:new T.Euler(0,0,0),s:1.06},
      sensor:{p:new T.Vector3(1.5,.8,-.35),r:new T.Euler(0,0,0),s:.42},
      battery:{p:new T.Vector3(-1.2,-.25,-.55),r:new T.Euler(0,0,0),s:1},
      screens:{p:new T.Vector3(0,0,0),r:new T.Euler(0,0,0),s:1},
      sd:{p:new T.Vector3(2.55,-1.3,-.9),r:new T.Euler(0,0,Math.PI/2),s:.8}}};return G}

  // ---------- microSD ----------
  function sd(){const G=new T.Group(),s=new T.Shape(),W=1.1,H=1.5;
    s.moveTo(-W/2,-H/2);s.lineTo(W/2,-H/2);s.lineTo(W/2,H/2-.04);s.lineTo(W/2-.04,H/2);s.lineTo(-W/2+.32,H/2);s.lineTo(-W/2+.28,H/2-.07);s.lineTo(-W/2+.05,H/2-.07);s.lineTo(-W/2,H/2-.12);s.lineTo(-W/2,.24);s.lineTo(-W/2+.05,.19);s.lineTo(-W/2+.05,.03);s.lineTo(-W/2,-.02);s.lineTo(-W/2,-H/2);
    const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2});g.translate(0,0,-.03);G.add(new T.Mesh(g,sand(.9,{color:0x141518,clearcoat:.5,clearcoatRoughness:.3})));
    G.add(decal(W-.1,H-.24,(g,w,h)=>{g.fillStyle="#1b1c1f";g.fillRect(0,0,w,h);g.fillStyle="#c40d1e";g.fillRect(0,h*.62,w,h*.38);g.fillStyle="#fff";g.font=`800 ${w*.15}px Inter,Arial,sans-serif`;g.fillText("128 GB",w*.07,h*.85);g.font=`700 ${w*.08}px Inter,Arial,sans-serif`;g.fillStyle="#e6e6e8";g.fillText("microSDXC",w*.07,h*.5);g.font=`600 ${w*.055}px Inter,Arial,sans-serif`;g.fillStyle="#9aa0a8";g.fillText("U3  V30  A2",w*.07,h*.57)},.04,{roughness:.35,transparent:false}).translateY(-.08));
    for(let i=0;i<8;i++){const c=RB(.08,.24,.01,.004,M.gold(),1);c.position.set(-W/2+.13+i*.12,H/2-.22,-.04);G.add(c)}
    G.userData={name:"sd",size:1.5};return G}

  return {battery,lens,screen,sensor,camera,sd,M,tex}
};
