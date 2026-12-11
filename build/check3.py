import re,io
s=io.open('docs/index.html',encoding='utf-8').read()
# vind alle <script> blokken en check elk met node
blocks=re.findall(r'<script>(.*?)</script>',s,re.S)
print(len(blocks),'script blokken')
import subprocess,os
for i,b in enumerate(blocks):
    if len(b)<50: continue
    fn=f'tests/out/_b{i}.js'
    io.open(fn,'w',encoding='utf-8').write(b)
    r=subprocess.run(['node','--check',fn],capture_output=True,text=True)
    if r.returncode!=0:
        print('BLOK',i,'FOUT:',r.stderr[:300])
        os.rename(fn,f'tests/out/_b{i}_BAD.js')
    else: os.remove(fn)
print('check klaar')