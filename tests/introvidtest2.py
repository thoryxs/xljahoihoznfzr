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
    await pg.evaluate("window.__it=14"); await pg.wait_for_timeout(4000)
    print('scrVid:',await pg.evaluate("window.__scrVid?{rs:window.__scrVid.readyState,t:window.__scrVid.currentTime,paused:window.__scrVid.paused,vw:window.__scrVid.videoWidth,vh:window.__scrVid.videoHeight}:'null'"))
    # vind de screen-mesh in de scene
    print('meshes met video-map:',await pg.evaluate("(()=>{let n=0;try{const S=window.__scrScene}catch(e){};return n})()"))
    await pg.screenshot(path='tests/out/introvid2.png',timeout=180000)
    await b.close()
asyncio.run(main())