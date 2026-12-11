import os,asyncio
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    pg.on('console',lambda m:print('CON',m.type,m.text[:200]))
    pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:200]))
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
    await pg.evaluate("window.__it=14"); await pg.wait_for_timeout(3000)
    print('videos:',await pg.evaluate("document.querySelectorAll('video').length"))
    print('__scrVid?',await pg.evaluate("!!window.__scrVid"))
    print('__A6SCR?',await pg.evaluate("typeof window.__A6SCR"))
    # hoe laat de intro de schermen zien? check of A6P2.screen een video-textuur heeft
    print(await pg.evaluate("(()=>{try{const T=window.THREE;if(!T)return 'no THREE';const P=A6P2(T,{capabilities:{getMaxAnisotropy:()=>4}});const g=P.screen(5.7,3.3,'X');let found='none';g.traverse(o=>{if(o.isMesh&&o.material&&o.material.map&&o.material.map.isVideoTexture)found='video'});return 'traverse:'+found}catch(e){return 'ERR:'+e.message}})()"))
    await b.close()
asyncio.run(main())