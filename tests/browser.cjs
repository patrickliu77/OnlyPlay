const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');
const {sample}=require('./helpers.cjs');

(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:970,height:673}});
    page.setDefaultTimeout(4000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if (r.url().startsWith('http')) errors.push('external request');});
    await page.goto(pathToFileURL('dist/Preview.html').href);
    const $=q=>page.locator(q);
    const count=async n=>assert.equal(await $('.track').count(),n);
    await count(20);
    assert.equal(await $('#source').textContent(),'我喜欢的音乐（共 20 首）');
    assert.equal(await $('#hint').count(),0);
    assert.equal(await $('#summary .length').textContent(),'1 小时 17 分钟');
    const footerGap = () => $('#play').evaluate(b =>
      b.getBoundingClientRect().left - b.previousElementSibling.getBoundingClientRect().right);
    assert.equal(await footerGap(),10);
    assert(!((await $('section').innerText()).includes('·')));
    await $('#artist').fill('晴');
    await $('#artist').press('Enter');
    await count(5);
    const second=$('.track').nth(1), button=second.locator('.rank');
    const positions=()=>$('.title').allTextContents();
    const titles=await positions();
    const bg=row=>row.evaluate(r=>getComputedStyle(r).backgroundColor);
    const rest=await bg(second);
    const x=await second.locator('.title').boundingBox();
    assert(await button.locator('.position').isVisible());
    await second.locator('.title').hover();
    assert.notEqual(await bg(second),rest);
    assert(await button.locator('svg').isVisible());
    assert(!await button.locator('.position').isVisible());
    assert.deepEqual(await second.locator('.title').boundingBox(),x);
    await page.mouse.move(0,0);
    assert(await button.locator('.position').isVisible());
    await button.click();
    assert((await $('#summary').innerText()).includes(titles[1]));
    assert.deepEqual(await positions(),titles);
    assert.equal(await $('.track[aria-current=true] .title').textContent(),titles[1]);
    await $('.rank').nth(4).focus();
    await page.keyboard.press('Enter');
    assert.equal(await $('.track[aria-current=true] .title').textContent(),titles[4]);
    await $('#solo').click();
    await count(3);
    await $('#solo').click();
    await $('#more').click();
    await $('#tags select').nth(1).selectOption('0');
    await count(1);
    assert.equal(await $('.title').first().textContent(),'雨停之前');
    await $('#tags select').nth(1).selectOption('');
    await $('#query').fill('长夏');
    await count(1);
    await $('#query').fill('');
    await $('#order').selectOption('reverse');
    const first=await $('.title').first().textContent();
    await $('.track').nth(0).dragTo($('.track').nth(1));
    assert.equal(await $('.title').nth(1).textContent(),first);
    await $('.track').first().getByLabel('从本次预览移除').click();
    await count(4);
    await $('#restore').click();
    await count(5);
    await $('#shuffle').click();
    await $('#next').click();
    assert.match(await $('#summary').textContent(),/模拟加入了 5 首/);
    await $('#play').click();
    assert.match(await $('#summary').textContent(),/模拟替换了 5 首/);
    assert.equal(await footerGap(),10);
    await $('#reset').click();
    await count(20);
    await page.keyboard.press('Escape');
    await $('#launch').click();
    for (const [width,height] of [[800,520],[1024,640],[1460,920]]) {
      await page.setViewportSize({width,height});
      assert(await $('section').evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight));
      assert(await $('#tracks').evaluate(el=>el.clientHeight>90));
    }
    // Load the exact packaged JavaScript through the BetterNCM lifecycle.
    for (const mac of [false,true]) {
      await page.goto('about:blank');
      const plugin=execFileSync(process.platform==='win32'?'python':'python3',['-c',
        "import zipfile,sys,pathlib,json;v=json.loads(pathlib.Path('manifest.json').read_bytes())['version'];sys.stdout.buffer.write(zipfile.ZipFile('dist/OnlyPlay-'+v+sys.argv[1]).read('main.js'))",mac?'-macOS.plugin':'.plugin'
      ],{encoding:'utf8'});
      const {state}=sample();
      state['page:playlist'].trackEntities[101].name='<img src="https://invalid.invalid" onerror="alert(1)">';
      await page.evaluate(({plugin,state})=>{
        document.body.innerHTML='<div id="page_pc_songlist">普通歌单</div><div class="IconBar_test"><div class="MiniModeIconBar_test"></div><div class="WindowOpBarContainer_test"></div></div><div class="WindowOpBarContainer_other"></div>';
        const native=document.createElement('style');
        native.textContent='.WindowOpBarContainer_test{display:flex;gap:10px}.IconBar_test{display:flex;width:auto}';
        document.head.append(native);
        window.actions=[];
        const dispatch=action=>{
          window.actions.push(action);
          if(action.type!=='async:action/doAction') return;
          const {from}=action.payload.data;
          state.playingList.curPlayingList=from.listData.map(s=>({resourceId:s.id}));
          state.playing.curPlaying=state.playingList.curPlayingList[from.listDataIndex??0];
        };
        const req={c:{1:{exports:{a:{getStore:()=>state,getDispatch:()=>dispatch,getHistory(){}}}}},m:{1:function getDispatch(){}}};
        window.webpackJsonp=[];
        window.webpackJsonp.push=([,mods,[[key]]])=>mods[key]({}, {}, req);
        const mock={onLoad:fn=>mock.start=fn,onConfig:fn=>mock.config=fn};
        Function('plugin',plugin)(mock);
        mock.start();
      },{plugin,state});
      assert.equal(await $('#onlyplay-toolbar').count(),0);
      await page.addStyleTag({content: '[class^=IconBar_]{width:200px}[class^=MiniModeIconBar_]{width:160px;gap:5px!important}[class^=WindowOpBarContainer_]{gap:5px!important}.bncm-mgr{display:flex}'});
      assert.equal(await $('.WindowOpBarContainer_test').evaluate(el=>getComputedStyle(el).gap),mac?'5px':'10px');
      assert.equal(await $('.WindowOpBarContainer_other').evaluate(el=>getComputedStyle(el).gap),'5px');
      assert.equal(await $('.MiniModeIconBar_test').evaluate(el=>getComputedStyle(el).gap),mac?'5px':'normal');
      await $('#launch').click();
      await count(5);
      assert.equal(await $('img').count(),0);
      await page.keyboard.press(mac?'Meta+Alt+f':'Control+Alt+f');
      assert(!await $('#veil').isVisible());
      await page.keyboard.press(mac?'Meta+Alt+f':'Control+Alt+f');
      await count(5);
      assert.equal(await $('#onlyplay-toolbar').count(),mac?0:1);
      await $('#order').selectOption('reverse');
      const row=$('.track').nth(2);
      await row.locator('.title').hover();
      await row.locator('.rank').click();
      assert.equal(await row.getAttribute('aria-current'),'true');
      assert.match(await $('#summary').innerText(),/已从第 3 首开始播放/);
      const actions=await page.evaluate(()=>window.actions);
      assert.equal(actions.length,1);
      const {from}=actions[0].payload.data;
      assert.equal(from.assignedPlayId,'103');
      assert.deepEqual(from.listData.map(s=>s.id),['105','104','103','102','101']);
      await page.evaluate(()=>window.__onlyPlayPanel.destroy());
      assert.equal(await $('.WindowOpBarContainer_test').evaluate(el=>getComputedStyle(el).gap),'5px');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS offline demo, filters, ordering, drag, reset, simulated queue, layout, Windows and Mac packaged UI, row playback, shortcuts, text escaping');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
