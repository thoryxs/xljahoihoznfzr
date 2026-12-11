import os,asyncio
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    pg.on('console',lambda m:print('CON',m.type,m.text[:200]))
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.endswith('logo_mask.png'): return await r.fulfill(body=open('tests/logo_mask.png','rb').read(),content_type='image/png')
      await r.continue_()
    await pg.route('**/*',route)
    await pg.add_init_script("localStorage.setItem('a6-intro','1')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(3000)
    await pg.evaluate("A6THREE()"); await pg.wait_for_timeout(4000)
    print('A6SCREEN?',await pg.evaluate("typeof A6SCREEN!=='undefined'&&A6SCREEN?A6SCREEN.length:null"))
    print('A6P2?',await pg.evaluate("typeof A6P2"))
    print(await pg.evaluate("(()=>{try{const T=window.THREE,R={capabilities:{getMaxAnisotropy:()=>4}};const P=A6P2(T,R);const g=P.screen(5.7,3.3,'X');document.body.appendChild(g);return 'OK'})()"))
    await pg.wait_for_timeout(1500)
    print('videos:',await pg.evaluate("document.querySelectorAll('video').length"))
    print('scrVid:',await pg.evaluate("window.__scrVid?{rs:window.__scrVid.readyState,t:window.__scrVid.currentTime,paused:window.__scrVid.paused}:null"))
    await b.close()
asyncio.run(main())