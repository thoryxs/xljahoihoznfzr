import subprocess
for f in ['build/film.js','build/intro4.js','build/parts.js','build/parts2.js','docs/index.html','docs/screen.mp4']:
    a=subprocess.run(['git','show','634ca65:'+f],capture_output=True)
    b=subprocess.run(['git','show','main:'+f],capture_output=True)
    print(f,'| 634:',a.returncode,len(a.stdout),'| main:',b.returncode,len(b.stdout))