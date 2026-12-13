import io,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
# dit is de intro4-realtime-loop (niet intro_v!). Toon de volledige sectie rond de timing
i=s.find('const F0=A[4]+SL[4].E')
print(repr(s[i-3000:i+500]))