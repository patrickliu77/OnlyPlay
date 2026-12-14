const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function withTimeout(promise, message, ms = 16000) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(message)), ms); })
  ]).finally(() => clearTimeout(timer));
}

// Both desktop 3.1 renderers use webpack 4. Only inspect modules already loaded
// by the client, matching the service's methods rather than a build-specific ID.
function runtime(win) {
  const chunks = win.webpackJsonp;
  if (!Array.isArray(chunks) || chunks.push === Array.prototype.push) return null;
  let loader;
  const key = 'onlyplay_bridge_' + Date.now();
  chunks.push([[], { [key](_m, _exports, req) { loader = req; } }, [[key]]]);
  return loader;
}

function findService(req, signature, matches) {
  if (!req?.c || !req.m) return;
  for (const key in req.c) {
    const factory = req.m[key];
    if (!factory || !Function.prototype.toString.call(factory).includes(signature)) continue;
    const exports = req.c[key].exports;
    if (!exports) continue;
    for (const name of Object.keys(exports)) {
      try {
        const value = exports[name];
        if (value && matches(value)) return value;
      } catch (_) { /* an export might still be initializing */ }
    }
  }
}

function connectClient(win) {
  const req = runtime(win);
  const dva = findService(req, 'getDispatch', v => typeof v.getStore === 'function' &&
    typeof v.getDispatch === 'function' && typeof v.getHistory === 'function');
  if (!dva) throw new Error('未找到网易云的歌单接口。请检查客户端版本及 BetterNCM 加载状态。');
  return new Client(dva, req);
}

function snapshot(state) {
  const page = state['page:playlist'];
  const id = page?.id;
  const playlist = page?.entities?.[id];
  if (!id || !Array.isArray(playlist?.trackIds)) return null;
  const host = state['async:hostResource'];
  const liked = String(host?.starPlaylistId) === String(id);
  const own = liked || !!host?.createPlaylist?.some(p => String(p.id) === String(id));
  const songs = [], seen = new Set();
  let missing = 0, pending = 0;
  for (const ref of playlist.trackIds) {
    const key = String(ref?.id ?? ref);
    if (seen.has(key)) continue;
    seen.add(key);
    const s = page.trackEntities?.[key];
    if (!s?.id || String(s.id) !== key) {
      missing++;
      if (ref?.v !== -1) pending++;
    } else {
      songs.push(s);
    }
  }
  const total = Math.max(seen.size, Number(playlist.trackCount) || 0);
  missing += total - seen.size;
  return {
    id, own, liked, playlist, songs, total, pending, missing,
    name: liked ? '我喜欢的音乐' : (playlist.name || '当前歌单'),
    tagData: page.filterEntities?.[id]?.filterTagsInfo || (liked ? page.tagData : null),
    uid: state.host?.uid,
    version: playlist.trackIds.map(r => String(r?.id ?? r)).join(',')
  };
}

function queueAction(source, songs, replace, startIndex = null) {
  const from = {
    scene: 'playlist', text: source.name, href: '/playlist/' + source.id,
    listData: songs.slice(), trialMode: source.liked ? 43 : undefined
  };
  if (!replace) from.selectedData = from.listData;
  if (startIndex !== null) {
    // Use the native playAll start position. Keep earlier rows for Previous.
    from.listDataIndex = startIndex;
    from.assignedPlayId = songs[startIndex].id;
  }
  return {
    type: 'async:action/doAction',
    payload: {
      actionId: replace ? 'playAll' : 'nextPlay', eventType: 'click',
      data: {resourceType: 'playlist', resource: source.playlist, from}
    }
  };
}

