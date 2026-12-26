# Zet src/ om naar twee versies: een los bestand (werkt offline) en een versie voor het web.
import re,pathlib,base64,sys
r=pathlib.Path(__file__).parent; s=r/'src'
html=(s/'index.html').read_text(encoding='utf-8'); eng=re.sub(r"\nif \(typeof module.*\n?$","\n",(s/'engine.js').read_text(encoding='utf-8'))+re.sub(r"\nif \(typeof module.*\n?$","\n",(s/'letters.js').read_text(encoding='utf-8'))+(s/'vervorm.js').read_text(encoding='utf-8')+(s/'huid.js').read_text(encoding='utf-8'); werk=(s/'werker.js').read_text(encoding='utf-8'); app=(s/'app.js').read_text(encoding='utf-8').replace('// <voorbeelden>\n',(s/'voorbeelden.js').read_text(encoding='utf-8')).replace('// <tekst>\n',(s/'alfabet.js').read_text(encoding='utf-8')+(s/'tekst.js').read_text(encoding='utf-8')).replace('// <logo>\n',(s/'logo.js').read_text(encoding='utf-8')).replace('// <kneden>\n',(s/'kneden.js').read_text(encoding='utf-8')).replace('// <in3d>\n',(s/'in3d.js').read_text(encoding='utf-8')).replace('// <inkleur>\n',(s/'inkleur.js').read_text(encoding='utf-8')).replace('// <vacht>\n',(s/'vacht.js').read_text(encoding='utf-8')).replace('// <gloed>\n',(s/'gloed.js').read_text(encoding='utf-8')).replace('// <rekken>\n',(s/'rekken.js').read_text(encoding='utf-8')).replace('// <landschap>\n',(s/'landschap.js').read_text(encoding='utf-8')).replace('// <strak>\n',(s/'strak.js').read_text(encoding='utf-8')).replace('// <engels>\n',(s/'engels.js').read_text(encoding='utf-8'))
plaat=lambda n:base64.b64encode((s/n).read_bytes()).decode() if (s/n).exists() else ''
# de motor zit in één functie: het scherm leest er de penselen uit, en dezelfde tekst draait als werker op de achtergrond
foto='<script>const HDRI_DATA={'+','.join('%s:"data:image/webp;base64,%s"'%(f.stem,plaat('hdri/'+f.name)) for f in sorted((s/'hdri').glob('*.webp')))+'}</script>\n'
code=foto+'<script>const PLAATJES='+(s/'penselen.json').read_text(encoding='utf-8')+'</script>\n<script>\nfunction KneedMotor(zelf) {\n'+eng+werk+'\nreturn { leesHdr, WARP, warp, hoeken, oksels, leesScore, vloeien, contouren, vervaag, rondGlad, geraamte, letterStreken, hoeVul, BR, NEUTRAAL, BOOG, rgb, zip, toPDF, legOp, KANT, vecK, naarK };\n}\n</script>\n<script>\n{\n'+app+'\n}\n</script>'
css='<style>'+''.join('.%s{background-image:url(data:image/webp;base64,%s)}'%(k,plaat(n)) for k,n in (('pl','penselen.webp'),('vb','voorbeelden.webp'),('hd','hdri.webp'),('ls','landen.webp')))+'</style>\n'
three=(r/'vendor/three.min.js').read_text(encoding='utf-8').replace('</script','<\\/script')
uit=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else r/'dist' # python build.py <map> bouwt een proefversie ergens anders
uit.mkdir(exist_ok=True)
def mk(t): return html.replace('<!--THREE-->',css+t).replace('<!--CODE-->',code)
(uit/'kneed.html').write_text(mk('<script>'+three+'</script>'),encoding='utf-8',newline='\n')
(uit/'web.html').write_text(mk('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'),encoding='utf-8',newline='\n')
