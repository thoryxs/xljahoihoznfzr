import io,re
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
# hoe wordt intro.mp4 geladen? zoek href/src van video-gebaseerde intro
for p in ['intro.mp4','vo.mp3','intro_v','introvid','introcap','intropres']:
    print(p, s.count(p))
# zoek het intro-script (intro_v-achtig)
i=s.find('introcap')
# list alle script blocks met 'intro'
for m in re.finditer(r'id="(intro|introvid|introcv)"',s):
    print(m.group(1), m.start())