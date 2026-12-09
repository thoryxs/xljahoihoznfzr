import os; os.makedirs('blender/out',exist_ok=True); os.makedirs('tests/out',exist_ok=True)
import asyncio, sys
from playwright.async_api import async_playwright
T=open('tests/node_modules/three/build/three.min.js').read()
G=open('tests/node_modules/three/examples/js/loaders/GLTFLoader.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for (w,h) in [(2400,1210),(1920,1080),(1440,900)]:
            pg=await b.new_page(viewport={'width':w,'height':h})
            async def route(r):
                u=r.request.url
                if 'three.min.js' in u: await r.fulfill(body=T,content_type='application/javascript')
                elif 'GLTFLoader.js' in u: await r.fulfill(body=G,content_type='application/javascript')
                elif u.startswith('file://'): await r.continue_()
                else: await r.abort()
            await pg.route('**/*',route)
            await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri()); await pg.add_style_tag(content='#snow{display:none!important}')
            await pg.wait_for_timeout(9000)
            print(w, await pg.evaluate("[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>e.tagName+'.'+e.className+':'+Math.round(e.getBoundingClientRect().right))]"))
            await pg.screenshot(path=f'tests/out/w{w}.png',timeout=200000); await pg.close()
        await b.close()
asyncio.run(main())
