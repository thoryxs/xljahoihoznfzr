import os,asyncio; os.makedirs('tests/out',exist_ok=True)
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':800,'height':500})
    pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:200]))
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.startswith('file://'): return await r.continue_()
      await r.abort()
    await pg.route('**/*',route)
    await pg.add_init_script("localStorage.setItem('a6-intro','1')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(5000)
    await pg.click('.cmtip')
    await pg.wait_for_timeout(8000)
    try:
      await pg.click('#cm .chips button[data-k="battery"]',timeout=60000)
      await pg.wait_for_timeout(8000)
      await pg.screenshot(path='tests/out/cam_battery.png',timeout=180000)
      print('BATTERY OK')
    except Exception as e: print('BATFAIL',type(e).__name__)
    try:
      await pg.click('#cm .chips button[data-k="lens"]',timeout=60000)
      await pg.wait_for_timeout(8000)
      await pg.screenshot(path='tests/out/cam_lens.png',timeout=180000)
      print('LENS OK')
    except Exception as e: print('LENSFAIL',type(e).__name__)
    await b.close()
asyncio.run(main())
