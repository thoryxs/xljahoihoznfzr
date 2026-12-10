import asyncio,sys,os,pathlib,time,subprocess,shutil
from playwright.async_api import async_playwright
# gebruik: film_render.py WxH N fps out.mp4 [workers] [t0] [t1]
W,H=(int(x) for x in sys.argv[1].split('x'));N=int(sys.argv[2]);FPS=int(sys.argv[3]);OUT=sys.argv[4];WK=int(sys.argv[5]) if len(sys.argv)>5 else 2
T0=float(sys.argv[6]) if len(sys.argv)>6 else 0;T1=float(sys.argv[7]) if len(sys.argv)>7 else None
D='tests/out/film/frames';
async def worker(k,frames):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':W,'height':H})
    pg.on('pageerror',lambda e:print('PAGEERR',e))
    await pg.goto(pathlib.Path('tests/film.html').resolve().as_uri());await pg.wait_for_function('window.FILM_READY',timeout=120000);await pg.wait_for_timeout(500)
    for i in frames:
      await pg.evaluate(f'FILM.frame({i/FPS},{N},{FPS})');await pg.screenshot(path=f'{D}/f{i:05d}.png')
      if i%48==0:print(k,i,flush=True)
    await b.close()
async def main():
  end=T1 if T1 is not None else 40.0
  fr=list(range(int(T0*FPS),int(end*FPS)))
  await asyncio.gather(*[worker(k,fr[k::WK]) for k in range(WK)])
  return fr[0]
if not os.environ.get('KEEP'):shutil.rmtree(D,ignore_errors=True)
os.makedirs(D,exist_ok=True)
t=time.time();st=asyncio.run(main());print('render',round(time.time()-t))
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-start_number',str(0 if os.environ.get('KEEP') else st),'-i',f'{D}/f%05d.png','-c:v','libx264','-preset','slow','-pix_fmt','yuv420p','-crf',os.environ.get('CRF','18'),'-movflags','+faststart',OUT])
print('ok',OUT)
