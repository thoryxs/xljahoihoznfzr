(function intro(){
  const ov=document.getElementById("intro");
  let seen=false;try{seen=localStorage.getItem("a6-intro")==="1"}catch(e){}
  const RMi=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let R=null;
  function done(){try{localStorage.setItem("a6-intro","1")}catch(e){}ov.classList.add("out");document.documentElement.classList.remove("intro-on");setTimeout(()=>{ov.remove();if(R){R.dispose();R.forceContextLoss&&R.forceContextLoss()}},900)}
  if(seen||RMi||!ov){if(ov)ov.remove();document.documentElement.classList.remove("intro-on");return}
  let skipped=false;function skip(){if(skipped)return;skipped=true;done()}
  ov.addEventListener("click",skip);addEventListener("keydown",e=>{if(e.key==="Escape")skip()});
  const EX="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/";
  function load(u){return new Promise((res,rej)=>{if(u.includes("three.min")&&window.THREE)return res();const s=document.createElement("script");s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  let guard=setTimeout(skip,25000);
  load("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js")
    .then(()=>window.THREE.GLTFLoader?0:load(EX+"loaders/GLTFLoader.js"))
    .then(()=>{let p=Promise.resolve();["shaders/CopyShader.js","shaders/LuminosityHighPassShader.js","postprocessing/EffectComposer.js","postprocessing/RenderPass.js","postprocessing/ShaderPass.js","postprocessing/UnrealBloomPass.js"].forEach(f=>{p=p.then(()=>load(EX+f))});return p.catch(()=>{})})
    .then(run).catch(skip);

  const SPECS=[
    {t:"Lens",h:"f/2.0 tot f/4.0",p:"Het eerste meebewegende diafragma in een DJI-actiecamera. 155° beeldhoek."},
    {t:"Sensor",h:"1/1.1 inch",p:"Vierkante sensor met pixels van 2,4 μm en tot 13,5 stops dynamisch bereik."},
    {t:"Batterij",h:"1950 mAh",p:"Tot 240 minuten filmen. Werkt van -20 °C tot 45 °C."},
    {t:"Schermen",h:"1,46″ + 2,5″",p:"Een scherm voor en achter, allebei tot 800 nits."},
    {t:"Opslag",h:"50 GB ingebouwd",p:"64 GB aan boord, uit te breiden met microSD tot 1 TB."},
    {t:"",h:"Osmo Action 6",p:"8K · 4K tot 120 fps · waterdicht tot 20 m · 149 g"}];

  function run(){
    const T=THREE,cv=document.getElementById("introcv"),cap=document.getElementById("introcap"),pres=document.getElementById("intropres");
    try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:"high-performance"})}catch(e){return skip()}
    if(!R||!R.getContext())return skip();
    const PR=Math.min(devicePixelRatio||1,1.5);R.setPixelRatio(PR);R.setClearColor(0x000000,1);R.physicallyCorrectLights=true;
    const POST=!!(T.EffectComposer&&T.UnrealBloomPass&&T.ShaderPass&&T.RenderPass);
    if(POST){R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping}else{R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1}
    const S=new T.Scene(),FOV=30,C=new T.PerspectiveCamera(FOV,1,.05,100);const CZ=9.4;C.position.set(0,0,CZ);
    S.fog=new T.Fog(0x000000,8,18);
    const env=new T.Scene();env.add(new T.Mesh(new T.BoxGeometry(30,20,30),new T.MeshBasicMaterial({color:0x050506,side:T.BackSide})));
    [[16,4,0,9,1,Math.PI/2,0,0xffffff,2.6],[4,12,-10,2,3,0,Math.PI/2.3,0xffc890,1.5],[4,10,10,1,-3,0,-Math.PI/2.2,0xd8e4ff,1.3],[10,2,0,-2,12,0,Math.PI,0x8a93a8,.7],[3,3,6,6,6,-.6,-.8,0xffffff,3]].forEach(([w,h,x,y,z,rx,ry,c,i])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);env.add(m)});
    const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(env,.015).texture;pm.dispose();
    const key=new T.DirectionalLight(0xffffff,2.2);key.position.set(-4,6,6);S.add(key);
    const rim=new T.DirectionalLight(0xbfd2ff,2.4);rim.position.set(5,2,-5);S.add(rim);
    const core=new T.PointLight(0xff9a3c,7,5.5,2);S.add(core);
    const sweep=new T.PointLight(0xffffff,0,6,2);S.add(sweep);

    // composer: render -> bloom -> cinematic grade (ACES, grain, vignette, subtle chromatic edge)
    let composer=null,grade=null,bloom=null;
    if(POST){composer=new T.EffectComposer(R);composer.addPass(new T.RenderPass(S,C));
      bloom=new T.UnrealBloomPass(new T.Vector2(512,512),.42,.2,.8);composer.addPass(bloom);
      grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0},exposure:{value:1.05},res:{value:new T.Vector2(1,1)}},
        vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:`uniform sampler2D tDiffuse;uniform float time,exposure;uniform vec2 res;varying vec2 vUv;
        vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
        float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        void main(){vec2 d=(vUv-.5);float k=dot(d,d);vec2 o=d*.0045*(.4+k*2.);
          vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
          c=aces(c*exposure);c=pow(c,vec3(1./2.2));
          c*=1.-smoothstep(.18,.75,k)*.55;
          c+=(h(vUv*res+fract(time*13.))-.5)*.035;
          gl_FragColor=vec4(c,1.);}`});
      composer.addPass(grade)}

    let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
    const N=3000;
    // rounded, smooth-shaded cube
    function roundedCube(r=.16,seg=4){const g=new T.BoxGeometry(1,1,1,seg,seg,seg),p=g.attributes.position,v=new T.Vector3(),inner=.5-r;
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const c=new T.Vector3(Math.max(-inner,Math.min(inner,v.x)),Math.max(-inner,Math.min(inner,v.y)),Math.max(-inner,Math.min(inner,v.z)));const n=v.clone().sub(c);if(n.lengthSq()>0)n.normalize().multiplyScalar(r);v.copy(c.add(n));p.setXYZ(i,v.x,v.y,v.z)}
      g.computeVertexNormals();return g}
    const mat=new T.MeshPhysicalMaterial({color:0xffffff,metalness:.9,roughness:.22,clearcoat:.6,clearcoatRoughness:.12,envMapIntensity:1.35});
    const mesh=new T.InstancedMesh(roundedCube(),mat,N);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3),3);mesh.instanceColor.setUsage(T.DynamicDrawUsage);S.add(mesh);mesh.frustumCulled=false;

    const col=h=>new T.Color(h).convertSRGBToLinear();
    const P={dk:col(0x1b1c20),dk2:col(0x2c2e33),kn:col(0x5a5d64),blk:col(0x0b0c0e),glass:col(0x163a4a),glass2:col(0x6fb7d6),ring:col(0xa7adb5),ceram:col(0xe8e2d6),gold:col(0xd9ad55),die1:col(0x5b2a9a),die2:col(0x1e8a8f),die3:col(0xb05a9a),bat:col(0x17191c),lab:col(0x2f333a),wht:col(0xdfe2e6),sky1:col(0x2f72d6),sky2:col(0xbfe3ff),snow:col(0xeef3f8),red:col(0xc41f2d),gld:col(0xb7893a),grey:col(0x5f6268),grey2:col(0x6c6f76)};
    function sample(bb,inside,color,target){let lo=.01,hi=.5,pts=[],d=.1;for(let it=0;it<16;it++){d=(lo+hi)/2;const p=[];for(let x=bb[0];x<=bb[3];x+=d)for(let y=bb[1];y<=bb[4];y+=d)for(let z=bb[2];z<=bb[5];z+=d)if(inside(x,y,z))p.push([x,y,z]);pts=p;if(Math.abs(p.length-target)<target*.04)break;if(p.length>target)lo=d;else hi=d}
      for(let i=pts.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pts[i],pts[j]]=[pts[j],pts[i]]}
      pts=pts.slice(0,N);return{pts,cols:pts.map(p=>color(...p)),size:d*.9}}
    const shapes=[];
    shapes.push(sample([-1.05,-1.05,-.3,1.05,1.05,.32],(x,y,z)=>{const r=Math.hypot(x,y);if(r>1.02)return false;if(r>.78)return z>-.28&&z<.16;if(r>.58)return z>-.28&&z<.06;return z>-.12&&z<.06+.2*(1-r*r/.34)},(x,y,z)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x);if(r>.9)return Math.sin(a*48)>0?P.kn:P.dk2;if(r>.78)return (z>.1&&Math.abs(Math.sin(a*3))<.12)?P.ring:P.dk;if(r>.58)return P.blk;if(r<.13)return P.blk;return (x-y>.25&&r<.45)?P.glass2:P.glass},2800));
    shapes.push(sample([-.92,-.92,-.08,.92,.92,.08],(x,y,z)=>{const m=Math.max(Math.abs(x),Math.abs(y));if(m<=.78)return Math.abs(z)<=.07;return Math.abs(y)<=.9&&Math.abs(x)<=.78&&Math.abs(z)<.03&&((x*6+10)%1<.55)},(x,y,z)=>{const m=Math.max(Math.abs(x),Math.abs(y));if(m>.78)return P.gold;if(m>.64)return P.ceram;if(m>.52)return P.dk;const k=(x+y+1)/2;return k<.4?P.die1:k<.7?P.die2:P.die3},2800));
    shapes.push(sample([-.6,-.85,-.25,.6,.95,.25],(x,y,z)=>{if(Math.abs(x)<=.55&&Math.abs(y)<=.8&&Math.abs(z)<=.22)return true;return y>.8&&y<.92&&Math.abs(x)<.32&&Math.abs(z)<.07&&((x*5+10)%1<.7)},(x,y,z)=>{if(y>.8)return P.gold;if(z>.18&&y<.45&&y>-.25)return (y>.28&&x<.3)?P.wht:P.lab;return P.bat},2800));
    shapes.push(sample([-1.1,-.65,-.35,1.1,.75,.35],(x,y,z)=>{const rear=Math.abs(x-.15)<=.95&&Math.abs(y)<=.55&&Math.abs(z+.22)<=.05;const fr=Math.abs(x+.62)<=.36&&Math.abs(y-.2)<=.38&&Math.abs(z-.25)<=.05;return rear||fr},(x,y,z)=>{const rear=z<0;const ix=rear?Math.abs(x-.15)<.86&&Math.abs(y)<.47:Math.abs(x+.62)<.3&&Math.abs(y-.2)<.32;if(!ix)return P.blk;const yy=rear?(y+.47)/.94:(y-.2+.32)/.64;if(rnd()<.06)return P.snow;return yy<.3?P.snow:yy<.6?P.sky1:P.sky2},2800));
    shapes.push(sample([-.62,-.85,-.05,.62,.85,.05],(x,y,z)=>{if(Math.abs(z)>.04||Math.abs(x)>.55||Math.abs(y)>.8)return false;if(x>.3&&y>.1&&y<.5)return false;return true},(x,y,z)=>y>0?P.red:P.gld,2300));
    shapes.push(sample([-1.05,-.72,-.5,1.05,.72,.85],(x,y,z)=>{const W=1.0,H=.66,rr=.16;const inBody=Math.abs(x)<=W&&Math.abs(y)<=H&&Math.abs(z)<=.45&&!((Math.abs(x)>W-rr&&Math.abs(y)>H-rr)&&Math.hypot(Math.abs(x)-(W-rr),Math.abs(y)-(H-rr))>rr);const r=Math.hypot(x-.54,y-.21);return inBody||(r<=.56&&z>.44&&z<.78)},(x,y,z)=>{const r=Math.hypot(x-.54,y-.21);if(z>.44&&r<.56){if(r>.48)return Math.sin(Math.atan2(y-.21,x-.54)*40)>0?P.kn:P.dk2;if(r>.32)return P.dk;return r<.08?P.blk:P.glass}
      if(z>.4&&x>-.92&&x<-.28&&y>-.4&&y<.52)return y>.25?P.sky2:y>-.1?P.sky1:P.snow;if(z>.4&&x>-.32&&x<-.12&&y<-.45&&y>-.6)return P.wht;return (Math.abs(z)>.38||Math.abs(x)>.95||Math.abs(y)>.6)?P.grey2:P.grey},3000));

    const cur=new Float32Array(N*3),vel=new Float32Array(N*3),from=new Float32Array(N*3),fromC=new Float32Array(N*3),curC=new Float32Array(N*3),fromS=new Float32Array(N),curS=new Float32Array(N).fill(.03),del=new Float32Array(N),ax=new Float32Array(N*3),ph=new Float32Array(N),loose=new Float32Array(N*3),rot=new Float32Array(N*3);
    for(let i=0;i<N;i++){const j=i*3;cur[j]=-7-rnd()*9;cur[j+1]=(rnd()-.5)*3.6;cur[j+2]=(rnd()-.5)*5-1;const c=.28+rnd()*.35;curC[j]=c;curC[j+1]=c*.96;curC[j+2]=c*.92;ax[j]=rnd()-.5;ax[j+1]=rnd()-.5;ax[j+2]=rnd()-.5;ph[i]=rnd()*6.28;loose[j]=rnd()-.5;loose[j+1]=rnd()-.5;loose[j+2]=rnd()-.5}
    const dm=new T.Object3D(),q=new T.Quaternion(),e3=new T.Euler(),v3=new T.Vector3(),grey=new T.Color(.2,.2,.22);
    const mob=()=>innerWidth/innerHeight<1;
    const S0=2.4,STEP=2.6,TR=1.5;
    function place(k){if(k===5)return mob()?{x:0,y:.95,sc:.95}:{x:.95,y:.05,sc:1.25};const side=k%2===0?1:-1;return mob()?{x:0,y:1.05,sc:.85}:{x:1.55*side,y:0,sc:1.15}}
    function split(t){return [...t].map((ch,i)=>`<i style="--d:${i*28}ms">${ch===" "?"&nbsp;":ch}</i>`).join("")}
    function beginFormation(k){for(let i=0;i<N;i++){const j=i*3;from[j]=cur[j];from[j+1]=cur[j+1];from[j+2]=cur[j+2];fromC[j]=curC[j];fromC[j+1]=curC[j+1];fromC[j+2]=curC[j+2];fromS[i]=curS[i]}
      const order=[...Array(N).keys()].sort((a,b)=>from[a*3]-from[b*3]);order.forEach((i,j)=>{del[i]=.45*j/N+rnd()*.14});
      cap.classList.remove("on");const pl=place(k),sp=SPECS[k];
      setTimeout(()=>{if(skipped)return;cap.className="cap "+(k===5?"fin":(pl.x>0?"left":"right"));cap.innerHTML=(sp.t?`<span class="t">${sp.t}</span>`:"")+`<span class="h">${split(sp.h)}</span><span class="p">${sp.p}</span>`;requestAnimationFrame(()=>requestAnimationFrame(()=>cap.classList.add("on")))},window.__it!==undefined?0:1000)}
    function targetOf(i,k,t,rotY,rotX,out){const sh=shapes[k],pl=place(k),n=sh.pts.length;let x,y,z,s;
      if(i<n){const p=sh.pts[i];x=p[0];y=p[1];z=p[2];s=sh.size}else{const j=i*3,rr2=1.7+Math.abs(loose[j])*1.6,a=ph[i]+t*.22*(1+loose[j+2]);x=Math.cos(a)*rr2;y=loose[j+1]*2;z=Math.sin(a)*rr2*.6;s=sh.size*.5}
      v3.set(x,y,z).applyEuler(e3.set(rotX,rotY,0));out[0]=pl.x+v3.x*pl.sc;out[1]=pl.y+v3.y*pl.sc;out[2]=v3.z*pl.sc;out[3]=s*pl.sc}
    const ease=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3),io=t=>t<=0?0:t>=1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,smooth=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
    function bez(a,b,c,d,t){const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d}

    let model=null;const b64=atob(CAMGLB),u8=new Uint8Array(b64.length);for(let i=0;i<b64.length;i++)u8[i]=b64.charCodeAt(i);
    new T.GLTFLoader().parse(u8.buffer,"",gl=>{model=new T.Group();model.add(gl.scene);gl.scene.traverse(o=>{if(o.isMesh)o.material.envMapIntensity=/glass|screen/.test(o.material.name)?1.6:.9});model.visible=false;S.add(model);start()},skip);

    function fit(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();if(composer){composer.setPixelRatio(PR);composer.setSize(w,h);bloom.resolution.set(w*.75,h*.75);grade.uniforms.res.value.set(w,h)}}
    fit();addEventListener("resize",fit);
    function landing(){const art=document.getElementById("art");if(!art)return null;const r=art.getBoundingClientRect();if(!r.width)return null;return{x:r.left+.6087*r.width,y:r.top+.58*r.height,w:.212*r.width}}
    const FIN0=S0+5*STEP,REV0=FIN0+1.8,REV1=REV0+.8,L0=REV1+1.5,L1=L0+1.4;
    let t0=0,lastK=-1,lastT=0;function start(){clearTimeout(guard);if(window.__it===undefined)guard=setTimeout(skip,(L1+5)*1000);t0=performance.now();ov.classList.add("go");requestAnimationFrame(loop)}
    const tg4=[0,0,0,0];
    function loop(now){if(skipped)return;const t=window.__it!==undefined?window.__it:(now-t0)/1000;const dt=Math.min(.05,Math.max(.001,t-lastT));lastT=t;
      const pIn=ease((t-.3)/.9),pOut=ease((t-1.75)/.6);pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;
      const k=t<S0?-1:Math.min(5,Math.floor((t-S0)/STEP));
      if(k!==lastK&&k>=0){beginFormation(k);lastK=k}
      const ks=S0+Math.max(0,k)*STEP,lt=t-ks;const pl=k>=0?place(k):{x:0,y:0,sc:1};
      const rotY=(k===5?-.35:(pl.x>0?-.45:.45))+.22*Math.sin(t*.45),rotX=k===5?.12:.25+.07*Math.sin(t*.37);
      const follow=1-Math.exp(-dt*14);
      for(let i=0;i<N;i++){const j=i*3;let x,y,z,s,r,g,b,tumble;
        if(k<0){x=cur[j]+dt*1.35*(1+loose[j]*.4);y=cur[j+1]+Math.sin(t*.7+ph[i])*dt*.12;z=cur[j+2]+Math.cos(t*.5+ph[i])*dt*.12;cur[j]=x;cur[j+1]=y;cur[j+2]=z;s=.026+Math.abs(loose[j+2])*.02;r=curC[j];g=curC[j+1];b=curC[j+2];tumble=1;curS[i]=s}
        else{targetOf(i,k,t,rotY,rotX,tg4);const tx=tg4[0],ty=tg4[1],tz=tg4[2],ts=tg4[3];const p=smooth((lt-del[i])/(TR-.5));const dir=Math.sign(tx-from[j])||1;
          const c1x=from[j]+dir*1.3,c1y=from[j+1]+loose[j+1]*2.6,c1z=from[j+2]+loose[j+2]*3.2,c2x=tx+dir*2.0+loose[j]*1.3,c2y=ty+loose[j+2]*1.8,c2z=tz+2.4*loose[j+1];
          let dx=bez(from[j],c1x,c2x,tx,p),dy=bez(from[j+1],c1y,c2y,ty,p),dz=bez(from[j+2],c1z,c2z,tz,p);
          const fl=p*(1-p)*4;if(fl>0){dx+=Math.sin(dy*1.7+t*1.3+ph[i])*.35*fl;dy+=Math.sin(dz*1.9+t*1.1)*.3*fl;dz+=Math.cos(dx*1.5+t*.9)*.35*fl}
          if(p>=1){dy+=Math.sin(t*1.6+ph[i])*.006}
          x=cur[j]+(dx-cur[j])*(p>=1?follow:Math.max(follow,.55));y=cur[j+1]+(dy-cur[j+1])*(p>=1?follow:Math.max(follow,.55));z=cur[j+2]+(dz-cur[j+2])*(p>=1?follow:Math.max(follow,.55));
          s=fromS[i]+(ts-fromS[i])*p;const sh=shapes[k],tc=i<sh.cols.length?sh.cols[i]:grey;
          r=fromC[j]+(tc.r-fromC[j])*p;g=fromC[j+1]+(tc.g-fromC[j+1])*p;b=fromC[j+2]+(tc.b-fromC[j+2])*p;tumble=1-p;
          if(k===5&&t>REV0){const rv=ease((t-REV0-((y-pl.y+1)*.24))/.5);s*=1-rv}
          cur[j]=x;cur[j+1]=y;cur[j+2]=z;curC[j]=r;curC[j+1]=g;curC[j+2]=b;curS[i]=s}
        rot[j]+=ax[j]*dt*tumble*5;rot[j+1]+=ax[j+1]*dt*tumble*5;rot[j+2]+=ax[j+2]*dt*tumble*4;if(tumble<.02){rot[j]*=.9;rot[j+1]*=.9;rot[j+2]*=.9}
        e3.set(rotX+rot[j],rotY+rot[j+1],rot[j+2]);q.setFromEuler(e3);
        dm.position.set(x,y,z);dm.quaternion.copy(q);dm.scale.setScalar(Math.max(s,.0001));dm.updateMatrix();mesh.setMatrixAt(i,dm.matrix);mesh.instanceColor.setXYZ(i,r,g,b)}
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
      const gk=k<0?0:(1-ease((t-REV0)/.6));core.position.set(pl.x,pl.y,.5);core.intensity=7*gk;
      // light sweep across each finished formation
      const sw=(lt-TR+.1)/1.0;if(k>=0&&sw>0&&sw<1){sweep.intensity=5*Math.sin(sw*Math.PI);sweep.position.set(pl.x-2+sw*4,pl.y+1.2,1.6)}else sweep.intensity=0;
      if(model){const show=t>REV0-.05;model.visible=show;if(show){const lp=io((t-L0)/(L1-L0-.3));const p5=place(5);
        let ry=-.35+.22*Math.sin(t*.45)+io((t-REV1)/(L0-REV1))*Math.PI*2,rx=.12,px=p5.x,py=p5.y,s=2.0*p5.sc/.728;
        const tg=landing();if(tg&&lp>0){const z=C.position.z,h=innerHeight,wpp=2*z*Math.tan(FOV*Math.PI/360)/h;const tx=(tg.x-innerWidth/2)*wpp,ty=-(tg.y-h/2)*wpp,ts=tg.w*wpp/.728;px+=(tx-px)*lp;py+=(ty-py)*lp;s+=(ts-s)*lp;const tr=Math.round((ry+.489)/(Math.PI*2))*Math.PI*2-.489;ry+=(tr-ry)*lp;rx*=1-lp}
        model.position.set(px,py,0);model.rotation.set(rx,ry,0);model.scale.setScalar(s);if(t>L0)cap.classList.remove("on")}}
      if(t>REV1+.2)mesh.visible=false;
      // cinematic camera: slow push-in per formation, gentle drift, level for landing
      const mz=(mob()?13.5:CZ);const push=k>=0&&k<5?.55*smooth(lt/STEP):0;
      if(t<L0){C.position.set(Math.sin(t*.21)*.4+pl.x*.12,Math.sin(t*.29)*.22,mz-push);C.lookAt(pl.x*.18,0,0)}else{const f=1-io((t-L0)/.8);C.position.set(C.position.x*f,C.position.y*f,mz);C.lookAt(0,0,0)}
      const fade=1-ease((t-(L0+.25))/.9);ov.style.setProperty("--bg",String(fade));cv.style.opacity=String(t<L0?1:Math.max(fade,0));
      if(window.__it!==undefined)window.__dump=()=>({m:Array.from(mesh.instanceMatrix.array),c:Array.from(mesh.instanceColor.array),mv:mesh.visible,md:model&&model.visible?Array.from(model.matrixWorld.elements):null,cam:Array.from(C.matrixWorld.elements),core:[core.position.x,core.position.y,core.position.z,core.intensity],sw:[sweep.position.x,sweep.position.y,sweep.position.z,sweep.intensity]});if(composer){grade.uniforms.time.value=t;bloom.strength=.5+.12*Math.sin(t*.8);composer.render()}else R.render(S,C);
      if(t>=L1){clearTimeout(guard);done();return}
      requestAnimationFrame(loop)}
  }
})();
