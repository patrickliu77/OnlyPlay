// Test the real BetterNCM for Mac loader against the distributed ZIP, in a new
// profile. No user plugin directory, running music client or account is needed.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync, readFileSync, writeFileSync, mkdirSync, copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

assert.equal(process.platform,'darwin','Run on macOS with the system Info-ZIP tools');
const {version}=JSON.parse(readFileSync('manifest.json','utf8'));
const temp=mkdtempSync(join(tmpdir(),'onlyplay-test-'));
const tgz=join(temp,'loader.tgz');
const res=await fetch('https://registry.npmjs.org/betterncm-mac/-/betterncm-mac-0.1.9.tgz');
assert.equal(res.status,200);
const data=Buffer.from(await res.arrayBuffer());
assert.equal(createHash('sha512').update(data).digest('base64'),
  'gBRJpxQ9f4POVW69vK9PgGHdVAO0VcxKM4vkALHkD1gyOpulzxV1iDzlGPtBMEqYCwi9BPGyUoBk01W3Yt76dg==');
writeFileSync(tgz,data);
execFileSync('/usr/bin/tar',['-xzf',tgz,'-C',temp]);
const base='OnlyPlay-'+version+'-macOS';
const zip='dist/'+base+'.zip';
execFileSync('/usr/bin/unzip',['-q',zip,'-d',temp]);
assert.deepEqual(readFileSync(join(temp,base+'.plugin')),readFileSync('dist/'+base+'.plugin'));
process.env.BETTERNCM_PROFILE=join(temp,'profile');
const src=join(temp,'package','src');
const config=await import(pathToFileURL(join(src,'config.mjs')));
assert.equal(config.getDataPath(),process.env.BETTERNCM_PROFILE);
const loader=await import(pathToFileURL(join(src,'plugins.mjs')));
const folder=join(config.getDataPath(),'plugins');
mkdirSync(folder,{recursive:true});
copyFileSync(join(temp,base+'.plugin'),join(folder,base+'.plugin'));
for(const ncmVersion of ['3.1.14','3.1.15']){
  const {loaded,skipped}=loader.extractPackedPlugins({ncmVersion});
  assert.deepEqual(skipped,[]);
  assert.deepEqual(loaded,['OnlyPlay']);
  const [item]=loader.getAllPlugins();
  assert.equal(item.manifest.version,version);
  assert.deepEqual(item.manifest.injects.Main,[{file:'main.js'}]);
  const script=readFileSync(join(item.path,'main.js'),'utf8');
  assert.match(script,/const isMac = true/);
  assert.match(script,/plugin\.onLoad\(start\)/);
  console.log('PASS BetterNCM for Mac',config.MAC_VERSION,'NCM',ncmVersion,base);
}
