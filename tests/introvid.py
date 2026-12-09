import asyncio,os,sys,subprocess,shutil
from playwright.async_api import async_playwright
exec(open('tests/intro_rt.py').read().split('TIMES=')[0])
FPS=int(os.environ.get('FPS','15'));W,H=960,540;OUT='tests/out/vid';shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':W,'height':H})
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.startswith('file://'): return await r.continue_()
      await r.abort()
    await pg.route('**/*',route); await pg.add_init_script('window.__it=0')
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri()); await pg.wait_for_timeout(5000)
    end=await pg.evaluate('window.__introEND'); n=int(end*FPS)
    for i in range(n):
      await pg.evaluate(f'window.__it={i/FPS};new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
      await pg.screenshot(path=f'{OUT}/f{i:04d}.jpg',quality=88)
    await b.close()
asyncio.run(main())
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',f'{OUT}/f%04d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','tests/out/intro_preview.mp4'])
print('ok')
