// Real loaded solo runtime and input events, controlled pagehide/pageshow/
// visibilitychange ordering. No physical iPhone/BFCache engine claim.
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),dir=path.join(root,'tests'),key='grimborn_3d_solo_save_v1';
const h=fs.readFileSync(path.join(dir,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('let capture=false;','let capture=false,saveWrites=0;')
 .replace('setItem:(k,v)=>storage.set(k,v)', `setItem:(k,v)=>{if(k===${JSON.stringify(key)})saveWrites++;storage.set(k,v);}`)
 .replace('return {run,get,storage,','return {run,get,storage,writes:()=>saveWrites,');
const load=new Function('require','__dirname',h+';return load;')(require,dir),a=load(root,[390,844]),r=a.run,g=a.get('game').handlers;
const ev=(id,x=195,y=350)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){}});
function hold(id){g.pointerdown(ev(id));g.pointermove(ev(id,230));A(r(`stick.id===${id}&&mx>.1`));}
function start(){r('main();hero=7;map=0;level=0;start();spawnCD=nextBoss=9999;p.need=1e9;update(.035)');A(r('state==="play"'));}
function hidden(v){r(`document.hidden=${v}`);a.events.visibilitychange({});}
const clear=()=>A(r('stick===null&&mx===0&&my===0&&Object.keys(keys).length===0'));
const pagehide=(persisted=true)=>a.events.pagehide?.({persisted});
const pageshow=(persisted=true)=>a.events.pageshow?.({persisted});
let cases=0;
r('var lifecycleAudio={paused:0,resumed:0};const lifecyclePause=soundtrack.pause,lifecycleResume=soundtrack.resume;soundtrack.pause=()=>{lifecycleAudio.paused++;return lifecyclePause();};soundtrack.resume=()=>{lifecycleAudio.resumed++;return lifecycleResume();};');
// Pagehide can be the only delivered navigation signal. No stored stick or
// run simulation should survive into a cached restored page unpaused.
start();hold(11);a.get('dash').handlers.pointerdown(ev(22));r('update(.035)');A(r('p.dash>0&&Malkar.echo()&&stick.id===11'));const w0=a.writes(),t0=r('time'),d0=r('p.dash'),audio0=r('lifecycleAudio.paused');
pagehide();A.equal(r('state'),'pause','pagehide without a visibility event must pause the held run');clear();A.equal(a.writes(),w0+1);A.equal(r('lifecycleAudio.paused'),audio0+1);A(r('Malkar.echo()'));
pageshow();A.equal(r('state'),'pause');clear();A.equal(a.writes(),w0+1,'restore must not duplicate save');r('update(.5)');A.equal(r('time'),t0);A.equal(r('p.dash'),d0);r('resume()');g.pointermove(ev(11,260));clear();hold(12);cases++;
// Common visibility + pagehide delivery for one navigation, both event orders.
for(const reverse of [false,true]){const before=a.writes(),audio=r('lifecycleAudio.paused');if(reverse){pagehide();hidden(true);}else{hidden(true);pagehide();}A.equal(r('state'),'pause');clear();A.equal(a.writes(),before+1);A.equal(r('lifecycleAudio.paused'),audio+1);hidden(false);pageshow();A.equal(a.writes(),before+1);A.equal(r('state'),'pause');r('resume()');hold(reverse?14:13);cases++;}
// Restored page fallback when pagehide listener was not delivered. The fresh
// initial pageshow does not pause a live game; persisted restoration does.
pageshow(false);A.equal(r('state'),'play');A(r('stick.id===14'));const w1=a.writes();pageshow(true);A.equal(r('state'),'pause');clear();A.equal(a.writes(),w1+1);r('resume()');cases++;
// Menu/offer ownership stays intact when the page is left while an upgrade
// is open. No auto-selecting, no auto-resuming, no stale keyboard or pointer.
hold(15);r('p.xp=p.need;update(.035)');A.equal(r('state'),'upgrade');a.events.keydown({code:'KeyD',preventDefault(){}});A(r('keys.KeyD!==true'),'upgrade must not acquire movement');a.events.keydown({code:'KeyQ',preventDefault(){}});A(r('keys.KeyQ===true'),'other held keyboard state still exercises pagehide clearing');const w2=a.writes(),lv=r('p.lv');pagehide();A.equal(r('state'),'upgrade');clear();A.equal(a.writes(),w2+1);pageshow();A.equal(r('state'),'upgrade');A.equal(a.writes(),w2+1);A.equal(r('p.lv'),lv);r('selectSkill(0);update(.035)');A.equal(r('state'),'play');clear();cases++;
// External profile is never resurrected through the new lifecycle path.
// This models another tab writing a distinct raw profile before event delivery.
const other=JSON.parse(a.storage.get(key));other.gold+=123;a.storage.set(key,JSON.stringify(other));const expected=a.storage.get(key),w3=a.writes();hold(16);pagehide();A.equal(r('state'),'pause');clear();A.equal(r('saveReadState'),'stale');A.equal(a.storage.get(key),expected);A.equal(a.writes(),w3);pageshow();A.equal(r('state'),'pause');A.equal(a.storage.get(key),expected);A.equal(a.writes(),w3);cases++;
console.log({cases,pagehideAndVisibilityDeDuplicated:true,restorationNeverAutoResumes:true,staleProfileProtected:true,physicalIPhone:false});