class Client {
  constructor(dva, req) {
    this.dva = dva;
    this.req = req;
  }
  state() { return this.dva.getStore(); }
  dispatch(action) { return this.dva.getDispatch()(action); }
  check(source) {
    const current = snapshot(this.state());
    if (!current || current.id !== source.id || current.uid !== source.uid || current.version !== source.version) {
      throw new Error('歌单内容或账号已切换，请重新打开「只听」。');
    }
    return current;
  }
  async load() {
    let source;
    for (let i = 0; i < 32; i++) {
      source = snapshot(this.state());
      if (source) break;
      await sleep(125);
    }
    if (!source) throw new Error('请打开一个歌曲歌单，等歌曲列表显示后再试。');
    if (source.pending) {
      const action = {
        type: 'page:playlist/requestPlaylistTracksDetailAll',
        payload: {id:source.id, isOwn:source.own, trialMode:source.liked ? 43 : undefined}
      };
      try { await withTimeout(this.dispatch(action), '加载超时'); } catch (_) { /* expose partial count */ }
      const updated = snapshot(this.state());
      if (!updated || updated.id !== source.id || updated.uid !== source.uid) throw new Error('歌单已切换，请重新读取。');
      source = updated;
    }
    return source;
  }
  async classify(source) {
    const cur = this.check(source);
    if (cur.tagData?.tagList?.length || cur.tagData?.tagCategory?.length) return cur.tagData;
    // Use the same client service as the native tag picker, only on request.
    const lookup = findService(this.req, 'getLikeTrackFilterTags-error',
      fn => typeof fn === 'function' && fn.toString().includes('getLikeTrackFilterTags-error'));
    if (!lookup) throw new Error('当前客户端未提供分类接口，仍可按歌手、歌曲或专辑筛选。');
    const ids = cur.songs.map(s => ({id: Number(s.id)})).filter(x => Number.isSafeInteger(x.id) && x.id > 0);
    if (!ids.length) throw new Error('没有可分类的歌曲。');
    const data = await withTimeout(lookup(ids), '分类超时，请稍后重试。');
    this.check(source);
    return data;
  }
  async send(source, songs, replace, startIndex = null) {
    if (startIndex !== null && (!replace || !Number.isInteger(startIndex) || !songs[startIndex])) {
      throw new Error('这首歌已经不在预览里了，请重新选择。');
    }
    const current = this.check(source);
    const state = this.state();
    const mode = state.playing?.playingMode;
    const room = state['async:listenTogether']?.status;
    if (room && room !== 'alone') throw new Error('请先结束「一起听」，再调整个人队列。');
    if (!['playOrder','playCycle','playOneCycle','playRandom'].includes(mode) || state.playing?.isChangePlayAllToAiMode) {
      throw new Error('请先在网易云退出心动模式或私人漫游，切到顺序播放。');
    }
    if (!state['async:action'] || !state.playingList) throw new Error('播放服务还没就绪，请稍后重试。');
    const now = state.playing.curPlaying;
    const byId = new Map(current.songs.map(song => [String(song.id),song]));
    const items = songs.map(song => byId.get(String(song.id)));
    if (!items.length || items.some(v => !v)) throw new Error('曲目已变化，请刷新歌单。');
    const list = replace ? items : items.filter(s => String(s.id) !== String(now?.resourceId));
    if (!list.length) throw new Error('这首歌正在播放，无需重复加入。');
    const before = state.playingList.curPlayingList || [];
    const requested = new Set(list.map(s => String(s.id)));
    const other = replace ? 0 : before.filter(s => !requested.has(String(s.resourceId))).length;
    if (list.length + other > 10000) throw new Error('会超出客户端的一万首队列上限，请缩小筛选范围。');
    if (mode !== 'playOrder' && (replace || mode !== 'playCycle')) {
      await withTimeout(this.dispatch({type:'playing/switchPlayingMode',payload:{playingMode:'playOrder',triggerScene:'playlist'}}), '切换播放模式超时。');
      if (this.state().playing.playingMode !== 'playOrder') throw new Error('请先手动切换为顺序播放。');
    }
    this.check(source);
    const latest = this.state();
    if (!replace && latest.playing.curPlaying?.resourceId !== now?.resourceId) {
      throw new Error('播放已切歌，请确认当前歌曲后再点「接下来播」。');
    }
    await withTimeout(this.dispatch(queueAction(current, list, replace, startIndex)), '客户端尚未响应，请先检查播放队列。');
    // doAction hands off to an asynchronous playback effect. Verify the list
    // before reporting success, without retrying a potentially destructive play.
    for (let i = 0; i < 45; i++) {
      const updated = this.state();
      const after = updated.playingList?.curPlayingList;
      const playing = updated.playing?.curPlaying;
      const atTarget = startIndex === null || String(playing?.resourceId) === String(list[startIndex].id);
      if (Array.isArray(after) && atTarget && (after !== before || (startIndex !== null && now !== playing))) {
        const ids = after.map(x => String(x.resourceId));
        const offset = replace || !now ? 0 : ids.indexOf(String(now.resourceId)) + 1;
        const actual = ids.slice(offset, offset + list.length);
        if (actual.every((id,i) => String(list[i].id) === id) && actual.length === list.length &&
            (!replace || ids.length === list.length)) {
          if (startIndex !== null) return '已从第 ' + (startIndex + 1) + ' 首开始播放，共 ' + list.length + ' 首';
          return (replace ? '已替换队列，共 ' : '已加入队列，共 ') + list.length + ' 首' +
            (list.length !== items.length ? '，已跳过当前歌曲' : '');
        }
      }
      await sleep(120);
    }
    throw new Error('未确认完整顺序，请查看网易云播放列表。部分歌曲可能无权限或已下架。');
  }
}
