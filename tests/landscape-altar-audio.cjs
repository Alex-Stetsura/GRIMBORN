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
r('let p={x:0,y:0,burst:0},hero=0,state="play",time=0,map=0,enemies=[];');
for(const f of ['events.js','weather.js','audio.js','gold-altar.js'])r(fs.readFileSync(path.join(base,f),'utf8'));
const frame=(dt=.6)=>{clock+=dt;r(`time+=${dt};soundtrack.updateScene(${dt})`)};
const advance=(n,dt=.6)=>{for(let i=0;i<n;i++)frame(dt)};
const latest=old=>starts.slice(old);
r('soundtrack.start("ambient")');
const biome=new Set();
for(let m=0;m<8;m++){
 clock+=10;r(`map=${m};WeatherState.reset(map,3);soundtrack.resume();`);let before=starts.length;advance(2);
 const q=latest(before);A.equal(q.length,1,'one quiet clear location source '+m);A(q[0].offset>=.64&&q[0].duration<.5&&q[0].filter<1200);biome.add(JSON.stringify([q[0].offset,q[0].duration,q[0].filter]));
 // No new sound every render/update.
 before=starts.length;frame(.1);frame(.1);A.equal(starts.length,before);
}
A.equal(biome.size,8,'all 8 biomes distinct material/length/filter profiles');
r('map=0;WeatherState.reset(map,2);soundtrack.resume();state="play"');
const shapes=new Set();
for(const weather of ['drizzle','rain','storm']){
 clock+=10;r(`WeatherState.preview;globalThis.__qaStore=new Map();WeatherState.preview(map,"${weather}",time);soundtrack.resume()`);
 const before=starts.length;advance(4);const q=latest(before);A(q.length>=1&&q.length<=3);
 A(q.every(v=>v.offset<.64&&v.type==='bandpass'&&v.stop-v.at<.46));shapes.add(q[0].filter);
}
A.equal(shapes.size,3,'three wet weather filter bands');
let before=starts.length;r('soundtrack.setMode("boss");WeatherState.preview(map,"clear",time);soundtrack.resume()');advance(5);
A.equal(starts.length,before,'no regional ambience competing with boss');
r('soundtrack.setMode("ambient");WeatherState.preview(map,"rain",time);soundtrack.resume()');frame();before=starts.length;advance(4);A(starts.length>before);
r('soundtrack.pause();state="pause"');before=starts.length;advance(4);A.equal(starts.length,before,'pause no ambience');
r('state="play";gameSettings.sfx=false;soundtrack.resume()');advance(4);A.equal(starts.length,before,'SFX mute no ambience');
r('gameSettings.sfx=true;soundtrack.resume()');contexts[0].interrupt();advance(4);A.equal(starts.length,before,'interruption no new voices');
r('soundtrack.unlock()');advance(3);A(starts.length>before,'next real gesture recovers ambience');
r('gameSettings.musicVolume=0;soundtrack.setVolume(0)');before=starts.length;advance(4);A.equal(starts.length,before,'overall volume zero no ambience');
r('gameSettings.musicVolume=.5;soundtrack.setVolume(.5);WeatherState.preview(map,"clear",time);soundtrack.resume()');clock+=10;
before=starts.length;r('GoldAltar.activate({x:10,y:15,used:true})');const reward=latest(before);
A.equal(reward.length,3);A(reward.every(v=>v.offset>=.64));A.equal(new Set(reward.map(v=>v.offset)).size,3);
A.deepEqual(reward.map(v=>Math.round((v.at-clock)*1000)),[0,85,160]);
r('GoldAltar.reset()');A.equal(starts.length,before+3,'reset/death cleanup no reward cue');
clock+=1;r('gameSettings.sfx=false;soundtrack.setEffectsEnabled(false);GoldAltar.activate({x:10,y:15,used:true})');A.equal(starts.length,before+3,'muted genuine activation silent');
r('gameSettings.sfx=true;soundtrack.setEffectsEnabled(true);state="pause";soundtrack.pause();GoldAltar.activate({x:10,y:15,used:true})');A.equal(starts.length,before+3,'paused activation silent');
clock+=10;r('state="play";soundtrack.resume();WeatherState.preview(map,"storm",time)');frame();clock+=.6;before=starts.length;
r('for(let i=0;i<200;i++){GameEvents.emit("enemy:death",{type:i%8,x:0,y:0});GameEvents.emit("weapon:cast",{kind:"magic"});GameEvents.emit("player:hurt",{hero:0,sourceType:i%8});}soundtrack.updateScene(.6)');
A(starts.length-before<=24,'shared total voice cap including storm under combat pressure');
A.equal(rand,0);A.equal(buffers.filter(n=>n>1).length,1);A(buffers.filter(n=>n===1).length<=1);console.log(JSON.stringify({status:'PASS',distinctBiomes:biome.size,distinctWeather:shapes.size,altarSources:reward.length,pcmAtlases:buffers.filter(n=>n>1).length,silentUnlockBuffers:buffers.filter(n=>n===1).length,combatFloodSources:starts.length-before,gameplayRngCalls:rand}));
