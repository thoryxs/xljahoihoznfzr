import io
h=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
print('len',len(h))
for p in ['A6SCREEN','data:video/mp4','A6P2','intro4','scrDraw','mkScr']:
    print(p,h.count(p))