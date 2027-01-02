// Lightweight exact-source VM. Real ui upgrade(), resume(), pause(), input
// event handlers and audio transport, deliberate WebAudio/DOM stubs. No iPhone,
// no native raster/performance claim. Both baseline+candidate independent.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const baselineRoot=process.argv[3]?path.resolve(process.argv[3]):null;
const read=(f,from=root)=>fs.readFileSync(path.join(from,'src',f),'utf8');
const ui=read('ui.js');
function slice(name,next){const s=ui.indexOf('function '+name+'('),e=ui.indexOf('\nfunction '+next+'(',s+1);A(s>=0&&e>s);return ui.slice(s,e);}
const realUi=[slice('upgrade','rankFlash'),slice('pause','pauseTab'),slice('resume','malkarGallery')].join('\n');
const candInput=read('input.js'),candAudio=read('audio.js');
const baseInput=baselineRoot?read('input.js',baselineRoot):candInput,baseAudio=baselineRoot?read('audio.js',baselineRoot):candAudio;
const modes=baselineRoot?[false,true]:[true];
function harness(inputFix,audioFix,music,sfx){
 let clock=0,seq=0,intervals=new Map(),notes=[],sfxStarts=[],constructed=[],pauseCount=0,resumeCount=0;
 let events={},docEvents={};
 const bind=(map,k,f)=>(map[k]??=[]).push(f),dispatch=(map,k,e={})=>{for(const f of map[k]||[])f(e)};
 const param=()=>({value:0,setValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;return this;},exponentialRampToValueAtTime(v,t){A(v>0&&Number.isFinite(t));this.value=v;return this;},linearRampToValueAtTime(v,t){A(Number.isFinite(v+t));this.value=v;return this;},setTargetAtTime(v,t){this.value=v;return this;},cancelScheduledValues(){}});
 function node(v={}){return Object.assign(v,{connect(next){this.next=next},disconnect(){}});}
 class Audio{
  constructor(){this.sampleRate=44100;this.state='running';this.destination={};this.handlers={};constructed.push(this)}
  get currentTime(){return clock;}
  addEventListener(k,f){bind(this.handlers,k,f)}
  interrupt(){this.state='interrupted';dispatch(this.handlers,'statechange');}
  resume(){if(this.state!=='running'){this.state='running';dispatch(this.handlers,'statechange')}return Promise.resolve()}
  createGain(){return node({gain:param()})}
  createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
  createBiquadFilter(){return node({frequency:param(),Q:param()})}
  createBuffer(c,n){const pcm=new Float32Array(n);return {getChannelData(){return pcm}}}
  createOscillator(){const o=node({frequency:param(),type:'sine',start(t){notes.push({t,f:o.frequency.value})},stop(){}});return o}
  createBufferSource(){let o=node({buffer:null,playbackRate:param(),start(at,offset,duration){A(this.buffer,'buffer set');sfxStarts.push({at,offset,duration})},stop(){}});return o}
 }
 const document={hidden:false,addEventListener(k,f){bind(docEvents,k,f)}};
 const fake=(id)=>({id,handlers:{},classList:{add(){},remove(){}},addEventListener(k,f){bind(this.handlers,k,f)}});
 const els=Object.fromEntries(['game','dash','ultimate','pause','menu'].map(id=>[id,fake(id)]));
 const box=vm.createContext({document,performance:{now:()=>clock*1000},AudioContext:Audio,gameSettings:{music,sfx,musicVolume:.5},addEventListener:(k,f)=>bind(events,k,f),setInterval:(f,ms)=>{intervals.set(++seq,{f,ms});return seq;},clearInterval:k=>intervals.delete(k),setTimeout:()=>1,clearTimeout(){},Date});box.window=box;box.$=id=>els[id];box.canvas=els.game;
 const r=s=>vm.runInContext(s,box);
 r(`let p={x:0,y:0,burst:0,lv:1},hero=0,state="play",time=0,map=0,enemies=[],stick=null,mx=0,my=0,keys={};let stores=0,selected=0,reviews=0,menus=0,flashes=0;
  const Atlas={full:false};function store(){stores++}function dash(){}function ultimate(){}function sideQuestInteraction(){}function skipRunIntroduction(){}function pauseTab(){menus++}
  function rollRunUpgradeChoices(){return [["Урон","+",()=>{selected++},null,{category:"stat"}]];}function rankPanel(){return "actual-upgrade-panel";}
  function panel(html){menus++;}function rankFlash(){flashes++}window.DeathReview={upgradeCommitted(){reviews++}};`);
 r(read('events.js'));r(audioFix?candAudio:baseAudio);r(realUi);r(inputFix?candInput:baseInput);
 r(`const rawPause=soundtrack.pause,rawResume=soundtrack.resume; soundtrack.pause=()=>{window.onPause();return rawPause()};soundtrack.resume=()=>{window.onResume();return rawResume()};`);
 box.onPause=()=>pauseCount++;box.onResume=()=>resumeCount++;
 r('soundtrack.start("ambient")');
 function advance(s,execute=true){clock+=s;if(execute)for(const {f} of [...intervals.values()])f()}
 function snapshot(){return {timer:[...intervals.keys()],note:notes.length,sfx:sfxStarts.length,stores:r('stores'),selected:r('selected'),reviews:r('reviews'),state:r('state'),time:r('time'),pauseCount,resumeCount,track:r('JSON.stringify(soundtrack.nowPlaying())')}}
 function visible(v){document.hidden=!v;dispatch(docEvents,'visibilitychange');}
 return {r,box,advance,snapshot,visible,hide:()=>dispatch(events,'pagehide',{persisted:true}),show:()=>dispatch(events,'pageshow',{persisted:true}),interrupt:()=>constructed[0].interrupt(),gesture:()=>dispatch(events,'pointerup',{}),notes,sfxStarts};
}
const rows=[];
for(const music of [true,false])for(const sfx of [true,false])for(const inputFix of modes)for(const audioFix of modes){
 for(const visibilityFirst of [true,false]){
  const h=harness(inputFix,audioFix,music,sfx);const pre=h.snapshot();A.equal(pre.timer.length,music?1:0);
  h.r('time=4;soundtrack.updateScene(0);upgrade()');const up=h.snapshot();A.equal(up.state,'upgrade');A.deepEqual(up.timer,pre.timer,'visible upgrade preserves authored score until user selects');
  h.advance(.4,false);
  if(visibilityFirst){h.visible(false);h.hide()}else{h.hide();h.visible(false)}
  const hidden=h.snapshot();A.equal(hidden.state,'upgrade');A.equal(hidden.stores,1);A.equal(hidden.pauseCount,inputFix?1:0);A.equal(hidden.timer.length,inputFix?0:music?1:0);
  h.advance(1.2);h.r('soundtrack.playSfx("arrow")');const hiddenLater=h.snapshot();
  A.equal(hiddenLater.note>hidden.note,!!(!inputFix&&music),'baseline emits a musical beat in hidden upgrade, fixed cannot');
  A.equal(hiddenLater.sfx>hidden.sfx,!!(!inputFix&&sfx),'hidden paused transport blocks a controlled combat cue');
  A.equal(hiddenLater.time,4);A.equal(JSON.parse(hiddenLater.track).elapsed,4);A.equal(hiddenLater.stores,1);
  h.visible(true);h.show();const shown=h.snapshot();A.equal(shown.state,'upgrade');A.equal(shown.stores,1);A.equal(shown.resumeCount,0);A.equal(shown.timer.length,inputFix?0:music?1:0);
  h.r('selectSkill(0);selectSkill(0)');const selected=h.snapshot();A.equal(selected.state,'play');A.equal(selected.selected,1);A.equal(selected.reviews,1);A.equal(selected.resumeCount,1);A.equal(selected.timer.length,music?1:0);A.equal(selected.stores,1);A.equal(selected.time,4);
  for(let beat=0;beat<4;beat++)h.advance(.92);h.r('soundtrack.playSfx("arrow")');const next=h.snapshot();A.equal(next.sfx>selected.sfx,sfx);A.equal(next.note>selected.note,music);
  rows.push({kind:'hidden-upgrade',music,sfx,inputFix,audioFix,visibilityFirst,hidden,hiddenLater,shown,selected});
 }
 // Visible accepted card: existing beat cadence must remain when healthy.
 const h=harness(inputFix,audioFix,music,sfx);h.r('time=4;soundtrack.updateScene(0);upgrade()');const up=h.snapshot();h.advance(.35,false);h.r('selectSkill(0);selectSkill(0)');const selected=h.snapshot();
 A.equal(selected.state,'play');A.equal(selected.selected,1);A.equal(selected.reviews,1);A.equal(selected.resumeCount,1);A.equal(selected.time,4);A.equal(selected.timer.length,music?1:0);
 A.equal(selected.note>up.note,!!(music&&!audioFix));if(music&&audioFix)A.deepEqual(selected.timer,up.timer,'healthy live beat timer preserved');if(music&&!audioFix)A.notDeepEqual(selected.timer,up.timer,'baseline restarts timer and inserts immediate beat');
 rows.push({kind:'visible-upgrade',music,sfx,inputFix,audioFix,up,selected});
 // A genuine pause must still stop then restart one music timer (not reuse a stale one).
 h.r('pause()');const paused=h.snapshot();A.equal(paused.state,'pause');A.equal(paused.timer.length,0);h.advance(.9,false);h.r('resume()');const resumed=h.snapshot();A.equal(resumed.state,'play');A.equal(resumed.timer.length,music?1:0);if(music)A.notDeepEqual(resumed.timer,selected.timer);A.equal(resumed.resumeCount,2);
 h.advance(2);h.r('soundtrack.playSfx("arrow")');A.equal(h.snapshot().sfx>resumed.sfx,sfx);
 // Interruption while visible upgrade then actual choice must recover, with saved mutes observed.
 h.r('upgrade()');h.interrupt();A.equal(h.snapshot().timer.length,0);h.gesture();h.r('selectSkill(0)');const recovered=h.snapshot();A.equal(recovered.timer.length,music?1:0);A.equal(recovered.selected,2);A.equal(recovered.state,'play');h.advance(2);h.r('soundtrack.playSfx("arrow")');A.equal(h.snapshot().sfx>recovered.sfx,sfx);
 rows.push({kind:'real-pause-and-interruption',music,sfx,inputFix,audioFix,paused,resumed,recovered});
 // Menu transport later gained its own foreground-only lifecycle, without
 // changing whether the game invokes the ordinary pause/resume UI.
 const m=harness(inputFix,audioFix,music,sfx);m.r('state="menu";soundtrack.startMenu()');const menu=m.snapshot();m.visible(false);m.hide();const menuHidden=m.snapshot();const menuFix=(audioFix?candAudio:baseAudio).includes('function suspendMenuPage');if(menuFix)A.equal(menuHidden.timer.length,0);else A.deepEqual(menuHidden.timer,menu.timer);A.equal(menuHidden.pauseCount,0);A.equal(menuHidden.stores,1);m.visible(true);m.show();A.equal(m.snapshot().state,'menu');A.equal(m.snapshot().timer.length,menu.timer.length);
 rows.push({kind:'non-upgrade-menu',music,sfx,inputFix,audioFix,menu,menuHidden});
 // Safari may suspend the graph while a hidden upgrade is open. The user
 // gesture primes it but the fixed transport stays paused until real choice.
 const ih=harness(inputFix,audioFix,music,sfx);ih.r('time=4;soundtrack.updateScene(0);upgrade()');ih.hide();ih.visible(false);ih.interrupt();A.equal(ih.snapshot().timer.length,0);ih.visible(true);ih.show();ih.gesture();const beforeChoice=ih.snapshot();A.equal(beforeChoice.state,'upgrade');A.equal(beforeChoice.selected,0);A.equal(beforeChoice.resumeCount,0);A.equal(beforeChoice.timer.length,inputFix?0:music?1:0);
 ih.r('selectSkill(0);selectSkill(0)');const afterChoice=ih.snapshot();A.equal(afterChoice.state,'play');A.equal(afterChoice.selected,1);A.equal(afterChoice.reviews,1);A.equal(afterChoice.stores,1);A.equal(afterChoice.timer.length,music?1:0);A.equal(afterChoice.resumeCount,1);
 rows.push({kind:'hidden-interruption',music,sfx,inputFix,audioFix,beforeChoice,afterChoice});
 // Navigation with pagehide only and no visibilitychange: paused panel
 // remains in place and retains one save/one accepted upgrade choice.
 const ph=harness(inputFix,audioFix,music,sfx);ph.r('upgrade()');ph.hide();const pageHidden=ph.snapshot();A.equal(pageHidden.timer.length,inputFix?0:music?1:0);ph.show();A.equal(ph.snapshot().state,'upgrade');A.equal(ph.snapshot().stores,1);A.equal(ph.snapshot().resumeCount,0);ph.r('selectSkill(0)');A.equal(ph.snapshot().selected,1);
 rows.push({kind:'pagehide-only-upgrade',music,sfx,inputFix,audioFix,pageHidden,selected:ph.snapshot()});
 // Ordinary active gameplay still goes to real pause, not an upgrade.
 const gp=harness(inputFix,audioFix,music,sfx);gp.hide();gp.visible(false);const gameplay=gp.snapshot();A.equal(gameplay.state,'pause');A.equal(gameplay.timer.length,0);A.equal(gameplay.pauseCount,1);A.equal(gameplay.stores,1);gp.visible(true);gp.show();A.equal(gp.snapshot().state,'pause');gp.r('resume()');A.equal(gp.snapshot().timer.length,music?1:0);
 rows.push({kind:'active-play-pagehide',music,sfx,inputFix,audioFix,gameplay,resumed:gp.snapshot()});
}
// An already-playing transport still honors a saved mute on resume.
for(const audioFix of modes){
 const h=harness(true,audioFix,true,true);h.r('upgrade();gameSettings.music=false;gameSettings.sfx=false;selectSkill(0)');const muted=h.snapshot();A.equal(muted.timer.length,0);h.advance(2);h.r('soundtrack.playSfx("arrow")');A.equal(h.snapshot().note,muted.note);A.equal(h.snapshot().sfx,muted.sfx);rows.push({kind:'saved-mute-at-resume',audioFix,muted,after:h.snapshot()});
}
const select=(kind,a,b)=>rows.find(r=>r.kind===kind&&r.music&&r.sfx&&r.inputFix===a&&r.audioFix===b);
const before=baselineRoot?select('hidden-upgrade',false,false):null,after=select('hidden-upgrade',true,true);
const visibleBefore=baselineRoot?select('visible-upgrade',false,false):null,visibleAfter=select('visible-upgrade',true,true);
const brief=h=>h?{timer:h.hidden.timer.length,hiddenBeatDelta:h.hiddenLater.note-h.hidden.note,hiddenSfxDelta:h.hiddenLater.sfx-h.hidden.sfx,saves:h.shown.stores,restoreState:h.shown.state,restoreResumes:h.shown.resumeCount,actualChoice:h.selected.selected}:null;
const beat=v=>v?{oldTimer:v.up.timer,newTimer:v.selected.timer,extraNotes:v.selected.note-v.up.note}:null;
console.log(JSON.stringify({status:'PASS',rows:rows.length,baselineHidden:brief(before),candidateHidden:brief(after),baselineVisible:beat(visibleBefore),candidateVisible:beat(visibleAfter),physicalIPhone:false}));
if(process.env.GB_UPGRADE_AUDIO_PROOF)fs.writeFileSync(process.env.GB_UPGRADE_AUDIO_PROOF,JSON.stringify(rows,null,2));
