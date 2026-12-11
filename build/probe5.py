import io
for f in ['build/film.js','docs/index.html']:
    s=io.open(f,encoding='utf-8',errors='ignore').read()
    print('==',f,len(s))
    for p in ['mkScr','scrDraw','A6SCREEN','a6vid','__scrVid','introvid']:
        print(' ',p,s.count(p))