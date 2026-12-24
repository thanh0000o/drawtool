# Zet src/ om naar twee versies: een los bestand (werkt offline) en een versie voor het web.
import re,pathlib,base64
r=pathlib.Path(__file__).parent; s=r/'src'
html=(s/'index.html').read_text(encoding='utf-8'); eng=re.sub(r"\nif \(typeof module.*\n?$","\n",(s/'engine.js').read_text(encoding='utf-8')); werk=(s/'werker.js').read_text(encoding='utf-8'); app=(s/'app.js').read_text(encoding='utf-8').replace('// <voorbeelden>\n',(s/'voorbeelden.js').read_text(encoding='utf-8'))
# de motor zit in één functie: het scherm leest er de penselen uit, en dezelfde tekst draait als werker op de achtergrond
code='<script>\nfunction KneedMotor(zelf) {\n'+eng+werk+'\nreturn { BR, NEUTRAAL, BOOG, rgb, zip, toPDF, legOp, KANT, vecK, naarK };\n}\n</script>\n<script>\n{\n'+app+'\n}\n</script>'
plaat=lambda n:base64.b64encode((s/n).read_bytes()).decode() if (s/n).exists() else ''
css='<style>'+''.join('.%s{background-image:url(data:image/webp;base64,%s)}'%(k,plaat(n)) for k,n in (('pl','penselen.webp'),('vb','voorbeelden.webp')))+'</style>\n'
three=(r/'vendor/three.min.js').read_text(encoding='utf-8').replace('</script','<\\/script')
(r/'dist').mkdir(exist_ok=True)
def mk(t): return html.replace('<!--THREE-->',css+t).replace('<!--CODE-->',code)
(r/'dist/kneed.html').write_text(mk('<script>'+three+'</script>'),encoding='utf-8',newline='\n')
(r/'dist/web.html').write_text(mk('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'),encoding='utf-8',newline='\n')
