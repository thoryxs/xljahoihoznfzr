import subprocess
# wat deed main's integrate.py qua A6SCREEN/scr?
a=subprocess.run(['git','show','main:build/integrate.py'],capture_output=True).stdout.replace(b'\r\n',b'\n').decode('utf-8','ignore')
print('main integrate.py: A6SCREEN',a.count('A6SCREEN'),'scr.mp4',a.count('screen.mp4'),'intro_v',a.count('intro_v'))
b=open('build/integrate.py','rb').read().replace(b'\r\n',b'\n').decode('utf-8','ignore')
print('disk integrate.py: A6SCREEN',b.count('A6SCREEN'),'screen.mp4',b.count('screen.mp4'),'intro_v',b.count('intro_v'))
# welke branches hebben A6SCREEN in integrate.py
for br in subprocess.run(['git','rev-list','--all'],capture_output=True,text=True).stdout.split():
    try:
        c=subprocess.run(['git','show',br+':build/integrate.py'],capture_output=True).stdout
        if b'A6SCREEN' in c: print('branch/commit met A6SCREEN in integrate:',br)
    except Exception: pass