import io,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
before=len(s)
assert s.count('id="introvid"')==1
# Diagnose eerst: waarom staat de video op t=0? check of intro_v.js (dat de video moet afspelen) überhaupt in de build zit
print('intro_v in build?', 'let seen=false' in s)
print('intro4 canvas-loop?', 'introcv' in s)
print('window.__it?', '__it' in s)