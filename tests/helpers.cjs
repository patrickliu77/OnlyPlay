const fs = require('node:fs');
const source = ['selection','client'].map(n => fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const api = Function(source+'\nreturn {snapshot,Client,Selection,makeTags,shuffled,queueAction,connectClient};')();

function sample() {
  const a = {id:1,name:'林禾',alias:['Forest']}, b = {id:2,name:'Amy'}, c = {id:3,name:'林禾'};
  const songs = [[a],[a,b],[c],[b],[{name:'Dawn'}]].map((artists,i)=>({
    id:String(101+i),name:['B','C','A','Z','X'][i],artists,duration:3000-i,album:{name:'Album '+(5-i)}
  }));
  const playlist = {id:'900',name:'test',trackIds:songs.map(s=>({id:s.id})),trackCount:songs.length};
  const state = {
    'page:playlist': {id:'900',entities:{900:playlist},trackEntities:Object.fromEntries(songs.map(s=>[s.id,s]))},
    'async:hostResource': {starPlaylistId:'900'}, 'async:action':{}, 'async:listenTogether':{status:'alone'},
    host:{uid:'1'}, playing:{playingMode:'playOrder'},playingList:{curPlayingList:[]},
    app:{isOnline:true},setting:{replaceQueue:false},abtest:{}
  };
  return {state,playlist,songs};
}
module.exports = {sample,...api};
