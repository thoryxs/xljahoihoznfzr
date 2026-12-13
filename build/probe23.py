import io,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
i=s.find('const CAPC=')
print(repr(s[i:i+400]))
# zoek waar CAPC gebruikt wordt in show()
for m in re.finditer(r'CAPC',s):
    print(m.start(), repr(s[m.start()-80:m.start()+120]))