// BetterNCM 1.3.4 adds two fixed widths and shrinks the native 10px gap.
// Limit the correction to its known stylesheet and the Windows main toolbar.
function restoreToolbar() {
  const style = document.createElement('style');
  style.id = 'onlyplay-toolbar';
  style.textContent = `
    body [class^="IconBar_"] { width:auto }
    [class^="IconBar_"] > [class^="MiniModeIconBar_"] { width:auto; gap:normal !important }
    [class^="IconBar_"] > [class^="WindowOpBarContainer_"] { gap:10px !important }
  `;
  const isManagerStyle = el => {
    if (el.tagName !== 'STYLE' || !el.textContent.includes('.bncm-mgr')) return false;
    const css = el.textContent.replace(/[\s'"]/g,'');
    return css.includes('[class^=IconBar_]{width:200px') &&
      css.includes('[class^=MiniModeIconBar_]{width:160px;gap:5px!important') &&
      css.includes('[class^=WindowOpBarContainer_]{gap:5px!important');
  };
  const observer = new MutationObserver(changes => {
    if (changes.some(c => Array.from(c.addedNodes).some(isManagerStyle))) apply();
  });
  function apply() {
    observer.disconnect();
    document.head.append(style);
  }
  if (Array.from(document.head.querySelectorAll('style')).some(isManagerStyle)) apply();
  else observer.observe(document.head,{childList:true});
  return () => { observer.disconnect(); style.remove(); };
}

function start() {
  if (!document.body) {
    document.addEventListener('DOMContentLoaded', start, {once:true});
    return;
  }
  if (window.__onlyPlayPanel) window.__onlyPlayPanel.destroy();
  let bridge;
  const panel = mount(() => bridge || (bridge = connectClient(window)));
  const undoToolbar = isMac ? () => {} : restoreToolbar();
  window.__onlyPlayPanel = {...panel,destroy() { undoToolbar(); panel.destroy(); }};
}
plugin.onLoad(start);
plugin.onConfig(() => {
  const card = element('div','');
  card.style.cssText = 'padding:18px;font-size:14px;line-height:1.9';
  card.textContent = '打开歌单，点击右下角的「只听」或按 ' + shortcut + '。把鼠标移到歌曲上，点左边的播放键就能从这首开始。按 Esc 收起。';
  return card;
});
