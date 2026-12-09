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
  A6THREE().then(run).catch(e=>{console.error("intro",e&&e.stack||e);skip()});

  const SPECS=[
    {t:"Lens",h:"f/2.0 tot f/4.0",p:"Het eerste meebewegende diafragma in een DJI-actiecamera. 155° beeldhoek."},
    {t:"Sensor",h:"1/1.1 inch",p:"Vierkante sensor met pixels van 2,4 μm en tot 13,5 stops dynamisch bereik."},
    {t:"Batterij",h:"1950 mAh",p:"Tot 240 minuten filmen. Werkt van -20 °C tot 45 °C."},
    {t:"Schermen",h:"1,46″ + 2,5″",p:"Een scherm voor en achter, allebei tot 800 nits."},
    {t:"Opslag",h:"50 GB ingebouwd",p:"64 GB aan boord, uit te breiden met microSD tot 1 TB."},
    {t:"",h:"Osmo Action 6",p:"8K · 4K tot 120 fps · waterdicht tot 20 m · 149 g"}];
  const PRES=2.4,STEP=3.9,A=[0,1,2,3,4].map(k=>PRES+k*STEP),F0=A[4]+STEP+.3,FC=F0+6.4,FR=FC+2.4,FH=FR+.9,END=FH+4.4;
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=cl(t);return 1-Math.pow(1-t,3)},eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};

  function run(glb){
    clearTimeout(guard);if(skipped)return;
    const T=THREE,cv=document.getElementById("introcv"),cap=document.getElementById("introcap"),pres=document.getElementById("intropres");
    try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"})}catch(e){return skip()}
    if(!R||!R.getContext())return skip();
    R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.physicallyCorrectLights=true;R.setClearColor(0,1);
    const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,.05,80);C.position.set(0,0,7.5);
    A6ENV(T,R,S,true);
    const P=A6P(T,R);
    let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
    let portrait=false;

    // reveal-shader: alles onder uRev (wereld-y) zichtbaar, gloeiende rand op de golf
    function patch(root,U){root.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;const mats=Array.isArray(o.material)?o.material:[o.material];
      const nm=mats.map(m0=>{const m=m0.clone();m.onBeforeCompile=sh=>{sh.uniforms.uRev=U.uRev;sh.uniforms.uEdge=U.uEdge;
        sh.vertexShader="varying float vWy;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vWy=(modelMatrix*wq).y;");
        sh.fragmentShader="varying float vWy;uniform float uRev;uniform vec3 uEdge;\n"+sh.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n if(vWy>uRev)discard;").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance+=uEdge*pow(1.-clamp((uRev-vWy)/.07,0.,1.),2.);")};
        m.customProgramCacheKey=()=>"rev"+(m0.type);return m});o.material=Array.isArray(o.material)?nm:nm[0]})}
    function mkItem(model,n,from,size){const pivot=new T.Group(),inner=new T.Group();inner.add(model);pivot.add(inner);S.add(pivot);
      const U={uRev:{value:-99},uEdge:{value:new T.Color(0xffb27a).multiplyScalar(5)}};patch(model,U);
      const tg=P.sample(pivot,n,rnd).map(s=>({p:s.p,c:new T.Color().copy(s.c).lerp(new T.Color(0x9a9fa6),.3)}));
      pivot.visible=false;return {pivot,inner,model,U,tg,from,size,base:new T.Vector3(),sc:1}}

    // ---- onderdelen ----
    const lens=P.lens();const sensor=P.sensor();const bat=P.battery();const big=P.screen(1.62,1.02,"4K 120");const small=P.screen(.98,.98,"1,46″");const sd=P.sd();
    const SL=[
      {items:[mkItem(lens,1700,1,1.3)],tilt:[.25,0]},
      {items:[mkItem(sensor,1700,-1,1.4)],tilt:[.35,0]},
      {items:[mkItem(bat,1800,1,1.6)],tilt:[.3,0]},
      {items:[mkItem(big,1250,-1,1.7),mkItem(small,900,1,1.1)],tilt:[.12,0],mid:true},
      {items:[mkItem(sd,1500,-1,1.25)],tilt:[.3,0]}];
    SL.forEach(sl=>sl.items.forEach(it=>{it.inner.rotation.set(sl.tilt[0],sl.tilt[1],0)}));
    // ---- finale: echt model ----
    const cam=glb;cam.traverse(o=>{if(o.isMesh&&o.material){o.material.envMapIntensity=/glass|screen/.test(o.material.name)?1.6:.8}});
    const FIN=mkItem(cam,2200,0,1.6);FIN.inner.scale.setScalar(3.3);FIN.inner.rotation.set(.12,-.5,0);
    // stillere, echte kleuren voor de helix
    const PAL=[0x2a2c30,0x8a9098,0xc3c7cc,0x55595f,0x9c7457].map(c=>new T.Color(c));
    FIN.tg=P.sample(FIN.pivot,2200,rnd).map(s=>({p:s.p,c:new T.Color().copy(s.c).lerp(new T.Color(0x6b7077),.25)}));

    // ---- cubes ----
    const NC=2200,cubes=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,metalness:.55,roughness:.3}),NC);
    cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);cubes.frustumCulled=false;S.add(cubes);
    const ccol=new Float32Array(NC*3);cubes.instanceColor=new T.InstancedBufferAttribute(ccol,3);cubes.instanceColor.setUsage(T.DynamicDrawUsage);
    const CR=[];for(let i=0;i<NC;i++)CR.push({r:rnd(),r2:rnd(),r3:rnd(),q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))});
    const o3=new T.Object3D(),v=new T.Vector3(),w=new T.Vector3(),col=new T.Color(),EDGE=new T.Color(0xffc9a0),qa=new T.Quaternion();
    function hideFrom(i){o3.scale.setScalar(0);o3.position.set(0,-99,0);o3.updateMatrix();for(;i<NC;i++)cubes.setMatrixAt(i,o3.matrix)}

    // ---- layout ----
    function layout(){const W=innerWidth,H=innerHeight;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();portrait=W/H<.95;
      const hw=Math.tan(15*Math.PI/180)*7.5*C.aspect;
      SL.forEach((sl,k)=>{if(sl.mid){const[a,b]=sl.items;if(portrait){a.base.set(0,1.0,0);b.base.set(0,-.05,0);a.sc=b.sc=Math.min(1,hw/1.1)}else{const x=Math.min(hw*.62,2.3);a.base.set(-x,0,0);b.base.set(x,0,0);a.sc=b.sc=Math.min(1,hw/3.4)}}
        else{const it=sl.items[0];if(portrait){it.base.set(0,.55,0);it.sc=Math.min(.9,hw/1.05)}else{it.base.set((k%2===0?1:-1)*Math.min(hw*.42,1.9),0,0);it.sc=Math.min(1.15,hw/2.6)}}})}
    addEventListener("resize",layout);layout();

    function itemY(it){const h=it.size*.62*it.sc;return [it.pivot.position.y-h,it.pivot.position.y+h]}

    // ---- captions (typewriter, op intro-tijd) ----
    let lastK=-2,capT=0,tyH=null,tyP=null,tyLab=null;
    function show(k,t){cap.classList.remove("on");lastK=k;if(k<0)return;const sp=SPECS[k];capT=t;
      cap.className="cap "+(k===5?"fin":k===3?"mid":(k%2===0?"left":"right"));
      cap.innerHTML=(sp.t?`<span class="t">${sp.t}</span>`:"")+`<span class="h"><em></em><u></u></span><span class="p"><em></em></span>`;
      tyLab=cap.querySelector(".t");tyH=cap.querySelector(".h em");tyP=cap.querySelector(".p em");cap.querySelector(".h").setAttribute("data-full",sp.h);cap.querySelector(".p").setAttribute("data-full",sp.p);
      cap.classList.add("on")}
    function type(t){if(lastK<0)return;const sp=SPECS[lastK],d=t-capT;const nh=Math.floor(cl(d/ .028/1,0,sp.h.length)),np=Math.floor(cl((d-.04*sp.h.length-.1)/.011,0,sp.p.length));
      const hs=sp.h.slice(0,nh),ps=sp.p.slice(0,np);if(tyH.textContent!==hs)tyH.textContent=hs;if(tyP.textContent!==ps)tyP.textContent=ps;cap.classList.toggle("typing",np<sp.p.length)}

    // ---- frame ----
    let t0=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);if(skipped&&!ov.isConnected)return;
      const t=typeof window.__it==="number"?window.__it:(now-t0)/1000;
      // DJI presents
      const pIn=ease((t-.3)/1.2),pOut=ease((t-1.9)/.6);
      pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");
      pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;pres.style.setProperty("--g",(130-ease((t-.9)/1.1)*160).toFixed(1)+"%");

      let ci=0;
      // onderdelen
      SL.forEach((sl,k)=>{const u=t-A[k];const on=u>-.1&&u<4.8;sl.items.forEach(it=>{it.pivot.visible=on;if(!on)return;
        const fall=Math.max(0,u-3.55);it.pivot.position.copy(it.base);it.pivot.position.y-=fall*fall*6;it.pivot.scale.setScalar(it.sc);
        it.pivot.rotation.set(fall*fall*1.2,(sl.mid?(it.from>0?-.25:.25):(k%2?.5:-.5))+(u-2.3)*.3*(sl.mid?.35:1),0);it.pivot.updateMatrixWorld(true);
        const[y0,y1]=itemY(it);const rv=ss(1.3,2.15,u);const rev=y0-.05+(y1-y0+.12)*rv;it.U.uRev.value=u<1.3?-99:(rv>=1?99:rev);
        it.model.visible=u>=1.3;
        if(u<2.3){const n=it.tg.length;for(let i=0;i<n&&ci<NC;i++,ci++){const g=it.tg[i],cr=CR[ci];
          v.copy(g.p).applyMatrix4(it.pivot.matrixWorld);
          const rank=cl((it.from>0?(1.6-g.p.x):(g.p.x+1.6))/3.2),dl=rank*.75+cr.r*.14,e=ease((u-dl)/.6);
          if(e<=0){o3.scale.setScalar(0);o3.position.set(0,-99,0)}
          else{const hw=Math.tan(15*Math.PI/180)*7.5*C.aspect;const sx=it.from*(hw+1.2),sy=it.base.y+(cr.r2-.5)*.35+Math.sin(cr.r*6.28)*.15,sz=(cr.r3-.5)*1.4;
            const mx=(sx+v.x)*.5,my=v.y+Math.sin(cr.r*9+u*3)*.45,mz=v.z+1.2*cr.r2;const a=1-e;
            o3.position.set(a*a*sx+2*a*e*mx+e*e*v.x,a*a*sy+2*a*e*my+e*e*v.y,a*a*sz+2*a*e*mz+e*e*v.z);
            it.pivot.getWorldQuaternion(qa);o3.quaternion.copy(cr.q).slerp(qa,e);
            const dy=v.y-it.U.uRev.value;const keep=it.U.uRev.value<-50?1:ss(-.02,.05,dy);
            o3.scale.setScalar(.036*it.sc*(.55+.45*e)*keep*(1+(cr.r>.92?.5:0)))}
          o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);
          const glow=it.U.uRev.value<-50?0:1-ss(0,.14,v.y-it.U.uRev.value);col.copy(g.c).lerp(EDGE,glow*.9);col.toArray(ccol,ci*3)}}
        if(it.model.userData.tick)it.model.userData.tick(t)})});

      // finale
      const tf=t-F0;FIN.pivot.visible=tf>5;
      if(tf>-.2&&tf<16){
        const conv=t>=FC?(t-FC)/(FR-FC):0;
        FIN.pivot.position.set(0,0,0);FIN.pivot.scale.setScalar(portrait?.62:1);FIN.pivot.rotation.set(0,Math.sin(Math.max(0,t-FR)*.5)*.25-.1+Math.max(0,t-FR)*.1,0);FIN.pivot.updateMatrixWorld(true);
        const[y0,y1]=itemY(FIN);const rv=ss(FR,FH,t);FIN.U.uRev.value=t<FR?-99:(rv>=1?99:y0-.05+(y1-y0+.12)*rv);FIN.model.visible=t>=FR;
        if(t<FH+.3){const NS=5,per=Math.floor(NC/NS),turn=Math.PI*2,R0=1.1,pitch=1.9;
          for(let s=0;s<NS;s++)for(let j=0;j<per;j++){const i=s*per+j,cr=CR[i],g=FIN.tg[i];
            const q=Math.min(tf,FC-F0+conv*1.2)*.78-j*.0062-.2;
            const yy0=q*pitch-4.2,a=q*turn+s*turn/NS,rr=R0+(cr.r-.5)*.07+Math.max(0,-yy0)*.12,yy=yy0+(cr.r2-.5)*.07;
            w.set(Math.cos(a)*rr,yy,Math.sin(a)*rr);
            v.copy(g.p).applyMatrix4(FIN.pivot.matrixWorld);
            const e=eio((conv-(j/per)*.35-cr.r3*.08)/.6);
            o3.position.lerpVectors(w,v,e);
            if(e>0&&e<1)o3.position.y+=Math.sin(e*Math.PI)*.6*(cr.r-.5);
            FIN.pivot.getWorldQuaternion(qa);o3.quaternion.copy(cr.q).slerp(qa,e);
            const dy=v.y-FIN.U.uRev.value,keep=FIN.U.uRev.value<-50?1:ss(-.02,.05,dy);
            o3.scale.setScalar(q<0?0:.05*(1-e*.3)*(portrait?.62+.38*(1-e):1)*keep);
            o3.updateMatrix();cubes.setMatrixAt(i,o3.matrix);
            const glow=FIN.U.uRev.value<-50?0:1-ss(0,.14,dy);col.copy(PAL[s]).lerp(g.c,e).lerp(EDGE,glow*.9);col.toArray(ccol,i*3)}
          ci=NS*per}
        // camera: van onder de spiraal omhoog, daarna naar voor
        const hy=Math.min(tf,FC-F0)*.78*1.9-4.2,ly=hy-2.2,ang=tf*.18-.3;
        const hp=new T.Vector3(Math.sin(ang)*8.6,ly-1.1,Math.cos(ang)*8.6),hl=new T.Vector3(0,ly+.3,0);
        const fp=new T.Vector3(1.3,.55,portrait?9:6.4),fl=new T.Vector3(0,0,0),m=eio((t-FC)/(FR-FC+.4));
        C.position.lerpVectors(hp,fp,m);w.lerpVectors(hl,fl,m);C.lookAt(w);
      }else{C.position.set(0,0,7.5);C.lookAt(0,0,0)}
      hideFrom(ci);cubes.instanceMatrix.needsUpdate=true;cubes.instanceColor.needsUpdate=true;

      // captions
      let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+.9&&t<A[i]+3.75)k=i;if(t>=FH-.3&&t<END-.6)k=5;
      if(k!==lastK)show(k,t);type(t);
      const f=1-ease((t-(END-.8))/.8);ov.style.setProperty("--bg",String(f));cv.style.opacity=String(f);
      R.render(S,C);
      if(t>=END&&!skipped){skipped=true;done()}
    }
    ov.classList.add("go");t0=performance.now();raf=requestAnimationFrame(frame);
    window.__introEND=END;
  }
})();
