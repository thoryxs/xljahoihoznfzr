import io
s=io.open('build/parts2.js',encoding='utf-8',errors='ignore').read()
i=s.find('VideoTexture')
print(repr(s[i-200:i+600]) if i>=0 else 'geen VideoTexture')
i=s.find('scr.position')
print(repr(s[i:i+120]) if i>=0 else 'geen scr.position')