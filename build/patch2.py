import io

# ---- intro4.js: zachtere grain, mindere bloom op randen, zachtere rim lights ----
p='build/intro4.js'
s=io.open(p,encoding='utf-8').read()

old="""        c=aces(c*.85);c=pow(c,vec3(1./2.2));c*=1.-smoothstep(.12,.8,k)*.7;c+=(h(v*1800.+fract(uT*7.))-.5)*.02;gl_FragColor=vec4(c*uFade,1.);}`});"""
new="""        c=aces(c*.85);c=pow(c,vec3(1./2.2));c*=1.-smoothstep(.12,.8,k)*.7;
        // filmische korrel: alleen in de donkere gebieden, fijner en zachter (geen random neon-pixels op randen)
        float lum=dot(c,vec3(.299,.587,.114));c+=(h(v*1800.+fract(uT*7.))-.5)*.012*smoothstep(.5,.05,lum);gl_FragColor=vec4(c*uFade,1.);}`});"""
assert old in s; s=s.replace(old,new,1)

old="""    const bloom=new T.UnrealBloomPass(new T.Vector2(W0,H0),.18,.4,1.1);"""
new="""    const bloom=new T.UnrealBloomPass(new T.Vector2(W0,H0),.12,.35,1.35);"""
assert old in s; s=s.replace(old,new,1)

old="""    const rim=new T.DirectionalLight(0xbfd6ff,6);rim.position.set(8,3,-7);S.add(rim);
    const rim2=new T.DirectionalLight(0xffe6d0,2.4);rim2.position.set(-9,1,-5);S.add(rim2);"""
new="""    const rim=new T.DirectionalLight(0xbfd6ff,3.2);rim.position.set(8,3,-7);S.add(rim);
    const rim2=new T.DirectionalLight(0xffe6d0,1.6);rim2.position.set(-9,1,-5);S.add(rim2);"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print("intro4.js OK")