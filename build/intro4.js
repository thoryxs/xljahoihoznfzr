(function intro(){
  const ov=document.getElementById("intro");
  let seen=false;try{seen=localStorage.getItem("a6-intro")==="1"}catch(e){}
  const RMi=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let R=null,skipped=false,raf=0;
  function done(){try{localStorage.setItem("a6-intro","1")}catch(e){}ov.classList.add("out");document.documentElement.classList.remove("intro-on");dispatchEvent(new Event("a6-intro-done"));setTimeout(()=>{cancelAnimationFrame(raf);ov.remove();if(R){R.dispose();R.forceContextLoss&&R.forceContextLoss()}},900)}
  if(seen||RMi||!ov){if(ov)ov.remove();document.documentElement.classList.remove("intro-on");return}
  function skip(){if(skipped)return;skipped=true;done()}
  ov.addEventListener("click",skip);{const nv=document.querySelector("nav");if(nv)nv.addEventListener("click",()=>{if(!skipped)skip()})}addEventListener("keydown",e=>{if(e.key==="Escape")skip()});
  let guard=setTimeout(skip,20000);
  A6THREE(true).then(()=>Promise.race([document.fonts&&document.fonts.load?Promise.all([document.fonts.load("500 40px Inter"),document.fonts.load("700 40px Inter")]).catch(()=>0):0,new Promise(r=>setTimeout(r,1500))])).then(run).catch(e=>{console.error("intro",e&&e.stack||e);skip()});

  const SPECS=[
    {t:"Lens",h:"f/2.0 tot f/4.0",p:"Het eerste meebewegende diafragma in een DJI-actiecamera. 155° beeldhoek."},
    {t:"Sensor",h:"1/1.1 inch",p:"Vierkante sensor met pixels van 2,4 μm en tot 13,5 stops dynamisch bereik."},
    {t:"Batterij",h:"1950 mAh",p:"Tot 240 minuten filmen. Werkt van -20 °C tot 45 °C."},
    {t:"Schermen",h:"1,46″ + 2,5″",p:"Een scherm voor en achter, allebei tot 800 nits."},
    {t:"Opslag",h:"50 GB ingebouwd",p:"64 GB aan boord, uit te breiden met microSD tot 1 TB."},
    {t:"",h:"Osmo Action 6",p:"4K tot 120 fps · 1/1.1″ sensor · waterdicht tot 20 m · 149 g"}];
  // ---- tijdlijn (s) ----
  // elk onderdeel: B opbouw, V golf naar 'schoon', AS samenkomen (lens: telescoop, sensor: waaier, batterij: schelp; schermen en SD blijven heel), M eigen moment, K afbreken
  const PRES=2.3,SL=[{B:2.0,V:1.0,AS:1.8,M:1.9,K:.9},{B:2.0,V:1.0,AS:1.9,M:1.6,K:.9},{B:2.0,V:1.0,AS:2.1,M:1.3,K:.9},{B:2.0,V:1.0,AS:.2,M:3.7,K:.9},{B:1.8,V:.9,AS:.2,M:3.0,K:.9}],A=[];
  {let a=PRES;SL.forEach((s,k)=>{A.push(a);s.A0=s.B+s.V+.15;s.M0=s.A0+s.AS;s.K0=s.M0+s.M;s.E=s.K0+s.K;a+=s.K0+.25})}
  // finale: pas als het laatste onderdeel volledig afgebroken is. Exploded view in blokjes -> onderdelen slaan er één voor één in -> één golf vanaf de lens -> tonen, terugtrekken -> camera valt uiteen en de pagina komt van de randen binnen
  const F0=A[4]+SL[4].E+.15,FA=F0+2.6,SPC=.48,SLM=.85,FR=FA+5*SPC+SLM+.45,FRd=1.6,FD=FR+FRd+.15,OUT0=FD+4.6,OUTd=1.5,END=OUT0+2.1;
  const CAPC=["left","right","left","right","left"];
  // productreis: elk onderdeel staat op zijn eigen plek; de camera rijdt naar het volgende terwijl het vorige uiteenvalt
  const DX=24,OFFX=[0,1,2,3,4,5].map(k=>k*DX);
  function camX(t){let x=0;for(let k=0;k<5;k++){const a=A[k]+SL[k].K0+.2,b=(k<4?A[k+1]:F0)+1.65;x+=DX*eio((t-a)/(b-a))}return x}
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=cl(t);return 1-Math.pow(1-t,3)},eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},sm5=t=>{t=cl(t);return t*t*t*(t*(t*6-15)+10)};
  const bell=(m,a,h,d)=>sm5(m/a)*(1-sm5((m-a-h)/d));

  function run(){
    clearTimeout(guard);if(skipped)return;
    const T=THREE,cv=document.getElementById("introcv"),cap=document.getElementById("introcap"),pres=document.getElementById("intropres");
    try{R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:"high-performance"})}catch(e){return skip()}
    if(!R||!R.getContext())return skip();
    const DPR=Math.min(devicePixelRatio||1,2);R.setPixelRatio(DPR);R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.physicallyCorrectLights=true;R.setClearColor(0,1);
    const S=new T.Scene(),C=new T.PerspectiveCamera(28,1,1,300);
    // studio-omgeving: zwart met softboxen (productfotografie) -> strakke reflecties en randlicht
    {const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(40,40,40),new T.MeshBasicMaterial({color:0x000000,side:T.BackSide})));
      // softboxen met zachte afval naar de randen -> reflecties met verloop i.p.v. egale grijze vlakken
      const sbc=document.createElement("canvas");sbc.width=sbc.height=128;{const x=sbc.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"#fff");gr.addColorStop(.45,"#bbb");gr.addColorStop(.8,"#333");gr.addColorStop(1,"#000");x.fillStyle=gr;x.fillRect(0,0,128,128)}
      const sbT=new T.CanvasTexture(sbc);
      const box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i*1.6),map:sbT,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
      box(14,5,0,16,3,0xffffff,3.6);box(1.4,16,-15,2,4,0xfff0e4,3.5);box(1.2,16,15,1,-3,0xc8dcff,7);box(18,1,0,4,-16,0xffffff,5);box(6,2,4,-10,8,0xffffff,.3);
      const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(e,.02).texture;pm.dispose()}
    const CAMZ=21.6;S.fog=new T.Fog(0x000000,21,48);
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
    {const n=2600,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=-30+Math.random()*(5*DX+60);p[i*3+1]=(Math.random()-.5)*28;p[i*3+2]=-20+Math.random()*30}g.setAttribute("position",new T.BufferAttribute(p,3));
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
      void main(){vec2 d=v-.5;float k=dot(d,d);vec2 o=d*.002*(.3+k*2.);vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
        vec3 st=vec3(0.);for(int i=1;i<=12;i++){float f=float(i),w=exp(-f*.28);vec2 q=vec2(f*.011,0.);st+=(max(texture2D(tDiffuse,v+q).rgb-1.2,0.)+max(texture2D(tDiffuse,v-q).rgb-1.2,0.))*w;}
        c+=dot(st,vec3(.33))*vec3(.28,.45,1.)*.07;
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
    const mkU=()=>({uRev:{value:-99},uInv:{value:new T.Matrix4()},uO:{value:new T.Vector3()},uS:{value:new T.Vector3(1,1,1)},uN:{value:0},uF:{value:1}});
    function setU(U,F,inv,rv){U.uRev.value=rv;U.uInv.value.copy(inv);U.uO.value.copy(F.o);U.uS.value.copy(F.s);U.uN.value=F.n;U.uF.value=F.f}
    function patch(root,U){root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];
      const nm=mats.map(m0=>{const m=m0.clone();if(m0.userData.sdk)m.extensions={derivatives:true};m.onBeforeCompile=sh=>{P.sdPatch(sh,m);for(const k in U)sh.uniforms[k]=U[k];
        sh.vertexShader="uniform mat4 uInv;varying vec3 vIp;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vIp=(uInv*modelMatrix*wq).xyz;");
        sh.fragmentShader="uniform float uRev,uN,uF;uniform vec3 uO,uS;varying vec3 vIp;\n"+NZG+sh.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n {vec3 q=vIp*uF;float fv=length((vIp-uO)*uS)+uN*(nz(q)+.5*nz(q*2.3+vec3(4.1,1.7,2.9)));if(fv>uRev)discard;}")};
        m.customProgramCacheKey=()=>"rev6"+m0.type+(m0.map?1:0)+(m0.transparent?1:0)+(m0.userData.sdk?"s":"");return m});o.material=Array.isArray(o.material)?nm:nm[0]})}
    function norm(model,size){const g=new T.Group(),b=new T.Box3().setFromObject(model),c=b.getCenter(new T.Vector3());model.position.sub(c);g.add(model);g.userData.c=c.clone();g.userData.k=size/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);return g}
    // oppervlak-sampling (gewogen naar oppervlak)
    function sample(root,n){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),tris=[];let tot=0;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),im=new T.Matrix4();
      root.traverse(o=>{if(!o.isMesh||!o.visible)return;const mat=okMat(o);if(!mat)return;
        const col=(mat.color?mat.color.clone():new T.Color(.3,.3,.3));if(mat.map)col.set(0x3a3c40);col.lerp(new T.Color(0x6a6e76),.25);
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
        const col=(mat.color?mat.color.clone():new T.Color(.3,.3,.3));if(mat.map)col.set(0x3a3c40);col.lerp(new T.Color(0x6a6e76),.25);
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

    // ---- onderdelen: elk een eigen grootte, hoek, plek en manier van opbouwen ----
    // build: swirl = draaikolk rond de optische as · drop = laagjes zakken van boven neer · fill = vult op als een laadbalk · scan = pixels rij per rij naar voren · stream = dubbele datahelix
    // rev = oorsprong van de golf (fractie van de bounding box), weging per as, ruis; peel = richting waarin de blokjes loslaten
    const camBare=P.camera({bare:true}),ANC=camBare.userData.anchors,fz=3.31/2;
    const lensM=P.lens();lensM.userData.aperture(.35);
    const CF=[
      {sz:3.1,n:1900,cs:.055,cor:1,build:"swirl",pos:[.28,.02,0],posP:[0,.2,.7],asm:"tele",rx:[.1,-1.45,0],rot:[.1,-.62,0],spin:.4,rev:{o:[.5,.5,0],s:[.3,.3,1],n:.2,f:2.2},peel:[0,0,1]},
      {sz:2.9,n:1800,cs:.05,cor:2,build:"drop",pos:[-.24,0,0],posP:[0,.2,.8],asm:"fan",rx:[-1.25,.5,0],rot:[-1.0,.62,0],spin:.5,rev:{o:[.5,.5,0],s:[.25,.25,1],n:.15,f:2.6},peel:[0,0,1]},
      {sz:2.9,n:1800,cs:.06,cor:3,build:"fill",pos:[.24,-.02,0],posP:[0,.2,.7],asm:"case",dl:[0,.1,.38,.38,.62,.62],rx:[.42,-.7,0],rot:[-.14,-.5,-.1],spin:.4,rev:{o:[.5,.5,.5],s:[1,1,1],n:.22,f:2.0},peel:[0,.4,.7]},
      {sz:3.0,n:1400,cs:.055,cor:0,build:"scan",noex:1,pos:[-.31,.06,-.6],posP:[0,.3,.72],rx:[.1,1.05,0],rot:[.2,.4,0],spin:.22,rev:{o:[.5,.5,0],s:[.25,.25,1],n:.18,f:2.2},peel:[0,0,1]},
      {sz:1.5,n:1000,cs:.045,cor:0,build:"scan",noex:1,pos:[-.03,-.09,1.6],posP:[0,-.02,.72],rx:[.06,-1.0,0],rot:[.04,-.38,0],spin:.22,rev:{o:[.5,.5,0],s:[.25,.25,1],n:.12,f:3},peel:[0,0,1]},
      {sz:2.15,n:1300,cs:.045,cor:4,build:"stream",noex:1,pos:[.22,.02,1.0],posP:[0,.2,.8],rx:[.25,.95,.1],rot:[.12,.42,.2],spin:.45,rev:{o:[.5,.5,0],s:[.3,.3,1],n:.12,f:3.5},peel:[0,0,1]}];
    const IT=[lensM,P.sensor(),P.battery(),P.screen(5.7,3.3,.32),P.screen(2.5,2.6,.3,true),P.sd()].map((m,i)=>mkItem(m,CF[i]));
    const SLOT=[0,1,2,3,3,4];
    const ASM=[ANC.lens,ANC.sensor,ANC.battery,{p:new T.Vector3(0,.15,-fz),r:new T.Euler(0,Math.PI,0),s:1},{p:new T.Vector3(-2.05,.55,fz),r:new T.Euler(0,0,0),s:1},ANC.sd];
    // exploded view: verschuiving (lokaal in de camera) van waaruit elk onderdeel inschuift
    const EXP=[new T.Vector3(0,0,6.4),new T.Vector3(0,0,3.6),new T.Vector3(-.4,-5.2,0),new T.Vector3(0,0,-5),new T.Vector3(-.3,.2,4.4),new T.Vector3(5,0,0)];
    const ORD=[1,2,5,3,4,0];             // volgorde van inslaan
    const AX=(x,y,z)=>new T.Vector3(x,y,z),SPIN=[[AX(0,0,1),5.2],[AX(0,0,1),2.4],[AX(0,1,0),3.4],[AX(1,0,0),2.2],[AX(0,1,0),-2.6],[AX(0,0,1),3.0]];
    const FINN=IT.map(it=>Math.floor(it.tg.length*.55));  // minder blokjes per onderdeel in de finale
    const camG=new T.Group();S.add(camG);
    const BODY={pivot:camG,model:camBare,U:mkU()};camG.add(camBare);patch(camBare,BODY.U);camG.visible=false;
    BODY.tg=sample(camG,2600);BODY.off=OFF;OFF+=2600;BODY.PW=[camG.matrixWorld];
    // golf van de finale: vertrekt vanuit de lens en loopt als een bol over de hele camera
    const FF={o:new T.Vector3().copy(ANC.lens.p).add(new T.Vector3(0,0,.6)),s:new T.Vector3(1,1,1),n:.35,f:1.3};
    let FFr=[1e9,-1e9];BODY.tg.forEach(g=>{const v=fld(FF,g.p);FFr[0]=Math.min(FFr[0],v);FFr[1]=Math.max(FFr[1],v)});FFr=[FFr[0]-.05,FFr[1]+.05];const HF=FFr[1]-FFr[0];

    // ---- kubusjes ----
    const NC=9400,cg=new T.RoundedBoxGeometry(1,1,1,1,.16);
    const cubes=new T.InstancedMesh(cg,new T.MeshPhysicalMaterial({color:0xffffff,metalness:.55,roughness:.3,clearcoat:.6,clearcoatRoughness:.2}),NC);
    cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);cubes.frustumCulled=false;S.add(cubes);
    const ccol=new Float32Array(NC*3);cubes.instanceColor=new T.InstancedBufferAttribute(ccol,3);cubes.instanceColor.setUsage(T.DynamicDrawUsage);
    const NCR=OFF,CR=[];for(let i=0;i<NCR;i++)CR.push({r:rnd(),r2:rnd(),r3:rnd(),r4:rnd(),r5:rnd(),q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))});
    const cw=new T.Color(),WH=new T.Color(0xdfe4ee),qI=new T.Quaternion(),qS=new T.Quaternion(),IMP=IT.map(()=>({p:new T.Vector3(),t0:0})),o3=new T.Object3D(),tv=new T.Vector3(),s0=new T.Vector3(),cp=new T.Vector3(),nn=new T.Vector3(),qa=new T.Quaternion(),CD=[0,1,2,3,4].map(()=>new T.Vector3());
    const lp=new T.Vector3(),lt=new T.Vector3(),pW=new T.Vector3(),nW=new T.Vector3(),W0v=new T.Vector3(),hx=new T.Vector3(),q2=new T.Quaternion();
    function hideFrom(i){o3.scale.setScalar(0);o3.position.set(0,-99,0);o3.updateMatrix();for(;i<NC;i++)cubes.setMatrixAt(i,o3.matrix)}

    // ---- layout ----
    let hw=4,hh=2.3,portrait=false;
    function layout(){const Wd=innerWidth,Hd=innerHeight;R.setSize(Wd,Hd,false);comp.setSize(Wd,Hd);C.aspect=Wd/Hd;C.updateProjectionMatrix();portrait=Wd/Hd<.95;
      hh=Math.tan(14*Math.PI/180)*CAMZ;hw=hh*C.aspect}
    addEventListener("resize",layout);layout();
    // 5 hoeken: linksboven, rechtsboven, linksonder, rechtsonder (iets hoger), midden onder
    const CORN=[[-1,1],[1,1],[-1,-1],[1,-.55],[0,-1]];
    function corner(k,cr,out){const c=CORN[k];return out.set(c[0]*(hw+3)+(cr.r-.5)*3,c[1]*(hh+2.4)+(cr.r2-.5)*3,(cr.r3-.5)*6)}
    const MID={r:.5,r2:.5,r3:.5};

    // ---- blokjes ----
    // mode 0 = instromen (baan per 'manier'), mode 1 = de 3D-golf maakt het onderdeel schoon: blokjes laten los weg van de oorsprong en krimpen,
    // mode 2 = afbreken: de golf loopt terug, blokjes verschijnen op het oppervlak en vliegen weg (één willekeurige richting, of in de outro naar alle kanten)
    // draaikolk (finale): elk blokje komt van ver rond de camera binnen langs een spiraal om één as; snelheid -> lichtstreep
    const VA=new T.Vector3(.12,1,.28).normalize(),XV=new T.Vector3(1,0,0),vk=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3();
    function vpos(a,cr,ctr,out){out.subVectors(tv,ctr);const r0=out.length();if(r0<1e-4)out.set(cr.r-.5,cr.r2-.5,cr.r3-.5);out.normalize();
      const th=a*a*(3.2+cr.r*3.4)*(cr.r2>.12?1:-1),c=Math.cos(th),sn=Math.sin(th);vk.crossVectors(VA,out);const kd=VA.dot(out);
      out.multiplyScalar(c).addScaledVector(vk,sn).addScaledVector(VA,kd*(1-c));
      return out.multiplyScalar(r0+a*a*(6.5+cr.r3*7.5)).add(ctr).addScaledVector(VA,a*(cr.r4-.5)*7.5)}
    function cubeRun(o,ci){const{tg,n,off,PW,u,mode,F,rv,H,dur,sz,imp,tt,bd,build,inv}=o,qq=o.q,kc=o.k;
      if(o.Ow)W0v.copy(o.Ow);if(o.peel)pW.copy(o.peel).applyQuaternion(qq);else pW.set(0,0,0);nW.set(0,0,1).applyQuaternion(qq);
      const cx0=o.cx||0;if(build==="arc")for(let j=0;j<5;j++){corner(j,MID,CD[j]);CD[j].x+=cx0;CD[j].sub(o.ctr).normalize()}
      for(let i=0;i<n&&ci<NC;i++,ci++){const cr=CR[off+i],g=tg[i];let stx=1,hot=0;
        tv.copy(g.p).applyMatrix4(PW[g.pi]);lp.copy(tv).applyMatrix4(inv);
        const fv=fld(F,lp),jt=cr.r5*.05*H;let sc=0;
        if(mode===2){const b=(fv+jt-rv)/H*dur;
          if(b>0){if(o.burst){nn.subVectors(tv,o.bc).normalize();cp.subVectors(C.position,tv).normalize();nn.addScaledVector(cp,.55);nn.x+=(cr.r2-.5)*.8;nn.y+=(cr.r3-.5)*.8+.15;nn.z+=(cr.r4-.5)*.8;nn.normalize();const e=Math.pow(b,1.5);o3.position.copy(tv).addScaledVector(nn,e*(2.6+cr.r*2.6))}
            else{const e=Math.pow(b,2.1);o3.position.copy(tv).addScaledVector(o.dir,e*(7+cr.r*5));o3.position.x+=(cr.r2-.5)*e*3;o3.position.y+=(cr.r3-.5)*e*3;o3.position.z+=(cr.r4-.5)*e*3}
            o3.quaternion.copy(qq).slerp(cr.q,ss(0,1.2,b));sc=sz*ss(0,.14,b)*(1-ss(o.burst?.9:.75,o.burst?1.6:1.35,b))*(cr.r>.94?1.4:1)}}
        else{let dl,du;
          if(build==="arc"){const kk=kc<0?i%5:kc,cd=CD[kk],proj=((tv.x-o.ctr.x)*cd.x+(tv.y-o.ctr.y)*cd.y+(tv.z-o.ctr.z)*cd.z)/4;dl=(.5-.5*cl(proj,-1,1))*.6+cr.r4*.25;du=1.05+cr.r5*.5}
          else if(build==="vortex"){dl=(o.d0||0)+cr.r4*.75+cr.r*.2;du=1.35+cr.r5*.75}
          else{dl=bd[i]*.95+cr.r4*.15;du=.75+cr.r5*.3}
          const x=(u-dl)/du;
          if(x>0){const e=x>=1?1:1-Math.pow(1-x,4),a=1-e;corner(kc<0?i%5:kc,cr,s0);s0.x+=cx0;
            // doel; bij 'swirl' eerst gedraaid en verder van de as, ontrolt naar de echte plek
            if(build==="swirl"&&a>0){const th=a*a*(2.6+cr.r*1.4),c=Math.cos(th),s=Math.sin(th),k2=1+a*.6;lt.set((lp.x*c-lp.y*s)*k2,(lp.x*s+lp.y*c)*k2,lp.z+a*1.5).applyMatrix4(o.Mp)}else lt.copy(tv);
            if(build==="drop"){cp.copy(lt).addScaledVector(nW,3.2+cr.r*1.8);cp.x+=(s0.x-lt.x)*.25;cp.y+=(s0.y-lt.y)*.25}
            else{cp.addVectors(s0,lt).multiplyScalar(.5);const px=-(lt.y-s0.y),py=lt.x-s0.x,sw=build==="stream"?(cr.r2-.5)*.1:(cr.r2-.5)*.7;cp.x+=px*sw;cp.y+=py*sw;cp.z+=build==="scan"?4+cr.r*2.5:build==="stream"?1.2+cr.r*.6:2.5+cr.r*3}
            o3.position.set(a*a*s0.x+2*a*e*cp.x+e*e*lt.x,a*a*s0.y+2*a*e*cp.y+e*e*lt.y,a*a*s0.z+2*a*e*cp.z+e*e*lt.z);
            if(build==="stream"&&a>0){hx.set(-(lt.y-s0.y),lt.x-s0.x,0).normalize();const ph=e*10+(cr.r2>.5?Math.PI:0),rr=a*.6;o3.position.addScaledVector(hx,Math.sin(ph)*rr);o3.position.z+=Math.cos(ph)*rr}
            o3.quaternion.copy(cr.q).slerp(qq,sm5(e));sc=sz*(.3+.7*ss(0,.45,x))*(cr.r>.94?1.4:1);
            if(build==="vortex"){vpos(a,cr,o.vc,v1);o3.position.copy(v1);
              if(a>0){const x2=Math.max(0,x-.025),e2=1-Math.pow(1-x2,4);vpos(1-e2,cr,o.vc,v2);v1.sub(v2);const sp=v1.length()/(.025*du);
                if(sp>1e-3){stx=1+Math.min(5.5,sp*.075);hot=Math.min(.85,(stx-1)*.3);qa.setFromUnitVectors(XV,v1.normalize());o3.quaternion.copy(qa).slerp(qq,ss(.55,1,e))}}}
            if(mode===1){const ag=(rv-fv-jt)/H*dur;if(ag>0){nn.subVectors(tv,W0v).normalize().addScaledVector(pW,.9).normalize();const e2=Math.pow(ag,1.6);o3.position.addScaledVector(nn,e2*2.2);o3.position.y-=ag*ag*.35;o3.quaternion.slerp(cr.q,ss(0,.7,ag));sc*=1-ss(0,.5,ag)}}}}
        // schokgolf bij elke inslag: ring die over de blokjes loopt, ze even naar buiten duwt en oplicht
        let wv=0;if(imp&&sc>1e-4){for(let m=0;m<imp.length;m++){const ta=tt-imp[m].t0;if(ta<=0||ta>1.2)continue;const d=tv.distanceTo(imp[m].p);wv+=Math.exp(-Math.pow((d-ta*6.5)*1.5,2))*Math.exp(-ta*2.4)}
          if(wv>0){nn.subVectors(tv,o.bc);nn.normalize();o3.position.addScaledVector(nn,wv*.3);sc*=1+wv*.8}}
        if(sc<=1e-4){o3.scale.setScalar(0);o3.position.set(0,-99,0)}else o3.scale.set(sc*stx,sc*(1-.035*(stx-1)),sc*(1-.035*(stx-1)));
        o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);if(wv>0||hot>0){cw.copy(g.c).lerp(WH,Math.min(1,wv*.9+hot));cw.toArray(ccol,ci*3)}else g.c.toArray(ccol,ci*3)}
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
        if(s>0&&s<1){const ang=-2.6+s*2.4;tv.set(OFFX[5]+Math.cos(ang)*9+d.ox*2,1.5+Math.sin(s*Math.PI)*3.6+d.oy*2,-4+s*(CAMZ-6)+d.oz*2.5);a=Math.sin(s*Math.PI)*d.sz*2.4*(.7+.3*Math.sin(t*20+d.ph))}
        if(a<=0)tv.set(0,-99,0);stP[i*3]=tv.x;stP[i*3+1]=tv.y;stP[i*3+2]=tv.z;stA[i]=a}
      stG.attributes.position.needsUpdate=true;stG.attributes.a.needsUpdate=true}
    // lensglinster (anamorf): als de lichtveeg over het glas gaat
    const glc=document.createElement("canvas");glc.width=512;glc.height=128;{const x=glc.getContext("2d");let gr=x.createRadialGradient(256,64,0,256,64,60);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.2,"rgba(215,228,255,.6)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,512,128);
      x.filter="blur(2px)";gr=x.createLinearGradient(0,0,512,0);gr.addColorStop(0,"rgba(140,170,255,0)");gr.addColorStop(.5,"rgba(235,242,255,.95)");gr.addColorStop(1,"rgba(140,170,255,0)");x.fillStyle=gr;x.fillRect(0,61,512,6);
      gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,"rgba(200,215,255,0)");gr.addColorStop(.5,"rgba(235,242,255,.6)");gr.addColorStop(1,"rgba(200,215,255,0)");x.fillStyle=gr;x.fillRect(254,0,4,128)}
    const glint=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glc),blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,color:new T.Color(2.4,2.4,2.6)}));glint.visible=false;S.add(glint);

    // ---- presentatie-pose + eigen moment per onderdeel ----
    const eu=new T.Euler(0,0,0,"YXZ"),vP=new T.Vector3(),vS=new T.Vector3(),q1=new T.Quaternion();
    function pose(it,i,t,u,live){const cf=it.cf,s=SL[SLOT[i]],m=u-s.M0,pt=portrait,ud=it.model.userData;
      let x=(pt?cf.posP[0]:cf.pos[0])*hw+OFFX[SLOT[i]],y=(pt?cf.posP[1]:cf.pos[1])*hh+Math.sin(t*.9+i*1.7)*.05,z=pt?0:cf.pos[2],sc=pt?cf.posP[2]:1;
      // van de 'exploded'-hoek naar de heldenhoek terwijl de stukken samenkomen
      const w=eio((u-s.A0+.2)/(Math.max(s.AS,1.7)+.3)),drift=(-.5+eio(u/(s.E+.4)))*cf.spin;
      let rx=cf.rx[0]+(cf.rot[0]-cf.rx[0])*w,ry=cf.rx[1]+(cf.rot[1]-cf.rx[1])*w+drift,rz=cf.rx[2]+(cf.rot[2]-cf.rx[2])*w;
      // stukken komen vloeiend samen (geen klikken): telescoop = alles tegelijk, waaier = lagen draaien en zakken samen, schelp = binnenkant eerst, dan sluit de behuizing
      const nm=it.mov.length,AS=s.AS;
      it.mov.forEach((j,r)=>{let f;
        if(cf.asm==="tele"){const x=cl((u-s.A0-r*.05)/(AS-.05*(nm-1)));f=1-eio(x)}
        else if(cf.asm==="fan"){const x=cl((u-s.A0-r*.07)/(AS-.07*(nm-1)));f=1-sm5(x)}
        else{const d=cf.dl[r]*AS,x=cl((u-s.A0-d)/(AS*.62));f=1-eio(x)}
        ud.setEx(j,f*(portrait?.68:1))});
      if(i===0){const op=bell(m-.1,.35,.25,.45);if(live)ud.aperture(.35+.6*op)}   // lens: diafragma gaat even open en dicht
      if(i===1){const g=bell(m,.4,.3,.4);rx+=.3*g}                                  // sensor kantelt naar je toe
      if(i===2){const g=bell(m,.5,.45,.5);rx+=.9*g;ry+=.25*g}                       // batterij toont de gouden contacten
      // schermen: diep zwart glas; de strip-softbox glijdt erover terwijl het kleine scherm naar voren schuift
      if(i===3||i===4){const g=eio((m-.4)/2.4);if(i===4){x+=(pt?.05:.07)*hw*g;y+=(pt?-.02:.03)*hh*g;z+=1.3*g;ry+=.22*g;rx-=.05*g}else{z-=.5*g;ry-=.12*g}}   // het kleine scherm schuift naar voren
      if(i===5){const g=bell(m,1.1,.8,1.0);rx+=.4*g;ry+=.18*eio(m/2.6);z+=.7*g;y+=.04*hh*g}      // microSD komt naar je toe en kantelt in de lichtveeg
      eu.set(rx,ry,rz);q1.setFromEuler(eu);vP.set(x,y,z);vS.setScalar(sc);it.MD.compose(vP,q1,vS);it.qd.copy(q1);it.IV.copy(it.MD).invert()}
    // schokgolf-ringen voor de inslagen in de finale
    const rgc=document.createElement("canvas");rgc.width=rgc.height=256;{const x=rgc.getContext("2d"),gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.6,"rgba(200,215,255,0)");gr.addColorStop(.84,"rgba(225,235,255,.25)");gr.addColorStop(.9,"rgba(255,255,255,1)");gr.addColorStop(.94,"rgba(210,225,255,.15)");gr.addColorStop(1,"rgba(200,215,255,0)");x.fillStyle=gr;x.fillRect(0,0,256,256)}
    const rgT=new T.CanvasTexture(rgc),RINGS=[];for(let i=0;i<12;i++){const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:rgT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,color:new T.Color(.55,.58,.68)}));m.visible=false;m.frustumCulled=false;S.add(m);RINGS.push(m)}
    const Z1=new T.Vector3(0,0,1);
    const DB=[],DBC=new T.Color(0x80858e);for(let i=0;i<6*320;i++){const u=rnd()*2-1,ph=rnd()*6.283,r=Math.sqrt(1-u*u);DB.push({d:new T.Vector3(r*Math.cos(ph),u,r*Math.sin(ph)),sp:2.4+Math.pow(rnd(),1.5)*6.5,sz:.024+rnd()*.034,life:.7+rnd()*.65,q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6)),ax:new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),w:(rnd()-.5)*18})}
    let camScale=.62;
    const qC=new T.Quaternion(),qW=new T.Quaternion(),aw=new T.Vector3(),exL=new T.Vector3(),exV=new T.Vector3(),ctrV=new T.Vector3(),FOw=new T.Vector3(),ow=new T.Vector3(),invCam=new T.Matrix4(),gp=new T.Vector3();

    // ---- captions (typewriter op intro-tijd) ----
    let lastK=-2,capT=0,tyH=null,tyP=null;
    function show(k,t){cap.classList.remove("on");lastK=k;if(k<0)return;const sp=SPECS[k];capT=t;
      cap.className="cap "+(k===5?"fin":CAPC[k]);
      cap.innerHTML=(sp.t?`<span class="t">${sp.t}</span>`:"")+`<span class="h"><em></em><u></u></span><span class="p"><em></em></span>`;
      tyH=cap.querySelector(".h em");tyP=cap.querySelector(".p em");cap.classList.add("on")}
    function type(t){if(lastK<0)return;const sp=SPECS[lastK],d=t-capT;const nh=Math.floor(cl(d/.032,0,sp.h.length)),np=Math.floor(cl((d-.032*sp.h.length-.12)/.01,0,sp.p.length));
      const hs=sp.h.slice(0,nh),ps=sp.p.slice(0,np);if(tyH.textContent!==hs)tyH.textContent=hs;if(tyP.textContent!==ps)tyP.textContent=ps;cap.classList.toggle("typing",np<sp.p.length)}

    // ---- frame ----
    let t0=performance.now(),lastMask="";
    function frame(now){raf=requestAnimationFrame(frame);
      const t=typeof window.__it==="number"?window.__it:(now-t0)/1000;
      const pIn=ease((t-.3)/1.2),pOut=ease((t-1.8)/.6);
      pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");
      pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;pres.style.setProperty("--g",(130-ease((t-.9)/1.1)*160).toFixed(1)+"%");
      // camera: rustige drift; per onderdeel een trage dolly in en terug; finale: in voor de inslagen, daarna rustig achteruit (niet te dicht)
      {let push=0,orb=0;for(let k=0;k<5;k++){const x=(t-A[k])/(SL[k].E+.6);if(x>0&&x<1){push+=Math.sin(Math.PI*x)*.9;orb+=(k%2?-1:1)*.075*Math.sin(Math.PI*x)}}
        const fa=eio((t-FA)/(FD-FA)),fo=eio((t-FD+.4)/(END-FD+.4)),fy=eio((t-FR)/(FD+1.2-FR))*(portrait?.5:1);
        const swF=ss(F0-.9,F0+.9,t)*(1-eio((t-F0-.9)/(FR+.3-F0-.9)));   // camera zwaait mee met de draaikolk
        const ang=Math.sin(t*.13)*.04+orb+fa*.22-fo*.3-.5*swF,dist=CAMZ-push-fa*2.2+fo*5.4+1.2*swF;
        const cxt=camX(t);C.position.set(cxt+Math.sin(ang)*dist,.6+Math.sin(t*.11)*.25+fa*.8-fo*.3+1.3*swF,Math.cos(ang)*dist);
        {const dL=t-(FA+5*SPC+SLM),kick=dL>0?Math.exp(-dL*3.2)*(1-Math.exp(-dL*28)):0,fv=28-3*kick;if(Math.abs(C.fov-fv)>1e-4){C.fov=fv;C.updateProjectionMatrix()}}C.lookAt(cxt,fa*.15-fy*.65,0);C.rotateZ(Math.sin(t*.2)*.01);
        let sk=0;for(let oi=0;oi<6;oi++){const d=t-(FA+oi*SPC+SLM);if(d>0)sk+=Math.exp(-d*9)*(oi===5?1.6:1)}if(sk>.002){C.position.x+=(Math.sin(t*97)+Math.sin(t*61))*.5*sk*.09;C.position.y+=(Math.sin(t*83)+Math.cos(t*47))*.5*sk*.07;C.rotateZ(Math.sin(t*71)*sk*.004)}}
      S.userData.dust.position.x=Math.sin(t*.05)*.8;S.userData.dust.position.y=Math.sin(t*.1)*.3;
      let ci=0;
      const fin=t>=F0-.05;
      // behuizing (finale)
      camG.position.set(OFFX[5]+(portrait?1.1*(1-ss(FR,FD,t)):0),.2,0);camG.scale.setScalar(portrait?.34:camScale);
      camG.rotation.set(.14+Math.sin(t*.4)*.02,-1.0+eio((t-F0)/(END-F0))*.75,0);camG.updateMatrixWorld(true);const qCam=camG.getWorldQuaternion(new T.Quaternion());invCam.copy(camG.matrixWorld).invert();
      FOw.copy(FF.o).applyMatrix4(camG.matrixWorld);
      const RV=FFr[0]+HF*(t-FR)/FRd,RO=FFr[1]-HF*(t-OUT0)/OUTd,uRF=t<FR?-99:t<FR+FRd?RV:t<OUT0?99:RO;
      IT.forEach((it,i)=>{const k=SLOT[i],s=SL[k],u=t-A[k];
        // presentatie: opbouw -> golf -> eigen moment -> afbreken (blokjes mogen uitvliegen, ook als de finale al begint)
        if(u>-.05&&u<s.E+1.45){const live=t<F0-.05;pose(it,i,t,u,live);
          if(live){it.pivot.visible=true;it.model.position.copy(it.inner.userData.c).multiplyScalar(-1);it.MD.decompose(it.pivot.position,it.pivot.quaternion,it.pivot.scale);it.pivot.updateMatrixWorld(true)}
          partW(it,it.MB.multiplyMatrices(it.MD,it.SKT));
          let mode=0,rv=-99,F=it.FV,H=it.r1[1]-it.r1[0],dur=s.V;
          if(u>=s.B&&u<s.K0){rv=it.r1[0]+H*(u-s.B)/s.V;mode=1}
          else if(u>=s.K0){ // afbreken: bolvormige golf vanaf de kant tegenover de vliegrichting, zodat niets door het onderdeel vliegt
            lp.copy(it.dir).applyQuaternion(q2.copy(it.qd).invert());F=it.FB;F.o.copy(it.ctr).addScaledVector(lp,-1.25*it.Rb);
            const f0=.25*it.Rb-.3,f1=2.25*it.Rb+.3;H=f1-f0;rv=f1-H*(u-s.K0)/s.K;mode=2;dur=s.K}
          if(live){setU(it.U,F,it.IV,mode===1&&u>s.B+s.V+.1?99:rv);it.model.visible=u>=s.B&&u<s.E+.05}
          if(u<s.A0+.6||mode===2){ow.copy(it.FV.o).applyMatrix4(it.MD);
            ci=cubeRun({tg:it.tg,n:it.tg.length,off:it.off,PW:it.PW,inv:it.IV,Mp:it.MD,u,mode,F,rv,H,dur,sz:it.cf.cs,q:it.qd,k:it.cf.cor,bd:it.bd,build:it.cf.build,Ow:ow,peel:it.peel,dir:it.dir,cx:OFFX[SLOT[i]]},ci)}}
        else if(!fin)it.pivot.visible=false;
        if(!fin)return;
        // finale: exploded view in blokjes -> onderdelen slaan erin (terugtrekken, draaien, inslag)
        it.pivot.visible=true;const an=ASM[i],sA=an.s*camG.scale.x/it.inner.userData.k;
        const oi=ORD.indexOf(i),x=cl((t-FA-oi*SPC)/SLM),a=x>=1?1:3.2*x*x*x-2.2*x*x;   // 'back-in': eerst wat terug, dan hard erin
        exL.copy(an.p).addScaledVector(EXP[i],1-a);aw.copy(exL).applyMatrix4(camG.matrixWorld);
        it.pivot.position.copy(aw);qC.setFromEuler(an.r);qW.copy(qCam).multiply(qC);
        const sp=SPIN[i];qS.setFromAxisAngle(sp[0],sp[1]*(1-a));qI.copy(qW).multiply(qS);it.pivot.quaternion.copy(qI);it.pivot.scale.setScalar(sA);
        it.model.position.set(0,0,0);it.pivot.updateMatrixWorld(true);
        const ud=it.model.userData;exAll(it,0);if(i===0)ud.aperture(.35);partW(it,it.MB.multiplyMatrices(it.pivot.matrixWorld,it.SK));
        if(i===3||i===4){ud.wake(1);const on=sm5((t-FD-.15)/.5);ud.on(on,1+.45*Math.exp(-Math.max(0,t-FD-.5)*4)*on)}   // schermen gaan aan als de camera af is
        IMP[oi].t0=FA+oi*SPC+SLM;IMP[oi].p.copy(an.p).applyMatrix4(camG.matrixWorld);
        setU(it.U,FF,invCam,uRF);it.model.visible=t>=FR;
        const ctr=ctrV.copy(it.inner.userData.c).applyMatrix4(it.MB);
        if(t<FR+FRd+.7)ci=cubeRun({tg:it.tg,n:FINN[i],off:it.off,PW:it.PW,k:it.cf.cor,u:t-F0,ctr,mode:t<FR?0:1,F:FF,inv:invCam,rv:RV,H:HF,dur:FRd,sz:.055,q:qI,imp:IMP,tt:t,bc:camG.position,build:"vortex",vc:camG.position,d0:oi*.07,Ow:FOw},ci);
        else if(t>=OUT0&&(i===0||i===3||i===4))ci=cubeRun({tg:it.tg,n:FINN[i],off:it.off,PW:it.PW,k:it.cf.cor,u:0,mode:2,F:FF,inv:invCam,rv:RO,H:HF,dur:OUTd,sz:.055,q:qI,bc:camG.position,burst:true},ci);
        if(t>FD+.2&&(i===1||i===2||i===5))it.pivot.visible=false});
      // behuizing: stromen uit alle 5 hoeken
      camG.visible=t>=FR-.02;
      if(fin){setU(BODY.U,FF,invCam,uRF);
        if(t<FR+FRd+.7)ci=cubeRun({tg:BODY.tg,n:BODY.tg.length,off:BODY.off,PW:BODY.PW,k:-1,u:t-F0,ctr:camG.position,mode:t<FR?0:1,F:FF,inv:invCam,rv:RV,H:HF,dur:FRd,sz:.055,q:qCam,imp:IMP,tt:t,bc:camG.position,build:"vortex",vc:camG.position,d0:.3,Ow:FOw},ci);
        else if(t>=OUT0)ci=cubeRun({tg:BODY.tg,n:BODY.tg.length,off:BODY.off,PW:BODY.PW,k:-1,u:0,mode:2,F:FF,inv:invCam,rv:RO,H:HF,dur:OUTd,sz:.055,q:qCam,bc:camG.position,burst:true},ci)}
      // finale-inslagen: schokgolf-ring + vonken van blokjes die wegspatten (bij de laatste, de lens, het grootst)
      {for(let k=0;k<RINGS.length;k++)RINGS[k].visible=false;
        if(fin&&t<FR+1.6)for(let oi=0;oi<6;oi++){const ta=t-(FA+oi*SPC+SLM);if(ta<=0||ta>1.4)continue;const big=oi===5,p0=IMP[oi].p,pk=portrait?.6:1;
          if(ta<.8){const rg=RINGS[oi];rg.visible=true;rg.position.copy(p0);rg.quaternion.copy(C.quaternion);rg.scale.setScalar((.25+ta*(big?8.5:5.5))*pk);rg.material.opacity=Math.pow(1-ta/.8,2.5)*(big?.9:.4)}
          const nd=big?320:170;cp.subVectors(C.position,p0).normalize();lp.subVectors(p0,camG.position).normalize();
          for(let k=0;k<nd&&ci<NC;k++,ci++){const d=DB[oi*320+k];
            if(ta>d.life){o3.scale.setScalar(0);o3.position.set(0,-99,0);o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);continue}
            nn.copy(lp).multiplyScalar(.9).add(d.d).addScaledVector(cp,.5).normalize();
            o3.position.copy(p0).addScaledVector(nn,d.sp*(big?1.35:1)*pk*(1-Math.exp(-ta*3.2))/3.2);o3.position.y-=.9*ta*ta;
            o3.quaternion.setFromAxisAngle(d.ax,d.w*ta).multiply(d.q);o3.scale.setScalar(d.sz*(big?1.2:1)*ss(0,.04,ta)*(1-ss(d.life*.45,d.life,ta)));o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);
            cw.copy(WH).multiplyScalar(1.15).lerp(DBC,ss(.08,.55,ta));cw.toArray(ccol,ci*3)}}}
      updStars(t);hideFrom(ci);cubes.instanceMatrix.needsUpdate=true;cubes.instanceColor.needsUpdate=true;
      // lichtveeg + lensglinster
      {let sw=0,sx=0;const SWK=[1,1,.6,.28,.35];for(let k=0;k<5;k++){const m=t-A[k]-SL[k].M0,M=SL[k].M;if(m>-.3&&m<M+.3){sw=Math.max(sw,bell(m+.3,.4,M-.5,.4)*SWK[k]);sx=(m+.3)/(M+.6)}}
        {const m=t-(FD-.4);if(m>0&&m<2.2){sw=Math.max(sw,bell(m,.4,1.2,.6)*1.2);sx=m/2.2}}
        for(let oi=0;oi<6;oi++){const d=t-(FA+oi*SPC+SLM);if(d>0&&d<.7){const f=Math.exp(-d*7)*(oi===5?1.2:.65);if(f>sw){sw=f;sx=.5}}}
        swp.intensity=sw*4.5;swp.position.set(-14+28*sx,6,7);
        // strip-softbox: per onderdeel één trage veeg voor het onderdeel langs (in de finale over de camera)
        {let si=0,sxx=0,cx=0,cy=0;const SI=[0,1,2,3,5];for(let k=0;k<5;k++){const m=t-A[k]-SL[k].A0,M=SL[k].AS+SL[k].M;if(m>-.2&&m<M+.4){const it=IT[SI[k]];si=bell(m+.2,.5,M-.4,.5);sxx=(m+.2)/(M+.6);cx=k===3?it.pivot.position.x*.5+IT[4].pivot.position.x*.5:it.pivot.position.x;cy=it.pivot.position.y}}
          {const m=t-(FR+.6);if(m>-.2&&m<3.4){si=Math.max(si,bell(m+.2,.5,2.4,.6));sxx=(m+.2)/3.6;cx=camG.position.x;cy=camG.position.y}}
          if(strip){strip.intensity=si*8;strip.position.set(cx-6.5+13*sxx,cy+2.4,7.5);strip.lookAt(cx,cy,0);strip.rotateZ(.25)}
          // achtergrondgloed volgt het actieve onderdeel
          let bi=0,bx=0,by=0;for(let k=0;k<5;k++){const u=t-A[k],E=SL[k].E;if(u>-.5&&u<E+.5){const it=IT[SI[k]];bi=Math.max(bi,ss(-.5,1.5,u)*(1-ss(SL[k].K0,E+.4,u)));bx=it.pivot.position.x;by=it.pivot.position.y}}
          if(fin){bi=Math.max(bi,ss(F0,FR,t)*(1-ss(OUT0-.2,OUT0+1,t))*1.25);bx=camG.position.x;by=camG.position.y}
          bgl.visible=bi>.003;bgl.material.color.setRGB(.03*bi,.032*bi,.038*bi);bgl.position.x=bx*1.65;bgl.position.y=by*1.4+.6}
        const g0=bell(t-A[0]-SL[0].M0+.05,.18,.05,.45),g1=bell(t-(FD+.55),.2,.05,.6)*1.2,g2=bell(t-(OUT0+1.05),.15,.05,.5)*.9,gA=Math.max(g0,g1,g2);
        glint.visible=gA>.01;if(glint.visible){if(t<F0){const L=IT[0];gp.set(0,0,L.zf).applyMatrix4(L.MD)}else gp.set(ANC.lens.p.x,ANC.lens.p.y,ANC.lens.p.z+.62).applyMatrix4(camG.matrixWorld);
          glint.position.copy(gp);glint.scale.set(4*gA,1*gA,1)}}
      // captions
      let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+.5&&t<A[i]+SL[i].K0+.5)k=i;if(t>=FD-.2&&t<OUT0+.35)k=5;
      if(k!==lastK)show(k,t);type(t);
      // outro: de pagina komt zacht van de randen binnen terwijl de camera uiteenvalt (geen zwart beeld ertussen)
      {let mk="none";if(t>OUT0+.15){const y=125*(1-eio((t-OUT0-.15)/1.85)),x=Math.max(0,y-48);mk=`radial-gradient(circle at 50% 44%,#000 ${x.toFixed(2)}vmax,transparent ${y.toFixed(2)}vmax)`}
        if(mk!==lastMask){lastMask=mk;ov.style.webkitMaskImage=mk;ov.style.maskImage=mk}}
      grade.uniforms.uT.value=t;
      comp.render();
      if(t>=END&&!skipped){skipped=true;done()}
    }
    ov.classList.add("go");t0=performance.now();raf=requestAnimationFrame(frame);window.__introEND=END;
  }
})();
