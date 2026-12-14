"""Build with Python 3.9+ standard library. No client files enter the package."""
from pathlib import Path
import json
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist'
OUT.mkdir(exist_ok=True)

def src(name):
    return (ROOT/'src'/name).read_text(encoding='utf8')

def bundle(entry, platform=None):
    is_mac = '/Mac/i.test(navigator.platform)' if platform is None else json.dumps(platform == 'macOS')
    style = json.dumps(src('style.css'), ensure_ascii=False)
    panel = json.dumps(src('panel.html'), ensure_ascii=False)
    files = ['selection.js','panel.js']
    if entry == 'main.js':
        files.append('client.js')
    return "\n".join(["(() => {", "'use strict';", 'const isMac = '+is_mac+';', 'const STYLE = '+style+';', 'const PANEL = '+panel+';',
                      *(src(n) for n in files), src(entry), '})();', ''])

def pack(dest, files):
    with ZipFile(dest,'w') as archive:
        for name, content in files.items():
            info = ZipInfo(name, (2026,1,1,0,0,0))
            info.compress_type = ZIP_DEFLATED
            archive.writestr(info, content)
    with ZipFile(dest) as archive:
        assert archive.testzip() is None and archive.namelist() == list(files)

def build():
    manifest = (ROOT/'manifest.json').read_bytes()
    version = json.loads(manifest)['version']
    base = 'OnlyPlay-'+version
    html = """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>只听（离线演示）</title>
    <style>body{margin:0;background:#f3eee9;font:15px Microsoft YaHei,sans-serif;color:#333}
    #page_pc_songlist{display:grid;place-content:center;text-align:center;height:100vh}</style>
    <body><div id="page_pc_songlist"><strong>只听（离线演示）</strong>
    <p>示例歌单使用虚构数据。点击右下角「只听」重新打开。</p></div><script>"""
    demo = OUT/'Preview.html'
    demo.write_bytes((html + bundle('demo.js') + '</script></body></html>').encode('utf8'))
    for platform in ('Windows','macOS'):
        mac = platform == 'macOS'
        config = json.loads(manifest)
        if mac:
            # The Mac renderer and the Windows renderer use different version numbers.
            config['ncm-version-req'] = '>=3.1.14 <4'
        plugin = OUT/(base + ('-macOS' if mac else '') + '.plugin')
        pack(plugin, {
            'manifest.json': json.dumps(config, ensure_ascii=False, indent=2),
            'main.js': bundle('main.js', platform)})
        instructions = (ROOT/('使用说明-macOS.txt' if mac else '使用说明.txt')).read_text(encoding='utf8')
        assert version in instructions and plugin.name in instructions
        pack(OUT/(base+'-'+platform+'.zip'), {
            plugin.name: plugin.read_bytes(), demo.name: demo.read_bytes(),
            '使用说明.txt': instructions.encode('utf-8') if mac else instructions.replace('\n','\r\n').encode('utf-8-sig')})
        print(platform, plugin.name)

if __name__ == '__main__':
    build()
