import io
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
for probe in ['function mkScr','A6SCREEN','scrDraw','window.__scrVid','SO={lens']:
    print(probe, s.count(probe))
i=s.find('mkScr')
print(repr(s[i-80:i+120]) if i>=0 else 'geen mkScr')
i=s.find('A6SCREEN')
print(repr(s[i-80:i+120]) if i>=0 else 'geen A6SCREEN')