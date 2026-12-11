import io,re
h=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
big=h[124638+8:124638+8+2325468]
for probe in ['mkScr','scrDraw','SO={lens','A6SCREEN','window.__scrVid','intro4','A6P2','stage','__it']:
    print(probe, probe in big)
f=io.open('build/film.js',encoding='utf-8',errors='ignore').read()
# hoe word film.js in index gestopt? zoek kenmerkende snippet
snip='function mkScr(parent,w,h,front){'
print('film.js mkScr snippet in index:', snip in h)
print('film.js eerste 80 in index:', f[:80] in h)