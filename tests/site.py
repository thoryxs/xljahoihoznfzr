import os; os.makedirs('blender/out',exist_ok=True); os.makedirs('tests/out',exist_ok=True)
import asyncio
from playwright.async_api import async_playwright
T=open('tests/node_modules/three/build/three.min.js').read()
G=open('tests/node_modules/three/examples/js/loaders/GLTFLoader.js').read()
async def shot(b,vw,vh,name,clicks=()):
    pg=await b.new_page(viewport={'width':vw,'height':vh})
    async def route(r):
        u=r.request.url
        if 'three.min.js' in u: await r.fulfill(body=T,content_type='application/javascript')
        elif 'GLTFLoader.js' in u: await r.fulfill(body=G,content_type='application/javascript')
        elif u.startswith('file://'): await r.continue_()
        else: await r.abort()
    await pg.route('**/*',route)
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri()); await pg.add_style_tag(content='#snow{display:none!important}.rv{opacity:1!important;transform:none!important}')
    await pg.wait_for_timeout(7000)
    await pg.screenshot(path=f'tests/out/{name}_top.png',timeout=150000)
    for c in clicks:
        await pg.click(f'#views button[data-v="{c}"]'); await pg.wait_for_timeout(3500)
        await pg.screenshot(path=f'tests/out/{name}_{c}.png',timeout=150000)
    await pg.evaluate("scrollTo(0,innerHeight*0.9)"); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'tests/out/{name}_mid.png',timeout=150000)
    await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        await shot(b,1300,800,'d',('back',))
        await shot(b,390,844,'m')
        await b.close()
asyncio.run(main())
