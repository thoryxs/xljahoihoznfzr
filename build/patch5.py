import io
p='build/intro4.js'
s=io.open(p,encoding='utf-8').read()
old="""        vec2 bp=v*resolution;float bayer=mod(bp.x+bp.y,2.)*.5+mod(bp.x,2.)*.25;bayer=(bayer-.5)*2.;
        float tQ=floor(uT*12.)/12.; // 12 fps korrel = echte film, geen高频 flicker
        float n1=h(floor(bp*.5)+vec2(tQ*61.,tQ*83.))- .5,n2=h(floor(bp*.5)+vec2(tQ*97.,tQ*29.))-.5;"""
new="""        vec2 bp=v*resolution;float bayer=mod(bp.x+bp.y,2.)*.5+mod(bp.x,2.)*.25;bayer=(bayer-.5)*2.;
        float tQ=floor(uT*12.)/12.; // 12 fps korrel = echte film, geen高频 flicker
        float n1=h(floor(bp*.5)+vec2(tQ*61.,tQ*83.))-.5,n2=h(floor(bp*.5)+vec2(tQ*97.,tQ*29.))-.5;"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('patch5 OK')