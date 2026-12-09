import os; os.makedirs('blender/out',exist_ok=True); os.makedirs('tests/out',exist_ok=True)
import asyncio
from playwright.async_api import async_playwright
T=open('tests/node_modules/three/build/three.min.js').read()
G=open('tests/node_modules/three/examples/js/loaders/GLTFLoader.js').read()
TS=[1.0,4.3,8.6,15.8,19.4]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':390,'height':844})
        await pg.add_init_script("window.__it=0")
        async def route(r):
            u=r.request.url
            if 'three@0.128.0/examples/js/' in u and 'GLTFLoader' not in u:
                fp='tests/node_modules/three/examples/js/'+u.split('examples/js/')[1]
                await r.fulfill(body=open(fp).read(),content_type='application/javascript'); return #EXDIR
            if 'three.min.js' in u: await r.fulfill(body=T,content_type='application/javascript')
            elif 'GLTFLoader.js' in u: await r.fulfill(body=G,content_type='application/javascript')
            elif u.startswith('file://'): await r.continue_()
            else: await r.abort()
        await pg.route('**/*',route)
        await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri()); await pg.wait_for_timeout(4000)
        for i,t in enumerate(TS):
            await pg.evaluate(f"window.__it={t}"); await pg.wait_for_timeout(1300)
            await pg.screenshot(path=f'tests/out/mj{i}.png',timeout=60000)
        await b.close()
asyncio.run(main())
