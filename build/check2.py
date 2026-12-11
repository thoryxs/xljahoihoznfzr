import io,re
s=io.open('build/intro4.js',encoding='utf-8').read()
# toon de grade-shader-regels met nummers
lines=s.split('\n')
for i,l in enumerate(lines):
    if 'bayer' in l or 'tQ=' in l or 'n1=h' in l or 'gl_FragColor=vec4(c*uFade' in l:
        print(i+1,repr(l[:200]))