// Offline film-render van de intro (three r128). Elk beeld wordt los gerenderd via FILM.frame(t) (bewegingsonscherpte + AA door subframes,
// scherptediepte, bloom, ACES-grade) en daarna met ffmpeg tot docs/intro.mp4 gezet. Geen blokjes: echte onderdelen, licht en camera.
(function(){
const T=THREE,W=innerWidth,H=innerHeight,PR=devicePixelRatio||1,RW=Math.round(W*PR),RH=Math.round(H*PR);
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(PR);R.setSize(W,H);document.body.appendChild(R.domElement);
R.physicallyCorrectLights=true;R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.setClearColor(0,1);R.localClippingEnabled=true;
const S=new T.Scene(),C=new T.PerspectiveCamera(30,W/H,.05,300);
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},
  eo=t=>1-Math.pow(1-cl(t),3),sm5=t=>{t=cl(t);return t*t*t*(t*(t*6-15)+10)},lerp=(a,b,x)=>a+(b-a)*x,V=(x,y,z)=>new T.Vector3(x,y,z);
// ---------- studio ----------
function envFrom(boxes){const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(60,60,60),new T.MeshBasicMaterial({color:0,side:T.BackSide})));
  const c=document.createElement("canvas");c.width=c.height=128;{const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,"#000");g.addColorStop(.25,"#fff");g.addColorStop(.75,"#fff");g.addColorStop(1,"#000");x.fillStyle=g;x.fillRect(0,0,128,128)}
  const tx=new T.CanvasTexture(c);
  boxes.forEach(([w,h,x,y,z,col,i])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(i),map:tx,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)});
  const pm=new T.PMREMGenerator(R),t=pm.fromScene(e,.01).texture;pm.dispose();return t}
S.environment=envFrom([[22,5,0,18,5,0xffffff,1.6],[1.6,22,-18,3,4,0xfff1e6,2.2],[1.4,22,18,2,-4,0xcfe0ff,3.4],[24,1,0,3,-18,0xffffff,2.4],[8,2,5,-14,10,0xffffff,.08],[14,4,-3,2,20,0xdfe8ff,.35]]);
T.RectAreaLightUniformsLib.init();
const key=new T.DirectionalLight(0xfff4ea,1.4);S.add(key);S.add(key.target);
const rim=new T.DirectionalLight(0xb9d0ff,5);S.add(rim);S.add(rim.target);
const rim2=new T.DirectionalLight(0xffdcc0,2.2);S.add(rim2);S.add(rim2.target);
const strip=new T.RectAreaLight(0xf2f6ff,0,1.2,14);S.add(strip);
const kick=new T.PointLight(0xffffff,0,30,2);S.add(kick);
const TOP=new T.RectAreaLight(0xfff6ee,0,9,4),RL=new T.RectAreaLight(0xcfe0ff,0,.8,9),RRl=new T.RectAreaLight(0xffe6d2,0,.8,9);S.add(TOP,RL,RRl);
function lights(c,o){const L=(l,x,y,z,i)=>{l.position.set(c.x+x,c.y+y,c.z+z);l.target.position.copy(c);l.intensity=i};ENVK=o.env;
  L(key,-5,9,7,o.key*.6);L(rim,7,4,-8,o.rim*1.6);L(rim2,-8,2.5,-6,o.rim2*1.8);
  const B=(l,x,y,z,i)=>{l.position.set(c.x+x,c.y+y,c.z+z);l.lookAt(c);l.intensity=i};B(TOP,-1,7,3.5,(o.top??4)*o.key);B(RL,-5.5,1.5,-4.5,(o.rl??40));B(RRl,5.5,.5,-4,(o.rr??30))}
let ENVK=1,MATS=null;function envApply(){if(!MATS){MATS=[];S.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m.envMapIntensity!=null&&!MATS.includes(m)){m.userData.e0=m.envMapIntensity;MATS.push(m)}})})}MATS.forEach(m=>m.envMapIntensity=m.userData.e0*ENVK)}
// achtergrond: heel zachte lichtvlek achter het onderwerp
const bgc=document.createElement("canvas");bgc.width=bgc.height=256;{const x=bgc.getContext("2d"),id=x.createImageData(256,256),d=id.data;for(let j=0;j<256;j++)for(let i=0;i<256;i++){const dx=(i-127.5)/128,dy=(j-127.5)/128,r2=dx*dx+dy*dy,v=Math.exp(-r2*4)*(1-Math.min(1,r2))*255,o=(j*256+i)*4;d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.round(v)}x.putImageData(id,0,0)}
const bgl=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(bgc),color:0,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));S.add(bgl);
function bg(c,i,col=[.55,.62,.8],sc=30){bgl.visible=i>0;nn.subVectors(c,C.position).normalize();bgl.position.copy(c).addScaledVector(nn,18);bgl.quaternion.copy(C.quaternion);bgl.scale.setScalar(sc);bgl.material.color.setRGB(col[0]*i,col[1]*i,col[2]*i)}
const nn=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),e1=new T.Euler();
// stofdeeltjes in het licht (worden zachte bokeh)
const DU=[];{const g=new T.BufferGeometry(),n=900,p=new Float32Array(n*3);let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};for(let i=0;i<n;i++){p[i*3]=(r()-.5)*16;p[i*3+1]=(r()-.5)*10;p[i*3+2]=(r()-.5)*16}g.setAttribute("position",new T.BufferAttribute(p,3));
  const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,240,225,1)");gr.addColorStop(.4,"rgba(255,240,225,.25)");gr.addColorStop(1,"rgba(255,240,225,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);
  const m=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.035,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,color:0xffffff}));S.add(m);DU.push(m)}
