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
    await pg.add_init_script("localStorage.setItem('a6-intro','1')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(3000)
    print('A6SCREEN type:',await pg.evaluate("typeof A6SCREEN"))
    print('__A6SCR:',await pg.evaluate("typeof window.__A6SCR!=='undefined'&&window.__A6SCR?window.__A6SCR.length:null"))
    print('A6P2:',await pg.evaluate("typeof A6P2"))
    # roep A6P2 rechtstreeks aan
    print(await pg.evaluate("(()=>{try{const R={capabilities:{getMaxAnisotropy:()=>4}};const P=A6P2(window.THREE||THREE,R);window.__p2=P;return 'A6P2 OK'}catch(e){return 'ERR:'+e.message}})()"))
    await pg.wait_for_timeout(1000)
    print('videos:',await pg.evaluate("document.querySelectorAll('video').length"))
    await b.close()
asyncio.run(main())