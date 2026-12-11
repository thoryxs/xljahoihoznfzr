import io
p='build/integrate.py'
s=io.open(p,encoding='utf-8').read()
old="""s=s.replace('<script>const ANC=','<script>const FR=%s;\\nconst A6LOGO="%s";\\nconst A6GLB="%s";\\nconst ANC='%(json.dumps(fr),logo,base64.b64encode(open('blender/action6.glb','rb').read()).decode()),1)"""
new="""scr=''
try: scr=base64.b64encode(open('docs/screen.mp4','rb').read()).decode()
except Exception: pass
s=s.replace('<script>const ANC=','<script>const FR=%s;\\nconst A6SCREEN="data:video/mp4;base64,%s";\\nconst A6LOGO="%s";\\nconst A6GLB="%s";\\nconst ANC='%(json.dumps(fr),scr,logo,base64.b64encode(open('blender/action6.glb','rb').read()).decode()),1)"""
assert old in s, 'old niet gevonden'
s=s.replace(old,new,1)
io.open(p,'w',encoding='utf-8',newline='').write(s)
print('integrate.py A6SCREEN OK')