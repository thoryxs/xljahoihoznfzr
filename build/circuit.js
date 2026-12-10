// Circuit-intro: first-person vlucht door een verlicht moederbord (gedeeld door de testpagina en de site).
// A6CIRCUIT(THREE, renderer, {w,h,low,logo}) -> {frame(t), setSize(w,h), END, CAP0, OUT0}
window.A6CIRCUIT=function(T,R,o){o=o||{};const LOW=!!o.low,W0=o.w||innerWidth,H0=o.h||innerHeight;
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.localClippingEnabled=true;R.physicallyCorrectLights=false;
const S=new T.Scene();S.background=new T.Color(0x020203);S.fog=new T.FogExp2(0x020203,.035);
const C=new T.PerspectiveCamera(52,W0/H0,.02,200);
{const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture}
S.add(new T.HemisphereLight(0x8090a0,0x000000,.12));
const hemi=S.children[S.children.length-1];const key=new T.DirectionalLight(0xffffff,.55);key.position.set(-3,8,6);S.add(key);const rimL=new T.DirectionalLight(0xc8d8ff,.6);rimL.position.set(4,3,-8);S.add(rimL);
const V=2;
// kleurvarianten: 1 zwart/zilver · 2 ijsblauw · 3 DJI-rood · 4 goud op zwart
const PAL={1:{bd:"#060607",bc:0x2a2c2f,tr:0x8d9199,em:0xdfe8ff,ring:0xbfc3ca,gl:0xd8e6ff},2:{bd:"#03060a",bc:0x1c2633,tr:0x1d3a55,em:0x2f8cff,ring:0x2a4660,gl:0x3a9cff,nt:"#163450",ne:"#3f9bff"},
  3:{bd:"#070707",bc:0x2c2c2c,tr:0x5f3e26,em:0xff2b2b,ring:0x6a442a,gl:0xff3434},4:{bd:"#030303",bc:0x222222,tr:0xb08a3c,em:0xfff0d6,ring:0xc89a42,gl:0xffe4ae}}[V];
let sd=3;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
// ---- pad: rechte stukken met 45°-bochten (PCB-stijl) ----
// start boven de centrale chip met het logo (oorsprong), dan rechtdoor, snelle 45°-slalom links-rechts, rechte stukken met een station (slow-mo)
const WPa=[[0,0],[0,-8]];{let x=0,z=-8;const zig=n=>{for(let i=0;i<n;i++){const nx=(i%2?1:-1)*1.15;z-=Math.abs(nx-x);x=nx;WPa.push([x,z]);z-=1.3;WPa.push([x,z])}z-=Math.abs(x);x=0;WPa.push([0,z])},st=L=>{z-=L;WPa.push([x,z])};
  for(let k=0;k<5;k++){zig(3);st(8.6)}zig(2);st(11)}
const WP=WPa.map(p=>new T.Vector2(p[0],p[1]));
const LP=[0];for(let i=1;i<WP.length;i++)LP.push(LP[i-1]+WP[i].distanceTo(WP[i-1]));const TOT=LP[LP.length-1];
function at(s){s=Math.max(0,Math.min(TOT,s));let i=1;while(i<LP.length-1&&LP[i]<s)i++;const f=(s-LP[i-1])/(LP[i]-LP[i-1]);return WP[i-1].clone().lerp(WP[i],f)}
// stations: midden van de lange rechte stukken; links (-1) / rechts (+1)
const ST=[];{let k=0;const sides=[-1,1,-1,1,-1],kinds=["lens","sensor","battery","screen","sd"];for(let i=1;i<WP.length;i++){if(WP[i].distanceTo(WP[i-1])>8.2&&k<5){const sc=LP[i-1]+4.4,q=at(sc+1.2);ST.push({sc,side:sides[k],kind:kinds[k],pos:new T.Vector3(q.x+sides[k]*3.3,1.15,q.y)});k++}}}
const PF=new T.Vector3(WP[WP.length-1].x,0,WP[WP.length-1].y-9.2);
// ---- bord ----
const bt=document.createElement("canvas");bt.width=bt.height=2048;{const g=bt.getContext("2d"),W=2048;g.fillStyle=PAL.bd;g.fillRect(0,0,W,W);
  const d=g.getImageData(0,0,W,W);for(let i=0;i<d.data.length;i+=4){const n=(rnd()-.5)*9;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}g.putImageData(d,0,0);
  // glasvezelweefsel onder het soldeermasker
  g.globalAlpha=.05;g.strokeStyle="#fff";g.lineWidth=3;for(let i=0;i<W;i+=12){g.beginPath();g.moveTo(i,0);g.lineTo(i,W);g.stroke();g.beginPath();g.moveTo(0,i+6);g.lineTo(W,i+6);g.stroke()}g.globalAlpha=1;
  // massavlakken met arcering
  for(let k=0;k<10;k++){const x=rnd()*W,y=rnd()*W,w=120+rnd()*300,h=80+rnd()*240;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.strokeStyle="rgba(255,255,255,.05)";g.lineWidth=3;for(let q=-h;q<w;q+=14){g.beginPath();g.moveTo(x+q,y);g.lineTo(x+q+h,y+h);g.stroke()}g.restore();g.strokeStyle="rgba(255,255,255,.08)";g.strokeRect(x,y,w,h)}
  // silkscreen: kaders, referenties, pijltjes, kleine teksten
  g.strokeStyle="rgba(225,228,232,.30)";g.fillStyle="rgba(225,228,232,.36)";g.lineWidth=3;
  for(let i=0;i<140;i++){const x=rnd()*W,y=rnd()*W,w=30+rnd()*110,h=20+rnd()*70;g.strokeRect(x,y,w,h);g.beginPath();g.arc(x+6,y+6,3,0,7);g.fill();
    g.font=(14+rnd()*12|0)+"px monospace";g.fillText(["C","R","U","L","Q","D","FB","TP","J"][i%9]+Math.floor(rnd()*400+1),x,y-6)}
  g.font="12px monospace";g.fillStyle="rgba(225,228,232,.2)";for(let i=0;i<40;i++)g.fillText(["OA6-MB REV.C","GND","VBAT","3V3","SDIO","MIPI-CSI","1V8","LOT 2611"][i%8],rnd()*W,rnd()*W);
  g.lineWidth=3;g.strokeStyle='rgba(150,155,162,.22)';for(let k=0;k<260;k++){let x=rnd()*W,y=rnd()*W;g.beginPath();g.moveTo(x,y);for(let q=0;q<4;q++){const dir=(rnd()*8|0)*Math.PI/4,l=40+rnd()*200;x+=Math.cos(dir)*l;y+=Math.sin(dir)*l;g.lineTo(x,y)}g.stroke()}
  // via-velden
  for(let k=0;k<26;k++){const x=rnd()*W,y=rnd()*W,n=3+rnd()*6|0,m=2+rnd()*5|0;for(let a=0;a<n;a++)for(let b=0;b<m;b++){g.fillStyle="rgba(150,150,150,.35)";g.beginPath();g.arc(x+a*16,y+b*16,5,0,7);g.fill();g.fillStyle="#000";g.beginPath();g.arc(x+a*16,y+b*16,2.2,0,7);g.fill()}}}
const U={uT:{value:0},uR:{value:0}};
// ---- dicht banennet (zoals de referentie): bundels parallelle banen met 45°-bochten, eindigend op pads/vias ----
const NT=LOW?2048:4096,nt=document.createElement("canvas"),ne=document.createElement("canvas");nt.width=nt.height=ne.width=ne.height=NT;
{const g=nt.getContext("2d"),e=ne.getContext("2d");g.drawImage(bt,0,0,NT,NT);e.fillStyle="#000";e.fillRect(0,0,NT,NT);
  const tc=PAL.nt||"#3a3d42",ec=PAL.ne||"#ffffff";g.lineCap=e.lineCap="round";g.lineJoin=e.lineJoin="miter";
  function off(P,o){return P.map((b,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)];let d1=[b[0]-a[0],b[1]-a[1]],d2=[c[0]-b[0],c[1]-b[1]];if(!d1[0]&&!d1[1])d1=d2;if(!d2[0]&&!d2[1])d2=d1;
    const l1=Math.hypot(...d1),l2=Math.hypot(...d2),n1=[-d1[1]/l1,d1[0]/l1],n2=[-d2[1]/l2,d2[0]/l2];let m=[n1[0]+n2[0],n1[1]+n2[1]];const lm=Math.hypot(...m);m=[m[0]/lm,m[1]/lm];const k=1/Math.max(.3,m[0]*n1[0]+m[1]*n1[1]);return[b[0]+m[0]*o*k,b[1]+m[1]*o*k]})}
  for(let k=0;k<900;k++){let x=rnd()*NT,y=rnd()*NT,dir=(rnd()*8|0);const P=[[x,y]],ns=2+(rnd()*3|0);
    for(let q=0;q<ns;q++){const l=60+rnd()*(q?520:300);const a=dir*Math.PI/4;x+=Math.cos(a)*l;y+=Math.sin(a)*l;P.push([x,y]);dir=(dir+(rnd()<.5?1:7))%8}
    const n=2+(rnd()*rnd()*16|0),sp=7+rnd()*7,w=2+rnd()*2.2,br=rnd(),lit=br<.22?.9+rnd()*.4:br<.6?.18+rnd()*.25:.04;
    for(let i=0;i<n;i++){const L=off(P,(i-(n-1)/2)*sp);for(const[c,col,al]of[[g,tc,.9],[e,ec,lit*(.6+rnd()*.5)]]){c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...L[0]);for(const v of L)c.lineTo(...v);c.stroke()}
      for(const end of[L[0],L[L.length-1]]){const r=w*1.6+1.5;for(const[c,col,al]of[[g,tc,1],[e,ec,lit]]){c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.arc(end[0],end[1],r,0,7);c.fill()}g.globalAlpha=1;g.fillStyle="#000";g.beginPath();g.arc(end[0],end[1],r*.45,0,7);g.fill()}}}
  // fijne SMD-padrijen en BGA-vlakjes
  for(let k=0;k<160;k++){const x=rnd()*NT,y=rnd()*NT,n=4+(rnd()*12|0),m=rnd()<.3?4+(rnd()*8|0):1,lit=rnd()<.3?.7:.1;for(let a=0;a<n;a++)for(let b=0;b<m;b++)for(const[c,col,al]of[[g,tc,1],[e,ec,lit]]){c.globalAlpha=al;c.fillStyle=col;c.fillRect(x+a*12,y+b*12,m>1?7:6,m>1?7:16)}}
  g.globalAlpha=e.globalAlpha=1}
const ntx=new T.CanvasTexture(nt),netx=new T.CanvasTexture(ne);for(const x of[ntx,netx]){x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(11,11);x.anisotropy=8}ntx.encoding=T.sRGBEncoding;
const btx=new T.CanvasTexture(bt);btx.wrapS=btx.wrapT=T.RepeatWrapping;btx.repeat.set(15.5,15.5);btx.encoding=T.sRGBEncoding;btx.anisotropy=8;
const board=new T.Mesh(new T.PlaneGeometry(220,220),(()=>{const m=new T.MeshPhysicalMaterial({map:ntx,emissiveMap:netx,emissive:PAL.em,emissiveIntensity:.9,color:0xffffff,roughness:.7,clearcoat:.2,clearcoatRoughness:.5,envMapIntensity:.25});m.onBeforeCompile=sh=>{sh.uniforms.uR=U.uR;sh.vertexShader="varying vec3 vWP;\n"+sh.vertexShader.replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;");sh.fragmentShader="uniform float uR;varying vec3 vWP;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\nfloat dd=length(vWP.xz);totalEmissiveRadiance*=smoothstep(uR,uR-3.,dd)+2.*exp(-pow((dd-uR)/.6,2.));")};return m})());board.rotation.x=-Math.PI/2;board.position.set(0,0,-80);S.add(board);
// ---- koperbanen met puls (attribuut s = afstand langs de baan) ----

function trMat(base){const m=new T.MeshStandardMaterial({color:PAL.tr,metalness:1,roughness:.62,envMapIntensity:.2,emissive:PAL.em,emissiveIntensity:1.1});
  m.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.uniforms.uR=U.uR;sh.vertexShader="attribute float aS;varying float vS;varying vec3 vWP;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvS=aS;vWP=(modelMatrix*vec4(transformed,1.)).xyz;");
    sh.fragmentShader="uniform float uT;uniform float uR;varying float vS;varying vec3 vWP;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n float ph=fract((vS-uT*9.)/14.);float pu=exp(-pow((ph-.5)*22.,2.))*2.2+exp(-pow((ph-.5)*5.,2.))*.25;totalEmissiveRadiance*=pu*"+base.toFixed(2)+";float dd=length(vWP.xz);totalEmissiveRadiance*=smoothstep(uR,uR-2.,dd)+2.5*exp(-pow((dd-uR)/.5,2.));")};return m}
function offsetLine(P,o){const out=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[Math.min(P.length-1,i+1)];
  const d1=new T.Vector2().subVectors(b,a),d2=new T.Vector2().subVectors(c,b);if(d1.lengthSq()<1e-6)d1.copy(d2);if(d2.lengthSq()<1e-6)d2.copy(d1);d1.normalize();d2.normalize();
  const n1=new T.Vector2(-d1.y,d1.x),n2=new T.Vector2(-d2.y,d2.x),m=n1.clone().add(n2).normalize(),k=1/Math.max(.3,m.dot(n1));out.push(b.clone().addScaledVector(m,o*k))}return out}
