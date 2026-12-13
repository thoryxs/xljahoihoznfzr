import os,asyncio
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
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
    await pg.wait_for_timeout(5000)
    st=await pg.evaluate("""(()=>{const v=document.getElementById('introvid');const c=document.getElementById('introcv');
      const vs=getComputedStyle(v),cs=getComputedStyle(c);
      return {vid:{rs:v.readyState,t:v.currentTime,paused:v.paused},canvas:{disp:cs.display,z:cs.zIndex,opacity:cs.opacity},
              overlayBg:getComputedStyle(document.getElementById('intro')).background.slice(0,40),
              canvasParent:c.parentElement.id}})()""")
    print(st)
    await pg.screenshot(path='tests/out/autotest2.png',timeout=180000)
    print('errs:',errs[:5])
    await b.close()
asyncio.run(main())