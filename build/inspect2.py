import io
# De intro bouwt de camera uit blokjes (sampleParts) en verwijdert/verbergt originelen.
# De GIF-mesh zit in P[3] (paneel-groep). Check of partify de P-groepen als "parts" meeneemt en of
# de video-mesh meeverhuist. Eenvoudigste: ook in de intro de screen-mesh visible houden.
# Maar eerst: de intro到 sampleParts -> de oorspronkelijke group wordt mogelijk niet getoond.
# Kijk naar intro4 mkItem/pose: wat gebeurt er met P[3]?
s=io.open('build/intro4.js',encoding='utf-8').read()
import re
for pat in ['function mkItem','function pose','userData.cubes','partify','setEx']:
    for m in re.finditer(re.escape(pat),s):
        i=s.rfind('\n',0,m.start())+1
        print(m.start(), s[i:i+160].replace('\n',' | ')[:160])
        break