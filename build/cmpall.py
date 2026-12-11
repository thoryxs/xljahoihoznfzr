import subprocess
files=subprocess.run(['git','ls-files','build'],capture_output=True,text=True).stdout.split()
print(files)
for f in files:
    if not (f.endswith('.js') or f.endswith('.py') or f.endswith('.html')): continue
    try:
        a=subprocess.run(['git','show','main:'+f],capture_output=True).stdout
    except Exception: a=None
    try: b=open(f,'rb').read()
    except Exception: b=None
    print(f, 'main:',len(a) if a is not None else 'X', 'disk:',len(b) if b is not None else 'X', 'SAME' if a==b else 'DIFF')