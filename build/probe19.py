import io
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
i=s.find('id="introcap"')
print(repr(s[i-200:i+300]))
# welk intro-js块 wordt geladen? zoek naar introcap-SPECS
j=s.find('SPECS=')
print('SPECS at',j)
if j>=0: print(repr(s[j:j+200]))
# hoe groot is het hoofdscriptblok
import re
for m in re.finditer(r'<script[^>]*>',s):
    e=s.find('</script>',m.end())
    print('script',m.start(),e-m.end())