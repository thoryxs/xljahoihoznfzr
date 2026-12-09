(function cammode(){
  const sc=document.getElementById("scene"),hero=document.getElementById("top");if(!sc)return;
  const INFO={
    lens:{n:"Lens",h:"f/2.0 tot f/4.0",p:"Het eerste meebewegende diafragma in een DJI-actiecamera: open bij weinig licht, dichter voor scherpe beelden in fel zonlicht.",s:[["Diafragma","f/2.0 – f/4.0"],["Beeldhoek","155°"],["Video","8K · 4K tot 120 fps"]]},
    sensor:{n:"Sensor",h:"1/1.1 inch",p:"Een grote vierkante sensor: je kan achteraf kiezen tussen staand en liggend beeld zonder kwaliteit te verliezen.",s:[["Pixelgrootte","2,4 μm"],["Dynamisch bereik","tot 13,5 stops"],["Formaat","vierkant 1/1.1″"]]},
    front:{n:"Voorscherm",h:"1,46″",p:"Klein scherm aan de voorkant om jezelf in beeld te houden, handig voor selfies en vlogs.",s:[["Grootte","1,46 inch"],["Helderheid","tot 800 nits"],["Bediening","aanraakscherm"]]},
    body:{n:"Behuizing",h:"149 g",p:"Robuuste behuizing die zonder extra case waterdicht is. Klikt magnetisch vast op de houder op de helm of het stuur.",s:[["Gewicht","149 g"],["Waterdicht","tot 20 m"],["Bevestiging","magnetische snelkoppeling"]]},
    battery:{n:"Batterij",h:"1950 mAh",p:"Extreme Battery Plus: lang filmen, ook in de kou op de motor.",s:[["Capaciteit","1950 mAh"],["Filmtijd","tot 240 min"],["Temperatuur","-20 °C tot 45 °C"]]},
    sd:{n:"Opslag",h:"50 GB ingebouwd",p:"Opslag aan boord, plus een microSD-slot voor uren beeldmateriaal.",s:[["Intern","64 GB (50 GB vrij)"],["microSD","tot 1 TB"],["Tip","SanDisk Extreme 128 GB"]]},
    back:{n:"Achterscherm",h:"2,5″",p:"Groot aanraakscherm aan de achterkant om je beeld te kaderen en instellingen te kiezen.",s:[["Grootte","2,5 inch"],["Helderheid","tot 800 nits"],["Bediening","aanraakscherm"]]}};
  const ORDER=["lens","sensor","front","body","battery","sd","back"];
  const css=`
#cm{position:fixed;inset:0;z-index:150;pointer-events:none;opacity:0;transition:opacity .6s}
html.cm-on #cm{pointer-events:auto;opacity:1}
#cm .bd{position:absolute;inset:0;background:radial-gradient(90% 80% at 50% 45%,rgba(22,24,28,.78),rgba(6,7,9,.95));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#cmcv{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}
#cmcv:active{cursor:grabbing}
#cm .x{position:absolute;top:22px;right:22px;z-index:2;border:1px solid #ffffff2a;background:#ffffff10;color:#fff;font:600 14px/1 inherit;padding:11px 16px;border-radius:99px;cursor:pointer}
#cm .x:hover{background:#ffffff22}
#cm .hint{position:absolute;top:28px;left:50%;transform:translateX(-50%);font-size:13px;color:#ffffff80;white-space:nowrap}
#cm .chips{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:94vw}
#cm .chips button{border:1px solid #ffffff22;background:#0d0e10cc;color:#d8d8dc;font:500 13px/1 inherit;padding:10px 14px;border-radius:99px;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
#cm .chips button:hover{border-color:#ffffff55}
#cm .chips button.on{background:#fff;color:#0b0c0e;border-color:#fff}
#cm .chips .all{color:#ffb070}
#cm .info{position:absolute;left:clamp(18px,5vw,80px);top:50%;transform:translate(-20px,-50%);opacity:0;transition:opacity .45s,transform .6s cubic-bezier(.2,.8,.2,1);max-width:min(340px,40vw);pointer-events:none}
#cm .info.on{opacity:1;transform:translate(0,-50%)}
#cm .info .t{font-size:14px;font-weight:600;color:#ffb070}
#cm .info .h{font-size:clamp(34px,3.4vw,56px);font-weight:700;letter-spacing:-.035em;line-height:1.02;margin:8px 0 12px}
#cm .info .p{font-size:15px;color:#b9b9be;line-height:1.55}
#cm .info dl{margin:18px 0 0;display:grid;grid-template-columns:auto 1fr;gap:9px 18px;font-size:14px;border-top:1px solid #ffffff1c;padding-top:16px}
#cm .info dt{color:#8a8a90}#cm .info dd{margin:0;color:#fff;font-weight:600}
#cm .load{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#ffffff70;font-size:14px}
html.cm-on{overflow:hidden}
.specs,.acc,.thx,footer{transition:transform .9s cubic-bezier(.6,0,.2,1),opacity .6s}
html.cm-on .specs,html.cm-on .acc,html.cm-on .thx,html.cm-on footer{transform:translateY(70vh);opacity:0}
html.cm-on .hero .ht{opacity:0;transform:translateY(-20px);transition:opacity .5s,transform .6s}
.cmtip{position:absolute;z-index:3;right:clamp(18px,4vw,60px);top:calc(50% + 60px);border:1px solid #ffffff30;background:#0b0c0ecc;color:#fff;font:500 13px/1 inherit;padding:10px 14px;border-radius:99px;cursor:pointer;display:flex;gap:8px;align-items:center;backdrop-filter:blur(6px)}
.cmtip:hover{background:#1a1b1e}
.cmtip i{width:8px;height:8px;border-radius:50%;background:#ffb070;box-shadow:0 0 0 0 #ffb07088;animation:cmp 2s infinite}
@keyframes cmp{70%{box-shadow:0 0 0 9px #ffb07000}100%{box-shadow:0 0 0 0 #ffb07000}}
@media(max-width:720px){#cm .info{left:18px;right:18px;top:auto;bottom:118px;transform:translateY(20px);max-width:none}#cm .info.on{transform:none}#cm .info .h{font-size:30px;margin:4px 0 6px}#cm .info .p{font-size:13px}#cm .info dl{display:none}#cm .chips{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;left:0;right:0;transform:none;max-width:none;padding:0 14px;bottom:18px;scrollbar-width:none}#cm .chips button{flex:none}#cm .info{bottom:76px}.cmtip{top:auto;bottom:62px;right:14px}#cm .hint{top:74px}}
`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const root=document.createElement("div");root.id="cm";root.setAttribute("aria-hidden","true");
  root.innerHTML=`<div class="bd"></div><canvas id="cmcv" aria-label="3D-model van de camera, sleep om te draaien"></canvas><div class="load">Laden…</div><div class="hint">Sleep om te draaien · klik op een onderdeel</div><button class="x" type="button">✕ Terug</button>
<div class="info"><div class="t"></div><div class="h"></div><div class="p"></div><dl></dl></div>
<div class="chips">${ORDER.map(k=>`<button type="button" data-k="${k}">${INFO[k].n}</button>`).join("")}<button type="button" class="all" data-k="">Samenvoegen</button></div>`;
  document.body.appendChild(root);
  const tip=document.createElement("button");tip.type="button";tip.className="cmtip";tip.innerHTML="<i></i>Bekijk in 3D";hero.appendChild(tip);
  const info=root.querySelector(".info");

  let open=false,ready=false,st0=null,raf=0,sel=null,ex=0,exT=0,R,S,C,OC,M,parts={},holders={},pick=[],rise=0,riseFrom=null,tOpen=0;
  function enter(){if(open||document.documentElement.classList.contains("intro-on"))return;open=true;
    const r=document.getElementById("tt").getBoundingClientRect();riseFrom={x:(r.left+r.width/2)/innerWidth*2-1,y:-((r.top+r.height*.55)/innerHeight*2-1)};
    document.documentElement.classList.add("cm-on");root.setAttribute("aria-hidden","false");tOpen=performance.now();rise=0;
    if(!st0)st0=A6THREE().then(g=>new Promise(res=>{if(THREE.OrbitControls)return res(g);const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js";s.onload=()=>res(g);s.onerror=()=>res(g);document.head.appendChild(s)})).then(init);
    else if(ready){setSel(null,true);loop()}}
  function leave(){if(!open)return;open=false;document.documentElement.classList.remove("cm-on");root.setAttribute("aria-hidden","true");setSel(null);cancelAnimationFrame(raf)}
  let dx=0,dy=0;sc.addEventListener("pointerdown",e=>{dx=e.clientX;dy=e.clientY});
  sc.addEventListener("click",e=>{if(e.target.closest("button,a"))return;if(Math.hypot(e.clientX-dx,e.clientY-dy)<6)enter()});
  tip.addEventListener("click",enter);
  root.querySelector(".x").addEventListener("click",leave);addEventListener("keydown",e=>{if(e.key==="Escape"&&open){sel?setSel(null):leave()}});
  root.querySelectorAll(".chips button").forEach(b=>b.addEventListener("click",()=>setSel(b.dataset.k||null)));

  function setSel(k,quiet){sel=k&&INFO[k]?k:null;root.querySelectorAll(".chips button").forEach(b=>b.classList.toggle("on",!!sel&&b.dataset.k===sel));
    if(sel){const I=INFO[sel];info.querySelector(".t").textContent=I.n;info.querySelector(".h").textContent=I.h;info.querySelector(".p").textContent=I.p;info.querySelector("dl").innerHTML=I.s.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("");info.classList.remove("on");void info.offsetWidth;info.classList.add("on")}
    else info.classList.remove("on")}

  function init(glb){const T=THREE,cv=document.getElementById("cmcv");
    try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:"high-performance"})}catch(e){return}
    R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.physicallyCorrectLights=true;R.setClearColor(0,0);
    S=new T.Scene();C=new T.PerspectiveCamera(28,1,.05,80);C.position.set(1.6,.9,7.2);
    const L=A6ENV(T,R,S,false);L.key.intensity=2.8;
    const P=A6P(T,R);
    // grondschaduw
    const sc2=document.createElement("canvas");sc2.width=sc2.height=128;const sx=sc2.getContext("2d"),sg=sx.createRadialGradient(64,64,0,64,64,64);sg.addColorStop(0,"rgba(0,0,0,.7)");sg.addColorStop(1,"rgba(0,0,0,0)");sx.fillStyle=sg;sx.fillRect(0,0,128,128);
    const shadow=new T.Mesh(new T.PlaneGeometry(3.2,1.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc2),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.05;S.add(shadow);
    M=new T.Group();S.add(M);const model=glb.clone(true);M.add(model);
    model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.envMapIntensity=/glass|screen/.test(o.material.name)?1.6:.85}});
    const grp=n=>/^(cap|knurl|glass|Cylinder)$/.test(n)?"lens":n==="screen"?"front":/^back/.test(n)?"back":"body";
    const lists={lens:[],front:[],back:[],body:[]};model.children.slice().forEach(o=>lists[grp(o.name)].push(o));
    const box=new T.Box3(),c=new T.Vector3();
    Object.entries(lists).forEach(([k,arr])=>{box.makeEmpty();arr.forEach(o=>box.expandByObject(o));box.getCenter(c);const h=new T.Group();h.position.copy(c);h.userData.home=c.clone();arr.forEach(o=>{o.position.sub(c);h.add(o)});model.add(h);holders[k]=h});
    // interne onderdelen (verborgen als de camera dicht is)
    const intl={sensor:[P.sensor(),.2,new T.Vector3(.2,.08,.05)],battery:[P.battery(),.3,new T.Vector3(-.12,0,-.02)],sd:[P.sd(),.13,new T.Vector3(.25,-.08,-.02)]};
    Object.entries(intl).forEach(([k,[g,s,p]])=>{const h=new T.Group();g.scale.setScalar(s);h.add(g);h.position.copy(p);h.userData.home=p.clone();h.userData.inner=true;h.visible=false;model.add(h);holders[k]=h});
    // posities op een lijn (lokale x), afgestemd op de breedte van elk onderdeel
    const W={lens:.42,sensor:.27,front:.36,body:.74,battery:.47,sd:.13,back:.72};let x=0;const xs={};ORDER.forEach((k,i)=>{x+=(i?W[ORDER[i-1]]/2:0)+(i?.16:0)+W[k]/2;xs[k]=x});const mid=x/2;ORDER.forEach(k=>xs[k]=(xs[k]-mid)*-1);
    Object.entries(holders).forEach(([k,h])=>{h.userData.ex=new T.Vector3(xs[k],0,0);h.userData.k=k;h.traverse(o=>{if(o.isMesh){o.userData.k=k;pick.push(o)}})});
    if(T.OrbitControls){OC=new T.OrbitControls(C,cv);OC.enableDamping=true;OC.dampingFactor=.08;OC.enablePan=false;OC.minDistance=3.5;OC.maxDistance=12;OC.rotateSpeed=.7;OC.target.set(0,0,0)}
    // klikken op een onderdeel
    const rc=new T.Raycaster(),nd=new T.Vector2();let px=0,py=0;
    cv.addEventListener("pointerdown",e=>{px=e.clientX;py=e.clientY});
    cv.addEventListener("click",e=>{if(Math.hypot(e.clientX-px,e.clientY-py)>5)return;const r=cv.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(nd,C);
      const hit=rc.intersectObjects(pick.filter(o=>{let p=o;while(p){if(!p.visible)return false;p=p.parent}return true}),false)[0];if(hit)setSel(hit.object.userData.k===sel?null:hit.object.userData.k);});
    cv.addEventListener("pointermove",e=>{if(e.buttons)return;const r=cv.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(nd,C);cv.style.cursor=rc.intersectObjects(pick,false).length?"pointer":""});
    function fit(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}addEventListener("resize",fit);fit();
    root.querySelector(".load").remove();ready=true;window.__cm={setSel,get sel(){return sel},C,OC};loop()}

  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
  let last=0,tt=0;
  function loop(){cancelAnimationFrame(raf);last=performance.now();
    (function f(now){if(!open)return;raf=requestAnimationFrame(f);const dt=Math.min(.05,(now-last)/1000);last=now;tt+=dt;
      const T=THREE;rise=Math.min(1,rise+dt/1.2);const r=eio(rise);
      const goal=sel?1:0;ex+=(goal-ex)*Math.min(1,dt*3.2);exT=sel?exT+dt:exT;
      const exE=eio(ex);
      // camera stijgt vanuit de hero naar het midden
      const portrait=innerWidth<innerHeight;const base=portrait?1.55:3,exs=portrait?.65:1.15;
      M.scale.setScalar((base+(exs-base)*exE)*(.35+.65*r));
      const sp=new T.Vector3(riseFrom.x,riseFrom.y,.5).unproject(C).sub(C.position).normalize();const fromW=C.position.clone().add(sp.multiplyScalar(C.position.length()));
      const infoShift=sel&&!portrait?1.25:0;
      M.position.set(fromW.x*(1-r)+infoShift*exE,fromW.y*(1-r)+(portrait&&sel?.45*exE:0),0);
      M.rotation.y=(1-r)*-.6+(sel?0:Math.sin(tt*.25)*.06);
      Object.values(holders).forEach(h=>{const k=h.userData.k,i=ORDER.indexOf(k);
        const E=portrait?new T.Vector3(0,h.userData.ex.x*.9,0):h.userData.ex;h.position.lerpVectors(h.userData.home,E,exE);
        h.position.y+=(k===sel?.08:0)*exE;
        const dir=i%2?1:-1;let a=h.userData.a||0;if(sel)a+=dt*.6*dir;else{a=Math.atan2(Math.sin(a),Math.cos(a));a*=1-Math.min(1,dt*3)}h.userData.a=a;h.rotation.y=a;
        const s=1+(k===sel?.35:0)*exE;h.scale.setScalar(s);
        if(h.userData.inner)h.visible=exE>.02});
      if(OC)OC.update();
      R.render(S,C)})(last)}
})();
