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

  // ring (plaat met gat), van z=0 tot z=d
  function frameGeo(ow,oh,orr,iw,ih,ir,d,bev){const s=rrect(ow,oh,orr);s.holes.push(rrect(iw,ih,ir));const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*bev),bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:16});g.translate(0,0,bev);return g}
  function crr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
  function qrDraw(g,qx,qy,qs,seed,fg="#16171a",bg="#e8e9eb"){let q=seed;const qr=()=>{q=(q*16807)%2147483647;return q/2147483647};const cs=qs/21;g.fillStyle=bg;crr(g,qx-cs,qy-cs,qs+2*cs,qs+2*cs,cs*.6);g.fill();g.fillStyle=fg;
    for(let i=0;i<21;i++)for(let j=0;j<21;j++){const f=(i<7&&j<7)||(i<7&&j>13)||(i>13&&j<7);const on=f?((i%14===0||i%14===6||j%14===0||j%14===6||(i%14>1&&i%14<5&&j%14>1&&j%14<5))&&!(i>6&&i<14)&&!(j>6&&j<14)):qr()>.5;if(on)g.fillRect(qx+j*cs,qy+i*cs,cs+.5,cs+.5)}}
  // live-beeld op de AMOLED-schermen: bergweg bij dageraad + camera-UI
  function liveView(g,W,H,front){const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#0a1330");sky.addColorStop(.42,"#25407c");sky.addColorStop(.64,"#7a70b2");sky.addColorStop(.76,"#d9aac8");sky.addColorStop(1,"#2a2546");g.fillStyle=sky;g.fillRect(0,0,W,H);
    const sun=g.createRadialGradient(W*.66,H*.66,0,W*.66,H*.66,H*.55);sun.addColorStop(0,"rgba(255,244,252,.95)");sun.addColorStop(.12,"rgba(255,215,238,.5)");sun.addColorStop(1,"rgba(255,200,230,0)");g.fillStyle=sun;g.fillRect(0,0,W,H);
    let q=5;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};
    [["#4b4a88",.62,.12],["#2b2e5e",.7,.14],["#151a38",.8,.17]].forEach(([c,b,a])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+1;x+=W/28)g.lineTo(x,H*b-H*a*Math.abs(Math.sin(x/W*7+r()*1.6))*(.45+r()*.7));g.lineTo(W,H);g.closePath();g.fill()});
    g.fillStyle="#0b0e1e";g.beginPath();g.moveTo(W*.12,H);g.quadraticCurveTo(W*.48,H*.88,W*.55,H*.79);g.lineTo(W*.585,H*.79);g.quadraticCurveTo(W*.64,H*.9,W*.98,H);g.closePath();g.fill();
    g.strokeStyle="rgba(232,234,246,.6)";g.lineWidth=H*.007;g.setLineDash([H*.035,H*.03]);g.beginPath();g.moveTo(W*.55,H);g.quadraticCurveTo(W*.565,H*.87,W*.567,H*.79);g.stroke();g.setLineDash([]);
    g.strokeStyle="rgba(255,255,255,.13)";g.lineWidth=Math.max(1,H*.003);[1,2].forEach(k=>{g.beginPath();g.moveTo(W*k/3,0);g.lineTo(W*k/3,H);g.moveTo(0,H*k/3);g.lineTo(W,H*k/3);g.stroke()});
    const fs=H*(front?.075:.066),cy=H*.068;g.textBaseline="middle";g.fillStyle="rgba(0,0,0,.38)";g.fillRect(0,0,W,H*.135);
    g.fillStyle="#ff3b3b";g.beginPath();g.arc(W*.06,cy,fs*.32,0,7);g.fill();g.fillStyle="#fff";g.font=`600 ${fs}px Inter,Arial,sans-serif`;g.textAlign="left";g.fillText("00:12",W*.06+fs*.6,cy);
    const bx=W*.94-fs*1.6;g.strokeStyle="#fff";g.lineWidth=fs*.09;crr(g,bx,cy-fs*.3,fs*1.4,fs*.6,fs*.12);g.stroke();g.fillStyle="#fff";g.fillRect(bx+fs*.12,cy-fs*.18,fs*1.0,fs*.36);g.fillRect(bx+fs*1.45,cy-fs*.13,fs*.1,fs*.26);
    g.textAlign="right";g.fillText(front?"4K":"4K · 120",bx-fs*.5,cy);
    if(!front){g.fillStyle="rgba(0,0,0,.38)";g.fillRect(0,H*.87,W,H*.13);g.textAlign="center";g.font=`500 ${fs*.78}px Inter,Arial,sans-serif`;["SLOW-MO","VIDEO","PHOTO","TIMELAPSE"].forEach((t,k)=>{g.fillStyle=k===1?"#fff":"rgba(255,255,255,.5)";g.fillText(t,W*(.2+k*.2),H*.935)})}
    g.textAlign="left"}

  // ---------- BATTERIJ (Graphite Pro): Osmo Action Extreme Battery Plus, 44.2 × 34.4 × 12.1 mm ----------
  function battery(){const G=new T.Group(),L=4.42,W=3.44,D=1.21;
    const body=RB(L,W,D,.16,brushed(1,{color:0x1a1b1f,metalness:.4,normalScale:new T.Vector2(.45,.45),clearcoat:.35,clearcoatRoughness:.3}),6);G.add(body);
    // ingezakte naad rond het midden
    G.add(RB(L+.004,W+.004,.03,.15,new T.MeshStandardMaterial({color:0x050506,roughness:.9}),4));
    // ontgrendelknoppen (8,6 × 17 mm) met 11 ribbels aan beide korte zijden
    [-1,1].forEach(s=>{const grip=new T.Group();grip.add(RB(.14,1.7,.86,.06,sand(.3),4));
      for(let i=0;i<11;i++){const r=RB(.05,.06,.74,.02,M.rubber(),2);r.position.set(s*.08,-.7+i*.14,0);grip.add(r)}
      grip.position.set(s*(L/2+.02),0,0);G.add(grip)});
    // bovenkant: zwarte contactuitsparing 17 × 4,2 mm met 3 gouden contacten + 2 geleidesleuven
    const blk=new T.MeshStandardMaterial({color:0x050506,roughness:.75});
    const rec=RB(1.7,.02,.42,.008,blk,2);rec.position.set(0,W/2+.002,0);G.add(rec);
    [-.48,0,.48].forEach(x=>{const c=RB(.26,.016,.22,.006,M.gold(),2);c.position.set(x,W/2+.01,0);G.add(c)});
    [-1.35,1.35].forEach(x=>{const c=RB(.3,.02,.16,.008,blk,2);c.position.set(x,W/2+.002,0);G.add(c)});
    // voorkant: witte print zoals het echte label + pictogrammen
    const lab=(back)=>(g,w,h)=>{g.clearRect(0,0,w,h);const u=w/42,X=v=>w/2+v*u,Y=v=>h/2+v*u,tx=(t,x,y,sz,c,wt)=>{g.fillStyle=c;g.font=`${wt} ${sz*u}px Inter,Arial,sans-serif`;g.fillText(t,X(x),Y(y))};
      if(!back){tx("Osmo Action",-18.6,-9.5,2.2,"#e6e6e8",500);tx("Extreme Battery Plus",-18.6,-5.2,3.3,"#f4f4f6",700);
        tx("1950 mAh  ·  7.74 V  ·  15.09 Wh",-18.6,-1.2,1.45,"#9b9ea4",500);tx("Li-ion Polymer Battery",-18.6,1.2,1.45,"#9b9ea4",500);
        g.strokeStyle="#55585e";g.lineWidth=.12*u;g.beginPath();g.moveTo(X(-18.6),Y(4));g.lineTo(X(18.6),Y(4));g.stroke();
        tx("Operating temp. -20 °C ~ 45 °C",-18.6,7.2,1.15,"#6e7177",400);tx("BCX204-1950-7.74",-18.6,9.2,1.15,"#6e7177",400);
        g.save();g.translate(X(11),Y(12));g.scale(u,u);g.strokeStyle="#7a7d83";g.lineWidth=.18;g.lineCap="round";g.lineJoin="round";crr(g,0,-1.4,2.6,2.8,.3);g.stroke();
        g.beginPath();g.moveTo(3.8,-1.4);g.lineTo(6,1.4);g.moveTo(6,-1.4);g.lineTo(3.8,1.4);g.stroke();g.beginPath();g.arc(8.6,0,1.3,0,7);g.stroke();g.beginPath();g.moveTo(8.3,-.8);g.lineTo(7.8,.1);g.lineTo(8.8,.1);g.lineTo(8.3,1);g.stroke();g.restore()}
      else{tx("Li-ion 7.74 V  1950 mAh  15.09 Wh",-18.6,-7,1.3,"#a7aab0",500);for(let i=0;i<7;i++){g.fillStyle="#3a3c41";crr(g,X(-18.6),Y(-4.6+i*1.9),(20-(i*3)%7)*u,.55*u,.2*u);g.fill()}qrDraw(g,X(12.5-4.5),Y(-3-4.5),9*u,1234)}};
    G.add(decal(4.2,3.22,lab(false),D/2+.002,{roughness:.45}));
    const bk=decal(4.2,3.22,lab(true),-D/2-.002,{roughness:.45});bk.rotation.y=Math.PI;G.add(bk);
    G.userData={name:"battery",size:L};return G}

  // ---------- LENS (naar productfoto): brede kap met grove kartel, plat glas met witte opdruk, groenig voorelement ----------
  // lagen: 0 kap + glas, 1 voorste element, 2 diafragma (6 lamellen), 3 achterste elementen, 4 kraag/houder
  function lens(){const G=new T.Group(),layers=[0,1,2,3,4].map(()=>new T.Group());layers.forEach(l=>G.add(l));
    const B=M.satin(),SH=new T.MeshPhysicalMaterial({color:0x1c1d1f,roughness:.62,clearcoat:.2,clearcoatRoughness:.5});
    // 4: kraag waarop de kap schroeft (zit in de behuizing)
    layers[4].add(lathe([[1.2,-.5],[1.62,-.5],[1.62,-.05],[1.58,0],[1.2,0]],SH));
    layers[4].add(lathe([[1.0,-.02],[1.2,-.02],[1.2,.03],[1.0,.03]],new T.MeshStandardMaterial({color:0x09090a,roughness:.6})));
    // vierkante lenshouder (zit in de behuizing, zie je enkel als de lens uit elkaar gaat)
    const hs=RB(2.7,2.7,.55,.14,sand(1),5);hs.position.z=-.78;layers[4].add(hs);
    const hring=lathe([[1.22,0],[1.32,0],[1.32,.03],[1.22,.03]],M.alu(),96);hring.position.z=-.5;layers[4].add(hring);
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
    [[.0,.62],[.16,.55],[-.2,.5]].forEach(([z,r])=>{const e=new T.Mesh(new T.CylinderGeometry(r,r,.06,96),new T.MeshPhysicalMaterial({color:z<.1&&z>-.1?0x2a1f66:0x1d3a2c,metalness:.25,roughness:.03,clearcoat:1,transparent:true,opacity:.85,envMapIntensity:2.4,emissive:z<.1&&z>-.1?0x0a0620:0}));e.rotation.x=Math.PI/2;e.position.z=z;layers[3].add(e)});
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
    // AMOLED-beeld (aan/uit), onder het zwarte masker en de glansbanden
    const dw=w-.06,dh=h-.06,dsh=new T.ShapeGeometry(rrect(dw,dh,Math.max(.03,r-.05)),24),uvA=dsh.attributes.uv,psA=dsh.attributes.position;for(let k=0;k<uvA.count;k++)uvA.setXY(k,psA.getX(k)/dw+.5,psA.getY(k)/dh+.5);
    const dT=tex(front?768:1280,Math.round((front?768:1280)*h/w),(g,W,Hh)=>liveView(g,W,Hh,front));
    const disp=new T.Mesh(dsh,new T.MeshBasicMaterial({map:dT,transparent:true,opacity:0,depthWrite:false}));disp.position.z=.0778;disp.visible=false;G.add(disp);
    G.userData={name:"screen",size:Math.max(w,h),on(v,b=1){disp.visible=v>.003;disp.material.opacity=Math.min(1,v);disp.material.color.setScalar(b)}};return G}

  // ---------- SENSOR (ontwerp A, keramisch LGA): print 34×34, keramische behuizing 24×24 met holte, die 15×15, 128 golddraadjes, paars AR-glas ----------
  function sensor(){const G=new T.Group();
    const pr=rep("sand",.6);
    const pcb=plate(3.4,3.4,.16,.12,new T.MeshPhysicalMaterial({color:0x10141c,roughness:.5,roughnessMap:pr.rou,normalMap:pr.nrm,normalScale:new T.Vector2(.12,.12),clearcoat:.85,clearcoatRoughness:.16}),.012);pcb.position.z=-.08;G.add(pcb);
    // print: soldeermasker-puntjes, 28 gouden banen met via's, hoekmarkeringen, opdruk
    G.add(decal(3.38,3.38,(g,w,h)=>{g.clearRect(0,0,w,h);const u=w/33.8,X=v=>w/2+v*u,Y=v=>h/2+v*u;
      g.fillStyle="rgba(150,160,180,.09)";for(let a=-16.2;a<16.3;a+=1.2)for(let b=-16.2;b<16.3;b+=1.2){g.beginPath();g.arc(X(a),Y(b),u*.13,0,7);g.fill()}
      for(let sd=0;sd<4;sd++){g.save();g.translate(w/2,h/2);g.rotate(sd*Math.PI/2);g.lineJoin=g.lineCap="round";
        for(let k=0;k<7;k++){const o=(-7.5+k*2.5)*u,b=(k-3)*.55*u;g.strokeStyle="rgba(201,162,79,.62)";g.lineWidth=u*.24;g.beginPath();g.moveTo(12.3*u,o);g.lineTo(13.3*u,o);g.lineTo(14.3*u,o+b);g.lineTo(15.4*u,o+b);g.stroke();
          g.fillStyle="#d6b25e";g.beginPath();g.arc(15.4*u,o+b,u*.42,0,7);g.fill();g.fillStyle="#07090c";g.beginPath();g.arc(15.4*u,o+b,u*.17,0,7);g.fill()}
        g.strokeStyle="rgba(225,228,235,.75)";g.lineWidth=u*.16;g.beginPath();g.moveTo(12.7*u,-10.5*u);g.lineTo(12.7*u,-12.7*u);g.lineTo(10.5*u,-12.7*u);g.stroke();g.restore()}
      g.fillStyle="rgba(225,228,235,.85)";g.font=`600 ${u*1.05}px Inter,Arial,sans-serif`;g.fillText("OA6-SNS-A",X(-10.5),Y(16.4));g.textAlign="right";g.fillText("REV 2",X(10.5),Y(16.4));
      g.beginPath();g.arc(X(-13.4),Y(-10.8),u*.45,0,7);g.fill()},.002));
    // 4 bevestigingsgaten met gouden ring
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const r=lathe([[.11,0],[.18,0],[.18,.012],[.11,.012]],M.gold(),48);r.position.set(sx*1.45,sy*1.45,0);G.add(r);
      const ho=new T.Mesh(new T.CircleGeometry(.11,32),new T.MeshBasicMaterial({color:0}));ho.position.set(sx*1.45,sy*1.45,.004);G.add(ho)});
    // 7 condensatortjes (0402)
    const capB=new T.MeshPhysicalMaterial({color:0x8a6a48,roughness:.5,clearcoat:.3}),capE=M.chrome();
    [[13.3,-4.2,0],[13.3,-2.6,0],[13.3,3.4,0],[-13.3,1.2,0],[-13.3,-3.6,0],[3.2,13.3,1],[-5.2,-13.3,1]].forEach(([x,y,r])=>{const c=new T.Group();c.add(RB(.06,.05,.045,.008,capB,2));[-1,1].forEach(sx=>{const e=RB(.022,.052,.05,.008,capE,2);e.position.x=sx*.04;c.add(e)});c.position.set(x/10,y/10,.025);c.rotation.z=r?Math.PI/2:0;G.add(c)});
    // keramische behuizing 24×24×2 mm met holte 20,5 mm
    const cer=sand(.6,{color:0x1d1d20,clearcoat:.3,clearcoatRoughness:.45,normalScale:new T.Vector2(.2,.2)});
    const base=plate(2.4,2.4,.08,.08,cer,.008);base.position.z=.04;G.add(base);
    const rim=new T.Mesh(frameGeo(2.4,2.4,.08,2.05,2.05,.03,.12,.008),cer);rim.position.z=.08;G.add(rim);
    const flo=plate(2.05,2.05,.004,.03,new T.MeshStandardMaterial({color:0x0c0c0e,roughness:.7}),.001);flo.position.z=.082;G.add(flo);
    const shelf=new T.Mesh(frameGeo(2.05,2.05,.03,1.76,1.76,.02,.045,.004),cer);shelf.position.z=.08;G.add(shelf);
    // gouden bond-pads op de rand (32 per zijde) en op de die
    const im=new T.Matrix4(),iq=new T.Quaternion(),ip=new T.Vector3(),is=new T.Vector3(1,1,1),rz=new T.Matrix4(),Z=new T.Vector3(0,0,1);
    const pads=new T.InstancedMesh(new T.BoxGeometry(.026,.085,.006),M.gold(),128);let pi=0;
    for(let sd=0;sd<4;sd++){rz.makeRotationZ(sd*Math.PI/2);for(let j=0;j<32;j++){im.compose(ip.set(.955,(j-15.5)*.05,.128),iq.identity(),is.set(1,1,1)).premultiply(rz);pads.setMatrixAt(pi++,im)}}G.add(pads);
    // die 15×15 mm: actief vlak 12,6 mm, iriserend, pixelraster, pads en uitlijnkruisjes
    const die=plate(1.5,1.5,.04,.02,new T.MeshPhysicalMaterial({color:0x262a33,metalness:.4,roughness:.35}),.004);die.position.z=.1;G.add(die);
    const dt=tex(2048,2048,(g,w,h)=>{const u=w/15;g.fillStyle="#262a33";g.fillRect(0,0,w,h);
      g.globalAlpha=.25;g.strokeStyle="#3a3f4b";g.lineWidth=2;for(let i=0;i<w;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}g.globalAlpha=1;
      const a0=(15-12.6)/2*u,aw=12.6*u,gr=g.createLinearGradient(a0,a0,a0+aw,a0+aw);gr.addColorStop(0,"#1d2c66");gr.addColorStop(.28,"#5b2f7c");gr.addColorStop(.52,"#1c6170");gr.addColorStop(.74,"#3d5f8a");gr.addColorStop(1,"#4d2a6e");g.fillStyle=gr;g.fillRect(a0,a0,aw,aw);
      g.globalAlpha=.3;g.strokeStyle="#000";g.lineWidth=1.4;for(let i=a0;i<a0+aw;i+=6){g.beginPath();g.moveTo(i,a0);g.lineTo(i,a0+aw);g.stroke();g.beginPath();g.moveTo(a0,i);g.lineTo(a0+aw,i);g.stroke()}
      g.globalAlpha=1;const sh=g.createRadialGradient(a0+aw*.32,a0+aw*.28,0,a0+aw*.32,a0+aw*.28,aw*.7);sh.addColorStop(0,"rgba(255,255,255,.22)");sh.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=sh;g.fillRect(a0,a0,aw,aw);
      g.fillStyle="#d9dde3";for(let sd=0;sd<4;sd++){g.save();g.translate(w/2,h/2);g.rotate(sd*Math.PI/2);for(let j=0;j<32;j++){const v=(j-15.5)*.42*u;g.fillRect(w/2-.5*u,v-.1*u,.24*u,.2*u)}g.restore()}
      g.strokeStyle="#c8ccd4";g.lineWidth=u*.06;[[1,1],[14,1],[1,14],[14,14]].forEach(([x,y])=>{g.beginPath();g.moveTo((x-.3)*u,y*u);g.lineTo((x+.3)*u,y*u);g.moveTo(x*u,(y-.3)*u);g.lineTo(x*u,(y+.3)*u);g.stroke()})});
    const face=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshPhysicalMaterial({map:dt,metalness:.75,roughness:.12,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.8}));face.position.z=.1206;G.add(face);
    // 128 golddraadjes (ball bond met lus) van die naar rand, waaierend
    const L0=.18,wc=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.012,0,.045),new T.Vector3(.06,0,.062),new T.Vector3(.13,0,.04),new T.Vector3(L0,0,.01)]);
    const wires=new T.InstancedMesh(new T.TubeGeometry(wc,16,.0055,5,false),M.gold(),128);let wi=0;
    for(let sd=0;sd<4;sd++){rz.makeRotationZ(sd*Math.PI/2);for(let j=0;j<32;j++){const vd=(j-15.5)*.042,dy=(j-15.5)*.05-vd,len=Math.hypot(L0,dy);
      im.compose(ip.set(.735,vd,.121),iq.setFromAxisAngle(Z,Math.atan2(dy,L0)),is.set(len/L0,1,1)).premultiply(rz);wires.setMatrixAt(wi++,im)}}G.add(wires);
    // lijmrand + dekglas 21×21×0,7 mm met paarse AR-coating (komt los in het moment)
    const glue=new T.Mesh(frameGeo(2.12,2.12,.07,1.97,1.97,.03,.022,.008),new T.MeshPhysicalMaterial({color:0x050506,roughness:.3,clearcoat:.8}));glue.position.z=.2;G.add(glue);
    const gl=new T.Group();
    gl.add(plate(2.1,2.1,.07,.05,new T.MeshPhysicalMaterial({color:0x9d8cff,metalness:.1,roughness:0,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.16,envMapIntensity:2.6,depthWrite:false}),.02));
    const arT=tex(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,h,w,0);gr.addColorStop(0,"rgba(120,90,255,0)");gr.addColorStop(.36,"rgba(140,100,255,.55)");gr.addColorStop(.5,"rgba(80,200,225,.35)");gr.addColorStop(.62,"rgba(150,110,255,.5)");gr.addColorStop(1,"rgba(120,90,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)});
    const ar=new T.Mesh(new T.PlaneGeometry(2.04,2.04),new T.MeshBasicMaterial({map:arT,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false}));ar.position.z=.036;gl.add(ar);
    gl.position.z=.257;G.add(gl);
    G.userData={name:"sensor",size:3.4,glass:gl,glassZ:.257};return G}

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
