import io
h=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
print(len(h))
import re
# vind grote scriptblokken
for m in re.finditer(r'<script[^>]*>',h):
    end=h.find('</script>',m.end())
    print(m.start(), end-m.end(), h[m.start():m.start()+90].replace('\n',' '))
print('parts.js markers:', 'window.A6P2' in h, 'window.A6P' in h, '__it' in h)