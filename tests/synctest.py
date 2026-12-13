import os,asyncio
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.endswith('logo_mask.png'): return await r.fulfill(body=open('tests/logo_mask.png','rb').read(),content_type='image/png')
      await r.continue_()
    await pg.route('**/*',route)
    await pg.add_init_script("localStorage.removeItem('a6-intro')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    # freeze intro-tijd door __it te setten: captions volgen die klok
    for t in [4,10,15.5,21,27,33]:
      await pg.evaluate(f"window.__it={t}")
      await pg.wait_for_timeout(1800)
      try:
        await pg.screenshot(path=f'tests/out/sync_{int(t)}.png',timeout=180000)
      except Exception as e: print('fail',t,e)
    print('errs:',errs[:3])
    await b.close()
asyncio.run(main())