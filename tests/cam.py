import asyncio,sys
from playwright.async_api import async_playwright
exec(open('tests/intro_rt.py').read().split('async def main')[0].split('TIMES=')[0])
W,H=(int(x) for x in (sys.argv[1] if len(sys.argv)>1 else '1280x720').split('x'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':W,'height':H})
    pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.on('console',lambda m: print('C',m.text) if m.type=='error' else None)
    async def route(r):
      u=r.request.url
      for k,v in F.items():
        if u.endswith(k): return await r.fulfill(body=open(v).read(),content_type='application/javascript')
      if u.startswith('file://'): return await r.continue_()
      await r.abort()
    await pg.route('**/*',route)
    await pg.add_init_script("localStorage.setItem('a6-intro','1')")
    await pg.goto(__import__('pathlib').Path('docs/index.html').resolve().as_uri()); await pg.add_style_tag(content='#snow{display:none!important}')
    await pg.wait_for_timeout(3000); await pg.screenshot(path=f'tests/out/cm_{W}_0.png')
    await pg.click('.cmtip'); await pg.wait_for_timeout(5000); await pg.screenshot(path=f'tests/out/cm_{W}_1.png')
    for k in ['lens','battery']:
      await pg.click(f'#cm .chips button[data-k="{k}"]'); await pg.wait_for_timeout(4000); await pg.screenshot(path=f'tests/out/cm_{W}_{k}.png')
    await pg.mouse.move(W/2,H/2); await pg.mouse.down(); await pg.mouse.move(W/2+250,H/2+60,steps=8); await pg.mouse.up(); await pg.wait_for_timeout(2500); await pg.screenshot(path=f'tests/out/cm_{W}_drag.png')
    await pg.click('#cm .chips .all'); await pg.wait_for_timeout(3000); await pg.screenshot(path=f'tests/out/cm_{W}_back.png')
    await b.close()
asyncio.run(main())
