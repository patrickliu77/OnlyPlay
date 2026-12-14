/*
 * Offline compatibility tests for Windows 3.1.45.205680 and Mac 3.1.15.3480.
 * Loads the installed UI's action, play and list functions into an isolated
 * fixture. All effects go to memory. There is no running client connection.
 */
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {sample,Client,snapshot}=require('./helpers.cjs');
const mods = require('./read-pack.cjs')();
const mac = !!process.env.ONLYPLAY_MAC_PACK;
const build = mac ? 'macOS 3.1.15.3480' : 'Windows 3.1.45.205680';
const extract = (id,start,end,last=false) => {
  const code=mods[id].toString();
  const i=last ? code.lastIndexOf(start) : code.indexOf(start);
  const j=code.indexOf(end,i+1);
  assert(i>=0 && j>i,'client build differs from '+build);
  return code.slice(i,j);
};

function runFlow(state) {
  const cached={
    4:{}, 21:{u:t=>[{...t}]}, 59:{c:v=>v,i:t=>t}, 63:{a:{playlist:'/playlist'}},64:{a:{}},
    7:{a:{getStore:()=>state},i:t=>t},1397:{a:()=>Math.random()*99999},
    1402:{a:(rows,key)=>rows.slice().sort((a,b)=>a[key]-b[key])}
  };
  if (mac) {
    cached[68]=cached[63];
    cached[1401]=cached[1397];
    cached[1406]=cached[1402];
  }
  function load(id) {
    if (cached[id]) return cached[id];
    if (![5,8,9,11,mac?176:175,213,mac?266:265].includes(id)) return {};
    const exports=cached[id]={};
    mods[id]({},exports,load);
    return exports;
  }
  load.d=(exports,key,get)=>Object.defineProperty(exports,key,{get,enumerable:true});
  const enums=load(8);
  const globals={
    J:enums,N:load(5),D:load(9),C:load(11),U:load(mac?266:265),
    G:{a:[],b:{likePlaylist:43}}, x:{a:v=>typeof v==='object'}, W:{a:Object.assign},
    u:{b:{info(){}}},s:{},R:{a:Number.isFinite}
  };
  const action=vm.runInNewContext('('+extract(mac?3088:3085,'function(e,t){let{actionId:i,data:o,parentData:a={},eventType:r,isMenuTrigger:d}',mac?',te=i(66)':',te=i(67)')+')', globals);
  const play=vm.runInNewContext('({'+extract(mac?309:308,'play(e,t){let{payload:n',',syncPlayStateFromNative')+'}).play',mac?{
    Ie:Object.assign, x:{a:()=>false},_:{j:'rights',p:x=>x},de:{b:{alone:'alone'}},b:enums
  }:{
    Ne:Object.assign, S:{a:()=>false},k:{j:'rights',p:x=>x},ue:{d:{alone:'alone'}},y:enums
  });
  const queue=vm.runInNewContext('({'+extract(mac?1386:1383,'addItemToCurPlayingList(e,t)',',onAddItemToCurPlayingList',true)+'}).addItemToCurPlayingList',mac?{
    ee:enums,Ct:{f:()=>false},Y:{n:()=>null},vt:load(213),pt:load(176),mt:{m:()=>false},
    ke:load(5), Te:{a:{cur:0}},te:load(11),S:{b:{info(){}}},Qt:Object.assign
  }:{
    ee:enums,jt:{f:()=>false},Y:{n:()=>null},vt:load(213),pt:load(175),gt:{m:()=>false},
    ke:load(5), Me:{a:{cur:0}},te:load(11),x:{b:{info(){}}},St:Object.assign
  });
  function drive(gen) {
    let step=gen.next();
    while (!step.done) step=gen.next(step.value);
    return step.value;
  }
  const env={select:fn=>fn(state),call(op,tracks) {
    assert.equal(op,'rights');
    // Synthetic songs only. No audio backend or account service.
    return {canPlayList:tracks,needReplaceToBackupArr:[]};
  }};
  const events=[];
  const dispatch = evt => {
    events.push(evt);
    switch(evt.type) {
      case 'playing/switchPlayingMode':state.playing.playingMode=evt.payload.playingMode;break;
      case 'async:action/doAction':return drive(action(evt.payload,env));
      case 'playing/play':return drive(play(evt,env));
      case 'playingList/addItemToCurPlayingList':return drive(queue(evt,env));
      case 'playing/checkPlayPrivilege':return true;
      case 'playing/setPlaying':state.playing.curPlaying=evt.payload.trackIn;break;
      case 'replaceCurPlayingList':state.playingList.curPlayingList=evt.payload.list;break;
    }
  };
  env.put=dispatch;
  dispatch.resolve=dispatch;
  return {events,client:new Client({getStore:()=>state,getDispatch:()=>dispatch})};
}

(async()=>{
  for (const liked of [true,false]) for (const [replace,index] of [[true,null],[false,null],[true,0],[true,1],[true,3]]) {
    const {state,songs}=sample();
    if (!liked) state['async:hostResource'].starPlaylistId='901';
    const rows = ['100','104','105','106'].map((resourceId,displayOrder)=>({resourceId,trackId:resourceId,displayOrder}));
    state.playingList.curPlayingList=rows;
    state.playing.curPlaying=rows[1];
    state.playing.playingMode='playRandom';
    const {client,events}=runFlow(state);
    const picked=[songs[2],songs[4],songs[3],songs[1]];
    await client.send(snapshot(state),picked,replace,index);
    assert.equal(state.playing.playingMode,'playOrder');
    const result = Array.from(state.playingList.curPlayingList,x=>String(x.resourceId));
    assert.deepEqual(result,replace ? ['103','105','104','102'] : ['100','104','103','105','102','106']);
    const set=events.find(e=>e.type==='playing/setPlaying');
    if (replace) assert.equal(set.payload.trackIn.resourceId,picked[index ?? 0].id);
    else assert.equal(set,undefined);
    console.log('PASS',build,liked?'liked':'ordinary',replace?'replace + play':'next',set?.payload.trackIn.resourceId,result.join(','));
  }
})().catch(e=>{console.error(e.stack.slice(0,1150));process.exitCode=1});
