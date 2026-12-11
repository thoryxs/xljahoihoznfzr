import io
s=io.open('build/intro4.js',encoding='utf-8').read()
i=s.find('function sampleParts')
print(s[i:i+900])