function ribbon(P,w,h,y,mat,s0=0){const pos=[],sA=[],idx=[];let s=s0;
  for(let i=0;i<P.length;i++){if(i)s+=P[i].distanceTo(P[i-1]);const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],d=new T.Vector2().subVectors(c,a).normalize(),n=new T.Vector2(-d.y,d.x);
    const L=P[i].clone().addScaledVector(n,w/2),Rr=P[i].clone().addScaledVector(n,-w/2);pos.push(L.x,y+h,L.y,Rr.x,y+h,Rr.y);sA.push(s,s);if(i){const q=(i-1)*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("aS",new T.Float32BufferAttribute(sA,1));g.setIndex(idx);g.computeVertexNormals();return new T.Mesh(g,mat)}
// dichte bus onder de camera: 15 banen; buitenste banen met meer gloed
const busM=trMat(.7),busM2=trMat(.38);
const WPB=[new T.Vector2(0,-1.62),...WP.slice(1)];for(let k=-6;k<=6;k++){if(k===0)continue;const o=k*.085;const P=offsetLine(WPB,o);S.add(ribbon(P,.035,.004,0,Math.abs(k)%3===0?busM:busM2,k*.7))}
// zijtakken: haaks of onder 45° van de bus weg, naar componenten
const brM=trMat(.35),comps=[];
function seg(i){return[WP[i],WP[i+1]]}
for(let i=0;i<WP.length-1;i++){const[a,b]=seg(i),d=new T.Vector2().subVectors(b,a),L=d.length();d.normalize();const n=new T.Vector2(-d.y,d.x);
  for(let j=0;j<Math.floor(L/.9);j++){const t=(j+.5)/Math.floor(L/.9),side=rnd()<.5?-1:1,p0=a.clone().addScaledVector(d,L*t).addScaledVector(n,side*.62);if(Math.hypot(p0.x,p0.y)<5)continue;
    const p1=p0.clone().addScaledVector(n,side*(.3+rnd()*.4)),p2=p1.clone().addScaledVector(n,side*.4).addScaledVector(d,(rnd()<.5?-1:1)*.4),p3=p2.clone().addScaledVector(n,side*(.2+rnd()*.5));
    S.add(ribbon([p0,p1,p2,p3],.05,.004,0,brM,rnd()*20));comps.push({p:p3,side,d:d.clone(),n:n.clone()})}}
// ===== STAD VAN COMPONENTEN: elk onderdeel als gedetailleerd prototype (samengevoegde geometrie per materiaal), geïnstancieerd =====
function ctex(w,h,f,o={}){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);if(!o.lin)t.encoding=T.sRGBEncoding;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping}return t}
const noiseF=(g,w,h,a)=>{const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*a;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}g.putImageData(d,0,0)};
const M4=(x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
function MG(list){let n=0;const gs=list.map(([g0,m])=>{const g=g0.index?g0.toNonIndexed():g0.clone();g.applyMatrix4(m);n+=g.attributes.position.count;return g});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),UV=new Float32Array(n*2);let o=0;for(const g of gs){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)UV.set(g.attributes.uv.array,o*2);o+=c}
  const r=new T.BufferGeometry();r.setAttribute("position",new T.BufferAttribute(P,3));r.setAttribute("normal",new T.BufferAttribute(N,3));r.setAttribute("uv",new T.BufferAttribute(UV,2));return r}
const RBX=(w,h,d,r=.015,s=2)=>new T.RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2-.001,h/2-.001,d/2-.001));
// --- texturen ---
const rNoise=ctex(256,256,(g,w,h)=>{g.fillStyle="#808080";g.fillRect(0,0,w,h);noiseF(g,w,h,70)},{lin:1,rep:1});
const brushed=ctex(512,64,(g,w,h)=>{g.fillStyle="#7a7a7a";g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle="rgba("+(rnd()<.5?"255,255,255":"0,0,0")+","+(rnd()*.12)+")";g.fillRect(0,rnd()*h,w,rnd()*1.4)}},{lin:1,rep:1});
const tinTx=ctex(256,256,(g,w,h)=>{g.fillStyle="#8e939a";g.fillRect(0,0,w,h);noiseF(g,w,h,18);for(let i=0;i<40;i++){g.fillStyle="rgba(90,95,105,"+rnd()*.15+")";g.beginPath();g.arc(rnd()*w,rnd()*h,rnd()*20,0,7);g.fill()}});
const M={
  epoxy:new T.MeshPhysicalMaterial({color:0x0f1012,roughness:.72,roughnessMap:rNoise,clearcoat:.12,clearcoatRoughness:.6}),
  black:new T.MeshPhysicalMaterial({color:0x0a0a0c,roughness:.5,roughnessMap:rNoise,clearcoat:.2}),
  tin:new T.MeshStandardMaterial({map:tinTx,metalness:1,roughness:.32,roughnessMap:rNoise}),
  gold:new T.MeshStandardMaterial({color:0xd3a64c,metalness:1,roughness:.22}),
  alu:new T.MeshStandardMaterial({color:0xa9adb4,metalness:1,roughness:.38,roughnessMap:brushed}),
  anod:new T.MeshPhysicalMaterial({color:0x17191d,metalness:.85,roughness:.42,roughnessMap:brushed,clearcoat:.1}),
  ferrite:new T.MeshStandardMaterial({color:0x26272a,roughness:.9,roughnessMap:rNoise,metalness:.1}),
  mlcc:new T.MeshStandardMaterial({color:0x5b4a3a,roughness:.62,roughnessMap:rNoise}),
  brass:new T.MeshStandardMaterial({color:0xb48f4c,metalness:1,roughness:.3}),
  rubber:new T.MeshStandardMaterial({color:0x0d0d0e,roughness:.95}),
  white:new T.MeshStandardMaterial({color:0xc9ccd0,roughness:.55}),
};
const pinM=M.tin,viaM=new T.MeshStandardMaterial({color:PAL.ring,metalness:1,roughness:.3}),padM=new T.MeshStandardMaterial({color:PAL.ring,metalness:1,roughness:.35});
// laser-gegraveerde opdruk op chips
const NAMES=[["OA6-ISP","2611 A3  TW"],["LPDDR5X","8Gb 7500"],["PMIC-A6","V2.1  2547"],["UFS 4.0","64GB  HS"],["WIFI6E BT","QFN-48"],["GYRO-6X","IMU 1612"],["CODEC","24/96k"],["MCU-M7","LQFP100"],["DSP-H9","4K120 ENC"],["CHG 3A","BQ-A6"]];
function lblTex(nm,k){return ctex(512,512,(g,w,h)=>{g.fillStyle="#121316";g.fillRect(0,0,w,h);noiseF(g,w,h,16);
  g.strokeStyle="rgba(255,255,255,.035)";g.lineWidth=3;for(const c of[[w*.25,h*.75],[w*.75,h*.75]]){g.beginPath();g.arc(c[0],c[1],w*.09,0,7);g.stroke()}
  g.fillStyle="rgba(0,0,0,.6)";g.beginPath();g.arc(w*.1,h*.1,w*.035,0,7);g.fill();g.strokeStyle="rgba(255,255,255,.08)";g.lineWidth=2;g.stroke();
  g.fillStyle="rgba(196,200,208,.78)";g.font="700 62px Helvetica, Arial";g.fillText(nm[0],w*.1,h*.4);g.font="38px monospace";g.fillStyle="rgba(180,184,192,.62)";g.fillText(nm[1],w*.1,h*.52);
  g.fillText("e3  "+(2300+k*37)+"  KR",w*.1,h*.62);g.font="28px monospace";g.fillText("◆ A6 SERIES",w*.1,h*.86);
  // datamatrix
  const x0=w*.68,y0=h*.68,c=10;for(let i=0;i<12;i++)for(let j=0;j<12;j++)if(i===0||j===11||(rnd()<.5&&i<11&&j>0)){g.fillStyle="rgba(190,194,202,.55)";g.fillRect(x0+i*c,y0+j*c,c-1,c-1)}})}
const icTop=NAMES.map((n,k)=>new T.MeshPhysicalMaterial({map:lblTex(n,k),roughness:.7,roughnessMap:rNoise,clearcoat:.15}));
// elco-mantel met polariteitsstreep en tekst; top met K-ventiel
const SLV=[["#151820","470µF 16V","105°C"],["#1a1a1c","1000µF 10V","LOW ESR"],["#10161f","220µF 25V","SVPF"],["#1c1d22","2200µF 6.3V","105°C"]].map(([bg,a,b])=>ctex(1024,256,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);noiseF(g,w,h,8);
  g.fillStyle="#8d939c";g.fillRect(w*.72,0,w*.14,h);g.fillStyle=bg;for(let y=20;y<h;y+=48)g.fillRect(w*.77,y,w*.04,10);
  g.fillStyle="rgba(205,210,218,.85)";g.font="bold 38px Arial";for(const x of[w*.05,w*.38]){g.fillText(a,x,h*.45);g.font="28px Arial";g.fillText(b,x,h*.62);g.font="bold 38px Arial"}
  g.fillStyle="rgba(255,255,255,.06)";g.fillRect(0,h*.86,w,h*.05)}));
const ventTx=ctex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);gr.addColorStop(0,"#8a8f96");gr.addColorStop(1,"#5c6067");g.fillStyle=gr;g.fillRect(0,0,w,h);noiseF(g,w,h,14);
  g.lineWidth=7;for(const[c,o]of[["rgba(40,42,46,.8)",0],["rgba(255,255,255,.55)",3]]){g.strokeStyle=c;g.beginPath();g.moveTo(w*.5+o,h*.12);g.lineTo(w*.5+o,h*.88);g.moveTo(w*.12,h*.5+o);g.lineTo(w*.88,h*.5+o);g.stroke()}
  g.strokeStyle="rgba(30,30,30,.5)";g.lineWidth=4;g.beginPath();g.arc(w/2,h/2,w*.46,0,7);g.stroke()});
const slvM=SLV.map(t=>new T.MeshPhysicalMaterial({map:t,roughness:.45,clearcoat:.3,clearcoatRoughness:.35,envMapIntensity:.5})),ventM=new T.MeshStandardMaterial({map:ventTx,metalness:1,roughness:.45,envMapIntensity:.6});
// koperwikkelingen
const windU=ctex(1024,64,(g,w,h)=>{for(let x=0;x<w;x+=6){const l=150+rnd()*40;g.fillStyle="rgb("+(l+8|0)+","+(l*.66|0)+","+(l*.48|0)+")";g.fillRect(x,0,5,h);g.fillStyle="rgba(0,0,0,.55)";g.fillRect(x+5,0,1,h)}});
const windV=ctex(64,512,(g,w,h)=>{for(let y=0;y<h;y+=5){const l=150+rnd()*40;g.fillStyle="rgb("+(l+8|0)+","+(l*.66|0)+","+(l*.48|0)+")";g.fillRect(0,y,w,4);g.fillStyle="rgba(0,0,0,.55)";g.fillRect(0,y+4,w,1)}});
const cuU=new T.MeshStandardMaterial({map:windU,color:0x7d6a60,metalness:1,roughness:.4}),cuV=new T.MeshStandardMaterial({map:windV,color:0x7d6a60,metalness:1,roughness:.36});
// afschermkap: geperforeerd blik; zijkant met ventilatiesleuven
const shTopT=ctex(512,512,(g,w,h)=>{g.fillStyle="#9ea3aa";g.fillRect(0,0,w,h);noiseF(g,w,h,16);g.fillStyle="#1a1b1d";for(let y=26;y<h-20;y+=24)for(let x=26+(y/24%2)*12;x<w-20;x+=24){g.beginPath();g.arc(x,y,6,0,7);g.fill()}
  g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=6;g.strokeRect(6,6,w-12,h-12)});
