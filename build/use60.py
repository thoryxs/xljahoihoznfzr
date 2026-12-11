import io,base64,subprocess
# vervang screen.mp4 door 60fps-versie in de build-source (parts2 gebruikt A6SCREEN als data-uri via integrate.py)
scr=base64.b64encode(open('docs/screen60.mp4','rb').read()).decode()
# integrate.py van main leest docs/screen.mp4 -> dus einfach overschrijven
open('docs/screen.mp4','wb').write(open('docs/screen60.mp4','rb').read())
print('screen.mp4 <- 60fps,', len(scr)//1024,'KB b64')