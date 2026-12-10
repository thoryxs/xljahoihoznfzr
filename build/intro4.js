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
    const DPR=Math.min(3,Math.max(devicePixelRatio||1,3840/Math.max(innerWidth,innerHeight)));R.setPixelRatio(DPR);R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.physicallyCorrectLights=true;R.setClearColor(0,1);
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
    const rim=new T.DirectionalLight(0xbfd6ff,6);rim.position.set(8,3,-7);S.add(rim);
    const rim2=new T.DirectionalLight(0xffe6d0,2.4);rim2.position.set(-9,1,-5);S.add(rim2);
    const fill=new T.DirectionalLight(0xffffff,.25);fill.position.set(3,-4,8);S.add(fill);
    // lichtveeg (zoals in een productreclame): glijdt over elk onderdeel tijdens zijn moment
    const swp=new T.DirectionalLight(0xf4f7ff,0);S.add(swp);
    // echte strip-softbox (RectAreaLight): een lichtband die als reflectie over glas en metaal schuift
    const hasRA=!!(T.RectAreaLightUniformsLib&&T.RectAreaLight);if(hasRA)T.RectAreaLightUniformsLib.init();
    const strip=hasRA?new T.RectAreaLight(0xf3f6ff,0,1.5,10):null;if(strip)S.add(strip);
    // studio-achtergrond: zachte lichtvlek achter het onderdeel (diepte + scheiding van het zwart)
    const bgc=document.createElement("canvas");bgc.width=bgc.height=256;{const x=bgc.getContext("2d"),gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.2,"rgba(255,255,255,.7)");gr.addColorStop(.5,"rgba(255,255,255,.22)");gr.addColorStop(.78,"rgba(255,255,255,.05)");gr.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=gr;x.fillRect(0,0,256,256)}
    const bgl=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(bgc),color:0x000000,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));bgl.position.z=-14;bgl.scale.set(19,15,1);bgl.renderOrder=-1;S.add(bgl);
    // stofdeeltjes voor diepte
    {const n=6000,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*40;p[i*3+1]=(Math.random()-.5)*28;p[i*3+2]=30-Math.random()*(5*DZ+60)}g.setAttribute("position",new T.BufferAttribute(p,3));
      const sc=document.createElement("canvas");sc.width=sc.height=64;const x=sc.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,235,215,.9)");gr.addColorStop(1,"rgba(255,235,215,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);
      const dust=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(sc),size:.07,transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending}));S.add(dust);S.userData.dust=dust}

    // post: render (MSAA) -> bloom -> grade (ACES, sRGB, vignet, korrel)
    const W0=innerWidth,H0=innerHeight;
    const rt=(!window.__nomsaa&&R.capabilities.isWebGL2&&T.WebGLMultisampleRenderTarget)?new T.WebGLMultisampleRenderTarget(W0*DPR,H0*DPR,{format:T.RGBAFormat,type:T.HalfFloatType}):undefined;if(rt)rt.samples=4;
    const comp=new T.EffectComposer(R,rt);comp.addPass(new T.RenderPass(S,C));comp.addPass(new T.ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform sampler2D tDiffuse;varying vec2 v;void main(){vec4 c=texture2D(tDiffuse,v);if(!(c.r>=0.)||!(c.g>=0.)||!(c.b>=0.))c=vec4(0.);gl_FragColor=vec4(min(c.rgb,vec3(6.)),1.);}"}));
    const bloom=new T.UnrealBloomPass(new T.Vector2(W0,H0),.18,.4,1.1);comp.addPass(bloom);if(window.__nobloom)bloom.enabled=false;
    const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uFade:{value:1}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uFade;varying vec2 v;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 d=v-.5;float k=dot(d,d);vec2 o=d*.0007*(.3+k*2.);vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
        vec3 st=vec3(0.);for(int i=1;i<=12;i++){float f=float(i),w=exp(-f*.28);vec2 q=vec2(f*.011,0.);st+=(max(texture2D(tDiffuse,v+q).rgb-1.2,0.)+max(texture2D(tDiffuse,v-q).rgb-1.2,0.))*w;}
        
        c=aces(c*.85);c=pow(c,vec3(1./2.2));c*=1.-smoothstep(.12,.8,k)*.7;c+=(h(v*1800.+fract(uT*7.))-.5)*.02;gl_FragColor=vec4(c*uFade,1.);}`});
    comp.addPass(grade);

    const P=A6P2(T,R);
    let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
    // ---- 3D-golf ----
    // veld = afstand tot een oorsprong (per as gewogen) + golvende ruis -> een bol/cilindervormig front met een grillige rand, in de eigen ruimte van het onderdeel.
    // Exact hetzelfde veld in de shader (mesh wordt zichtbaar) en in JS (blokjes laten los), zodat ze naadloos op elkaar aansluiten.
    const NZG="float nz(vec3 p){return sin(p.x*1.3+1.7*sin(p.y*.9))*sin(p.y*1.1+1.3*sin(p.z*1.2))*sin(p.z*.8+1.5*sin(p.x*1.4));}\n";
    const nz=(x,y,z)=>Math.sin(x*1.3+1.7*Math.sin(y*.9))*Math.sin(y*1.1+1.3*Math.sin(z*1.2))*Math.sin(z*.8+1.5*Math.sin(x*1.4));
    function fld(F,p){const dx=(p.x-F.o.x)*F.s.x,dy=(p.y-F.o.y)*F.s.y,dz=(p.z-F.o.z)*F.s.z,q=F.f;return Math.sqrt(dx*dx+dy*dy+dz*dz)+F.n*(nz(p.x*q,p.y*q,p.z*q)+.5*nz(p.x*q*2.3+4.1,p.y*q*2.3+1.7,p.z*q*2.3+2.9))}
    const mkU=()=>({uDim:{value:1},uRev:{value:-99},uInv:{value:new T.Matrix4()},uO:{value:new T.Vector3()},uS:{value:new T.Vector3(1,1,1)},uN:{value:0},uF:{value:1}});
    function setU(U,F,inv,rv){U.uRev.value=rv;U.uInv.value.copy(inv);U.uO.value.copy(F.o);U.uS.value.copy(F.s);U.uN.value=F.n;U.uF.value=F.f}
    function patch(root,U){root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];
      const nm=mats.map(m0=>{const m=m0.clone();if(m0.userData.sdk)m.extensions={derivatives:true};m.onBeforeCompile=sh=>{P.sdPatch(sh,m);for(const k in U)sh.uniforms[k]=U[k];
        sh.vertexShader="uniform mat4 uInv;varying vec3 vIp;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vIp=(uInv*modelMatrix*wq).xyz;");
        sh.fragmentShader="float gEg=0.;uniform float uRev,uN,uF,uDim;uniform vec3 uO,uS;varying vec3 vIp;\n"+NZG+sh.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n {vec3 q=vIp*uF;float fv=length((vIp-uO)*uS)+uN*(nz(q)+.5*nz(q*2.3+vec3(4.1,1.7,2.9)));if(fv>uRev)discard;gEg=(1.-smoothstep(0.,.07,uRev-fv))*step(uRev,90.);}").replace("#include <dithering_fragment>","gl_FragColor.rgb*=uDim;gl_FragColor.rgb+=vec3(.5,.66,1.)*gEg*.55;\n#include <dithering_fragment>")};
        m.customProgramCacheKey=()=>"rev8"+m0.type+(m0.map?1:0)+(m0.transparent?1:0)+(m0.userData.sdk?"s":"");return m});o.material=Array.isArray(o.material)?nm:nm[0]})}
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
      it.zf=bx.max.z;it.ctr=ctr;it.Rb=Rb;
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
      {sz:3.1,n:1900,cs:.055,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.8,rot:[.08,-.55,0],spin:.35,sh1:[-.6,-.12,9.5],sh2:[.55,.5,9],rev:{o:[.5,.5,0],s:[.3,.3,1],n:.2,f:2.2},peel:[0,0,1]},
      {sz:2.9,n:1800,cs:.05,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.8,rot:[-.12,-.5,0],spin:.3,sh1:[.55,-.1,9],sh2:[-.4,.6,8.5],rev:{o:[.5,.5,0],s:[.25,.25,1],n:.15,f:2.6},peel:[0,0,1]},
      {sz:2.9,n:1800,cs:.06,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.8,rot:[-.14,-.5,-.08],spin:.35,sh1:[-.65,.05,9.5],sh2:[.5,.55,9],rev:{o:[.5,.5,.5],s:[1,1,1],n:.22,f:2.0},peel:[0,.4,.7]},
      {sz:3.0,n:1400,cs:.055,rel:[.35,.25,-.7],relP:[.05,.45,-.6],sc:1,scP:.72,rot:[.05,-.4,0],spin:.22,sh1:[-.6,-.08,11.5],sh2:[2.6,.38,11],rev:{o:[.5,.5,0],s:[.25,.25,1],n:.18,f:2.2},peel:[0,0,1]},
      {sz:1.5,n:1000,cs:.045,rel:[-1.15,-.75,1.3],relP:[-.55,-1.0,1.1],sc:1,scP:.75,rot:[.04,-.25,0],spin:.22,sh1:[-.6,-.08,11.5],sh2:[2.6,.38,11],rev:{o:[.5,.5,0],s:[.25,.25,1],n:.12,f:3},peel:[0,0,1]},
      {sz:2.15,n:1300,cs:.045,rel:[0,0,0],relP:[0,0,0],sc:1,scP:.85,rot:[.18,-.45,.12],spin:.4,sh1:[.6,-.05,8],sh2:[-.45,.55,7.5],rev:{o:[.5,.5,0],s:[.3,.3,1],n:.12,f:3.5},peel:[0,0,1]}];
    CF.forEach(c=>c.noex=1);
    const IT=[lensM,P.sensor(),P.battery(),P.screen(5.7,3.3,.06),P.screen(2.5,2.6,.06,true),P.sd()].map((m,i)=>mkItem(m,CF[i]));
    const SLOT=[0,1,2,3,3,4],SLI=[0,1,2,3,5];
    IT[1].model.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{m.envMapIntensity=(m.envMapIntensity==null?1:m.envMapIntensity)*.5;if(m.color&&!m.transparent)m.color.multiplyScalar(.7)})});
    const ASM=[ANC.lens,ANC.sensor,ANC.battery,{p:new T.Vector3(0,.15,-fz),r:new T.Euler(0,Math.PI,0),s:1},{p:new T.Vector3(-2.05,.55,fz),r:new T.Euler(0,0,0),s:1},ANC.sd];
    const AX=(x,y,z)=>new T.Vector3(x,y,z);
    const FINN=IT.map(it=>Math.floor(it.tg.length*.55));  // minder blokjes per onderdeel in de finale
    const camG=new T.Group();S.add(camG);
    const BODY={pivot:camG,model:camBare,U:mkU()};camG.add(camBare);patch(camBare,BODY.U);camG.visible=false;camBare.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>{if(m.color)m.color.multiplyScalar(.5);m.envMapIntensity=(m.envMapIntensity==null?1:m.envMapIntensity)*.55})});
    BODY.tg=sample(camG,2600);BODY.off=OFF;OFF+=2600;BODY.PW=[camG.matrixWorld];
    // golf van de finale: vertrekt vanuit de lens en loopt als een bol over de hele camera
    // golf van de finale: klimt van onder naar boven over de hele camera, met grillige hoogteverschillen
    const bb=new T.Box3();BODY.tg.forEach(g=>bb.expandByPoint(g.p));const bc0=bb.getCenter(new T.Vector3());
    const FF={o:new T.Vector3(bc0.x,bb.min.y-.6,bc0.z),s:new T.Vector3(.28,1,.28),n:.16,f:1.1};
    let FFr=[1e9,-1e9];BODY.tg.forEach(g=>{const v=fld(FF,g.p);FFr[0]=Math.min(FFr[0],v);FFr[1]=Math.max(FFr[1],v)});FFr=[FFr[0]-.05,FFr[1]+.05];const HF=FFr[1]-FFr[0];

    // ---- kubusjes ----
    const NC=9400,cg=new T.RoundedBoxGeometry(1,1,1,1,.16);
    const cubes=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:0xffffff,metalness:.55,roughness:.3}),NC);
    cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);cubes.frustumCulled=false;S.add(cubes);
    const ccol=new Float32Array(NC*3);cubes.instanceColor=new T.InstancedBufferAttribute(ccol,3);cubes.instanceColor.setUsage(T.DynamicDrawUsage);
    const NCR=OFF,CR=[];for(let i=0;i<NCR;i++)CR.push({r:rnd(),r2:rnd(),r3:rnd(),r4:rnd(),r5:rnd(),q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))});
    const cw=new T.Color(),WH=new T.Color(0x8a93a6),o3=new T.Object3D(),tv=new T.Vector3(),s0=new T.Vector3(),cp=new T.Vector3(),nn=new T.Vector3(),qa=new T.Quaternion();
    const lp=new T.Vector3(),pW=new T.Vector3(),W0v=new T.Vector3(),XV=new T.Vector3(1,0,0),v1=new T.Vector3(),v2=new T.Vector3();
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
          if(VX){const ta=o.d0+.9+fr*1.6+cr.r4*.25,x2=(u-ta)/.35;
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
    // ---- sterren (Paramount-stijl) in de finale ----
    const NSt=300,stG=new T.BufferGeometry(),stP=new Float32Array(NSt*3),stA=new Float32Array(NSt);stG.setAttribute("position",new T.BufferAttribute(stP,3));stG.setAttribute("a",new T.BufferAttribute(stA,1));
    const stc=document.createElement("canvas");stc.width=stc.height=128;{const x=stc.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.12,"rgba(255,236,210,.9)");gr.addColorStop(.35,"rgba(255,200,150,.18)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
      x.globalCompositeOperation="lighter";[[128,3],[3,128]].forEach(([w,h])=>{const g2=x.createLinearGradient(64-w/2,64-h/2,64+w/2,64+h/2);g2.addColorStop(0,"rgba(255,230,200,0)");g2.addColorStop(.5,"rgba(255,245,230,.95)");g2.addColorStop(1,"rgba(255,230,200,0)");x.fillStyle=g2;x.fillRect(64-w/2,64-h/2,w,h)})}
    const stM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{map:{value:new T.CanvasTexture(stc)},uPR:{value:DPR}},
      vertexShader:"attribute float a;varying float va;uniform float uPR;void main(){va=a;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(a*uPR*1400./max(.4,-mv.z),0.,200.);}",
      fragmentShader:"uniform sampler2D map;varying float va;void main(){vec4 c=texture2D(map,gl_PointCoord);gl_FragColor=vec4(c.rgb*vec3(3.,2.6,2.2)*min(1.,va*4.),c.a);}"});
    const stars=new T.Points(stG,stM);stars.frustumCulled=false;S.add(stars);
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
      const sd=portrait?1:SIDE[SLOT[i]],x=vc.x+rl[0]*sd,y=vc.y+rl[1]+Math.sin(t*.9+i*1.7)*.04,z=vc.z+rl[2],sc=pt?cf.scP:cf.sc;
      const rx=cf.rot[0],ry=(cf.rot[1]+cf.spin*(u/s.E-.5))*sd,rz=cf.rot[2]*sd;
      if(i===0){const op=bell(u-s.TH-.8,.5,.4,.6);ud.aperture(.35+.6*op)}   // lens: diafragma gaat even open en dicht
      eu.set(rx,ry,rz);q1.setFromEuler(eu);vP.set(x,y,z);vS.setScalar(sc);it.MD.compose(vP,q1,vS);it.qd.copy(q1);it.IV.copy(it.MD).invert()}
    // ---- camera: reis-shot (rechtdoor naar voren) en cut-shots (draait naar rechts rond het onderdeel) ----
    function camPath(z,t,P,L){const py=portrait?.3:.45;P.set(0,py+Math.sin(t*.11)*.1,z);L.set(Math.sin(t*.13)*.12*14/30,P.y-.25*14/30,z-14)}
    function orbit(c,sh,x,a0,P,L){const pk=portrait?1.5:1,az=a0+sh[0]+.22*x,el=sh[1]-.03*x,r=sh[2]*(1-.05*x)*pk;
      P.set(c.x+r*Math.sin(az)*Math.cos(el),c.y+r*Math.sin(el),c.z+r*Math.cos(az)*Math.cos(el));L.copy(c)}
    // shotlijst: traag als de camera op een onderdeel focust, snelle zwiep (TRW s) bij elke wissel
    const TRW=.62,P0=new T.Vector3(),L0=new T.Vector3(),P1=new T.Vector3(),L1=new T.Vector3(),sA0=new T.Spherical(),sB0=new T.Spherical(),SHOTS=[];
    {const tc=new T.Vector3();
      for(let k=0;k<5;k++){const s=SL[k],a=A[k],sc=()=>slotC(k,tc);
        SHOTS.push({a:k?a:-99,sw:false,f:(t,P,L)=>{sc();const D=HD(),u=t-a,zs=tc.z+DZ+D-.6,zh=tc.z+D+.8;camPath(u<s.TV?zs+(zh-zs)*eio(u/s.TV):zh-1.4*cl((u-s.TV)/s.H,0,1.4),t,P,L)}})}
      SHOTS.push({a:F0,sw:false,f:(t,P,L)=>{const D=HD(),zs=-4*DZ+D-.6,ze=fcc.z+D+9;camPath(zs+(ze-zs)*eio((t-F0)/(FT1-F0+.4)),t,P,L)}});
      SHOTS.push({a:FT1,sw:true,tr:1.6,f:(t,P,L)=>orbit(fcc,[-.25,.06,14],(t-FT1)/(FD-FT1)*3.2,camG.rotation.y,P,L)});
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
    let t0=performance.now(),lastMask="";
    function frame(now){raf=requestAnimationFrame(frame);
      const t=typeof window.__it==="number"?window.__it:(now-t0)/1000;
      const pIn=ease((t-.3)/1.2),pOut=ease((t-1.8)/.6);
      pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");
      pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;pres.style.setProperty("--g",(130-ease((t-.9)/1.1)*160).toFixed(1)+"%");
      fcc.copy(FC);fcc.y+=.2;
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
      camG.position.copy(fcc);camG.scale.setScalar(portrait?.34:camScale);
      camG.rotation.set(.14+Math.sin(t*.4)*.02,-1.0+eio((t-F0)/(END-F0))*.75,0);camG.updateMatrixWorld(true);const qCam=camG.getWorldQuaternion(new T.Quaternion());invCam.copy(camG.matrixWorld).invert();
      FOw.copy(FF.o).applyMatrix4(camG.matrixWorld);
      if(fin){fe1.set(1,0,0).applyQuaternion(C.quaternion);const up=v2.set(0,1,0).applyQuaternion(C.quaternion);fsrc.copy(fcc).addScaledVector(fe1,8).addScaledVector(up,5);
        fe3.subVectors(C.position,fcc).normalize();fe2.copy(up).multiplyScalar(.8).addScaledVector(fe3,.6).normalize();fe3.crossVectors(fe1,fe2).normalize();cp.subVectors(fsrc,fcc);fa0=Math.atan2(cp.dot(fe2),cp.dot(fe1))}
      const RV=FFr[0]+HF*(t-FR)/FRd,RO=FFr[1]-HF*(t-OUT0)/OUTd,uRF=t<FR?-99:t<FR+FRd?RV:t<OUT0?99:RO;
      IT.forEach((it,i)=>{const k=SLOT[i],s=SL[k],u=t-A[k],endP=k<4?A[k+1]+SL[k+1].TV*.7:FT1;
        // reis: opbouw uit 5 richtingen -> golf -> held; verdwijnt bij de cut nadat de camera voorbij is
        if(t<FR-.05){
          if(u>-.05&&t<endP){pose(it,i,t,u);it.pivot.visible=true;it.model.position.copy(it.inner.userData.c).multiplyScalar(-1);it.MD.decompose(it.pivot.position,it.pivot.quaternion,it.pivot.scale);it.pivot.updateMatrixWorld(true);
            const b0=.15,CL=1.5,Hh=it.r1[1]-it.r1[0],rv=it.r1[0]+Hh*(u-b0-3.95)/CL,sd2=portrait?1:SIDE[k];
            if(!it.FVs){it.FVs=Object.assign({},it.FV,{n:it.FV.n*.3})}setU(it.U,it.FVs,it.IV,rv);it.model.visible=rv>it.r1[0];it.U.uDim.value=1;
            if(rv<it.r1[1]+Hh*.6){partW(it,it.MB.multiplyMatrices(it.MD,it.SKT));ow.copy(it.FV.o).applyMatrix4(it.MD);
              const pc=it.pivot.position;v1.set(1,0,0).applyQuaternion(C.quaternion);v2.set(0,1,0).applyQuaternion(C.quaternion);
              sw0.copy(pc).addScaledVector(v1,sd2*6.5).addScaledVector(v2,4.2);sw0.z+=2;
              e3v.subVectors(C.position,pc).normalize();e2v.copy(v2).multiplyScalar(.8).addScaledVector(e3v,.6).normalize();e3v.crossVectors(v1,e2v).normalize();cp.subVectors(sw0,pc);
              ci=cubeRun({tg:it.tg,n:it.tg.length,off:it.off,PW:it.PW,u,mode:1,F:it.FVs,inv:it.IV,rv,H:Hh,dur:CL,sz:it.cf.cs,q:it.qd,ctr:pc,R0:it.Rb*1.35,d0:b0,f0:it.r1[0],Ow:ow,peel:it.peel,vx:-sd2,src:sw0,e1:v1,e2:e2v,e3:e3v,a0:Math.atan2(cp.dot(e2v),cp.dot(v1))},ci);
              if(u<b0+4.4){const a0=Math.atan2(cp.dot(e2v),cp.dot(v1));exv.copy(pc).addScaledVector(v1,sd2*2.5).addScaledVector(v2,-4.5);exv.z-=16;
                ci=flowRun({u,d0:b0,c:pc,src:sw0,e1:v1,e2:e2v,e3:e3v,a0,vx:-sd2,R0:it.Rb*1.35,ex:exv,sz:it.cf.cs,tg:it.tg},ci)}}}
          else it.pivot.visible=false}
        if(!fin)return;
        // finale: elk onderdeel staat al op zijn plek in de camera; enkel de blokjes stromen samen
        const an=ASM[i],sA=an.s*camG.scale.x/it.inner.userData.k;
        aw.copy(an.p).applyMatrix4(camG.matrixWorld);qC.setFromEuler(an.r);qW.copy(qCam).multiply(qC);MF.compose(aw,qW,vS.setScalar(sA));
        if(t>=FR-.05){it.pivot.visible=true;it.pivot.position.copy(aw);it.pivot.quaternion.copy(qW);it.pivot.scale.setScalar(sA);it.model.position.set(0,0,0);it.pivot.updateMatrixWorld(true);
          if(i===0)it.model.userData.aperture(.35);setU(it.U,FF,invCam,uRF);it.model.visible=t>=FR;
          if(t>FD+.2&&(i===1||i===2||i===5))it.pivot.visible=false}
        partW(it,it.MB.multiplyMatrices(MF,it.SK));
        if(i===3){it.pivot.visible=false;return}
        if(t<FR+FRd+.7)ci=cubeRun({tg:it.tg,n:FINN[i],off:it.off,PW:it.PW,u:t-F0,mode:1,F:FF,inv:invCam,rv:RV,H:HF,dur:1.2,sz:.055,q:qW,ctr:fcc,R0:FRR0,d0:.5,f0:FFr[0],Ow:FOw,vx:-1,src:fsrc,e1:fe1,e2:fe2,e3:fe3,a0:fa0},ci);
        else if(t>=OUT0&&(i===0||i===3||i===4))ci=cubeRun({tg:it.tg,n:FINN[i],off:it.off,PW:it.PW,u:0,mode:2,F:FF,inv:invCam,rv:RO,H:HF,dur:OUTd,sz:.055,q:qW,bc:camG.position},ci)});
      // behuizing: stroomt uit dezelfde 5 richtingen
      camG.visible=t>=FR-.02;
      if(fin){setU(BODY.U,FF,invCam,uRF);
        if(t<FR+FRd+.7)ci=cubeRun({tg:BODY.tg,n:BODY.tg.length,off:BODY.off,PW:BODY.PW,u:t-F0,mode:1,F:FF,inv:invCam,rv:RV,H:HF,dur:1.2,sz:.055,q:qCam,ctr:fcc,R0:FRR0,d0:.5,f0:FFr[0],Ow:FOw,vx:-1,src:fsrc,e1:fe1,e2:fe2,e3:fe3,a0:fa0},ci);
        if(t<F0+5){fex.copy(fcc).addScaledVector(fe1,-9).addScaledVector(fe2,3);fex.z-=6;ci=flowRun({u:t-F0,d0:.5,c:fcc,src:fsrc,e1:fe1,e2:fe2,e3:fe3,a0:fa0,vx:-1,R0:FRR0,ex:fex,sz:.055,tg:BODY.tg},ci)}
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
        bgl.visible=bi>.003;if(bgl.visible){bgl.material.color.setRGB(.03*bi,.032*bi,.038*bi);nn.subVectors(cc2,C.position).normalize();bgl.position.copy(cc2).addScaledVector(nn,14);bgl.quaternion.copy(C.quaternion)}
        const gA=0;
        glint.visible=gA>.01;if(glint.visible){if(t<F0){const L=IT[0];gp.set(0,0,L.zf).applyMatrix4(L.MD)}else gp.set(ANC.lens.p.x,ANC.lens.p.y,ANC.lens.p.z+.62).applyMatrix4(camG.matrixWorld);
          glint.position.copy(gp);glint.scale.set(4*gA,1*gA,1)}}
      // captions: tekst links terwijl het onderdeel rechts staat
      let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+.9&&t<A[i]+SL[i].E+.45)k=i;if(t>=FD-.2&&t<OUT0+.35)k=5;
      if(k!==lastK)show(k,t);type(t);
      // outro: de pagina komt zacht van de randen binnen terwijl de camera uiteenvalt (geen zwart beeld ertussen)
      {let mk="none";if(t>OUT0+.15){const y=125*(1-eio((t-OUT0-.15)/1.85)),x=Math.max(0,y-48);mk=`radial-gradient(circle at 50% 44%,#000 ${x.toFixed(2)}vmax,transparent ${y.toFixed(2)}vmax)`}
        if(mk!==lastMask){lastMask=mk;ov.style.webkitMaskImage=mk;ov.style.maskImage=mk}}
      grade.uniforms.uT.value=t;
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
