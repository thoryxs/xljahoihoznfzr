import os; os.makedirs('blender/out',exist_ok=True); os.makedirs('tests/out',exist_ok=True)
import asyncio,json,numpy as np
from playwright.async_api import async_playwright
T=open('tests/node_modules/three/build/three.min.js').read()
G=open('tests/node_modules/three/examples/js/loaders/GLTFLoader.js').read()
FPS=24;END=19.6
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1280,'height':720})
        await pg.add_init_script("window.__it=0")
        async def route(r):
            u=r.request.url
            if 'three@0.128.0/examples/js/' in u and 'GLTFLoader' not in u:
                fp='tests/node_modules/three/examples/js/'+u.split('examples/js/')[1]
                await r.fulfill(body=open(fp).read(),content_type='application/javascript'); return
            if 'three.min.js' in u: await r.fulfill(body=T,content_type='application/javascript')
            elif 'GLTFLoader.js' in u: await r.fulfill(body=G,content_type='application/javascript')
            elif u.startswith('file://'): await r.continue_()
            else: await r.abort()
        await pg.route('**/*',route)
        await pg.goto(__import__('pathlib').Path('build/test/index.html').resolve().as_uri()); await pg.wait_for_timeout(5000)
        out=[]
        for f in range(int(END*FPS)+1):
            await pg.evaluate(f"window.__it={f/FPS}")
            await pg.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            d=await pg.evaluate("window.__dump()")
            out.append(d)
            if f%48==0: print(f,flush=True)
        M=np.array([d['m'] for d in out],np.float32); C=np.array([d['c'] for d in out],np.float32)
        np.savez_compressed('blender/out/dump.npz',M=M,C=C,mv=np.array([d['mv'] for d in out]),md=np.array([d['md'] or [0]*16 for d in out],np.float32),mdv=np.array([d['md'] is not None for d in out]),cam=np.array([d['cam'] for d in out],np.float32),core=np.array([d['core'] for d in out],np.float32),sw=np.array([d['sw'] for d in out],np.float32))
        await b.close()
asyncio.run(main())
