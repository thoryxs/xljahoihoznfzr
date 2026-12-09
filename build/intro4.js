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
  A6THREE(true).then(run).catch(e=>{console.error("intro",e&&e.stack||e);skip()});

  const SPECS=[
    {t:"Lens",h:"f/2.0 tot f/4.0",p:"Het eerste meebewegende diafragma in een DJI-actiecamera. 155° beeldhoek."},
    {t:"Sensor",h:"1/1.1 inch",p:"Vierkante sensor met pixels van 2,4 μm en tot 13,5 stops dynamisch bereik."},
    {t:"Batterij",h:"1950 mAh",p:"Tot 240 minuten filmen. Werkt van -20 °C tot 45 °C."},
    {t:"Schermen",h:"1,46″ + 2,5″",p:"Een scherm voor en achter, allebei tot 800 nits."},
    {t:"Opslag",h:"50 GB ingebouwd",p:"64 GB aan boord, uit te breiden met microSD tot 1 TB."},
    {t:"",h:"Osmo Action 6",p:"4K tot 120 fps · 1/1.1″ sensor · waterdicht tot 20 m · 149 g"}];
  // ---- tijdlijn (s) ----
  // per onderdeel (u = t-A[k]): blokjes stromen in uit een hoek -> golf waarin de blokjes wegvallen -> tonen -> afbreken in willekeurige richting
  const PRES=2.3,STEP=4.1,A=[0,1,2,3,4].map(k=>PRES+k*STEP),REV0=1.55,REVd=.9,BRK0=3.35,BRKd=.85;
  // finale: alles bouwt tegelijk op als exploded view rond de behuizing, daarna schuift alles vloeiend in elkaar
  // finale: alles bouwt op als blokjes (exploded view), onderdelen slaan er één voor één in, daarna één golf pixels -> strak over de hele camera
  const F0=A[4]+STEP+.3,FA=F0+2.3,SPC=.48,SLM=.85,FR=FA+5*SPC+SLM+.45,FRd=1.6,FD=FR+FRd+.15,END=FD+4.8;
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=cl(t);return 1-Math.pow(1-t,3)},eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},sm5=t=>{t=cl(t);return t*t*t*(t*(t*6-15)+10)};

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
    const CAMZ=21.6;S.fog=new T.Fog(0x000000,21,44);
    const key=new T.DirectionalLight(0xfff2e6,1.8);key.position.set(-5,9,7);S.add(key);
    const rim=new T.DirectionalLight(0xbfd6ff,6);rim.position.set(8,3,-7);S.add(rim);
    const rim2=new T.DirectionalLight(0xffe6d0,2.4);rim2.position.set(-9,1,-5);S.add(rim2);
    const fill=new T.DirectionalLight(0xffffff,.25);fill.position.set(3,-4,8);S.add(fill);
    // stofdeeltjes voor diepte
    {const n=700,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*50;p[i*3+1]=(Math.random()-.5)*28;p[i*3+2]=-20+Math.random()*30}g.setAttribute("position",new T.BufferAttribute(p,3));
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
        c=aces(c*.85);c=pow(c,vec3(1./2.2));c*=1.-smoothstep(.12,.8,k)*.7;c+=(h(v*1800.+fract(uT*7.))-.5)*.02;gl_FragColor=vec4(c*uFade,1.);}`});
    comp.addPass(grade);

    const P=A6P2(T,R);
    let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
    // reveal-shader: enkel wat onder uRev (wereld-y) ligt is zichtbaar; geen lichtlijn, de blokjes vallen weg
    function patch(root,U){root.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];
      const nm=mats.map(m0=>{const m=m0.clone();m.onBeforeCompile=sh=>{sh.uniforms.uRev=U.uRev;
        sh.vertexShader="varying float vWy;\n"+sh.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vWy=(modelMatrix*wq).y;");
        sh.fragmentShader="varying float vWy;uniform float uRev;\n"+sh.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n if(vWy>uRev)discard;")};
        m.customProgramCacheKey=()=>"rev4"+m0.type+(m0.map?1:0)+(m0.transparent?1:0);return m});o.material=Array.isArray(o.material)?nm:nm[0]})}
    function norm(model,size){const g=new T.Group(),b=new T.Box3().setFromObject(model),c=b.getCenter(new T.Vector3());model.position.sub(c);g.add(model);g.userData.c=c.clone();g.userData.k=size/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);return g}
    // oppervlak-sampling (gewogen naar oppervlak)
    function sample(root,n){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),tris=[];let tot=0;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),im=new T.Matrix4();
      root.traverse(o=>{if(!o.isMesh||!o.visible)return;const mat=Array.isArray(o.material)?o.material[0]:o.material;if(mat.transparent&&mat.opacity<.5)return;if(mat.depthWrite===false)return;
        const col=(mat.color?mat.color.clone():new T.Color(.3,.3,.3));if(mat.map)col.set(0x3a3c40);col.lerp(new T.Color(0x6a6e76),.25);
        const cnt=o.isInstancedMesh?o.count:1;let g=o.geometry;if(g.index)g=g.toNonIndexed();const p=g.attributes.position;
        for(let k=0;k<cnt;k++){m.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im)}
          for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i).applyMatrix4(m);b.fromBufferAttribute(p,i+1).applyMatrix4(m);c.fromBufferAttribute(p,i+2).applyMatrix4(m);
            const ar=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).length()/2;if(ar<=1e-7)continue;tot+=ar;tris.push([tot,a.clone(),b.clone(),c.clone(),col])}}});
      const out=[];for(let i=0;i<n;i++){const r=rnd()*tot;let lo=0,hi=tris.length-1;while(lo<hi){const mi=(lo+hi)>>1;if(tris[mi][0]<r)lo=mi+1;else hi=mi}
        const t=tris[lo];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}out.push({p:t[1].clone().addScaledVector(new T.Vector3().subVectors(t[2],t[1]),u).addScaledVector(new T.Vector3().subVectors(t[3],t[1]),v),c:t[4]})}
      return out}
    let OFF=0;
    function mkItem(model,n,disp){const pivot=new T.Group(),inner=norm(model,disp);pivot.add(inner);S.add(pivot);
      const U={uRev:{value:-99}};patch(model,U);inner.scale.setScalar(inner.userData.k);
      const tg=sample(pivot,n);pivot.visible=false;const off=OFF;OFF+=n;
      const a=rnd()*Math.PI*2,dir=new T.Vector3(Math.cos(a),Math.sin(a)*.8,(rnd()-.5)*.7).normalize();   // willekeurige richting om af te breken
      return {pivot,inner,model,U,tg,off,dir,disp}}

    // ---- onderdelen ----
    const camBare=P.camera({bare:true}),ANC=camBare.userData.anchors,fz=3.31/2;
    const lensM=P.lens();lensM.userData.aperture(.35);
    const IT=[mkItem(lensM,1700,2.5),mkItem(P.sensor(),1600,2.4),mkItem(P.battery(),1700,2.6),
      mkItem(P.screen(5.7,3.3,.32),1300,2.9),   // achterscherm 2,5″
      mkItem(P.screen(2.5,2.6,.3,true),900,1.45),    // voorscherm 1,46″
      mkItem(P.sd(),1200,1.7)];
    const SLOT=[0,1,2,3,3,4];
    const ASM=[ANC.lens,ANC.sensor,ANC.battery,{p:new T.Vector3(0,.15,-fz),r:new T.Euler(0,Math.PI,0),s:1},{p:new T.Vector3(-2.05,.55,fz),r:new T.Euler(0,0,0),s:1},ANC.sd];
    // exploded view: verschuiving (lokaal in de camera) van waaruit elk onderdeel inschuift
    const EXP=[new T.Vector3(0,0,6.4),new T.Vector3(0,0,3.6),new T.Vector3(-.4,-5.2,0),new T.Vector3(0,0,-5),new T.Vector3(-.3,.2,4.4),new T.Vector3(5,0,0)];
    const ORD=[1,2,5,3,4,0];
    const AX=(x,y,z)=>new T.Vector3(x,y,z),SPIN=[[AX(0,0,1),5.2],[AX(0,0,1),2.4],[AX(0,1,0),3.4],[AX(1,0,0),2.2],[AX(0,1,0),-2.6],[AX(0,0,1),3.0]];             // volgorde van inschuiven
    const FINN=IT.map(it=>Math.floor(it.tg.length*.55));  // minder blokjes per onderdeel in de finale
    const camG=new T.Group();S.add(camG);
    const BODY={pivot:camG,model:camBare,U:{uRev:{value:-99}}};camG.add(camBare);patch(camBare,BODY.U);camG.visible=false;
    BODY.tg=sample(camG,2600);BODY.off=OFF;OFF+=2600;

    // ---- kubusjes ----
    const NC=7600,cg=new T.RoundedBoxGeometry(1,1,1,1,.16);
    const cubes=new T.InstancedMesh(cg,new T.MeshPhysicalMaterial({color:0xffffff,metalness:.55,roughness:.3,clearcoat:.6,clearcoatRoughness:.2}),NC);
    cubes.instanceMatrix.setUsage(T.DynamicDrawUsage);cubes.frustumCulled=false;S.add(cubes);
    const ccol=new Float32Array(NC*3);cubes.instanceColor=new T.InstancedBufferAttribute(ccol,3);cubes.instanceColor.setUsage(T.DynamicDrawUsage);
    const NCR=OFF,CR=[];for(let i=0;i<NCR;i++)CR.push({r:rnd(),r2:rnd(),r3:rnd(),r4:rnd(),r5:rnd(),q:new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))});
    const cw=new T.Color(),WH=new T.Color(0xdfe4ee),qI=new T.Quaternion(),qS=new T.Quaternion(),IMP=IT.map(()=>({p:new T.Vector3(),t0:0})),o3=new T.Object3D(),tv=new T.Vector3(),s0=new T.Vector3(),cp=new T.Vector3(),nn=new T.Vector3(),qa=new T.Quaternion(),CD=[0,1,2,3,4].map(()=>new T.Vector3());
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

    // ---- blokjes voor één onderdeel ----
    // stroom: elke kubus volgt een gebogen baan (kwadratische bezier) met eigen vertraging en duur, zachte landing (ease-out)
    // mode 1 = golf naar boven: blokjes onder de golf laten los, drijven naar buiten en krimpen weg (onderdeel wordt 'schoon')
    // mode 2 = afbreken: golf naar beneden, blokjes verschijnen op het oppervlak en drijven weg in één willekeurige richting
    function cubeRun(o,ci){const{tg,n,off,M,ex,k,u,ctr,mode,rv,H,dur,dir,sz,imp,tt}=o;const qq=o.q||qa;
      for(let j=0;j<5;j++)corner(j,MID,CD[j]).sub(ctr).normalize();
      const span=Math.max(1,H*.8);
      for(let i=0;i<n&&ci<NC;i++,ci++){const cr=CR[off+i],g=tg[i];tv.copy(g.p);if(ex)tv.add(ex);tv.applyMatrix4(M);
        let sc=0;
        if(mode===2){const b=(tv.y-rv)/H*dur;
          if(b>0){const e=Math.pow(b,2.1);o3.position.copy(tv).addScaledVector(dir,e*(7+cr.r*5));o3.position.x+=(cr.r2-.5)*e*3;o3.position.y+=(cr.r3-.5)*e*3;o3.position.z+=(cr.r4-.5)*e*3;
            o3.quaternion.copy(qq).slerp(cr.q,ss(0,1.2,b));sc=sz*ss(0,.14,b)*(1-ss(.75,1.35,b))*(cr.r>.94?1.4:1)}}
        else{const kk=k<0?i%5:k,cd=CD[kk];
          const proj=((tv.x-ctr.x)*cd.x+(tv.y-ctr.y)*cd.y+(tv.z-ctr.z)*cd.z)/span;
          const dl=(.5-.5*cl(proj,-1,1))*.6+cr.r4*.25,du=1.05+cr.r5*.5,x=(u-dl)/du;
          if(x>0){const e=x>=1?1:1-Math.pow(1-x,4);corner(kk,cr,s0);
            cp.addVectors(s0,tv).multiplyScalar(.5);const px=-(tv.y-s0.y),py=tv.x-s0.x,sw=(cr.r2-.5)*.7;cp.x+=px*sw;cp.y+=py*sw;cp.z+=2.5+cr.r*3;
            const a=1-e;o3.position.set(a*a*s0.x+2*a*e*cp.x+e*e*tv.x,a*a*s0.y+2*a*e*cp.y+e*e*tv.y,a*a*s0.z+2*a*e*cp.z+e*e*tv.z);
            o3.quaternion.copy(cr.q).slerp(qq,sm5(e));sc=sz*(.3+.7*ss(0,.45,x))*(cr.r>.94?1.4:1);
            if(mode===1){const ag=(rv-tv.y)/H*dur;if(ag>0){nn.subVectors(tv,ctr);nn.y+=.35*H;nn.normalize();const e2=Math.pow(ag,1.6);o3.position.addScaledVector(nn,e2*2.2);o3.position.y-=ag*ag*.6;sc*=1-ss(0,.5,ag)}}}}
        // schokgolf bij elke inslag: ring die over de blokjes loopt, ze even naar buiten duwt en oplicht
        let wv=0;if(imp&&sc>1e-4){for(let m=0;m<imp.length;m++){const ta=tt-imp[m].t0;if(ta<=0||ta>1.2)continue;const d=tv.distanceTo(imp[m].p);wv+=Math.exp(-Math.pow((d-ta*6.5)*1.5,2))*Math.exp(-ta*2.4)}
          if(wv>0){nn.subVectors(tv,o.bc);nn.normalize();o3.position.addScaledVector(nn,wv*.3);sc*=1+wv*.8}}
        if(sc<=1e-4){o3.scale.setScalar(0);o3.position.set(0,-99,0)}else o3.scale.setScalar(sc);
        o3.updateMatrix();cubes.setMatrixAt(ci,o3.matrix);if(wv>0){cw.copy(g.c).lerp(WH,Math.min(1,wv*.9));cw.toArray(ccol,ci*3)}else g.c.toArray(ccol,ci*3)}
      return ci}
    const bb=new T.Box3();function bounds(m){bb.setFromObject(m);return [bb.min.y,bb.max.y]}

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
        if(s>0&&s<1){const ang=-2.6+s*2.4;tv.set(Math.cos(ang)*9+d.ox*2,1.5+Math.sin(s*Math.PI)*3.6+d.oy*2,-4+s*(CAMZ-6)+d.oz*2.5);a=Math.sin(s*Math.PI)*d.sz*2.4*(.7+.3*Math.sin(t*20+d.ph))}
        if(a<=0)tv.set(0,-99,0);stP[i*3]=tv.x;stP[i*3+1]=tv.y;stP[i*3+2]=tv.z;stA[i]=a}
      stG.attributes.position.needsUpdate=true;stG.attributes.a.needsUpdate=true}

    // presentatie-pose van een onderdeel
    function dispPos(i){const pt=portrait;
      if(i===3)return [pt?0:-hw*.31,pt?hh*.28:.05,pt?.75:1];
      if(i===4)return [pt?0:hw*.31,pt?-hh*.02:.05,pt?.75:1];
      return [pt?0:hw*.21,pt?hh*.2:0,pt?.8:1]}
    let camScale=.62;
    const qC=new T.Quaternion(),qW=new T.Quaternion(),aw=new T.Vector3(),exL=new T.Vector3();

    // ---- captions (typewriter op intro-tijd) ----
    let lastK=-2,capT=0,tyH=null,tyP=null;
    function show(k,t){cap.classList.remove("on");lastK=k;if(k<0)return;const sp=SPECS[k];capT=t;
      cap.className="cap "+(k===5?"fin":k===3?"mid":"left");
      cap.innerHTML=(sp.t?`<span class="t">${sp.t}</span>`:"")+`<span class="h"><em></em><u></u></span><span class="p"><em></em></span>`;
      tyH=cap.querySelector(".h em");tyP=cap.querySelector(".p em");cap.classList.add("on")}
    function type(t){if(lastK<0)return;const sp=SPECS[lastK],d=t-capT;const nh=Math.floor(cl(d/.045,0,sp.h.length)),np=Math.floor(cl((d-.045*sp.h.length-.15)/.016,0,sp.p.length));
      const hs=sp.h.slice(0,nh),ps=sp.p.slice(0,np);if(tyH.textContent!==hs)tyH.textContent=hs;if(tyP.textContent!==ps)tyP.textContent=ps;cap.classList.toggle("typing",np<sp.p.length)}

    // ---- frame ----
    let t0=performance.now();
    function frame(now){raf=requestAnimationFrame(frame);
      const t=typeof window.__it==="number"?window.__it:(now-t0)/1000;
      const pIn=ease((t-.3)/1.2),pOut=ease((t-1.8)/.6);
      pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");
      pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;pres.style.setProperty("--g",(130-ease((t-.9)/1.1)*160).toFixed(1)+"%");
      // camera: rustige drift, in de finale een trage dolly naar binnen
      {const fe=eio((t-FA)/(END-FA)),fy=eio((t-FR)/(FD+1.2-FR))*(portrait?.5:1),ang=Math.sin(t*.13)*.04+fe*.25,dist=CAMZ-fe*4.5;C.position.set(Math.sin(ang)*dist,.6+Math.sin(t*.11)*.25+fe*1.0,Math.cos(ang)*dist);C.lookAt(0,fe*.15-fy*.65,0);C.rotateZ(Math.sin(t*.2)*.01);
        let sk=0;for(let oi=0;oi<6;oi++){const d=t-(FA+oi*SPC+SLM);if(d>0)sk+=Math.exp(-d*9)*(oi===5?1.6:1)}if(sk>.002){C.position.x+=(Math.sin(t*97)+Math.sin(t*61))*.5*sk*.09;C.position.y+=(Math.sin(t*83)+Math.cos(t*47))*.5*sk*.07;C.rotateZ(Math.sin(t*71)*sk*.004)}}
      S.userData.dust.rotation.y=t*.008;S.userData.dust.position.y=Math.sin(t*.1)*.3;
      let ci=0;
      const fin=t>=F0-.05;
      // behuizing (finale)
      camG.position.set(portrait?1.1*(1-ss(FR,FD,t)):0,.2,0);camG.scale.setScalar(portrait?.34:camScale);
      camG.rotation.set(.14+Math.sin(t*.4)*.02,-1.0+eio((t-F0)/(END-F0))*.75,0);camG.updateMatrixWorld(true);camG.getWorldQuaternion(qa);
      const[Y0,Y1]=bounds(camBare),HH=Y1-Y0+.45,RV=Y0-.15+HH*(t-FR)/FRd;
      IT.forEach((it,i)=>{const k=SLOT[i];
        if(!fin){const u=t-A[k];const on=u>-.05&&u<BRK0+BRKd+1.5;it.pivot.visible=on;if(!on)return;
          const[x,y,sc]=dispPos(i);it.pivot.position.set(x,y+Math.sin(t*.9+i*1.7)*.05,0);it.pivot.scale.setScalar(sc);
          it.model.position.copy(it.inner.userData.c).multiplyScalar(-1);
          const spin=-.55+eio(u/5.2)*.95+(i===3?.3:i===4?-.3:0);it.pivot.rotation.set(.16+(i===1||i===2?.22:0),spin,0);it.pivot.updateMatrixWorld(true);it.pivot.getWorldQuaternion(qa);
          const[y0,y1]=bounds(it.model),H=y1-y0+.2;let mode=0,rv=0;
          if(u<REV0){it.U.uRev.value=-99}
          else if(u<BRK0){rv=y0-.1+H*(u-REV0)/REVd;mode=1;it.U.uRev.value=rv}
          else{rv=y1+.1-H*(u-BRK0)/BRKd;mode=2;it.U.uRev.value=rv}
          it.model.visible=u>=REV0&&u<BRK0+BRKd+.05;
          if(u<REV0+REVd+.7||mode===2)ci=cubeRun({tg:it.tg,n:it.tg.length,off:it.off,M:it.pivot.matrixWorld,ex:null,k,u,ctr:it.pivot.position,mode,rv,H,dur:mode===2?BRKd:REVd,dir:it.dir,sz:.06},ci);
          camG.getWorldQuaternion(qa);return}
        // finale: exploded view in blokjes -> onderdelen slaan erin (terugtrekken, draaien, inslag)
        it.pivot.visible=true;const u=t-F0,an=ASM[i],sA=an.s*camG.scale.x/it.inner.userData.k;
        const oi=ORD.indexOf(i),x=cl((t-FA-oi*SPC)/SLM),a=x>=1?1:3.2*x*x*x-2.2*x*x;   // 'back-in': eerst wat terug, dan hard erin
        exL.copy(an.p).addScaledVector(EXP[i],1-a);aw.copy(exL).applyMatrix4(camG.matrixWorld);
        it.pivot.position.copy(aw);qC.setFromEuler(an.r);qW.copy(qa).multiply(qC);
        const sp=SPIN[i];qS.setFromAxisAngle(sp[0],sp[1]*(1-a));qI.copy(qW).multiply(qS);it.pivot.quaternion.copy(qI);it.pivot.scale.setScalar(sA);
        it.model.position.set(0,0,0);it.pivot.updateMatrixWorld(true);
        IMP[oi].t0=FA+oi*SPC+SLM;IMP[oi].p.copy(an.p).applyMatrix4(camG.matrixWorld);
        it.U.uRev.value=t<FR?-99:(t>FR+FRd?99:RV);it.model.visible=t>=FR;
        if(t<FR+FRd+.7){const ex=tv.copy(it.inner.userData.c).multiplyScalar(it.inner.userData.k).clone(),ctr=ex.clone().applyMatrix4(it.pivot.matrixWorld);
          ci=cubeRun({tg:it.tg,n:FINN[i],off:it.off,M:it.pivot.matrixWorld,ex,k,u,ctr,mode:t<FR?0:1,rv:RV,H:HH,dur:FRd,sz:.055,q:qI,imp:IMP,tt:t,bc:camG.position},ci)}
        if(t>FD+.2&&(i===1||i===2||i===5))it.pivot.visible=false});
      // behuizing: stromen uit alle 5 hoeken
      camG.visible=t>=FR-.02;
      if(fin){BODY.U.uRev.value=t<FR?-99:(t>FR+FRd?99:RV);
        if(t<FR+FRd+.7){camG.getWorldQuaternion(qa);ci=cubeRun({tg:BODY.tg,n:BODY.tg.length,off:BODY.off,M:camG.matrixWorld,ex:null,k:-1,u:t-F0,ctr:camG.position,mode:t<FR?0:1,rv:RV,H:HH,dur:FRd,sz:.055,imp:IMP,tt:t,bc:camG.position},ci)}}
      updStars(t);hideFrom(ci);cubes.instanceMatrix.needsUpdate=true;cubes.instanceColor.needsUpdate=true;
      // captions
      let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+.75&&t<A[i]+3.55)k=i;if(t>=FD-.2&&t<END-.6)k=5;
      if(k!==lastK)show(k,t);type(t);
      const f=1-ease((t-(END-.9))/.9);ov.style.setProperty("--bg",String(f));grade.uniforms.uFade.value=f;grade.uniforms.uT.value=t;
      comp.render();
      if(t>=END&&!skipped){skipped=true;done()}
    }
    ov.classList.add("go");t0=performance.now();raf=requestAnimationFrame(frame);window.__introEND=END;
  }
})();
