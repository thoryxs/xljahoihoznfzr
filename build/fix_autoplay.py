import io,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
before=len(s)
assert s.count('id="introvid"')==1 and s.count('id="introcv"')==1
# De video-Element bestaat, maar er is geen JS dat hem afspeelt (intro4.js tekent op introcv, intro_v.js zit er ook maar target andere ids).
# Fix: koppel intro_v.js' logica aan onze video:若 de video niet vanzelf speelt, forceer het via een play-poging + click fallback.
# Eenvoudigste: voeg direct na de intro-div een script toe dat de video staged en repeat-triggert.
old='<canvas id="snow" aria-hidden="true"></canvas>'
assert s.count(old)==1
hook='''<script>(function(){var v=document.getElementById("introvid");if(!v)return;
var played=false;
function go(){if(played)return;played=true;v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){
  var b=document.createElement("button");b.innerHTML="&#9654;";b.setAttribute("aria-label","Speel intro af");
  b.style.cssText="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:96px;height:96px;border-radius:50%;border:1px solid #ffffff66;background:rgba(0,0,0,.5);color:#fff;font-size:30px;cursor:pointer;z-index:220";
  var ov=document.getElementById("intro");if(ov)ov.appendChild(b);
  var play2=function(){v.play();b.remove()};b.addEventListener("click",play2);
  addEventListener("keydown",function k(e){if(e.key===" "||e.key==="Enter"){play2();removeEventListener("keydown",k)}});
})}
document.addEventListener("pointerdown",go);addEventListener("keydown",go);
v.addEventListener("canplay",go);go();
})();</script>'''
s=s.replace(old,hook+'\n'+old,1)
io.open('docs/index.html','w',encoding='utf-8',errors='ignore',newline='').write(s)
print('OK',before,'->',len(s))