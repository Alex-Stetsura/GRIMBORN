/* Deterministic WebAudio graph/lifecycle assertions, not a listening test
 * or a real iPhone audio check. Existing music and Foley bank untouched. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),base=path.join(root,'src');
let clock=0,starts=[],contexts=[],buffers=[],rand=0;
function param(){return {value:0,setValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;return this;},exponentialRampToValueAtTime(v,t){A(v>0&&Number.isFinite(t));this.value=v;return this;},linearRampToValueAtTime(v,t){this.value=v;return this;},setTargetAtTime(v,t,k){this.value=v;return this;},cancelScheduledValues(){}}}
function node(o={}){return Object.assign(o,{connect(next){this.next=next},disconnect(){}});}
class Audio{
 get currentTime(){return clock;}
 constructor(){this.sampleRate=44100;this.state='running';this.destination={};this.handlers={};contexts.push(this)}
 addEventListener(event,fn){this.handlers[event]=fn}
 interrupt(){this.state='interrupted';this.handlers.statechange?.()}
 resume(){this.state='running';this.handlers.statechange?.();return Promise.resolve()}
 createGain(){return node({gain:param()})}
 createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
 createBiquadFilter(){return node({frequency:param(),Q:param()})}
 createBuffer(c,n,rate){buffers.push(n);const pcm=new Float32Array(n);return {getChannelData(){return pcm}}}
 createOscillator(){let o=node({frequency:param(),type:'sine',start(at){starts.push({at,type:'osc',freq:this.frequency.value})},stop(t){}});return o}
 createBufferSource(){let o=node({playbackRate:param(),start(at,offset,duration){A(this.buffer,'buffer set');this.entry={at,offset,duration,rate:this.playbackRate.value,filter:this.next?.frequency?.value,type:this.next?.type};starts.push(this.entry)},stop(t){this.entry.stop=t}});return o}
}
let math=Object.create(Math);math.random=()=>{rand++;return .4};
const sandbox=vm.createContext({AudioContext:Audio,Math:math,gameSettings:{music:false,musicVolume:.5,sfx:true},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},addEventListener(){}});
sandbox.window=sandbox;const r=s=>vm.runInContext(s,sandbox);

r('let p={x:0,y:0,burst:0},hero=0,state="play",time=0,map=0,enemies=[],portal=null,portalMode=false,arena=false; const GuardianArena={active:()=>arena}; const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y); const $=()=>({classList:{add(){}}}),toast=()=>{};');
for(const f of ['events.js','audio.js','world.js'])r(fs.readFileSync(path.join(base,f),'utf8'));
r('soundtrack.start("ambient")');
const shape=(items,at)=>items.map(o=>[Math.round((o.at-at)*1000),Math.round(o.offset*1000),o.filter]);
const play=code=>{clock+=2;const old=starts.length;r(code);return {count:starts.length-old,shape:shape(starts.slice(old),clock)}};
let no=play('portal={x:200,y:0};enterPortal()');A.equal(no.count,0);
no=play('portal={x:10,y:0};arena=true;enterPortal()');A.equal(no.count,0);
no=play('arena=false;state="pause";enterPortal()');A.equal(no.count,0);
const enter=play('state="play";enemies=[{hp:100,max:100,damage:10}];enterPortal()');
A.equal(enter.count,3);A(r('portalMode&&!portal&&enemies[0].hp===165&&enemies[0].max===165&&enemies[0].damage===14'));
A.equal(play('enterPortal()').count,0,'repeat after commit silent');
const fold=play('GameEvents.emit("abyss:quest-fold-cross",{map:7,questId:"voidOath",from:{x:0,y:0},to:{x:100,y:0}})');
const rift=play('GameEvents.emit("enemy:rift-emerge",{x:p.x,y:p.y,type:58})');
A.equal(fold.count,3);A.equal(rift.count,3);A.equal(new Set([enter,fold,rift].map(o=>JSON.stringify(o.shape))).size,3);
A.equal(play('GameEvents.emit("abyss:quest-fold-linked",{map:7,points:[]})').count,0,'link/discovery not a crossing');
A.equal(play('state="pause";soundtrack.pause();GameEvents.emit("abyss:quest-fold-cross",{})').count,0);
A.equal(play('state="play";gameSettings.sfx=false;soundtrack.resume();GameEvents.emit("portal:entered",{});GameEvents.emit("abyss:quest-fold-cross",{})').count,0);
A.equal(play('gameSettings.sfx=true;soundtrack.resume();gameSettings.musicVolume=0;soundtrack.setVolume(0);GameEvents.emit("portal:entered",{});GameEvents.emit("abyss:quest-fold-cross",{})').count,0);
r('gameSettings.musicVolume=.5;soundtrack.setVolume(.5)');contexts[0].interrupt();
A.equal(play('GameEvents.emit("portal:entered",{});GameEvents.emit("abyss:quest-fold-cross",{})').count,0);
r('soundtrack.unlock()');const recovered=play('GameEvents.emit("portal:entered",{})');A.deepEqual(recovered.shape,enter.shape);
const flood=play('for(let i=0;i<200;i++){GameEvents.emit("portal:entered",{});GameEvents.emit("abyss:quest-fold-cross",{});GameEvents.emit("enemy:death",{type:i%8,x:0,y:0});GameEvents.emit("player:hurt",{hero:0,sourceType:i%8});}');
A(flood.count<=24);A.equal(rand,0);A.equal(buffers.filter(n=>n>1).length,1);
console.log(JSON.stringify({status:"PASS",nightmare:enter.shape,fold:fold.shape,unchangedEnemyRift:rift.shape,flood:flood.count,gameplayRngCalls:rand}));
