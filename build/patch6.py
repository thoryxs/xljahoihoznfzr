import io
p='build/intro4.js'
s=io.open(p,encoding='utf-8').read()
old="""        float tQ=floor(uT*12.)/12.; // 12 fps korrel = echte film, geen高频 flicker"""
new="""        float tQ=floor(uT*12.)/12.;"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('fixed comment')