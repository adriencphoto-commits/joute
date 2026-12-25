"""Fabrique index.html et version.json à partir de source/ : python3 construire.py"""
import json, pathlib, time
ici = pathlib.Path(__file__).parent
page = ''.join(f.read_text(encoding='utf-8') for f in sorted((ici / 'source').iterdir()))
(ici / 'index.html').write_text(page, encoding='utf-8')
(ici / 'version.json').write_text(json.dumps({'v': int(time.strftime('%Y%m%d%H%M'))}))
print(len(page) // 1024, 'Ko')
