import io,os,base64,re
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
before=len(s)
assert '<video id="introvid"' not in s
vid=base64.b64encode(open('docs/intro_new.mp4','rb').read()).decode()
old='<div id="intro" aria-hidden="true"><canvas id="introcv"></canvas>'
assert old in s
new='<div id="intro" aria-hidden="true"><video id="introvid" src="data:video/mp4;base64,%s" muted playsinline preload="auto"></video><canvas id="introcv" style="display:none"></canvas>'%vid
s=s.replace(old,new,1)
# CSS voor video (object-fit cover, zwart)
css='#introvid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}\n@media(orientation:portrait){#introvid{object-fit:contain}}\n'
i=s.find('</style>')
assert i>0
s=s[:i]+css+s[i:]
io.open('docs/index.html','w',encoding='utf-8',errors='ignore',newline='').write(s)
print('OK',before,'->',len(s))