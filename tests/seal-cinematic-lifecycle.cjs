/* Actual solo index and native game callbacks with deterministic DOM/canvas,
   saved reward and controlled visibility/pagehide ordering. No physical
   iPhone or browser BFCache timing claim. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const key='grimborn_3d_solo_save_v1',settings='grimborn_3d_solo_settings_v1';
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('let capture=false;','let capture=false,nowValue=0,saveWrites=0;')
 .replace('performance:{now:()=>0}','performance:{now:()=>nowValue}')
 .replace('setItem:(k,v)=>storage.set(k,v)', 'setItem:(k,v)=>{if(k==="grimborn_3d_solo_save_v1")saveWrites++;storage.set(k,v);}')
 .replace('return {run,get,storage,','return {run,get,storage,setNow:v=>nowValue=v,writes:()=>saveWrites,');
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const rows=[],controls=[];
function suite(dir,view,old){
 const a=load(dir,view),r=a.run,get=a.get;
 let now=0;
 function setNow(t){now=t;a.setNow(t);}
 function frame(t){setNow(t);A.equal(a.frames.length,1);a.frames.shift()(t);}
 function hide(){r('document.hidden=true');a.events.visibilitychange({});}
 function visible(){r('document.hidden=false');a.events.visibilitychange({});}
 function ph(){a.events.pagehide({persisted:true});}
 function ps(){a.events.pageshow({persisted:true});}
 function stage(){
  return {active:r('GuardianCinematic.active'),stage:r('GuardianCinematic.details?.stage??null'),title:get('gcCaptionTitle').textContent,caption:get('gcCaptionText').textContent,route:get('gcRoute').textContent,progress:get('gcProgress').style.width,hidden:get('guardianCinematic').classList.contains('hidden')};
 }
 const critical=()=>r('JSON.stringify({state,time,p,save,kills,gold,guardian:guardianRun.defeated})');
 function startVictory(m){
  r('GuardianCinematic.skip();StoryUI.skip();main();save.forest=true;save.ashlands=true;save.campaign.unlocked.fill(true);save.campaign.cleared['+m+']=false;map='+m+';hero=0;level=0;start();time=1800;nextBoss=1800;gold=100;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);if(guardianRun.arm&&!guardianRun.arm.dead)hit(guardianRun.arm,1e9);completeGuardianVictory()');
  A.equal(r('GuardianCinematic.active'),'seal');
  A.equal(JSON.parse(a.storage.get(key)).campaign.cleared[m],true);
 }
 // Test the actual main-loop path including no RAF and queued hidden RAF.
 for(const [kind,m,phase,callbacks] of [['visibility-only',0,1,false],['pagehide-only',1,1,true],['visibility-pagehide',3,2,true],['pagehide-visibility',7,2,false]]){
  const origin=now+1000;startVictory(m);frame(origin);frame(origin+(phase===1?2000:3700));
  const pre=stage(),saved=critical(),stored=a.storage.get(key),prefs=a.storage.get(settings),writes=a.writes();
  A.equal(pre.stage,phase);A.equal(pre.active,'seal');
  if(kind.startsWith('visibility'))hide();if(kind.includes('pagehide'))ph();if(kind==='pagehide-visibility')hide();
  const suspendedAt=now;
  if(callbacks){frame(now+1200);if(!old)A.deepEqual(stage(),pre);frame(suspendedAt+10000);}
  else setNow(suspendedAt+10000);
  const hidden=stage();if(!old)A.deepEqual(hidden,pre);
  if(kind.includes('visibility'))visible();if(kind.includes('pagehide'))ps();
  const afterRestore=stage();
  if(!old)A.deepEqual(afterRestore,pre);
  frame(now);
  const firstFrame=stage();
  if(old)A.equal(firstFrame.active,null,'old timed overlay consumed in background');
  else {A.deepEqual(firstFrame,pre,'first resumed frame has exact visible stage and progress');frame(now+500);A.equal(stage().active,'seal');A(parseFloat(stage().progress)>parseFloat(pre.progress),'remaining scene progresses when visible');frame(now+9000);A.equal(stage().active,null,'natural completion eventually releases overlay');}
  A.equal(critical(),saved);A.equal(a.storage.get(key),stored);A.equal(a.storage.get(settings),prefs);A.equal(a.writes(),writes+1,'same one ordinary suspension write');
  rows.push({view,variant:old?'before':'after',kind,pre,hidden,firstFrame,settlement:digest(saved),storage:digest(stored),writes:a.writes()-writes});
 }
 // Natural timing and drawing commands: no suspension, same staged
 // captions, progress, actual draw path and explicit skip at every view.
 {
  const origin=now+1000;startVictory(0);const saved=critical(),stored=a.storage.get(key);
  const samples=[];for(const dt of [0,500,1600,2000,3400,4200,6550,8400,8600]){
   const hash=digest(a.capture(()=>frame(origin+dt)));samples.push({dt,...stage(),hash});
  }
  A.equal(samples.at(-1).active,null);A.equal(critical(),saved);A.equal(a.storage.get(key),stored);
  controls.push({view,variant:old?'before':'after',samples,settlement:digest(saved)});
 }
 {
  const origin=now+1000;startVictory(0);frame(origin);frame(origin+1200);
  const pre=stage(),saved=critical();a.events.pageshow({persisted:false});frame(origin+1700);A.equal(stage().stage,1);
  A.equal(r('GuardianCinematic.skip()'),true);A.equal(r('GuardianCinematic.skip()'),false);A.equal(critical(),saved);
  controls.push({view,variant:old?'before':'after',freshPage:pre,skip:stage(),settlement:digest(saved)});
 }
 // Same dialogue path/actor typing after explicit skip; no automatic
 // story choice, save mutation or battle clock change due to the fix.
 {
  r('GuardianCinematic.skip();StoryUI.skip();main();delete save.story.seen["m0-arrival"];CampaignStory.emitScene("m0-arrival","solo","qa")');
  A.equal(r('StoryUI.active'),'m0-arrival');const saved=critical(),stored=a.storage.get(key),origin=now+1000;
  frame(origin);frame(origin+500);
  const first={line:get('storyTyped').textContent,detail:JSON.parse(r('JSON.stringify(GuardianCinematic.dialogueDetails)'))};
  frame(origin+2500);
  A.equal(critical(),saved);A.equal(a.storage.get(key),stored);controls.push({view,variant:old?'before':'after',dialogue:first,final:get('storyTyped').textContent,settlement:digest(saved)});
  r('StoryUI.skip()');
 }
 // Fresh overlay hidden before first paint, persisted restore delivered
 // while still obscured, then a second distinct suspension of the same
 // scene. Candidate-only controls exercise freeze ownership and resets.
 if(!old){
  const origin=now+1000;startVictory(4);setNow(origin);
  const saved=critical(),stored=a.storage.get(key),prefs=a.storage.get(settings),writes=a.writes(),pre=stage();
  hide();ph();frame(origin+10000);A.deepEqual(stage(),pre);
  ps();frame(origin+10100);A.deepEqual(stage(),pre,'pageshow while hidden must not resume');
  visible();frame(origin+10200);A.equal(stage().active,'seal');A.equal(stage().progress,'0%');
  frame(origin+12200);const middle=stage();A.equal(middle.stage,1);A.equal(parseFloat(middle.progress),parseFloat('23.255813953488374%'));
  // Duplicate pagehide and visibility notifications are one interval.
  ph();hide();ph();frame(origin+22200);A.deepEqual(stage(),middle);
  visible();ps();ps();frame(origin+22200);A.deepEqual(stage(),middle);
  frame(origin+22800);A(parseFloat(stage().progress)>parseFloat(middle.progress));
  A.equal(r('GuardianCinematic.skip()'),true);A.equal(critical(),saved);A.equal(a.storage.get(key),stored);A.equal(a.storage.get(settings),prefs);A.equal(a.writes(),writes+2);
  rows.push({view,variant:'candidate-only',kind:'before-first-frame-then-repeat',pre,middle,afterSkip:stage(),settlement:digest(saved),storage:digest(stored),writes:a.writes()-writes});
 }
}
for(const v of [[390,844],[844,390]]){if(before)suite(before,v,true);suite(root,v,false);global.gc?.();}
if(before){
 const bs=rows.filter(q=>q.variant==='before'),as=rows.filter(q=>q.variant==='after');
 for(let i=0;i<bs.length;i++){for(const k of ['view','kind','pre','settlement','storage','writes'])A.deepEqual(bs[i][k],as[i][k],k);}
 const old=controls.filter(q=>q.variant==='before').map(({variant,...row})=>row),updated=controls.filter(q=>q.variant==='after').map(({variant,...row})=>row);
 A.deepEqual(old,updated,'uninterrupted cinematic, explicit skip and normal dialogue exact');
}
console.log(JSON.stringify({physicalIPhone:false,paired:!!before,rows:rows.length,controls:controls.length,records:rows,uninterrupted:controls},null,2));