const shSideT=ctex(512,128,(g,w,h)=>{g.fillStyle="#9ea3aa";g.fillRect(0,0,w,h);noiseF(g,w,h,16);g.fillStyle="#18191b";for(let x=24;x<w-20;x+=40)g.fillRect(x,h*.3,22,h*.4)});
const shM=[shSideT,shSideT,shTopT,shSideT,shSideT,shSideT].map(t=>new T.MeshStandardMaterial({map:t,metalness:1,roughness:.42,roughnessMap:rNoise}));
// moduleprintje (verdieping): blauw soldeermasker met banen
const modT=ctex(512,512,(g,w,h)=>{g.fillStyle="#08131f";g.fillRect(0,0,w,h);noiseF(g,w,h,8);g.strokeStyle="rgba(70,140,210,.45)";g.lineWidth=3;
  for(let k=0;k<70;k++){let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);for(let q=0;q<3;q++){const a=(rnd()*8|0)*Math.PI/4,l=20+rnd()*120;x+=Math.cos(a)*l;y+=Math.sin(a)*l;g.lineTo(x,y)}g.stroke()}
  g.fillStyle="rgba(205,170,90,.8)";for(let k=0;k<60;k++)g.fillRect(rnd()*w,rnd()*h,8,5);g.fillStyle="rgba(220,225,230,.4)";g.font="18px monospace";g.fillText("A6-RF MODULE  REV.B",16,h-16)});
const modM=new T.MeshPhysicalMaterial({map:modT,roughness:.4,clearcoat:.6,clearcoatRoughness:.25});
// koelvin: zwart geanodiseerd met lichte randen
const finM=M.anod;
// --- prototypes ---
const PR=[];function proto(name,w,d,h,parts,z){const p={name,w,d,h,inst:[],parts:parts.map(([list,mat])=>({g:MG(list),mat})),z};PR.push(p);return p}
const I4=new T.Matrix4();
// 1 elco (SMD op voetje) – hoge torens
function elco(r,h,k){const pr=[[0,0],[r*.9,0],[r*.98,.02],[r,.05],[r,h-.13],[r*.9,h-.1],[r,h-.075],[r,h-.025],[r*.94,h],[0,h]].map(([x,y])=>new T.Vector2(x,y));
  const body=new T.LatheGeometry(pr.slice(1,-1).map(v=>v.clone()),48).translate(0,.06,0);
  return proto("elco",2*r+.08,2*r+.08,h+.06,[[[[body,I4]],slvM[k%4]],[[[new T.CircleGeometry(r*.93,40).rotateX(-Math.PI/2),M4(0,h+.061,0)]],ventM],
    [[[RBX(2*r+.06,.06,2*r+.06,.012),M4(0,.03,0)]],M.black],[[[new T.BoxGeometry(.07,.025,r*.55),M4(r+.03,.012,0)],[new T.BoxGeometry(.07,.025,r*.55),M4(-r-.03,.012,0)]],M.tin]],[.25,1,1.3])}
[[.16,.55],[.22,.8],[.3,1.15],[.38,1.6],[.48,2.2],[.3,1.9]].forEach(([r,h],k)=>elco(r,h,k));
// 2 polymeer-condensator (laag, zilver met kleurband)
{const r=.19,h=.42;const c=new T.CylinderGeometry(r,r,h,36);proto("poly",.42,.42,h,[[[[c,M4(0,h/2+.01,0)]],M.alu],[[[new T.CylinderGeometry(r*1.005,r*1.005,.09,36,1,true),M4(0,h*.78,0)]],new T.MeshStandardMaterial({color:0x1d3550,roughness:.4})],
  [[[new T.CircleGeometry(r*.9,32).rotateX(-Math.PI/2),M4(0,h+.011,0)]],ventM]],[1,.8,.4])}
// 3 trommelspoel: ferriet flenzen + zichtbare koperwikkeling
function drum(r,h){const f=.07;return proto("drum",2*r+.04,2*r+.04,h,[[[[new T.CylinderGeometry(r,r,f,40),M4(0,f/2+.01,0)],[new T.CylinderGeometry(r,r,f,40),M4(0,h-f/2,0)],[new T.CylinderGeometry(r*.55,r*.55,h,24),M4(0,h/2,0)]],M.ferrite],
  [[[new T.CylinderGeometry(r*.86,r*.86,h-2*f-.01,40,1,true),M4(0,h/2+.005,0)]],cuV],[[[new T.BoxGeometry(.08,.02,.16),M4(r-.02,.01,0)],[new T.BoxGeometry(.08,.02,.16),M4(-r+.02,.01,0)]],M.tin]],[.4,1,.8])}
drum(.28,.42);drum(.4,.6);drum(.55,.85);
// 4 afgeschermde spoel (blok met opdruk)
function choke(w,h,k){const t=ctex(256,256,(g,W,H)=>{g.fillStyle="#2a2b2e";g.fillRect(0,0,W,H);noiseF(g,W,H,26);g.fillStyle="rgba(215,218,224,.8)";g.font="bold 70px Arial";g.fillText(["4R7","2R2","100","1R0"][k],40,150);g.fillRect(40,180,30,30)});
  return proto("choke",w,w,h,[[[[RBX(w,h-.02,w,.05,3),M4(0,h/2+.01,0)]],M.ferrite],[[[new T.PlaneGeometry(w*.9,w*.9).rotateX(-Math.PI/2),M4(0,h-.009,0)]],new T.MeshStandardMaterial({map:t,roughness:.85,transparent:false})],
    [[[new T.BoxGeometry(w*.35,.03,w+.04),M4(w*.3,.015,0)],[new T.BoxGeometry(w*.35,.03,w+.04),M4(-w*.3,.015,0)]],M.tin]],[1,1,.6])}
choke(.5,.3,0);choke(.7,.4,1);choke(.9,.5,2);
// 5 ringkern: koperdraad rond een torus, rechtop in een houder – hoge toren
function toroid(R){const tr=R*.38;return proto("toroid",2*(R+tr)+.1,tr*2+.3,2*(R+tr)+.1,[[[[new T.TorusGeometry(R,tr,24,96),M4(0,R+tr+.08,0)]],cuU],
  [[[RBX(2*(R+tr)*.7,.1,tr*2+.24,.03),M4(0,.05,0)]],M.black],[[[new T.TorusGeometry(R,tr*.55,12,48),M4(0,R+tr+.08,0,0,1,1,1.9)]],M.ferrite]],[0,.6,1.2])}
toroid(.32);toroid(.48);toroid(.62);
// 6 SoC: substraat + metalen IHS + ontkoppel-condensators rondom
function soc(w,k){const sub=w+.36,caps=[];for(let s=0;s<4;s++)for(let i=0;i<Math.round(w/.13);i++){const u=-w/2+.06+i*.13;const a=s*Math.PI/2;const x=Math.cos(a)*(w/2+.1),z=Math.sin(a)*(w/2+.1);caps.push([new T.BoxGeometry(.07,.04,.12),M4(x+(s%2?u:0),.1,z+(s%2?0:u),s%2?Math.PI/2:0)])}
  const t=ctex(512,512,(g,W,H)=>{g.fillStyle="#8c9198";g.fillRect(0,0,W,H);noiseF(g,W,H,10);for(let i=0;i<220;i++){g.strokeStyle="rgba(255,255,255,"+rnd()*.08+")";g.beginPath();g.arc(W/2,H/2,rnd()*W*.7,0,7);g.stroke()}
    g.fillStyle="rgba(30,32,36,.85)";g.font="bold 54px Helvetica, Arial";g.fillText(NAMES[k][0],40,120);g.font="32px monospace";g.fillText(NAMES[k][1],40,170);g.fillText("A6-"+(k*7+11)+"  7nm",40,210);g.beginPath();g.moveTo(30,H-30);g.lineTo(80,H-30);g.lineTo(30,H-80);g.fill()});
  return proto("soc",sub,sub,.26,[[[[RBX(sub,.06,sub,.01),M4(0,.06,0)]],new T.MeshPhysicalMaterial({color:0x10261c,roughness:.45,clearcoat:.7})],[[[RBX(w,.1,w,.03),M4(0,.14,0)],[RBX(w-.2,.05,w-.2,.02),M4(0,.19,0)]],new T.MeshStandardMaterial({map:t,metalness:1,roughness:.3,roughnessMap:brushed})],[caps,M.mlcc]],[.8,.8,.4])}
soc(.9,0);soc(1.3,8);soc(1.7,3);
// 7 QFP/QFN-chip met meeuwvleugel-pinnen
function qfp(w,h,k){const n=Math.max(6,Math.round(w/.09)),L=[],sh=new T.Shape(),t=.016,y1=h*.5,o=.04;
  // zijaanzicht van een pin: uit het lichaam, schuin naar beneden, voet plat op het bord
  sh.moveTo(0,y1);sh.lineTo(o,y1);sh.quadraticCurveTo(o+.025,y1,o+.035,y1-.03);sh.lineTo(o+.06,.03);sh.quadraticCurveTo(o+.07,0,o+.095,0);sh.lineTo(o+.13,0);sh.lineTo(o+.13,t);sh.lineTo(o+.095,t);
  sh.quadraticCurveTo(o+.08,t,o+.075,.03+t*.5);sh.lineTo(o+.05,y1-.03+t*.3);sh.quadraticCurveTo(o+.04,y1-t,o+.02,y1-t);sh.lineTo(0,y1-t);
  const pg=new T.ExtrudeGeometry(sh,{depth:.032,bevelEnabled:false,curveSegments:4}).translate(0,0,-.016).rotateY(-Math.PI/2);
  for(let s=0;s<4;s++)for(let i=0;i<n;i++){const u=-w/2+.08+i*(w-.16)/(n-1),R=new T.Matrix4().makeRotationY(s*Math.PI/2);L.push([pg,new T.Matrix4().multiplyMatrices(R,M4(u,.0,w/2-.01))])}
  return proto("qfp",w+.32,w+.32,h,[[[[RBX(w,h,w,.02),M4(0,h/2+.02,0)]],M.epoxy],[[[new T.PlaneGeometry(w*.97,w*.97).rotateX(-Math.PI/2),M4(0,h+.021,0)]],icTop[k]],[L,M.tin]],[1,.7,.3])}
qfp(.6,.1,7);qfp(.9,.12,2);qfp(1.2,.14,6);qfp(.75,.1,5);
// 8 BGA-geheugen (plat, met opdruk), gestapeld als 'PoP' variant
function bga(w,d,h,k,stack){const parts=[[[[RBX(w+.06,.04,d+.06,.008),M4(0,.045,0)]],new T.MeshPhysicalMaterial({color:0x14261f,roughness:.5,clearcoat:.5})],[[[RBX(w,h,d,.02),M4(0,.065+h/2,0)]],M.epoxy],[[[new T.PlaneGeometry(w*.96,d*.96).rotateX(-Math.PI/2),M4(0,.066+h,0)]],icTop[k]]];
  const balls=[];for(let i=0;i<Math.round(w/.08);i++)for(const z of[-d/2+.02,d/2-.02])balls.push([new T.SphereGeometry(.022,8,6),M4(-w/2+.04+i*.08,.022,z)]);parts.push([balls,M.tin]);
  if(stack){parts.push([[[RBX(w*.92,h,d*.92,.02),M4(0,.13+h*1.5,0)]],M.epoxy],[[[new T.PlaneGeometry(w*.88,d*.88).rotateX(-Math.PI/2),M4(0,.131+h*2,0)]],icTop[(k+3)%10]])}
  return proto("bga",w+.1,d+.1,stack?.2+h*2:.07+h,parts,[.9,.6,.2])}
