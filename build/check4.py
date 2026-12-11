import io
s=io.open('build/integrate.py',encoding='utf-8').read()
i=s.find('A6SCREEN')
print(repr(s[i-100:i+250]) if i>=0 else 'NIET GEVONDEN')