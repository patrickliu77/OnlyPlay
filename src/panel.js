const shortcut = isMac ? '⌘ + ⌥ + F' : 'Ctrl + Alt + F';
const paths = {
  close:'M6 6l12 12M18 6L6 18', undo:'M3 5v6h6M3 11a9 9 0 1 1 2.2 7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  up:'M6 15l6-6 6 6', down:'M6 9l6 6 6-6', tick:'M5 12l4 4L19 6',
  tune:'M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6M15 14v6',
  play:'M6 4l14 8-14 8Z', next:'M3 5h16M3 11h8M3 17h6M15 11l6 4-6 4Z',
  shuffle:'M3 6h2c6 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3M14 9c2-3 3-3 5-3h2m-3-3 3 3-3 3'
};
function icon(name) {
  const holder = document.createElement('i');
  holder.setAttribute('aria-hidden','true');
  holder.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + paths[name] + '"/></svg>';
  return holder;
}

function element(tag, cls, content) {
  const el = document.createElement(tag);
  el.className = cls;
  if (content != null) el.textContent = content;
  return el;
}
function btn(cls, title, action, glyph) {
  const el = element('button',cls);
  el.title = title;
  el.setAttribute('aria-label',title);
  if (glyph) el.append(icon(glyph));
  el.onclick = action;
  return el;
}
function duration(ms) {
  const sec = Math.floor(ms / 1000);
  return Math.floor(sec/60) + ':' + String(sec%60).padStart(2,'0');
}

