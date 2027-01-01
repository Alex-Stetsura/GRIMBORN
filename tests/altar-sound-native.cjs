/* Real engine update + audio graph. No forced reward; player physically
 * walks into shrine. Baseline and candidate run in separate processes. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv.includes('--baseline');
let clock=0,starts=[];
function param(){return {value:0,peak:0,setValueAtTime(v,t){this.value=v;this.peak=Math.max(this.peak,v);return this;},exponentialRampToValueAtTime(v,t){this.value=v;this.peak=Math.max(this.peak,v);return this;},linearRampToValueAtTime(v,t){this.value=v;this.peak=Math.max(this.peak,v);return this;},setTargetAtTime(v,t,k){this.value=v;this.peak=Math.max(this.peak,v);return this;},cancelScheduledValues(){}}}
function node(o={}){return Object.assign(o,{connect(next){this.next=next},disconnect(){}});}
class Audio{
 get currentTime(){return clock;}
 constructor(){this.sampleRate=44100;this.state='running';this.destination={}}
 resume(){return Promise.resolve()}
 createGain(){return node({gain:param()})}
 createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
 createBiquadFilter(){return node({frequency:param(),Q:param()})}
 createBuffer(c,n,rate){const pcm=new Float32Array(n);return {getChannelData(){return pcm}}}
 createOscillator(){return node({type:'sine',frequency:param(),start(at){starts.push({at,type:'osc'})},stop(){}})}
 createBufferSource(){let o=node({playbackRate:param(),start(at,offset,duration){A(this.buffer);this.entry={at,offset,duration,filter:this.next?.frequency?.value,type:this.next?.type,peak:this.next?.next?.gain?.peak};starts.push(this.entry)},stop(t){this.entry.stop=t}});return o}
}
let h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('const ctx=vm.createContext({crypto:','const ctx=vm.createContext({AudioContext:Audio,crypto:');
const a=new Function('require','__dirname','Audio',h+';return load;')(require,__dirname,Audio)(root,[390,844]),r=a.run;
const snapshots=[];
const near=(x,y)=>Math.abs(x-y)<1e-6;
function rewardAt(at){return starts.some(o=>near(o.at,at)&&near(o.offset,2.402)&&o.filter===1950)
 &&starts.some(o=>near(o.at,at+.085)&&near(o.offset,1.522)&&o.filter===850)
 &&starts.some(o=>near(o.at,at+.16)&&near(o.offset,6.802)&&o.filter===2750);}
function step(hz){clock+=1/hz;r(`anim+=1/${hz};update(1/${hz})`);}
for(const hz of [22,60])for(const owned of [false,true])for(const muted of [false,true]){
 a.resetSeed();clock+=20;starts=[];
 r(`main();hero=2;level=0;map=0;save.mapChart=${owned};gameSettings.music=false;gameSettings.sfx=${!muted};start({cinematic:false});
 spawnCD=nextBoss=1e9;p.hp=1200;p.max=2000;p.regen=0;p.need=p.cool=1e9;enemies=[];clearProjectiles();gems=[];encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;Math.random=()=>.99;time=360;p.x=p.y=0;altar={x:44,y:0,used:false};mx=1;var baseDamage=p.damage,expectedGain=Economy.amount(Economy.altar),startX=p.x;globalThis.__qaStore=new Map();WeatherState.preview(map,"clear",time);`);
 let at=0;
 for(let t=0;t<hz*2;t++){step(hz);if(r('GoldAltar.activation()')){at=clock;break;}}
 A(at&&r('!altar&&p.hp===p.max&&p.damage===baseDamage*1.15'));
 A.equal(rewardAt(at),!baseline&&!muted,'one actual reward sequence');
 const rewardCount=starts.filter(o=>o.filter===1950&&near(o.offset,2.402)).length;
 const countBefore=starts.length;r('for(let i=0;i<5;i++){GoldAltar.draw();GoldAltar.drawActivationMotes();render()}');
 A.equal(starts.length,countBefore,'draw never emits audio');
 const gold=r('gold'),state=r('state');
 r('pause()');for(let i=0;i<hz;i++)step(hz);A.equal(r('gold'),gold);A.equal(r('state'),'pause');A.equal(starts.length,countBefore);
 r('resume();mx=1');for(let i=0;i<Math.ceil(hz*1.4);i++)step(hz);
 A(r('!GoldAltar.activation()&&p.damage===baseDamage*1.15'));
 A.equal(starts.filter(o=>o.filter===1950&&near(o.offset,2.402)).length,rewardCount,'same spent site does not replay');
 r('altar={x:p.x,y:p.y,used:false};mx=0;p.hp=0');step(hz);
 A.equal(r('state'),'over');A.equal(starts.filter(o=>o.filter===1950&&near(o.offset,2.402)).length,rewardCount,'lethal overlap does not emit reward');
 snapshots.push({hz,owned,muted,rewardCount,state,at,final:r('JSON.stringify({p,save,gold,kills,time,state})')});
}
const weatherCases=[];
for(const mapId of [0,2])for(const kind of ['drizzle','rain','storm']){
 a.resetSeed();clock+=20;starts=[];
 r(`main();hero=2;level=0;map=${mapId};save.campaign.unlocked.fill(true);gameSettings.music=false;gameSettings.sfx=true;start({cinematic:false});
 spawnCD=nextBoss=1e9;p.hp=p.max=2000;p.regen=0;p.need=p.cool=1e9;enemies=[];clearProjectiles();gems=[];encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;Math.random=()=>.99;mx=my=0;
 var seed=1;while(WeatherState.makePlan(map,seed).weather!=="${kind}")seed++;WeatherState.reset(map,seed);var wp=WeatherState.plan;
 time=wp.weatherStart-wp.weatherFade;`);
 const f={drizzle:2400,rain:1750,storm:1050}[kind]*.78;
 const rainSince=flag=>starts.slice(flag).filter(o=>o.offset<.64&&o.type==='bandpass'&&near(o.filter,f));
 const batch=()=>{const flag=starts.length;for(let i=0;i<36;i++)step(22);return rainSince(flag);};
 A.equal(batch().length,0,'no precipitation cues before actual seeded weather');
 r('time=wp.weatherStart+wp.weatherFade*.4');const fade=batch();
 r('time=wp.weatherStart+wp.weatherFade+5');const full=batch();
 A.equal(!!fade.length,!baseline);A.equal(!!full.length,!baseline);
 if(!baseline){A(Math.max(...fade.map(o=>o.peak))<Math.min(...full.map(o=>o.peak)),'weather fade level follows seeded visual intensity');}
 r('time=wp.weatherStart+wp.weatherDuration+1');A.equal(batch().length,0,'weather cessation no new rain');
 weatherCases.push({map:mapId,kind,fade:fade.map(o=>o.peak),full:full.map(o=>o.peak),state:r('JSON.stringify({p,save,gold,kills,time,state})')});
}
console.log(JSON.stringify({altar:snapshots,weather:weatherCases}));
