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
      await r.continue_()
    await pg.route('**/*',route)
    await pg.add_init_script("localStorage.setItem('a6-intro','1')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(2000)
    print('test-result:',await pg.evaluate("(()=>{try{const v=document.createElement('video');v.src=A6SCREEN;document.body.appendChild(v);return 'made:'+v.src.slice(0,30)}catch(e){return 'ERR:'+e.message}})()"))
    await pg.wait_for_timeout(2000)
    print('videos:',await pg.evaluate("document.querySelectorAll('video').length"))
    print('state:',await pg.evaluate("(()=>{const v=document.querySelector('video');return v?{rs:v.readyState,t:v.currentTime,paused:v.paused,err:v.error?v.error.code:null}:null})()"))
    await b.close()
asyncio.run(main())