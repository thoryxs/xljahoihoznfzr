import io
p='build/intro4.js'
s=io.open(p,encoding='utf-8').read()
old="""        // filmische korrel: alleen in de donkere gebieden, fijner en zachter (geen random neon-pixels op randen)
        // filmische korrel: Bayer-geordende dither (geen random flecks), licht per-kanaal, zwaarder in de schaduwen,
        // temporal: slow-moving (niet per-frame flikkerend) via afgeronde tijd
        vec2 bp=v*resolution;float bayer=mod(bp.x+bp.y,2.)*.5+mod(bp.x,2.)*.25;bayer=(bayer-.5)*2.;
        float tQ=floor(uT*12.)/12.;
        float n1=h(floor(bp*.5)+vec2(tQ*61.,tQ*83.))-.5,n2=h(floor(bp*.5)+vec2(tQ*97.,tQ*29.))-.5;
        float lum=dot(c,vec3(.299,.587,.114));float gm=.006+.010*smoothstep(.4,.02,lum);
        c+=vec3(n1*bayer,n2*bayer,(n1+n2)*.5*bayer)*gm;c=max(c,vec3(0.));gl_FragColor=vec4(c*uFade,1.);}`});"""
new="""        // filmische korrel: alleen in de donkere gebieden (geen neon-randomness op lichte randen), zachter dan tevoren
        float lum=dot(c,vec3(.299,.587,.114));c+=(h(v*1800.+fract(uT*7.))-.5)*.010*smoothstep(.4,.03,lum);gl_FragColor=vec4(c*uFade,1.);}`});"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('grain teruggeschroefd naar werkende variant')