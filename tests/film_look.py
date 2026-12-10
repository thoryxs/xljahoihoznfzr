import asyncio,sys,os,pathlib,time
from playwright.async_api import async_playwright
# gebruik: film_look.py "js1;js2;..." prefix [WxH] [dpr]
JS=sys.argv[1].split(';;');PRE=sys.argv[2];W,H=(int(x) for x in (sys.argv[3] if len(sys.argv)>3 else '960x540').split('x'));DPR=float(sys.argv[4]) if len(sys.argv)>4 else 1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=DPR)
    pg.on('console',lambda m: print('CONSOLE',m.text) if m.type in('error',) else None); pg.on('pageerror',lambda e:print('PAGEERR',e))
    await pg.goto(pathlib.Path('tests/film.html').resolve().as_uri())
    await pg.wait_for_function('window.FILM_READY',timeout=120000)
    for i,j in enumerate(JS):
      t0=time.time();await pg.evaluate(j);await pg.screenshot(path=f'tests/out/film/{PRE}_{i}.png');print(i,round(time.time()-t0,2))
    await b.close()
asyncio.run(main())
