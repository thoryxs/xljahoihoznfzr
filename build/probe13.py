import io
s=io.open('build/film.js',encoding='utf-8',errors='ignore').read()
i=s.find('function scr(')
print(repr(s[i:i+220]))
# film.js hoort bij intro_v/intro4 build? integrate.py van main leest GEEN film.js. Check welke build docs/index.html nu is na pull:
h=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
print('docs index: mkScr',h.count('mkScr'),'A6SCREEN',h.count('A6SCREEN'),'introvid',h.count('introvid'),'len',len(h))