import io
p='build/intro4.js'
s=io.open(p,encoding='utf-8').read()
old="""    const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uFade:{value:1},resolution:{value:new T.Vector2(W0,H0)},vertexShader:"""
new="""    const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uFade:{value:1},resolution:{value:new T.Vector2(W0,H0)}},vertexShader:"""
assert old in s; s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('brace fixed')