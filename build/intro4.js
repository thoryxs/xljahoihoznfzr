(function intro(){
  const ov=document.getElementById("intro");
  let seen=false;try{seen=localStorage.getItem("a6-intro")==="1"}catch(e){}
  const RMi=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let R=null,skipped=false,raf=0;
  function done(){try{window.__introAudio&&window.__introAudio.pause()}catch(e){}try{localStorage.setItem("a6-intro","1")}catch(e){}ov.classList.add("out");document.documentElement.classList.remove("intro-on");dispatchEvent(new Event("a6-intro-done"));setTimeout(()=>{cancelAnimationFrame(raf);ov.remove();if(R){R.dispose();R.forceContextLoss&&R.forceContextLoss()}},900)}
  if(seen||RMi||!ov){if(ov)ov.remove();document.documentElement.classList.remove("intro-on");return}
  function skip(){if(skipped)return;skipped=true;done()}
  let gate=null;ov.addEventListener("click",()=>{if(gate){const g=gate;gate=null;g();return}skip()});{const nv=document.querySelector("nav");if(nv)nv.addEventListener("click",()=>{if(!skipped)skip()})}addEventListener("keydown",e=>{if(e.key==="Escape")skip()});
  let guard=setTimeout(skip,20000);
  A6THREE(true).then(()=>Promise.race([document.fonts&&document.fonts.load?Promise.all([document.fonts.load("500 40px Inter"),document.fonts.load("700 40px Inter")]).catch(()=>0):0,new Promise(r=>setTimeout(r,1500))])).then(run).catch(e=>{console.error("intro",e&&e.stack||e);skip()});

  // tekst = exact wat de stem zegt (typt mee met de stem)
  const SPECS=[
    {t:"Lens",h:"f/2.0 – f/4.0",p:"It starts with the glass. A variable aperture, from 2.0 to 4.0. A field of view of 155°."},
    {t:"Sensor",h:"1/1.1-inch",p:"Behind it, a sensor of 1/1.1 inch. Pixels of 2.4 µm. 13.5 stops of dynamic range."},
    {t:"Battery",h:"240 min",p:"A high-capacity battery, built for the long ride. Up to 240 minutes of recording. From −20 °C to 45 °C."},
    {t:"Screens",h:"1.46″ + 2.5″",p:"Two screens. 1.46 inches on the front. 2.5 inches on the back. 800 nits of brightness."},
    {t:"Storage",h:"50 GB + 128 GB",p:"50 GB of storage on board. Plus a memory card of 128 GB. Expandable up to 1 TB."},
    {t:"",h:"Osmo Action 6",p:"Built for every ride."}];
  // ---- tijdlijn (s) ----
  // productreis: de camera glijdt rustig naar voren langs de onderdelen. Elk onderdeel komt uit het donker tevoorschijn in een lichtveeg (geen blokjes, geen cuts),
  // TV = de glijvlucht naar het volgende onderdeel, H = rustig moment (onderdeel rechts, tekst links)
  const PRES=2.0,VO=[9.3, 10.16, 10.42, 8.2, 9.38],SL=[1.7,1.6,1.6,1.6,1.6].map((tv,k)=>({TV:tv,H:VO[k]+1.7-tv})),A=[];
  {let a=PRES;SL.forEach(s=>{A.push(a);s.TH=s.TV;s.E=s.TV+s.H;a+=s.E})}
  // finale: aanvliegen -> alle blokjes stromen samen en de camera bouwt van onder naar boven op terwijl we er traag rond draaien -> held -> uiteenvallen, pagina komt binnen
  const F0=A[4]+SL[4].E,FT1=F0+1.5,FR=F0+4.3,FRd=3.4,FD=FR+FRd+.15,OUT0=FD+5.6,OUTd=1.5,END=OUT0+2.1;
  const CAPC=["left","right","left","right","left"],SIDE=[1,-1,1,-1,1];
  // productreis in de diepte: elk onderdeel op zijn eigen plek langs -z, de camera vliegt naar voren
  const DZ=30;
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=cl(t);return 1-Math.pow(1-t,3)},eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},sm5=t=>{t=cl(t);return t*t*t*(t*(t*6-15)+10)};
  const bell=(m,a,h,d)=>sm5(m/a)*(1-sm5((m-a-h)/d));
  const fwd=x=>{x=cl(x);return .06*x+.94*x*x*(1.6-.6*x)};

  function run(){
    clearTimeout(guard);if(skipped)return;
    const T=THREE,cv=document.getElementById("introcv"),cap=document.getElementById("introcap"),pres=document.getElementById("intropres");
    try{R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:"high-performance"})}catch(e){return skip()}
    if(!R||!R.getContext())return skip();
    const DPR=Math.min(2,Math.max(devicePixelRatio||1,2560/Math.max(innerWidth,innerHeight)));R.setPixelRatio(DPR);R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.physicallyCorrectLights=true;R.setClearColor(0,1);
    const S=new T.Scene(),C=new T.PerspectiveCamera(28,1,1,300);
    // studio-omgeving: zwart met softboxen (productfotografie) -> strakke reflecties en randlicht
    {const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(40,40,40),new T.MeshBasicMaterial({color:0x000000,side:T.BackSide})));
      // softboxen met zachte afval naar de randen -> reflecties met verloop i.p.v. egale grijze vlakken
      const sbc=document.createElement("canvas");sbc.width=sbc.height=128;{const x=sbc.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"#fff");gr.addColorStop(.45,"#bbb");gr.addColorStop(.8,"#333");gr.addColorStop(1,"#000");x.fillStyle=gr;x.fillRect(0,0,128,128)}
      const sbT=new T.CanvasTexture(sbc);
      const box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i*1.6),map:sbT,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
      box(14,5,0,16,3,0xffffff,3.6);box(1.4,16,-15,2,4,0xfff0e4,3.5);box(1.2,16,15,1,-3,0xc8dcff,7);box(18,1,0,4,-16,0xffffff,5);box(6,2,4,-10,8,0xffffff,.3);
      const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(e,.02).texture;pm.dispose()}
    const CAMZ=21.6;S.fog=new T.Fog(0x000000,28,70);
    const key=new T.DirectionalLight(0xfff2e6,1.8);key.position.set(-5,9,7);S.add(key);
    const rim=new T.DirectionalLight(0xa9c8ff,8);rim.position.set(8,3,-7);S.add(rim);
    const rim2=new T.DirectionalLight(0xffd9b8,3.4);rim2.position.set(-9,1,-5);S.add(rim2);
    const fill=new T.DirectionalLight(0xffffff,.25);fill.position.set(3,-4,8);S.add(fill);
    // lichtveeg (zoals in een productreclame): glijdt over elk onderdeel tijdens zijn moment
    const swp=new T.DirectionalLight(0xf4f7ff,0);S.add(swp);
    // echte strip-softbox (RectAreaLight): een lichtband die als reflectie over glas en metaal schuift
    const hasRA=!!(T.RectAreaLightUniformsLib&&T.RectAreaLight);if(hasRA)T.RectAreaLightUniformsLib.init();
    const strip=hasRA?new T.RectAreaLight(0xf3f6ff,0,1.5,10):null;if(strip)S.add(strip);
    // studio-achtergrond: zachte lichtvlek achter het onderdeel (diepte + scheiding van het zwart)
    const bgc=document.createElement("canvas");bgc.width=bgc.height=256;{const x=bgc.getContext("2d"),id=x.createImageData(256,256),d=id.data;for(let j=0;j<256;j++)for(let i=0;i<256;i++){const dx=(i-127.5)/128,dy=(j-127.5)/128,r2=dx*dx+dy*dy,v=Math.exp(-r2*4.5)*(1-Math.min(1,r2))*255+(Math.random()-.5)*2.2,o=(j*256+i)*4;d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.max(0,Math.min(255,Math.round(v)))}x.putImageData(id,0,0)}
    const bgl=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(bgc),color:0x000000,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));bgl.position.z=-14;bgl.scale.set(19,15,1);bgl.renderOrder=-1;S.add(bgl);
    // stofdeeltjes voor diepte
    {const n=14000,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*40;p[i*3+1]=(Math.random()-.5)*28;p[i*3+2]=30-Math.random()*(5*DZ+60)}g.setAttribute("position",new T.BufferAttribute(p,3));
      const sc=document.createElement("canvas");sc.width=sc.height=64;const x=sc.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,235,215,.9)");gr.addColorStop(1,"rgba(255,235,215,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);
      const dust=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(sc),size:.06,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending}));S.add(dust);S.userData.dust=dust}

    // lichtbundels (zoals licht door stof in een donkere studio) + zachte nevel over de grond
    const beamC=document.createElement("canvas");beamC.width=128;beamC.height=512;{const x=beamC.getContext("2d");for(let i=0;i<128;i++){const d=Math.abs(i-64)/64,a=Math.pow(1-d,2.2);const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.18,`rgba(255,255,255,${a})`);g.addColorStop(.6,`rgba(255,255,255,${a*.3})`);g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(i,0,1,512)}
      x.globalCompositeOperation="destination-out";for(let i=0;i<60;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.35})`;x.fillRect(Math.random()*128,0,1+Math.random()*3,512)}}
    const beamT=new T.CanvasTexture(beamC),BEAM=[];for(let i=0;i<3;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:beamT,color:0x000000,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));m.visible=false;S.add(m);BEAM.push(m)}
    // post: render (MSAA) -> bloom -> grade (ACES, sRGB, vignet, korrel)
    const W0=innerWidth,H0=innerHeight;
    const rt=(!window.__nomsaa&&DPR<1.5&&R.capabilities.isWebGL2&&T.WebGLMultisampleRenderTarget)?new T.WebGLMultisampleRenderTarget(W0*DPR,H0*DPR,{format:T.RGBAFormat,type:T.HalfFloatType}):new T.WebGLRenderTarget(W0*DPR,H0*DPR,{format:T.RGBAFormat,type:T.HalfFloatType});if(rt.isWebGLMultisampleRenderTarget)rt.samples=4;
    const comp=new T.EffectComposer(R,rt);comp.addPass(new T.RenderPass(S,C));comp.addPass(new T.ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform sampler2D tDiffuse;varying vec2 v;void main(){vec4 c=texture2D(tDiffuse,v);if(!(c.r>=0.)||!(c.g>=0.)||!(c.b>=0.))c=vec4(0.);gl_FragColor=vec4(min(c.rgb,vec3(6.)),1.);}"}));
    const bloom=new T.UnrealBloomPass(new T.Vector2(W0,H0),.18,.4,1.1);comp.addPass(bloom);if(window.__nobloom)bloom.enabled=false;
    const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uFade:{value:1},uBar:{value:0}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uFade,uBar;varying vec2 v;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 d=v-.5;float k=dot(d,d);vec2 o=d*.0007*(.3+k*2.);vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
        vec2 px=vec2(dFdx(v.x),dFdy(v.y));vec3 bl=(texture2D(tDiffuse,v+vec2(px.x,0.)).rgb+texture2D(tDiffuse,v-vec2(px.x,0.)).rgb+texture2D(tDiffuse,v+vec2(0.,px.y)).rgb+texture2D(tDiffuse,v-vec2(0.,px.y)).rgb)*.25;c+=(c-bl)*.45;
        vec3 st=vec3(0.);for(int i=1;i<=10;i++){float f=float(i),w=exp(-f*.3);vec2 q=vec2(f*.0045,0.);st+=(max(texture2D(tDiffuse,v+q).rgb-2.2,0.)+max(texture2D(tDiffuse,v-q).rgb-2.2,0.))*w;}
        c+=st*vec3(.35,.55,1.)*.12;
        c=aces(c*.85);c=pow(c,vec3(1./2.2));c*=1.-smoothstep(.12,.8,k)*.62;c+=(h(v*1800.+fract(uT*7.))-.5)*.014;c*=step(uBar,v.y)*step(v.y,1.-uBar);gl_FragColor=vec4(c*uFade,1.);}`});
    comp.addPass(grade);

    const P=A6P2(T,R);
    let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
    // ---- 3D-golf ----
    // veld = afstand tot een oorsprong (per as gewogen) + golvende ruis -> een bol/cilindervormig front met een grillige rand, in de eigen ruimte van het onderdeel.
    // Exact hetzelfde veld in de shader (mesh wordt zichtbaar) en in JS (blokjes laten los), zodat ze naadloos op elkaar aansluiten.
    const NZG="float nz(vec3 p){return sin(p.x*1.3+1.7*sin(p.y*.9))*sin(p.y*1.1+1.3*sin(p.z*1.2))*sin(p.z*.8+1.5*sin(p.x*1.4));}\n";
    const nz=(x,y,z)=>Math.sin(x*1.3+1.7*Math.sin(y*.9))*Math.sin(y*1.1+1.3*Math.sin(z*1.2))*Math.sin(z*.8+1.5*Math.sin(x*1.4));
    function fld(F,p){const dx=(p.x-F.o.x)*F.s.x,dy=(p.y-F.o.y)*F.s.y,dz=(p.z-F.o.z)*F.s.z,q=F.f;return Math.sqrt(dx*dx+dy*dy+dz*dz)+F.n*(nz(p.x*q,p.y*q,p.z*q)+.5*nz(p.x*q*2.3+4.1,p.y*q*2.3+1.7,p.z*q*2.3+2.9))}
    const mkU=()=>({uIr:{value:0},uDim:{value:1},uRev:{value:-99},uInv:{value:new T.Matrix4()},uO:{value:new T.Vector3()},uS:{value:new T.Vector3(1,1,1)},uN:{value:0},uF:{value:1}});
    function setU(U,F,inv,rv){U.uRev.value=rv;U.uInv.value.copy(inv);U.uO.value.copy(F.o);U.uS.value.copy(F.s);U.uN.value=F.n;U.uF.value=F.f}
    function patch(root,U){root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];
      const nm=mats.map(m0=>{const m=m0.clone();if(m0.userData.sdk)m.extensions={derivatives:true};m.onBeforeCompile=sh=>{P.sdPatch(sh,m);for(const k in U)sh.uniforms[k]=U[k];
        sh.vertexShader="uniform mat4 uInv;varying vec3 vIp;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vIp=(uInv*modelMatrix*wq).xyz;");
        sh.fragmentShader="float gEg=0.,gFv=0.;uniform float uRev,uN,uF,uDim,uIr;uniform vec3 uO,uS;varying vec3 vIp;\n"+NZG+sh.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n {vec3 q=vIp*uF;float fv=length((vIp-uO)*uS)+uN*(nz(q)+.5*nz(q*2.3+vec3(4.1,1.7,2.9)));if(fv>uRev)discard;gFv=fv;gEg=(1.-smoothstep(0.,.07,uRev-fv))*step(uRev,90.);}").replace("#include <dithering_fragment>","gl_FragColor.rgb*=uDim;gl_FragColor.rgb+=mix(vec3(.5,.66,1.),.6+.55*cos(6.283*(gFv*2.2+vec3(0.,.33,.67))),uIr)*gEg*(.55+uIr*.45);\n#include <dithering_fragment>")};
        m.customProgramCacheKey=()=>"rev9"+m0.type+(m0.map?1:0)+(m0.transparent?1:0)+(m0.userData.sdk?"s":"");return m});o.material=Array.isArray(o.material)?nm:nm[0]})}
    function norm(model,size){const g=new T.Group(),b=new T.Box3().setFromObject(model),c=b.getCenter(new T.Vector3());model.position.sub(c);g.add(model);g.userData.c=c.clone();g.userData.k=size/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);return g}
    // oppervlak-sampling (gewogen naar oppervlak)
    function sample(root,n){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),tris=[];let tot=0;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),im=new T.Matrix4();
      root.traverse(o=>{if(!o.isMesh||!o.visible)return;const mat=okMat(o);if(!mat)return;
        const col=(mat.color?mat.color.clone():new T.Color(.3,.3,.3));if(mat.map)col.set(0x3a3c40);col.lerp(new T.Color(0x2c2e33),.18);
        const cnt=o.isInstancedMesh?o.count:1;let g=o.geometry;if(g.index)g=g.toNonIndexed();const p=g.attributes.position;
        for(let k=0;k<cnt;k++){m.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im)}
          for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i).applyMatrix4(m);b.fromBufferAttribute(p,i+1).applyMatrix4(m);c.fromBufferAttribute(p,i+2).applyMatrix4(m);
            const ar=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).length()/2;if(ar<=1e-7)continue;tot+=ar;tris.push([tot,a.clone(),b.clone(),c.clone(),col])}}});
      const out=[];for(let i=0;i<n;i++){const r=rnd()*tot;let lo=0,hi=tris.length-1;while(lo<hi){const mi=(lo+hi)>>1;if(tris[mi][0]<r)lo=mi+1;else hi=mi}
        const t=tris[lo];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}out.push({p:t[1].clone().addScaledVector(new T.Vector3().subVectors(t[2],t[1]),u).addScaledVector(new T.Vector3().subVectors(t[3],t[1]),v),c:t[4],pi:0})}
      return out}
    function okMat(o){const mat=Array.isArray(o.material)?o.material[0]:o.material;if(o.userData.cubes)return mat;if(mat.transparent&&mat.opacity<.5)return null;if(mat.depthWrite===false)return null;return mat}
    // sampling per stuk, in de eigen ruimte van dat stuk (zodat de blokjes mee bewegen als het stuk inklikt)
    function sampleParts(model,parts,n){model.updateMatrixWorld(true);const idx=new Map();parts.forEach((p,j)=>idx.set(p.o,j));
      const per=parts.map(()=>({tris:[],tot:0})),inv=parts.map(p=>new T.Matrix4().copy(p.o.matrixWorld).invert()),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),im=new T.Matrix4(),e1=new T.Vector3(),e2=new T.Vector3();
      model.traverse(o=>{if(!o.isMesh||!o.visible)return;const mat=okMat(o);if(!mat)return;let q=o,j=-1;while(q&&q!==model.parent){if(idx.has(q)){j=idx.get(q);break}q=q.parent}if(j<0)return;
        const col=(mat.color?mat.color.clone():new T.Color(.3,.3,.3));if(mat.map)col.set(0x3a3c40);col.lerp(new T.Color(0x2c2e33),.18);
        const cnt=o.isInstancedMesh?o.count:1;let g=o.geometry;if(g.index)g=g.toNonIndexed();const p=g.attributes.position,P=per[j];
        for(let k=0;k<cnt;k++){m.multiplyMatrices(inv[j],o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im)}
          for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i).applyMatrix4(m);b.fromBufferAttribute(p,i+1).applyMatrix4(m);c.fromBufferAttribute(p,i+2).applyMatrix4(m);
            const ar=e1.subVectors(b,a).cross(e2.subVectors(c,a)).length()/2;if(ar<=1e-8)continue;P.tot+=ar;P.tris.push([P.tot,a.clone(),b.clone(),c.clone(),col])}}});
      // elk stuk een eigen aantal blokjes (kleine stukken relatief meer, zodat elk stuk zichtbaar opbouwt)
      const w=per.map(P=>P.tot>0?Math.pow(P.tot,.6):0),W=w.reduce((x,y)=>x+y,0),out=[];
      per.forEach((P,j)=>{if(!P.tot)return;const nj=Math.max(50,Math.round(n*w[j]/W));for(let i=0;i<nj;i++){const r=rnd()*P.tot;let lo=0,hi=P.tris.length-1;while(lo<hi){const mi=(lo+hi)>>1;if(P.tris[mi][0]<r)lo=mi+1;else hi=mi}
        const t=P.tris[lo];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}out.push({p:t[1].clone().addScaledVector(e1.subVectors(t[2],t[1]),u).addScaledVector(e2.subVectors(t[3],t[1]),v),c:t[4],pi:j})}});
      for(let i=out.length-1;i>0;i--){const k=Math.floor(rnd()*(i+1)),tmp=out[i];out[i]=out[k];out[k]=tmp}
      return out}
    let OFF=0;
    const tM=new T.Matrix4(),IMw=new T.Matrix4();
    function relParts(it){const m=it.model;m.updateMatrixWorld(true);IMw.copy(m.matrixWorld).invert();it.parts.forEach((p,j)=>it.PM[j].multiplyMatrices(IMw,p.o.matrixWorld))}
    function partW(it,Mb){relParts(it);it.parts.forEach((p,j)=>it.PW[j].multiplyMatrices(Mb,it.PM[j]))}
    function exAll(it,f){it.parts.forEach((p,j)=>it.model.userData.setEx(j,f))}
    function mkItem(model,cf){const ud=model.userData;if(!ud.parts){ud.parts=[{o:model,ex:new T.Vector3()}];ud.setEx=()=>{}}const parts=ud.parts;if(cf.noex)parts.forEach(p=>{p.ex.set(0,0,0);p.rz=0});
      parts.forEach((p,j)=>ud.setEx(j,0));
      const pivot=new T.Group(),inner=norm(model,cf.sz);pivot.add(inner);S.add(pivot);
      const U=mkU();patch(model,U);const k=inner.userData.k,c=inner.userData.c;inner.scale.setScalar(k);
      const SKT=new T.Matrix4().makeScale(k,k,k).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z)),SK=new T.Matrix4().makeScale(k,k,k);
      const tg=sampleParts(model,parts,cf.n),n=tg.length;pivot.visible=false;const off=OFF;OFF+=n;
      const it={pivot,inner,model,U,tg,off,cf,parts,SKT,SK,k,PM:parts.map(()=>new T.Matrix4()),PW:parts.map(()=>new T.Matrix4()),MB:new T.Matrix4(),MD:new T.Matrix4(),IV:new T.Matrix4(),qd:new T.Quaternion(),
        FB:{o:new T.Vector3(),s:new T.Vector3(1,1,1),n:.2,f:2.2},peel:new T.Vector3(cf.peel[0],cf.peel[1],cf.peel[2])};
      // per stuk: middelpunt + straal (klik-ring)
      it.pc=parts.map(()=>new T.Vector3());it.pr=parts.map(()=>0);const cnt=parts.map(()=>0);tg.forEach(g=>{it.pc[g.pi].add(g.p);cnt[g.pi]++});it.pc.forEach((v,j)=>{if(cnt[j])v.multiplyScalar(1/cnt[j])});tg.forEach(g=>{it.pr[g.pi]=Math.max(it.pr[g.pi],g.p.distanceTo(it.pc[g.pi]))});
      // in elkaar: midden + straal (afbreken); uit elkaar: golf + opbouwvolgorde
      const lpos=f=>{exAll(it,f);relParts(it);return tg.map(g=>g.p.clone().applyMatrix4(tM.multiplyMatrices(SKT,it.PM[g.pi])))};
      const P0=lpos(0),bx=new T.Box3();P0.forEach(p=>bx.expandByPoint(p));const ctr=bx.getCenter(new T.Vector3());let Rb=0;P0.forEach(p=>{Rb=Math.max(Rb,p.distanceTo(ctr))});
      it.zf=bx.max.z;it.ctr=ctr;it.Rb=Rb;it.bx=bx.clone();
      const P1=lpos(1),bx1=new T.Box3();P1.forEach(p=>bx1.expandByPoint(p));const dim=bx1.getSize(new T.Vector3()),r=cf.rev;
      const FV={o:new T.Vector3(bx1.min.x+dim.x*r.o[0],bx1.min.y+dim.y*r.o[1],bx1.min.z+dim.z*r.o[2]),s:new T.Vector3(r.s[0],r.s[1],r.s[2]),n:r.n,f:r.f};
      const F00={o:FV.o,s:FV.s,n:0,f:1},bd=new Float32Array(n);let mn=1e9,mx=-1e9,b0=1e9,b1=-1e9;
      P1.forEach((p,i)=>{const v=fld(FV,p);mn=Math.min(mn,v);mx=Math.max(mx,v);bd[i]=fld(F00,p);b0=Math.min(b0,bd[i]);b1=Math.max(b1,bd[i])});
      for(let i=0;i<n;i++)bd[i]=(bd[i]-b0)/((b1-b0)||1);
      exAll(it,0);
      it.dir=new T.Vector3(1,(rnd()-.5)*.5,(rnd()-.5)*.5).normalize();   // afbreken in de rijrichting: de blokjes stromen mee naar het volgende onderdeel
      Object.assign(it,{FV,r1:[mn-.02,mx+.02],bd});
      it.mov=[];parts.forEach((p,j)=>{if(p.ex.lengthSq()>1e-6)it.mov.push(j)});   // stukken die inklikken, in volgorde
      return it}

    // ---- onderdelen: elk blijft heel, met een eigen heldenhoek ----
    // rev = oorsprong van de golf (fractie van de bounding box), weging per as, ruis; peel = richting waarin de blokjes loslaten
    // sh1/sh2 = de twee cut-shots: [azimut, hoogte, afstand] rond het onderdeel
    const camBare=P.camera({bare:true}),ANC=camBare.userData.anchors,fz=3.31/2;
    const lensM=P.lens();lensM.userData.aperture(.35);
    const CF=[
      {sz:3.1,n:1900,cs:.055,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.8,rot:[.08,-.55,0],spin:.9,sh1:[-.6,-.12,9.5],sh2:[.55,.5,9],rev:{o:[.5,.5,0],s:[.3,.3,1],n:.2,f:2.2},peel:[0,0,1]},
      {sz:2.9,n:1800,cs:.05,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.8,rot:[-.12,-.5,0],spin:.8,sh1:[.55,-.1,9],sh2:[-.4,.6,8.5],rev:{o:[.5,.5,0],s:[.25,.25,1],n:.15,f:2.6},peel:[0,0,1]},
      {sz:2.8,n:1800,cs:.06,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.8,rot:[-.06,-.4,1.5708],spin:.1,sh1:[-.65,.05,9.5],sh2:[.5,.55,9],rev:{o:[.5,.5,.5],s:[1,1,1],n:.22,f:2.0},peel:[0,.4,.7]},
      {sz:3.0,n:1400,cs:.055,rel:[.35,.25,-.7],relP:[.05,.45,-.6],sc:1,scP:.72,rot:[.05,-.4,0],spin:.22,sh1:[-.6,-.08,11.5],sh2:[2.6,.38,11],rev:{o:[.5,.5,0],s:[.25,.25,1],n:.18,f:2.2},peel:[0,0,1]},
      {sz:1.5,n:1000,cs:.045,rel:[-1.15,-.75,1.3],relP:[-.55,-1.0,1.1],sc:1,scP:.75,rot:[.04,-.25,0],spin:.22,sh1:[-.6,-.08,11.5],sh2:[2.6,.38,11],rev:{o:[.5,.5,0],s:[.25,.25,1],n:.12,f:3},peel:[0,0,1]},
      {sz:2.15,n:1300,cs:.045,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.85,rot:[.18,-.45,.12],spin:.9,sh1:[.6,-.05,8],sh2:[-.45,.55,7.5],rev:{o:[.5,.5,0],s:[.3,.3,1],n:.12,f:3.5},peel:[0,0,1]}];
    CF.forEach((c,i)=>{if(i!==5)c.noex=1});
    const IT=[lensM,P.sensor(),P.battery(),P.screen(5.7,3.3,.06),P.screen(2.5,2.6,.06,true),P.sd()].map((m,i)=>mkItem(m,CF[i]));
    const SLOT=[0,1,2,3,3,4],SLI=[0,1,2,3,5];
    IT[1].model.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{m.envMapIntensity=(m.envMapIntensity==null?1:m.envMapIntensity)*.5;if(m.color&&!m.transparent)m.color.multiplyScalar(.7)})});
    // schermen: DJI-logo bij het opstarten, daarna live beeld met REC
    const SCR=[{it:IT[3],w:5.45,h:3.05,front:false},{it:IT[4],w:2.2,h:2.3,front:true}].map(o=>{const W=o.front?512:1024,c2=document.createElement("canvas");c2.width=W;c2.height=Math.round(W*o.h/o.w);const tx=new T.CanvasTexture(c2);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
      const m=new T.Mesh(new T.PlaneGeometry(o.w,o.h),new T.MeshBasicMaterial({map:tx,transparent:true,opacity:0,depthWrite:false,fog:false,color:new T.Color(1.5,1.5,1.5)}));m.position.z=.08;o.it.model.add(m);return Object.assign(o,{c:c2,x:c2.getContext("2d"),tx,m,key:""})});
    let LOGO=null;try{const cs=getComputedStyle(pres.querySelector(".lg")),mu=(cs.webkitMaskImage||cs.maskImage||"").match(/url\(["']?([^"')]+)/);
      if(mu){const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);x.globalCompositeOperation="source-in";x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);LOGO=c;SCR.forEach(q=>q.key="")};im.src=mu[1]}}catch(e){}
    function scrDraw(s,mode,p,sec){const key=mode+(mode==="boot"?Math.round(p*40):sec)+(LOGO?1:0);if(key===s.key)return;s.key=key;const x=s.x,W=s.c.width,H=s.c.height,rr=W*(s.front?.07:.035);
      x.clearRect(0,0,W,H);x.save();x.beginPath();x.moveTo(rr,0);x.arcTo(W,0,W,H,rr);x.arcTo(W,H,0,H,rr);x.arcTo(0,H,0,0,rr);x.arcTo(0,0,W,0,rr);x.clip();
      if(mode==="boot"){x.fillStyle="#000";x.fillRect(0,0,W,H);const lw=W*.3;
        if(LOGO){const lh=lw*LOGO.height/LOGO.width;x.save();x.shadowColor="rgba(140,180,255,.9)";x.shadowBlur=W*.025*(.4+p);x.globalAlpha=ss(0,.25,p);x.drawImage(LOGO,(W-lw)/2,H*.44-lh/2,lw,lh);x.restore()}
        else{x.fillStyle="#fff";x.globalAlpha=ss(0,.25,p);x.font=`800 ${W*.12}px Inter,Arial`;x.textAlign="center";x.fillText("dji",W/2,H*.5);x.globalAlpha=1;x.textAlign="left"}
        x.fillStyle="#222";x.fillRect(W*.4,H*.7,W*.2,H*.012);x.fillStyle="#cfe0ff";x.fillRect(W*.4,H*.7,W*.2*p,H*.012)}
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
        x.strokeStyle="#fff";x.lineWidth=f*.1;x.strokeRect(W-f*3,f*.55,f*2,f*.8);x.fillStyle="#7dfc9b";x.fillRect(W-f*2.85,f*.7,f*1.55,f*.5);x.fillStyle="#fff";x.fillRect(W-f*.95,f*.78,f*.15,f*.34);
        x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=f*.08;const cb=f*1.2,mg=f*.7;[[mg,f*2.6,1,1],[W-mg,f*2.6,-1,1],[mg,H-f*(s.front?.7:2.4),1,-1],[W-mg,H-f*(s.front?.7:2.4),-1,-1]].forEach(([a,b,sx,sy])=>{x.beginPath();x.moveTo(a,b+sy*cb);x.lineTo(a,b);x.lineTo(a+sx*cb,b);x.stroke()})}
      x.restore();s.tx.needsUpdate=true}
    function scrUpd(i,u){const s=SCR[i-3];if(i===3){s.m.material.opacity=ss(5.9,6.25,u);if(u>5.85)scrDraw(s,u<7.3?"boot":"live",cl((u-6.1)/1.0),Math.floor(Math.max(0,u-7.3)))}
      else{s.m.material.opacity=ss(6.55,6.85,u);if(u>6.5)scrDraw(s,"live",0,Math.floor(Math.max(0,u-6.6)))}}
    // scanlijn (sensor) / laadniveau (batterij)
    const barC=document.createElement("canvas");barC.width=256;barC.height=32;{const x=barC.getContext("2d");let g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.18,"#fff");g.addColorStop(.82,"#fff");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,256,32);
      x.globalCompositeOperation="destination-in";g=x.createLinearGradient(0,0,0,32);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(.5,"#000");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,256,32)}
    const bar=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(barC),color:new T.Color(1.3,1.8,3.2),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));bar.visible=false;S.add(bar);
    const ASM=[ANC.lens,ANC.sensor,ANC.battery,{p:new T.Vector3(0,.15,-fz),r:new T.Euler(0,Math.PI,0),s:1},{p:new T.Vector3(-2.05,.55,fz),r:new T.Euler(0,0,0),s:1},ANC.sd];
    const AX=(x,y,z)=>new T.Vector3(x,y,z);
    const FINN=IT.map(it=>Math.floor(it.tg.length*.55));  // minder blokjes per onderdeel in de finale
    const camG=new T.Group();S.add(camG);
    const BODY={pivot:camG,model:camBare,U:mkU()};camG.add(camBare);patch(camBare,BODY.U);camG.visible=false;camBare.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m.color)m.color.multiplyScalar(.5);m.envMapIntensity=(m.envMapIntensity==null?1:m.envMapIntensity)*.55})});
    BODY.tg=sample(camG,2600);BODY.off=OFF;OFF+=2600;BODY.PW=[camG.matrixWorld];
    // golf van de finale: vertrekt vanuit de lens en loopt als een bol over de hele camera
    // golf van de finale: klimt van onder naar boven over de hele camera, met grillige hoogteverschillen
    const bb=new T.Box3();BODY.tg.forEach(g=>bb.expandByPoint(g.p));const bc0=bb.getCenter(new T.Vector3());
    const FF={o:new T.Vector3(ANC.lens.p.x,ANC.lens.p.y,ANC.lens.p.z+.3),s:new T.Vector3(1,1,1),n:.16,f:1.1};
    let FFr=[1e9,-1e9];BODY.tg.forEach(g=>{const v=fld(FF,g.p);FFr[0]=Math.min(FFr[0],v);FFr[1]=Math.max(FFr[1],v)});FFr=[FFr[0]-.05,FFr[1]+.05];const HF=FFr[1]-FFr[0];

    // ---- kubusjes ----
    const NC=9400,cg=new T.RoundedBoxGeometry(1,1,1,1,.16);
    const cubes=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:0xffffff,metalness:.55,roughness:.3}),NC);
    cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);cubes.frustumCulled=false;S.add(cubes);
    const ccol=new Float32Array(NC*3);cubes.instanceColor=new T.InstancedBufferAttribute(ccol,3);cubes.instanceColor.setUsage(T.DynamicDrawUsage);
    const NCR=OFF,CR=[];for(let i=0;i<NCR;i++)CR.push({r:rnd(),r2:rnd(),r3:rnd(),r4:rnd(),r5:rnd(),q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))});
    const cw=new T.Color(),WH=new T.Color(0x8a93a6),o3=new T.Object3D(),tv=new T.Vector3(),s0=new T.Vector3(),cp=new T.Vector3(),nn=new T.Vector3(),qa=new T.Quaternion();
    const lv=new T.Vector3(),YV=new T.Vector3(0,1,0),lp=new T.Vector3(),pW=new T.Vector3(),W0v=new T.Vector3(),XV=new T.Vector3(1,0,0),v1=new T.Vector3(),v2=new T.Vector3();
    function hideFrom(i){o3.scale.setScalar(0);o3.position.set(0,-99,0);o3.updateMatrix();for(;i<NC;i++)cubes.setMatrixAt(i,o3.matrix)}
    // 5 bronnen rondom (3D), elk met een eigen zijwaartse kromming -> vijf vegen die samenkomen
    const D5=[AX(-1,.55,.35),AX(1,.7,-.3),AX(-.55,-.8,-.5),AX(.9,-.5,.55),AX(.1,.3,-1)].map(v=>v.normalize());
    const S5=D5.map((d,k)=>new T.Vector3().crossVectors(d,AX(0,1,0)).normalize().multiplyScalar(k%2?1:-1).addScaledVector(AX(0,1,0),.35).normalize());

    // ---- layout ----
    let hw=4,hh=2.3,portrait=false;
    function layout(){const Wd=innerWidth,Hd=innerHeight;R.setSize(Wd,Hd,false);comp.setSize(Wd,Hd);C.aspect=Wd/Hd;C.updateProjectionMatrix();portrait=Wd/Hd<.95;
      hh=Math.tan(14*Math.PI/180)*CAMZ;hw=hh*C.aspect}
    addEventListener("resize",layout);layout();
    // plek van elk onderdeel op de reis (rechts van het pad; staand scherm: rechtsboven)
    const slotC=(k,out)=>out.set(portrait?.4:2.85*SIDE[k],portrait?1.45:.05,-k*DZ);
    const HD=()=>portrait?19.5:13,FC=new T.Vector3(0,0,-5*DZ);
    // ---- blokjes ----
    // mode 0 = instromen: uit 5 richtingen rond het onderdeel, langs gebogen banen (snelheid -> lichtstreep)
    // mode 1 = de 3D-golf maakt het onderdeel schoon: blokjes laten los weg van de oorsprong en krimpen
    // mode 2 = outro: de golf loopt terug, blokjes verschijnen op het oppervlak en spatten zacht naar alle kanten
    function cubeRun(o,ci){const{tg,n,off,PW,u,mode,F,rv,H,dur,sz,bd,inv}=o,qq=o.q;
      if(o.Ow)W0v.copy(o.Ow);if(o.peel)pW.copy(o.peel).applyQuaternion(qq);else pW.set(0,0,0);
      for(let i=0;i<n&&ci<NC;i++,ci++){const cr=CR[off+i],g=tg[i];let stx=1,hot=0;
        tv.copy(g.p).applyMatrix4(PW[g.pi]);lp.copy(tv).applyMatrix4(inv);
        const fv=fld(F,lp),jt=cr.r5*.05*H;let sc=0;
        if(mode===2){const b=(fv+jt-rv)/H*dur;
          if(b>0){nn.subVectors(tv,o.bc).normalize();cp.subVectors(C.position,tv).normalize();nn.addScaledVector(cp,.55);nn.x+=(cr.r2-.5)*.8;nn.y+=(cr.r3-.5)*.8+.15;nn.z+=(cr.r4-.5)*.8;nn.normalize();const e=Math.pow(b,1.5);o3.position.copy(tv).addScaledVector(nn,e*(2.6+cr.r*2.6));
            o3.quaternion.copy(qq).slerp(cr.q,ss(0,1.2,b));sc=sz*ss(0,.14,b)*(1-ss(.9,1.6,b))*(cr.r>.94?1.4:1)}}
        else{const fr=cl((fv-o.f0)/H),VX=!!o.vx,dl=VX?o.d0+cr.r4*.45:o.climb?o.d0+cl((fv-o.f0)/H)*o.climb+cr.r4*.3:(o.d0||0)+(bd?bd[i]*.45:cr.r3*.35)+cr.r4*.55,du=VX?1.5+fr*1.3+cr.r5*.35:o.climb?.95+cr.r5*.45:1.15+cr.r5*.6,x=(u-dl)/du;
          if(o.st!=null){const B=o.bx,dx=B.max.x-B.min.x,dy=B.max.y-B.min.y,dz=B.max.z-B.min.z,mx=(B.min.x+B.max.x)/2,my=(B.min.y+B.max.y)/2,nx=(lp.x-B.min.x)/dx,ny=(lp.y-B.min.y)/dy,k=o.st,b=o.d0+.9;let ta,du=.4;
            // lens: diafragma van buiten naar binnen | sensor: rij per rij (scanlijn), chip als laatste | batterij: laadbalk in 4 stappen | schermen: domino van links naar rechts | kaart: laag per laag
            if(k===0){ta=b+(1-cl(Math.hypot(lp.x-mx,lp.y-my)/(.5*Math.max(dx,dy))))*1.7+cr.r4*.12;du=.5}
            else if(k===1){const ch=Math.abs(nx-.5)<.2&&Math.abs(ny-.5)<.2&&lp.z>B.min.z+dz*.55;ta=b+(ch?1.95+cr.r4*.3:Math.floor((1-ny)*16)/16*1.75+cr.r4*.05);du=.3}
            else if(k===2){const h=cl(o.sdx>0?nx:1-nx,0,.999),st=Math.floor(h*4);ta=b+st*.62+(h*4-st)*.4+cr.r4*.05;du=.32}
            else if(k===3){ta=b+nx*1.6+(o.sub?.3:0)+cr.r4*.05;du=.45}
            else{const li=g.pi===1?0:g.pi===0?1:2;ta=b+li*.45+(1-ny)*.3+cr.r4*.1}
            const x2=(u-ta)/du;
            if(x2>0){const e=1-Math.pow(1-Math.min(x2,1),3),a=1-e;lv.copy(lp);
              if(k===0){const rr=Math.hypot(lp.x-mx,lp.y-my),an=Math.atan2(lp.y-my,lp.x-mx)+1.3*a,R1=.62*Math.max(dx,dy),r2=rr+(R1-rr)*a;lv.x=mx+Math.cos(an)*r2;lv.y=my+Math.sin(an)*r2}
              else if(k===1||k===4)lv.z+=.9*a*a;else if(k===2)lv.x-=o.sdx*.9*a;
              o3.position.copy(lv).applyMatrix4(o.MD);o3.quaternion.copy(qq);if(k===3){qa.setFromAxisAngle(YV,Math.PI*a);o3.quaternion.multiply(qa)}
              sc=sz*(x2<1?1+2.2*Math.pow(x2-1,3)+1.2*Math.pow(x2-1,2):1)*(cr.r>.94?1.25:1);
              hot=k===1?.95*Math.max(0,1-x2*1.4):k===3?.75*a:.55*Math.max(0,1-x2*.7);
              if(k===2)hot=Math.max(hot,.95*Math.exp(-Math.pow((u-(b+3*.62+.52))/.14,2)));
              if(mode===1){const ag=(rv-fv-jt)/H*dur;if(ag>0){const k2=ss(0,.4,ag);sc*=1-k2;hot=Math.max(hot,.7*(1-k2));nn.subVectors(tv,W0v).normalize();o3.position.addScaledVector(nn,ag*.12)}}}}
          else if(VX){const ta=o.d0+.9+fr*1.6+cr.r4*.25,x2=(u-ta)/.35;
            if(x2>0){o3.position.copy(tv);o3.quaternion.copy(qq);sc=sz*(x2<1?1+2.2*Math.pow(x2-1,3)+1.2*Math.pow(x2-1,2):1)*(cr.r>.94?1.25:1);hot=.55*Math.max(0,1-x2*.7);
              if(mode===1){const ag=(rv-fv-jt)/H*dur;if(ag>0){const k2=ss(0,.4,ag);sc*=1-k2;hot=Math.max(hot,.7*(1-k2));nn.subVectors(tv,W0v).normalize();o3.position.addScaledVector(nn,ag*.12)}}}}
          else if(x>0){const xe=Math.min(x,1),e=1-Math.pow(1-xe,4),a=1-e,kk=(off+i)%5,R=o.R0*(1+cr.r*.35);
            if(o.rise){s0.copy(tv);s0.y-=R*(.55+cr.r2*.45);s0.x+=(cr.r3-.5)*R*.16;s0.z+=(cr.r4-.5)*R*.16;cp.addVectors(s0,tv).multiplyScalar(.5);cp.x+=(cr.r2-.5)*R*.1}
            else{s0.copy(o.ctr).addScaledVector(D5[kk],R);s0.x+=(cr.r2-.5)*R*.28;s0.y+=(cr.r3-.5)*R*.28;s0.z+=(cr.r4-.5)*R*.28;
            cp.addVectors(s0,tv).multiplyScalar(.5).addScaledVector(S5[kk],R*(.28+cr.r2*.3))}
            o3.position.set(a*a*s0.x+2*a*e*cp.x+e*e*tv.x,a*a*s0.y+2*a*e*cp.y+e*e*tv.y,a*a*s0.z+2*a*e*cp.z+e*e*tv.z);
            o3.quaternion.copy(cr.q).slerp(qq,sm5(e));sc=sz*(.3+.7*ss(0,.45,x))*(cr.r>.94?1.4:1);
            if(a>0){v1.subVectors(cp,s0).multiplyScalar(a).addScaledVector(v2.subVectors(tv,cp),e);const sp=8*v1.length()*Math.pow(1-xe,3)/du;
              if(sp>.05){stx=1+Math.min(4.5,sp*.05);hot=Math.min(.45,(stx-1)*.14);qa.setFromUnitVectors(XV,v1.normalize());o3.quaternion.copy(qa).slerp(qq,ss(.6,1,e))}}
            if(mode===1){const ag=(rv-fv-jt)/H*dur;if(ag>0){nn.subVectors(tv,W0v).normalize().addScaledVector(pW,.9).normalize();const e2=Math.pow(ag,1.6);o3.position.addScaledVector(nn,e2*2.2);o3.position.y-=ag*ag*.35;o3.quaternion.slerp(cr.q,ss(0,.7,ag));sc*=1-ss(0,.5,ag)}}}}
        if(sc<=1e-4){o3.scale.setScalar(0);o3.position.set(0,-99,0)}else o3.scale.set(sc*stx,sc*(1-.035*(stx-1)),sc*(1-.035*(stx-1)));
        o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);if(hot>0){cw.copy(g.c).lerp(WH,hot);cw.toArray(ccol,ci*3)}else g.c.toArray(ccol,ci*3)}
      return ci}
    // ---- doorstroom: extra blokjes in dezelfde zwerm die niet landen maar verder stromen naar het volgende onderdeel ----
    const NFL=3000,FRR=[];for(let i=0;i<NFL;i++)FRR.push({r:rnd(),r2:rnd(),r3:rnd(),r4:rnd(),q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))});
    function flowRun(o,ci){const{u,c,src,e1,e2,e3,a0,vx,R0,ex,sz,tg}=o;
      for(let i=0;i<NFL&&ci<NC;i++,ci++){const f=FRR[i],dl=o.d0+f.r*1.9,x=(u-dl)/2.3;let sc=0;
        if(x>0&&x<1){const an=a0+vx*(x*1.5+x*x*.5)*6.283+(f.r2-.5)*.9,Rr=R0*(.8+f.r3*.5);
          s0.copy(c).addScaledVector(e1,Math.cos(an)*Rr).addScaledVector(e2,Math.sin(an)*Rr).addScaledVector(e3,(f.r4-.5)*R0*.5);
          cp.copy(src);cp.x+=(f.r2-.5)*R0*.9;cp.y+=(f.r3-.5)*R0*.6;cp.z+=(f.r4-.5)*R0*.9;
          tv.copy(ex);tv.x+=(f.r2-.5)*R0*1.2;tv.y+=(f.r3-.5)*R0;tv.z+=(f.r4-.5)*R0;
          const w1=1-ss(0,.25,x),w3=Math.pow(ss(.55,1,x),1.6);o3.position.copy(s0).lerp(cp,w1).lerp(tv,w3);
          o3.quaternion.copy(f.q);sc=sz*(.35+.65*ss(0,.2,x))*(1-ss(.88,1,x))*(f.r>.94?1.3:1)}
        if(sc<=1e-4){o3.scale.setScalar(0);o3.position.set(0,-99,0)}else o3.scale.setScalar(sc);o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);cw.copy(tg[i%tg.length].c).lerp(WH,.25);cw.toArray(ccol,ci*3)}
      return ci}
    // ---- finale: reuzediafragma uit blokjes voor de lens; gaat open, we duiken erdoor tot op het glas, trekken terug terwijl dezelfde blokjes de camera rond de lens bouwen ----
    const NIR=3300,IRS=[],IRo=3.3;{const Nr=720,NB=10,per=Math.ceil((NIR-Nr)/NB),al=Math.ceil(per/5);for(let j=0;j<NIR;j++){if(j<Nr)IRS.push({ring:1,row:j%3,a:Math.floor(j/3)/(Nr/3)*6.283});else{const q=j-Nr,m=Math.floor(q/NB);IRS.push({ring:0,b:q%NB,s:Math.floor(m/5)/(al-1),w:m%5})}}}
    const LFw=new T.Vector3(),fnw=new T.Vector3(),Icw=new T.Vector3(),v3a=new T.Vector3(),v3b=new T.Vector3(),FSR=[0,1,2,3].map(()=>new T.Vector3());
    function irisP(j,op,tau,out){const I=IRS[j];let r,an,dz=0;
      if(I.ring){r=IRo+I.row*.13;an=I.a+tau*.12}else{const rIn=.2+op*(IRo-.45);r=IRo-I.s*(IRo-rIn)+(I.w-2)*.075;an=I.b*.6283+tau*.12+I.s*(1.3-.85*op);dz=-I.s*.25}
      return out.copy(Icw).addScaledVector(fe1,Math.cos(an)*r).addScaledVector(fe2,Math.sin(an)*r).addScaledVector(fnw,dz)}
    function finRun(sets,tau,rv,qCam,ci){let j=0;const op=ss(1.55,2.35,tau);
      for(const S2 of sets){for(let i=0;i<S2.n&&ci<NC&&j<NIR;i++,ci++,j++){const cr=CR[S2.off+i],g=S2.tg[i];let sc=0,hot=0;
        tv.copy(g.p).applyMatrix4(S2.PW[g.pi]);lp.copy(tv).applyMatrix4(invCam);const fv=fld(FF,lp),dn=cl((fv-FFr[0])/HF),jt=cr.r5*.05*HF;
        const ta=.15+cr.r4*1.15,x1=(tau-ta)/.6,td=2.6+dn*1.5+cr.r5*.25,x3=(tau-td)/.8;
        if(x1>0){if(x3<=0){irisP(j,op,tau,s0);o3.quaternion.copy(qCam);
            if(x1<1){const e=1-Math.pow(1-x1,3),a=1-e,src=FSR[j&3];cp.addVectors(src,s0).multiplyScalar(.5).addScaledVector(fnw,1.5).addScaledVector(fe1,(cr.r2-.5)*1.5).addScaledVector(fe2,(cr.r3-.5)*1.5);
              o3.position.set(a*a*src.x+2*a*e*cp.x+e*e*s0.x,a*a*src.y+2*a*e*cp.y+e*e*s0.y,a*a*src.z+2*a*e*cp.z+e*e*s0.z);sc=.09*(.35+.65*e);hot=.5*a+.2}
            else{o3.position.copy(s0);sc=.09;hot=.2+.15*Math.sin(tau*6+cr.r*6.28)}}
          else{irisP(j,1,td,s0);
            if(x3<1){const e=sm5(x3),a=1-e;cp.addVectors(s0,tv).multiplyScalar(.5).addScaledVector(fnw,1.2).addScaledVector(fe1,(cr.r2-.5)*2.5).addScaledVector(fe2,(cr.r3-.5)*2.5);
              o3.position.set(a*a*s0.x+2*a*e*cp.x+e*e*tv.x,a*a*s0.y+2*a*e*cp.y+e*e*tv.y,a*a*s0.z+2*a*e*cp.z+e*e*tv.z);sc=.09+(S2.sz-.09)*e;hot=.35;o3.quaternion.copy(cr.q).slerp(qCam,e)}
            else{o3.position.copy(tv);o3.quaternion.copy(qCam);const x4=(x3-1)*.8/.3;sc=S2.sz*(x4<1?1+.25*Math.sin(x4*Math.PI):1);hot=.55*Math.max(0,1-x4*.6);
              const ag=(rv-fv-jt)/HF*1.2;if(ag>0){const k2=ss(0,.4,ag);sc*=1-k2;hot=Math.max(hot,.7*(1-k2));nn.subVectors(tv,FOw).normalize();o3.position.addScaledVector(nn,ag*.12)}}}}
        if(sc<=1e-4){o3.scale.setScalar(0);o3.position.set(0,-99,0)}else o3.scale.setScalar(sc);
        o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);cw.copy(g.c).lerp(WH,hot);cw.toArray(ccol,ci*3)}}
      return ci}
    // ---- finale: wolk, stralen, klik ----
    const ORD=[1,2,5,3,4,0],FLD=.55,TC=FR+2.85;
    const CLP=[[-3.3,1.0,1.1],[3.3,1.5,-.8],[-3.0,-1.5,-1.4],[3.7,-.9,1.4],[.3,2.3,-2.5],[1.0,-2.1,2.6]].map(a=>new T.Vector3(...a)),CLW=[[.11,.17,.05],[-.14,.12,.08],[.09,-.16,.12],[.06,.13,-.07],[-.1,.15,.09],[.16,-.1,.06]];
    const Mcl=new T.Matrix4(),MA=new T.Matrix4(),MC=new T.Matrix4(),MS=new T.Matrix4(),MX=new T.Matrix4(),zPA=new T.Vector3(),zQA=new T.Quaternion(),zSA=new T.Vector3(),zPB=new T.Vector3(),zQB=new T.Quaternion(),zSB=new T.Vector3(),cpS=new T.Vector3(),cpN=new T.Vector3(),tgC=new T.Vector3(),zBD=new T.Vector3(),zBY=new T.Vector3(),zBZ=new T.Vector3(),zMB=new T.Matrix4(),zEC=new T.Euler();
    function cloudM(i,t,out){const cf=CF[i],w=CLW[i],u=t-F0,pk=portrait?.62:1;zPA.copy(CLP[i]).multiplyScalar(pk).add(fcc);zPA.y+=Math.sin(t*.35+i*1.3)*.18;zPA.x+=Math.sin(t*.22+i)*.12;
      zEC.set(cf.rot[0]+u*w[0],cf.rot[1]+u*w[1]+i,u*w[2]);zQA.setFromEuler(zEC);return out.compose(zPA,zQA,zSA.setScalar((portrait?.42:.55)*(i===4?1.5:1)))}
    function lerpM(A0,B0,g,out,gq){A0.decompose(zPA,zQA,zSA);B0.decompose(zPB,zQB,zSB);zPA.lerp(zPB,g);zQA.slerp(zQB,cl(gq==null?g:gq));zSA.lerp(zSB,cl(gq==null?g:gq));return out.compose(zPA,zQA,zSA)}
    function bodyRun(t,qCam,ci){const n=BODY.tg.length,fd=ss(F0+.2,F0+1.6,t);zBZ.subVectors(C.position,fcc).normalize();
      for(let i=0;i<n&&ci<NC;i++,ci++){const cr=CR[BODY.off+i],g=BODY.tg[i];let sc=0,hot=.1;tv.copy(g.p).applyMatrix4(camG.matrixWorld);
        const a=cr.r*6.283+(t-F0)*.07*(cr.r2>.5?1:-1),rr=2.4+cr.r3*5.5;s0.set(fcc.x+Math.cos(a)*rr,fcc.y+(cr.r4-.5)*4.2+Math.sin(t*.4+cr.r*9)*.15,fcc.z+Math.sin(a)*rr);
        const st=TC-.7+cr.r5*.2;o3.quaternion.copy(cr.q);
        if(t<st){o3.position.copy(s0);sc=(cr.r5<.55?.022*(.5+cr.r2)*fd:0);hot=0}
        else if(t<TC){const x=(t-st)/(TC-st),e=x*x*x;o3.position.copy(s0).lerp(tv,e);sc=.032*(.5+cr.r2)+(.05-.032*(.5+cr.r2))*e;hot=.1+.5*e;o3.quaternion.slerp(qCam,e)}
        else{const y=(t-TC)/(1.1+cr.r4*.2);if(y<1){nn.subVectors(tv,fcc);nn.addScaledVector(zBZ,-nn.dot(zBZ));if(nn.lengthSq()<1e-4)nn.set(1,0,0);nn.normalize();
          o3.position.copy(tv).addScaledVector(nn,(6+cr.r*3)*(1-Math.pow(1-y,2.6)));sc=.05*(1-y);hot=1-.6*y;o3.quaternion.copy(qCam)}}
        if(sc<=1e-4){o3.scale.setScalar(0);o3.position.set(0,-99,0)}else o3.scale.setScalar(sc);
        o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);cw.copy(g.c).lerp(WH,hot);cw.toArray(ccol,ci*3)}
      return ci}
    // ---- sterren (Paramount-stijl) in de finale ----
    const NSt=300,stG=new T.BufferGeometry(),stP=new Float32Array(NSt*3),stA=new Float32Array(NSt);stG.setAttribute("position",new T.BufferAttribute(stP,3));stG.setAttribute("a",new T.BufferAttribute(stA,1));
    const stc=document.createElement("canvas");stc.width=stc.height=128;{const x=stc.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.12,"rgba(255,236,210,.9)");gr.addColorStop(.35,"rgba(255,200,150,.18)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
      x.globalCompositeOperation="lighter";[[128,3],[3,128]].forEach(([w,h])=>{const g2=x.createLinearGradient(64-w/2,64-h/2,64+w/2,64+h/2);g2.addColorStop(0,"rgba(255,230,200,0)");g2.addColorStop(.5,"rgba(255,245,230,.95)");g2.addColorStop(1,"rgba(255,230,200,0)");x.fillStyle=g2;x.fillRect(64-w/2,64-h/2,w,h)})}
    const stM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{map:{value:new T.CanvasTexture(stc)},uPR:{value:DPR}},
      vertexShader:"attribute float a;varying float va;uniform float uPR;void main(){va=a;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(a*uPR*1400./max(.4,-mv.z),0.,200.);}",
      fragmentShader:"uniform sampler2D map;varying float va;void main(){vec4 c=texture2D(map,gl_PointCoord);gl_FragColor=vec4(c.rgb*vec3(3.,2.6,2.2)*min(1.,va*4.),c.a);}"});
    const stars=new T.Points(stG,stM);stars.frustumCulled=false;S.add(stars);
    const bmC=document.createElement("canvas");bmC.width=256;bmC.height=32;{const x=bmC.getContext("2d");let g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.8,"rgba(255,255,255,.5)");g.addColorStop(1,"#fff");x.fillStyle=g;x.fillRect(0,0,256,32);
      x.globalCompositeOperation="destination-in";g=x.createLinearGradient(0,0,0,32);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(.5,"#000");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,256,32)}
    const bmT=new T.CanvasTexture(bmC),bmG=new T.PlaneGeometry(1,1);bmG.translate(.5,0,0);
    const BM=[0,1,2,3,4,5].map(()=>{const m=new T.Mesh(bmG,new T.MeshBasicMaterial({map:bmT,color:new T.Color(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.visible=false;m.frustumCulled=false;S.add(m);return m});
    const FLm=[0,1,2,3,4,5,6].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:stM.uniforms.map.value,color:new T.Color(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,fog:false}));m.visible=false;m.frustumCulled=false;S.add(m);return m});
    function beam(m,a,b,w,al){zBD.subVectors(b,a);const L=zBD.length();if(al<=.003||L<1e-3){m.visible=false;return}m.visible=true;zBD.multiplyScalar(1/L);
      zBZ.subVectors(C.position,a);zBZ.addScaledVector(zBD,-zBZ.dot(zBD)).normalize();zBY.crossVectors(zBZ,zBD);zMB.makeBasis(zBD,zBY,zBZ);m.quaternion.setFromRotationMatrix(zMB);m.position.copy(a);m.scale.set(L,w,1);m.material.color.setRGB(1.3*al,1.8*al,3.2*al)}
    function flash(m,p,s,al){if(al<=.003){m.visible=false;return}m.visible=true;m.position.copy(p);m.quaternion.copy(C.quaternion);m.scale.setScalar(s);m.material.color.setRGB(1.1*al,1.05*al,1*al)}
    const SD=[];for(let i=0;i<NSt;i++)SD.push({d:rnd()*.45,ox:(rnd()-.5),oy:(rnd()-.5),oz:(rnd()-.5),sz:.03+Math.pow(rnd(),3)*.09,ph:rnd()*6.28});
    function updStars(t){const fs=(t-(FD-.6))/3.2;
      for(let i=0;i<NSt;i++){const d=SD[i],s=fs*1.3-d.d;let a=0;
        if(s>0&&s<1){const ang=-2.6+s*2.4;tv.set(FC.x+Math.cos(ang)*9+d.ox*2,1.5+Math.sin(s*Math.PI)*3.6+d.oy*2,FC.z-4+s*(CAMZ-6)+d.oz*2.5);a=Math.sin(s*Math.PI)*d.sz*2.4*(.7+.3*Math.sin(t*20+d.ph))}
        if(a<=0)tv.set(0,-99,0);stP[i*3]=tv.x;stP[i*3+1]=tv.y;stP[i*3+2]=tv.z;stA[i]=a}
      stG.attributes.position.needsUpdate=true;stG.attributes.a.needsUpdate=true}
    // lensglinster (anamorf): als de lichtveeg over het glas gaat
    const glc=document.createElement("canvas");glc.width=512;glc.height=128;{const x=glc.getContext("2d");let gr=x.createRadialGradient(256,64,0,256,64,60);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.2,"rgba(215,228,255,.6)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,512,128);
      x.filter="blur(2px)";gr=x.createLinearGradient(0,0,512,0);gr.addColorStop(0,"rgba(140,170,255,0)");gr.addColorStop(.5,"rgba(235,242,255,.95)");gr.addColorStop(1,"rgba(140,170,255,0)");x.fillStyle=gr;x.fillRect(0,61,512,6);
      gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,"rgba(200,215,255,0)");gr.addColorStop(.5,"rgba(235,242,255,.6)");gr.addColorStop(1,"rgba(200,215,255,0)");x.fillStyle=gr;x.fillRect(254,0,4,128)}
    const glint=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glc),blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,color:new T.Color(2.4,2.4,2.6)}));glint.visible=false;S.add(glint);
    // ---- presentatie-pose: heel, vaste heldenhoek, enkel een trage draai (geen kantelen) ----
    const eu=new T.Euler(0,0,0,"YXZ"),vP=new T.Vector3(),vS=new T.Vector3(),q1=new T.Quaternion(),vc=new T.Vector3();
    function pose(it,i,t,u){const cf=it.cf,s=SL[SLOT[i]],pt=portrait,ud=it.model.userData;
      slotC(SLOT[i],vc);const rl=pt?cf.relP:cf.rel;
      const sd=portrait?1:SIDE[SLOT[i]],sc=pt?cf.scP:cf.sc,rz=cf.rot[2]*sd;let x=vc.x+rl[0]*sd,y=vc.y+rl[1]+Math.sin(t*.9+i*1.7)*.04,z=vc.z+rl[2];
      let rx=cf.rot[0],ry=(cf.rot[1]+cf.spin*(u/s.E-.5))*sd;
      if(i===0){const op=bell(u-5.5,.35,.25,.45);ud.aperture(.35+.6*op)}   // lens: diafragma klikt open en dicht na de golf
      if(i===5)exAll(it,.8*(1-sm5((u-3.3)/.45)));   // kaart: drie lagen schuiven op elkaar
      if(i===4){const fp=sm5((u-5.7)/1.0);   // voorscherm: ligt eerst plat op het grote scherm, klapt er dan draaiend uit
        if(fp<1){const cb=CF[3],rb=pt?cb.relP:cb.rel,bry=(cb.rot[1]+cb.spin*(u/s.E-.5))*sd;eu.set(cb.rot[0],bry,cb.rot[2]*sd);q1.setFromEuler(eu);vS.set(-.75*sd,-.04,.16).applyQuaternion(q1);
          const dx=vc.x+rb[0]*sd+vS.x,dy=vc.y+rb[1]+Math.sin(t*.9+3*1.7)*.04+vS.y,dz=vc.z+rb[2]+vS.z;x=dx+(x-dx)*fp;y=dy+(y-dy)*fp;z=dz+(z-dz)*fp+Math.sin(Math.PI*fp)*.9;rx=cb.rot[0]+(rx-cb.rot[0])*fp;ry=bry+(ry-bry)*fp+6.283*fp*sd}}
      eu.set(rx,ry,rz);q1.setFromEuler(eu);vP.set(x,y,z);vS.setScalar(sc);it.MD.compose(vP,q1,vS);it.qd.copy(q1);it.IV.copy(it.MD).invert()}
    // ---- camera: reis-shot (rechtdoor naar voren) en cut-shots (draait naar rechts rond het onderdeel) ----
    function camPath(z,t,P,L){const py=portrait?.3:.45;P.set(0,py+Math.sin(t*.11)*.1,z);L.set(Math.sin(t*.13)*.12*14/30,P.y-.25*14/30,z-14)}
    function orbit(c,sh,x,a0,P,L){const pk=portrait?1.5:1,az=a0+sh[0]+.22*x,el=sh[1]-.03*x,r=sh[2]*(1-.05*x)*pk;
      P.set(c.x+r*Math.sin(az)*Math.cos(el),c.y+r*Math.sin(el),c.z+r*Math.cos(az)*Math.cos(el));L.copy(c)}
    // shotlijst: traag als de camera op een onderdeel focust, snelle zwiep (TRW s) bij elke wissel
    const spiral=(c,u,P,L)=>{const x=cl((u-1.0)/4.6);if(x<=0||x>=1)return;const th=-6.283*sm5(x),h=-1.5*Math.sin(6.283*x)*Math.sin(Math.PI*x),cs=Math.cos(th),sn=Math.sin(th);
      for(const V of [P,L]){const dx=V.x-c.x,dz=V.z-c.z;V.x=c.x+dx*cs-dz*sn;V.z=c.z+dx*sn+dz*cs}
      const d=Math.hypot(P.x-c.x,P.z-c.z),dl=P.distanceTo(L);P.y+=h;L.y+=h*(1-dl/Math.max(d,1))};
    // traag rondcirkelen rond het onderdeel tijdens zijn moment (begint en eindigt op het gewone pad, dus naadloos)
    const arc=(c,u,E,sd,P,L)=>{const x=cl((u-1.2)/(E-1.2));if(x<=0||x>=1)return;const th=sd*.55*Math.sin(Math.PI*x)*(x<.5?1:1)-sd*.0,b=Math.sin(Math.PI*x),cs=Math.cos(th*b),sn=Math.sin(th*b);
      for(const V of [P,L]){const dx=V.x-c.x,dz=V.z-c.z;V.x=c.x+dx*cs-dz*sn;V.z=c.z+dx*sn+dz*cs}P.y+=.9*Math.sin(Math.PI*x)*Math.sin(Math.PI*x*.5+.3)};
    const TRW=.62,P0=new T.Vector3(),L0=new T.Vector3(),P1=new T.Vector3(),L1=new T.Vector3(),sA0=new T.Spherical(),sB0=new T.Spherical(),SHOTS=[];
    {const tc=new T.Vector3();
      for(let k=0;k<5;k++){const s=SL[k],a=A[k],sc=()=>slotC(k,tc);
        SHOTS.push({a:k?a:-99,sw:false,f:(t,P,L)=>{sc();const D=HD(),u=t-a,zs=tc.z+DZ+D-.6,zh=tc.z+D+.8;camPath(u<s.TV?zs+(zh-zs)*eio(u/s.TV):zh-1.4*cl((u-s.TV)/s.H,0,1.4),t,P,L);if(k===2)spiral(tc,u,P,L);else arc(tc,u,s.E,SIDE[k],P,L)}})}
      // finale: bullet-time, één lange draai van 270° rond de zwevende onderdelen (eerst dichtbij, door de wolk, dan wijder voor de lichtstralen)
      SHOTS.push({a:F0,sw:false,f:(t,P,L)=>{const tau=t-F0,D=HD(),zs=-4*DZ+D-.6,ze=fcc.z+D+9;camPath(zs+(ze-zs)*eio(tau/2.0),t,P,L);
        const x=cl(tau/(FD-F0)),th=-4.712*(.5*x+.5*eio(x)),pk=portrait?1.5:1,r=(11-3.2*Math.sin(Math.PI*cl(x/.6))+4.5*ss(.45,1,x))*pk,el=.1+.28*Math.sin(Math.PI*x);
        v3a.set(fcc.x+r*Math.sin(th)*Math.cos(el),fcc.y+r*Math.sin(el),fcc.z+r*Math.cos(th)*Math.cos(el));v3b.copy(fcc);
        const w=eio(tau/1.8);P.lerp(v3a,w);L.lerp(v3b,w)}});
      SHOTS.push({a:FD,sw:true,tr:1.6,f:(t,P,L)=>{const fo=eio((t-FD+.4)/(END-FD+.4)),fy=portrait?.5:1,ang=.2+Math.sin(t*.13)*.04-fo*.3,dist=19.4+fo*5.4;
        P.set(fcc.x+Math.sin(ang)*dist,fcc.y+1.2-fo*.3,fcc.z+Math.cos(ang)*dist);L.set(fcc.x,fcc.y-.05-.65*fy,fcc.z)}})}
    const shotIx=t=>{let j=0;for(let i=0;i<SHOTS.length;i++)if(t>=SHOTS[i].a)j=i;return j};
    const camAt=(t,P,L)=>SHOTS[shotIx(t)].f(t,P,L);
    let camScale=.62;
    const fsrc=new T.Vector3(),fe1=new T.Vector3(),fe2=new T.Vector3(),fe3=new T.Vector3(),fex=new T.Vector3(),FRR0=3.9;let fa0=0;const sw0=new T.Vector3(),exv=new T.Vector3(),e2v=new T.Vector3(),e3v=new T.Vector3(),qC=new T.Quaternion(),qW=new T.Quaternion(),aw=new T.Vector3(),FOw=new T.Vector3(),ow=new T.Vector3(),invCam=new T.Matrix4(),gp=new T.Vector3(),MF=new T.Matrix4(),cc=new T.Vector3(),cc2=new T.Vector3(),fcc=new T.Vector3();
    // ---- captions (typewriter op intro-tijd) ----
    let lastK=-2,capT=0,tyH=null,tyP=null;
    function show(k,t){cap.classList.remove("on");lastK=k;if(k<0)return;const sp=SPECS[k];capT=t;
      cap.className="cap "+(k===5?"fin":CAPC[k]);
      cap.innerHTML=(sp.t?`<span class="t">${sp.t}</span>`:"")+`<span class="h"><em></em><u></u></span><span class="p"><em></em></span>`;
      tyH=cap.querySelector(".h em");tyP=cap.querySelector(".p em");cap.classList.add("on")}
    function type(t){if(lastK<0)return;const sp=SPECS[lastK],d=t-capT;const nh=Math.floor(cl(d/.032,0,sp.h.length)),vs=lastK<5?A[lastK]+1.0:FD+2.75,vd=lastK<5?VO[lastK]:1.9,np=Math.floor(cl((t-vs)/vd,0,1)*sp.p.length);
      const hs=sp.h.slice(0,nh),ps=sp.p.slice(0,np);if(tyH.textContent!==hs)tyH.textContent=hs;if(tyP.textContent!==ps)tyP.textContent=ps;cap.classList.toggle("typing",np<sp.p.length)}

    // ---- frame ----
    let t0=performance.now(),lastMask="",lastNow=0,fAvg=16,fN=0,curDPR=DPR;
    function setDPR(){R.setPixelRatio(curDPR);if(comp.setPixelRatio)comp.setPixelRatio(curDPR);layout();stM.uniforms.uPR.value=curDPR}
    function frame(now){raf=requestAnimationFrame(frame);
      const t=typeof window.__it==="number"?window.__it:(now-t0)/1000;
      if(typeof window.__it!=="number"&&lastNow){const dt=now-lastNow;fAvg+=(Math.min(dt,100)-fAvg)*.05;fN++;
        if(fN>40&&fAvg>21&&curDPR>.7){curDPR=Math.max(.7,curDPR*.85);setDPR();fN=0}
        else if(fN>150&&fAvg<13.5&&curDPR<DPR){curDPR=Math.min(DPR,curDPR*1.12);setDPR();fN=0}}
      lastNow=now;
      const pIn=ease((t-.3)/1.2),pOut=ease((t-1.8)/.6);
      pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");
      pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;pres.style.setProperty("--g",(130-ease((t-.9)/1.1)*160).toFixed(1)+"%");
      fcc.copy(FC);fcc.y+=.2;
      camG.position.copy(fcc);camG.scale.setScalar(portrait?.34:camScale);
      {const wY=ss(F0+2.9,F0+7.5,t);camG.rotation.set(wY*(.14+Math.sin(t*.4)*.02),wY*(-1.0+eio((t-F0)/(END-F0))*.75),0)}camG.updateMatrixWorld(true);
      LFw.set(ANC.lens.p.x,ANC.lens.p.y,ANC.lens.p.z+.62).applyMatrix4(camG.matrixWorld);fnw.set(0,0,1).transformDirection(camG.matrixWorld);fe1.set(1,0,0).transformDirection(camG.matrixWorld);fe2.set(0,1,0).transformDirection(camG.matrixWorld);Icw.copy(LFw).addScaledVector(fnw,4.8);
      FSR.forEach((v,j)=>v.copy(Icw).addScaledVector(fe1,j&1?7:-7).addScaledVector(fe2,j&2?4.5:-4.5).addScaledVector(fnw,4));
      // camera
      {camAt(t,P0,L0);
        // overgang: de vorige shot zwiept snel en vloeiend naar de nieuwe (rond het onderwerp, niet erdoor)
        const j=shotIx(t),sh=SHOTS[j],x=t-sh.a;
        const tr=sh.tr||TRW;if(j>0&&sh.sw&&x<tr){const w=sm5(x/tr),pv=SHOTS[j-1];pv.f(t,P1,L1);
          sA0.setFromVector3(P1.sub(L1));sB0.setFromVector3(P0.sub(L0));L0.lerpVectors(L1,L0,w);
          let dt=sB0.theta-sA0.theta;dt=Math.atan2(Math.sin(dt),Math.cos(dt));
          sA0.radius=Math.exp(Math.log(sA0.radius)*(1-w)+Math.log(sB0.radius)*w);sA0.phi+=(sB0.phi-sA0.phi)*w;sA0.theta+=dt*w;P0.setFromSpherical(sA0).add(L0)}
        C.position.copy(P0);C.lookAt(L0);
        C.rotateZ(Math.sin(t*.2)*.01)}
      S.userData.dust.position.x=Math.sin(t*.05)*.8;S.userData.dust.position.y=Math.sin(t*.1)*.3;
      let ci=0;
      const fin=t>=F0-.05;
      // behuizing (finale)
      const qCam=camG.getWorldQuaternion(new T.Quaternion());invCam.copy(camG.matrixWorld).invert();
      FOw.copy(FF.o).applyMatrix4(camG.matrixWorld);
      const RV=FFr[0]+HF*(t-FR)/FRd,RO=FFr[1]-HF*(t-OUT0)/OUTd,uRF=t<FR?-99:t<FR+FRd?RV:t<OUT0?99:RO;
      bar.visible=false;
      IT.forEach((it,i)=>{const k=SLOT[i],s=SL[k],u=t-A[k],endP=k<4?A[k+1]+SL[k+1].TV*.7:F0;
        // reis: opbouw uit 5 richtingen -> golf -> held; verdwijnt bij de cut nadat de camera voorbij is
        if(t<FR-.05){
          if(u>-.05&&t<endP){pose(it,i,t,u);it.pivot.visible=true;it.model.position.copy(it.inner.userData.c).multiplyScalar(-1);it.MD.decompose(it.pivot.position,it.pivot.quaternion,it.pivot.scale);it.pivot.updateMatrixWorld(true);
            const b0=.15,CL=1.5,Hh=it.r1[1]-it.r1[0],rv=it.r1[0]+Hh*(u-b0-3.95)/CL,sd2=portrait?1:SIDE[k];
            if(!it.FVs){it.FVs=Object.assign({},it.FV,{n:it.FV.n*.3})}setU(it.U,it.FVs,it.IV,rv);it.model.visible=rv>it.r1[0];it.U.uDim.value=1;it.U.uIr.value=k===1?1:0;
            if(rv<it.r1[1]+Hh*.6){partW(it,it.MB.multiplyMatrices(it.MD,it.SKT));ow.copy(it.FV.o).applyMatrix4(it.MD);
              const pc=it.pivot.position;v1.set(1,0,0).applyQuaternion(C.quaternion);v2.set(0,1,0).applyQuaternion(C.quaternion);
              sw0.copy(pc).addScaledVector(v1,sd2*6.5).addScaledVector(v2,4.2);sw0.z+=2;
              e3v.subVectors(C.position,pc).normalize();e2v.copy(v2).multiplyScalar(.8).addScaledVector(e3v,.6).normalize();e3v.crossVectors(v1,e2v).normalize();cp.subVectors(sw0,pc);
              ci=cubeRun({tg:it.tg,n:it.tg.length,off:it.off,PW:it.PW,u,mode:1,F:it.FVs,inv:it.IV,rv,H:Hh,dur:CL,sz:it.cf.cs,q:it.qd,ctr:pc,R0:it.Rb*1.35,d0:b0,f0:it.r1[0],Ow:ow,peel:it.peel,vx:-sd2,src:sw0,e1:v1,e2:e2v,e3:e3v,a0:Math.atan2(cp.dot(e2v),cp.dot(v1)),st:k,bx:it.bx,MD:it.MD,sdx:sd2,sub:i===4},ci);
              if(u<b0+4.4){const a0=Math.atan2(cp.dot(e2v),cp.dot(v1));exv.copy(pc).addScaledVector(v1,sd2*2.5).addScaledVector(v2,-4.5);exv.z-=16;
                ci=flowRun({u,d0:b0,c:pc,src:sw0,e1:v1,e2:e2v,e3:e3v,a0,vx:-sd2,R0:it.Rb*1.35*(k===0?1-.42*ss(1.2,3.2,u):1),ex:exv,sz:it.cf.cs,tg:it.tg},ci)}}
            {const B=it.bx,dx=B.max.x-B.min.x,dy=B.max.y-B.min.y,mx=(B.min.x+B.max.x)/2,my=(B.min.y+B.max.y)/2,mz=(B.min.z+B.max.z)/2,bb=b0+.9;
              if(k===1){const p=(u-bb)/1.75;if(p>-.05&&p<1.08){lv.set(mx,B.min.y+(1-cl(p))*dy,B.max.z+.04).applyMatrix4(it.MD);bar.position.copy(lv);bar.quaternion.copy(it.qd);bar.scale.set(dx*1.2,.1,1);bar.material.opacity=ss(-.05,.05,p)*(1-ss(1,1.08,p));bar.visible=true}}
              if(k===2&&u>bb-.05&&u<bb+3*.62+.6){const st=Math.min(3,Math.floor(Math.max(0,(u-bb)/.62))),h=(st+cl((u-bb-st*.62)/.4))/4;lv.set(sd2>0?B.min.x+h*dx:B.max.x-h*dx,my,mz).applyMatrix4(it.MD);bar.position.copy(lv);bar.quaternion.copy(C.quaternion);bar.scale.set(dy*1.5,.11,1);bar.material.opacity=ss(bb-.05,bb+.1,u)*(1-ss(bb+3*.62+.4,bb+3*.62+.6,u));bar.visible=true}
              if(k===4&&u>2.2&&u<3.75){const f=.8*(1-sm5((u-3.3)/.45)),Zs=.75*f*it.k,al=ss(2.2,2.5,u)*(1-ss(3.4,3.75,u)),cs=it.cf.cs;
                for(let q=0;q<260&&ci<NC;q++,ci++){const f2=FRR[q],ph=(u*2.4+f2.r)%1,zz=(f2.r2>.5?1:-1)*(ph*2-1)*Zs,a=Math.sin(ph*Math.PI)*al+1e-4;
                  lv.set(B.min.x+(.08+f2.r3*.84)*dx,B.min.y+(.1+f2.r4*.8)*dy,zz).applyMatrix4(it.MD);o3.position.copy(lv);o3.quaternion.copy(it.qd);o3.scale.set(cs*.45*a,cs*.45*a,cs*3*a);o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);cw.setRGB(1.1,1.5,2.6);cw.toArray(ccol,ci*3)}}
              if(k===3)scrUpd(i,u)}}
          else it.pivot.visible=false}
        if(!fin)return;
        // finale: onderdelen zweven in slow motion (bullet-time), schieten één voor één in een lichtstraal naar hun plek, dan klikt de behuizing in één klap dicht
        const an=ASM[i],sA=an.s*camG.scale.x/it.k,ts=FR+.1+ORD.indexOf(i)*.42,x=(t-ts)/FLD,c0=it.inner.userData.c;
        aw.copy(an.p).applyMatrix4(camG.matrixWorld);qC.setFromEuler(an.r);qW.copy(qCam).multiply(qC);MF.compose(aw,qW,vS.setScalar(sA));MA.multiplyMatrices(MF,it.SK);
        if(i===5){if(t<F0+1.6)pose(it,5,t,t-A[4]);exAll(it,0)}
        cloudM(i,t,Mcl);MC.multiplyMatrices(Mcl,it.SKT);
        if(i===5&&t<F0+1.6){MS.multiplyMatrices(it.MD,it.SKT);lerpM(MS,MC,eio((t-F0)/1.6),MC)}
        cpS.copy(c0).applyMatrix4(MC);
        if(x<=0)MX.copy(MC);else if(x>=1)MX.copy(MA);else{const ge=eio(cl((x-.18)/.82)),g=ge-.1*Math.sin(Math.PI*cl(x/.3));lerpM(MC,MX.copy(MA),g,MX,eio(x))}
        if(x>1&&x<1.6){const y=(x-1)/.6;MX.decompose(zPA,zQA,zSA);zSA.multiplyScalar(1+.07*Math.sin(y*Math.PI)*(1-y));MX.compose(zPA,zQA,zSA)}
        MX.decompose(zPA,zQA,zSA);it.pivot.position.copy(zPA);it.pivot.quaternion.copy(zQA);it.pivot.scale.setScalar(zSA.x/it.k);it.model.position.set(0,0,0);it.pivot.updateMatrixWorld(true);
        const gone=i!==0&&i!==4&&t>TC+.06;it.pivot.visible=!gone;it.model.visible=!gone;it.U.uDim.value=1;it.U.uIr.value=i===1?1:0;
        if(x<=0&&i!==5){it.MD.copy(Mcl);it.IV.copy(Mcl).invert();setU(it.U,it.FVs||it.FV,it.IV,it.r1[0]+(it.r1[1]-it.r1[0])*1.3*(t-F0-.4-i*.22)/1.3)}else setU(it.U,FF,invCam,t<OUT0?99:RO);
        if(i===0)it.model.userData.aperture(.35+.6*ss(FD-.4,FD+.3,t)*(1-ss(FD+1.6,FD+2.3,t)));
        if(i===3){SCR[0].m.material.opacity=.95*ss(F0+1,F0+2,t)*(1-ss(TC-.1,TC,t));if(t<TC)scrDraw(SCR[0],"live",0,Math.floor(t-F0)+14)}
        if(i===4){SCR[1].m.material.opacity=ss(F0+1,F0+2,t)*(1-ss(OUT0,OUT0+.3,t));scrDraw(SCR[1],"live",0,Math.floor(t-F0)+14)}
        partW(it,it.MB.copy(MX));
        // lichtstraal + flits bij het vastklikken
        {const m=BM[i];tgC.copy(c0).applyMatrix4(MA);
          if(x>0&&x<1){it.MB.decompose(zPA,zQA,zSA);cpN.copy(c0).applyMatrix4(MX);beam(m,cpS,cpN,.16,ss(0,.15,x)*1.2)}
          else if(x>=1){const y=(t-ts-FLD)/.9;beam(m,cpS,tgC,.16*(1-.8*cl(y)),y<1?Math.pow(1-y,2)*1.2:0)}else m.visible=false;
          const y2=t-ts-FLD;flash(FLm[i],tgC,2.4,y2>0?Math.exp(-y2*7)*1.6:0)}
        if(t>=OUT0)ci=cubeRun({tg:it.tg,n:FINN[i],off:it.off,PW:it.PW,u:0,mode:2,F:FF,inv:invCam,rv:RO,H:HF,dur:OUTd,sz:.055,q:qW,bc:camG.position},ci)});
      // behuizing: stroomt uit dezelfde 5 richtingen
      camG.visible=t>=TC-.02;
      if(fin){setU(BODY.U,FF,invCam,t<OUT0?FFr[0]+HF*(t-TC)/.22:RO);
        {const y=t-TC;flash(FLm[6],fcc,11,y>-.25?(y<0?ss(-.25,0,y)*.35:Math.exp(-y*5.5)*1.5):0)}
        if(t<TC+1.3)ci=bodyRun(t,qCam,ci);
        else if(t>=OUT0)ci=cubeRun({tg:BODY.tg,n:BODY.tg.length,off:BODY.off,PW:BODY.PW,u:0,mode:2,F:FF,inv:invCam,rv:RO,H:HF,dur:OUTd,sz:.055,q:qCam,bc:camG.position},ci)}
      updStars(t);hideFrom(ci);cubes.instanceMatrix.needsUpdate=true;cubes.instanceColor.needsUpdate=true;
      // lichtveeg + strip-softbox + achtergrondgloed + lensglinster
      {let sw=0,sx=0;const SWK=[1,.35,.6,.28,.35];for(let k=0;k<5;k++){const m=t-A[k]-SL[k].TV-.6,M=SL[k].H-.6;if(m>-.3&&m<M+.3){sw=Math.max(sw,bell(m+.3,.5,M-.6,.5)*SWK[k]*.55);sx=(m+.3)/(M+.6)}}
        swp.intensity=sw*4.5;swp.position.set(-14+28*sx,6,7);
        // strip-softbox veegt over het onderdeel terwijl het uit het donker komt (de onthulling)
        let si=0,sxx=0;cc.set(0,0,0);for(let k=0;k<5;k++){const m=t-A[k]-SL[k].TV+.9,M=3.2;if(m>-.2&&m<M+.4){si=bell(m+.2,.5,M-.6,.6)*(k===1?.4:1);sxx=(m+.2)/(M+.6);slotC(k,cc)}}
        {const m=t-(FR+.6);if(m>-.2&&m<3.4){si=Math.max(si,bell(m+.2,.5,2.4,.6));sxx=(m+.2)/3.6;cc.copy(fcc)}}
        if(strip){strip.intensity=si*8;strip.position.set(cc.x-6.5+13*sxx,cc.y+2.4,cc.z+7.5);strip.lookAt(cc);strip.rotateZ(.25)}
        let bi=0;for(let k=0;k<5;k++){const u=t-A[k],E=SL[k].E;if(u>-.5&&u<E+.6){bi=Math.max(bi,ss(.5,2.6,u)*(1-ss(E-.2,E+.6,u)));slotC(k,cc2)}}
        if(fin){bi=Math.max(bi,ss(F0,FR,t)*(1-ss(OUT0-.2,OUT0+1,t))*1.25);cc2.copy(fcc)}
        for(let j=0;j<3;j++){const m=BEAM[j];m.visible=false;continue;if(m.visible){const sx=(j-1)*2.6+Math.sin(t*.2+j)*.4,a=bi*(j===1?.045:.025)*(.8+.2*Math.sin(t*.7+j*2));m.material.color.setRGB(a*.85,a*.92,a);m.position.set(cc2.x+sx,cc2.y+4.5,cc2.z-3.5);m.quaternion.copy(C.quaternion);m.rotateZ((j-1)*.32+.12);m.scale.set(1.4+j%2*.5,16,1)}}
        bgl.visible=bi>.003;if(bgl.visible){bgl.material.color.setRGB(.022*bi,.024*bi,.029*bi);nn.subVectors(cc2,C.position).normalize();bgl.position.copy(cc2).addScaledVector(nn,14);bgl.quaternion.copy(C.quaternion)}
        const gA=0;
        glint.visible=gA>.01;if(glint.visible){if(t<F0){const L=IT[0];gp.set(0,0,L.zf).applyMatrix4(L.MD)}else gp.set(ANC.lens.p.x,ANC.lens.p.y,ANC.lens.p.z+.62).applyMatrix4(camG.matrixWorld);
          glint.position.copy(gp);glint.scale.set(4*gA,1*gA,1)}}
      // captions: tekst links terwijl het onderdeel rechts staat
      let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+.9&&t<A[i]+SL[i].E+.45)k=i;if(t>=FD-.2&&t<OUT0+.35)k=5;
      if(k!==lastK)show(k,t);type(t);
      // outro: de pagina komt zacht van de randen binnen terwijl de camera uiteenvalt (geen zwart beeld ertussen)
      {let mk="none";if(t>OUT0+.15){const y=125*(1-eio((t-OUT0-.15)/1.85)),x=Math.max(0,y-48);mk=`radial-gradient(circle at 50% 44%,#000 ${x.toFixed(2)}vmax,transparent ${y.toFixed(2)}vmax)`}
        if(mk!==lastMask){lastMask=mk;ov.style.webkitMaskImage=mk;ov.style.maskImage=mk}}
      grade.uniforms.uT.value=t;{const ar=innerWidth/innerHeight;grade.uniforms.uBar.value=portrait?0:Math.max(0,(1-ar/2.2)/2)*ss(.2,1.6,t)*(1-ss(OUT0,OUT0+1.2,t))}
      comp.render();
      if(t>=END&&!skipped){skipped=true;done()}
    }
    const au=new Audio("vo.mp3");au.preload="auto";
    function go(){ov.classList.add("go");const b=ov.querySelector(".snd");if(b)b.remove();t0=performance.now();raf=requestAnimationFrame(frame);window.__introEND=END;try{au.currentTime=0;au.play().catch(()=>{})}catch(e){}}
    window.__introAudio=au;
    if(typeof window.__it==="number"){go();return}
    au.play().then(()=>{au.pause();au.currentTime=0;go()}).catch(()=>{const b=document.createElement("div");b.className="snd";b.innerHTML="<b>▶</b><span>Klik om te starten</span><i>met geluid</i>";ov.appendChild(b);gate=go});
  }
})();
