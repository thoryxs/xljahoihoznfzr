(function intro(){
  const ov=document.getElementById("intro");
  let seen=false;try{seen=localStorage.getItem("a6-intro")==="1"}catch(e){}
  const RMi=matchMedia("(prefers-reduced-motion:reduce)").matches;
  function done(){try{localStorage.setItem("a6-intro","1")}catch(e){}ov.classList.add("out");document.documentElement.classList.remove("intro-on");setTimeout(()=>{ov.remove()},900)}
  if(seen||RMi||!ov){if(ov)ov.remove();document.documentElement.classList.remove("intro-on");return}
  let skipped=false;function skip(){if(skipped)return;skipped=true;try{v.pause()}catch(e){}done()}
  ov.addEventListener("click",skip);addEventListener("keydown",e=>{if(e.key==="Escape")skip()});
  const v=document.getElementById("introvid"),cap=document.getElementById("introcap"),pres=document.getElementById("intropres");
  const SPECS=[
    {t:"Lens",h:"f/2.0 tot f/4.0",p:"Het eerste meebewegende diafragma in een DJI-actiecamera. 155° beeldhoek."},
    {t:"Sensor",h:"1/1.1 inch",p:"Vierkante sensor met pixels van 2,4 μm en tot 13,5 stops dynamisch bereik."},
    {t:"Batterij",h:"1950 mAh",p:"Tot 240 minuten filmen. Werkt van -20 °C tot 45 °C."},
    {t:"Schermen",h:"1,46″ + 2,5″",p:"Een scherm voor en achter, allebei tot 800 nits."},
    {t:"Opslag",h:"50 GB ingebouwd",p:"64 GB aan boord, uit te breiden met microSD tot 1 TB."},
    {t:"",h:"Osmo Action 6",p:"8K · 4K tot 120 fps · waterdicht tot 20 m · 149 g"}];
  const A=[3.4,8.4,13.4,18.4,23.4],F0=28.4,END=40.0;
  const ease=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3);
  function split(t){return [...t].map((ch,i)=>`<i style="--d:${i*28}ms">${ch===" "?"&nbsp;":ch}</i>`).join("")}
  let lastK=-2,guard=setTimeout(skip,9000);
  function show(k){cap.classList.remove("on");if(k<0)return;const sp=SPECS[k];
    cap.className="cap "+(k===5?"fin":(k%2===0?"left":"right"));
    cap.innerHTML=(sp.t?`<span class="t">${sp.t}</span>`:"")+`<span class="h">${split(sp.h)}</span><span class="p">${sp.p}</span>`;
    requestAnimationFrame(()=>requestAnimationFrame(()=>cap.classList.add("on")))}
  function loop(){if(skipped)return;const t=window.__it!==undefined?window.__it:v.currentTime;
    const pIn=ease((t-.4)/1.4),pOut=ease((t-2.9)/.7);
    pres.style.opacity=String(Math.max(0,pIn-pOut));pres.style.setProperty("--ls",(0.45*(1-pIn)+.02).toFixed(3)+"em");
    pres.style.filter=`blur(${((1-pIn)*10+pOut*8).toFixed(2)}px)`;
    pres.style.setProperty("--g",(130-ease((t-1.2)/1.3)*160).toFixed(1)+"%");
    let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+1.6&&t<A[i]+4.4)k=i;if(t>=F0+8.5&&t<END-.5)k=5;
    if(k!==lastK){show(k);lastK=k}
    const f=1-ease((t-(END-.8))/.8);ov.style.setProperty("--bg",String(f));v.style.opacity=String(f);
    if(t>=END||v.ended){done();return}
    requestAnimationFrame(loop)}
  function go(){clearTimeout(guard);guard=setTimeout(skip,(END+6)*1000);ov.classList.add("go");requestAnimationFrame(loop)}
  if(window.__it!==undefined){go();return}
  v.addEventListener("error",skip);
  const p=v.play();if(p&&p.then)p.then(go,skip);else go();
})();
