import asyncio,sys
from playwright.async_api import async_playwright
VS=sys.argv[1].split(',')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
    for v in VS:
      pg=await b.new_page(viewport={'width':1200,'height':800})
      pg.on('pageerror',lambda e:print('ERR',e))
      await pg.goto(__import__('pathlib').Path('tests/sketch/sketch.html').resolve().as_uri()+'?v='+v)
      await pg.wait_for_function('window.__done',timeout=180000); await pg.wait_for_timeout(500)
      await pg.screenshot(path=f'tests/out/sk_{v}.png'); await pg.close()
    await b.close()
asyncio.run(main())
