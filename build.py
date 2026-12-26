"""Package the entire app and its models into a single offline HTML file."""
from pathlib import Path
import base64,json,sys
root=Path(__file__).resolve().parent
web=root/'web'
def encode(p):return base64.b64encode(p.read_bytes()).decode()
source=(web/'index.html').read_text('utf8')
assets={p.name:encode(p) for p in (web/'assets').iterdir() if p.suffix not in ['.txt','.json']}
licenses='\n'.join(p.name+'\n'+p.read_text('utf8',errors='replace') for p in (web/'assets').glob('*.txt'))
source=source.replace('<link rel="stylesheet" href="style.css">','<style>'+(web/'style.css').read_text('utf8')+'</style>')
source=source.replace('<!--bundle-->','<script>window.PL_FILES='+json.dumps(assets)+';window.LICENSES='+json.dumps(licenses).replace('<',r'\u003c')+';</script>')
for n in ['ort.all.min.js','jsQR.js','full.umd.js','tesseract.min.js']:
    source=source.replace('src="assets/'+n+'"','src="data:text/javascript;base64,'+assets[n]+'"')
for name in ['engine','app']:
    source=source.replace('<script src="'+name+'.js"></script>','<script>'+(web/(name+'.js')).read_text('utf8')+'</script>')
if '--check' in sys.argv:
    cases={p.name:encode(p) for p in (root/'tests').glob('*.jpg')}
    source+='<script>const fixtures='+json.dumps(cases)+';\n'+(root/'test.js').read_text('utf8')+'</script>'
    dest=root.parent/'QA.html'
else:dest=root.parent/'PrivacyLens-Orbit.html'
dest.write_text(source,'utf8')
print(dest,dest.stat().st_size)
