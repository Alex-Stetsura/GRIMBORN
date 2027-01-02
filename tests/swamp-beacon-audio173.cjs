/* Native expedition state/audio fixture; not a recording or device test. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
if(process.argv[2]==='--compare'){
 const {execFileSync}=require('node:child_process'),before=path.resolve(process.argv[3]),candidate=path.resolve(__dirname,'..');
 const run=(dir,base)=>JSON.parse(execFileSync(process.execPath,[__filename,dir,...(base?['--baseline']:[])],{encoding:'utf8',maxBuffer:24*1024*1024}));
 const b=run(before,true),c=run(candidate,false);A.equal(b.rows.length,c.rows.length);A.equal(b.buffers,c.buffers);A.equal(b.contexts,c.contexts);
 for(let i=0;i<b.rows.length;i++){const {cues,...old}=b.rows[i],{cues:newCues,...next}=c.rows[i];A.deepEqual(old,next,'same state, storage, other audio row '+i);A.equal(cues.length,0);A.equal(newCues.length,next.muted?0:next.risk?10:6);}
 console.log(JSON.stringify({physicalIPhone:false,pairs:c.rows.length,baseline:b,candidate:c},null,2));process.exit(0);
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
const recipes={lit:[[0,7.682,1870],[.075,2.402,1370]],out:[[0,5.922,1230],[.055,5.042,740]]};
const isCue=o=>Object.values(recipes).flat().some(([,offset,filter])=>near(o.offset,offset)&&o.filter===filter);
const cues=()=>starts.filter(isCue);
const rows=[];
for(const dims of [[390,844],[844,390]]){
 const a=load(root,dims),r=a.run;
 r(`var receipts=[],rngReads=0;var realRandom=Math.random;Math.random=()=>{rngReads++;return realRandom()};for(const kind of ['lit','extinguished'])GameEvents.on('expedition:beacon-'+kind,v=>receipts.push({kind,id:v.id,index:v.index,time,x:p.x,y:p.y}));`);
 for(const hz of [22,60])for(const muted of [false,true])for(const risk of [false,true]){
  const dt=1/hz;a.resetSeed();clock+=30;starts=[];
  r(`main();map=3;hero=0;level=0;save.campaign.unlocked.fill(true);gameSettings.music=false;gameSettings.sfx=${!muted};Expedition.open();Expedition.begin();p.need=p.cool=1e9;spawnCD=nextBoss=9999;var q=Expedition.snapshot();receipts=[];rngReads=0;`);
  A(r('q&&q.phase==="source"'));
  // Controlled fixture at actual legal source. All subsequent trips are native walking.
  r('Object.assign(p,{x:q.lamps[0].x,y:q.lamps[0].y});');A(r('!LocationGeometry.blocked(map,p.x,p.y,12)'));
  const snaps=[];
  const snap=label=>{
   const state=r('JSON.stringify({p,q,enemies,shots,fx,gems,time,anim,gold,kills,save,state,rngReads,receipts})');
   const n=cues().length,draw=sha(a.capture(()=>r('render()')));A.equal(cues().length,n,'draw is silent');
   snaps.push({label,state:sha(state),draw,storage:sha(JSON.stringify([...a.storage]))});
  };
  function tick(code=''){clock+=dt;r(`time+=${dt};anim+=${dt};${code};Expedition.update(${dt})`);}
  function walk(expr,max=27){
   r(`var dest=${expr}`);let k=0;
   while(r(`dist(p,dest)>${max}`)){
    A(k++<4000,'native legal walk');
    tick(`{const walkD=dist(p,dest);mx=(dest.x-p.x)/walkD;my=(dest.y-p.y)/walkD};updatePlayer(${dt})`);
    A(!r('LocationGeometry.blocked(3,p.x,p.y,12)'));
   }
   r('mx=my=0');
  }
  function press(){clock+=.8;A(r('sideQuestInteraction()'),'actual E interaction');}
  function noCue(n){A.equal(cues().length,n);}
  function verify(n,kind){
   const rec=cues().slice(n),recipe=recipes[kind];A.equal(rec.length,baseline||muted?0:recipe.length,kind+' source count');
   if(rec.length)for(let i=0;i<recipe.length;i++){const [delay,offset,filter]=recipe[i],q=rec[i];A(near(q.offset,offset)&&near(q.at-rec[0].at,delay)&&q.filter===filter&&q.peak>0&&q.stop>q.at);}
  }
  press();A(r('q.phase==="carrying"&&q.index===1'));noCue(0);snap('take-source');
  r('pause()');const flame=r('q.flame');for(let i=0;i<40;i++){clock+=dt;r(`Expedition.update(${dt})`)};A.equal(r('q.flame'),flame);A(!r('sideQuestInteraction()'));noCue(0);snap('pause');
  r('resume()');let n=cues().length,count=0;
  // Actual expiry, not a forced flame value. Initial flame lasts ~15 seconds.
  while(r('q.phase==="carrying"')){A(count++<40*hz);tick();}
  A(r('q.phase==="recover"&&q.flame===0&&receipts.length===1'));verify(n,'out');snap('real-expiry');
  n=cues().length;for(let i=0;i<hz;i++)tick();noCue(n);press();A(r('q.phase==="carrying"&&q.relights===1'));noCue(n);snap('relight-no-duplicate');
  walk('q.lamps[1]');n=cues().length;press();A(r('q.litCount===1&&q.index===2&&q.phase==="carrying"'));verify(n,'lit');snap('first-lit');
  walk('q.lamps[2]');n=cues().length;press();A(r('q.phase==="choice"&&q.litCount===2'));verify(n,'lit');snap('second-lit');
  press();A(r('state==="expedition-choice"'));A(r(`Expedition.choose('${risk?'risk':'safe'}')`));snap('choice');
  if(risk){
   n=cues().length;let steps=0;while(r('q.phase==="carrying"')){A(steps++<45*hz);tick();}
   A(r('q.phase==="recover"&&q.index===3'));verify(n,'out');snap('risk-real-expiry');
   n=cues().length;press();A(r('state==="expedition-choice"'));A(r('Expedition.choose("retry")'));noCue(n);snap('risk-retry');
   for(const i of [0,1])walk('q.riskPath['+i+']',21);
   walk('q.lamps[3]',20);
   for(let i=0;i<Math.ceil(2.4*hz)+1;i++)tick();n=cues().length;press();A(r('q.phase==="return"&&q.litCount===3'));verify(n,'lit');snap('third-lit');
  }
  // Controlled death avoids inventing a path through terrain back to camp.
  // No payout, no extra sound. Both safe and risk events were genuinely committed.
  n=cues().length;const oldGold=r('save.gold');r('p.hp=0;update(.04)');A.equal(r('state'),'over');A.equal(r('save.gold'),oldGold);noCue(n);snap('death');
  rows.push({viewport:dims,hz,muted,risk,receipts:JSON.parse(r('JSON.stringify(receipts)')),snaps,cues:cues().map(o=>({offset:o.offset,filter:o.filter,at:o.at,peak:o.peak})),otherAudio:sha(JSON.stringify(starts.filter(o=>!isCue(o)))),rng:r('rngReads')});
 }
}
console.log(JSON.stringify({physicalIPhone:false,baseline,buffers,contexts:contexts.length,rows},null,2));
