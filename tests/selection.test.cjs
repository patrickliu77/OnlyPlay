const {test} = require('node:test');
const assert = require('node:assert/strict');
const {sample,snapshot,Selection,Client,makeTags,shuffled} = require('./helpers.cjs');

test('artist IDs distinguish identical names, include duets and union without duplicates',()=>{
  const {songs}=sample();
  const s=new Selection(songs);
  assert.equal(s.catalog.find(x=>x.key==='id:1').count,2);
  assert.ok(s.catalog.find(x=>x.key==='id:1').search.includes('forest'));
  s.artists.add('id:1');
  assert.deepEqual(s.rows(),songs.slice(0,2));
  s.solo=true;
  assert.deepEqual(s.rows(),[songs[0]]);
  s.solo=false;
  s.artists.add('id:2');
  assert.deepEqual(s.rows(),[songs[0],songs[1],songs[3]]);
  s.reset();s.artists.add('name:dawn');
  assert.deepEqual(s.rows(),[songs[4]]);
});
test('3.1.32 and 3.1.45 tag responses, numeric ID normalization, intersections',()=>{
  const {songs}=sample(), s=new Selection(songs);
  const a = makeTags({tagList:[{tags:['流行']}], tagSongMapping:{流行:[101,102,999]}},songs);
  const b = makeTags({tagCategory:[{tagNames:['国语']}], tagTrackMapping:{国语:['102',103]}},songs);
  assert.equal(a[0].tags[0].ids.size,2);
  s.tags.set(0,a[0].tags[0]);s.tags.set(1,b[0].tags[0]);
  assert.deepEqual(s.rows(),[songs[1]]);
  s.query='ＡＬＢＵＭ 4'; assert.equal(s.rows().length,1);
  s.query='n/a'; assert.equal(s.rows().length,0);
});
test('shuffle, sort, drag and exclude preserve source order and reset cleanly',()=>{
  const {songs}=sample(), s=new Selection(songs);
  const ids=()=>s.rows().map(x=>x.id);
  const orig=ids();
  assert.deepEqual(shuffled(songs,()=>0),[...songs.slice(1),songs[0]]);
  s.sort('shuffle'); assert.deepEqual(ids().sort(),orig);
  s.sort('album');assert.deepEqual(ids(),orig.slice().reverse());
  s.sort('title');assert.equal(ids()[0],'103');
  s.sort('duration');assert.equal(ids()[0],'105');
  s.sort('reverse');s.artists.add('id:2');s.move(songs[3],songs[1]);
  assert.deepEqual(ids(),['102','104']);
  s.excluded.add('102');assert.deepEqual(ids(),['104']);
  s.reset();assert.deepEqual(ids(),orig);
  assert.deepEqual(songs.map(x=>x.id),orig);
});
test('loads offscreen tracks, keeps playlist order, skips missing and repeated ids',async()=>{
  const {state,playlist,songs}=sample();
  delete state['page:playlist'].trackEntities[102];
  playlist.trackIds.push({id:'404',v:-1},{id:'101'});
  const client = new Client({getStore:()=>state,getDispatch:()=>async action=>{
    assert.equal(action.type,'page:playlist/requestPlaylistTracksDetailAll');
    assert.equal(action.payload.isOwn,true);
    state['page:playlist'].trackEntities[102]=songs[1];
  }});
  const source = await client.load();
  assert.equal(source.missing,1);
  assert.equal(source.pending,0);
  assert.deepEqual(source.songs,songs);
});
test('never submit stale playlist, changed account, room, unsupported mode or empty selection',async()=>{
  for(const kind of ['account','playlist','room','mode','empty']){
    const {state,playlist,songs}=sample();
    const source=snapshot(state);
    let dispatched=0;
    const client=new Client({getStore:()=>state,getDispatch:()=>()=>dispatched++});
    if(kind==='account') state.host.uid='2';
    if(kind==='playlist') playlist.trackIds.reverse();
    if(kind==='room') state['async:listenTogether'].status='together';
    if(kind==='mode') state.playing.playingMode='playAi';
    await assert.rejects(client.send(source,kind==='empty'?[]:songs,true));
    assert.equal(dispatched,0);
  }
});
test('row playback rejects an invalid start or a stale account before changing the queue', async()=>{
  const {state,songs}=sample();
  const source=snapshot(state);
  let calls=0;
  const client=new Client({getStore:()=>state,getDispatch:()=>()=>calls++});
  for(const index of [-1,5,0.5,'0']) await assert.rejects(client.send(source,songs,true,index));
  await assert.rejects(client.send(source,songs,false,1));
  state.host.uid='2';
  await assert.rejects(client.send(source,songs,true,1));
  assert.equal(calls,0);
});
test('self-created and followed playlists never inherit liked tags from a previous page',()=>{
  const {state}=sample();
  const page=state['page:playlist'];
  page.tagData={tagList:[]};
  state['async:hostResource'].starPlaylistId='123';
  assert.equal(snapshot(state).liked,false);
  assert.equal(snapshot(state).tagData,null);
  state['async:hostResource'].createPlaylist=[{id:900}];
  assert.equal(snapshot(state).own,true);
  page.filterEntities={900:{filterTagsInfo:{tagCategory:[]}}};
  assert.deepEqual(snapshot(state).tagData,{tagCategory:[]});
});
test('large playlist is filtered in full',()=>{
  const {songs}=sample();
  const all=Array.from({length:10000},(_,i)=>({...songs[i%5],id:String(i)}));
  const s=new Selection(all);s.artists.add('id:1');s.sort('shuffle');
  assert.equal(new Set(s.rows().map(x=>x.id)).size,4000);
});
