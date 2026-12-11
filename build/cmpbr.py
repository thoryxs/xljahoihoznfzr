import subprocess
for f in ['build/parts.js','build/parts2.js','build/intro4.js']:
    for br in ['main','831baa6','ec3e2c9','13d4495','d29a314','634ca65']:
        try:
            a=subprocess.run(['git','show',br+':'+f],capture_output=True).stdout.replace(b'\r\n',b'\n')
        except Exception: a=b''
        b=open(f,'rb').read().replace(b'\r\n',b'\n')
        print(f,br,len(a),'SAME' if a==b else 'diff')