bga(.8,.55,.1,1,0);bga(1.0,.7,.1,3,1);bga(.6,.6,.08,4,0);
// 9 koelblok met vinnen – wolkenkrabber; en pin-fin variant
function hsink(w,d,h){const L=[[RBX(w,.1,d,.02),M4(0,.07,0)]],nf=Math.round(w/.085);for(let k=0;k<nf;k++)L.push([RBX(.028,h,d,.006,1),M4(-w/2+.04+k*(w-.08)/(nf-1),.12+h/2,0)]);
  return proto("hsink",w,d,h+.12,[[L,finM],[[[new T.BoxGeometry(w*.98,.05,d*.98),M4(0,.025,0)]],M.epoxy]],[0,.6,1.3])}
function pinfin(w,h){const L=[[RBX(w,.1,w,.02),M4(0,.07,0)]],n=Math.round(w/.13);for(let a=0;a<n;a++)for(let b=0;b<n;b++)L.push([new T.CylinderGeometry(.03,.038,h,10),M4(-w/2+.065+a*(w-.13)/(n-1),.12+h/2,-w/2+.065+b*(w-.13)/(n-1))]);
  return proto("pinfin",w,w,h+.12,[[L,M.alu],[[[new T.BoxGeometry(w*.98,.05,w*.98),M4(0,.025,0)]],M.epoxy]],[0,.5,1])}
hsink(1.0,.8,1.1);hsink(1.4,1.0,1.7);hsink(1.8,1.2,2.4);pinfin(1.0,.9);pinfin(1.4,1.4);
// 10 afschermkap
function shield(w,d,h){return proto("shield",w,d,h,[[[[new T.BoxGeometry(w,h,d),M4(0,h/2,0)]],shM[0]],[[[new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),M4(0,h+.002,0)]],shM[2]],[[[new T.BoxGeometry(w+.03,.03,d+.03),M4(0,.015,0)]],M.tin]],[.8,.8,.5])}
shield(1.2,.9,.22);shield(1.6,1.2,.28);shield(.9,.9,.18);
// 11 pinheader (vergulde pinnen omhoog) + box-header met kraag
function header(n,rows,box){const w=n*.1+.04,d=rows*.1+.04,L=[];for(let i=0;i<n;i++)for(let j=0;j<rows;j++)L.push([new T.BoxGeometry(.026,.5,.026),M4(-w/2+.07+i*.1,.3,-d/2+.07+j*.1)]);
  const parts=[[L,M.gold],[[[new T.BoxGeometry(w,.1,d),M4(0,.06,0)]],M.black]];if(box){const H=.42;parts.push([[[new T.BoxGeometry(w+.12,.035,d+.12),M4(0,.03,0)],[new T.BoxGeometry(w+.12,H,.04),M4(0,H/2,d/2+.06)],[new T.BoxGeometry(w+.12,H,.04),M4(0,H/2,-d/2-.06)],[new T.BoxGeometry(.04,H,d+.12),M4(w/2+.06,H/2,0)],[new T.BoxGeometry(.04,H,d+.12),M4(-w/2-.06,H/2,0)]],M.black])}
  return proto("header",w+.16,d+.16,.55,parts,[.3,.9,.8])}
header(10,2,1);header(8,1,0);header(14,2,1);
// 12 USB-C / connector-huis
{const t=ctex(256,128,(g,w,h)=>{g.fillStyle="#b5b9c0";g.fillRect(0,0,w,h);noiseF(g,w,h,14);g.fillStyle="#0b0b0c";g.beginPath();g.roundRect?g.roundRect(30,30,w-60,h-60,30):g.fillRect(30,30,w-60,h-60);g.fill();g.fillStyle="#2a2b2e";g.fillRect(60,h/2-6,w-120,12)});
  proto("usbc",.95,.75,.32,[[[[RBX(.9,.3,.7,.12,4),M4(0,.16,0)]],M.tin],[[[new T.PlaneGeometry(.88,.3),M4(0,.16,.351)]],new T.MeshStandardMaterial({map:t,metalness:.8,roughness:.35})]],[.6,.7,.3])}
// 13 kristal (metalen kapje met gravure)
{const t=ctex(256,128,(g,w,h)=>{g.fillStyle="#aeb2b9";g.fillRect(0,0,w,h);noiseF(g,w,h,18);g.fillStyle="rgba(40,42,46,.8)";g.font="bold 30px monospace";g.fillText("24.000",30,60);g.font="22px monospace";g.fillText("A6 X1 2611",30,95)});
  proto("xtal",.6,.35,.16,[[[[RBX(.55,.13,.3,.05,3),M4(0,.075,0)]],M.tin],[[[new T.PlaneGeometry(.5,.25).rotateX(-Math.PI/2),M4(0,.141,0)]],new T.MeshStandardMaterial({map:t,metalness:1,roughness:.35})],[[[new T.BoxGeometry(.6,.02,.34),M4(0,.01,0)]],M.black]],[1,.5,.2])}
// 14 module-printje op afstandsbussen (verdieping in de stad), met eigen componenten erop
function module(w,d,H,k){const top=[[RBX(w*.4,.06,w*.4,.01),M4(-w*.15,H+.07,0)],[RBX(.2,.1,.2,.02),M4(w*.25,H+.09,d*.2)],[RBX(.3,.08,.15,.02),M4(w*.25,H+.08,-d*.25)]];
  const sm=[];for(let i=0;i<10;i++)sm.push([new T.BoxGeometry(.08,.04,.05),M4(-w/2+.1+rnd()*(w-.2),H+.06,-d/2+.08+rnd()*(d-.16),(rnd()<.5?0:Math.PI/2))]);
  const legs=[];for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])legs.push([new T.CylinderGeometry(.04,.04,H,12),M4(sx*(w/2-.08),H/2,sz*(d/2-.08))],[new T.CylinderGeometry(.06,.06,.03,6),M4(sx*(w/2-.08),H+.055,sz*(d/2-.08))]);
  return proto("module",w,d,H+.15,[[[[RBX(w,.04,d,.01),M4(0,H+.02,0)]],modM],[legs,M.brass],[top,M.epoxy],[sm,M.mlcc],[[[new T.PlaneGeometry(w*.38,w*.38).rotateX(-Math.PI/2),M4(-w*.15,H+.101,0)]],icTop[k]]],[0,.5,1])}
module(1.3,1.0,.7,4);module(1.8,1.2,1.2,8);module(1.5,1.5,1.7,0);
// 15 SMD-kleintjes: weerstand (zwart, witte code) en MLCC (bruin) met vertinde kapjes; tantaal
{const rt=ctex(128,64,(g,w,h)=>{g.fillStyle="#0c0c0d";g.fillRect(0,0,w,h);g.fillStyle="#d8dadd";g.font="bold 34px monospace";g.fillText("103",30,46)});
  const smd=(n,body,top)=>proto(n,.27,.15,.08,[[[[new T.BoxGeometry(.16,.07,.1),M4(0,.035,0)]],body],[[[RBX(.045,.075,.105,.012),M4(.09,.0375,0)],[RBX(.045,.075,.105,.012),M4(-.09,.0375,0)]],M.tin],...(top?[[[[new T.PlaneGeometry(.15,.09).rotateX(-Math.PI/2),M4(0,.071,0)]],top]]:[])],[1,.5,.3]);
  smd("res",M.black,new T.MeshStandardMaterial({map:rt,roughness:.6}));smd("mlcc",M.mlcc);
  proto("tant",.4,.24,.16,[[[[RBX(.3,.14,.2,.02),M4(0,.08,0)]],new T.MeshStandardMaterial({color:0x14110c,roughness:.5})],[[[new T.BoxGeometry(.05,.142,.202),M4(.1,.08,0)]],M.white],[[[new T.BoxGeometry(.06,.03,.15),M4(.17,.015,0)],[new T.BoxGeometry(.06,.03,.15),M4(-.17,.015,0)]],M.tin]],[1,.6,.3])}
// --- plaatsen: raster met bezetting; hoog en zwaar verder van de baan, laag en fijn er vlak naast ---
function dPath(x,z){let m=1e9;for(let i=0;i<WP.length-1;i++){const a=WP[i],b=WP[i+1],abx=b.x-a.x,abz=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*abx+(z-a.y)*abz)/(abx*abx+abz*abz))),dx=a.x+abx*t-x,dz=a.y+abz*t-z;m=Math.min(m,dx*dx+dz*dz)}return Math.sqrt(m)}
function ok(x,z,r){if(dPath(x,z)<=.55+r||Math.hypot(x,z)<(r>.35?8.5:3.0)+r)return false;if(Math.hypot(x-PF.x,z-PF.z)<16.2+r)return false;for(const st of ST)if(Math.hypot(x-st.pos.x,z-st.pos.z)<2.9+r)return false;return true}
const occ=new Set(),ck=(i,j)=>i+","+j,CS=.15,X0=-11,Z0=9,NI=Math.round(22/CS),NJ=Math.round(150/CS);
const free=(i,j,a,b)=>{if(i<0||j<0||i+a>NI||j+b>NJ)return false;for(let x=0;x<a;x++)for(let y=0;y<b;y++)if(occ.has(ck(i+x,j+y)))return false;return true},take=(i,j,a,b)=>{for(let x=-1;x<=a;x++)for(let y=-1;y<=b;y++)occ.add(ck(i+x,j+y))};
const AO=[],aoT=ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,"rgba(0,0,0,.9)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)});
const bySize=PR.slice().sort((a,b)=>b.w*b.d-a.w*a.d);
for(const [tier,prob] of [[1.2,.8],[.6,.7],[0,.75]]){const cand=bySize.filter(p=>Math.max(p.w,p.d)>=tier&&(tier===1.2||Math.max(p.w,p.d)<(tier===.6?1.2:.6)));
  for(let i=0;i<NI;i++)for(let j=0;j<NJ;j++){if(rnd()>prob*(tier===0?1:.25))continue;const x0=X0+i*CS,z0=Z0-j*CS,dd=dPath(x0,z0),zn=dd<1.05?0:dd<2.6?1:2;
    let tot=0;for(const p of cand)tot+=p.z[zn];if(!tot)continue;let r=rnd()*tot,p=cand[0];for(const q of cand){r-=q.z[zn];if(r<=0){p=q;break}}
    const rot=(rnd()*4|0),sw=rot%2,a=Math.ceil((sw?p.d:p.w)/CS),b=Math.ceil((sw?p.w:p.d)/CS);if(!free(i,j,a,b))continue;
    const x=x0+a*CS/2,z=z0-b*CS/2;if(!ok(x,z,Math.max(a,b)*CS/2))continue;take(i,j,a,b);
    p.inst.push(M4(x,0,z,rot*Math.PI/2));AO.push(M4(x,.003,z,0,a*CS*1.45,1,b*CS*1.45))}}
for(const p of PR)if(p.inst.length)for(const pt of p.parts){const im=new T.InstancedMesh(pt.g,pt.mat,p.inst.length);p.inst.forEach((m,i)=>im.setMatrixAt(i,m));S.add(im)}
{const im=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:aoT,transparent:true,depthWrite:false}),AO.length);AO.forEach((m,i)=>im.setMatrixAt(i,m));im.renderOrder=-1;S.add(im)}


// fijne banen in het bord tussen alles door
// stofjes in de lucht (diepte)
{const n=1600,g=new T.BufferGeometry(),pp=new Float32Array(n*3);for(let i=0;i<n;i++){pp[i*3]=(rnd()-.5)*16;pp[i*3+1]=rnd()*2.2;pp[i*3+2]=10-rnd()*150}g.setAttribute("position",new T.BufferAttribute(pp,3));
  S.add(new T.Points(g,new T.PointsMaterial({color:PAL.gl,size:.012,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false})))}
