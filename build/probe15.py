import subprocess
# welke build is docs/index.html op ec3e2c9? intro4 of film/intro_v-based?
h=subprocess.run(['git','show','ec3e2c9:docs/index.html'],capture_output=True).stdout
print('len',len(h),'introvid',h.count(b'introvid'),'A6SCREEN',h.count(b'A6SCREEN'),'intro_v marker "let seen"',h.count(b'a6-intro'))
# hoe integreert ec3e2c9's build? welke scripts leest ie?
s=subprocess.run(['git','show','ec3e2c9:build/integrate.py'],capture_output=True).stdout.decode('utf-8','ignore')
import re
print([l for l in s.splitlines() if 'intro_v' in l or 'parts' in l or 'VSRC' in l])