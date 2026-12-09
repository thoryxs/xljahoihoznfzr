(function intro(){
  const ov=document.getElementById("intro");
  let seen=false;try{seen=localStorage.getItem("a6-intro")==="1"}catch(e){}
  const RMi=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let R=null,skipped=false,raf=0;
  function done(){try{localStorage.setItem("a6-intro","1")}catch(e){}ov.classList.add("out");document.documentElement.classList.remove("intro-on");dispatchEvent(new Event("a6-intro-done"));setTimeout(()=>{cancelAnimationFrame(raf);ov.remove();if(R){R.dispose();R.forceContextLoss&&R.forceContextLoss()}},900)}
  if(seen||RMi||!ov){if(ov)ov.remove();document.documentElement.classList.remove("intro-on");return}
  function skip(){if(skipped)return;skipped=true;done()}
  ov.addEventListener("click",skip);addEventListener("keydown",e=>{if(e.key==="Escape")skip()});
  let guard=setTimeout(skip,20000);
  A6THREE(true).then(run).catch(e=>{console.error("intro",e&&e.stack||e);skip()});

  const SPECS=[
    {t:"Lens",h:"f/2.0 tot f/4.0",p:"Het eerste meebewegende diafragma in een DJI-actiecamera. 155° beeldhoek."},
    {t:"Sensor",h:"1/1.1 inch",p:"Vierkante sensor met pixels van 2,4 μm en tot 13,5 stops dynamisch bereik."},
    {t:"Batterij",h:"1950 mAh",p:"Tot 240 minuten filmen. Werkt van -20 °C tot 45 °C."},
    {t:"Schermen",h:"1,46″ + 2,5″",p:"Een scherm voor en achter, allebei tot 800 nits."},
    {t:"Opslag",h:"50 GB ingebouwd",p:"64 GB aan boord, uit te breiden met microSD tot 1 TB."},
    {t:"",h:"Osmo Action 6",p:"4K tot 120 fps · 1/1.1″ sensor · waterdicht tot 20 m · 149 g"}];
  // tijdlijn (s)
  const PRES=2.3,STEP=3.7,A=[0,1,2,3,4].map(k=>PRES+k*STEP),F0=A[4]+STEP-.2,FA=F0+2.4,FB=FA+2.2,FW=FB+1.3,END=FW+4.6;
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=cl(t);return 1-Math.pow(1-t,3)},eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},back=t=>{t=cl(t);const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};

  function run(){
    clearTimeout(guard);if(skipped)return;
    const T=THREE,cv=document.getElementById("introcv"),cap=document.getElementById("introcap"),pres=document.getElementById("intropres");
    try{R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:"high-performance"})}catch(e){return skip()}
    if(!R||!R.getContext())return skip();
    const DPR=Math.min(devicePixelRatio||1,2);R.setPixelRatio(DPR);R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.physicallyCorrectLights=true;R.setClearColor(0,1);
    const S=new T.Scene(),C=new T.PerspectiveCamera(28,1,.1,200);
    // studio-omgeving: zwart met softboxen en strepen (productfotografie) -> scherpe randlichten, donkere materialen
    {const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(40,40,40),new T.MeshBasicMaterial({color:0x000000,side:T.BackSide})));
      const box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
      box(14,5,0,16,3,0xffffff,4.5);      // grote softbox boven
      box(1.4,16,-15,2,4,0xffd9b8,6);     // warme strip links
      box(1.2,16,15,1,-3,0xc8dcff,7);     // koele strip rechts-achter
      box(18,1,0,4,-16,0xffffff,5);       // rimstrip achter
      box(6,2,4,-10,8,0xffffff,.35);      // zwakke fill onder
      const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(e,.02).texture;pm.dispose()}
    S.fog=new T.Fog(0x000000,15,27);
    // studio-achtergrond + lichten


    const key=new T.DirectionalLight(0xfff2e6,2.2);key.position.set(-5,9,7);S.add(key);
    const rim=new T.DirectionalLight(0xbfd6ff,6);rim.position.set(8,3,-7);S.add(rim);
    const rim2=new T.DirectionalLight(0xffb27a,4.5);rim2.position.set(-9,1,-5);S.add(rim2);
    const fill=new T.DirectionalLight(0xffffff,.15);fill.position.set(3,-4,8);S.add(fill);
    // stofdeeltjes voor diepte
    {const n=500,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*26;p[i*3+1]=(Math.random()-.5)*15;p[i*3+2]=-14+Math.random()*16}g.setAttribute("position",new T.BufferAttribute(p,3));
      const sc=document.createElement("canvas");sc.width=sc.height=64;const x=sc.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,235,215,.9)");gr.addColorStop(1,"rgba(255,235,215,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);
      const dust=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(sc),size:.045,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending}));S.add(dust);S.userData.dust=dust}

    // post: render (MSAA) -> bloom -> grade (ACES, sRGB, vignet, korrel)
    const W0=innerWidth,H0=innerHeight;
    const rt=(!window.__nomsaa&&R.capabilities.isWebGL2&&T.WebGLMultisampleRenderTarget)?new T.WebGLMultisampleRenderTarget(W0*DPR,H0*DPR,{format:T.RGBAFormat,type:T.HalfFloatType}):undefined;if(rt)rt.samples=4;
    const comp=new T.EffectComposer(R,rt);comp.addPass(new T.RenderPass(S,C));comp.addPass(new T.ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform sampler2D tDiffuse;varying vec2 v;void main(){vec4 c=texture2D(tDiffuse,v);if(!(c.r>=0.)||!(c.g>=0.)||!(c.b>=0.))c=vec4(0.);gl_FragColor=vec4(min(c.rgb,vec3(6.)),1.);}"}));
    const bloom=new T.UnrealBloomPass(new T.Vector2(W0,H0),.2,.4,1.1);comp.addPass(bloom);if(window.__nobloom)bloom.enabled=false;
    const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uFade:{value:1},uFlash:{value:0},uFP:{value:new T.Vector2(.5,.5)},uAsp:{value:1.78}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uFade,uFlash,uAsp;uniform vec2 uFP;varying vec2 v;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 d=v-.5;float k=dot(d,d);vec2 o=d*.0025*(.3+k*2.);vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
        vec2 q=v-uFP;q.x*=uAsp;float st=exp(-abs(q.y)*90.)*exp(-abs(q.x)*1.6)+exp(-abs(q.y)*14.)*exp(-abs(q.x)*4.)*.35;float gl=exp(-dot(q,q)*9.);c+=uFlash*(vec3(1.,.78,.55)*st*1.+vec3(1.,.9,.8)*gl*.07+.004);c=aces(c*.8);c=pow(c,vec3(1./2.2));c*=1.-smoothstep(.1,.75,k)*.75;c+=(h(v*1800.+fract(uT*7.))-.5)*.022;gl_FragColor=vec4(c*uFade,1.);}`});
    comp.addPass(grade);

    const P=A6P2(T,R);
    let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
    // reveal-shader: zachte, brede gloeiende golf van onder naar boven
    function patch(root,U){root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];
      const nm=mats.map(m0=>{const m=m0.clone();m.onBeforeCompile=sh=>{sh.uniforms.uRev=U.uRev;sh.uniforms.uEdge=U.uEdge;
        sh.vertexShader="varying float vWy;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vWy=(modelMatrix*wq).y;");
        sh.fragmentShader="varying float vWy;uniform float uRev;uniform vec3 uEdge;\n"+sh.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n if(vWy>uRev)discard;").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n {float b=clamp((uRev-vWy)/.55,0.,1.);totalEmissiveRadiance+=uEdge*(1.-smoothstep(0.,1.,b))*(.35+.65*(1.-b));}")};
        m.customProgramCacheKey=()=>"rev3"+m0.type+(m0.map?1:0)+(m0.transparent?1:0);return m});o.material=Array.isArray(o.material)?nm:nm[0]})}
    function norm(model,size){const g=new T.Group(),b=new T.Box3().setFromObject(model),c=b.getCenter(new T.Vector3());model.position.sub(c);g.add(model);g.userData.c=c.clone();g.userData.k=size/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);return g}
    function mkItem(model,n,disp){const pivot=new T.Group(),inner=norm(model,disp);pivot.add(inner);S.add(pivot);
      const U={uRev:{value:-99},uEdge:{value:new T.Color(0xff9a55).multiplyScalar(1.6)}};patch(model,U);
      inner.scale.setScalar(inner.userData.k);
      const tg=sample(pivot,n).map(s=>({p:s.p,c:s.c}));pivot.visible=false;return {pivot,inner,model,U,tg,disp}}
    // oppervlak-sampling (gewogen naar oppervlak)
    function sample(root,n){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),tris=[];let tot=0;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),im=new T.Matrix4();
      root.traverse(o=>{if(!o.isMesh)return;const mat=Array.isArray(o.material)?o.material[0]:o.material;if(mat.transparent&&mat.opacity<.5)return;if(mat.depthWrite===false)return;
        const col=(mat.color?mat.color.clone():new T.Color(.3,.3,.3));if(mat.map)col.set(0x3a3c40);col.lerp(new T.Color(0x5d6168),.22);
        const cnt=o.isInstancedMesh?o.count:1;let g=o.geometry;if(g.index)g=g.toNonIndexed();const p=g.attributes.position;
        for(let k=0;k<cnt;k++){m.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im)}
          for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i).applyMatrix4(m);b.fromBufferAttribute(p,i+1).applyMatrix4(m);c.fromBufferAttribute(p,i+2).applyMatrix4(m);
            const ar=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).length()/2;if(ar<=1e-7)continue;tot+=ar;tris.push([tot,a.clone(),b.clone(),c.clone(),col])}}});
      const out=[];for(let i=0;i<n;i++){const r=rnd()*tot;let lo=0,hi=tris.length-1;while(lo<hi){const mi=(lo+hi)>>1;if(tris[mi][0]<r)lo=mi+1;else hi=mi}
        const t=tris[lo];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}out.push({p:t[1].clone().addScaledVector(new T.Vector3().subVectors(t[2],t[1]),u).addScaledVector(new T.Vector3().subVectors(t[3],t[1]),v),c:t[4]})}
      return out}

    // ---- onderdelen ----
    const camBare=P.camera({bare:true}),ANC=camBare.userData.anchors,fz=3.31/2;
    const lensM=P.lens();lensM.userData.aperture(.35);
    const IT=[
      mkItem(lensM,1700,2.5),
      mkItem(P.sensor(),1600,2.4),
      mkItem(P.battery(),1700,2.6),
      mkItem(P.screen(5.7,3.3,.32),1300,2.9),   // achterscherm 2,5″ (groot)
      mkItem(P.screen(2.5,2.6,.3),900,1.45),    // voorscherm 1,46″ (klein)
      mkItem(P.sd(),1200,1.7)];
    const SLOT=[0,1,2,3,3,4];               // welk onderdeel (0..4) bij elk item hoort
    const ASM=[ANC.lens,ANC.sensor,ANC.battery,{p:new T.Vector3(0,.15,-fz),r:new T.Euler(0,Math.PI,0),s:1},{p:new T.Vector3(-2.05,.55,fz),r:new T.Euler(0,0,0),s:1},ANC.sd];
    const nat=IT.map(it=>it.inner.userData.k);   // schaal in de presentatie
    // camera-behuizing (bouwt op het einde)
    const camG=new T.Group();S.add(camG);
    const BODY={pivot:camG,model:camBare,U:{uRev:{value:-99},uEdge:{value:new T.Color(0xff9a55).multiplyScalar(1.6)}}};camG.add(camBare);patch(camBare,BODY.U);camG.visible=false;
    BODY.tg=sample(camG,2600);

    // ---- kubusjes (afgeronde blokjes) ----
    const NC=2600,cg=new T.RoundedBoxGeometry(1,1,1,2,.18);
    const cubes=new T.InstancedMesh(cg,new T.MeshPhysicalMaterial({color:0xffffff,metalness:.6,roughness:.28,clearcoat:.6,clearcoatRoughness:.2}),NC);
    cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);cubes.frustumCulled=false;S.add(cubes);
    const ccol=new Float32Array(NC*3);cubes.instanceColor=new T.InstancedBufferAttribute(ccol,3);cubes.instanceColor.setUsage(T.DynamicDrawUsage);
    const CR=[];for(let i=0;i<NC;i++)CR.push({r:rnd(),r2:rnd(),r3:rnd(),r4:rnd(),q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))});
    const o3=new T.Object3D(),v=new T.Vector3(),w=new T.Vector3(),col=new T.Color(),EDGE=new T.Color(0xffc49a),qa=new T.Quaternion(),Z=new T.Vector3();
    function hideFrom(i){o3.scale.setScalar(0);o3.position.set(0,-99,0);o3.updateMatrix();for(;i<NC;i++)cubes.setMatrixAt(i,o3.matrix)}

    // ---- sterren (Paramount-stijl): glinsteringen die in een boog langs de camera vliegen ----
    const NSt=700,stG=new T.BufferGeometry(),stP=new Float32Array(NSt*3),stA=new Float32Array(NSt);stG.setAttribute("position",new T.BufferAttribute(stP,3));stG.setAttribute("a",new T.BufferAttribute(stA,1));
    const stc=document.createElement("canvas");stc.width=stc.height=128;{const x=stc.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.12,"rgba(255,236,210,.9)");gr.addColorStop(.35,"rgba(255,200,150,.18)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
      x.globalCompositeOperation="lighter";[[128,3],[3,128]].forEach(([w,h])=>{const g2=x.createLinearGradient(64-w/2,64-h/2,64+w/2,64+h/2);g2.addColorStop(0,"rgba(255,230,200,0)");g2.addColorStop(.5,"rgba(255,245,230,.95)");g2.addColorStop(1,"rgba(255,230,200,0)");x.fillStyle=g2;x.fillRect(64-w/2,64-h/2,w,h)})}
    const stM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{map:{value:new T.CanvasTexture(stc)},uPR:{value:DPR}},
      vertexShader:"attribute float a;varying float va;uniform float uPR;void main(){va=a;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(a*uPR*1100./max(.4,-mv.z),0.,220.);}",
      fragmentShader:"uniform sampler2D map;varying float va;void main(){vec4 c=texture2D(map,gl_PointCoord);gl_FragColor=vec4(c.rgb*vec3(3.,2.6,2.2)*min(1.,va*4.),c.a);}"});
    const stars=new T.Points(stG,stM);stars.frustumCulled=false;S.add(stars);
    const SD=[];for(let i=0;i<NSt;i++)SD.push({e:i<280?5:i%5,d:rnd()*.45,ox:(rnd()-.5),oy:(rnd()-.5),oz:(rnd()-.5),sz:.03+Math.pow(rnd(),3)*.09,ph:rnd()*6.28});
    function bez(b,s,out){const a=1-s;return out.set(a*a*b[0].x+2*a*s*b[1].x+s*s*b[2].x,a*a*b[0].y+2*a*s*b[1].y+s*s*b[2].y,a*a*b[0].z+2*a*s*b[1].z+s*s*b[2].z)}
    function updStars(t){const bzs=[0,1,2,3,5].map(i=>IT[i].bz);const fs=(t-(END-3.6))/2.8;
      for(let i=0;i<NSt;i++){const d=SD[i];let a=0;
        if(d.e<5){const b=bzs[d.e];if(b){const s=b[3]*1.25-d.d;if(s>0&&s<1){bez(b,s,v);const sp=.25+.9*Math.sin(s*Math.PI);v.x+=d.ox*sp*1.6;v.y+=d.oy*sp*1.2;v.z+=d.oz*sp;a=Math.sin(s*Math.PI)*d.sz*(.7+.3*Math.sin(t*20+d.ph))}}}
        else{const s=fs*1.3-d.d;if(s>0&&s<1){const ang=-2.6+s*2.4;v.set(Math.cos(ang)*5.5+d.ox*1.2,1.2+Math.sin(s*Math.PI)*2.2+d.oy*1.2,-2+s*(CAMZ+1)+d.oz*1.5);a=Math.sin(s*Math.PI)*d.sz*2.2*(.7+.3*Math.sin(t*20+d.ph))}}
        if(a<=0)v.set(0,-99,0);stP[i*3]=v.x;stP[i*3+1]=v.y;stP[i*3+2]=v.z;stA[i]=a}
      stG.attributes.position.needsUpdate=true;stG.attributes.a.needsUpdate=true}

    // ---- layout ----
    let hw=4,hh=2.3,portrait=false;const CAMZ=14.5;
    function layout(){const Wd=innerWidth,Hd=innerHeight;R.setSize(Wd,Hd,false);comp.setSize(Wd,Hd);C.aspect=Wd/Hd;C.updateProjectionMatrix();portrait=Wd/Hd<.95;
      hh=Math.tan(14*Math.PI/180)*CAMZ;hw=hh*C.aspect}
    addEventListener("resize",layout);layout();
    // hoeken waaruit de stromen komen (schermcoördinaten -1..1)
    const CORN=[[-1,1],[1,1],[-1,-1],[1,-.5],[1,-.5],[0,-1]];CORN[3]=[-1,-.55];
    const cornerW=(k,cr)=>new T.Vector3(CORN[k][0]*(hw+1.6)+(cr.r-.5)*.8,CORN[k][1]*(hh+1.2)+(cr.r2-.5)*.8,1+(cr.r3-.5)*2);
    // presentatie-positie tijdens het bouwen
    function buildPos(i){const sc=portrait?.62:1;
      if(i===3)return [new T.Vector3(portrait?0:-1.85,portrait?.9:.1,1.2),sc*.95];
      if(i===4)return [new T.Vector3(portrait?0:2.35,portrait?-.9:.1,1.2),sc*.95];
      return [new T.Vector3(portrait?0:1.35,portrait?.5:.05,1.2),sc]}
    // ring waarin klaar gebouwde onderdelen blijven draaien
    function ringPos(slot,i,t){const th=slot/5*Math.PI*2+t*.32+.6+(i===4?.32:0);const rx=portrait?hw*.78:Math.min(hw*.86,5.6),ry=portrait?hh*.62:hh*.6;
      return new T.Vector3(Math.cos(th)*rx,Math.sin(th)*ry*.85+.1,-2.4+Math.sin(th)*-.9)}

    const camHome=new T.Vector3(0,.45,0);let camScale=.56;
    function camWorld(){camG.position.copy(camHome);camG.scale.setScalar(portrait?.38:camScale);camG.updateMatrixWorld(true)}

    // ---- captions (typewriter op intro-tijd) ----
    let lastK=-2,capT=0,tyH=null,tyP=null;
    function show(k,t){cap.classList.remove("on");lastK=k;if(k<0)return;const sp=SPECS[k];capT=t;
      cap.className="cap "+(k===5?"fin":k===3?"mid":"left");
      cap.innerHTML=(sp.t?`<span class="t">${sp.t}</span>`:"")+`<span class="h"><em></em><u></u></span><span class="p"><em></em></span>`;
      tyH=cap.querySelector(".h em");tyP=cap.querySelector(".p em");cap.classList.add("on")}
    function type(t){if(lastK<0)return;const sp=SPECS[lastK],d=t-capT;const nh=Math.floor(cl(d/.045,0,sp.h.length)),np=Math.floor(cl((d-.045*sp.h.length-.15)/.016,0,sp.p.length));
      const hs=sp.h.slice(0,nh),ps=sp.p.slice(0,np);if(tyH.textContent!==hs)tyH.textContent=hs;if(tyP.textContent!==ps)tyP.textContent=ps;cap.classList.toggle("typing",np<sp.p.length)}

    // ---- stroom + bouw voor één item ----
    // vloeiende aankomst: kritisch gedempte veer + werveling, vertraging volgt de vorm (golf door het onderdeel)
    const tmpO=new T.Vector3();
    function arrive(vT,s0,tau,cr,t,out){const w=4.0,g=tau<=0?1:(1+w*tau)*Math.exp(-w*tau);
      tmpO.subVectors(s0,vT).multiplyScalar(g);
      const a=g*2.2*(cr.r>.5?1:-1),c=Math.cos(a),sn=Math.sin(a),x=tmpO.x*c-tmpO.z*sn,z=tmpO.x*sn+tmpO.z*c;tmpO.x=x;tmpO.z=z;
      out.copy(vT).add(tmpO);const sw=g*(1-g)*4;out.x+=Math.sin(t*1.3+cr.r*40)*.7*sw;out.y+=Math.cos(t*1.1+cr.r2*40)*.7*sw;out.z+=Math.sin(t*.9+cr.r3*40)*.5*sw;return 1-g}
    function delayOf(p,s0,span,cr){const d=Math.hypot(p.x-s0.x,p.y-s0.y)/span;return d*.9+Math.sin(p.x*1.7+p.y*2.3)*.08+cr.r4*.1}
    function buildCubes(it,u,ci,cornerK,t){const n=it.tg.length,M=it.pivot.matrixWorld;it.pivot.getWorldQuaternion(qa);const rv=it.U.uRev.value;
      for(let i=0;i<n&&ci<NC;i++,ci++){const g=it.tg[i],cr=CR[ci];v.copy(g.p).applyMatrix4(M);
        const s0=cornerW(cornerK,cr),dl=delayOf(v,s0,hw*2.4,cr);const tau=u-dl;
        if(tau<=0){o3.scale.setScalar(0);o3.position.set(0,-99,0)}
        else{const e=arrive(v,s0,tau,cr,t,o3.position);
          o3.quaternion.copy(cr.q).slerp(qa,Math.pow(e,1.5));
          const dy=v.y-rv,keep=rv<-50?1:ss(-.05,.2,dy);
          o3.scale.setScalar(.055*(.3+.7*e)*(1+(cr.r>.93?.45:0))*keep*(rv<-50?1:(.8+.2*keep)))}
        o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);
        const glow=rv<-50?0:(1-ss(0,.45,v.y-rv))*(ss(-.1,0,v.y-rv));col.copy(g.c).lerp(EDGE,glow*.85);col.toArray(ccol,ci*3)}
      return ci}
    function bounds(it){const b=new T.Box3().setFromObject(it.model);return [b.min.y,b.max.y]}

    // ---- frame ----
    let t0=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);
      const t=typeof window.__it==="number"?window.__it:(now-t0)/1000;
      // DJI presents
      const pIn=ease((t-.3)/1.2),pOut=ease((t-1.8)/.6);
      pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");
      pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;pres.style.setProperty("--g",(130-ease((t-.9)/1.1)*160).toFixed(1)+"%");
      // camera: rustige drift
      {const fe=eio((t-FW+1.5)/5.5),ang=Math.sin(t*.13)*.05+fe*.55,dist=CAMZ-fe*1.6;C.position.set(Math.sin(ang)*dist,.35+Math.sin(t*.11)*.2+fe*.5,Math.cos(ang)*dist);C.lookAt(0,fe*.1,0);C.rotateZ(Math.sin(t*.2)*.012)}
      S.userData.dust.rotation.y=t*.01;S.userData.dust.position.y=Math.sin(t*.1)*.2;
      camWorld();
      let ci=0,flash=0;const fpos=new T.Vector3();
      const asm=ss(F0,FA,t);
      IT.forEach((it,i)=>{const k=SLOT[i],u=t-A[k];it.pivot.visible=u>-.05;if(!it.pivot.visible)return;
        const [bp,bs]=buildPos(i);const toRing=eio((u-2.8)/1.6);
        // positie: bouwen -> ring -> inklikken in de camera
        const rp=ringPos(k,i,t);const N=new T.Vector3(bp.x*.25+(k%2?-.8:.8),-.15,CAMZ-2.6);const a2=1-toRing;const p=bp.clone().multiplyScalar(a2*a2).addScaledVector(N,2*a2*toRing).addScaledVector(rp,toRing*toRing);
        it.bz=[bp,N,rp,toRing];if(toRing>0&&toRing<1){const fl=Math.pow(Math.sin(toRing*Math.PI),16)*.8;if(fl>flash){flash=fl;fpos.copy(p)}}
        const sR=portrait?.34:.42,sc=bs+(sR-bs)*toRing;
        const spin=(k%2?-1:1)*(t-A[k])*.45;
        const qB=new T.Quaternion().setFromEuler(new T.Euler(.18+(i===1||i===2?.25:0),-.45+spin*(toRing>0?1:.35)+(i===3?.35:i===4?-.35:0),0));
        // inklik-doel
        const an=ASM[i],aw=an.p.clone().applyMatrix4(camG.matrixWorld);const qC=new T.Quaternion().setFromEuler(an.r);const qW=camG.getWorldQuaternion(new T.Quaternion()).multiply(qC);
        const ai=eio((t-F0-i*.15)/2.4);const sA=an.s*camG.scale.x/nat[i];it.model.position.copy(it.inner.userData.c).multiplyScalar(-(1-ai));
        it.pivot.position.copy(p).lerp(aw,ai);if(ai>0&&ai<1)it.pivot.position.z+=Math.sin(ai*Math.PI)*1.2;
        it.pivot.quaternion.copy(qB).slerp(qW,ai);it.pivot.scale.setScalar(sc+(sA-sc)*ai);
        it.pivot.position.y+=Math.sin(t*.9+i*1.7)*.06;it.pivot.updateMatrixWorld(true);
        // golf
        const [y0,y1]=bounds(it);const rv=ss(1.45,2.65,u);it.U.uRev.value=u<1.45?-99:(rv>=1?99:y0-.3+(y1-y0+.9)*rv);
        it.model.visible=u>=1.45;
        if(u<2.9)ci=buildCubes(it,u,ci,i,t);
        // interne onderdelen verdwijnen zodra de behuizing dicht is
        if(t>FW&&(i===1||i===2||i===5))it.pivot.visible=false});
      // behuizing: 5 stromen uit alle hoeken
      const ub=t-FA;camG.visible=t>FB-.05;
      camG.rotation.set(.12+(t>FW?Math.sin((t-FW)*.4)*.04:0),-.55+Math.max(0,t-FA)*.06,0);camG.updateMatrixWorld(true);
      if(t>=FW+.4)BODY.U.uRev.value=99;
      if(ub>-.1&&t<FW+.4){const[y0,y1]=bounds(BODY);const rv=ss(FB,FW,t);BODY.U.uRev.value=t<FB?-99:(rv>=1?99:y0-.3+(y1-y0+.9)*rv);
        const n=BODY.tg.length;camG.getWorldQuaternion(qa);
        for(let i=0;i<n&&ci<NC;i++,ci++){const g=BODY.tg[i],cr=CR[ci];v.copy(g.p).applyMatrix4(camG.matrixWorld);const sk=i%5,ck=[0,1,2,3,5][sk];
          const s0=cornerW(ck,cr),tau=ub-delayOf(v,s0,hw*2.6,cr);
          if(tau<=0){o3.scale.setScalar(0);o3.position.set(0,-99,0)}else{const e=arrive(v,s0,tau,cr,t,o3.position);o3.quaternion.copy(cr.q).slerp(qa,Math.pow(e,1.5));
            const rvv=BODY.U.uRev.value,keep=rvv<-50?1:ss(-.05,.2,v.y-rvv);o3.scale.setScalar(.05*(.3+.7*e)*keep)}
          o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);const rvv=BODY.U.uRev.value,glow=rvv<-50?0:(1-ss(0,.45,v.y-rvv))*ss(-.1,0,v.y-rvv);col.set(0x5c6066).lerp(EDGE,glow*.85);col.toArray(ccol,ci*3)}}
      updStars(t);hideFrom(ci);cubes.instanceMatrix.needsUpdate=true;cubes.instanceColor.needsUpdate=true;
      // captions
      let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+.7&&t<A[i]+3.3)k=i;if(t>=FW-.1&&t<END-.6)k=5;
      if(k!==lastK)show(k,t);type(t);
      const f=1-ease((t-(END-.9))/.9);ov.style.setProperty("--bg",String(f));grade.uniforms.uFade.value=f;grade.uniforms.uFlash.value=flash;if(flash>0){fpos.project(C);grade.uniforms.uFP.value.set(fpos.x*.5+.5,fpos.y*.5+.5)}grade.uniforms.uAsp.value=C.aspect;grade.uniforms.uT.value=t;
      comp.render();
      if(t>=END&&!skipped){skipped=true;done()}
    }
    ov.classList.add("go");t0=performance.now();raf=requestAnimationFrame(frame);window.__introEND=END;
  }
})();