function mount(connect) {
  const host = document.createElement('div');
  host.id = 'onlyplay-root';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = '<style>' + STYLE + '</style>' + PANEL;
  document.body.append(host);
  const $ = id => root.getElementById(id);
  $('launch').title = '筛选当前歌单（' + shortcut + '）';
  for (const el of root.querySelectorAll('[data-icon]')) el.replaceWith(icon(el.dataset.icon));
  let client, source, selection, groups, results = [], opening = 0, busy = false, dragging;
  const pageSize = 80;
  let artistLimit, songLimit;
  let playingId = '';
  const rendered = new Map();
  function syncPlaying() {
    if (!selection || $('veil').hidden) return;
    const id = String(client.state()?.playing?.curPlaying?.resourceId ?? '');
    if (playingId === id) return;
    rendered.get(playingId)?.removeAttribute('aria-current');
    playingId = id;
    rendered.get(id)?.setAttribute('aria-current','true');
  }
  function notice(text) {
    $('notice').hidden = !text;
    $('notice').textContent = text || '';
  }
  function setButtons() {
    const disabled = busy || !selection || !results.length;
    $('play').disabled = $('next').disabled = disabled;
    $('reset').disabled = busy || !selection;
    $('shuffle').disabled = !selection || results.length < 2;
  }
  function showPeople(reset = true) {
    const list = $('people'), q = norm($('artist').value);
    const filtered = selection.catalog.filter(a => !q || a.search.includes(q));
    if (reset) { artistLimit = pageSize; list.scrollTop = 0; }
    const scroll = list.scrollTop;
    list.replaceChildren();
    for (const artist of filtered.slice(0,artistLimit)) {
      const selected = selection.artists.has(artist.key);
      const entry = btn('person',artist.label, () => {
        if (selected) selection.artists.delete(artist.key);
        else selection.artists.add(artist.key);
        showPeople(false);
        showRows();
      });
      entry.setAttribute('aria-pressed',String(selected));
      const check = element('i','dot');
      if (selected) check.append(icon('tick'));
      entry.append(check,element('span','label grow',artist.label),element('span','number',artist.count));
      list.append(entry);
    }
    if (!filtered.length) list.append(element('div','empty','没有匹配的歌手'));
    list.scrollTop = scroll;
    $('picked').textContent = selection.artists.size ? '已选 ' + selection.artists.size + ' 位' : '含合唱';
    if (selection.solo && !selection.artists.size) $('picked').textContent = '';
    list.onscroll = () => {
      if (artistLimit < filtered.length && list.scrollTop + list.clientHeight >= list.scrollHeight - 90) {
        artistLimit += pageSize;
        showPeople(false);
      }
    };
  }
  function drawTracks(reset) {
    const list = $('tracks');
    const scroll = reset ? 0 : list.scrollTop;
    if (reset) songLimit = pageSize;
    rendered.clear();
    syncPlaying();
    list.replaceChildren();
    const move = (i,j) => {
      selection.move(results[i],results[j]);
      showRows(false);
    };
    function appendRows(start) {
      const frag = document.createDocumentFragment();
      for (let i = start; i < Math.min(results.length,songLimit); i++) {
        const song = results[i];
        const row = element('div','track');
        row.draggable = true;
        row.ondragstart = e => {
          if (busy || e.target.closest('button')) { e.preventDefault(); return; }
          dragging = i;
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain',String(i));
        };
        row.ondragover = e => {
          if (dragging == null) return;
          e.preventDefault();
          row.classList.add('drag');
        };
        row.ondragleave = () => row.classList.remove('drag');
        row.ondragend = () => { dragging = null; };
        row.ondrop = e => {
          e.preventDefault();
          row.classList.remove('drag');
          if (dragging != null) move(dragging,i);
          dragging = null;
        };
        const title = song.name || '未命名歌曲';
        const info = element('div','grow');
        const artists = members(song).map(a => a.name).join(' / ');
        const subtitle = [artists,albumName(song)].filter(Boolean).join('　');
        info.append(element('div','title',title),element('div','meta',subtitle));
        info.title = title + '\n' + subtitle;
        const actions = element('div','adjust');
        const up = btn('square','上移',()=>move(i,i-1),'up');
        const down = btn('square','下移',()=>move(i,i+1),'down');
        up.disabled = i === 0;
        down.disabled = i === results.length-1;
        actions.append(up,down,btn('square','从本次预览移除',()=>{
          selection.excluded.add(String(song.id));
          showRows(false);
        },'close'));
        const play = btn('rank','从《' + title + '》开始播放，替换当前队列',() => send(true,i));
        play.append(element('span','position',String(i+1).padStart(2,'0')),icon('play'));
        // A press on the play button must never begin dragging its parent row.
        play.onmousedown = () => { row.draggable = false; };
        play.onmouseup = play.onmouseleave = () => { row.draggable = true; };
        const key = String(song.id);
        rendered.set(key,row);
        if (playingId === key) row.setAttribute('aria-current','true');
        row.append(play,info,
          element('span','time',duration(song.duration || song.dt || 0)),actions);
        frag.append(row);
      }
      list.append(frag);
    }
    appendRows(0);
    if (!results.length) {
      const empty = element('div','empty','没有符合条件的歌曲');
      const clear = btn('','重置筛选',resetSelection);
      clear.textContent = '重置筛选';
      empty.append(clear);
      list.append(empty);
    }
    list.scrollTop = scroll;
    list.onscroll = () => {
      if (songLimit < results.length && list.scrollTop + list.clientHeight >= list.scrollHeight - 120) {
        songLimit += pageSize;
        appendRows(songLimit-pageSize);
      }
    };
  }
  function showRows(reset = true) {
    results = selection.rows();
    $('summary').removeAttribute('title');
    $('count').textContent = results.length + ' 首';
    const minutes = Math.round(results.reduce((m,s) => m+(s.duration || s.dt || 0),0)/60000);
    $('summary').classList.remove('good');
    const time = (minutes >= 60 ? Math.floor(minutes/60)+' 小时 ' : '') + minutes%60 + ' 分钟';
    $('summary').replaceChildren(results.length + ' 首', element('span','length',time));
    $('restore').hidden = !selection.excluded.size;
    $('restore').textContent = '恢复移除的 ' + selection.excluded.size + ' 首';
    $('order').value = selection.mode;
    const active = $('active');
    active.replaceChildren();
    const chip = (label, remove) => {
      const b = btn('chip','取消 ' + label,remove);
      b.append(element('span','label',label),icon('close'));
      active.append(b);
    };
    for (const a of selection.catalog) if (selection.artists.has(a.key)) chip(a.label,()=>{
      selection.artists.delete(a.key);
      showPeople(false);
      showRows();
    });
    for (const [i,tag] of selection.tags) chip(tag.name,()=>{
      selection.tags.delete(i);
      showTags();
      showRows();
    });
    active.hidden = !active.childElementCount;
    drawTracks(reset);
    setButtons();
  }
  function showTags() {
    const container = $('tags');
    container.replaceChildren();
    if (groups.length) {
      groups.forEach((group,i) => {
        const choice = element('select','');
        choice.setAttribute('aria-label',group.name);
        choice.add(new Option('全部' + group.name,''));
        group.tags.forEach((tag,j) => choice.add(new Option(tag.name + ' (' + tag.ids.size + ')',String(j))));
        choice.value = selection.tags.has(i) ? String(group.tags.indexOf(selection.tags.get(i))) : '';
        choice.onchange = () => {
          if (!choice.value) selection.tags.delete(i);
          else selection.tags.set(i,group.tags[Number(choice.value)]);
          showRows();
        };
        container.append(choice);
      });
      return;
    }
    const load = btn('','获取分类',async () => {
      const ticket = opening;
      container.textContent = '正在获取网易云分类…';
      try {
        const data = await client.classify(source);
        if (ticket !== opening) return;
        groups = makeTags(data, source.songs);
        if (!groups.length) throw new Error('网易云没有返回可用分类，可继续用歌手筛选。');
        showTags();
      } catch (err) {
        if (ticket === opening) {
          container.textContent = err.message;
          container.append(load);
        }
      }
    });
    load.textContent = '获取分类';
    container.append('使用网易云分类服务，仅向网易云提交本歌单的歌曲 ID。',load);
  }
  function resetSelection() {
    selection.reset();
    $('artist').value = $('query').value = '';
    $('solo').checked = false;
    $('tags').hidden = true;
    $('more').classList.remove('on');
    $('more').setAttribute('aria-expanded','false');
    showTags();
    showPeople();
    showRows();
  }
  async function open() {
    if (busy) return;
    const ticket = ++opening;
    $('veil').hidden = false;
    $('launch').hidden = true;
    $('main').hidden = $('retry').hidden = true;
    $('wait').hidden = false;
    $('waiting').textContent = '正在读取完整歌单…';
    $('source').textContent = '当前歌单';
    $('summary').textContent = '';
    notice('');
    selection = null;
    setButtons();
    try {
      client = connect();
      const next = await client.load();
      if (ticket !== opening) return;
      source = next;
      $('source').textContent = source.name + '（共 ' + source.total + ' 首）';
      if (!source.songs.length) throw new Error(source.total ? '曲目尚未加载，请在网易云刷新歌单后再试。' : '这个歌单暂时没有歌曲。');
      if (source.missing) notice('有 ' + source.missing + ' 首未加载或已失效。预览仅包含已读到的 ' + source.songs.length + ' 首。');
      selection = new Selection(source.songs);
      groups = makeTags(source.tagData,source.songs);
      $('wait').hidden = true;
      $('main').hidden = false;
      resetSelection();
      $('artist').focus();
    } catch (err) {
      if (ticket !== opening) return;
      $('waiting').textContent = err.message;
      $('retry').hidden = false;
    }
  }
  function close() {
    ++opening;
    $('veil').hidden = true;
    selection = source = groups = null;
    rendered.clear();
    results = [];
    for (const id of ['people','tracks','tags','active']) $(id).replaceChildren();
    $('people').onscroll = $('tracks').onscroll = null;
    updateLauncher();
  }
  async function send(replace, startIndex = null) {
    if (busy || !selection || !results.length) return;
    const ticket = opening;
    busy = true;
    setButtons();
    $('summary').classList.remove('good');
    $('summary').removeAttribute('title');
    if (!source.missing) notice('');
    root.activeElement?.blur();
    $('main').inert = true;
    $('main').style.pointerEvents = 'none';
    $('summary').textContent = '等待网易云确认…';
    try {
      const msg = await client.send(source,results.slice(),replace,startIndex);
      if (ticket === opening) {
        syncPlaying();
        $('summary').classList.add('good');
        $('summary').textContent = msg;
        $('summary').title = msg;
      }
    } catch (err) {
      if (ticket === opening) {
        $('summary').textContent = '请检查播放队列';
        $('summary').classList.remove('good');
        notice(err.message);
      }
    } finally {
      busy = false;
      $('main').inert = false;
      $('main').style.pointerEvents = '';
      setButtons();
    }
  }

  $('launch').onclick = $('retry').onclick = open;
  $('close').onclick = close;
  $('veil').onclick = e => { if (e.target === $('veil')) close(); };
  $('reset').onclick = resetSelection;
  $('artist').oninput = () => showPeople();
  $('artist').onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) $('people').querySelector('.person')?.click();
  };
  $('all').onclick = () => {
    $('artist').value = '';
    selection.artists.clear();
    showPeople();
    showRows();
  };
  $('solo').onchange = () => { selection.solo = $('solo').checked; showPeople(false); showRows(); };
  $('query').oninput = () => { selection.query = $('query').value; showRows(); };
  $('order').onchange = () => { selection.sort($('order').value); showRows(); };
  $('shuffle').onclick = () => {
    const previous = results;
    selection.sort('shuffle');
    const next = selection.rows();
    if (next.length > 1 && next.every((s,i) => s === previous[i])) {
      selection.move(next[0],next[1]);
      selection.mode = 'shuffle';
    }
    showRows();
  };
  $('restore').onclick = () => { selection.excluded.clear(); showRows(); };
  $('more').onclick = () => {
    const expanded = $('tags').hidden;
    $('tags').hidden = !expanded;
    $('more').classList.toggle('on',expanded);
    $('more').setAttribute('aria-expanded',String(expanded));
  };
  $('play').onclick = () => send(true);
  $('next').onclick = () => send(false);
  function keyboard(e) {
    if ((isMac ? e.metaKey : e.ctrlKey) && e.altKey && e.code === 'KeyF' && !e.repeat) {
      e.preventDefault();
      e.stopPropagation();
      if ($('veil').hidden) open(); else close();
    } else if (!$('veil').hidden && e.key === 'Escape' && !e.isComposing) {
      e.stopPropagation();
      close();
    } else if (!$('veil').hidden && e.key === 'Tab') {
      const controls = Array.from(root.querySelectorAll('button:enabled,select:enabled,input:enabled'))
        .filter(el => el.getClientRects().length && (!busy || el === $('close')));
      const edge = controls[e.shiftKey ? 0 : controls.length - 1];
      if (!root.activeElement || root.activeElement === edge) {
        e.preventDefault();
        controls[e.shiftKey ? controls.length - 1 : 0]?.focus();
      }
    }
  }
  function updateLauncher() {
    syncPlaying();
    const page = document.querySelector('#page_mine_like_music,#page_pc_songlist');
    $('launch').hidden = !$('veil').hidden || !page || !page.getClientRects().length;
  }
  window.addEventListener('keydown',keyboard,true);
  for (const name of ['keydown','keypress','keyup','click','dblclick','contextmenu','wheel','dragstart','drop']) {
    root.addEventListener(name,e => e.stopPropagation());
  }
  const tick = setInterval(updateLauncher,700);
  updateLauncher();
  return {open,close,destroy() {
    clearInterval(tick);
    window.removeEventListener('keydown',keyboard,true);
    close();
    host.remove();
  }};
}
