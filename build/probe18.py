import subprocess,io,re
# vergelijk de intro_v.js en intro4.js van diverse branches om te zien welke Thor "wilde"
for br in ['ec3e2c9','831baa6','1a4201e','fb6c42f','634ca65','8b6e3cd']:
    for f in ['build/intro_v.js','build/intro4.js']:
        a=subprocess.run(['git','show',br+':'+f],capture_output=True)
        if a.returncode==0:
            s=a.stdout.decode('utf-8','ignore')
            print(br,f,'len',len(s),'introvid',s.count('introvid'),'introcap',s.count('introcap'))
        else:
            print(br,f,'ONTBREKT')