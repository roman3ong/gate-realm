"""Bundle the local version as a single HTML file with no network dependencies."""
from pathlib import Path
import json, base64, re, mimetypes

root = Path(__file__).resolve().parent
def read(name):
    return (root / name).read_text(encoding='utf-8')

def as_url(path):
    mime = mimetypes.guess_type(path)[0]
    data = base64.b64encode(path.read_bytes()).decode()
    return f'data:{mime};base64,{data}'

files = {f.relative_to(root / 'assets').as_posix(): as_url(f)
         for f in (root/'assets').rglob('*') if f.is_file()}
html = read('index.html').replace('<link rel="stylesheet" href="style.css">', '<style>'+read('style.css')+'</style>')
html = re.sub(r'assets/([a-zA-Z0-9._/-]+)', lambda match: files[match[1]], html)
html = html.replace('<script src="sound.js"></script>', '<script>window.bundle='+json.dumps(files)+'</script><script>'+read('sound.js')+'</script>')
html = html.replace('<script src="game.js"></script>', '<script>'+read('game.js')+'</script>')
html += '<!--\n'+read('FONT-LICENSE.txt')+'\n'+read('MELO-LICENSE.txt')+'\n-->'
(root/'GateRealm.html').write_text(html,encoding='utf-8')
