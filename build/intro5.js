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
  const LOW=innerWidth<820||/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)||(navigator.hardwareConcurrency||8)<=4;
  const EX="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/";
  const load=u=>new Promise((res,rej)=>{const s=document.createElement("script");s.src=u;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
  A6THREE(true).then(()=>LOW?0:load(EX+"shaders/BokehShader.js").then(()=>load(EX+"postprocessing/BokehPass.js")).catch(()=>0))
    .then(()=>Promise.race([document.fonts&&document.fonts.load?Promise.all([document.fonts.load("300 40px Inter"),document.fonts.load("500 40px Inter")]).catch(()=>0):0,new Promise(r=>setTimeout(r,1500))]))
    .then(run).catch(e=>{console.error("intro",e&&e.stack||e);skip()});
  const FIN={h:"Osmo Action 6",p:"8K · 4K tot 120 fps · waterdicht tot 20 m · 149 g"};
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
  function run(){
    clearTimeout(guard);if(skipped)return;
    const T=THREE,cv=document.getElementById("introcv"),cap=document.getElementById("introcap"),pres=document.getElementById("intropres");if(pres)pres.remove();
    try{R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:"high-performance"})}catch(e){return skip()}
    if(!R||!R.getContext())return skip();
    R.setPixelRatio(Math.min(devicePixelRatio||1,LOW?1.25:1.5));R.setClearColor(0,1);
    const W=()=>ov.clientWidth||innerWidth,H=()=>ov.clientHeight||innerHeight;R.setSize(W(),H(),false);
    let A;try{A=A6CIRCUIT(T,R,{w:W(),h:H(),low:LOW,logo:A6LOGO})}catch(e){console.error("intro",e&&e.stack||e);return skip()}
    addEventListener("resize",()=>{if(skipped)return;R.setSize(W(),H(),false);A.setSize(W(),H())});
    // slotzin: zelfde typografie als de site
    let capOn=false,tyH=null,tyP=null,capT=0;
    function showCap(t){cap.className="cap fin";cap.innerHTML=`<span class="h"><em></em><u></u></span><span class="p"><em></em></span>`;tyH=cap.querySelector(".h em");tyP=cap.querySelector(".p em");capT=t;requestAnimationFrame(()=>cap.classList.add("on"))}
    function type(t){const d=t-capT,nh=Math.floor(cl(d/.045,0,FIN.h.length)),np=Math.floor(cl((d-.045*FIN.h.length-.15)/.012,0,FIN.p.length));
      const hs=FIN.h.slice(0,nh),ps=FIN.p.slice(0,np);if(tyH.textContent!==hs)tyH.textContent=hs;if(tyP.textContent!==ps)tyP.textContent=ps;cap.classList.toggle("typing",np<FIN.p.length)}
    let t0=performance.now(),lastMask="";
    function frame(now){raf=requestAnimationFrame(frame);
      const t=typeof window.__it==="number"?window.__it:(now-t0)/1000;
      A.frame(t);
      const c=t>=A.CAP0&&t<A.OUT0+.6;if(c&&!capOn){capOn=true;showCap(t)}else if(!c&&capOn){capOn=false;cap.classList.remove("on")}if(capOn)type(t);
      // outro: de pagina komt zacht van de randen binnen
      {let mk="none";if(t>A.OUT0+.15){const y=125*(1-eio((t-A.OUT0-.15)/1.85)),x=Math.max(0,y-48);mk=`radial-gradient(circle at 50% 44%,#000 ${x.toFixed(2)}vmax,transparent ${y.toFixed(2)}vmax)`}
        if(mk!==lastMask){lastMask=mk;ov.style.webkitMaskImage=mk;ov.style.maskImage=mk}}
      if(t>=A.END&&!skipped){skipped=true;done()}}
    ov.classList.add("go");t0=performance.now();raf=requestAnimationFrame(frame);window.__introEND=A.END;
  }
})();
