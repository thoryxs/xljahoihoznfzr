import subprocess
files=['build/film.js','build/parts.js','build/parts2.js','build/intro4.js','build/cammode.js','build/intro_v.js','build/index_backup.html','docs/index.html']
for f in files:
    a=subprocess.run(['git','show','634ca65:'+f],capture_output=True).stdout
    try:
        b=open(f,'rb').read()
        print(f, len(a), len(b), 'SAME' if a==b else 'DIFF')
    except Exception as e:
        print(f,'missing')