import os,sys,asyncio; os.makedirs('tests/out',exist_ok=True)
from playwright.async_api import async_playwright
NM='tests/node_modules/three/'
F={'three.min.js':NM+'build/three.min.js','GLTFLoader.js':NM+'examples/js/loaders/GLTFLoader.js','RoomEnvironment.js':NM+'examples/js/environments/RoomEnvironment.js','OrbitControls.js':NM+'examples/js/controls/OrbitControls.js','RoundedBoxGeometry.js':NM+'examples/js/geometries/RoundedBoxGeometry.js','CopyShader.js':NM+'examples/js/shaders/CopyShader.js','LuminosityHighPassShader.js':NM+'examples/js/shaders/LuminosityHighPassShader.js','EffectComposer.js':NM+'examples/js/postprocessing/EffectComposer.js','RenderPass.js':NM+'examples/js/postprocessing/RenderPass.js','ShaderPass.js':NM+'examples/js/postprocessing/ShaderPass.js','UnrealBloomPass.js':NM+'examples/js/postprocessing/UnrealBloomPass.js','RectAreaLightUniformsLib.js':NM+'examples/js/lights/RectAreaLightUniformsLib.js','BokehShader.js':NM+'examples/js/shaders/BokehShader.js','BokehPass.js':NM+'examples/js/postprocessing/BokehPass.js'}
TIMES=[float(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else [1.5,4,5,8,13,17.2,20,24,27,29.5,31.5,33.5]
W,H=(int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1280x720').split('x'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':'/opt/pw-browsers/chromium'} if os.environ.get('PWCH') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=float(os.environ.get('DPR','1')))
    pg.on('console',lambda m: print('CONSOLE',m.text) if m.type in('error','warning') else None); pg.on('pageerror',lambda e:print('PAGEERR',e))
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.startswith('file://'): return await r.continue_()
      await r.abort()
    await pg.route('**/*',route)
    await pg.add_init_script('window.__it=0;'+os.environ.get('INIT',''))
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri())
    await pg.wait_for_timeout(6000)
    for t in TIMES:
      await pg.evaluate(f'window.__it={t}'); await pg.wait_for_timeout(2500)
      await pg.screenshot(path=f'tests/out/rt_{W}_{t}.png')
    await b.close()
asyncio.run(main())
