import subprocess
for br in ['634ca65','main']:
    h=subprocess.run(['git','show',br+':docs/index.html'],capture_output=True).stdout.replace(b'\r\n',b'\n').decode('utf-8','ignore')
    print(br,len(h),'mkScr',h.count('mkScr'),'A6SCREEN',h.count('A6SCREEN'),'scrDraw',h.count('scrDraw'),'introvid',h.count('introvid'),'A6P2',h.count('A6P2'))
print(subprocess.run(['git','ls-tree','634ca65','docs','--name-only'],capture_output=True,text=True).stdout)