"""Fabrique index.html et version.json à partir de source/ : python3 construire.py"""
import json, pathlib, time
ici = pathlib.Path(__file__).parent
import sys; sys.dont_write_bytecode = True; sys.path.insert(0, str(ici)); import langue  # version espagnole, voir langue.py
page = ''.join(f.read_text(encoding='utf-8') for f in sorted((ici / 'source').iterdir()))
page = page.replace('/*@INTERFACE@*/', (ici / 'interface' / 'interface.css').read_text(encoding='utf-8')).replace('/*@POLICES@*/', (ici / 'interface' / 'polices.css').read_text(encoding='utf-8'))
v = time.strftime('%Y%m%d%H%M', time.gmtime())
assert page.count("'@V@'") == 1
page = page.replace("'@V@'", "'" + v + "'")
page = langue.traduire(page, ici / 'langue.json')
(ici / 'index.html').write_text(page, encoding='utf-8')
(ici / 'version.json').write_text(json.dumps({'v': int(v)}))
print(len(page) // 1024, 'Ko')
