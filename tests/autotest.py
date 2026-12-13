import os,asyncio
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js'}
async def main():
  async with async_playwright() as p:
    # GEEN autoplay-policy flag: default browser-gedrag, zoals bij Thor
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
    await pg.wait_for_timeout(5000)
    st=await pg.evaluate("""(()=>{const v=document.getElementById('introvid');if(!v)return 'GEEN VIDEO-ELEMENT';
      const cs=getComputedStyle(v);const r=v.getBoundingClientRect();
      return {rs:v.readyState,t:v.currentTime,paused:v.paused,muted:v.muted,display:cs.display,z:cs.zIndex,visibility:cs.visibility,w:r.width,h:r.height,srcLen:(v.currentSrc||'').length,overlay:getComputedStyle(document.getElementById('intro')).background}})()""")
    print(st)
    await pg.screenshot(path='tests/out/autotest.png',timeout=180000)
    print('errs:',errs[:5])
    await b.close()
asyncio.run(main())