// via's
{const vg=new T.TorusGeometry(.045,.018,8,20),im=new T.InstancedMesh(vg,viaM,900),m=new T.Matrix4(),q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0));let n=0;
  while(n<900){const x=(rnd()-.5)*30,z=10-rnd()*150;let near=false;for(let i=0;i<WP.length-1;i++){const a=WP[i],b=WP[i+1],ab=new T.Vector2().subVectors(b,a),t=Math.max(0,Math.min(1,new T.Vector2(x-a.x,z-a.y).dot(ab)/ab.lengthSq()));if(a.clone().addScaledVector(ab,t).distanceTo(new T.Vector2(x,z))<1.7){near=true;break}}
    if(near)continue;m.compose(new T.Vector3(x,.006,z),q,new T.Vector3(1,1,1));im.setMatrixAt(n++,m)}S.add(im)}
{const vg=new T.TorusGeometry(.03,.012,8,16),q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),im=new T.InstancedMesh(vg,viaM,(WP.length-2)*24),m=new T.Matrix4();let c=0;for(let i=1;i<WP.length-1;i++)for(let k=0;k<24;k++){const o=(k%12-5.5)*.13,P=offsetLine(WP,o)[i];m.compose(new T.Vector3(P.x+(k<12?.25:-.25),.006,P.y),q,new T.Vector3(1,1,1));im.setMatrixAt(c++,m)}S.add(im)}
// ===== OPENING: centrale chip met het logo; lichtlijnen waaieren uit als armen =====
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// centrale SoC: soldeerballen, substraat met goud en condensators, afdichtrand, metalen heatspreader (flens + plateau) met lasergravure
{const sT=ctex(1024,1024,(g,w,h)=>{g.fillStyle="#0a1912";g.fillRect(0,0,w,h);noiseF(g,w,h,10);g.strokeStyle="rgba(60,120,90,.25)";g.lineWidth=2;
    for(let k=0;k<120;k++){let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);for(let q=0;q<3;q++){const a=(rnd()*8|0)*Math.PI/4,l=20+rnd()*90;x+=Math.cos(a)*l;y+=Math.sin(a)*l;g.lineTo(x,y)}g.stroke()}
    g.fillStyle="#c9a14e";for(let i=0;i<64;i++){const u=40+i*14.4;g.fillRect(u,8,7,18);g.fillRect(u,h-26,7,18);g.fillRect(8,u,18,7);g.fillRect(w-26,u,18,7)}
    for(const[x,y]of[[50,50],[w-50,h-50],[w-50,50]]){g.beginPath();g.arc(x,y,9,0,7);g.fill();g.strokeStyle="#c9a14e";g.beginPath();g.arc(x,y,16,0,7);g.stroke()}
    g.fillStyle="rgba(230,232,236,.55)";g.font="20px monospace";g.fillText("A6-ISP SUBSTRATE  8L  HDI",60,h-48);g.fillText("2611  KR",w-170,h-48);g.beginPath();g.moveTo(40,40);g.lineTo(80,40);g.lineTo(40,80);g.fill()});
  const sub=new T.Mesh(RBX(3.8,.06,3.8,.012),new T.MeshPhysicalMaterial({map:sT,roughness:.45,clearcoat:.7,clearcoatRoughness:.2}));sub.position.y=.09;S.add(sub);
  const B=[];for(let i=0;i<34;i++)for(const s of[-1,1]){const u=-1.8+.05+i*(3.5/33);B.push([new T.SphereGeometry(.035,10,8),M4(u,.035,s*1.82)],[new T.SphereGeometry(.035,10,8),M4(s*1.82,.035,u)])}
  S.add(new T.Mesh(MG(B),M.tin));
  const CB=[],CE=[];for(let s=0;s<4;s++){const R=new T.Matrix4().makeRotationY(s*Math.PI/2);for(let r=0;r<2;r++)for(let i=0;i<14;i++){const u=-1.3+i*.2+(r?.1:0),z=1.55+r*.15;
      if(rnd()<.15)continue;CB.push([new T.BoxGeometry(.06,.05,.1),new T.Matrix4().multiplyMatrices(R,M4(u,.145,z))]);for(const e of[-1,1])CE.push([RBX(.02,.052,.1,.008),new T.Matrix4().multiplyMatrices(R,M4(u+e*.04,.146,z))])}}
  S.add(new T.Mesh(MG(CB),M.mlcc));S.add(new T.Mesh(MG(CE),M.tin));
  const seal=new T.Mesh(RBX(2.98,.02,2.98,.008),new T.MeshStandardMaterial({color:0x111214,roughness:.9}));seal.position.y=.13;S.add(seal);
  const radial=ctex(1024,1024,(g,w,h)=>{g.fillStyle="#7f7f7f";g.fillRect(0,0,w,h);for(let i=0;i<1600;i++){g.strokeStyle="rgba("+(rnd()<.5?"255,255,255":"0,0,0")+","+rnd()*.1+")";g.lineWidth=rnd()*1.5;g.beginPath();g.arc(w/2,h/2,rnd()*w*.72,0,7);g.stroke()}},{lin:1});
  const ihsM=new T.MeshPhysicalMaterial({color:0x1d1f23,metalness:1,roughness:.42,envMapIntensity:.5,roughnessMap:radial,clearcoat:.15});
  const fl=new T.Mesh(RBX(2.9,.06,2.9,.1,4),ihsM);fl.position.y=.165;S.add(fl);const pl=new T.Mesh(RBX(2.45,.09,2.45,.05,4),ihsM);pl.position.y=.225;S.add(pl);
  // lasergravure: teksten, hoekmarkering, datamatrix
  const mk=ctex(1024,1024,(g,w,h)=>{g.fillStyle="rgba(150,158,170,.42)";g.font="600 44px Helvetica, Arial";g.fillText("OSMO ACTION 6",70,140);g.font="30px monospace";g.fillText("A6-ISP  X1   7nm",70,190);
    g.fillText("2611 · TW · 4K120",70,h-110);g.fillText("e4  LOT 26-11-B",70,h-70);g.beginPath();g.moveTo(w-70,70);g.lineTo(w-150,70);g.lineTo(w-70,150);g.fill();
    for(let i=0;i<14;i++)for(let j=0;j<14;j++)if(i===0||j===13||(rnd()<.5&&i<13&&j>0))g.fillRect(w-230+i*11,h-230+j*11,10,10);
    g.strokeStyle="rgba(190,198,210,.25)";g.lineWidth=3;g.strokeRect(40,40,w-80,h-80)});
  const mkP=new T.Mesh(new T.PlaneGeometry(2.4,2.4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:mk,transparent:true,depthWrite:false,color:0x000000}));mkP.position.y=.2705;S.add(mkP);window.__mk=mkP}const mkP=window.__mk;
const logoTex=new T.TextureLoader().load(o.logo||"logo_mask.png");logoTex.encoding=T.sRGBEncoding;logoTex.anisotropy=8;
// gegraveerde (donkere) logo-uitsparing met daarin het gloeiende logo
const logoE=new T.Mesh(new T.PlaneGeometry(1.86,1.86*288/481).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:logoTex,transparent:true,depthWrite:false,color:0x000000,opacity:.85}));logoE.position.set(.012,.2708,.012);logoE.renderOrder=1;S.add(logoE);
const logoM=new T.MeshBasicMaterial({map:logoTex,transparent:true,depthWrite:false,color:0x000000});
const logo=new T.Mesh(new T.PlaneGeometry(1.8,1.8*288/481).rotateX(-Math.PI/2),logoM);logo.position.y=.2712;logo.renderOrder=2;S.add(logo);
const logoGl={material:{color:new T.Color()}};
const chipL=new T.PointLight(PAL.gl,0,7,2);chipL.position.set(0,.8,0);S.add(chipL);
// waaier: canvas met R = baan, G = afstand langs de baan (voor de groei-animatie)
const FN=LOW?2048:4096,FS=28,fc=document.createElement("canvas");fc.width=fc.height=FN;
{const g=fc.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,FN,FN);g.lineCap="round";const SM=14,px=v=>(v/FS+.5)*FN;
  function tr(P,w){let s=0;g.lineWidth=w;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/.06));
      for(let k=0;k<n;k++){const f0=k/n,f1=(k+1)/n,v=Math.min(255,Math.round(255*(s+L*f0)/SM));g.strokeStyle="rgb(255,"+v+",0)";g.beginPath();g.moveTo(px(a[0]+(b[0]-a[0])*f0),px(a[1]+(b[1]-a[1])*f0));g.lineTo(px(a[0]+(b[0]-a[0])*f1),px(a[1]+(b[1]-a[1])*f1));g.stroke()}s+=L}
    const e=P[P.length-1],v=Math.min(255,Math.round(255*s/SM));g.fillStyle="rgb(255,"+v+",0)";g.beginPath();g.arc(px(e[0]),px(e[1]),w*1.9,0,7);g.fill();g.fillStyle="#000";g.beginPath();g.arc(px(e[0]),px(e[1]),w*.8,0,7);g.fill()}
  for(let sd2=0;sd2<4;sd2++){const o=[[0,-1],[1,0],[0,1],[-1,0]][sd2],tt=[-o[1],o[0]],P=(r,u)=>[o[0]*r+tt[0]*u,o[1]*r+tt[1]*u];
    for(const cg of[-1.05,-.35,.35,1.05]){if(sd2===0&&Math.abs(cg)<.5)continue;const n=7;
      for(let i=0;i<n;i++){const pin=cg*.95+(i-(n-1)/2)*.09,u1=cg*2.6+(i-(n-1)/2)*.15,r0=1.95,r1=r0+.35+Math.abs(cg)*.1+(cg>0?(n-1-i):i)*.05,r2=r1+Math.abs(u1-pin),
          u2=u1+Math.sign(cg)*(1.2+rnd()*.6),r3=r2+1.2+rnd()*2.2,r4=r3+Math.abs(u2-u1),r5=r4+1+rnd()*5;
        const pts=[P(r0,pin),P(r1,pin),P(r2,u1),P(r3,u1)];if(rnd()<.75)pts.push(P(r4,u2),P(r5,u2));tr(pts,5.5+rnd()*1.5)}}}
  // diagonale armen uit de hoeken
  for(let c=0;c<4;c++){const a=Math.PI/4+c*Math.PI/2,o=[Math.cos(a),Math.sin(a)],tt=[-o[1],o[0]];for(let i=0;i<6;i++){const u=(i-2.5)*.12,b=[o[0]*2.3+tt[0]*u,o[1]*2.3+tt[1]*u],L=2+rnd()*6;tr([[b[0]*.78,b[1]*.78],b,[b[0]+o[0]*L,b[1]+o[1]*L]],5)}}}
