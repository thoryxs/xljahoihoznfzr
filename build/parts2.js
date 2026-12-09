// v2: realistischere onderdelen op echte maten (1 eenheid = 10 mm). three r128 + RoundedBoxGeometry.
window.A6P2=function(T,R){
  const ANI=R?R.capabilities.getMaxAnisotropy():8;
  function tex(w,h,draw,srgb=true){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");draw(g,w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=ANI;return t}
  // fijne korrel/ruwheid zodat plastic niet 'videogame-glad' is
  const noise=tex(512,512,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=200+Math.random()*55;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)},false);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(6,6);
  const bumpN=tex(512,512,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()-.5)*60;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)},false);bumpN.wrapS=bumpN.wrapT=T.RepeatWrapping;bumpN.repeat.set(5,5);
  const M={
    shell:()=>new T.MeshPhysicalMaterial({color:0x0d0e0f,metalness:.0,roughness:.62,roughnessMap:noise,bumpMap:bumpN,bumpScale:.0025,clearcoat:.25,clearcoatRoughness:.5,sheen:new T.Color(0x202226)}),
    satin:()=>new T.MeshPhysicalMaterial({color:0x1a1b1e,metalness:.05,roughness:.38,clearcoat:.6,clearcoatRoughness:.22}),
    rubber:()=>new T.MeshStandardMaterial({color:0x0d0d0e,roughness:.9,metalness:0}),
    alu:()=>new T.MeshPhysicalMaterial({color:0x26272a,metalness:.9,roughness:.3,clearcoat:.3}),
    chrome:()=>new T.MeshPhysicalMaterial({color:0xd7d9dc,metalness:1,roughness:.12}),
    gold:()=>new T.MeshPhysicalMaterial({color:0xe6b65e,metalness:1,roughness:.2}),
    red:()=>new T.MeshPhysicalMaterial({color:0xd0141f,metalness:.3,roughness:.35,clearcoat:.8}),
    glass:()=>new T.MeshPhysicalMaterial({color:0x050608,metalness:0,roughness:.02,clearcoat:1,clearcoatRoughness:0,reflectivity:1,envMapIntensity:2.4}),
    coat:()=>new T.MeshPhysicalMaterial({color:0x100d24,metalness:.45,roughness:.06,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2,emissive:0x0b0820}),
  };
  const RB=(w,h,d,r,mat,seg=5)=>new T.Mesh(new T.RoundedBoxGeometry(w,h,d,seg,r),mat);
  function rrect(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
  function plate(w,h,d,r,mat,bev=.01){const g=new T.ExtrudeGeometry(rrect(w,h,r),{depth:Math.max(.001,d-2*bev),bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:16});g.translate(0,0,-(d-2*bev)/2);return new T.Mesh(g,mat)}
  function lathe(pts,mat,seg=128){const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg),mat);m.rotation.x=Math.PI/2;return m}// as langs +z
  function decal(w,h,draw,z,mat={}){const t=tex(Math.round(1024*w/Math.max(w,h)),Math.round(1024*h/Math.max(w,h)),draw);const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhysicalMaterial(Object.assign({map:t,transparent:true,roughness:.5,metalness:0,depthWrite:false},mat)));m.position.z=z;return m}

  // ---------- BATTERIJ: Osmo Action Extreme Battery Plus, 44.2 × 34.4 × 12.1 mm ----------
  function battery(){const G=new T.Group(),L=4.42,W=3.44,D=1.21;
    const body=RB(L,W,D,.16,M.satin(),6);G.add(body);
    // ingezakte naad rond het midden
    G.add(RB(L+.004,W+.004,.03,.15,new T.MeshStandardMaterial({color:0x050506,roughness:.9}),4));
    // ontgrendelknoppen met ribbels aan beide korte zijden (buitenkant)
    [-1,1].forEach(s=>{const grip=new T.Group();grip.add(RB(.14,1.6,.86,.06,M.shell(),4));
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

  // ---------- LENS: Action 6 (vaste lens, schroefbare glazen lenskap, variabel diafragma) ----------
  // lagen: 0 kap+glas, 1 voorste element, 2 diafragma (6 lamellen), 3 achterste elementen, 4 houder
  function lens(){const G=new T.Group(),layers=[0,1,2,3,4].map(()=>new T.Group());layers.forEach(l=>G.add(l));
    const A=M.alu(),B=M.satin();
    // 4: houder/boss (squircle) waar de lens in zit
    const boss=plate(3.4,3.4,.7,1.0,M.shell(),.06);boss.position.z=-.35;layers[4].add(boss);
    layers[4].add(lathe([[1.28,-.02],[1.38,-.02],[1.38,.05],[1.28,.06]],B));
    // 0: schroefring met fijne kartel + vlak glas
    const ring=new T.Group();ring.add(lathe([[1.18,0],[1.5,0],[1.53,.04],[1.53,.38],[1.49,.42],[1.3,.44],[1.24,.4],[1.18,.36]],A));
    const kn=new T.InstancedMesh(new T.BoxGeometry(.035,.03,.3),A,180),o=new T.Object3D();for(let i=0;i<180;i++){const a=i/180*Math.PI*2;o.position.set(Math.cos(a)*1.535,Math.sin(a)*1.535,.2);o.rotation.set(0,0,a);o.updateMatrix();kn.setMatrixAt(i,o.matrix)}ring.add(kn);
    const tr=tex(4096,128,(g,w,h)=>{g.fillStyle="#0e0f11";g.fillRect(0,0,w,h);g.fillStyle="#d9dbe0";g.font="500 54px Inter,Arial,sans-serif";g.textBaseline="middle";g.fillText("OSMO ACTION 6   ·   1/1.1\"   ·   f/2.0–4.0   ·   155°",120,h/2);g.fillText("LENS COVER",2600,h/2)});
    const tring=new T.Mesh(new T.RingGeometry(1.22,1.31,256,1),new T.MeshStandardMaterial({map:tr,roughness:.55,metalness:.3}));{const uv=tring.geometry.attributes.uv,p=tring.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),a=(Math.atan2(y,x)/(Math.PI*2)+1)%1;uv.setXY(i,1-a,(Math.hypot(x,y)-1.22)/.09)}}tring.position.z=.431;ring.add(tring);
    const cover=new T.Mesh(new T.CylinderGeometry(1.22,1.22,.06,128),M.glass());cover.rotation.x=Math.PI/2;cover.position.z=.39;ring.add(cover);
    layers[0].add(ring);
    // 1: voorste element (bolle koepel met paarse coating) in zwarte houder
    layers[1].add(lathe([[.75,-.25],[1.12,-.25],[1.12,.05],[1.0,.1],[.78,.06]],B));
    const dome=new T.Mesh(new T.SphereGeometry(1.25,128,64,0,Math.PI*2,0,.62),M.coat());dome.rotation.x=Math.PI/2;dome.position.z=-1.0;layers[1].add(dome);
    // 2: diafragma met 6 lamellen
    const ap=new T.Group();ap.add(lathe([[.55,-.05],[1.05,-.05],[1.05,.05],[.55,.05]],M.alu()));
    const bm=new T.MeshPhysicalMaterial({color:0x1b1c1f,metalness:.8,roughness:.28,side:T.DoubleSide});
    for(let i=0;i<6;i++){const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,.95,0,1.25,false);s.lineTo(.25,.12);s.lineTo(0,0);const b=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:24}),bm);const p=new T.Group();p.add(b);b.position.set(-.42,-.05,0);p.rotation.z=i/6*Math.PI*2;p.position.z=i*.004;p.userData.blade=true;ap.add(p)}
    layers[2].add(ap);
    // 3: achterste lenselementen (3 schijven) + barrel
    layers[3].add(lathe([[.5,-.45],[.82,-.45],[.82,.25],[.5,.25]],B));
    [[.0,.62],[.16,.55],[-.2,.5]].forEach(([z,r])=>{const e=new T.Mesh(new T.CylinderGeometry(r,r,.06,96),new T.MeshPhysicalMaterial({color:0x223055,metalness:.2,roughness:.03,clearcoat:1,transparent:true,opacity:.75,envMapIntensity:2}));e.rotation.x=Math.PI/2;e.position.z=z;layers[3].add(e)});
    // gemonteerd: posities langs z
    const home=[-.75,-.5,-1.15,-1.4,-.75];layers.forEach((l,i)=>{l.position.z=home[i];l.userData.home=home[i]});
    G.userData={name:"lens",size:3.4,layers,
      open(f){layers.forEach((l,i)=>{l.position.z=l.userData.home+f*(2-i)*1.15})}, // f 0..1: lagen schuiven uit elkaar
      aperture(a){ap.children.forEach(p=>{if(p.userData.blade)p.children[0].rotation.z=-.15+a*.55})}};// a 0=open f/2, 1=dicht f/4
    return G}

  // ---------- SCHERM: zwart OLED-glas, alleen reflecties ----------
  function screen(w,h,r){const G=new T.Group();
    G.add(plate(w+.16,h+.16,.12,r+.08,M.satin(),.02));
    const panel=plate(w,h,.02,r,new T.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.04,clearcoat:1,clearcoatRoughness:0,reflectivity:1,envMapIntensity:2.6}),.006);panel.position.z=.074;G.add(panel);
    // heel subtiele pixelstructuur die je enkel in het licht ziet
    G.userData={name:"screen",size:Math.max(w,h)};return G}

  // ---------- CAMERA: 72.8 × 47.2 × 33.1 mm, volledig zwart ----------
  function camera(){const G=new T.Group(),Wd=7.28,H=4.72,D=3.31;
    const sh=M.shell();G.add(RB(Wd,H,D,.55,sh,8));
    // naad + zijdeurtjes
    const seam=new T.MeshStandardMaterial({color:0x050506,roughness:.9});
    [-1,1].forEach(s=>{const d=RB(.02,3.04,2.34,.12,seam,2);d.position.set(s*(Wd/2+.004),-.1,0);G.add(d);const dr=RB(.03,2.96,2.26,.1,sh,3);dr.position.set(s*(Wd/2+.012),-.1,0);G.add(dr);const sl=RB(.06,.5,.18,.05,M.satin(),2);sl.position.set(s*(Wd/2+.02),.2,.85);G.add(sl)});
    // voorscherm 1.46" (vierkant ~26 mm) links
    const fs=screen(2.5,2.5,.32);fs.position.set(-1.85,.25,D/2);G.add(fs);
    // ACTION-reliëf onder het voorscherm + kleurtemperatuursensor
    {const ac=decal(2.6,.45,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#3a3c42";g.font=`700 ${h*.62}px Inter,Arial,sans-serif`;g.textBaseline="middle";g.fillText("ACTION",w*.04,h*.55)},D/2+.003,{roughness:.35,metalness:.6});ac.position.set(-1.95,-1.55,D/2+.003);G.add(ac)}
    const cts=new T.Mesh(new T.CircleGeometry(.13,48),M.glass());cts.position.set(-.45,-1.6,D/2+.004);G.add(cts);
    // lens rechts, steekt uit boven de behuizing
    const ln=lens();ln.scale.setScalar(.92);ln.position.set(1.75,1.0,D/2+.75*.92+.12);G.add(ln);
    // opnameknop boven met rode rand
    const btn=new T.Group();btn.add(lathe([[0,0],[.42,0],[.44,.03],[.44,.12],[0,.12]],M.red()));btn.add(lathe([[0,.1],[.36,.1],[.36,.2],[.33,.23],[0,.24]],M.satin()));btn.rotation.x=-Math.PI/2;btn.position.set(-1.6,H/2-.02,-.1);G.add(btn);
    // aan/uit-knop zijkant
    const pw=lathe([[0,0],[.22,0],[.22,.08],[.19,.11],[0,.11]],M.satin(),48);pw.rotation.set(0,Math.PI/2,0);pw.position.set(Wd/2,1.2,.6);G.add(pw);
    // microfoongaatjes
    for(let i=0;i<4;i++){const hh=new T.Mesh(new T.CircleGeometry(.04,16),seam);hh.position.set(.4+i*.16,H/2+.001,1.0);hh.rotation.x=-Math.PI/2;G.add(hh)}
    // achterscherm 2.5"
    const bs=screen(5.6,3.2,.3);bs.rotation.y=Math.PI;bs.position.set(0,0,-D/2);G.add(bs);
    // magnetische klemmen onderaan
    [-1,1].forEach(s=>{const c=RB(1.3,.32,1.8,.08,M.satin(),3);c.position.set(s*1.6,-H/2-.12,0);G.add(c)});
    G.userData={name:"camera",size:Wd,lens:ln};return G}

  return {battery,lens,screen,camera,M,tex}
};
