/* Exact game entry and actual native root objective / WebAudio graph.
 * Baseline and candidate invoked separately; no actual listening/device claim. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
if(process.argv[2]==='--compare'){
 const {execFileSync}=require('node:child_process'),before=path.resolve(process.argv[3]),candidate=path.resolve(__dirname,'..');
 const run=(dir,base)=>JSON.parse(execFileSync(process.execPath,[__filename,dir,...(base?['--baseline']:[])],{encoding:'utf8',maxBuffer:24*1024*1024}));
 const b=run(before,true),c=run(candidate,false);A.equal(b.rows.length,c.rows.length);A.equal(b.buffers,c.buffers);A.equal(b.contexts,c.contexts);
 for(let i=0;i<b.rows.length;i++){const {audio,voices,priorityCue,...x}=b.rows[i],{audio:audio2,voices:voices2,priorityCue:priority2,...y}=c.rows[i];A.deepEqual(x,y,'exact source state and non-root graph row '+i);if(x.stress){A(voices.every(v=>v<=24)&&voices2.every(v=>v<=24));A.equal(priorityCue.length,0);A.equal(priority2.length,1);A.equal(priority2[0].filter,650);}else if(!x.muted){A.equal(audio2[0].sources.length,2);A.equal(audio2[1].sources.length,3);}}
 console.log(JSON.stringify({physicalIPhone:false,pairedRows:b.rows.length,normalPairs:c.rows.filter(x=>!x.stress).length,stressPairs:c.rows.filter(x=>x.stress).length,baseline:b,candidate:c},null,2));process.exit(0);
}
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv.includes('--baseline'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
let clock=0,starts=[],buffers=0,contexts=[];
const near=(x,y)=>Math.abs(x-y)<1e-6;
function param(){return {value:0,peak:0,setValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;this.peak=Math.max(this.peak,v);return this;},exponentialRampToValueAtTime(v,t){A(v>0&&Number.isFinite(t));this.value=v;this.peak=Math.max(this.peak,v);return this;},linearRampToValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;this.peak=Math.max(this.peak,v);return this;},setTargetAtTime(v,t,k){A(Number.isFinite(v+t+k));this.value=v;this.peak=Math.max(this.peak,v);return this;},cancelScheduledValues(){}}}
function node(o={}){return Object.assign(o,{connect(next){this.next=next},disconnect(){}});}
class Audio{
 get currentTime(){return clock;}
 constructor(){this.sampleRate=44100;this.state='running';this.destination={};contexts.push(this)}
 resume(){return Promise.resolve()}
 createGain(){return node({gain:param()})}
 createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
 createBiquadFilter(){return node({frequency:param(),Q:param()})}
 createBuffer(c,n,rate){buffers++;const pcm=new Float32Array(n);return {getChannelData(){return pcm}}}
 createOscillator(){let o=node({type:'sine',frequency:param(),start(at){this.entry={at,type:'osc',f:this.frequency.value};starts.push(this.entry)},stop(t){this.entry.stop=t}});return o}
 createBufferSource(){let o=node({playbackRate:param(),start(at,offset,duration){A(this.buffer);this.entry={at,offset,duration,rate:this.playbackRate?.value,filter:this.next?.frequency?.value,type:this.next?.type,peak:this.next?.next?.gain?.peak};starts.push(this.entry)},stop(t){this.entry.stop=t}});return o}
}
let h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('const ctx=vm.createContext({crypto:','const ctx=vm.createContext({AudioContext:Audio,crypto:');
const load=new Function('require','__dirname','Audio',h+';return load;')(require,__dirname,Audio);
const firstCues=[[0,3.282,2150],[.045,4.162,1080]],lastCues=[[0,1.522,650],[.025,3.282,2150],[.070,4.162,1080]],isCue=o=>[...firstCues,...lastCues].some(([,off,f])=>near(o.offset,off)&&o.filter===f),rootSounds=()=>starts.filter(isCue);
const rows=[];
for(const dims of [[390,844],[844,390]]){
 const a=load(root,dims),r=a.run;
 r(`var rootReceipts=[],castReceipts=[],rngReads=0;var actualRandom=Math.random;Math.random=()=>{rngReads++;return actualRandom()};GameEvents.on('guardian:rootCut',v=>rootReceipts.push({id:v.id,method:v.method,x:v.x,y:v.y,time,final:v.guardian.rootHearts.points.every(q=>q.cut),remaining:v.guardian.rootHearts.points.filter(q=>!q.cut).length}));GameEvents.on('weapon:cast',v=>{if(v.kind==='arrow')castReceipts.push({time,x:v.x,y:v.y})});`);
 for(const hz of [22,60])for(const rangeFirst of [true,false])for(const muted of [false,true]){
  a.resetSeed();clock+=20;starts=[];
  const dt=1/hz;
  r(`main();hero=2;map=0;level=0;gameSettings.music=false;gameSettings.sfx=${!muted};start({cinematic:false});spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=20000;p.regen=0;p.crit=0;enemies=[];encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;time=1800;rootReceipts=[];castReceipts=[];rngReads=0;var g=spawnFinalGuardian(),arena=GuardianArena.snapshot();var a0=Math.PI;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=arena.x+Math.cos(a)*150,y=arena.y+Math.sin(a)*150;if(!LocationGeometry.blocked(map,x,y,12)){a0=a;break;}}Object.assign(p,{x:arena.x+Math.cos(a0)*150,y:arena.y+Math.sin(a0)*150});Object.assign(g,{x:arena.x,y:arena.y,attack:999});hit(g,1e9,'normal',{terrainDamage:true});updateEnemies(${dt});p.cool=0;var initialShieldHp=g.hp;var initialRootObjects=g.rootHearts.points.slice();`);
  A(r('g.phase===2&&GuardianTransformations.targets().length===2&&GuardianTransformations.factor(g)===0'));
  const snapshots=[];const receiptTimes=[];
  function snap(label){
   const state=r(`JSON.stringify({p,g:{hp:g.hp,max:g.max,phase:g.phase,dead:g.dead,rootHearts:g.rootHearts},roots:initialRootObjects,shots:shots.map(b=>({x:b.x,y:b.y,life:b.life,kind:b.kind,damage:b.damage,pierce:b.pierce,hitTargets:b.hitTargets.map(t=>t.id??t.type)})),gold,kills,save,fx,gems,time,state,rngReads,rootReceipts,castReceipts})`);
   const before=rootSounds().length,renderHash=sha(a.capture(()=>r('render()')));A.equal(rootSounds().length,before,'render never starts a cut sound');
   snapshots.push({label,sha:sha(state),renderHash,storageSha:sha(JSON.stringify([...a.storage]))});
  }
  snap('start');A.equal(rootSounds().length,0);
  // Protected Guardian hit must not give a root cue or remove a root.
  clock+=2;r('hit(g,100,"normal");');A.equal(r('g.hp'),r('initialShieldHp'));A.equal(r('rootReceipts.length'),0);A.equal(rootSounds().length,0);snap('shielded-body-hit');
  function tick(code){clock+=dt;r(`time+=${dt};anim+=${dt};${code}`);}
  function walkNear(to,max){
   r(`var walkTarget=${to}`);let k=0;
   while(r(`dist(p,walkTarget)>${max}`)&&k++<600)tick(`var n=dist(p,walkTarget);mx=(walkTarget.x-p.x)/n;my=(walkTarget.y-p.y)/n;updatePlayer(${dt})`);
   r('mx=my=0');A(k<600,'native walking to root');A(r(`dist(p,walkTarget)<=${max}&&!LocationGeometry.blocked(map,p.x,p.y,12)`));
  }
  function assertCut(last,eventStart){
   const all=rootSounds().slice(eventStart),cues=last?lastCues:firstCues,num=cues.length;
   A.equal(all.length,baseline||muted?0:num,'exact sources on actual cut');
   if(all.length){const t=all[0].at;for(let j=0;j<num;j++){const [delay,off,f]=cues[j],o=all[j];A(near(o.at,t+delay)&&near(o.offset,off)&&o.filter===f&&o.peak>0&&o.stop>o.at);}}
   receiptTimes.push({last,method:r('rootReceipts.at(-1).method'),sources:all.map(o=>({offset:o.offset,filter:o.filter,delay:o.at-all[0].at,gain:o.peak}))});
   A.equal(r('rootReceipts.at(-1).final'),last);A.equal(r('rootReceipts.at(-1).remaining'),last?0:1);
  }
  function interactCut(last){
   const n=rootSounds().length,rc=r('rootReceipts.length');
   r('var victim=GuardianTransformations.targets().slice().sort((a,b)=>dist(p,a)-dist(p,b))[0];');
   walkNear('victim',24);A(r('GuardianTransformations.prompt()&&dist(p,victim)<=38'));
   r('pause()');A.equal(r('state'),'pause');A(!r('sideQuestInteraction()'));A.equal(r('rootReceipts.length'),rc);A.equal(rootSounds().length,n);snap('paused-at-root');
   r('resume()');clock+=2;A(r('sideQuestInteraction()'));A.equal(r('rootReceipts.length'),rc+1);assertCut(last,n);snap(last?'last-E-cut':'first-E-cut');
  }
  function rangedCut(last){
   const n=rootSounds().length,rc=r('rootReceipts.length');
   r('var target=GuardianTransformations.rangedTarget(g);');
   if(!r('target?.rootHeart')){r('var target=GuardianTransformations.targets().slice().sort((a,b)=>dist(p,a)-dist(p,b))[0]');walkNear('target',75);}
   A(r('target.rootHeart&&dist(p,target)>38&&dist(p,target)<basicAttackReach()&&!LocationGeometry.projectileBlock(map,p.x,p.y,target.x-p.x,target.y-p.y,1)'),'actual legal ranged root, no interaction');
   const rootHP=r('target.hp'),casts=r('castReceipts.length');let shotsFired=0;
   while(!r('target.cut')&&shotsFired++<8){
    const oldHP=r('target.hp'),s0=r('rootReceipts.length');clock+=1.2;
    r('p.cool=0;updateWeapons(0);');A.equal(r('castReceipts.length'),casts+shotsFired,'actual auto-weapon');
    A(r('shots.some(q=>q.kind==="arrow"&&q.life>0)'));
    for(let i=0;i<Math.ceil(1.7/dt)&&r('shots.some(q=>q.life>0)');i++)tick(`updatePlayerShots(${dt})`);
    A(r('target.hp')<oldHP,'swept arrow hits actual root');
    if(!r('target.cut')){A.equal(r('rootReceipts.length'),s0);A.equal(rootSounds().length,n);snap('root-partial-arrow');}
   }
   A(shotsFired>=2&&r('target.cut')&&rootHP>0);A.equal(r('rootReceipts.length'),rc+1);assertCut(last,n);snap(last?'last-arrow-cut':'first-arrow-cut');
  }
  if(rangeFirst)rangedCut(false);else interactCut(false);
  A(r('GuardianTransformations.factor(g)===0&&GuardianTransformations.targets().length===1&&g.hp===initialShieldHp'));
  if(rangeFirst)interactCut(true);else rangedCut(true);
  A(r('GuardianTransformations.targets().length===0&&!g.rootHearts&&GuardianTransformations.factor(g)===1'));
  const finished=rootSounds().length;clock+=2;A(!r('sideQuestInteraction()'));r('hit(initialRootObjects[0],100,"normal");hit(initialRootObjects[1],100,"normal");render();render()');A.equal(r('rootReceipts.length'),2);A.equal(rootSounds().length,finished,'spent root cannot replay');
  r('hit(g,7,"normal",{terrainDamage:true})');A.equal(r('g.hp'),r('initialShieldHp')-7);A.equal(rootSounds().length,finished);snap('barrier-cleared');
  // Same actual game events, non-root material sources, RNG, storage and render trace.
  rows.push({viewport:dims,hz,rangeFirst,muted,receipts:JSON.parse(r('JSON.stringify(rootReceipts)')),castCount:r('castReceipts.length'),snapshots,audio:receiptTimes,nonRootSources:sha(JSON.stringify(starts.filter(o=>!isCue(o)))),rng:r('rngReads'),gold:r('gold'),kills:r('kills')});
 }
 // Crowded audio graph: 1000 actual accepted feedback calls at one audio-clock
 // time, followed by legitimate root cut; shared source cap remains 24.
 a.resetSeed();clock+=20;starts=[];r(`main();hero=0;map=0;level=0;gameSettings.music=false;gameSettings.sfx=true;start({cinematic:false});spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=20000;p.regen=0;p.crit=0;enemies=[];encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;time=1800;rootReceipts=[];castReceipts=[];var g=spawnFinalGuardian(),ar=GuardianArena.snapshot();var dir=0;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=ar.x+Math.cos(a)*150,y=ar.y+Math.sin(a)*150;if(!LocationGeometry.blocked(map,x,y,12)){dir=a;break;}}Object.assign(p,{x:ar.x+Math.cos(dir)*150,y:ar.y+Math.sin(dir)*150});Object.assign(g,{x:ar.x,y:ar.y,attack:999});hit(g,1e9,'normal',{terrainDamage:true});updateEnemies(.045);var pt=GuardianTransformations.targets()[0];`);
 // Reuse a native root reached via legal movement (clock kept in step).
 let loops=0;while(r('dist(p,pt)>24')&&loops++<600){clock+=.045;r('time+=.045;var n=dist(p,pt);mx=(pt.x-p.x)/n;my=(pt.y-p.y)/n;updatePlayer(.045)');}A(loops<600);r('mx=my=0');
 clock+=3;let capStart=starts.length;
 r(`for(let i=0;i<1000;i++){soundtrack.playSfx(['melee','normal','arrow','bat','fire','ice','poison','hammer','raven','boneShield'][i%10]);GameEvents.emit('weapon:cast',{kind:['melee','arrow','bat','fire','ice','poison','hammer'][i%7],hero:0});GameEvents.emit('player:hurt',{hero:0,sourceType:i%61,kind:'contact'});}`);
 A(r('sideQuestInteraction()'));const firstVoiceCount=starts.length-capStart;A(firstVoiceCount<=24,'shared actual contiguous voice cap');A.equal(r('rootReceipts.length'),1);A(r('GuardianTransformations.factor(g)===0'));
 r('var pt=GuardianTransformations.targets()[0]');loops=0;while(r('dist(p,pt)>24')&&loops++<600){clock+=.045;r('time+=.045;var n=dist(p,pt);mx=(pt.x-p.x)/n;my=(pt.y-p.y)/n;updatePlayer(.045)');}A(loops<600);r('mx=my=0');
 clock+=3;capStart=starts.length;const cutBefore=rootSounds().length;
 // Audio-only flood fixture (not fake gameplay damage); the actual next
 // interaction is the genuine last root cut, with one voice slot left.
 r(`for(let i=0;i<1000;i++){soundtrack.playSfx(['melee','normal','arrow','bat','fire','ice','poison','hammer','raven','boneShield'][i%10]);GameEvents.emit('weapon:cast',{kind:['melee','arrow','bat','fire','ice','poison','hammer'][i%7],hero:0});GameEvents.emit('player:hurt',{hero:0,sourceType:i%61,kind:'contact'});}GameEvents.emit('boss:warn',g);`);
 A.equal(starts.length-capStart,23,'one shared voice slot left');A(r('sideQuestInteraction()'));const finalVoiceCount=starts.length-capStart;A.equal(finalVoiceCount,baseline?23:24);const tail=rootSounds().slice(cutBefore);A.equal(tail.length,baseline?0:1);if(tail.length){A.equal(tail[0].filter,650);A(near(tail[0].offset,1.522));}
 A.equal(r('rootReceipts.length'),2);A(r('GuardianTransformations.factor(g)===1'));rows.push({viewport:dims,stress:true,voices:[firstVoiceCount,finalVoiceCount],priorityCue:tail.map(o=>({filter:o.filter,offset:o.offset})),receipts:JSON.parse(r('JSON.stringify(rootReceipts)'))});
}
console.log(JSON.stringify({physicalIPhone:false,baseline,buffers,contexts:contexts.length,rows},null,2));
