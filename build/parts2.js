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
  function sand(r=1,o={}){const m=rep("sand",r);return new T.MeshPhysicalMaterial(Object.assign({color:0x0b0b0d,map:m.col,metalness:0,roughness:1,roughnessMap:m.rou,normalMap:m.nrm,normalScale:new T.Vector2(.22,.22),clearcoat:.12,clearcoatRoughness:.55},o))}
  function brushed(r=1,o={}){const m=rep("brush",r);return new T.MeshPhysicalMaterial(Object.assign({color:0x8d9097,map:m.col,metalness:1,roughness:1,roughnessMap:m.rou,normalMap:m.nrm,normalScale:new T.Vector2(.14,.14)},o))}
  const M={
    shell:(r)=>sand(r||1),
    satin:()=>new T.MeshPhysicalMaterial({color:0x111214,metalness:.05,roughness:.42,clearcoat:.35,clearcoatRoughness:.3,envMapIntensity:.55}),
    rubber:()=>new T.MeshStandardMaterial({color:0x0d0d0e,roughness:.9,metalness:0}),
    alu:()=>new T.MeshPhysicalMaterial({color:0x1d1e21,metalness:.9,roughness:.34,clearcoat:.25,envMapIntensity:.7}),
    chrome:()=>new T.MeshPhysicalMaterial({color:0xd7d9dc,metalness:1,roughness:.12}),
    gold:()=>new T.MeshPhysicalMaterial({color:0xe6b65e,metalness:1,roughness:.2}),
    red:()=>new T.MeshPhysicalMaterial({color:0xd0141f,metalness:.3,roughness:.35,clearcoat:.8}),
    glass:()=>new T.MeshPhysicalMaterial({color:0x020304,metalness:0,roughness:.02,clearcoat:.6,clearcoatRoughness:.02,reflectivity:.35,envMapIntensity:1,transparent:true,opacity:.74,depthWrite:false}),
    coat:()=>new T.MeshPhysicalMaterial({color:0x100d24,metalness:.45,roughness:.06,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2,emissive:0x0b0820}),
  };
  const RB=(w,h,d,r,mat,seg=5)=>new T.Mesh(new T.RoundedBoxGeometry(w,h,d,seg,r),mat);
  // ---- micro-oppervlak (hyperrealisme): korrel, vegen + vingerafdrukken, haarkrasjes, stofjes, kleurvariatie, sleet op randen ----
  // één tegel-textuur (R korrel, G vegen, B krasjes+stof, A wolk), triplanair in objectruimte -> geen naden, werkt op elke vorm
  const SDT=(()=>{const N=1024,NN=N*N;let s=91;const rr=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
    const blur=(a,r)=>{const b=new Float32Array(NN),k=2*r+1;for(let y=0;y<N;y++){let acc=0;for(let x=-r;x<=r;x++)acc+=a[y*N+((x+N)%N)];for(let x=0;x<N;x++){b[y*N+x]=acc/k;acc+=a[y*N+((x+r+1)%N)]-a[y*N+((x-r+N)%N)]}}
      for(let x=0;x<N;x++){let acc=0;for(let y=-r;y<=r;y++)acc+=b[((y+N)%N)*N+x];for(let y=0;y<N;y++){a[y*N+x]=acc/k;acc+=b[((y+r+1)%N)*N+x]-b[((y-r+N)%N)*N+x]}}return a};
    const vnoise=(cell)=>{const n=N/cell,L=new Float32Array(n*n).map(rr),o=new Float32Array(NN),sm=t=>t*t*(3-2*t);for(let y=0;y<N;y++){const fy=y/cell,iy=Math.floor(fy),ty=sm(fy-iy);for(let x=0;x<N;x++){const fx=x/cell,ix=Math.floor(fx),tx=sm(fx-ix),a=L[(iy%n)*n+ix%n],b=L[(iy%n)*n+(ix+1)%n],c=L[((iy+1)%n)*n+ix%n],d=L[((iy+1)%n)*n+(ix+1)%n];o[y*N+x]=(a+(b-a)*tx)+((c+(d-c)*tx)-(a+(b-a)*tx))*ty}}return o};
    const cv=()=>{const c=document.createElement("canvas");c.width=c.height=N;const g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,N,N);return g};
    const W9=(x,y,r,f)=>{for(const ox of[-N,0,N])for(const oy of[-N,0,N])if(x+ox>-r&&x+ox<N+r&&y+oy>-r&&y+oy<N+r)f(x+ox,y+oy)};
    const rd=g=>{const d=g.getImageData(0,0,N,N).data,o=new Float32Array(NN);for(let i=0;i<NN;i++)o[i]=d[i*4]/255;return o};
    // R: korrel (2 octaven)
    const R1=blur(new Float32Array(NN).map(rr),1),R2=vnoise(8),R=new Float32Array(NN);for(let i=0;i<NN;i++)R[i]=.5+(R1[i]-.5)*1.6+(R2[i]-.5)*.35;
    // G: vegen, vingerafdrukken, poetsstrepen
    const g=cv();g.globalCompositeOperation="lighter";
    for(let i=0;i<70;i++){const x=rr()*N,y=rr()*N,r=40+rr()*190,a=.03+rr()*.09;W9(x,y,r,(X,Y)=>{const gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(X-r,Y-r,2*r,2*r)})}
    for(let f=0;f<9;f++){const x=rr()*N,y=rr()*N,rot=rr()*6.3,sx=.62+rr()*.2,R0=55+rr()*40;W9(x,y,R0*1.3,(X,Y)=>{g.save();g.translate(X,Y);g.rotate(rot);g.scale(sx,1);g.lineWidth=2.2;
      for(let k=1;k<R0/4.2;k++){const rk=k*4.2+rr()*1.2;let a0=rr()*6.3;const n=2+Math.floor(rr()*3);for(let j=0;j<n;j++){const a1=a0+.6+rr()*1.8;g.strokeStyle=`rgba(255,255,255,${.12+.22*(1-k*4.2/R0)})`;g.beginPath();g.arc(0,0,rk,a0,a1);g.stroke();a0=a1+.15+rr()*.5}}g.restore()})}
    for(let i=0;i<14;i++){const x=rr()*N,y=rr()*N,a=rr()*6.3,L=150+rr()*400,w=8+rr()*26;W9(x,y,L,(X,Y)=>{g.save();g.translate(X,Y);g.rotate(a);const gr=g.createLinearGradient(0,-w,0,w);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.5,`rgba(255,255,255,${.05+rr()*.07})`);gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(-L/2,-w,L,2*w);g.restore()})}
    const G=blur(rd(g),1);
    // B: haarkrasjes (los + bundels evenwijdig) en stofjes
    const b=cv();b.lineCap="round";
    for(let i=0;i<520;i++){const x=rr()*N,y=rr()*N,a=rr()*6.3,L=12+Math.pow(rr(),2)*260,c=(rr()-.5)*L*.35;W9(x,y,L,(X,Y)=>{b.strokeStyle=`rgba(255,255,255,${.18+rr()*.55})`;b.lineWidth=.5+rr()*.9;b.beginPath();b.moveTo(X,Y);b.quadraticCurveTo(X+Math.cos(a)*L/2-Math.sin(a)*c,Y+Math.sin(a)*L/2+Math.cos(a)*c,X+Math.cos(a)*L,Y+Math.sin(a)*L);b.stroke()})}
    for(let k=0;k<18;k++){const x=rr()*N,y=rr()*N,a=rr()*6.3,n=6+Math.floor(rr()*14),L=60+rr()*220;W9(x,y,L+60,(X,Y)=>{for(let j=0;j<n;j++){const o=(j-n/2)*(1.5+rr()*3),l=L*(.4+rr()*.6),s0=rr()*L*.3;b.strokeStyle=`rgba(255,255,255,${.1+rr()*.3})`;b.lineWidth=.5;b.beginPath();b.moveTo(X+Math.cos(a)*s0-Math.sin(a)*o,Y+Math.sin(a)*s0+Math.cos(a)*o);b.lineTo(X+Math.cos(a)*(s0+l)-Math.sin(a)*o,Y+Math.sin(a)*(s0+l)+Math.cos(a)*o);b.stroke()}})}
    for(let i=0;i<2200;i++){const x=rr()*N,y=rr()*N,r=.4+Math.pow(rr(),3)*2.2;b.fillStyle=`rgba(255,255,255,${.35+rr()*.65})`;b.beginPath();b.arc(x,y,r,0,7);b.fill()}
    for(let i=0;i<60;i++){const x=rr()*N,y=rr()*N,a=rr()*6.3,L=4+rr()*14;b.strokeStyle="rgba(255,255,255,.7)";b.lineWidth=.6;b.beginPath();b.moveTo(x,y);b.bezierCurveTo(x+L*.3,y-L*.5,x+L*.6,y+L*.5,x+Math.cos(a)*L,y+Math.sin(a)*L);b.stroke()}  // pluisjes
    const B=rd(b);
    // A: wolk (laagfrequente kleur-/glansvariatie)
    const A1=vnoise(256),A2=vnoise(64),A3=vnoise(16),A=new Float32Array(NN);for(let i=0;i<NN;i++)A[i]=A1[i]*.55+A2[i]*.3+A3[i]*.15;
    const D=new Uint8Array(NN*4),c8=v=>Math.max(0,Math.min(255,Math.round(v*255)));for(let i=0;i<NN;i++){D[i*4]=c8(R[i]);D[i*4+1]=c8(G[i]);D[i*4+2]=c8(B[i]);D[i*4+3]=c8(A[i])}
    const t=new T.DataTexture(D,N,N,T.RGBAFormat,T.UnsignedByteType,T.UVMapping,T.RepeatWrapping,T.RepeatWrapping,T.LinearFilter,T.LinearMipmapLinearFilter,ANI);t.generateMipmaps=true;t.needsUpdate=true;
    let gm=0,bm=0;for(let i=0;i<NN;i++){gm+=G[i];bm+=B[i]}t.userData={gm:gm/NN,bm:bm/NN};return t})();
  // soort -> [frequentie, kleurkorrel, wolk, vegen] [krasjes, reliëf, randsleet, stof]
  const SDK={plastic:[[.3,.07,.1,.6],[.35,1,.7,.35]],rubber:[[.3,.1,.09,.3],[.12,1.8,.45,.5]],sand:[[.3,.05,.08,.5],[.22,.35,.9,.3]],
    metal:[[.3,.03,.06,.5],[.65,.45,.5,.2]],chrome:[[.3,0,.02,.65],[.5,.2,.25,.15]],gold:[[.3,.03,.06,.4],[.3,.25,.3,.1]],
    ceramic:[[.3,.07,.09,.4],[.2,.8,.5,.25]],pcb:[[.3,.05,.08,.35],[.15,.9,.4,.2]],glass:[[.3,0,0,.9],[.22,0,0,.35]],gloss:[[.3,0,.02,.6],[.25,0,.2,.2]],decal:[[.3,.03,.03,.35],[.08,0,0,.15]]};
  for(const k of ['plastic','rubber','sand','metal','ceramic','pcb','gold']){const q=SDK[k];q[0][1]*=3.2;q[0][2]*=2.6;q[0][3]*=1.3;q[1][0]*=.55;q[1][1]*=2.6;q[1][3]*=1.2}
  for(const k of ['chrome','gloss','glass']){const q=SDK[k];q[0][3]*=1.3;q[1][0]*=.6}
  const SDV="varying vec3 vSdP,vSdN;\n",SDF=`uniform sampler2D tSD;uniform vec4 uSDa,uSDb;uniform vec2 uSDm;varying vec3 vSdP,vSdN;
vec4 sdTri(vec3 p,vec3 w){return texture2D(tSD,p.yz)*w.x+texture2D(tSD,p.zx+vec2(.37,.11))*w.y+texture2D(tSD,p.xy+vec2(.71,.53))*w.z;}
vec3 sdPert(vec3 sp,vec3 sn,vec2 dh,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*fd;vec3 gr=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*sn-gr);}
`;
  function surf(sh,m){const k=m.userData.sdk;if(!k||!SDK[k])return;const P=SDK[k];
    sh.uniforms.tSD={value:SDT};sh.uniforms.uSDm={value:new T.Vector2(SDT.userData.gm,SDT.userData.bm)};sh.uniforms.uSDa={value:new T.Vector4(...P[0])};sh.uniforms.uSDb={value:new T.Vector4(...P[1])};
    sh.vertexShader=SDV+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vSdP=transformed;vSdN=objectNormal;");
    sh.fragmentShader=SDF+sh.fragmentShader
      .replace("#include <map_fragment>",`#include <map_fragment>
 vec3 sdNn=normalize(vSdN),sdW=pow(abs(sdNn),vec3(4.));sdW/=dot(sdW,vec3(1.));
 vec4 sdA=sdTri(vSdP*uSDa.x,sdW),sdB=sdTri(vSdP*uSDa.x*.23+vec3(.3,.6,.1),sdW);
 float sdSm=clamp((sdB.g*.7+sdA.g*.3-uSDm.x)*3.,0.,1.),sdSc=max(0.,sdA.b-uSDm.y)/(1.-uSDm.y),sdCl=sdB.a-.5,sdGr=sdA.r-.5;
 float sdK=length(fwidth(vViewPosition))/max(length(fwidth(vSdP)),1e-6);
 float sdCv=clamp(length(fwidth(sdNn))/max(length(fwidth(vSdP)),1e-6)*.035,0.,1.);
 diffuseColor.rgb*=max(.0,1.+uSDa.y*sdGr*.9+uSDa.z*sdCl*1.2);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+vec3(.018),uSDb.z*sdCv*.55);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.41,.4),uSDb.w*smoothstep(.6,.95,sdA.b)*.2);`)
      .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
 roughnessFactor=roughnessFactor*(1.+uSDa.z*sdCl*.9)+uSDa.w*sdSm*mix(.22,.06,roughnessFactor);
 roughnessFactor=mix(roughnessFactor,roughnessFactor<.45?roughnessFactor+.3:roughnessFactor*.55,clamp(uSDb.x*sdSc*1.4,0.,1.));
 roughnessFactor=clamp(roughnessFactor*(1.-uSDb.z*sdCv*.35),.025,1.);`)
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
 {vec3 sp=vSdP*uSDa.x,ex=dFdx(vSdP)*uSDa.x,ey=dFdy(vSdP)*uSDa.x;vec4 ax=sdTri(sp+ex,sdW),ay=sdTri(sp+ey,sdW);
  vec3 hk=.3*vec3(.0011*uSDb.y*mix(.15,1.,smoothstep(.12,.6,roughnessFactor)),-.0009*uSDb.x,0.)*sdK;float h0=dot(vec2(sdA.r,sdA.b),hk.xy);
  normal=sdPert(-vViewPosition,normal,vec2(dot(vec2(ax.r,ax.b),hk.xy)-h0,dot(vec2(ay.r,ay.b),hk.xy)-h0),faceDirection);}`)}
  function sdKind(m){if(!m||m.isMeshBasicMaterial||m.blending===T.AdditiveBlending||m.isShaderMaterial||m.emissiveMap)return null;
    if(m.transparent&&m.map)return"decal";if(m.transparent||m.opacity<1||m.transmission>0)return"glass";
    const c=m.color||new T.Color(1,1,1),gold=c.r>c.b*1.6&&c.g>c.b*1.2&&m.metalness>.5;
    if(m.metalness>=.65)return gold?"gold":m.roughness<.18?"chrome":"metal";if(m.normalMap)return"sand";if(m.roughness<.09)return"gloss";if(m.roughness>=.8)return"rubber";return"plastic"}
  function finish(G){if(window.__nosd)return G;G.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||m.userData.sdDone)return;m.userData.sdDone=1;
      const k=m.userData.sdk||sdKind(m);if(!k)return;m.userData.sdk=k;m.extensions=Object.assign(m.extensions||{},{derivatives:true});
      const ob=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{ob.call(m,sh,r);surf(sh,m)};m.customProgramCacheKey=()=>"sd1"+(ob===T.Material.prototype.onBeforeCompile?"":ob.toString())})});return G}
  function rrect(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
  function plate(w,h,d,r,mat,bev=.01){const g=new T.ExtrudeGeometry(rrect(w,h,r),{depth:Math.max(.001,d-2*bev),bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:16});g.translate(0,0,-(d-2*bev)/2);return new T.Mesh(g,mat)}
  function lathe(pts,mat,seg=128){const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg),mat);m.rotation.x=Math.PI/2;return m}// as langs +z
  function decal(w,h,draw,z,mat={}){const t=tex(Math.round(2048*w/Math.max(w,h)),Math.round(2048*h/Math.max(w,h)),draw);t.anisotropy=R.capabilities.getMaxAnisotropy();const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhysicalMaterial(Object.assign({map:t,transparent:true,roughness:.5,metalness:0,depthWrite:false},mat)));m.position.z=z;return m}

  // ring (plaat met gat), van z=0 tot z=d
  function frameGeo(ow,oh,orr,iw,ih,ir,d,bev){const s=rrect(ow,oh,orr);s.holes.push(rrect(iw,ih,ir));const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*bev),bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:16});g.translate(0,0,bev);return g}
  function crr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
  function qrDraw(g,qx,qy,qs,seed,fg="#16171a",bg="#e8e9eb"){let q=seed;const qr=()=>{q=(q*16807)%2147483647;return q/2147483647};const cs=qs/21;g.fillStyle=bg;crr(g,qx-cs,qy-cs,qs+2*cs,qs+2*cs,cs*.6);g.fill();g.fillStyle=fg;
    for(let i=0;i<21;i++)for(let j=0;j<21;j++){const f=(i<7&&j<7)||(i<7&&j>13)||(i>13&&j<7);const on=f?((i%14===0||i%14===6||j%14===0||j%14===6||(i%14>1&&i%14<5&&j%14>1&&j%14<5))&&!(i>6&&i<14)&&!(j>6&&j<14)):qr()>.5;if(on)g.fillRect(qx+j*cs,qy+i*cs,cs+.5,cs+.5)}}
  // onderdelen uit losse stukken: elk stuk heeft een 'exploded' verschuiving; setEx(j,f) zet stuk j op f (0 = op zijn plek, 1 = uit elkaar)
  const V3=(x,y,z)=>new T.Vector3(x,y,z),at=(o,v)=>{o.position.copy(v);return o};
  function partify(G,list){list.forEach(p=>{p.ex=p.ex||V3(0,0,0);p.o.userData.hp=p.o.position.clone();p.o.userData.hq=p.o.quaternion.clone()});
    G.userData.parts=list;G.userData.setEx=(j,f)=>{const p=list[j],o=p.o;o.position.copy(o.userData.hp).addScaledVector(p.ex,f);o.quaternion.copy(o.userData.hq);if(p.rz)o.rotateZ(p.rz*f)};return list}
  const AMB=()=>new T.MeshPhysicalMaterial({color:0xc06a12,metalness:.15,roughness:.35,clearcoat:.7,clearcoatRoughness:.15,transparent:true,opacity:.95,side:T.DoubleSide});
  const ICM=()=>new T.MeshPhysicalMaterial({color:0x0c0c0d,roughness:.45,clearcoat:.5,clearcoatRoughness:.3});
  const traceDecal=(w,h,n,z)=>decal(w,h,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);g.strokeStyle="rgba(240,180,90,.9)";g.lineWidth=W*.6/n/3;for(let k=0;k<n;k++){const x=W*(.2+.6*k/(n-1));g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh);g.stroke()}},z,{roughness:.3,metalness:.6});

  // ---------- BATTERIJ (Graphite Pro): Osmo Action Extreme Battery Plus, 44.2 × 34.4 × 12.1 mm ----------
  // stukken: cel (zilveren pouch, kaptontape, etiket, nikkel lipjes) · BMS-print · contactblok · achterschaal · voorschaal · 2 ontgrendelknoppen
  function battery(){const G=new T.Group(),L=4.42,W=3.44,D=1.21;
    const shM=sand(.9,{color:0x17181b,clearcoat:.3,clearcoatRoughness:.45,envMapIntensity:.6,normalScale:new T.Vector2(.35,.35)}),pnM=new T.MeshPhysicalMaterial({color:0x0c0d0f,roughness:.22,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.7}),edM=new T.MeshPhysicalMaterial({color:0x2a2c30,metalness:.9,roughness:.32,clearcoat:.4,clearcoatRoughness:.2,envMapIntensity:.7}),inM=new T.MeshPhysicalMaterial({color:0x0b0b0d,roughness:.8}),blk=new T.MeshStandardMaterial({color:0x050506,roughness:.75});
    // cel
    const cell=new T.Group(),pouch=new T.MeshPhysicalMaterial({color:0xb7bac0,metalness:1,roughness:.3,normalMap:rep("sand",1).nrm,normalScale:new T.Vector2(.25,.25)});
    cell.add(RB(L-.36,W-.46,D-.3,.08,pouch,4));
    const seal=RB(L-.6,.12,.035,.012,pouch,2);seal.position.set(0,(W-.46)/2+.05,0);cell.add(seal);
    const kap=new T.MeshPhysicalMaterial({color:0xc4781c,metalness:.1,roughness:.35,clearcoat:.6});
    [-1.25,1.25].forEach(x=>{const t=RB(.38,W-.44,D-.28,.06,kap,3);t.position.x=x;cell.add(t)});
    cell.add(decal(1.7,1.25,(g,w,h)=>{g.fillStyle="#eceef1";crr(g,0,0,w,h,w*.03);g.fill();g.fillStyle="#1c1e22";g.font=`700 ${h*.13}px Inter,Arial,sans-serif`;g.fillText("Li-ion Polymer",w*.07,h*.24);
      g.font=`500 ${h*.1}px Inter,Arial,sans-serif`;g.fillStyle="#44474d";g.fillText("7.74 V  ·  1950 mAh",w*.07,h*.42);g.fillText("15.09 Wh  ·  2S1P",w*.07,h*.56);g.fillStyle="#2a5bd7";g.fillRect(w*.07,h*.67,w*.46,h*.045);
      g.fillStyle="#6b6e74";g.font=`500 ${h*.08}px Inter,Arial,sans-serif`;g.fillText("BCX204  ·  2511  ·  A6",w*.07,h*.87);qrDraw(g,w*.68,h*.5,h*.38,77)},(D-.3)/2+.003,{roughness:.5}));
    [-.9,.9].forEach(x=>{const tb=RB(.32,.34,.02,.008,M.chrome(),2);tb.position.set(x,(W-.46)/2+.17,0);cell.add(tb)});
    G.add(cell);
    // BMS-print met chips, condensatortjes, testpunten en banen
    const bms=new T.Group();bms.add(RB(3.5,.05,.86,.015,new T.MeshPhysicalMaterial({color:0x0f3a24,roughness:.45,clearcoat:.7,clearcoatRoughness:.2}),2));
    [[-1.15,0,.38,.3],[-.4,.12,.26,.26],[.45,-.06,.44,.24],[1.2,.14,.2,.2]].forEach(([x,z,w,d])=>{const c=RB(w,.06,d,.01,ICM(),2);c.position.set(x,.05,z);bms.add(c)});
    const capB=new T.MeshPhysicalMaterial({color:0x8a6a48,roughness:.5,clearcoat:.3});for(let i=0;i<9;i++){const c=RB(.07,.04,.035,.008,capB,1);c.position.set(-1.6+i*.4,.04,i%2?.33:-.33);bms.add(c)}
    for(let i=0;i<5;i++){const p=new T.Mesh(new T.CylinderGeometry(.045,.045,.012,20),M.gold());p.position.set(-1.55+i*.16,.03,.3);bms.add(p)}
    {const bt=decal(3.4,.8,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle="rgba(214,178,94,.75)";g.lineWidth=h*.022;g.lineJoin="round";for(let i=0;i<14;i++){const y=h*(.08+i*.062),x1=w*(.25+((i*37)%55)/100);g.beginPath();g.moveTo(w*.03,y);g.lineTo(x1,y);g.lineTo(x1+h*.06,y+h*.05);g.lineTo(w*.97,y+h*.05);g.stroke()}},0,{roughness:.4,metalness:.5});bt.rotation.x=-Math.PI/2;bt.position.y=.0256;bms.add(bt)}
    bms.position.set(0,W/2-.2,0);G.add(bms);
    // contactblok: zwarte uitsparing 17 × 4,2 mm met 3 gouden contacten + 2 geleidesleuven
    const cb=new T.Group();cb.add(RB(1.9,.3,.5,.03,blk,2));
    [-.48,0,.48].forEach(x=>{const c=RB(.26,.016,.22,.006,M.gold(),2);c.position.set(x,.156,0);cb.add(c)});
    [-1.35,1.35].forEach(x=>{const c=RB(.3,.3,.16,.02,blk,2);c.position.set(x,0,0);cb.add(c)});
    cb.position.set(0,W/2-.146,0);G.add(cb);
    // schalen (voor/achter) met binnenkant en print
    // elke schaal: korrelige graphite kuip, afgeschuinde metalen rand (chamfer), verzonken glanzend labelvlak, naad in het midden
    const half=s=>{const h=new T.Group(),hd=D/2-.025;const sh=RB(L,W,hd,.16,shM,6);sh.position.z=s*.0125;h.add(sh);
      const ed=RB(L-.04,W-.04,.012,.15,edM,3);ed.position.z=s*(.0125+hd/2-.004);h.add(ed);
      const pn=RB(L-.34,W-.5,.03,.1,pnM,3);pn.position.z=s*(.0125+hd/2+.0);h.add(pn);
      const inn=RB(L-.26,W-.26,.01,.06,inM,2);inn.position.z=-s*(D/4+.004);h.add(inn);h.position.z=s*D/4;return h};
    {const core=RB(L-.07,W-.07,.06,.13,blk,3);G.add(core)}
    const front=half(1),back=half(-1);G.add(front,back);
    const lab=(bk)=>(g,w,h)=>{g.clearRect(0,0,w,h);const u=w/42,X=v=>w/2+v*u,Y=v=>h/2+v*u,tx=(t,x,y,sz,c,wt)=>{g.fillStyle=c;g.font=`${wt} ${sz*u}px Inter,Arial,sans-serif`;g.fillText(t,X(x),Y(y))};
      if(!bk){tx("Osmo Action",-18.6,-9.5,2.2,"#e6e6e8",500);tx("Extreme Battery Plus",-18.6,-5.2,3.3,"#f4f4f6",700);
        tx("1950 mAh  ·  7.74 V  ·  15.09 Wh",-18.6,-1.2,1.45,"#9b9ea4",500);tx("Li-ion Polymer Battery",-18.6,1.2,1.45,"#9b9ea4",500);
        g.strokeStyle="#55585e";g.lineWidth=.12*u;g.beginPath();g.moveTo(X(-18.6),Y(4));g.lineTo(X(18.6),Y(4));g.stroke();
        tx("Operating temp. -20 °C ~ 45 °C",-18.6,7.2,1.15,"#6e7177",400);tx("BCX204-1950-7.74",-18.6,9.2,1.15,"#6e7177",400);
        g.save();g.translate(X(11),Y(12));g.scale(u,u);g.strokeStyle="#7a7d83";g.lineWidth=.18;g.lineCap="round";g.lineJoin="round";crr(g,0,-1.4,2.6,2.8,.3);g.stroke();
        g.beginPath();g.moveTo(3.8,-1.4);g.lineTo(6,1.4);g.moveTo(6,-1.4);g.lineTo(3.8,1.4);g.stroke();g.beginPath();g.arc(8.6,0,1.3,0,7);g.stroke();g.beginPath();g.moveTo(8.3,-.8);g.lineTo(7.8,.1);g.lineTo(8.8,.1);g.lineTo(8.3,1);g.stroke();g.restore()}
      else{tx("Li-ion 7.74 V  1950 mAh  15.09 Wh",-18.6,-7,1.3,"#a7aab0",500);for(let i=0;i<7;i++){g.fillStyle="#3a3c41";crr(g,X(-18.6),Y(-4.6+i*1.9),(20-(i*3)%7)*u,.55*u,.2*u);g.fill()}qrDraw(g,X(12.5-4.5),Y(-3-4.5),9*u,1234)}};
    front.add(decal(4.0,3.0,lab(false),D/4+.03,{roughness:.3,clearcoat:1}));
    const bk=decal(4.0,3.0,lab(true),-D/4-.03,{roughness:.3,clearcoat:1});bk.rotation.y=Math.PI;back.add(bk);
    // ontgrendelknoppen (8,6 × 17 mm) met 11 ribbels
    const grips=[-1,1].map(s=>{const grip=new T.Group();grip.add(RB(.14,1.7,.86,.06,sand(.3),4));
      for(let i=0;i<11;i++){const r=RB(.05,.06,.74,.02,M.rubber(),2);r.position.set(s*.08,-.7+i*.14,0);grip.add(r)}
      const sp=new T.Mesh(new T.CylinderGeometry(.05,.05,.3,16),M.chrome());sp.rotation.z=Math.PI/2;sp.position.set(-s*.18,.55,0);grip.add(sp);
      grip.position.set(s*(L/2+.02),0,0);G.add(grip);return grip});
    G.userData={name:"battery",size:L};
    partify(G,[{o:cell},{o:bms,ex:V3(0,1.15,0)},{o:cb,ex:V3(0,1.95,0)},{o:back,ex:V3(0,0,-1.55)},{o:front,ex:V3(0,0,1.55)},{o:grips[0],ex:V3(-1.05,0,0)},{o:grips[1],ex:V3(1.05,0,0)}]);
    return G}

  // ---------- LENS (naar productfoto) ----------
  // stukken (van achter naar voor): houder + kraag · IR-filter · achterste lensgroep met spoel (meebewegend diafragma) · diafragma · voorste element · O-ring · kap met glas
  function lens(){const G=new T.Group(),Lz=[0,0,-.35,-.65,-.95,-.98,0],L=Lz.map(z=>{const g=new T.Group();g.position.z=z;G.add(g);return g});
    const B=M.satin(),SH=new T.MeshPhysicalMaterial({color:0x121315,roughness:.6,clearcoat:.15,clearcoatRoughness:.5,envMapIntensity:.5}),dk=new T.MeshStandardMaterial({color:0x09090a,roughness:.6});
    // 6: kraag met schroefdraad + vierkante houder met schroefjes en flex
    L[6].add(lathe([[1.2,-.5],[1.62,-.5],[1.62,-.05],[1.58,0],[1.2,0]],SH));
    for(let i=0;i<6;i++)L[6].add(lathe([[1.62,-.46+i*.07],[1.648,-.445+i*.07],[1.62,-.43+i*.07]],SH,96));
    L[6].add(lathe([[1.0,-.02],[1.2,-.02],[1.2,.03],[1.0,.03]],dk));
    const hs=RB(2.7,2.7,.55,.14,sand(1),5);hs.position.z=-.78;L[6].add(hs);
    const hring=lathe([[1.22,0],[1.32,0],[1.32,.03],[1.22,.03]],M.alu(),96);hring.position.z=-.5;L[6].add(hring);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const s=new T.Mesh(new T.CylinderGeometry(.075,.075,.03,24),M.chrome());s.rotation.x=Math.PI/2;s.position.set(sx*1.13,sy*1.13,-.49);L[6].add(s);const sl=RB(.11,.02,.012,.005,dk,1);sl.position.set(sx*1.13,sy*1.13,-.472);sl.rotation.z=.6;L[6].add(sl)});

    // 5: IR-filter: blauw gecoat vierkant glas in een zwart kader
    L[5].add(at(new T.Mesh(frameGeo(1.5,1.5,.08,1.24,1.24,.04,.05,.008),dk),V3(0,0,-.025)));
    {const ir=plate(1.27,1.27,.03,.05,new T.MeshPhysicalMaterial({color:0x3a7bd5,metalness:.3,roughness:.02,clearcoat:1,transparent:true,opacity:.6,envMapIntensity:2.6,emissive:0x061433}),.008);ir.userData.cubes=true;L[5].add(ir)}
    // 4: achterste lensgroep + spoel en magneten (motor van het diafragma)
    L[4].add(lathe([[.5,-.45],[.82,-.45],[.82,.25],[.5,.25]],B));
    [[0,.62],[.16,.55],[-.2,.5]].forEach(([z,r])=>{const e=new T.Mesh(new T.CylinderGeometry(r,r,.06,96),new T.MeshPhysicalMaterial({color:z<.1&&z>-.1?0x2a1f66:0x1d3a2c,metalness:.25,roughness:.03,clearcoat:1,transparent:true,opacity:.85,envMapIntensity:2.4,emissive:z<.1&&z>-.1?0x0a0620:0}));e.rotation.x=Math.PI/2;e.position.z=z;L[4].add(e)});
    {const coil=new T.Mesh(new T.TorusGeometry(.9,.075,14,96),new T.MeshPhysicalMaterial({color:0xb87333,metalness:1,roughness:.32}));coil.position.z=-.1;L[4].add(coil);
      const cw=new T.Mesh(new T.TorusGeometry(.9,.077,4,96),new T.MeshBasicMaterial({color:0x5a2e12,wireframe:true,transparent:true,opacity:.35}));cw.position.z=-.1;L[4].add(cw);
      for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,m=RB(.36,.18,.3,.03,new T.MeshPhysicalMaterial({color:0x4a4d53,metalness:.9,roughness:.25}),2);m.position.set(Math.cos(a)*1.1,Math.sin(a)*1.1,-.1);m.rotation.z=a+Math.PI/2;L[4].add(m)}}
    // 3: diafragma met 6 lamellen
    const ap=new T.Group();ap.add(lathe([[.55,-.05],[1.05,-.05],[1.05,.05],[.55,.05]],M.alu()));
    const bm=new T.MeshPhysicalMaterial({color:0x1b1c1f,metalness:.8,roughness:.28,side:T.DoubleSide});
    for(let i=0;i<6;i++){const s=new T.Shape();s.moveTo(0,0);s.absarc(0,0,.95,0,1.25,false);s.lineTo(.25,.12);s.lineTo(0,0);const b=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:24}),bm);const p=new T.Group();p.add(b);b.position.set(-.42,-.05,0);p.rotation.z=i/6*Math.PI*2;p.position.z=i*.004;p.userData.blade=true;ap.add(p)}
    {const pin=new T.Mesh(new T.CylinderGeometry(.04,.04,.12,12),M.chrome());pin.rotation.x=Math.PI/2;pin.position.set(.98,0,.05);ap.add(pin)}
    L[3].add(ap);
    // 2: voorste element: donker groen-zwart met meerlaagse coating (zachte paars/groene ringen) en kern
    L[2].add(lathe([[.7,-.3],[1.02,-.3],[1.02,.06],[.9,.1],[.72,.06]],B));
    const fe=new T.Mesh(new T.SphereGeometry(1.6,128,64,0,Math.PI*2,0,.62),new T.MeshPhysicalMaterial({color:0x0c1a12,metalness:.3,roughness:.05,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.4,emissive:0x02060a}));fe.rotation.x=Math.PI/2;fe.position.z=-1.35;fe.scale.set(.62,.62,.62);L[2].add(fe);
    {const cT=tex(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"rgba(120,255,170,0)");gr.addColorStop(.3,"rgba(140,90,255,.55)");gr.addColorStop(.55,"rgba(60,220,160,.45)");gr.addColorStop(.8,"rgba(150,100,255,.35)");gr.addColorStop(1,"rgba(120,255,170,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)});
      const co=new T.Mesh(new T.SphereGeometry(1.608,96,32,0,Math.PI*2,0,.62),new T.MeshBasicMaterial({map:cT,transparent:true,opacity:.26,blending:T.AdditiveBlending,depthWrite:false}));co.rotation.x=Math.PI/2;co.position.z=-1.35;co.scale.set(.62,.62,.62);L[2].add(co)}
    const core=new T.Mesh(new T.SphereGeometry(.2,64,32),new T.MeshPhysicalMaterial({color:0x101418,metalness:.5,roughness:.05,clearcoat:1,envMapIntensity:3}));core.scale.z=.5;core.position.z=.05;L[2].add(core);
    const cring=lathe([[.2,0],[.27,0],[.27,.04],[.2,.05]],M.alu(),64);cring.position.z=.03;L[2].add(cring);
    // keerring met 2 sleufjes
    L[2].add(lathe([[.98,.02],[1.04,.02],[1.04,.09],[.98,.09]],M.alu(),96));[0,Math.PI].forEach(a=>{const n=RB(.05,.12,.06,.01,dk,1);n.position.set(Math.cos(a)*1.01,Math.sin(a)*1.01,.06);n.rotation.z=a;L[2].add(n)});
    // 1: O-ring (rubber)
    L[1].add(at(new T.Mesh(new T.TorusGeometry(1.575,.042,16,160),M.rubber()),V3(0,0,.012)));
    // 0: lenskap: ring met grove afgeronde kartel, vlak glas met witte opdruk
    const ring=L[0];
    ring.add(lathe([[1.5,0],[1.66,0],[1.7,.04],[1.7,.5],[1.66,.57],[1.58,.6],[1.53,.6],[1.5,.57]],SH));
    const NK=72,kg=new T.RoundedBoxGeometry(.1,.11,.46,3,.045),kn=new T.InstancedMesh(kg,SH,NK),o=new T.Object3D();
    for(let i=0;i<NK;i++){const a=i/NK*Math.PI*2;o.position.set(Math.cos(a)*1.71,Math.sin(a)*1.71,.28);o.rotation.set(0,0,a);o.updateMatrix();kn.setMatrixAt(i,o.matrix)}ring.add(kn);
    // binnenste schroefdraad van de kap
    for(let i=0;i<4;i++)ring.add(lathe([[1.5,.06+i*.09],[1.475,.08+i*.09],[1.5,.1+i*.09]],SH,96));
    const glass=new T.Mesh(new T.CylinderGeometry(1.52,1.52,.05,160),M.glass());glass.rotation.x=Math.PI/2;glass.position.z=.56;glass.userData.cubes=true;ring.add(glass);
    const pr=tex(1024,1024,(g,w,h)=>{g.clearRect(0,0,w,h);const c=w/2,k=w/3.0;g.strokeStyle="rgba(235,235,238,.75)";g.lineWidth=2.2;g.beginPath();g.arc(c,c,k*1.02,0,7);g.stroke();
      g.fillStyle="rgba(240,240,243,.92)";g.textAlign="center";g.textBaseline="middle";g.font="500 46px Inter,Arial,sans-serif";
      const put=(s,ang,r)=>{g.save();g.translate(c+Math.cos(ang)*r,c+Math.sin(ang)*r);g.rotate(ang+Math.PI/2);g.fillText(s,0,0);g.restore()};
      put("F2.0 - 4.0",-Math.PI/2,k*1.24);
      g.save();g.translate(c+Math.cos(2.45)*k*1.24,c+Math.sin(2.45)*k*1.24);g.rotate(2.45-Math.PI/2);g.fillText("FOV 155°",0,0);g.restore();
      g.save();g.translate(c+Math.cos(.15)*k*1.24,c+Math.sin(.15)*k*1.24);g.rotate(.15-Math.PI/2+Math.PI);g.fillText("1/1.1\"",0,0);g.restore()});
    const print=new T.Mesh(new T.CircleGeometry(1.5,96),new T.MeshBasicMaterial({map:pr,transparent:true,depthWrite:false,toneMapped:false}));print.position.z=.587;print.material.opacity=.9;ring.add(print);
    G.userData={name:"lens",size:3.5,aperture(a){ap.children.forEach(p=>{if(p.userData.blade)p.children[0].rotation.z=-.15+a*.55})}};
    partify(G,[{o:L[6],ex:V3(0,0,-1.7)},{o:L[5],ex:V3(0,0,-.65)},{o:L[4],ex:V3(0,0,.25)},{o:L[3],ex:V3(0,0,.95)},{o:L[2],ex:V3(0,0,1.65)},{o:L[1],ex:V3(0,0,2.3)},{o:L[0],ex:V3(0,0,2.9),rz:2.2}]);
    return G}

  // ---------- SCHERM (AMOLED-module) ----------
  // stukken: middenframe + rand · afschermplaat achteraan · flexkabel · OLED-paneel (met beeld) · dekglas (zwart masker + glans)
  function screen(w,h,r,front){const G=new T.Group(),P=[0,1,2,3,4].map(()=>{const g=new T.Group();G.add(g);return g});
    // 0: middenframe
    const frame=plate(w+.2,h+.2,.05,r+.1,M.alu(),.015);frame.position.z=-.03;P[0].add(frame);
    P[0].add(plate(w+.14,h+.14,.1,r+.07,sand(.35,{color:0x0b0b0c,clearcoat:.7,clearcoatRoughness:.25}),.02));
    // 3: paneel (uit: diep zwart glas) + COF-strip met driver
    const panel=plate(w,h,.024,r,new T.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.03,clearcoat:.5,clearcoatRoughness:0,reflectivity:.45,envMapIntensity:.6}),.01);panel.position.z=.064;P[3].add(panel);

    // 4: dekglas met zwart masker; reflecties komen van echte lichten
    const cg=plate(w+.1,h+.1,.028,r+.05,new T.MeshPhysicalMaterial({color:0x0b0d12,metalness:0,roughness:0,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.22,envMapIntensity:.8,depthWrite:false}),.01);cg.position.z=.096;cg.userData.cubes=true;P[4].add(cg);
    P[4].add(decal(w-.02,h-.02,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);const b=W*(front?.055:.035);g.fillStyle="rgba(14,15,18,.95)";g.beginPath();g.rect(0,0,W,Hh);g.rect(b,b*(front?1:1.1),W-2*b,Hh-2*b*(front?1:1.1));g.fill("evenodd");
      g.fillStyle="rgba(60,62,70,.6)";g.beginPath();g.arc(W/2,b*.5,b*.16,0,7);g.fill()},.0815,{roughness:.1,clearcoat:1}));
    // 1: afschermplaat met lipjes, schroefjes, sticker (QR/barcode), reliëf, schuimpads en ventilatiesleuven
    const shM=brushed(.32);
    const shield=plate(w-.25,h-.25,.03,Math.max(.05,r-.1),shM,.008);shield.position.z=-.07;P[1].add(shield);
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sy])=>{const tab=RB(.3,.18,.03,.05,shM,2);tab.position.set(sx*(w/2-.05),sy*(h/2-.45),-.075);P[1].add(tab);
      const sc=new T.Mesh(new T.CylinderGeometry(.06,.06,.03,20),M.chrome());sc.rotation.x=Math.PI/2;sc.position.set(sx*(w/2+.03),sy*(h/2-.45),-.085);P[1].add(sc);
      const cs=RB(.075,.012,.01,.004,new T.MeshStandardMaterial({color:0x222326}),1);cs.position.set(sx*(w/2+.03),sy*(h/2-.45),-.1);cs.rotation.z=.7;P[1].add(cs)});
    {const sw=(w-.25)*.42,shh=Math.min((h-.25)*.42,sw*.62);const st=decal(sw,shh,(g,W,Hh)=>{g.fillStyle="#16171a";g.fillRect(0,0,W,Hh);g.fillStyle="#d8d9dc";g.font=`600 ${Hh*.11}px Inter,Arial,sans-serif`;g.fillText(front?"FRONT DISPLAY 1.46\"":"REAR DISPLAY 2.5\"",W*.06,Hh*.2);
      g.fillStyle="#8c8e93";g.font=`500 ${Hh*.075}px Inter,Arial,sans-serif`;g.fillText(front?"OA6-FD146  REV.C":"OA6-RD250  REV.C",W*.06,Hh*.33);g.fillText("800 nits  ·  AMOLED  ·  TOUCH",W*.06,Hh*.44);
      qrDraw(g,W-Hh*.42-W*.06,Hh*.1,Hh*.42,91);let q=17;const qr=()=>{q=(q*16807)%2147483647;return q/2147483647};
      g.fillStyle="#d8d9dc";let x=W*.06;while(x<W*.6){const bw=(1+Math.floor(qr()*3))*W*.004;g.fillRect(x,Hh*.62,bw,Hh*.2);x+=bw+(1+Math.floor(qr()*3))*W*.004}
      g.fillStyle="#6e7075";g.font=`500 ${Hh*.07}px Inter,Arial,sans-serif`;g.fillText("6 941565 9"+(front?"14620":"25031"),W*.06,Hh*.93)},0,{roughness:.6});
      st.rotation.y=Math.PI;st.position.set((w-.25)*.18,-(h-.25)*.12,-.0875);P[1].add(st)}
    const emb=RB((w-.25)*.55,(h-.25)*.4,.02,.05,new T.MeshPhysicalMaterial({color:0x9ea1a7,metalness:1,roughness:.45}),2);emb.position.set(-(w-.25)*.12,.1,-.09);P[1].add(emb);
    {const foam=new T.MeshStandardMaterial({color:0x0d0d0f,roughness:1});[[-.32,.3],[.3,.3]].forEach(([fx,fy])=>{const f=RB((w-.25)*.16,(h-.25)*.18,.04,.02,foam,2);f.position.set(fx*(w-.25),fy*(h-.25),-.1);P[1].add(f)});
      for(let k=0;k<5;k++){const v=RB(.04,(h-.25)*.22,.012,.015,new T.MeshStandardMaterial({color:0x08080a,roughness:.8}),1);v.position.set(-(w-.25)*.42+k*.09,-(h-.25)*.28,-.087);P[1].add(v)}}
    // 2: afwerking achterkant (geen flexkabel meer): verstevigingsribben, board-to-board connector met gouden pinnen, aluminiumtape, lasergravure en putjesraster
    {const sw=w-.25,sh=h-.25,rib=brushed(.6,{color:0xa4a8ae,roughness:.42});
      [[0,sh/2-.12,sw*.8,.05],[0,-sh/2+.12,sw*.8,.05]].forEach(([x,y,a,b])=>{const r=RB(a,b,.025,.02,rib,2);r.position.set(x,y,-.09);P[2].add(r)});
      [-1,1].forEach(sx=>{const r=RB(.05,sh*.55,.025,.02,rib,2);r.position.set(sx*(sw/2-.12),0,-.09);P[2].add(r)});
      const cwd=Math.min(sw*.28,1.1),cb=RB(cwd,.16,.05,.015,ICM(),2);cb.position.set(-sw*.2,-sh*.36,-.1);P[2].add(cb);
      const np=24,pins=new T.InstancedMesh(new T.BoxGeometry(.012,.03,.01),M.gold(),np*2),pm=new T.Matrix4(),cw=cwd*.85;
      for(let r=0;r<2;r++)for(let k=0;k<np;k++){pm.makeTranslation(-sw*.2-cw/2+k*cw/(np-1),-sh*.36+(r?.05:-.05),-.126);pins.setMatrixAt(r*np+k,pm)}P[2].add(pins);
      const tp=RB(.3,sh*.5,.008,.01,brushed(1.4,{color:0xd2d5da,roughness:.28,normalScale:new T.Vector2(.6,.6)}),1);tp.position.set(sw/2-.34,sh*.06,-.089);P[2].add(tp);
      const et=decal(sw*.96,sh*.96,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);g.fillStyle="rgba(0,0,0,.4)";const st=W/110;for(let x=st*3;x<W-st*3;x+=st*2)for(let y=Hh*.84;y<Hh*.95;y+=st*2){g.beginPath();g.arc(x,y,st*.3,0,7);g.fill()}
        g.fillStyle="rgba(235,238,245,.5)";g.font=`500 ${Hh*.032}px Inter,Arial,sans-serif`;g.fillText("SN 6A4F"+(front?"1":"2")+"K93R07  ·  LOT 2611  ·  MADE IN CHINA",W*.05,Hh*.07);
        g.strokeStyle="rgba(235,238,245,.35)";g.lineWidth=Hh*.004;g.strokeRect(W*.03,Hh*.03,W*.94,Hh*.94)},0,{roughness:.55,metalness:.4});
      et.rotation.y=Math.PI;et.position.z=-.0858;P[2].add(et)}
    G.userData={name:"screen",size:Math.max(w,h),on(){},wake(){}};
    partify(G,[{o:P[0]},{o:P[1],ex:V3(0,0,-.8)},{o:P[2],ex:V3(0,-.3,-1.45)},{o:P[3],ex:V3(0,0,.75)},{o:P[4],ex:V3(0,0,1.45)}]);
    return G}

  // ---------- SENSOR (ontwerp A, keramisch LGA) ----------
  // stukken: verstijvingsplaat · print (met componenten en flex) · keramische behuizing · die · 128 golddraadjes · lijmrand · dekglas met paarse AR-coating
  function sensor(){const G=new T.Group(),P=[0,1,2,3,4,5,6].map(()=>{const g=new T.Group();G.add(g);return g});
    // 0: geborstelde verstijvingsplaat
    P[0].add(at(plate(3.0,3.0,.05,.14,brushed(.5,{color:0x34363b,envMapIntensity:.6}),.01),V3(0,0,-.2)));
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const s=new T.Mesh(new T.CylinderGeometry(.09,.09,.03,24),M.chrome());s.rotation.x=Math.PI/2;s.position.set(sx*1.2,sy*1.2,-.235);P[0].add(s)});
    // 1: print 34×34×1,6 mm
    const pr=rep("sand",.6);
    P[1].add(at(plate(3.4,3.4,.16,.12,new T.MeshPhysicalMaterial({color:0x030604,roughness:.6,roughnessMap:pr.rou,normalMap:pr.nrm,normalScale:new T.Vector2(.25,.25),clearcoat:.5,clearcoatRoughness:.3,envMapIntensity:.35}),.012),V3(0,0,-.08)));
    P[1].add(decal(3.38,3.38,(g,w,h)=>{g.clearRect(0,0,w,h);const u=w/33.8,X=v=>w/2+v*u,Y=v=>h/2+v*u;
      g.fillStyle="rgba(150,160,180,.09)";for(let a=-16.2;a<16.3;a+=1.2)for(let b=-16.2;b<16.3;b+=1.2){g.beginPath();g.arc(X(a),Y(b),u*.13,0,7);g.fill()}
      for(let sd=0;sd<4;sd++){g.save();g.translate(w/2,h/2);g.rotate(sd*Math.PI/2);g.lineJoin=g.lineCap="round";
        for(let k=0;k<7;k++){const o=(-7.5+k*2.5)*u,b=(k-3)*.55*u;g.strokeStyle="rgba(176,138,64,.42)";g.lineWidth=u*.24;g.beginPath();g.moveTo(12.3*u,o);g.lineTo(13.3*u,o);g.lineTo(14.3*u,o+b);g.lineTo(15.4*u,o+b);g.stroke();
          g.fillStyle="#d6b25e";g.beginPath();g.arc(15.4*u,o+b,u*.42,0,7);g.fill();g.fillStyle="#07090c";g.beginPath();g.arc(15.4*u,o+b,u*.17,0,7);g.fill()}
        g.strokeStyle="rgba(225,228,235,.75)";g.lineWidth=u*.16;g.beginPath();g.moveTo(12.7*u,-10.5*u);g.lineTo(12.7*u,-12.7*u);g.lineTo(10.5*u,-12.7*u);g.stroke();g.restore()}
      g.fillStyle="rgba(225,228,235,.85)";g.font=`600 ${u*1.05}px Inter,Arial,sans-serif`;g.fillText("OA6-SNS-A",X(-10.5),Y(16.4));g.textAlign="right";g.fillText("REV 2",X(10.5),Y(16.4));
      g.font=`500 ${u*.7}px Inter,Arial,sans-serif`;g.textAlign="left";[["U2",13.1,-11.9],["Y1",-16.2,4.3],["C1",13.1,-5.2],["C2",13.1,-1.8],["C3",13.1,4.6],["C4",-15.4,2.5],["R1",13.1,7.8]].forEach(([s,x,y])=>g.fillText(s,X(x),Y(y)));
      g.beginPath();g.arc(X(-13.4),Y(-10.8),u*.45,0,7);g.fill()},.002));
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const r=lathe([[.11,0],[.18,0],[.18,.012],[.11,.012]],M.gold(),48);r.position.set(sx*1.45,sy*1.45,0);P[1].add(r);
      const ho=new T.Mesh(new T.CircleGeometry(.11,32),new T.MeshBasicMaterial({color:0}));ho.position.set(sx*1.45,sy*1.45,.004);P[1].add(ho)});
    const capB=new T.MeshPhysicalMaterial({color:0x8a6a48,roughness:.5,clearcoat:.3}),capE=M.chrome();
    [[13.3,-4.2,0],[13.3,-2.6,0],[13.3,3.4,0],[-13.3,1.2,0],[-13.3,-3.6,0],[3.2,13.3,1],[-5.2,-13.3,1]].forEach(([x,y,r])=>{const c=new T.Group();c.add(RB(.06,.05,.045,.008,capB,2));[-1,1].forEach(sx=>{const e=RB(.022,.052,.05,.008,capE,2);e.position.x=sx*.04;c.add(e)});c.position.set(x/10,y/10,.025);c.rotation.z=r?Math.PI/2:0;P[1].add(c)});
    {const q=RB(.3,.3,.05,.012,ICM(),2);q.position.set(1.46,-1.02,.025);P[1].add(q);const xt=RB(.32,.18,.07,.025,M.chrome(),3);xt.position.set(-1.47,.55,.035);P[1].add(xt);
      for(let i=0;i<3;i++){const rs=RB(.09,.045,.03,.008,ICM(),1);rs.position.set(1.45,.72+i*.1,.015);P[1].add(rs)}
}
    // 2: keramische behuizing 24×24×2 mm met holte 20,5 mm en gouden bond-pads
    const cer=sand(.6,{color:0x0e0e10,clearcoat:.25,clearcoatRoughness:.5,envMapIntensity:.45,normalScale:new T.Vector2(.2,.2)});
    P[2].add(at(plate(2.4,2.4,.08,.08,cer,.008),V3(0,0,.04)));
    P[2].add(at(new T.Mesh(frameGeo(2.4,2.4,.08,2.05,2.05,.03,.12,.008),cer),V3(0,0,.08)));
    P[2].add(at(plate(2.05,2.05,.004,.03,new T.MeshStandardMaterial({color:0x0c0c0e,roughness:.7}),.001),V3(0,0,.082)));
    P[2].add(at(new T.Mesh(frameGeo(2.05,2.05,.03,1.76,1.76,.02,.045,.004),cer),V3(0,0,.08)));
    const im=new T.Matrix4(),iq=new T.Quaternion(),ip=new T.Vector3(),is=new T.Vector3(1,1,1),rz=new T.Matrix4(),Z=V3(0,0,1);
    const pads=new T.InstancedMesh(new T.BoxGeometry(.026,.085,.006),M.gold(),128);let pi=0;
    for(let sd=0;sd<4;sd++){rz.makeRotationZ(sd*Math.PI/2);for(let j=0;j<32;j++){im.compose(ip.set(.955,(j-15.5)*.05,.128),iq.identity(),is.set(1,1,1)).premultiply(rz);pads.setMatrixAt(pi++,im)}}P[2].add(pads);
    // 3: die 15×15 mm: actief vlak 12,6 mm, iriserend, pixelraster, pads, uitlijnkruisjes, opdruk
    P[3].add(at(plate(1.5,1.5,.04,.02,new T.MeshPhysicalMaterial({color:0x262a33,metalness:.4,roughness:.35}),.004),V3(0,0,.1)));
    // die: donker spiegelend silicium; actief vlak met microlenzen (fijn raster) en diffractie-regenboog die met de hoek meeschuift via de omgeving
    const dt=tex(2048,2048,(g,w,h)=>{const u=w/15;g.fillStyle="#15181f";g.fillRect(0,0,w,h);
      g.globalAlpha=.35;g.strokeStyle="#2b303b";g.lineWidth=2;for(let i=0;i<w;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}g.globalAlpha=1;
      const a0=(15-12.6)/2*u,aw=12.6*u;g.fillStyle="#070910";g.fillRect(a0,a0,aw,aw);
      g.save();g.beginPath();g.rect(a0,a0,aw,aw);g.clip();g.globalCompositeOperation="lighter";
      [[0,"rgba(40,90,255,.5)","rgba(150,40,220,.45)","rgba(20,200,170,.4)"],[1.1,"rgba(255,140,40,.22)","rgba(60,220,120,.25)","rgba(90,60,255,.3)"]].forEach(([ang,c1,c2,c3])=>{
        for(let k=0;k<5;k++){const o=k*aw*.24,gr=g.createLinearGradient(a0+o,a0,a0+o+aw*.35*Math.cos(ang)+aw*.2,a0+aw*.35*Math.sin(ang)+aw*.3);
          gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(.3,c1);gr.addColorStop(.5,c2);gr.addColorStop(.7,c3);gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.globalAlpha=.35;g.fillRect(a0,a0,aw,aw)}});
      g.globalAlpha=1;g.globalCompositeOperation="source-over";
      // microlenzen: elk pixel een klein lichtpuntje, RGGB-tint heel licht
      const st=5;for(let y=a0;y<a0+aw;y+=st)for(let x=a0;x<a0+aw;x+=st){const ix=((x-a0)/st)&1,iy=((y-a0)/st)&1;g.fillStyle=ix&&iy?"rgba(90,120,255,.16)":(!ix&&!iy?"rgba(255,90,90,.13)":"rgba(110,255,150,.11)");g.fillRect(x+1,y+1,st-2,st-2)}
      g.fillStyle="rgba(0,0,0,.55)";for(let y=a0;y<a0+aw;y+=st)g.fillRect(a0,y,aw,1);for(let x=a0;x<a0+aw;x+=st)g.fillRect(x,a0,1,aw);
      g.restore();
      g.strokeStyle="rgba(200,206,216,.55)";g.lineWidth=u*.05;g.strokeRect(a0-u*.12,a0-u*.12,aw+u*.24,aw+u*.24);
      g.fillStyle="#cfd3da";for(let sd=0;sd<4;sd++){g.save();g.translate(w/2,h/2);g.rotate(sd*Math.PI/2);for(let j=0;j<32;j++){const v=(j-15.5)*.42*u;g.fillRect(w/2-.5*u,v-.1*u,.24*u,.2*u)}g.restore()}
      g.strokeStyle="#c8ccd4";g.lineWidth=u*.05;[[1,1],[14,1],[1,14],[14,14]].forEach(([x,y])=>{g.beginPath();g.moveTo((x-.3)*u,y*u);g.lineTo((x+.3)*u,y*u);g.moveTo(x*u,(y-.3)*u);g.lineTo(x*u,(y+.3)*u);g.stroke()});
      g.fillStyle="#8d929c";g.font=`600 ${u*.3}px Inter,Arial,sans-serif`;g.fillText("OA6 · 1/1.1\" CMOS · 2.4µm",u*1.6,u*.95)});
    P[3].add(at(new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshPhysicalMaterial({map:dt,metalness:.85,roughness:.07,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.3})),V3(0,0,.1206)));
    // 4: 128 golddraadjes (ball bond met lus) van die naar rand, waaierend
    const L0=.18,wc=new T.CatmullRomCurve3([V3(0,0,0),V3(.012,0,.045),V3(.06,0,.062),V3(.13,0,.04),V3(L0,0,.01)]);
    const wires=new T.InstancedMesh(new T.TubeGeometry(wc,16,.0055,5,false),M.gold(),128);let wi=0;
    for(let sd=0;sd<4;sd++){rz.makeRotationZ(sd*Math.PI/2);for(let j=0;j<32;j++){const vd=(j-15.5)*.042,dy=(j-15.5)*.05-vd,len=Math.hypot(L0,dy);
      im.compose(ip.set(.735,vd,.121),iq.setFromAxisAngle(Z,Math.atan2(dy,L0)),is.set(len/L0,1,1)).premultiply(rz);wires.setMatrixAt(wi++,im)}}P[4].add(wires);
    // 5: lijmrand
    P[5].add(at(new T.Mesh(frameGeo(2.12,2.12,.07,1.97,1.97,.03,.022,.008),new T.MeshPhysicalMaterial({color:0x050506,roughness:.3,clearcoat:.8})),V3(0,0,.2)));
    // 6: dekglas 21×21×0,7 mm met paarse AR-coating
    const cov=plate(2.1,2.1,.07,.05,new T.MeshPhysicalMaterial({color:0xc4ccd8,metalness:.1,roughness:0,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.1,envMapIntensity:1.6,depthWrite:false}),.02);cov.userData.cubes=true;P[6].add(cov);
    const arT=tex(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,h,w,0);gr.addColorStop(0,"rgba(120,90,255,0)");gr.addColorStop(.36,"rgba(140,100,255,.55)");gr.addColorStop(.5,"rgba(80,200,225,.35)");gr.addColorStop(.62,"rgba(150,110,255,.5)");gr.addColorStop(1,"rgba(120,90,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)});
    P[6].add(at(new T.Mesh(new T.PlaneGeometry(2.04,2.04),new T.MeshBasicMaterial({map:arT,transparent:true,opacity:.08,blending:T.AdditiveBlending,depthWrite:false})),V3(0,0,.036)));
    P[6].position.z=.257;
    G.userData={name:"sensor",size:3.4};
    partify(G,[{o:P[2]},{o:P[1],ex:V3(0,0,-.7),rz:-.35},{o:P[0],ex:V3(0,0,-1.25),rz:-.6},{o:P[3],ex:V3(0,0,.55),rz:.3},{o:P[4],ex:V3(0,0,.9),rz:.5},{o:P[5],ex:V3(0,0,1.2),rz:.7},{o:P[6],ex:V3(0,0,1.65),rz:.95}]);
    return G}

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
    const fs=screen(2.5,2.6,.06);fs.position.set(-2.05,.55,fz);if(!bare)G.add(fs);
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
    const bs=screen(5.7,3.3,.06);bs.rotation.y=Math.PI;bs.position.set(0,.15,-fz);if(!bare)G.add(bs);
    // ---- extra detail: gekartelde ring rond de lensvatting, status-led, gravures, ventilatie, schroefjes, kleine opdruk ----
    {const kn=new T.InstancedMesh(new T.BoxGeometry(.035,.1,.06),M.satin(),120),o=new T.Object3D();for(let i=0;i<120;i++){const a=i/120*Math.PI*2;o.position.set(1.5+Math.cos(a)*1.93,.8+Math.sin(a)*1.93,fz+.04);o.rotation.set(0,0,a+Math.PI/2);o.updateMatrix();kn.setMatrixAt(i,o.matrix)}G.add(kn);
      const ring=lathe([[1.95,0],[2.0,0],[2.0,.06],[1.95,.06]],M.alu(),128);ring.position.set(1.5,.8,fz-.02);G.add(ring);
      const led=new T.Mesh(new T.CircleGeometry(.05,24),new T.MeshStandardMaterial({color:0x330000,emissive:0xff2a2a,emissiveIntensity:1.6}));led.position.set(-.67,1.95,fz+.006);G.add(led);
      const top=decal(3.2,.9,(g,w,h)=>{g.clearRect(0,0,w,h);g.font=`600 ${h*.34}px "Helvetica Neue",Arial,sans-serif`;g.fillStyle="#2a2b2f";g.textBaseline="middle";g.fillText("OSMO ACTION 6",w*.02,h*.35);g.font=`400 ${h*.16}px Arial,sans-serif`;g.fillStyle="#232427";g.fillText("8K · 1/1.1\" · 155° · IP68 20 m",w*.02,h*.75)},0,{roughness:.5});top.rotation.x=-Math.PI/2;top.position.set(1.2,H/2+.004,-.9);G.add(top);
      const bot=decal(5.4,2.2,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#26272b";g.font=`500 ${h*.07}px Arial,sans-serif`;["Model: OA6-STD   Designed by DJI","Input: 5V ⎓ 3A   Li-ion 1950 mAh","CE  FC  UKCA  ⚠  ♻   SN 7A9K2B4X1C0Q"].forEach((t,i)=>g.fillText(t,w*.04,h*(.25+i*.15)));g.strokeStyle="#2c2d31";g.lineWidth=h*.012;g.strokeRect(w*.03,h*.1,w*.94,h*.6)},0,{roughness:.6});bot.rotation.x=Math.PI/2;bot.position.set(0,-H/2-.004,.2);G.add(bot);
      for(let i=0;i<7;i++){const v=RB(.05,.7,.06,.02,dark,2);v.rotation.y=-Math.PI/2;v.position.set(-Wd/2-.01,1.25,-.9+i*.12);G.add(v)}
      [[-3.2,1.9],[3.2,1.9],[-3.2,-1.9],[3.2,-1.9]].forEach(([x,y])=>{const sc=new T.Mesh(new T.CylinderGeometry(.06,.06,.02,20),M.alu());sc.rotation.x=Math.PI/2;sc.position.set(x,y,-fz-.006);G.add(sc);const sl=new T.Mesh(new T.BoxGeometry(.08,.012,.005),dark);sl.position.set(x,y,-fz-.018);G.add(sl)});
      for(let i=0;i<12;i++){const hh=new T.Mesh(new T.CircleGeometry(.028,12),dark);hh.position.set(2.55+(i%4)*.11,1.95-Math.floor(i/4)*.11,fz+.004);G.add(hh)}}
    G.userData={name:"camera",size:Wd,lens:ln,anchors:{
      lens:{p:new T.Vector3(1.5,.8,fz+.02),r:new T.Euler(0,0,0),s:1.06},
      sensor:{p:new T.Vector3(1.5,.8,-.35),r:new T.Euler(0,0,0),s:.42},
      battery:{p:new T.Vector3(-1.2,-.25,-.55),r:new T.Euler(0,0,0),s:1},
      screens:{p:new T.Vector3(0,0,0),r:new T.Euler(0,0,0),s:1},
      sd:{p:new T.Vector3(2.55,-1.3,-.9),r:new T.Euler(0,0,Math.PI/2),s:.8}}};return G}

  // ---------- microSD ----------
  // stukken: print met NAND en controller · onderschaal met contacten · bovenschaal met label
  function sd(){const G=new T.Group(),s=new T.Shape(),W=1.1,H=1.5;
    s.moveTo(-W/2,-H/2);s.lineTo(W/2,-H/2);s.lineTo(W/2,H/2-.04);s.lineTo(W/2-.04,H/2);s.lineTo(-W/2+.32,H/2);s.lineTo(-W/2+.28,H/2-.07);s.lineTo(-W/2+.05,H/2-.07);s.lineTo(-W/2,H/2-.12);s.lineTo(-W/2,.24);s.lineTo(-W/2+.05,.19);s.lineTo(-W/2+.05,.03);s.lineTo(-W/2,-.02);s.lineTo(-W/2,-H/2);
    const ext=(d,b=.006)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2});g.translate(0,0,-d/2);return g};
    const sm=sand(.9,{color:0x141518,clearcoat:.5,clearcoatRoughness:.3});
    const top=new T.Group(),pcb=new T.Group(),bot=new T.Group();G.add(top,pcb,bot);
    top.add(new T.Mesh(ext(.02),sm));top.position.z=.019;
    top.add(decal(W-.1,H-.24,(g,w,h)=>{const u=w/100;
      // donker label met fijne korrel en licht verloop
      let gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#26272b");gr.addColorStop(.5,"#18191c");gr.addColorStop(1,"#101113");g.fillStyle=gr;g.fillRect(0,0,w,h);
      for(let i=0;i<9000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.035})`;g.fillRect(Math.random()*w,Math.random()*h,u*.25,u*.25)}
      // rode band met schuine snelheidsstrepen
      const y0=h*.6;gr=g.createLinearGradient(0,y0,0,h);gr.addColorStop(0,"#e01226");gr.addColorStop(1,"#9e0a19");g.fillStyle=gr;g.fillRect(0,y0,w,h-y0);
      g.save();g.beginPath();g.rect(0,y0,w,h-y0);g.clip();for(let i=-4;i<14;i++){g.fillStyle=`rgba(255,255,255,${.05+(i%3)*.025})`;g.beginPath();g.moveTo(i*u*11,h);g.lineTo(i*u*11+u*4,h);g.lineTo(i*u*11+u*22,y0);g.lineTo(i*u*11+u*18,y0);g.fill()}g.restore();
      g.fillStyle="#fff";g.fillRect(0,y0-u*.6,w,u*.6);
      // goudkleurige 'Extreme'-balk boven
      gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,"#b8862e");gr.addColorStop(.5,"#f1cf7a");gr.addColorStop(1,"#a8771f");g.fillStyle=gr;g.fillRect(u*6,u*7,w-u*12,u*1.1);
      g.fillStyle="#f4f4f6";g.font=`900 italic ${u*15}px Inter,Arial,sans-serif`;g.fillText("EXTREME",u*6,u*25);
      g.fillStyle="#cfd2d8";g.font=`700 ${u*8}px Inter,Arial,sans-serif`;g.fillText("microSDXC",u*6,u*38);
      g.font=`500 ${u*4}px Inter,Arial,sans-serif`;g.fillStyle="#8d939c";g.fillText("UHS-I  ·  190 MB/s  ·  4K UHD",u*6,u*45);
      // klasse-badges: U3, V30, A2, C10
      g.strokeStyle="#e9eaee";g.fillStyle="#e9eaee";g.lineWidth=u*.9;
      g.beginPath();g.moveTo(u*8,u*49);g.lineTo(u*8,u*55);g.arc(u*12,u*55,u*4,Math.PI,0,true);g.lineTo(u*16,u*49);g.stroke();g.font=`800 ${u*4.6}px Inter,Arial,sans-serif`;g.fillText("3",u*10.6,u*55.6);
      g.strokeRect(u*20,u*49,u*12,u*8);g.font=`800 ${u*5}px Inter,Arial,sans-serif`;g.fillText("V30",u*21,u*55.3);
      g.strokeRect(u*35,u*49,u*9,u*8);g.fillText("A2",u*36.3,u*55.3);
      g.beginPath();g.arc(u*52,u*53,u*4.2,Math.PI*.25,Math.PI*1.85);g.stroke();g.font=`800 ${u*4}px Inter,Arial,sans-serif`;g.fillText("10",u*49.6,u*54.6);
      // capaciteit in de rode band
      g.fillStyle="#fff";g.font=`900 ${u*17}px Inter,Arial,sans-serif`;g.fillText("128",u*6,h-u*10);g.font=`800 ${u*9}px Inter,Arial,sans-serif`;g.fillText("GB",u*40,h-u*10);
      g.font=`600 ${u*3.2}px Inter,Arial,sans-serif`;g.fillStyle="rgba(255,255,255,.75)";g.fillText("SDSQXAA-128G · 2412 · EU",u*6,h-u*3.5);
      // fijne krasjes
      g.strokeStyle="rgba(255,255,255,.05)";g.lineWidth=u*.15;for(let i=0;i<40;i++){const x=Math.random()*w,y=Math.random()*h,l=u*(2+Math.random()*10),a=Math.random()*6.28;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
    },.0185,{roughness:.32,clearcoat:.6,clearcoatRoughness:.25,transparent:false}).translateY(-.08));
    // gegoten rand rond het label en een greepribbel bovenaan
    {const rim=new T.Mesh(new T.BoxGeometry(W-.06,.012,.004),new T.MeshStandardMaterial({color:0x2a2b2f,roughness:.5,metalness:.2}));rim.position.set(0,H/2-.155,.031);top.add(rim);
      for(let i=0;i<9;i++){const r=new T.Mesh(new T.BoxGeometry(.05,.008,.006),new T.MeshStandardMaterial({color:0x1c1d20,roughness:.6}));r.position.set(-.1+i*.065,H/2-.06,.031);top.add(r)}}
    const pm=new T.Mesh(ext(.008,.002),new T.MeshPhysicalMaterial({color:0x0f3a24,roughness:.45,clearcoat:.7}));pm.scale.set(.95,.95,1);pcb.add(pm);
    [[0,-.22,.78,.6],[.17,.38,.34,.3]].forEach(([x,y,w,h])=>{const c=RB(w,h,.03,.012,ICM(),2);c.position.set(x,y,.018);pcb.add(c)});
    pcb.add(decal(.9,1.2,(g,w,h)=>{g.clearRect(0,0,w,h);g.lineCap=g.lineJoin="round";
      g.strokeStyle="rgba(214,178,94,.85)";g.lineWidth=w*.012;for(let i=0;i<8;i++){const x=w*(.1+i*.11);g.beginPath();g.moveTo(x,0);g.lineTo(x,h*.12);g.lineTo(w*.5+(x-w*.5)*.5,h*.24);g.stroke()}
      g.strokeStyle="rgba(120,190,140,.35)";g.lineWidth=w*.006;for(let i=0;i<46;i++){let x=Math.random()*w,y=h*(.25+Math.random()*.7);g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){if(k%2)x+=(Math.random()-.5)*w*.3;else y+=(Math.random()-.5)*h*.2;g.lineTo(x,y)}g.stroke()}
      for(let i=0;i<120;i++){const x=Math.random()*w,y=h*(.2+Math.random()*.78);g.fillStyle="#d9b765";g.beginPath();g.arc(x,y,w*.009,0,7);g.fill();g.fillStyle="#08130c";g.beginPath();g.arc(x,y,w*.004,0,7);g.fill()}
      g.fillStyle="rgba(230,230,235,.7)";g.font=`600 ${w*.035}px Inter,Arial,sans-serif`;g.fillText("U1",w*.1,h*.95);g.fillText("NAND0",w*.55,h*.33);g.fillText("TP3",w*.8,h*.95)},.0055,{roughness:.4,metalness:.5}));
    [[-.3,.1],[-.22,.1],[-.14,.1],[.32,-.62],[.4,-.62],[-.38,-.62],[.36,.05],[.36,.13],[-.36,.3],[-.28,.3]].forEach(([x,y],i)=>{const c=RB(.05,.025,.02,.004,i%3?new T.MeshStandardMaterial({color:0x6b5a46,roughness:.6}):ICM(),1);c.position.set(x,y,.012);pcb.add(c);[-1,1].forEach(sx=>{const e=new T.Mesh(new T.BoxGeometry(.012,.027,.021),M.gold());e.position.set(x+sx*.025,y,.012);pcb.add(e)})});
    bot.add(new T.Mesh(ext(.02),sm));bot.position.z=-.019;
    for(let i=0;i<8;i++){const c=RB(.08,.24,.01,.004,M.gold(),1);c.position.set(-W/2+.13+i*.12,H/2-.22,-.019);bot.add(c)}
    G.userData={name:"sd",size:1.5};
    partify(G,[{o:pcb},{o:bot,ex:V3(0,0,-.75)},{o:top,ex:V3(0,0,.75)}]);
    return G}

  const FW=f=>(...a)=>finish(f(...a));
  return {battery:FW(battery),lens:FW(lens),screen:FW(screen),sensor:FW(sensor),camera:FW(camera),sd:FW(sd),M,tex,sdPatch:surf,finish}
};
