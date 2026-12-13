import io,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
s=io.open('docs/index.html',encoding='utf-8',errors='ignore').read()
# 1) alternerende kanten: links, rechts, links, rechts, links
old='const CAPC=["left","left","left","left","left"];'
assert s.count(old)==1
new='const CAPC=["left","right","left","right","left"];'
s=s.replace(old,new,1)
io.open('docs/index.html','w',encoding='utf-8',errors='ignore',newline='').write(s)
print('CAPC gevat: links/rechts alternerend')