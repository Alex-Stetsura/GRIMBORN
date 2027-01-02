/* Native Village Guardian arm transformation audio. Only existing Foley; no physical listening or device claim. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
if(process.argv[2]==='--compare'){
 const {execFileSync}=require('node:child_process'),before=path.resolve(process.argv[3]),candidate=path.resolve(__dirname,'..');
 const run=(dir,base)=>JSON.parse(execFileSync(process.execPath,[__filename,dir,...(base?['--baseline']:[])],{encoding:'utf8',maxBuffer:24*1024*1024}));
 const b=run(before,true),c=run(candidate,false);
 A.equal(b.rows.length,c.rows.length);A.equal(b.buffers,c.buffers);A.equal(b.contexts,c.contexts);
 for(let i=0;i<b.rows.length;i++){
  const {cues,...old}=b.rows[i],{cues:newCues,...next}=c.rows[i];
  A.deepEqual(old,next,'exact state, graph excluding two transformed transients row '+i);
  A.equal(cues.length,next.muted?0:3);A.equal(newCues.length,cues.length);
  if(cues.length){A.deepEqual(cues[1],newCues[1],'same noise cursor, voice, timing');A.equal(cues[0].at,newCues[0].at);A.equal(cues[2].at,newCues[2].at);}
 }
 console.log(JSON.stringify({physicalIPhone:false,pairs:c.rows.length,baseline:b,candidate:c},null,2));process.exit(0);
}
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv.includes('--baseline'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
let clock=0,starts=[],buffers=0,contexts=[],marks=[];
const near=(x,y)=>Math.abs(x-y)<1e-6;
function param(){return {value:0,peak:0,setValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;this.peak=Math.max(this.peak,v);return this;},exponentialRampToValueAtTime(v,t){A(v>0&&Number.isFinite(t));this.value=v;this.peak=Math.max(this.peak,v);return this;},linearRampToValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;this.peak=Math.max(this.peak,v);return this;},setTargetAtTime(v,t,k){A(Number.isFinite(v+t+k));this.value=v;this.peak=Math.max(this.peak,v);return this;},cancelScheduledValues(){}}}
function node(o={}){return Object.assign(o,{connect(next){this.next=next},disconnect(){}});}
class Audio{
 static mark(side,kind,x,y){marks.push({side,kind,x,y,index:starts.length,clock});}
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
// Observe the graph immediately before and after the original listener on the
// native spawn receipt. No new gameplay event is emitted.
h=h.replace("run(src?fs.readFileSync", `if(src&&src[1].split('?')[0]==='src/audio.js')run('GameEvents.on("boss:spawn",e=>AudioContext.mark("before",e.bossKind,e.x,e.y))');run(src?fs.readFileSync`)
 .replace("match[2]);", `match[2]);if(src&&src[1].split('?')[0]==='src/audio.js')run('GameEvents.on("boss:spawn",e=>AudioContext.mark("after",e.bossKind,e.x,e.y))');`);
const load=new Function('require','__dirname','Audio',h+';return load;')(require,__dirname,Audio);

const rows=[];
for(const dims of [[390,844],[844,390]]){
 const a=load(root,dims),r=a.run;
 r(`var receipts=[],rngReads=0;var realRandom=Math.random;Math.random=()=>{rngReads++;return realRandom()};GameEvents.on('guardian:armDetached',v=>receipts.push({hp:v.guardian.hp,armHP:v.arm.hp,x:v.arm.x,y:v.arm.y,time}));`);
 for(const hz of [22,60])for(const muted of [false,true])for(const jump of [false,true]){
  const dt=1/hz;a.resetSeed();clock+=30;starts=[];marks=[];
  r(`main();map=2;hero=0;level=0;save.campaign.unlocked[2]=true;gameSettings.music=false;gameSettings.sfx=${!muted};start({cinematic:false});p.need=p.cool=1e9;p.hp=p.max=20000;p.crit=0;enemies=[];spawnCD=nextBoss=9999;encounterPlan=sideQuest=sideSecret=null;morbiusEncounterDone=true;time=1800;receipts=[];rngReads=0;var g=spawnFinalGuardian();var ar=GuardianArena.snapshot();`);
  A(r('g.guardianId==="village"&&g.phase===1&&!g.armDetached'));
  r('var dir=0;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=g.x+Math.cos(a)*84,y=g.y+Math.sin(a)*84;if(!LocationGeometry.blocked(map,x,y,12)){dir=a;break;}}Object.assign(p,{x:g.x+Math.cos(dir)*84,y:g.y+Math.sin(dir)*84});');
  A(r('!LocationGeometry.blocked(map,p.x,p.y,12)'));
  const snaps=[];
  function snap(label){
   const n=starts.length,draw=sha(a.capture(()=>r('render()')));A.equal(starts.length,n,'render produces no sound');
   const state=r('JSON.stringify({p,g,arm:guardianRun.arm,enemies,fx,gems,time,anim,gold,kills,save,state,rngReads,receipts})');
   snaps.push({label,state:sha(state),draw,storage:sha(JSON.stringify([...a.storage]))});
  }
  function tick(){clock+=dt;r(`time+=${dt};anim+=${dt};updateEnemies(${dt})`);}
  snap('intact');clock+=2;r('hit(g,g.max*.10,"normal")');A(r('!g.armDetached&&receipts.length===0'));snap('partial');
  r('pause()');const n=starts.length;for(let i=0;i<4;i++){clock+=dt;r('render()')};A.equal(starts.length,n);r('resume()');
  clock+=2;r(`hit(g,g.max*${jump?.60:.25},"normal")`);A(r('g.armDetached&&receipts.length===1&&guardianRun.arm===enemies.find(e=>e.bossKind==="detachedArm")&&guardianRun.arm.hp===Math.round(g.max*.18)'));
  snap('actual-detach');tick();A(r(`g.phase===${jump?3:2}`));snap('phase');
  const before=marks.find(q=>q.kind==='detachedArm'&&q.side==='before'),after=marks.find(q=>q.kind==='detachedArm'&&q.side==='after');A(before&&after&&after.index>=before.index);
  A.equal(marks.filter(q=>q.kind==='detachedArm').length,2);
  const cues=starts.slice(before.index,after.index);A.equal(cues.length,muted?0:3);
  if(cues.length){
   A(near(cues[0].offset,baseline?4.162:3.282));A.equal(cues[0].filter,baseline?768:2050);
   A.equal(cues[1].filter,1599);A(near(cues[1].at-cues[0].at,.003));
   A(near(cues[2].offset,baseline?11.202:.642));A(near(cues[2].filter,baseline?627.2:610));A(near(cues[2].at-cues[0].at,.12));
   A(cues.every(q=>q.peak>0&&q.stop>q.at));
  }
  clock+=2;r('hit(g,g.max*.04,"normal")');tick();A(r('receipts.length===1&&activeBosses().filter(e=>e.type===12).length===1'));snap('no-replay');
  clock+=2;r('beginGuardianWarning(guardianRun.arm)');A(r('guardianRun.arm.specialKind==="guardianArm"'));snap('arm-own-warning');
  clock+=2;r('hit(guardianRun.arm,guardianRun.arm.max*2,"normal")');A(r('guardianRun.arm.dead&&receipts.length===1'));snap('arm-defeated');
  A.equal(marks.filter(q=>q.kind==='detachedArm').length,2);
  // Exclude the two changed transients only. Shared noise source and every
  // other musical/effect source must still be exact, including later phase/warn/death.
  const excluded=new Set(cues.length?[before.index,before.index+2]:[]);
  rows.push({viewport:dims,hz,muted,jump,receipts:JSON.parse(r('JSON.stringify(receipts)')),snaps,cues,otherAudio:sha(JSON.stringify(starts.filter((_,i)=>!excluded.has(i)))),marks,rng:r('rngReads')});
 }
}
console.log(JSON.stringify({physicalIPhone:false,baseline,buffers,contexts:contexts.length,rows},null,2));
