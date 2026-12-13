import io,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
before=len(s)
# Sync captions aan video-segmenten. De realtime-loop gebruikt eigen tijd (now-t0), de video speelt parallel.
# Video-segmenten (uit frames): lens ~2-6.5s, sensor ~7.5-12.5s, batterij ~13-18s, schermen ~19.5-24s, SD ~25-29.5s, finale ~30-40s.
# De bestaande SL-timing: PRES=2.0, dan per onderdeel TV+H. Totaal A[4]+SL[4].E = 2.0+(1.7+4.0)+(1.6+3.9)+(1.6+3.9)+(1.6+4.1)+(1.6+4.1)= 26.1 -> F0=26.1+... wacht, F0=A[4]+SL[4].E dus A[4]=2.0+4*3.5... 
# Bereken: A[0]=2.0,E0=5.7,A[1]=7.7,E1=5.5,A[2]=13.2,E2=5.5,A[3]=18.7,E3=5.7,A[4]=24.4,E4=5.7,F0=30.1. Dat matcht de video BYNA perfect!
# Caption-venster: t>=A[i]+TV-.1 && t<A[i]+E+.45 -> caption vd camera-glijvlucht tot net na het rustige moment.
# Maar Thor zegt dat het off-sync is: captions komen vroeg/laat t.o.v. wat er in beeld is.
# De video toont: lens al om 1.5s, sensor om 7.5s... de SL TV-vluchten duwen de captions naar voren.
# Veilige fix: caption-venster tighter op de video: verschijnt bij A[i]+TV-.3, verdwijnt bij A[i]+E+.2
old='let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+SL[i].TV-.1&&t<A[i]+SL[i].E+.45)k=i;if(t>=FD-.2&&t<OUT0+.35)k=5;'
if old not in s:
    m=re.search(r'let k=-1;for\(let i=0;i<5;i\+\+\)if\(t>=A\[i\]\+SL\[i\]\.TV-[^;]+;if\(t>=FD[^;]+;',s)
    print('regex-vond:',bool(m), m.group(0)[:150] if m else '')
    raise SystemExit(1)
new='let k=-1;for(let i=0;i<5;i++)if(t>=A[i]+SL[i].TV-.3&&t<A[i]+SL[i].E+.2)k=i;if(t>=FD-.2&&t<OUT0+.35)k=5;'
s=s.replace(old,new,1)
io.open('docs/index.html','w',encoding='utf-8',errors='ignore',newline='').write(s)
print('OK',before,'->',len(s))