/* Map-specific ordering of the same original GRIMBORN authored score.
 * Actual WebAudio note/timbre/envelope scheduling signatures; not a listening
 * test, and no new notes. Exact previous .144 source path required. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const candidate=path.resolve(__dirname,'..'),baseline=path.resolve(process.argv[2]||path.join(__dirname,'../../gb-release-score144-baseline'));
const old=fs.readFileSync(path.join(baseline,'src/audio.js'),'utf8'),now=fs.readFileSync(path.join(candidate,'src/audio.js'),'utf8');
const core=s=>s.slice(s.indexOf(' const themes=['),s.indexOf(' const titleTheme=')).trim();
A.equal(core(old),core(now),'all fifteen authored theme objects bit identical');
A.equal(old.match(/const titleTheme=.*;/)[0],now.match(/const titleTheme=.*;/)[0]);
const renderCore=s=>s.slice(s.indexOf(' function hit(){'),s.indexOf(' // Distinct material effects')).replace('themes[themeIndex]','currentTheme()');
A.equal(renderCore(old),renderCore(now),'exact original note/drum/section logic unchanged');
function load(dir){
 let clock=0,sequence=0,intervals=new Map(),notes=[],ramps=[],unlocks={},ac;
 const relative=t=>+(t-clock).toFixed(8);
 function param(){return {events:[],value:0,setValueAtTime(v,t){this.events.push(['set',v,relative(t)]);this.value=v;return this;},exponentialRampToValueAtTime(v,t){this.events.push(['exp',v,relative(t)]);this.value=v;return this;},linearRampToValueAtTime(v,t){this.events.push(['linear',v,relative(t)]);ramps.push([v,relative(t)]);this.value=v;return this;},setTargetAtTime(v,t,k){this.events.push(['target',v,relative(t),k]);this.value=v;return this;},cancelScheduledValues(){}}}
 function n(o){return Object.assign(o,{connect(next){this.next=next},disconnect(){}});}
 class AC{
  constructor(){this.sampleRate=44100;this.state='running';this.destination={};this.handlers={};ac=this;}
  get currentTime(){return clock;}
  addEventListener(event,fn){this.handlers[event]=fn;}
  interrupt(){this.state='interrupted';this.unlocked=false;this.handlers.statechange?.();}
  resume(){if(this.unlocked)this.state='running';return this.unlocked?Promise.resolve():new Promise(()=>{})}
  createPeriodicWave(r,i){return {partials:Array.from(i)}}
  createGain(){return n({gain:param()})}
  createBiquadFilter(){return n({frequency:param(),Q:param()})}
  createDynamicsCompressor(){return n({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
  createOscillator(){return n({frequency:param(),type:'sine',setPeriodicWave(w){this.wave=w},start(t){
   this.entry={at:relative(t),freq:this.frequency.events,wave:this.wave?.partials||this.type,filter:this.next.frequency.value,Q:this.next.Q.value,amp:this.next.next.gain.events};notes.push(this.entry);
  },stop(t){this.entry.stop=relative(t)}})}
  createBuffer(c,n){return {getChannelData(){return new Float32Array(n)}}}
  createBufferSource(){return n({start(){},stop(){}})}
 }
 const s=vm.createContext({AudioContext:AC,gameSettings:{music:true,musicVolume:.5,sfx:false},addEventListener:(k,fn)=>unlocks[k]=fn,setInterval:(fn,delay)=>{intervals.set(++sequence,{fn,delay});return sequence},clearInterval:k=>intervals.delete(k),setTimeout:()=>1,clearTimeout(){}});
 s.window=s;const run=code=>vm.runInContext(code,s);
 run('let p={x:0,y:0,burst:0},hero=0,state="lobby",map=0,time=0,enemies=[]');
 for(const f of ['events.js','audio.js'])run(fs.readFileSync(path.join(dir,'src',f),'utf8'));
 const tick=()=>{A.equal(intervals.size,1);const [id,t]=[...intervals][0];clock+=t.delay/1000;t.fn();return id;};
 const metadata=()=>run('soundtrack.nowPlaying()');
 return {run,tick,metadata,notes,intervals,ramps,advance(ms){clock+=ms/1000},ac:()=>ac,unlocks};
}
const authors=load(baseline),candidateApp=load(candidate);
function title(a){a.run('state="lobby";soundtrack.startMenu()');const i=a.notes.length;for(let j=0;j<20;j++)a.tick();return a.notes.slice(i);}
A.deepEqual(title(authors),title(candidateApp),'title phrase exact');
const canonical=[],starts=[],allOrders=[];
function route(a,m,compare){
 a.run(`map=${m};state="play";time=0;soundtrack.start("ambient")`);const out=[],ids=[];
 for(let slot=0;slot<15;slot++){
  if(slot){a.advance(5000);a.run(`time=${slot*120};soundtrack.updateScene(0)`)}
  const data=a.metadata(),id=compare?data.trackId:slot;
  A.equal(data.index,slot);A.equal(data.elapsed,slot*120);A.equal(a.intervals.size,1);
  if(compare){A.equal(data.map,m);A(Number.isInteger(id)&&id>=0&&id<15);}
  const delay=[...a.intervals.values()][0].delay,begin=a.notes.length-1,phraseStart=a.notes.length;
  for(let j=0;j<12;j++)a.tick();
  const calm=a.notes.slice(phraseStart),timer=[...a.intervals.keys()][0];
  const beforeBoss=a.notes.length;a.run('soundtrack.setMode("boss")');
  A.equal(a.notes.length,beforeBoss);A.equal([...a.intervals.keys()][0],timer);A.equal(a.metadata().index,slot);
  for(let j=0;j<12;j++)a.tick();
  const boss=a.notes.slice(beforeBoss);a.run('soundtrack.setMode("ambient")');A.equal([...a.intervals.keys()][0],timer);
  const phrase={name:data.name,delay,calm,boss};ids.push(id);
  if(compare)A.deepEqual(phrase,canonical[id],'exact original phrase at map/slot/id '+[m,slot,id]);else out.push(phrase);
  a.run(`time=${slot*120+119.99};soundtrack.updateScene(0)`);A.equal(a.metadata().index,slot);
 }
 if(compare){
  A.equal(new Set(ids).size,15);A.equal(new Set(ids.map(i=>canonical[i].name)).size,15);
  a.run('time=1800;soundtrack.updateScene(0);time=2100;soundtrack.updateScene(0)');A.equal(a.metadata().trackId,ids[14]);A.equal(a.metadata().index,14);
  starts.push(ids[0]);allOrders.push(ids);
 }
 return out;
}
canonical.push(...route(authors,0,false));
for(let m=0;m<8;m++)route(candidateApp,m,true);
A.deepEqual(allOrders[0],Array.from({length:15},(_,i)=>i),'Forest exact original order');A.equal(new Set(starts).size,8);A.equal(new Set(allOrders.map(a=>a.join(','))).size,8);
(async()=>{
 const a=candidateApp;
 a.run('map=2;time=0;state="play";soundtrack.start("ambient");time=119.99;soundtrack.updateScene(0)');A.equal(a.metadata().trackId,allOrders[2][0]);
 a.run('map=7;time=120;soundtrack.updateScene(0)');A.equal(a.metadata().map,2);A.equal(a.metadata().trackId,allOrders[2][1],'live map change does not restart playlist');
 a.run('soundtrack.pause()');a.advance(600000);A.equal(a.intervals.size,0);A.equal(a.metadata().index,1);
 a.run('soundtrack.resume()');A.equal(a.intervals.size,1);A.equal(a.metadata().map,2);A.equal(a.metadata().trackId,allOrders[2][1]);
 a.run('gameSettings.music=false;soundtrack.setEnabled(false);time=420;soundtrack.updateScene(0)');A.equal(a.intervals.size,0);A.equal(a.metadata().trackId,allOrders[2][3]);
 a.run('gameSettings.music=true;soundtrack.setEnabled(true)');A.equal(a.intervals.size,1);A.equal(a.metadata().trackId,allOrders[2][3]);
 a.ac().interrupt();A.equal(a.intervals.size,0);a.run('time=720;soundtrack.updateScene(0)');A.equal(a.metadata().trackId,allOrders[2][6]);
 a.ac().unlocked=true;a.unlocks.click();await Promise.resolve();await Promise.resolve();A.equal(a.intervals.size,1);A.equal(a.metadata().trackId,allOrders[2][6]);
 a.run('state="lobby";soundtrack.startMenu()');A.equal(a.metadata().trackId,-1);A.equal(a.metadata().map,null);
 const timer=[...a.intervals.keys()][0];a.run('soundtrack.startMenu()');A.equal([...a.intervals.keys()][0],timer);
 a.run('state="play";map=7;time=0;soundtrack.start("ambient")');A.equal(a.metadata().map,7);A.equal(a.metadata().trackId,allOrders[7][0]);A.equal(a.metadata().elapsed,0);
 A(a.ramps.some(([level,t])=>level===1.15&&t===3.5));A(a.ramps.some(([level,t])=>level===0&&t===3.5));
 console.log(JSON.stringify({status:'PASS',originalThemes:canonical.length,exactPlayedPhrases:120,originalForest:true,starts:starts.map(i=>canonical[i].name),orders:allOrders,transport:'pause/mute/interruption/boss/late-time/menu/new-run preserved'}));
})().catch(err=>{console.error(err);process.exitCode=1;});