function dust(c,a,t){const m=DU[0];m.visible=a>0;m.position.copy(c);m.position.y+=Math.sin(t*.07)*.4;m.rotation.y=t*.02;m.material.opacity=.45*a}
// glanzende zwarte vloer (held-shot)
const refl=new T.Reflector(new T.PlaneGeometry(80,80),{textureWidth:RW/2,textureHeight:RH/2,color:0x8a8a8a});refl.rotation.x=-Math.PI/2;S.add(refl);
const fac=document.createElement("canvas");fac.width=fac.height=256;{const x=fac.getContext("2d"),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,"rgb(205,205,205)");g.addColorStop(.25,"rgb(225,225,225)");g.addColorStop(.6,"#fff");g.addColorStop(1,"#fff");x.fillStyle=g;x.fillRect(0,0,256,256)}
const floorTop=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshBasicMaterial({color:0x000000,transparent:true,alphaMap:new T.CanvasTexture(fac),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));floorTop.rotation.x=-Math.PI/2;floorTop.position.y=.01;S.add(floorTop);
// ---------- onderdelen ----------
const P=A6P2(T,R);
function solo(o){const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),k=3.2/Math.max(s.x,s.y,s.z);const g=new T.Group(),inn=new T.Group();inn.add(o);o.position.sub(c);inn.scale.setScalar(k);g.add(inn);g.visible=false;S.add(g);g.userData.m=o;return g}
const SO={lens:solo(P.lens()),sensor:solo(P.sensor()),battery:solo(P.battery()),screen:solo(P.screen(5.7,3.3,.06)),front:solo(P.screen(2.5,2.6,.06,true)),sd:solo(P.sd())};
// camera (finale): behuizing + losse onderdelen op hun plek
const body=P.camera({bare:true}),ANC=body.userData.anchors,fz=3.31/2;
const darken=o=>o.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{if(x.color&&!x.transparent&&!x.map){const l=x.color.getHSL({}).l;if(l>.06&&l<.6&&x.color.r<.7)x.color.multiplyScalar(.55)}})});
darken(body);body.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{if(x.color&&!x.transparent){const h=x.color.getHSL({});if(x.map&&h.s<.3)x.color.multiplyScalar(.3);else if(!x.map&&h.s<.25&&h.l>.03&&h.l<.5)x.color.multiplyScalar(.17);if(x.clearcoat!==undefined){x.clearcoat=Math.max(x.clearcoat,.35);x.clearcoatRoughness=.28}}})});
const clip=new T.Plane(V(0,0,-1),0);body.traverse(m=>{if(m.isMesh){const arr=[].concat(m.material).map(x=>{const y=x.clone();y.clippingPlanes=[clip];return y});m.material=Array.isArray(m.material)?arr:arr[0]}});
const rig=new T.Group();rig.add(body);S.add(rig);
// behuizing bouwt op uit 'pixels': kolommen groeien ongelijk van onder naar boven (skyline), met oplichtende blokjes aan de bovenrand
const bbB=new T.Box3().setFromObject(body),PX={uInv:{value:new T.Matrix4()},uLev:{value:99},uCell:{value:.26},uJag:{value:2.2},uGC:{value:new T.Color(.42,.62,1).multiplyScalar(3.2)},uY0:{value:bbB.min.y},uY1:{value:bbB.max.y}};
body.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{x.onBeforeCompile=sh=>{Object.assign(sh.uniforms,PX);
  sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 vBW;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\nvBW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',`varying vec3 vBW;uniform mat4 uInv;uniform float uLev,uCell,uJag,uY0,uY1;uniform vec3 uGC;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float h31(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main() {
  vec3 pp=(uInv*vec4(vBW,1.)).xyz;vec2 ce=floor(pp.xz/uCell);
  float jag=(h21(ce)*.65+.35*h21(floor(ce/3.)+7.))*uJag;float th=uY0+uLev*(uY1-uY0+uJag+.2)-jag;
  if(pp.y>th)discard;float by=floor(pp.y/uCell);float d=th-pp.y;
  vec3 fq=fract(pp/uCell);float gr=step(.08,fq.x)*step(fq.x,.92)*step(.08,fq.y)*step(fq.y,.92)*step(.08,fq.z)*step(fq.z,.92);float gB=(1.-step(uCell*2.,d))*step(.62,h31(vec3(ce,by+floor(uLev*30.))))*(.45+.55*gr)*(1.-d/(uCell*2.))+.6*(1.-smoothstep(0.,uCell*.3,d));gB*=step(uLev,.999);`).replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight+=uGC*gB;\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );')}})});
const FP=[{k:"lens",o:P.lens(),p:ANC.lens.p,r:ANC.lens.r,s:ANC.lens.s,z:4.2},{k:"front",o:P.screen(2.5,2.6,.06,true),p:V(-2.05,.55,fz),r:new T.Euler(0,0,0),s:1,z:3.0},
  {k:"sensor",o:P.sensor(),p:ANC.sensor.p,r:ANC.sensor.r,s:ANC.sensor.s,z:1.6},{k:"battery",o:P.battery(),p:ANC.battery.p,r:ANC.battery.r,s:ANC.battery.s,z:-.6},
  {k:"sd",o:P.sd(),p:ANC.sd.p,r:ANC.sd.r,s:ANC.sd.s,z:-2.2},{k:"screen",o:P.screen(5.7,3.3,.06),p:V(0,.15,-fz),r:new T.Euler(0,Math.PI,0),s:1,z:-3.8}];
const optic=new T.Mesh(new T.CircleGeometry(1.32,96),new T.MeshPhysicalMaterial({color:0x020406,metalness:.2,roughness:.04,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2,sheen:0}));optic.position.z=.015;FP[0].o.add(optic);
const dome=new T.Mesh(new T.SphereGeometry(1.3,96,32,0,Math.PI*2,0,.5),new T.MeshPhysicalMaterial({color:0x0a1a16,metalness:.4,roughness:.03,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.5,transparent:true,opacity:.28,depthWrite:false}));dome.rotation.x=Math.PI/2;dome.scale.z=.35;dome.position.z=.02;
// dunne randjes: niet spiegelglad, anders 'kralen' de glimlichtjes bij het draaien (lens blijft zoals hij is)
{const soft=o=>o.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{if(x.roughness===undefined||x.transparent||x.userData.soft)return;x.userData.soft=1;x.roughness=Math.max(x.roughness,x.metalness>.5?.34:.3);if(x.clearcoat!==undefined&&x.clearcoat>0){x.clearcoatRoughness=Math.max(x.clearcoatRoughness||0,.22)}})});
  ["sensor","battery","screen","front","sd"].forEach(k=>soft(SO[k]));
  // schermkaders: mat donker, dan geen kralende lichtrandjes langs de zijkant
  const matte=g=>{const P0=g.children[0];if(P0)P0.traverse(m=>{if(m.isMesh)m.material=new T.MeshPhysicalMaterial({color:0x0c0c0e,metalness:.1,roughness:.75,clearcoat:0,envMapIntensity:.4})})};
  [SO.screen.userData.m,SO.front.userData.m,FP[1].o,FP[5].o].forEach(matte);FP.forEach(f=>{if(f.k!=="lens")soft(f.o)});soft(body)}
FP.forEach(f=>{rig.add(f.o);f.o.userData.inside=f.k==="sensor"||f.k==="battery"||f.k==="sd"||f.k==="screen"});
// schermen: DJI-logo bij opstarten, dan live beeld
let LOGO=null;{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);x.globalCompositeOperation="source-in";x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);LOGO=c};im.src="logo_mask.png"}
function mkScr(parent,w,h,front){const Wc=front?1024:2048,c=document.createElement("canvas");c.width=Wc;c.height=Math.round(Wc*h/w);const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,opacity:0,depthWrite:false,color:new T.Color(1.4,1.4,1.4)}));m.position.z=.08;parent.add(m);return {c,x:c.getContext("2d"),tx,m,front,key:""}}
function scrDraw(s,mode,p,sec){const key=mode+(mode==="boot"?Math.round(p*60):sec)+(LOGO?1:0);if(key===s.key)return;s.key=key;const x=s.x,W=s.c.width,H=s.c.height,rr=W*(s.front?.07:.035);
  x.clearRect(0,0,W,H);x.save();x.beginPath();x.moveTo(rr,0);x.arcTo(W,0,W,H,rr);x.arcTo(W,H,0,H,rr);x.arcTo(0,H,0,0,rr);x.arcTo(0,0,W,0,rr);x.clip();
  if(mode==="boot"){x.fillStyle="#000";x.fillRect(0,0,W,H);const lw=W*.3;
    if(LOGO){const lh=lw*LOGO.height/LOGO.width;x.save();x.shadowColor="rgba(140,180,255,.9)";x.shadowBlur=W*.025*(.4+p);x.globalAlpha=ss(0,.25,p);x.drawImage(LOGO,(W-lw)/2,H*.44-lh/2,lw,lh);x.restore()}
    const bo=1-ss(.85,1,p);if(bo>0){x.globalAlpha=bo;x.fillStyle="#222";x.fillRect(W*.4,H*.7,W*.2,H*.012);x.fillStyle="#cfe0ff";x.fillRect(W*.4,H*.7,W*.2*p,H*.012);x.globalAlpha=1}}
  else{let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0b1830");g.addColorStop(.5,"#3b4b6c");g.addColorStop(.7,"#dc8c4c");g.addColorStop(1,"#2a1c14");x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle="rgba(255,214,160,.95)";x.beginPath();x.arc(W*.68,H*.64,H*.07,0,7);x.fill();
    const mt=(y0,amp,col,sd)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);let q=sd;for(let i=0;i<=44;i++){q=(q*16807)%2147483647;x.lineTo(i/44*W,H*y0-Math.abs(Math.sin(i*.55+sd))*H*amp-q/2147483647*H*amp*.45)}x.lineTo(W,H);x.fill()};
    mt(.7,.2,"#2b3550",3);mt(.8,.15,"#1a2034",7);mt(.9,.1,"#0e1220",11);
    x.fillStyle="#141519";x.beginPath();x.moveTo(W*.3,H);x.lineTo(W*.49,H*.79);x.lineTo(W*.51,H*.79);x.lineTo(W*.7,H);x.fill();
    x.strokeStyle="rgba(255,220,120,.75)";x.lineWidth=W*.005;x.setLineDash([W*.025,W*.025]);x.lineDashOffset=-sec*W*.05;x.beginPath();x.moveTo(W*.5,H);x.lineTo(W*.5,H*.8);x.stroke();x.setLineDash([]);
    x.fillStyle="#07070a";x.beginPath();x.moveTo(0,H);x.lineTo(0,H*.88);x.quadraticCurveTo(W*.5,H*.78,W,H*.88);x.lineTo(W,H);x.fill();
    const f=H*(s.front?.075:.062);x.fillStyle="rgba(0,0,0,.4)";x.fillRect(0,0,W,f*1.9);
    x.fillStyle="#ff3b30";x.beginPath();x.arc(f*1.1,f*.95,f*.4,0,7);x.fill();x.fillStyle="#fff";x.font=`600 ${f}px Inter,Arial`;x.fillText((s.front?"":"REC  ")+"00:00:"+String(sec%60).padStart(2,"0"),f*1.9,f*1.3);
    if(!s.front){x.textAlign="right";x.fillText("4K · 120",W-f*3.6,f*1.3);x.textAlign="left";x.fillStyle="rgba(0,0,0,.4)";x.fillRect(0,H-f*1.7,W,f*1.7);x.fillStyle="#e8e8ea";x.font=`500 ${f*.78}px Inter,Arial`;x.fillText("155°   ·   f/2.0   ·   ISO 100   ·   1/240",f*.9,H-f*.56)}
    x.strokeStyle="#fff";x.lineWidth=f*.1;x.strokeRect(W-f*3,f*.55,f*2,f*.8);x.fillStyle="#7dfc9b";x.fillRect(W-f*2.85,f*.7,f*1.55,f*.5);x.fillStyle="#fff";x.fillRect(W-f*.95,f*.78,f*.15,f*.34)}
  x.restore();s.tx.needsUpdate=true}
const SC={big:mkScr(SO.screen.userData.m,5.45,3.05,false),fr:mkScr(SO.front.userData.m,2.2,2.3,true),fbig:mkScr(FP[5].o,5.45,3.05,false),ffr:mkScr(FP[1].o,2.2,2.3,true)};
function scr(s,u,on,boot,live){s.m.material.opacity=on;if(on<=0)return;if(u<live)scrDraw(s,"boot",cl((u-boot)/(live-boot-.2)),0);else scrDraw(s,"boot",1,0)}
// lichtstreep (scan + snap-sporen)
const lc=document.createElement("canvas");lc.width=256;lc.height=64;{const x=lc.getContext("2d");let g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.2,"#fff");g.addColorStop(.8,"#fff");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,256,64);
  x.globalCompositeOperation="destination-in";g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(.5,"#000");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,256,64)}
const lT=new T.CanvasTexture(lc),mkL=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:lT,color:0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.visible=false;S.add(m);return m};
const scanM=mkL(),TR=FP.map(mkL);
// gloed/flits-sprite
const gc=document.createElement("canvas");gc.width=gc.height=256;{const x=gc.getContext("2d"),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.08,"rgba(255,245,235,.7)");g.addColorStop(.3,"rgba(200,215,255,.12)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,256,256);
  x.globalCompositeOperation="lighter";const g2=x.createLinearGradient(0,0,256,0);g2.addColorStop(0,"rgba(160,190,255,0)");g2.addColorStop(.5,"rgba(220,230,255,.9)");g2.addColorStop(1,"rgba(160,190,255,0)");x.fillStyle=g2;x.fillRect(0,126,256,4)}
const glT=new T.CanvasTexture(gc),mkG=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glT,color:0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));m.visible=false;m.renderOrder=9;S.add(m);return m};
const GL=[mkG(),mkG()];
function glow(m,p,s,a,sx=3){m.visible=a>.002;if(!m.visible)return;m.position.copy(p);m.quaternion.copy(C.quaternion);m.scale.set(s*sx,s,1);m.material.color.setRGB(a,a,a)}
// ---------- shots ----------
// [start, eind] in seconden; tekst (HTML) loopt in de speler mee
const SH=[["lens",3.0,8.4],["sensor",8.4,13.4],["battery",13.4,18.4],["screens",18.4,23.4],["sd",23.4,28.4],["fin",28.4,40.0]],END=40.0;
const O=V(0,0,0),CP=V(0,0,0),CL=V(0,0,0);let FOC=10,APT=0,FADE=1,EXPO=1,OFX=0;
function orb(c,az,el,d,P){P.set(c.x+Math.sin(az)*Math.cos(el)*d,c.y+Math.sin(el)*d,c.z+Math.cos(az)*Math.cos(el)*d)}
function hideAll(){Object.values(SO).forEach(g=>g.visible=false);rig.visible=false;refl.visible=floorTop.visible=false;strip.intensity=0;kick.intensity=0;scanM.visible=false;TR.forEach(m=>m.visible=false);GL.forEach(m=>m.visible=false);Object.values(SC).forEach(s=>s.m.material.opacity=0);bgl.visible=false;DU[0].visible=false}
function sweep(c,u,a,b,from,to,w,inten,len=14){const x=(u-a)/(b-a);strip.intensity=x>0&&x<1?inten*Math.sin(Math.PI*x):0;strip.width=w;strip.height=len;strip.position.set(c.x+lerp(from[0],to[0],eio(x)),c.y+lerp(from[1],to[1],eio(x)),c.z+lerp(from[2],to[2],eio(x)));strip.lookAt(c)}
function state(t){hideAll();let k=-1;for(let i=0;i<SH.length;i++)if(t>=SH[i][1])k=i;
  FADE=1;EXPO=1;APT=0;OFX=0;
  if(k<0){C.position.set(0,0,10);C.lookAt(O);FADE=0;return}
  const[name,a,b]=SH[k],u=t-a,D=b-a;FADE=ss(0,.55,u)*(1-ss(D-.35,D,u));if(k<5)OFX=(k%2?-1:1)*(k===0?.2:.09)*ss(.9,2.4,u)*(window.__portrait?0:1);
  if(name==="lens"){const g=SO.lens;g.visible=true;g.rotation.set(.05,-.35+u*.05,0);SO.lens.userData.m.userData.aperture(.35+.6*eio((u-2.9)/.9));
    lights(O,{key:.5+1.0*ss(.3,2.5,u),rim:5,rim2:2.2,env:.25+.75*ss(.2,2.8,u)});sweep(O,u,.4,3.4,[-8,2.5,5],[8,2.5,5],1.2,8.1);
    const m=eio(u/2.2),pb=eio((u-1.3)/2.4);v1.set(lerp(1.35,0,pb),lerp(.9,0,pb),lerp(.5,.3,pb));CL.copy(v1);
    orb(v1,lerp(-1.25,-.55,m)+.35*pb,lerp(.3,.12,m),lerp(3.4,3.9,m)+5.2*pb-1.0*ss(4.3,D,u),CP);FOC=CP.distanceTo(V(lerp(1.35,0,pb),lerp(.9,0,pb),lerp(.9,1.2,pb)));APT=lerp(48,20,pb);
    kick.intensity=40*Math.pow(Math.sin(Math.PI*cl((u-3.3)/1.2)),2);kick.position.set(1.4,1.2,4);
    glow(GL[0],V(-.35,.35,1.5),1.4,.9*Math.pow(Math.sin(Math.PI*cl((u-4.5)/.8)),3),4);bg(O,.06);dust(O,.6,t)}
  else if(name==="sensor"){const g=SO.sensor;g.visible=true;g.rotation.set(-.1,0,0);
    lights(O,{key:1.0,rim:4,rim2:1.6,env:.35+.65*ss(1.5,3.5,u)});sweep(O,u,.2,3.6,[-6,6,3],[6,-3,4],1.6,9.4);
    const x=u/D;orb(O,lerp(-.55,.35,sm5(x)),lerp(.75,.32,eio(x)),lerp(5.2,11.5,eio((u-.6)/(D-.6))),CP);CL.set(lerp(-.7,0,eio(x)),lerp(.5,0,eio(x)),0);FOC=CP.distanceTo(CL);APT=lerp(40,12,ss(1,4,u));bg(O,.05);dust(O,.4,t)}
  else if(name==="battery"){const g=SO.battery;g.visible=true;g.rotation.set(-.05,-.5+u*.07,Math.PI/2);
    lights(O,{key:1.5,rim:7,rim2:3,env:.75});sweep(O,u,.3,3.8,[-4,9,5],[-4,-7,5],1.2,7.5,10);strip.rotation.z+=Math.PI/2;
    const x=u/D;orb(O,lerp(.75,.15,sm5(x)),lerp(-.2,.04,x),lerp(11,8.9,eo(x)),CP);CL.set(0,lerp(-.2,0,x),0);FOC=CP.distanceTo(V(0,0,.6));APT=18;bg(O,.07,[.8,.65,.5]);dust(O,.5,t)}
  else if(name==="screens"){const g=SO.screen,f=SO.front;g.visible=f.visible=true;g.rotation.set(.04,-.42,0);g.position.set(.7,.25,-.6);f.rotation.set(.02,-.25,0);f.position.set(-1.9,-.45,1.2);f.scale.setScalar(.48);
    lights(O,{key:.7,rim:5,rim2:2,env:.5});sweep(O,u,2.4,4.6,[-9,3,6],[9,3,6],1.4,5.6);
    scr(SC.big,u,ss(.5,.9,u),.6,2.4);scr(SC.fr,u,ss(1.3,1.6,u),1.3,2.6);
    const x=u/D;orb(O,lerp(-.55,.05,sm5(x)),lerp(.02,.1,x),lerp(10.5,8.6,eio(x)),CP);CL.set(lerp(.4,-.2,x),0,0);FOC=CP.distanceTo(V(-.6,0,.6));APT=14;bg(O,.06);dust(O,.4,t)}
  else if(name==="sd"){const g=SO.sd;g.visible=true;const f=eo(u/2.6);g.position.set(0,lerp(3.6,0,f)+Math.sin(u*1.3)*.05,0);g.rotation.set(lerp(1.2,.12,f),lerp(-2.6,-.35,f)+u*.04,lerp(.9,-.08,f));
    lights(O,{key:1.2,rim:5.5,rim2:2.4,env:.55});sweep(O,u,2.0,4.4,[-7,4,5],[7,-1,5],1.2,6.9);
    orb(O,lerp(.3,-.1,u/D),.08,lerp(12,10,eio(u/D)),CP);CL.set(0,lerp(.9,0,f),0);FOC=CP.distanceTo(g.position);APT=22;bg(O,.06,[.8,.5,.5]);dust(O,.6,t)}
  else if(name==="fin")fin(u,t);
  C.position.copy(CP);C.lookAt(CL);envApply()}
// finale: onderdelen zweven in één lijn langs de lens-as (traag, bullet-time), schuiven met een klik in elkaar, een lichtscan vormt de behuizing, held-shot op een spiegelvloer
const SN=[5,4,3,2,1,0];   // volgorde van inschuiven: achterscherm eerst, lens als laatste
function fin(u,t){rig.visible=true;rig.position.set(0,2.36,0);
  const spin=window.__spin!=null?window.__spin:u<7.2?-.55+u*.035:-.55+7.2*.035+(u-7.2)*.03;rig.rotation.set(0,spin,0);rig.updateMatrixWorld(true);
  const ctr=V(0,2.36,0);
  // inschuiven
  let lastSnap=0;
  FP.forEach((f,i)=>{const j=SN.indexOf(i),ts=3.6+j*.42,x=(u-ts)/.5,e=x<=0?0:x>=1?1:1-Math.pow(1-x,4),spread=(1-e)*1.0,o=f.o;
    o.position.copy(f.p);o.position.z+=f.z*spread;o.position.y+=Math.sin(u*.9+i*1.3)*.08*(1-e);
    q1.setFromEuler(f.r);e1.set(.14*(1-e)*Math.sin(i*2.1+u*.3),.2*(1-e)*Math.cos(i*1.7+u*.25),0);o.quaternion.copy(q1).multiply(new T.Quaternion().setFromEuler(e1));o.scale.setScalar(f.s);
    o.visible=!(o.userData.inside&&u>7.3&&!(window.__spin!=null&&f.k==="screen"));
    // spoor: dunne lichtstreep tijdens het inschuiven
    const m=TR[i];if(x>0&&x<1.6){const a=x<1?Math.sin(Math.PI*x)*.9:0;v1.copy(f.p);v1.z+=f.z*1.0;v1.applyMatrix4(rig.matrixWorld);v2.copy(o.position).applyMatrix4(rig.matrixWorld);
      m.visible=a>0;if(m.visible){nn.subVectors(v2,v1);const L=nn.length();m.position.addVectors(v1,v2).multiplyScalar(.5);m.scale.set(L+.4,.05,1);nn.normalize();
        v1.subVectors(C.position,m.position);const zz=v1.addScaledVector(nn,-v1.dot(nn)).normalize(),yy=new T.Vector3().crossVectors(zz,nn);m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(nn,yy,zz));m.material.color.setRGB(.5*a,.65*a,1*a)}}
    if(x>=1)lastSnap=Math.max(lastSnap,ts+.5)});
  scr(SC.ffr,u,1,-9,0);scr(SC.fbig,u,1,-9,0);FP[0].o.userData.aperture(.35+.6*ss(8.2,8.7,u)*(1-ss(9.6,10.2,u)));
  // behuizing: lichtscan van achter naar voor
  const sx=-1,bz=0;clip.set(V(0,1,0),1e4);const lev=window.__spin!=null?1:cl((u-4.7)/2.7);PX.uLev.value=lev<1?Math.pow(lev,1.15):1.5;PX.uInv.value.copy(rig.matrixWorld).invert();v1.copy(ctr);
  body.visible=u>4.7||window.__spin!=null;if(sx>0&&sx<1.15){scanM.visible=true;scanM.position.copy(v1);scanM.quaternion.setFromRotationMatrix(rig.matrixWorld);scanM.scale.set(9.5,6.2,1);
    // vlak loodrecht op de as: textuur loopt in x -> draai zodat het vlak de doorsnede is
    const a=Math.sin(Math.PI*cl(sx/1.15));scanM.material.color.setRGB(.06*a,.09*a,.16*a)}
  glow(GL[0],v1,7,.5*Math.sin(Math.PI*cl(sx/1.1))*(sx>0?1:0),2.5);
  // held: glanzende vloer, rim-licht, lensglinster
  refl.visible=floorTop.visible=true;
  lights(ctr,{key:.6+.8*ss(6.5,8,u),rim:6+4*ss(7,9,u),rim2:2.4,env:.35+.5*ss(6.2,8.5,u)});sweep(ctr,u,7.4,10.6,[-10,4,6],[10,4,6],1.4,9.4);
  v2.set(ANC.lens.p.x,ANC.lens.p.y,ANC.lens.p.z+.5).applyMatrix4(rig.matrixWorld);glow(GL[1],v2,1.6,1.1*Math.pow(Math.sin(Math.PI*cl((u-8.9)/.9)),3),5);
  // camera: lange zijwaartse travelling langs de rij (bullet-time), dan terug naar een lage heldenhoek
  const a1=lerp(-1.55,-.6,sm5(u/6.4)),d1=lerp(19,17,sm5(u/6.4)),y1=lerp(.35,.1,u/6.4);
  const w=sm5((u-5.6)/2.2),az=lerp(a1,.42+u*.01,w),el=lerp(y1,.06,w),d=lerp(d1,17.5-(u-7.8)*.2,w);
  orb(ctr,az,el,d+2.6*ss(7.5,10,u),CP);CL.copy(ctr);CL.y-=.55*w*ss(6.5,9,u);FOC=CP.distanceTo(ctr);APT=lerp(14,9,w);bg(ctr,.07);dust(ctr,.35,t);
  EXPO=1;FADE=Math.min(FADE,1-ss(11.1,11.6,u))
  // site-turntable: vaste studio-opstelling, geen sweep/glinster
  if(window.__spin!=null){const k=window.__cam||[.5,.08,13,.35];strip.intensity=0;GL.forEach(m=>m.visible=false);orb(ctr,k[0],k[1],k[2],CP);CL.copy(ctr);CL.y-=k[3];FOC=CP.distanceTo(ctr);APT=window.__apt??6;FADE=1}}
// ---------- post ----------
const rtS=new T.WebGLRenderTarget(RW,RH,{type:T.HalfFloatType,format:T.RGBAFormat});rtS.depthTexture=new T.DepthTexture(RW,RH);rtS.depthTexture.type=T.UnsignedIntType;
const rtA=new T.WebGLRenderTarget(RW,RH,{type:T.FloatType,format:T.RGBAFormat}),rtB=new T.WebGLRenderTarget(RW,RH,{type:T.HalfFloatType,format:T.RGBAFormat});
const FQ=T.FullScreenQuad||T.Pass.FullScreenQuad,VS="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const accQ=new FQ(new T.ShaderMaterial({uniforms:{t:{value:rtS.texture},w:{value:1}},vertexShader:VS,fragmentShader:"uniform sampler2D t;uniform float w;varying vec2 v;void main(){vec4 c=texture2D(t,v);if(!(c.r>=0.)||!(c.g>=0.)||!(c.b>=0.))c=vec4(0.);vec3 x=min(c.rgb,vec3(30.));x/=1.+max(x.r,max(x.g,x.b));gl_FragColor=vec4(x*w,1.);}",blending:T.AdditiveBlending,depthTest:false,depthWrite:false,transparent:true}));
const dofQ=new FQ(new T.ShaderMaterial({uniforms:{tC:{value:rtA.texture},tD:{value:rtS.depthTexture},px:{value:new T.Vector2(1/RW,1/RH)},nr:{value:.05},fr:{value:300},foc:{value:10},ap:{value:0},mx:{value:22*RH/1080}},vertexShader:VS,
  fragmentShader:`uniform sampler2D tC,tD;uniform vec2 px;uniform float nr,fr,foc,ap,mx;varying vec2 v;
  vec3 iv(vec3 a){return a/max(.03,1.-max(a.r,max(a.g,a.b)));}
  float lz(vec2 q){float d=texture2D(tD,q).r;float z=d*2.-1.;return 2.*nr*fr/(fr+nr-z*(fr-nr));}
  float coc(float z){return min(mx,ap*abs(z-foc)/max(z,.01));}
  void main(){vec3 c0=iv(texture2D(tC,v).rgb);float cz=lz(v),cs=coc(cz);if(ap<.01){gl_FragColor=vec4(c0,1.);return;}
    vec3 col=c0;float tot=1.,r=.7;
    for(int i=0;i<220;i++){if(r>=mx)break;float an=float(i)*2.39996;vec2 q=v+vec2(cos(an),sin(an))*px*r;vec3 sc=iv(texture2D(tC,q).rgb);float sz=lz(q),scs=coc(sz);if(sz>cz)scs=clamp(scs,0.,cs*2.);
      float m=smoothstep(r-.7,r+.7,scs);col+=mix(col/tot,sc,m);tot+=1.;r+=1.05/r*1.8;}
    gl_FragColor=vec4(col/tot,1.);}`}));
const bloom=new T.UnrealBloomPass(new T.Vector2(RW,RH),window.__bl??.3,.5,2.6);
const gradeQ=new FQ(new T.ShaderMaterial({uniforms:{t:{value:rtB.texture},fade:{value:1},ex:{value:1},ti:{value:0},asp:{value:W/H},bar:{value:0}},vertexShader:VS,
  fragmentShader:`uniform sampler2D t;uniform float fade,ex,ti,asp,bar;varying vec2 v;
  vec3 aces(vec3 x){x*=.85;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+ti*7.1)*43758.5453);}
  void main(){vec2 d=v-.5;float r2=dot(d*vec2(asp,1.),d*vec2(asp,1.));
    vec3 c;c.r=texture2D(t,v-d*.0016).r;c.g=texture2D(t,v).g;c.b=texture2D(t,v+d*.0016).b;
    c*=ex;c=aces(c);c=pow(c,vec3(1./2.2));
    c=mix(c,c*vec3(1.02,1.,.97),.5);c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,.92);
    c*=1.-.55*smoothstep(.15,1.,r2);c+=(h(v*1000.)-.5)*.018;c*=fade;
    if(v.y<bar||v.y>1.-bar)c=vec3(0.);gl_FragColor=vec4(c,1.);}`}));
const BAR=Math.max(0,(1-(W/H)/2.39)/2);
function frame(t,N=8,fps=24){const sh=.5/fps;R.setRenderTarget(rtA);R.setClearColor(0,0);R.clear();
  const order=[];for(let s=0;s<N;s++)if(s!==N>>1)order.push(s);order.push(N>>1);
  for(const s of order){const ts=t+((s+.5)/N-.5)*sh;state(ts);const jx=((s*0.618)%1-.5),jy=((s*0.382+.31)%1-.5);C.setViewOffset(RW,RH,jx-OFX*RW,jy,RW,RH);C.updateProjectionMatrix();
    R.setRenderTarget(rtS);R.setClearColor(0,1);R.clear();R.render(S,C);accQ.material.uniforms.w.value=1/N;R.setRenderTarget(rtA);accQ.render(R)}
  C.clearViewOffset();const u=dofQ.material.uniforms;u.foc.value=FOC;u.ap.value=window.__nodof?0:APT*RH/1080;u.nr.value=C.near;u.fr.value=C.far;R.setRenderTarget(rtB);dofQ.render(R);
  bloom.render(R,null,rtB,0,false);const g=gradeQ.material.uniforms;g.fade.value=FADE;g.ex.value=EXPO*1.05;g.ti.value=t;g.bar.value=window.__nobar?0:BAR;R.setRenderTarget(null);gradeQ.render(R)}
window.FILM={frame,END,state,R,S,C,SO,FP};
window.FILM_READY=true;
})();
