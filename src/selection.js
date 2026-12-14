function norm(value) {
  return String(value ?? '').normalize('NFKC').trim().toLowerCase();
}

const collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' });

function members(song) {
  return (song.artists || song.ar || []).filter(a => a && (a.id || a.name));
}

function artistKey(a) {
  return Number(a.id) > 0 ? 'id:' + a.id : 'name:' + norm(a.name);
}

function albumName(song) {
  return (song.album || song.al)?.name || '';
}

function artistList(songs) {
  const catalog = new Map();
  for (const song of songs) {
    const credited = new Set();
    for (const a of members(song)) {
      const key = artistKey(a);
      if (credited.has(key)) continue;
      credited.add(key);
      if (!catalog.has(key)) {
        const name = a.name || '未知歌手';
        const aliases = [name, a.alias, a.aliases, a.transNames, a.tns].flat().filter(Boolean);
        catalog.set(key, { key, name, search: norm(aliases.join(' ')), count: 0 });
      }
      catalog.get(key).count++;
    }
  }
  const result = Array.from(catalog.values());
  const names = new Set(), sameName = new Set();
  for (const {name} of result) {
    if (names.has(name)) sameName.add(name);
    names.add(name);
  }
  for (const a of result) {
    a.label = sameName.has(a.name) ? a.name + '（' + a.key.slice(a.key.indexOf(':') + 1) + '）' : a.name;
  }
  return result.sort((a,b) => b.count - a.count || collator.compare(a.name,b.name));
}

function makeTags(data, songs) {
  const ids = new Set(songs.map(s => String(s.id)));
  const groups = [];
  const mapping = data?.tagTrackMapping || data?.tagSongMapping;
  for (const group of data?.tagCategory || data?.tagList || []) {
    const tags = [];
    for (const tag of group.tagNames || group.tags || []) {
      const raw = mapping?.[tag];
      if (typeof tag !== 'string' || !Array.isArray(raw)) continue;
      const subset = new Set(raw.map(v => String(v?.id ?? v)).filter(id => ids.has(id)));
      if (subset.size) tags.push({name:tag, ids:subset});
    }
    if (tags.length) groups.push({name:group.categoryName || group.categoryKey || group.category || '分类', tags});
  }
  return groups;
}

function shuffled(rows, random = Math.random) {
  const copy = rows.slice();
  for (let i = copy.length - 1; i > 0; --i) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class Selection {
  constructor(songs) {
    this.songs = songs;
    this.catalog = artistList(songs);
    this.reset();
  }
  reset() {
    this.artists = new Set();
    this.solo = false;
    this.query = '';
    this.tags = new Map();
    this.excluded = new Set();
    this.sort('original');
  }
  sort(mode) {
    this.mode = mode;
    this.order = this.songs.slice();
    if (mode === 'reverse') this.order.reverse();
    if (mode === 'shuffle') this.order = shuffled(this.songs);
    if (mode === 'title' || mode === 'album' || mode === 'duration') {
      const field = mode === 'title' ? s => s.name : albumName;
      this.order.sort((a,b) => mode === 'duration'
        ? (a.duration || a.dt || 0) - (b.duration || b.dt || 0)
        : collator.compare(field(a),field(b)));
    }
  }
  rows() {
    const q = norm(this.query);
    return this.order.filter(song => {
      const id = String(song.id);
      if (this.excluded.has(id)) return false;
      const artists = members(song);
      if (this.solo && new Set(artists.map(artistKey)).size !== 1) return false;
      if (this.artists.size && !artists.some(a => this.artists.has(artistKey(a)))) return false;
      for (const selected of this.tags.values()) {
        if (!selected.ids.has(id)) return false;
      }
      return !q || norm([song.name, albumName(song), song.alias, song.transNames].join(' ')).includes(q);
    });
  }
  move(from, to) {
    if (!from || !to || from === to) return;
    const i = this.order.indexOf(from), j = this.order.indexOf(to);
    if (i < 0 || j < 0) return;
    this.order.splice(i, 1);
    this.order.splice(j, 0, from);
    this.mode = 'manual';
  }
}
