import io
s=io.open('build/parts.js',encoding='utf-8').read().split('\n')
for i,l in enumerate(s):
    if 'function screen' in l or 'BGDRAW' in l or 'hudC' in l or 'bgDraw' in l:
        print(i+1,l[:160])