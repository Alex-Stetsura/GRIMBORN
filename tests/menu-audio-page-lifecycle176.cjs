/* Native full solo index scripts, modeled WebAudio clock/intervals and delivered
 * menu page lifecycle events. No physical listening, iPhone, or BFCache claim. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv.includes('--baseline');
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('hidden:false};','hidden:audio.hidden};')
 .replace('JSON.stringify({music:false,fps:true})','JSON.stringify({music:audio.music,sfx:audio.sfx,musicVolume:.5,fps:true})')
 .replace('let capture=false;','let capture=false,saveWrites=0;')
 .replace('const ctx=vm.createContext({crypto:','const ctx=vm.createContext({AudioContext:audio.Audio,crypto:')
 .replace('setInterval:()=>0,clearInterval(){}','setInterval:audio.interval,clearInterval:audio.clear')
 .replace('performance:{now:()=>0}','performance:{now:audio.now}')
 .replace('setItem:(k,v)=>storage.set(k,v)', 'setItem:(k,v)=>{if(k==="grimborn_3d_solo_save_v1")saveWrites++;storage.set(k,v)}')
 .replace('return {run,get,storage,','return {writes:()=>saveWrites,run,get,storage,');
const load=new Function('require','__dirname','audio',h+';return load;');
function harness(dims,music=true,sfxEnabled=true,initiallyHidden=false){
 let clock=0,seq=0,notes=[],sfx=[],buffers=0,contexts=[],intervals=new Map(),resumes=0,oldCallbacks=[];
 const param=()=>({value:0,setValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;return this;},exponentialRampToValueAtTime(v,t){A(v>0&&Number.isFinite(t));this.value=v;return this;},linearRampToValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;return this;},setTargetAtTime(v){this.value=v;return this;},cancelScheduledValues(){}});
 const node=(v={})=>Object.assign(v,{connect(next){this.next=next},disconnect(){}});
 class Audio{
  constructor(){this.sampleRate=44100;this.state='running';this.destination={};this.handlers={};this.gains=[];contexts.push(this)}
  get currentTime(){return clock;}
  addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
  change(next){if(this.state!==next){this.state=next;for(const f of this.handlers.statechange||[])f()}}
  resume(){resumes++;this.change('running');return Promise.resolve()}
  createGain(){const g=node({gain:param()});this.gains.push(g);return g}
  createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
  createBiquadFilter(){return node({frequency:param(),Q:param()})}
  createBuffer(c,n){buffers++;const pcm=new Float32Array(n);return {getChannelData(){return pcm}}}
  createOscillator(){let o=node({frequency:param(),type:'sine',start(t){notes.push({f:o.frequency.value,t})},stop(){}});return o}
  createBufferSource(){let o=node({buffer:null,playbackRate:param(),start(at,offset,duration){A(this.buffer,'buffer set');sfx.push({at,offset,duration})},stop(){}});return o}
 }
 const audio={Audio,music,sfx:sfxEnabled,hidden:initiallyHidden,interval(f,ms){intervals.set(++seq,{f,ms});oldCallbacks.push(f);return seq;},clear:id=>intervals.delete(id),now:()=>clock*1000};
 const app=load(require,__dirname,audio)(root,dims),r=app.run;
 const metrics=()=>({timers:intervals.size,notes:notes.length,sfx:sfx.length,context:contexts.length,resumes,buffers,
  music:contexts[0]?.gains.slice(2,4).map(g=>g.gain.value)||[],effects:contexts[0]?.gains[1]?.gain.value??null,track:JSON.parse(r('JSON.stringify(soundtrack.nowPlaying())'))});
 const game=()=>JSON.parse(r('JSON.stringify({state,p,time,save,gold,kills,gameSettings})'));
 const event=(name,args={})=>app.events[name]?.(args);
 const visible=(v)=>{r('document.hidden='+!v);event('visibilitychange');};
 const hide=()=>event('pagehide',{persisted:true}),show=()=>event('pageshow',{persisted:true});
 const advance=(s=1.2)=>{clock+=s;for(const {f} of [...intervals.values()])f()};
 const queued=()=>{clock+=1.2;oldCallbacks.at(-1)?.()};
 const change=next=>contexts[0]?.change(next);
 const menuClick=()=>app.get('menu').handlers.click?.({target:{closest:()=>({disabled:false,classList:{contains:()=>false}})}});
 return {app,r,metrics,game,visible,hide,show,event,advance,queued,change,menuClick,notes};
}
const rows=[];
for(const dims of [[390,844],[844,390]])for(const music of [true,false])for(const sfx of [true,false])for(const reverse of [false,true]){
 const n=harness(dims,music,sfx),r=n.r;
 r('gameSettings.music='+music+';gameSettings.sfx='+sfx+';gameSettings.musicVolume=.5;enterOpening();heroSelect();');
 A.equal(r('state'),'heroes');A.equal(n.metrics().track.mode,'menu');
 n.advance();
 const before=n.metrics(),g0=n.game(),storageBefore=n.app.storage.get('grimborn_3d_solo_save_v1'),w=n.app.writes();
 A.equal(before.timers,music?1:0);
 if(reverse){n.hide();n.visible(false);}else{n.visible(false);n.hide();}
 const hidden=n.metrics(),g1=n.game();
 A.deepEqual(g1,g0);A.equal(n.app.writes(),w+1);
 A.equal(hidden.timers,baseline&&music?1:0);
 if(!baseline){A.deepEqual(hidden.music,[0,0]);A.equal(hidden.effects,0);}
 // Real interval plus an already queued listener, then a late, otherwise
 // harmless actual main() navigation and menu click while obscured.
 n.advance();n.queued();const afterBeat=n.metrics();
 A.equal(afterBeat.notes>hidden.notes,baseline&&music);
 r('main()');A.equal(r('state'),'menu');
 n.advance();const late=n.metrics();A.equal(late.timers,baseline&&music?1:0);
 n.menuClick();const clicked=n.metrics();A.equal(clicked.sfx>late.sfx,baseline&&sfx);
 // A modeled WebAudio interruption can recover before foreground. Its
 // statechange must not resurrect the track or its gain while hidden.
 n.change('interrupted');A.equal(n.metrics().timers,0);
 const preWake=n.metrics();n.event('pointerup',{});const woke=n.metrics();
 A.equal(woke.resumes>preWake.resumes,baseline&&(music||sfx));
 n.change('running');const recoveredHidden=n.metrics();
 A.equal(recoveredHidden.timers,baseline&&music?1:0);
 if(!baseline){A.deepEqual(recoveredHidden.music,[0,0]);A.equal(recoveredHidden.effects,0);A.equal(recoveredHidden.notes,before.notes);}
 n.advance();const hiddenLast=n.metrics();
 // Restoration order is intentionally inverted (persisted pageshow while
 // still hidden must not resume; visible change then restores one timer).
 n.show();A.equal(n.metrics().timers,baseline&&music?1:0);
 n.visible(true);const shown=n.metrics();n.show();n.visible(true);const duplicate=n.metrics();A.deepEqual(duplicate,shown);
 A.equal(shown.timers,music?1:0);A.equal(n.app.writes(),w+1);
 for(let i=0;i<4;i++)n.advance();A.equal(n.metrics().notes>shown.notes,music);
 if(!baseline)A.equal(n.metrics().effects,sfx?.85:0);
 // Actual menu click still works after restored page, and the same saved
 // profile remains; no story/hero progress or unintended start from events.
 const preClick=n.metrics();n.menuClick();A.equal(n.metrics().sfx>preClick.sfx,sfx);A.equal(r('state'),'menu');
 const menuGame=n.game(),menuStorage=n.app.storage.get('grimborn_3d_solo_save_v1');
 // Real ordinary start after restoration; the old live run lifecycle still
 // pauses rather than auto-resuming. No menu track leaks into the run.
 r('start({cinematic:false});');A.equal(r('state'),'play');
 const run=n.metrics();A.equal(run.track.mode,'ambient');A.equal(run.timers,music?1:0);
 n.hide();A.equal(r('state'),'pause');A.equal(n.metrics().timers,0);n.show();
 A.equal(r('state'),'pause');A.equal(n.metrics().timers,0);r('resume()');A.equal(r('state'),'play');A.equal(n.metrics().timers,music?1:0);
 rows.push({kind:'hero-menu-hidden',dims,music,sfx,reverse,before,hidden,afterBeat,late,clicked,recoveredHidden,hiddenLast,shown,game:{before:g0,hidden:g1,menu:menuGame},storage:{before:storageBefore,menu:menuStorage},run:run.track});
}
for(const dims of [[390,844],[844,390]]) {
 // A pagehide-only BFCache cycle, no visibility event, then a late startMenu.
 const n=harness(dims),r=n.r;r('gameSettings.music=true;gameSettings.sfx=true;enterOpening()');n.advance();
 const b=n.metrics(),w=n.app.writes();n.hide();n.hide();const hid=n.metrics();n.queued();const stale=n.metrics();A.equal(stale.notes>hid.notes,baseline);
 A.equal(hid.timers,baseline?1:0);A.equal(n.app.writes(),w+1);
 r('main()');n.show();const visible=n.metrics();n.show();A.deepEqual(n.metrics(),visible);A.equal(visible.timers,1);
 rows.push({kind:'pagehide-only',dims,b,hid,stale,visible});
 // An actual opening button action after pagehide would still create a
 // WebAudio graph in the old transport. Wait until visible to initialize.
 const u=harness(dims,true,true,true),ur=u.r;u.hide();ur('gameSettings.music=true;gameSettings.sfx=true;enterOpening()');
 const pending=u.metrics();A.equal(pending.context,baseline?1:0);A.equal(pending.timers,baseline?1:0);
 u.visible(true);u.show();const started=u.metrics();A.equal(started.context,1);A.equal(started.timers,1);A.equal(ur('state'),'menu');
 rows.push({kind:'late-first-menu',dims,pending,started});
}
console.log(JSON.stringify({physicalIPhone:false,baseline,rows:rows.length,result:rows}));
