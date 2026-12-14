const artists = ['晴昼','林禾','夜行电台','一格','慢岛乐队','季澄','南风集','许北','月见草','林禾'];
const titles = ['雨停之前','候鸟来信','凌晨三点的公路','微小的蓝','长夏','潮汐表','隔岸灯火','时间切片','纸上的风','空白几何','寄给山海','回声走廊','橘子海岸','晴日旅行','十月倒影','Moonlight','沿着铁轨','一场小雪','The Last Station','远山'];
const albums = ['追光日记','回声走廊','未寄出的信','沿海公路','时差'];
const credits = [[0],[1],[2,0],[3],[0],[4],[1,2],[0],[2],[5],[4],[6,0],[7],[8],[4],[3],[5],[7,8],[2],[9]];
const songs = titles.map((name,i) => ({
  id:i+1, name, duration: (176 + (i*37)%123)*1000, album:{name:albums[i%5]},
  artists:credits[i].map(id => ({id:id+1,name:artists[id]}))
}));
const tagSongMapping = {国语:[],英语:[16,19],流行:[],独立:[],摇滚:[]};
songs.forEach((s,i) => {
  if (!tagSongMapping.英语.includes(s.id)) tagSongMapping.国语.push(s.id);
  tagSongMapping[['流行','独立','摇滚'][i%3]].push(s.id);
});
const tagData = {tagSongMapping,tagList:[{categoryName:'语种',tags:['国语','英语']},{categoryName:'曲风',tags:['流行','独立','摇滚']}]};
const demoPlaying = {playingMode:'playOrder'};
const demoClient = {
  demo:true, state:() => ({playing:demoPlaying}),
  load:async () => ({name:'我喜欢的音乐', total:songs.length,songs,tagData}),
  send:async (_,rows,replace,startIndex = null) => {
    if (replace) demoPlaying.curPlaying = {resourceId:rows[startIndex ?? 0].id};
    if (startIndex !== null) return '模拟播放《' + rows[startIndex].name + '》，共 ' + rows.length + ' 首';
    return '模拟' + (replace?'替换':'加入') + '了 ' + rows.length + ' 首';
  }
};
window.__onlyPlayPanel = mount(() => demoClient);
document.getElementById('onlyplay-root').shadowRoot.getElementById('heading').textContent = '只听（离线演示）';
window.__onlyPlayPanel.open();
