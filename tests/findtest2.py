import os,asyncio
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.endswith('logo_mask.png'): return await r.fulfill(body=open('tests/logo_mask.png','rb').read(),content_type='image/png')
      await r.continue_()
    await pg.route('**/*',route)
    await pg.add_init_script("localStorage.removeItem('a6-intro')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(3000)
    # wacht tot video rs>=2, dan pas screenshot
    for t in [14,20,26,34]:
      await pg.evaluate(f"window.__it={t}")
      await pg.wait_for_function("window.__scrVid&&window.__scrVid.readyState>=2",timeout=60000)
      await pg.wait_for_timeout(2000)
      await pg.screenshot(path=f'tests/out/finv_{t}.png',timeout=180000)
    print('scrVid:',await pg.evaluate("window.__scrVid?{rs:window.__scrVid.readyState,t:window.__scrVid.currentTime}:'null'"))
    await b.close()
asyncio.run(main())