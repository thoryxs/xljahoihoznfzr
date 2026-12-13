import subprocess,re,io,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'\\..')
src=r'C:\Users\multi\Downloads\7bea37df-0a68-4e0a-a768-d15b9dc37bd0.mp4'
# frames elke 0.5s, genummerd, klein
subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-vf','fps=2,scale=192:-2','build\\vidintro\\sf_%03d.png'],check=True)
import glob
fs=sorted(glob.glob('build/vidintro/sf_*.png'))
print(len(fs),'frames')
# montage per rij: neem elke 4e frame (2s)
sel=fs[::4]
print([f for f in sel])