const ftx=new T.CanvasTexture(fc);ftx.anisotropy=8;
const fanM=new T.ShaderMaterial({uniforms:{map:{value:ftx},uP:{value:0},uT:U.uT,uCol:{value:new T.Color(PAL.gl)}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform sampler2D map;uniform float uP;uniform float uT;uniform vec3 uCol;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);float m=c.r;if(m<.004)discard;float f=c.g/max(c.r,.004);float lit=smoothstep(uP+.004,uP-.004,f);float hd=exp(-pow((uP-f)/.018,2.))*step(uP,.995);float pu=exp(-pow((fract(f*2.2-uT*.35)-.5)*14.,2.));gl_FragColor=vec4(uCol*m*(lit*(.5+.9*pu)+hd*4.),1.);}"});
const fan=new T.Mesh(new T.PlaneGeometry(FS,FS).rotateX(-Math.PI/2),fanM);fan.position.y=.006;S.add(fan);
// ===== STATIONS: onderdeel bouwt op uit het bord + hologram met tekst =====
const P2=A6P2(T,R);
const SPECS={lens:["Lens","f/2.0 tot f/4.0","Het eerste meebewegende diafragma in een DJI-actiecamera. 155° beeldhoek.","A6 / 01  OPTICS"],
  sensor:["Sensor","1/1.1 inch","Vierkante sensor met pixels van 2,4 μm en tot 13,5 stops dynamisch bereik.","A6 / 02  IMAGING"],
  battery:["Batterij","1950 mAh","Tot 240 minuten filmen. Werkt van -20 °C tot 45 °C.","A6 / 03  POWER"],
  screen:["Schermen","1,46″ + 2,5″","Een scherm voor en achter, allebei tot 800 nits.","A6 / 04  DISPLAY"],
  sd:["Opslag","50 GB + 128 GB","50 GB vrij van de 64 GB aan boord, plus de SanDisk microSD van 128 GB. Uit te breiden tot 1 TB.","A6 / 05  STORAGE"]};
const FONT='Inter, "Helvetica Neue", Helvetica, Arial, sans-serif';
function holo(L){const W=2048,H=1024,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),col="#9fd4ff";
  // paneel: zachte vulling, dunne rand, hoekhaken, maatstreepjes
  const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,"rgba(60,140,255,.07)");gr.addColorStop(1,"rgba(60,140,255,.015)");g.fillStyle=gr;g.fillRect(24,24,W-48,H-48);
  g.strokeStyle=col;g.globalAlpha=.35;g.lineWidth=3;g.strokeRect(24,24,W-48,H-48);g.globalAlpha=1;g.lineWidth=9;
  for(const[x,y,sx,sy]of[[24,24,1,1],[W-24,24,-1,1],[24,H-24,1,-1],[W-24,H-24,-1,-1]]){g.beginPath();g.moveTo(x,y+sy*110);g.lineTo(x,y);g.lineTo(x+sx*110,y);g.stroke()}
  g.fillStyle=col;g.globalAlpha=.5;for(let i=0;i<40;i++)g.fillRect(W-80,90+i*21,i%5?14:30,3);g.globalAlpha=1;
  const tx=(s,x,y,f,a=1,blur=18)=>{g.font=f;g.globalAlpha=a*.55;g.shadowColor="rgba(80,170,255,1)";g.shadowBlur=blur;g.fillText(s,x,y);g.shadowBlur=0;g.globalAlpha=a;g.fillText(s,x,y);g.globalAlpha=1};
  g.fillStyle=col;tx(L[0].toUpperCase().split("").join(" "),110,190,"500 44px "+FONT,.75,8);
  g.fillStyle="#eef7ff";tx(L[1],104,400,"300 200px "+FONT,1,30);
  g.fillStyle=col;g.globalAlpha=.8;g.fillRect(110,450,520,6);g.fillRect(650,450,60,6);g.globalAlpha=1;
  g.fillStyle="#c9e6ff";g.font="300 62px "+FONT;let line="",y=580;for(const w of L[2].split(" ")){const tst=line?line+" "+w:w;if(g.measureText(tst).width>1650){tx(line,110,y,"300 62px "+FONT,.9,10);line=w;y+=86}else line=tst}tx(line,110,y,"300 62px "+FONT,.9,10);
  g.fillStyle=col;tx(L[3],110,H-90,"500 34px monospace",.6,6);tx("SCAN  ▮▮▮▮▮▮▮▯  OK",W-620,H-90,"500 34px monospace",.6,6);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const holoV="varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const holoF="uniform sampler2D map;uniform float uO;uniform float uRev;uniform float uT;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);float rev=smoothstep(uRev,uRev-.04,vUv.x);float edge=exp(-pow((vUv.x-uRev)/.012,2.))*step(uRev,1.);"+
  "float scan=.88+.12*sin(vUv.y*900.+uT*6.);float band=exp(-pow((vUv.y-fract(uT*.35))*14.,2.))*.35;vec3 col=c.rgb*(scan+band)*rev+vec3(.45,.75,1.)*edge*.9*step(.02,vUv.y)*step(vUv.y,.98);gl_FragColor=vec4(col*uO*.62,1.);}";
for(const st of ST){const o=st.kind==="screen"?P2.screen(5.7,3.3,.06):P2[st.kind](),G=new T.Group();G.add(o);{const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());o.position.sub(c);G.scale.setScalar(2.05/Math.max(sz.x,sz.y,sz.z))}
  o.userData.aperture&&o.userData.aperture(.4);
  const H=new T.Group();H.add(G);H.position.copy(st.pos);H.rotation.y=st.side*.9;S.add(H);st.H=H;
  st.clip=new T.Plane(new T.Vector3(0,-1,0),0);o.traverse(m=>{if(m.isMesh){m.material=Array.isArray(m.material)?m.material.map(x=>x.clone()):m.material.clone();[].concat(m.material).forEach(x=>{x.clippingPlanes=[st.clip]})}});
  st.cut=new T.Mesh(new T.RingGeometry(0,1.35,64),new T.MeshBasicMaterial({color:PAL.em,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));st.cut.rotation.x=-Math.PI/2;S.add(st.cut);
  st.pad=new T.Mesh(new T.RingGeometry(1.55,1.72,96),new T.MeshStandardMaterial({color:PAL.ring,metalness:1,roughness:.3,emissive:PAL.em,emissiveIntensity:0}));st.pad.rotation.x=-Math.PI/2;st.pad.position.set(st.pos.x,.008,st.pos.z);S.add(st.pad);
  st.L=new T.PointLight(PAL.gl,0,6,2);st.L.position.set(st.pos.x,.4,st.pos.z);S.add(st.L);
  const hm=new T.ShaderMaterial({uniforms:{map:{value:holo(SPECS[st.kind])},uO:{value:0},uRev:{value:0},uT:U.uT},vertexShader:holoV,fragmentShader:holoF,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
  const hp=new T.Mesh(new T.PlaneGeometry(2.4,1.2),hm);hp.position.set(st.pos.x-st.side*1.05,1.4,st.pos.z-2.7);S.add(hp);st.hp=hp;{const bd=new T.Mesh(new T.PlaneGeometry(2.36,1.16),new T.MeshBasicMaterial({color:0x01040a,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));bd.position.z=-.01;bd.renderOrder=-1;hp.add(bd);st.bd=bd}hp.renderOrder=2;
  // verbindingslijn van het onderdeel naar de hoek van het hologram
  const lg=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(),new T.Vector3()]);st.ln=new T.Line(lg,new T.LineBasicMaterial({color:PAL.gl,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));S.add(st.ln);
  st.tgt=st.pos.clone().lerp(hp.position,.4);st.tgt.y=.85}
// ===== FINALE: centrale hub; een ronde toren in drie lagen (zoals een taart) schuift omhoog, elke laag draait;
// zachte lichtdeeltjes stromen over de vloer naar de toren, klimmen in spiralen langs de zuilen omhoog en vloeien bovenaan samen tot de camera =====
const floorClip=new T.Plane(new T.Vector3(0,1,0),0);
const cl2=m=>{const c=m.clone();c.clippingPlanes=[floorClip];return c};
const glowC=new T.Color(PAL.em).multiplyScalar(2.2);
// één materiaaltaal: donker geborsteld gunmetal, staal, ijzer, blauwe lichtlijnen
const TM={body:cl2(new T.MeshPhysicalMaterial({color:0x121418,metalness:.8,roughness:.36,roughnessMap:brushed,clearcoat:.3,clearcoatRoughness:.35})),
  steel:cl2(new T.MeshStandardMaterial({color:0x7d838c,metalness:1,roughness:.3,roughnessMap:brushed})),
  iron:cl2(new T.MeshStandardMaterial({color:0x26282c,metalness:.9,roughness:.48,roughnessMap:rNoise})),
  dark:cl2(new T.MeshStandardMaterial({color:0x07080a,metalness:.5,roughness:.6})),
  glow:cl2(new T.MeshBasicMaterial({color:glowC})),glowS:cl2(new T.MeshBasicMaterial({color:glowC.clone().multiplyScalar(.55)}))};
const lathe=(pts,seg=128)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg);
function tier(R,h,k){const LS=new Map(),add=(m,g,x=new T.Matrix4())=>{if(!LS.has(m))LS.set(m,[]);LS.get(m).push([g,x])};
  const Rc=R-.3;
  // sokkel: getrapt profiel met afgeschuinde randen
  add(TM.steel,lathe([[0,0],[R+.3,0],[R+.32,.03],[R+.32,.09],[R+.26,.12],[R+.2,.12],[R+.2,.2],[R+.14,.24],[Rc,.24]]));
  // kern: donkere trommel met verlichte sleuven
  add(TM.body,lathe([[Rc,.22],[Rc,h-.26]],96));
  for(let y=.5;y<h-.4;y+=.34)add(TM.glowS,new T.TorusGeometry(Rc+.005,.012,6,128),M4(0,y,0,0,1,1,1,Math.PI/2));
  // zuilen rondom: voet, kanneluren (geribde schacht), kapiteel
  const N=Math.max(12,Math.round(2*Math.PI*R/.42)),col=lathe([[0,0],[.1,0],[.1,.035],[.085,.05],[.07,.07],[.065,.1],[.065,h-.62],[.07,h-.6],[.09,h-.57],[.1,h-.55],[.1,h-.52],[0,h-.52]],18);
  for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2,x=Math.sin(a)*R,z=Math.cos(a)*R;add(TM.steel,col,M4(x,.24,z,a));
    // ijzeren staven tussen de zuilen (twee verticale per vak), en een lichtstrip in de kern achter elk vak
    for(const f of[.33,.66]){const b=(i+f)/N*Math.PI*2;add(TM.iron,new T.CylinderGeometry(.014,.014,h-.78,8),M4(Math.sin(b)*(R-.04),h/2-.02,Math.cos(b)*(R-.04)))}
    const c=i/N*Math.PI*2;add(TM.glow,new T.BoxGeometry(.022,h-1.1,.01),M4(Math.sin(c)*(Rc+.012),h/2-.03,Math.cos(c)*(Rc+.012),c))}
  // horizontale ijzeren ringbanden
  for(const y of[.42,h*.5,h-.48])add(TM.iron,new T.TorusGeometry(R-.04,.022,8,160),M4(0,y,0,0,1,1,1,Math.PI/2));
  // kroonlijst met tandlijst en bouten, bovenplaat met groeven en een lichtring waar de volgende laag uitkomt
  add(TM.steel,lathe([[Rc,h-.28],[R+.16,h-.28],[R+.2,h-.24],[R+.2,h-.16],[R+.26,h-.13],[R+.3,h-.08],[R+.3,h-.02],[R+.26,h],[R*.0,h]]));
  const nd=Math.round(2*Math.PI*(R+.17)/.09);for(let i=0;i<nd;i++){const a=i/nd*Math.PI*2;add(TM.iron,new T.BoxGeometry(.045,.05,.05),M4(Math.sin(a)*(R+.21),h-.2,Math.cos(a)*(R+.21),a))}
  const nb=Math.round(N*1.5);for(let i=0;i<nb;i++){const a=i/nb*Math.PI*2;add(TM.iron,new T.CylinderGeometry(.025,.025,.03,6),M4(Math.sin(a)*(R+.14),h+.005,Math.cos(a)*(R+.14)))}
  for(const r of[R*.92,R*.78,R*.6])add(TM.dark,new T.TorusGeometry(r,.012,6,160),M4(0,h+.002,0,0,1,1,1,Math.PI/2));
  add(TM.glow,new T.TorusGeometry(R*.68,.018,8,160),M4(0,h+.006,0,0,1,1,1,Math.PI/2));add(TM.glow,new T.TorusGeometry(R+.205,.012,6,180),M4(0,h-.13,0,0,1,1,1,Math.PI/2));
  const G=new T.Group();LS.forEach((l,m)=>G.add(new T.Mesh(MG(l),m)));G.userData={R,h};return G}
