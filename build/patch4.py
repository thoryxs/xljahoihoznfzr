import io
p='build/intro4.js'
s=io.open(p,encoding='utf-8').read()
old="""        float lum=dot(c,vec3(.299,.587,.114));c+=(h(v*1800.+fract(uT*7.))-.5)*.012*smoothstep(.5,.05,lum);gl_FragColor=vec4(c*uFade,1.);}`});"""
new="""        // filmische korrel: Bayer-geordende dither (geen random flecks), licht per-kanaal, zwaarder in de schaduwen,
        // temporal: slow-moving (niet per-frame flikkerend) via afgeronde tijd
        vec2 bp=v*resolution;float bayer=mod(bp.x+bp.y,2.)*.5+mod(bp.x,2.)*.25;bayer=(bayer-.5)*2.;
        float tQ=floor(uT*12.)/12.; // 12 fps korrel = echte film, geen高频 flicker
        float n1=h(floor(bp*.5)+vec2(tQ*61.,tQ*83.))- .5,n2=h(floor(bp*.5)+vec2(tQ*97.,tQ*29.))-.5;
        float lum=dot(c,vec3(.299,.587,.114));float gm=.006+.010*smoothstep(.4,.02,lum);
        c+=vec3(n1*bayer,n2*bayer,(n1+n2)*.5*bayer)*gm;c=max(c,vec3(0.));gl_FragColor=vec4(c*uFade,1.);}`});"""
assert old in s; s=s.replace(old,new,1)
# resolution-uniform toevoegen
old2="""const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uFade:{value:1}},"""
new2="""const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uFade:{value:1},resolution:{value:new T.Vector2(W0,H0)},"""
assert old2 in s; s=s.replace(old2,new2,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('patch4 OK')