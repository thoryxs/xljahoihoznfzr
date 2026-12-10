import re,base64,io,json,glob
from PIL import Image
p='docs/index.html'; s=open('build/index_backup.html',encoding='utf-8').read()
def rep(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b,1)
fr=[]
for f in sorted(glob.glob('assets/tt3/f*.webp')):
    im=Image.open(f).convert('RGB'); b=io.BytesIO(); im.save(b,'WEBP',quality=84,method=6); fr.append("data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode())
print(len(fr), sum(len(x) for x in fr)//1024,'KB')
# markup
s=re.sub(r'<div class="scene" id="scene"><div class="art" id="art">.*?</div></div>','<div class="scene" id="scene"><canvas class="tt" id="tt" aria-label="DJI Osmo Action 6 in de studio, sleep om te draaien"></canvas></div>',s,count=1,flags=re.S)
rep('<div class="mist" id="mist" aria-hidden="true"></div><div class="grain" aria-hidden="true"></div><canvas id="stage" aria-label="3D-model van de DJI Osmo Action 6, sleep om te draaien"></canvas>','<div class="grain" aria-hidden="true"></div><div class="hud" aria-hidden="true"><i></i><i></i><i></i><i></i><span class="rec">REC</span><span class="fmt">4K · 120 FPS</span></div>')
s=re.sub(r'\.bgi\{[^}]*\}','.bgi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',s,count=1)
s=s.replace('.hero.live .views{display:flex}','.views{display:flex}',1)
css='''.tt{position:absolute;left:44%;top:26%;width:34%;height:60%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),linear-gradient(transparent,#000 10%,#000 92%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),linear-gradient(transparent,#000 10%,#000 92%,transparent);mask-composite:intersect}
'''
rep("@media(max-width:1000px)",css+"@media(max-width:1000px)")
# scripts: replace tilt + model3d with turntable
i=s.index('(function tilt(){'); k=s.index('let sy=0;addEventListener')
js=r'''(function turn(){
  const sc=document.getElementById("scene"),cv=document.getElementById("tt"),g=cv.getContext("2d");
  // frames: 1200x800, camera rond (.5,.42); zoom en plaats per schermbreedte
  function fit(){const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);g.imageSmoothingQuality='high';draw(true)}
  const N=FR.length,imgs=FR.map(u=>{const i=new Image();i.decoding="async";i.src=u;i.onload=()=>draw(true);return i});
  let pos=0,target=0,dr=false,lx=0,vel=0,shown=-1;
  function draw(force){const i=((Math.round(pos)%N)+N)%N,A=imgs[i];if(!A.complete||!A.naturalWidth)return;if(i===shown&&!force)return;shown=i;
    const W=cv.width,H=cv.height,mob=innerWidth<720,iw=mob?Math.min(.74*W/.367,.6*H/.292):Math.min(.52*W/.367,.42*H/.292),ih=iw*A.naturalHeight/A.naturalWidth,ox=mob?.5:.55,oy=mob?.5:.52;
    g.fillStyle="#000";g.fillRect(0,0,W,H);g.drawImage(A,W*ox-.51*iw,H*oy-.46*ih,iw,ih)}
  sc.addEventListener("pointerdown",e=>{dr=true;lx=e.clientX;vel=0;sc.setPointerCapture(e.pointerId);setOn(null)});
  addEventListener("pointerup",()=>{dr=false});
  sc.addEventListener("pointermove",e=>{if(!dr)return;const d=(e.clientX-lx)*N/900;lx=e.clientX;target-=d;pos=target;vel=-d;draw()});
  const V={front:0,side:N*.25,back:N*.5};
  function setOn(b){document.querySelectorAll('#views button').forEach(x=>x.classList.toggle('on',x===b))}
  document.querySelectorAll('#views button').forEach(b=>b.addEventListener('click',()=>{const t=V[b.dataset.v],cur=((target%N)+N)%N;let dd=t-cur;if(dd>N/2)dd-=N;if(dd<-N/2)dd+=N;target+=dd;vel=0;setOn(b)}));
  (function loop(){requestAnimationFrame(loop);if(dr)return;
    if(Math.abs(vel)>.02){target+=vel;vel*=.9}else if(vel!==0){vel=0;target=Math.round(target)}
    const d=target-pos;if(Math.abs(d)>.02){pos+=Math.sign(d)*Math.min(Math.abs(d),Math.max(.25,Math.abs(d)*.12))}else pos=target;draw()})();
  new ResizeObserver(fit).observe(sc);fit();
})();
'''
s=s[:i]+js+s[k:]
rep('document.getElementById("hbg").src=HEROBG;\n','')
s=re.sub(r'const CUT="[^"]*";\n','',s,count=1);s=re.sub(r'const HEROBG="[^"]*";\n','',s,count=1)
LG0='data:image/png;base64,'+base64.b64encode(open('tests/logo_mask.png','rb').read()).decode()
s=re.sub(r'<a class="logo" href="#top"><svg.*?</svg>','<a class="logo" href="#top"><b class="lg" role="img" aria-label="DJI"></b><i></i>',s,count=1,flags=re.S)
rep('</style>\n</head>',open('build/site.css').read()+':root{--lg:url(%s)}\n</style>\n</head>'%LG0)
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Mijn Verlanglijst: een donkere, minimalistische productpagina in studiostijl voor een DJI Osmo Action 6 actiecamera, met een draaibare camera op een spiegelvloer, een filmische intro en een rij accessoires (stuurklem, adapter, batterij, microSD, veiligheidskoordje) met winkel-links.">',s,count=1)
# sneeuw -> zachte stofdeeltjes zoals in de film
rep('add("far",150);add("mid",90);add("flake",34);add("bokeh",7)','add("far",28);add("mid",6)')
rep('p.vy+=(p.v-p.vy)*.05*dt;','p.vy+=(p.v*.12-p.vy)*.05*dt;')
rep('const wind=(gust*.35+.12)*(.5+p.z*.5)+sway*(.25+p.z*.15);','const wind=((gust*.35+.12)*(.5+p.z*.5)+sway*(.25+p.z*.15))*.25;')
rep('g.globalAlpha=a;','g.globalAlpha=a*.32;')
s=s.replace('<script>const ANC=','<script>const FR=%s;\nconst A6GLB="%s";\nconst ANC='%(json.dumps(fr),base64.b64encode(open('blender/action6.glb','rb').read()).decode()),1)

G=base64.b64encode(open('blender/action6.glb','rb').read()).decode()
intro=open('build/parts.js').read()+'\n'+open('build/parts2.js').read()+'\n'+open('build/intro_v.js').read()+'\n'+open('build/cammode.js').read()
import os
VSRC=os.environ.get('VSRC','intro.mp4')
LG='data:image/png;base64,'+base64.b64encode(open('tests/logo_mask.png','rb').read()).decode()
rep('</head>','<script>try{if(localStorage.getItem("a6-intro")!=="1"&&!matchMedia("(prefers-reduced-motion:reduce)").matches)document.documentElement.classList.add("intro-on")}catch(e){document.documentElement.classList.add("intro-on")}</script>\n</head>')
rep('<body>','<body>\n<div id="intro" aria-hidden="true"><video id="introvid" src="intro.mp4" muted playsinline preload="auto"></video><div id="intropres"><b class="lg" role="img" aria-label="DJI"></b><span>presents</span></div><div id="introcap" class="cap"></div><span class="skip">Klik om over te slaan</span></div>')
icss=""" #intro{display:none}
#intro .snd{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:14px;color:#f4f4f6;font-weight:300;letter-spacing:.04em;animation:sndin 1s ease both}
#intro .snd b{display:grid;place-items:center;width:84px;height:84px;border-radius:50%;border:1px solid #ffffff55;font-size:26px;font-weight:400;padding-left:5px;box-shadow:0 0 40px #ffffff18}
#intro .snd span{font-size:20px}#intro .snd i{font-style:normal;font-size:11px;color:#8e8e94;letter-spacing:.22em;text-transform:uppercase}
@keyframes sndin{from{opacity:0}}
#intropres span{align-self:center}\n#intropres b.lg{display:inline-block;height:clamp(62px,8.8vw,140px);aspect-ratio:481/288;align-self:center;-webkit-background-clip:border-box;background-clip:border-box;-webkit-mask:url(LGURL) center/contain no-repeat;mask:url(LGURL) center/contain no-repeat}
html.intro-on{overflow:hidden}
html.intro-on nav{z-index:210;animation:navin 1.1s cubic-bezier(.2,.8,.2,1) .5s both}
html.intro-on #snow{z-index:205;opacity:.75}
@keyframes navin{from{opacity:0;transform:translateY(-100%)}}
html.intro-on #intro{font-family:Inter,"Helvetica Neue",system-ui,sans-serif;font-feature-settings:"ss01","cv11";display:block;position:fixed;inset:0;z-index:200;background:rgba(0,0,0,var(--bg,1));cursor:pointer}
#introcv{position:absolute;inset:0;width:100%;height:100%;display:block;background:#000}
#introvid{position:absolute;inset:0;width:100%;height:100%;display:block;background:#000;object-fit:cover}
@media(orientation:portrait){#introvid{object-fit:contain}}
#intropres b{background:linear-gradient(105deg,#d9d9dc 0%,#d9d9dc 40%,#fff 47%,#fff 50%,#d9d9dc 57%,#d9d9dc 100%);background-size:300% 100%;background-position:var(--g,130%) 0;-webkit-background-clip:text;background-clip:text;color:transparent}
#intro::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.65));opacity:var(--bg,1)}
#intro .skip{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);font-size:11px;font-weight:400;color:#ffffff55;letter-spacing:.18em;text-transform:uppercase;opacity:0;transition:opacity .6s}
#intro.go .skip{opacity:1}
#intro.out{opacity:0;transition:opacity .8s;pointer-events:none}
#intropres{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:baseline;gap:.35em;color:#fff;opacity:0;pointer-events:none;white-space:nowrap}
#intropres b{font-weight:600;font-size:clamp(52px,7.5vw,118px);letter-spacing:var(--ls,.02em)}
#intropres span{font-weight:200;font-size:clamp(20px,2.4vw,38px);color:#c9c9ce;letter-spacing:calc(var(--ls,.02em) + .04em)}
#introcap .h i{display:inline-block;font-style:normal;opacity:0;filter:blur(12px);transform:translateY(.3em) scale(1.08);transition:opacity .6s var(--d),filter .8s var(--d),transform .9s cubic-bezier(.2,.8,.2,1) var(--d)}
#introcap.on .h i{opacity:1;filter:none;transform:none}
#introcap{position:absolute;top:50%;transform:translateY(-50%);max-width:min(36vw,560px);pointer-events:none;display:flex;flex-direction:column;gap:12px}
#introcap.left{left:7vw;text-align:left}
#introcap.right{right:7vw;text-align:right;align-items:flex-end}
#introcap.mid{left:50%;transform:translate(-50%,-50%);text-align:center;align-items:center;max-width:min(30vw,420px)}
#introcap.mid .h{font-size:clamp(34px,3.6vw,64px)}
#introcap .h u{display:inline-block;width:.035em;height:.8em;margin-left:.08em;background:#fff;vertical-align:-.05em;animation:car .5s steps(1) infinite}
#introcap .h em,#introcap .p em{font-style:normal}
#introcap:not(.typing) .h u{opacity:0;animation:none}
@keyframes car{50%{opacity:0}}
#introcap.fin{left:50%;top:auto;bottom:4vh;transform:translateX(-50%);text-align:center;align-items:center;max-width:90vw}
#introcap span{display:block;opacity:0;transform:translateY(18px);transition:opacity .7s cubic-bezier(.2,.8,.2,1),transform .9s cubic-bezier(.2,.8,.2,1)}
#introcap.on span{opacity:1;transform:none}
#introcap.on span:nth-child(2){transition-delay:.08s}#introcap.on span:nth-child(3){transition-delay:.18s}
#introcap .t{font-size:12px;font-weight:400;color:#8e8e94;letter-spacing:.22em;text-transform:uppercase}
#introcap .h{font-size:clamp(38px,4.8vw,82px);font-weight:300;color:#f4f4f6;letter-spacing:-.03em;line-height:1.02}
#introcap.fin .h{font-size:clamp(38px,4.4vw,80px)}
#introcap.fin .h{white-space:nowrap}
@media(max-width:720px){#introcap.fin{bottom:14vh}#introcap.fin .h{font-size:10vw}#introcap.fin .p{max-width:80vw}}
#introcap .p{font-size:clamp(14px,1.15vw,17px);font-weight:300;color:#9c9ca2;line-height:1.6;max-width:32ch}
#introcap.fin .p{max-width:none}
@media(max-width:720px){#introcap.left,#introcap.right,#introcap.mid{left:7vw;right:7vw;top:auto;bottom:13vh;transform:none;text-align:center;align-items:center;max-width:none}}
"""
rep("@media(max-width:1000px)",icss.replace("LGURL",LG)+"@media(max-width:1000px)")
s=s.replace('(function loop(){requestAnimationFrame(loop);if(dr)return;','(function loop(){requestAnimationFrame(loop);if(dr||document.documentElement.classList.contains("intro-on"))return;',1)
s=s.replace('(function t(now){requestAnimationFrame(t);','(function t(now){requestAnimationFrame(t);if(document.documentElement.classList.contains("intro-on")){last=now;return}',1) #INTROPAUSE
s=s.replace('let sy=0;addEventListener','%s\nlet sy=0;addEventListener'%(intro,),1)
open(p,'w',encoding='utf-8').write(s); print(len(s)//1024,'KB')
