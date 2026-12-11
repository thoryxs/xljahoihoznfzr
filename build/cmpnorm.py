import subprocess
files=['build/cammode.js','build/circuit.js','build/index_backup.html','build/integrate.py','build/intro.js','build/intro3.js','build/intro5.js','build/intro_rt.js','build/intro_v.js','build/parts.js','build/parts2.js','build/intro4.js','docs/index.html']
for f in files:
    a=subprocess.run(['git','show','main:'+f],capture_output=True).stdout.replace(b'\r\n',b'\n')
    b=open(f,'rb').read().replace(b'\r\n',b'\n')
    print(f, len(a), len(b), 'SAME(normalized)' if a==b else 'DIFF')