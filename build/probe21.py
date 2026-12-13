import io,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
# hoe ziet de timing-code er nu uit?
for p in ['const A=','F0=','A[i]+','__it','v.currentTime']:
    i=s.find(p)
    print(p,'->',repr(s[i-60:i+120]) if i>=0 else 'afwezig')