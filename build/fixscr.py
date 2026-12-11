import io
old='scr.position.z=.0645'
s=io.open('build/parts2.js',encoding='utf-8',errors='ignore').read()
print('parts2 voor:', old in s)
new='scr.position.z=.09'
if old in s:
    s=s.replace(old,new,1)
    old2='new T.MeshBasicMaterial({map:vt,toneMapped:false})'
    assert old2 in s, 'mat'
    s=s.replace(old2,'new T.MeshBasicMaterial({map:vt,toneMapped:false,side:T.DoubleSide})',1)
    io.open('build/parts2.js','w',encoding='utf-8',errors='ignore',newline='').write(s)
    print('gepatcht')