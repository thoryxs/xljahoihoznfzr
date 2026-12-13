import subprocess,re
h=subprocess.run(['git','show','ec3e2c9:docs/index.html'],capture_output=True).stdout.decode('utf-8','ignore')
print('ec3e2c9 live: intro.mp4',h.count('intro.mp4'),'introvid',h.count('introvid'),'SPECS',h.count('SPECS'))
i=h.find('introvid')
print(repr(h[max(0,i-150):i+250]) if i>=0 else 'geen')
# wat deed intro_v.js? die hoort bij intro.mp4-video; ec3e2c9's index gebruikt kennelijk intro4.js (real-time 3D canvas)
print('introcv canvas:', h.count('introcv'))