import io
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
import re
for m in re.finditer('intro',s):
    pass
i=s.find('id="intro"')
print(repr(s[max(0,i-100):i+400]) if i>=0 else 'geen id=intro')
print('introvid:', s.count('introvid'), 'id="introvid"', s.count('id="introvid"'))