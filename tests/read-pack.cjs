const {execFileSync} = require('node:child_process');
const vm = require('node:vm');

// Register the client's module factories without executing its application entry.
module.exports = function readPack() {
  const data = execFileSync('python', ['-c', String.raw`
import os,zipfile,pathlib,sys,re
p=pathlib.Path(os.environ['LOCALAPPDATA'])/'NetEase/CloudMusic/web.pack'
if not p.exists(): p=pathlib.Path('../CloudMusic/package/orpheus.ntpk')
with zipfile.ZipFile(p) as z:
 for name in z.namelist():
  if re.fullmatch('pub/hybrid/(app|[0-9]+)[.]chunk[.].+[.]js', name):
   sys.stdout.buffer.write(z.read(name)+b';\n')
`], {maxBuffer: 64 * 1024 * 1024, encoding:'utf8'});
  const modules = {};
  const context = {webpackJsonp:{push: ([,factories]) => Object.assign(modules, factories)}};
  vm.runInNewContext(data, context, {timeout:5000});
  return modules;
};
