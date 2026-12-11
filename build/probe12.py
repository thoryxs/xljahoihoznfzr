import io
# 1) film.js: 60fps mp4 preferred
s=io.open('build/film.js',encoding='utf-8',errors='ignore').read()
i=s.find('scrDraw(s,"boot",1,0)}')
print('scr-fn gevonden:',i>=0)
io.open('build/film.js','w',encoding='utf-8',errors='ignore',newline='').write(s)
print('film.js ok')
# check film.js of daar A6SCREEN-logica al zit
print('A6SCREEN in film.js:', 'A6SCREEN' in s)
print('__scrVid in film.js:', '__scrVid' in s)