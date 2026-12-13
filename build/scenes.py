import subprocess,re
src=r'C:\Users\multi\Downloads\7bea37df-0a68-4e0a-a768-d15b9dc37bd0.mp4'
r=subprocess.run(['ffmpeg','-v','info','-i',src,'-vf','select=gt(scene\\,0.06),showinfo','-f','null','NUL'],capture_output=True,text=True)
ts=re.findall(r'pts_time:([0-9.]+)',r.stderr)
print('scene cuts:',ts)