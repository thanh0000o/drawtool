# Bakt de plaatjes van penselen en vormen in één bestand (src/penselen.webp). Draai dit na een nieuw penseel, en daarna build.py.
import asyncio,base64,io,pathlib
from playwright.async_api import async_playwright
from PIL import Image
r=pathlib.Path(__file__).parent.parent
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page(viewport={'width':1100,'height':700})
        pg.on('pageerror',lambda e:print('FOUT',e.stack[:900])); pg.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='error' else None)
        await pg.goto((r/'dist/kneed.html').as_uri()); await pg.wait_for_function('window.kneedKlaar==2',timeout=120000)
        await pg.evaluate("window.kneedStil=1;document.querySelector('#decors [data-d=wit]').click()"); n=await pg.evaluate('window.L=kneed.lijst();L.length'); W,H=204,136; vel=Image.new('RGBA',(W*8,H*-(-n//8)))
        for i in range(n):
            u=await pg.evaluate('i=>kneed.plaatje(L[i],288,216,kneed.kantel(kneed.namen()[i]))',i); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((W,H),Image.LANCZOS); vel.paste(im,(i%8*W,i//8*H))
        m=await pg.evaluate('window.X=kneed.voorb();X.length'); rij=Image.new('RGBA',(264*m,264))
        for i in range(m):
            u=await pg.evaluate('i=>kneed.plaatje(X[i],792,792)',i); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((264,264),Image.LANCZOS); rij.paste(im,(i*264,0))
        rij.save(r/'src/voorbeelden.webp',quality=86,method=6); rij.save('/tmp/rij.png')
        (r/'src/penselen.json').write_text(await pg.evaluate('JSON.stringify(kneed.namen())'),encoding='utf-8')
        vel.save(r/'src/penselen.webp',quality=86,method=6); vel.save('/tmp/vel.png'); print(n,(r/'src/penselen.webp').stat().st_size); await b.close()
asyncio.run(main())
