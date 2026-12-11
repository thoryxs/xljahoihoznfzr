import os,sys,asyncio; os.makedirs('tests/out',exist_ok=True)
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','CopyShader.js':NM+'examples/js/shaders/CopyShader.js','LuminosityHighPassShader.js':NM+'examples/js/shaders/LuminosityHighPassShader.js','EffectComposer.js':NM+'examples/js/postprocessing/EffectComposer.js','RenderPass.js':NM+'examples/js/postprocessing/RenderPass.js','ShaderPass.js':NM+'examples/js/postprocessing/ShaderPass.js','UnrealBloomPass.js':NM+'examples/js/postprocessing/UnrealBloomPass.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js','BokehShader.js':NM+'examples/js/shaders/BokehShader.js','BokehPass.js':NM+'examples/js/postprocessing/BokehPass.js'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    pg.on('pageerror',lambda e:print('PAGEERR',e))
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.startswith('file://'): return await r.continue_()
      await r.abort()
    await pg.route('**/*',route)
    await pg.add_init_script('window.__it=0')
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(6000)
    end=await pg.evaluate('window.__introEND')
    print('END',end)
    ts=[float(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else [end-8,end-6,end-4,end-2,end]
    for t in ts:
      await pg.evaluate(f'window.__it={t}'); await pg.wait_for_timeout(2500)
      await pg.screenshot(path=f'tests/out/fin_{t}.png')
    await b.close()
asyncio.run(main())