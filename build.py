# Zet src/ om naar twee versies: een los bestand (werkt offline) en een versie voor het web.
import re,sys,pathlib
r=pathlib.Path(__file__).parent; s=r/'src'
html=(s/'index.html').read_text(); eng=re.sub(r"\nif \(typeof module.*\n?$","\n",(s/'engine.js').read_text()); app=(s/'app.js').read_text()
code='<script>\n{\n'+eng+'\n'+app+'\n}\n</script>'
three=(r/'vendor/three.min.js').read_text().replace('</script','<\\/script')
(r/'dist').mkdir(exist_ok=True)
def mk(t): return html.replace('<!--THREE-->',lambda m:t) if False else html.replace('<!--THREE-->',t).replace('<!--CODE-->',code)
(r/'dist/kneed.html').write_text(mk('<script>'+three+'</script>'))
(r/'dist/web.html').write_text(mk('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'))