const TW=[[2.6,4.3],[2.0,3.7],[1.45,3.1]].map(([R,h],k)=>{const g=tier(R,h,k);g.position.set(PF.x,-h-.2,PF.z);g.visible=false;S.add(g);return g});
const TOP=TW[0].userData.h+TW[1].userData.h+TW[2].userData.h+.04;
// hub: banen die naar het midden lopen, ringen, via-krans, zuilenrij van hoge condensators, lichtkader rond de opening
{const hm=trMat(.9);for(let i=0;i<40;i++){const a=i/40*Math.PI*2,d=(i%2?1:-1)*.12,P=[[17,a],[8.6,a],[7.8,a+d],[3.3,a+d]].map(([r,b])=>new T.Vector2(PF.x+Math.sin(b)*r,PF.z+Math.cos(b)*r));S.add(ribbon(P,.06,.004,0,hm,i*1.7))}}
const fpad=[3.4,5.0,6.6].map((r,i)=>{const m=new T.Mesh(new T.RingGeometry(r,r+.06+i*.03,180),new T.MeshStandardMaterial({color:PAL.ring,metalness:1,roughness:.3,emissive:PAL.em,emissiveIntensity:0}));m.rotation.x=-Math.PI/2;m.position.set(PF.x,.008,PF.z);S.add(m);return m});
{const vg=new T.TorusGeometry(.05,.02,8,20),q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),im=new T.InstancedMesh(vg,viaM,72),m=new T.Matrix4();for(let i=0;i<72;i++){const a=i/72*Math.PI*2;m.compose(new T.Vector3(PF.x+Math.sin(a)*5.8,.008,PF.z+Math.cos(a)*5.8),q,new T.Vector3(1,1,1));im.setMatrixAt(i,m)}S.add(im)}
{const cols=PR.filter(p=>p.name==="elco"&&p.h>1.5),hs=PR.filter(p=>p.name==="hsink"&&p.h>1.5);for(const[list,off]of[[cols,0],[hs,.5]]){const pm=list.map(()=>[]);for(let i=0;i<14;i++){const a=(i+off)/14*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.5)continue;pm[i%list.length].push(M4(PF.x+Math.sin(a)*15.2,0,PF.z+Math.cos(a)*15.2,a))}
  list.forEach((p,k)=>{if(pm[k].length)for(const pt of p.parts){const im=new T.InstancedMesh(pt.g,pt.mat,pm[k].length);pm[k].forEach((m,i)=>im.setMatrixAt(i,m));S.add(im)}})}}
// de camera bovenop de toren
const fin=P2.camera(),FG=new T.Group();FG.add(fin);{const b=new T.Box3().setFromObject(fin),c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());fin.position.sub(c);const k=2.7/Math.max(sz.x,sz.y,sz.z);FG.scale.setScalar(k);FG.userData.h=sz.y*k}
fin.traverse(m=>{if(m.userData&&m.userData.aperture)m.userData.aperture(.35)});
const FH=new T.Group();FH.add(FG);FH.position.set(PF.x,TOP+FG.userData.h/2+.3,PF.z);S.add(FH);
const fclip=new T.Plane(new T.Vector3(0,-1,0),0);fin.traverse(m=>{if(m.isMesh){m.material=Array.isArray(m.material)?m.material.map(x=>x.clone()):m.material.clone();[].concat(m.material).forEach(x=>{x.clippingPlanes=[fclip]})}});
// blokjes: de camera wordt uit blokjes opgebouwd (onregelmatig, met reliëf), daarna golft hij van pixels naar echt
const VS=LOW?.11:.085,VX=[],hsh=(a,b,c)=>{const x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)};
{FH.updateMatrixWorld(true);const inv=FH.matrixWorld.clone().invert(),tris=[];let A=0;const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3();
  fin.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,p=g.attributes.position,ix=g.index,Mx=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),n=ix?ix.count/3:p.count/3;
    for(let i=0;i<n;i++){const a=ix?ix.getX(i*3):i*3,b=ix?ix.getX(i*3+1):i*3+1,c=ix?ix.getX(i*3+2):i*3+2;va.fromBufferAttribute(p,a).applyMatrix4(Mx);vb.fromBufferAttribute(p,b).applyMatrix4(Mx);vc.fromBufferAttribute(p,c).applyMatrix4(Mx);
      const nn=new T.Vector3().crossVectors(e1.subVectors(vb,va),e2.subVectors(vc,va)),ar=nn.length()/2;if(ar<1e-7)continue;A+=ar;tris.push([A,va.clone(),vb.clone(),vc.clone(),nn.normalize()])}});
  const mp=new Map(),NS=LOW?30000:70000,q=new T.Vector3();
  for(let i=0;i<NS;i++){const r=rnd()*A;let lo=0,hi=tris.length-1;while(lo<hi){const m=(lo+hi)>>1;if(tris[m][0]<r)lo=m+1;else hi=m}const[,a,b,c,nn]=tris[lo];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}
    q.copy(a).addScaledVector(e1.subVectors(b,a),u).addScaledVector(e2.subVectors(c,a),v);const I=Math.floor(q.x/VS),J=Math.floor(q.y/VS),K=Math.floor(q.z/VS),key=I+","+J+","+K;
    let o=mp.get(key);if(!o){o={c:new T.Vector3((I+.5)*VS,(J+.5)*VS,(K+.5)*VS),n:new T.Vector3(),I,J,K};mp.set(key,o)}o.n.x+=Math.abs(nn.x);o.n.y+=Math.abs(nn.y);o.n.z+=Math.abs(nn.z)}
  const bb=new T.Box3();for(const o of mp.values())bb.expandByPoint(o.c);const bc=bb.getCenter(new T.Vector3()),bs=bb.getSize(new T.Vector3());
  for(const o of mp.values()){const n=o.n,ax=n.x>=n.y&&n.x>=n.z?0:n.y>=n.z?1:2,d=o.c.getComponent(ax)-bc.getComponent(ax);o.ax=ax;o.sg=d>=0?1:-1;
    // reliëf: blokjes in trosjes steken verder uit, een paar heel ver
    const hc=hsh(Math.floor(o.I/3),Math.floor(o.J/3),Math.floor(o.K/3)),r=rnd();o.ext=Math.pow(hc,4)*3.2+(r>.9?(r-.9)*14:r*.35);
    // opbouw van onder naar boven, maar met een grillige rand: sommige kolommen lopen ver voor
    const hk=hsh(Math.floor(o.I/2),7.3,Math.floor(o.K/2));o.d=Math.max(0,Math.min(1,(o.c.y-bb.min.y)/bs.y*.8+hk*hk*.34-.14+rnd()*.05))*3.0;VX.push(o)}}
let ymin=1e9,ymax=-1e9;for(const o of VX){ymin=Math.min(ymin,o.c.y);ymax=Math.max(ymax,o.c.y)}
const NV=VX.length,vxG=new T.BoxGeometry(1,1,1),vGl=new Float32Array(NV*3);vxG.setAttribute("aGl",new T.InstancedBufferAttribute(vGl,3).setUsage(T.DynamicDrawUsage));
const vxM=new T.MeshStandardMaterial({color:0x14171c,metalness:.7,roughness:.32});
vxM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 aGl;varying vec3 vGl;varying vec2 vQ;").replace("#include <begin_vertex>","#include <begin_vertex>\nvGl=aGl;vQ=uv;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vGl;varying vec2 vQ;").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n{vec2 e=abs(vQ-.5)*2.;float ed=smoothstep(.74,.96,max(e.x,e.y));diffuseColor.rgb*=1.-ed*.45;totalEmissiveRadiance+=vGl*(.18+ed*2.4);}")};
const VXI=new T.InstancedMesh(vxG,vxM,NV);VXI.frustumCulled=false;VXI.instanceMatrix.setUsage(T.DynamicDrawUsage);FH.add(VXI);
const vm=new T.Matrix4(),vp=new T.Vector3(),vsc=new T.Vector3(),vq=new T.Quaternion(),vC=new T.Color(PAL.gl).lerp(new T.Color(0xffffff),.25),dW=new T.Vector3(),dL=new T.Vector3(),iq=new T.Quaternion();
// ronde opening in de vloer
const hole=new T.Group();{const rg=new T.Mesh(new T.RingGeometry(2.95,3.02,160).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:glowC.clone()}));rg.position.y=.007;hole.add(rg);
  const dk=new T.Mesh(new T.CircleGeometry(2.95,96).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0}));dk.position.y=.005;hole.add(dk);hole.userData.dk=dk;hole.userData.rg=rg}hole.position.set(PF.x,0,PF.z);S.add(hole);
// lichtstroom: elk deeltje volgt een vaste stroomlijn (vloer -> spiraal langs de toren omhoog -> naar zijn plek op de camera)
const NP=LOW?3500:9000,TRL=3;
// elk blokje krijgt een hoofddeeltje dat aankomt op het moment dat het blokje verschijnt; extra deeltjes stromen er net voor binnen
const PB=[];for(let i=0;i<NP;i++){const v=VX[i%NV],du=2.6+rnd()*.5,lane=(i%64)/64*Math.PI*2+(rnd()-.5)*.05,p=v.c.clone();p.setComponent(v.ax,p.getComponent(v.ax)+v.sg*VS*v.ext);
  const b={p,lane,tw:1.4+rnd()*.5,d:i<NV?v.d:Math.max(0,v.d-rnd()*.7),du,ro:7.5+rnd()*1.5,jr:(rnd()-.5)*.12,sz:.7+rnd()*.6};if(i<NV)v.tp=v.d+du;PB.push(b)}
for(let i=NP;i<NV;i++)VX[i].tp=VX[i].d+2.75;
const radAt=y=>{let yb=0;for(let k=0;k<3;k++){const h=TW[k].userData.h;if(y<yb+h+.02)return TW[k].userData.R+.38;yb+=h+.02}return TW[2].userData.R+.38};
const pv=new T.Vector3(),pw=new T.Vector3();
function flowPos(b,u,out){// u in [0,1]
  const tgt=pw.copy(b.p).applyMatrix4(FH.matrixWorld);
  if(u<.18){const x=u/.18,r=b.ro+(radAt(0)-b.ro)*x;out.set(PF.x+Math.sin(b.lane)*r,.05,PF.z+Math.cos(b.lane)*r);return}
  if(u<.78){const x=(u-.18)/.6,y=.05+x*(TOP+.1),a=b.lane+b.tw*x*Math.PI,r=radAt(y)+b.jr;out.set(PF.x+Math.sin(a)*r,y,PF.z+Math.cos(a)*r);return}
  const x=(u-.78)/.22,e=x*x*(3-2*x),a=b.lane+b.tw*Math.PI,r0=radAt(TOP)+b.jr;const p0x=PF.x+Math.sin(a)*r0,p0z=PF.z+Math.cos(a)*r0,cy=TOP+.9;
  // kwadratische boog: van de rand van de toren omhoog en naar binnen, naar het doelpunt
  const q=1-e;out.set(q*q*p0x+2*q*e*(p0x*.4+tgt.x*.6)+e*e*tgt.x,q*q*(TOP+.1)+2*q*e*cy+e*e*tgt.y,q*q*p0z+2*q*e*(p0z*.4+tgt.z*.6)+e*e*tgt.z)}
