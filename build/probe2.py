import io
h=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
print('index has A6SCREEN:', 'A6SCREEN' in h, 'scrDraw:', 'scrDraw' in h, 'mkScr:', 'mkScr' in h)
f=io.open('build/film.js',encoding='utf-8',errors='ignore').read()
print('film.js has mkScr:', 'mkScr' in f, len(f))
# hoe wordt film.js geladen op de site?
i=h.find('film')
while i>=0 and i<len(h):
    print(repr(h[max(0,i-60):i+80])); i=h.find('film',i+1)
    if i>0 and h.count('film')>0:
        pass