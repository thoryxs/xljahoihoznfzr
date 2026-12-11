import os,asyncio
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:200]))
    pg.on('console',lambda m:print('CON',m.type,m.text[:150]))
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      await r.continue_()
    await pg.route('**/*',route)
    await pg.add_init_script("localStorage.setItem('a6-intro','1')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(2000)
    print(await pg.evaluate("(()=>{try{const R={capabilities:{getMaxAnisotropy:()=>4}};const P=A6P(window.THREE||self.THREE||THREE,R);const g=P.screen(5.7,3.3,'TEST');document.body.appendChild(g);return 'OK videos:'+document.querySelectorAll('video').length}catch(e){return 'ERR:'+e.message}})()"))
    await pg.wait_for_timeout(1500)
    print('videos:',await pg.evaluate("document.querySelectorAll('video').length"))
    print('state:',await pg.evaluate("(()=>{const v=document.querySelector('video');return v?{rs:v.readyState,t:v.currentTime,paused:v.paused,err:v.error?v.error.code:null}:null})()"))
    await b.close()
asyncio.run(main())