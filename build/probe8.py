import io,re
s=io.open('build/integrate.py',encoding='utf-8',errors='ignore').read()
for m in re.finditer('A6SCREEN',s):
    print(repr(s[max(0,m.start()-150):m.start()+100]))
    print('---')