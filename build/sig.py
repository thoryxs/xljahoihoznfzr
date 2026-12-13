import subprocess,re
src=r'C:\Users\multi\Downloads\7bea37df-0a68-4e0a-a768-d15b9dc37bd0.mp4'
# gemiddelde helderheid per frame om segmenten te vinden
r=subprocess.run(['ffprobe','-v','error','-f','lavfi','-i',f'movie={src},signalstats,metadata=print:file=-','-show_entries','frame=pts_time','-of','default=noprint_wrappers=1:nokey=1'],capture_output=True,text=True)
print(r.stderr[:500])