import subprocess
for br in ['ec3e2c9']:
    for f in ['docs/index.html','docs/intro.mp4','build/intro_v.js','build/film.js']:
        a=subprocess.run(['git','show',br+':'+f],capture_output=True)
        print(br,f,a.returncode,len(a.stdout))
h=subprocess.run(['git','show','ec3e2c9:docs/index.html'],capture_output=True).stdout
print('ec3e2c9 index: intro.mp4 ref', h.count(b'intro.mp4'), 'data:video', h.count(b'data:video/mp4'), 'len', len(h))