const pGeo=new T.BufferGeometry(),pPos=new Float32Array(NP*TRL*3),pA=new Float32Array(NP*TRL),pS=new Float32Array(NP*TRL);
pGeo.setAttribute("position",new T.BufferAttribute(pPos,3).setUsage(T.DynamicDrawUsage));pGeo.setAttribute("aA",new T.BufferAttribute(pA,1).setUsage(T.DynamicDrawUsage));pGeo.setAttribute("aS",new T.BufferAttribute(pS,1));
for(let i=0;i<NP;i++)for(let k=0;k<TRL;k++)pS[i*TRL+k]=PB[i].sz*(1-k*.28);
const pMat=new T.ShaderMaterial({uniforms:{uC:{value:new T.Color(PAL.gl).lerp(new T.Color(0xffffff),.35)},uPx:{value:R.getPixelRatio()}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:"attribute float aA;attribute float aS;uniform float uPx;varying float vA;void main(){vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*uPx*34./max(.5,-mv.z);gl_Position=projectionMatrix*mv;}",
  fragmentShader:"uniform vec3 uC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=exp(-r*r*18.)+exp(-r*r*120.)*.8;if(vA<=0.||a<.01)discard;gl_FragColor=vec4(uC*a*vA*2.3,1.);}"});
const parts=new T.Points(pGeo,pMat);parts.frustumCulled=false;S.add(parts);
const fL=new T.PointLight(PAL.gl,0,10,2);fL.position.set(PF.x,TOP+3.2,PF.z+1.5);S.add(fL);const fK=new T.SpotLight(0xffffff,0,26,.45,.6,1.5);fK.position.set(PF.x-5,TOP+7,PF.z+6);fK.target.position.copy(FH.position);S.add(fK,fK.target);
// ---- post: bloom + (desktop) scherptediepte + radiale onthulling ----
const comp=new T.EffectComposer(R);comp.addPass(new T.RenderPass(S,C));
const bloom=new T.UnrealBloomPass(new T.Vector2(W0,H0),.75,.45,.88);comp.addPass(bloom);
const bok=(!LOW&&T.BokehPass)?new T.BokehPass(S,C,{focus:3,aperture:.006,maxblur:.008,width:W0,height:H0}):null;if(bok)comp.addPass(bok);
const unv=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uRad:{value:0},uFin:{value:0},uAsp:{value:W0/H0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform sampler2D tDiffuse;uniform float uRad;uniform float uFin;uniform float uAsp;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);c.rgb*=1.-uFin*.72*smoothstep(.42,.0,vUv.y);vec2 d=(vUv-.5)*vec2(uAsp,1.);float r=length(d);c.rgb*=smoothstep(uRad,uRad-.25,r);gl_FragColor=c;}"});comp.addPass(unv);
// ---- tempo: s(t) door snelheid te integreren; stil bij het logo, snel in de slalom, slow-mo bij elk station, afremmen op het plein ----
const VF=8.2;
function vel(t,s){let v=(2.4+(VF-2.4)*ss(5,10,s))*ss(1.6,3.0,t);for(const st of ST)v*=1-.92*Math.exp(-Math.pow((s-st.sc)/2.4,2));return v*Math.min(1,Math.max(.04,(TOT-s)/7))}
const TMAX=80,STB=[];{let s=0;for(let i=0;i<=TMAX*240;i++){STB.push(s);s=Math.min(TOT,s+vel(i/240,s)/240)}}
function sAt(t){const i=Math.min(STB.length-2,Math.max(0,t*240)),i0=Math.floor(i);return STB[i0]+(STB[i0+1]-STB[i0])*(i-i0)}
const TA=STB.findIndex(v=>v>=TOT-.8)/240,SPI1=TA+9.4,SPA=7.2,TR=[TA-.4,TA+.5,TA+1.3],RD=[1.0,.9,.9],TD=[-1,1,-1],LOCK=TA+7,TC0=TA+3.0,FROT=-SPA+.55,WV0=TA+9.4,WV1=TA+11.6,CAP0=TA+10.7,OUT0=TA+13.7,END=OUT0+2.1;
function cp(s){return at(s-.55).add(at(s).multiplyScalar(2)).add(at(s+.55)).multiplyScalar(.25)}
const qTop=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2+.001,0,0,"YXZ")),tmpQ=new T.Quaternion(),oP=new T.Vector3(),oL=new T.Vector3();
function frame(t){U.uT.value=t;
  const s=sAt(t),p=cp(s),tl=ss(1.6,4.6,t);
  // logo: licht op, één puls, blijft zacht gloeien
  const li=ss(.15,.9,t)*.75+2.4*Math.exp(-Math.pow((t-1.25)/.2,2));logoM.color.setScalar(.3+li*2.4);
  {const lr=ss(1.3,3.4,t);key.intensity=.55*lr;rimL.intensity=.6*lr;hemi.intensity=.12*lr;mkP.material.color.setScalar(.15+.85*ss(.6,1.6,t))}
  unv.uniforms.uFin.value=ss(CAP0-.8,CAP0+.4,t);unv.uniforms.uRad.value=.33+ss(1.4,4.2,t)*1.4;fanM.uniforms.uP.value=Math.pow(ss(1.25,4.2,t),.85);U.uR.value=t<1.3?0:1.6+ss(1.3,4.2,t)*9+Math.max(0,t-3)*9;
  const h=.24+(7.2-.24)*Math.pow(1-ss(1.6,4.8,t),1.25)+.03*Math.sin(t*1.3)-.5*ss(0,1.6,t)*(1-tl);
  C.position.set(p.x,h,p.y);const F=cp(s+2.6),tgt=new T.Vector3(F.x,.14,F.y);
  let wl=0,sL=null;for(const st of ST){const w=Math.exp(-Math.pow((s-st.sc-.4)/1.9,2));if(w>wl){wl=w;sL=st}}if(sL)tgt.lerp(sL.tgt,ss(0,1,wl)*.8);
  C.up.set(0,1,0);C.lookAt(tgt);
  {const a=cp(s+.8),b=cp(s+2.2),d1=new T.Vector2().subVectors(a,p),d2=new T.Vector2().subVectors(b,a);C.rotateZ(-(d1.x*d2.y-d1.y*d2.x)*.09*tl+Math.sin(t*.7)*.01)}
  if(tl<1){tmpQ.copy(C.quaternion);C.quaternion.copy(qTop).slerp(tmpQ,tl)}
  // finale: van de vlucht naar een spiraal rond de toren, omhoog; eerst naar boven kijken naar de kubusjes, dan de camera op ooghoogte
  const fo=ss(TA-1.3,TA+.5,t);let fu=0;if(fo>0){fu=ss(TA-.9,SPI1,t);const a=-fu*SPA,r=9.2-ss(0,.5,fu)*1.0-3.4*ss(.8,1,fu),y=.45+TOP*.62*ss(.05,.72,fu)+(FH.position.y-.25-.45-TOP*.62)*ss(.76,1,fu);
    oP.set(PF.x+Math.sin(a)*r,y,PF.z+Math.cos(a)*r);oL.set(PF.x,y+.9+(FH.position.y-.15-y-.9)*ss(.32,.6,fu),PF.z);
    C.position.lerp(oP,fo);tmpQ.copy(C.quaternion);const q2=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(oP,oL,new T.Vector3(0,1,0)));C.quaternion.copy(tmpQ).slerp(q2,fo)}
  // stations
  for(const st of ST){const g=ss(st.sc-4.2,st.sc+.2,s),y0=st.pos.y-1.3,top=y0+2.7,yc=y0+(top-y0)*g;st.clip.constant=yc;st.H.visible=g>0&&s<st.sc+16;
    st.cut.position.set(st.pos.x,yc,st.pos.z);st.cut.material.opacity=g>0&&g<1?.22:0;st.cut.scale.setScalar(.5+.6*Math.sin(Math.PI*Math.min(1,g*1.05)));
    const e=ss(st.sc-6,st.sc-4,s);st.pad.material.emissiveIntensity=e*1.4;st.L.intensity=e*3.5;st.H.rotation.y=st.side*.9+t*.12;
    const o=ss(st.sc-2.7,st.sc-1.9,s),hu=st.hp.material.uniforms;hu.uO.value=o*(o<1?(Math.sin(t*90)>0?1:.45):1);hu.uRev.value=ss(st.sc-2.5,st.sc-.6,s)*1.05;st.hp.visible=o>0&&s<st.sc+16;st.bd.material.opacity=o*.62;
    st.hp.lookAt(C.position.x,st.hp.position.y,C.position.z);st.hp.updateMatrixWorld();
    const pa=st.ln.geometry.attributes.position,c0=new T.Vector3(0,-.6,0).applyMatrix4(st.hp.matrixWorld);pa.setXYZ(0,st.pos.x,st.pos.y+.2,st.pos.z);pa.setXYZ(1,c0.x,st.pos.y+.2,c0.z);pa.setXYZ(2,c0.x,c0.y,c0.z);pa.needsUpdate=true;st.ln.material.opacity=o*.55}
  // finale: hub licht op, toren schuift in drie delen omhoog (elk draait, afwisselend links/rechts), kubusjes klimmen en bouwen de camera
  {const e=ss(TA-2.2,TA-.6,t);fpad.forEach((m,i)=>m.material.emissiveIntensity=e*(1.6-i*.35)*(1+.5*Math.sin(t*2.4-i)));
    hole.userData.dk.material.opacity=e*.9*(1-ss(TA+.8,TA+2,t));
    hole.userData.rg.material.color.copy(glowC).multiplyScalar(e*(1+1.5*Math.exp(-Math.pow((t-TA+.4)/.3,2))));
    let yb=0;for(let k=0;k<3;k++){const g=TW[k],h=g.userData.h,R0=TR[k],x=Math.min(1,Math.max(0,(t-R0)/RD[k])),eb=x<=0?0:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
      const y0=k===0?-h-.25:yb+TW[k-1].userData.h-h-.03,y1=k===0?0:yb+TW[k-1].userData.h+.02;const y=y0+(y1-y0)*eb;g.position.y=y;g.visible=t>R0-.05;
      const xs=Math.min(1,Math.max(0,(t-R0)/(LOCK-R0)));g.rotation.y=TD[k]*Math.PI*.5*(1-Math.pow(1-xs,3));yb=y}
    fL.intensity=ss(TC0,TC0+2,t)*2.2;fK.intensity=ss(TC0+3.5,TC0+5.5,t)*3.2}
  {FH.visible=t>TC0+2.4;FH.rotation.y=FROT+ss(TC0,END,t)*.25;FH.position.y=TOP+FG.userData.h/2+.3+Math.sin(t*1.1)*.03;FH.updateMatrixWorld(true);
    // golf van pixels naar echt, van rechtsboven (in beeld) naar linksonder
    const wv=ss(WV0,WV1,t),Fl=2.0-wv*4.1;dW.set(1,.8,0).applyQuaternion(C.quaternion).normalize();fclip.normal.copy(dW);fclip.constant=-(dW.dot(FH.position)+Fl);
    dL.copy(dW).applyQuaternion(iq.copy(FH.quaternion).invert());
    if(FH.visible){for(let i=0;i<NV;i++){const v=VX[i],x=(t-TC0-v.tp)/.24,k=dL.dot(v.c);let sc=x<=0?0:x>=1?1:1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);
        const fr=ss(Fl-.55,Fl,k),rf=1-fr;sc*=1-ss(Fl,Fl+.1,k);const e=v.ext*rf;
        vp.copy(v.c);vp.setComponent(v.ax,vp.getComponent(v.ax)+v.sg*VS*e*.5);vsc.set(VS*.9,VS*.9,VS*.9);vsc.setComponent(v.ax,VS*(.9+e));vsc.multiplyScalar(Math.max(sc,1e-4));
        vm.compose(vp,vq,vsc);VXI.setMatrixAt(i,vm);const g=x>0?2.6*Math.exp(-x*1.1):0,gl=.05+g+2.2*fr*(1-ss(Fl,Fl+.1,k))+.25*ss(.3,2.5,v.ext);vGl[i*3]=vC.r*gl;vGl[i*3+1]=vC.g*gl;vGl[i*3+2]=vC.b*gl}
      VXI.instanceMatrix.needsUpdate=true;vxG.attributes.aGl.needsUpdate=true}VXI.visible=FH.visible&&wv<1;
    let any=false;for(let i=0;i<NP;i++){const b=PB[i];for(let k=0;k<TRL;k++){const o=(i*TRL+k),lt=t-TC0-b.d-k*.035;let al=0;
      if(lt>0&&lt<b.du){any=true;const u=lt/b.du;flowPos(b,u,pv);pPos[o*3]=pv.x;pPos[o*3+1]=pv.y;pPos[o*3+2]=pv.z;al=Math.min(1,lt*3)*(u>.9?(1-u)/.1:1)*(1-k*.3)}
      pA[o]=al}}
    parts.visible=any;if(any){pGeo.attributes.position.needsUpdate=true;pGeo.attributes.aA.needsUpdate=true}}
  for(const st of ST)if(s>st.sc+16){st.H.visible=false;st.hp.visible=false}
  bloom.strength=.75+.2*Math.exp(-Math.pow((t-WV0-.9)/.5,2));
  if(bok)bok.uniforms.focus.value=Math.min(C.position.distanceTo(fo>.5?(fu<.3?new T.Vector3(PF.x,C.position.y,PF.z):FH.position):tgt),tl<1?h/Math.max(.2,Math.sin(Math.PI/2*(1-tl))):99)*.9;
  comp.render()}
function setSize(w,h){C.aspect=w/h;C.fov=w<h?68:52;C.updateProjectionMatrix();comp.setSize(w,h);unv.uniforms.uAsp.value=w/h}
setSize(W0,H0);
return {C,S,frame,setSize,END,CAP0,OUT0,TA,info:{TOT,st:ST.map(st=>STB.findIndex(v=>v>=st.sc)/240),TA,END}};
};
