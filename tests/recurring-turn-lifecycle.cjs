/* One genuine setup for every one-off turn, reuses the native phase fixtures;
   pauses the actual frame loop, resumes and interrupts via real game start.
   No synthetic boss start/end emission and no device FPS claim. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const groups=[
 ['recurring-feast.cjs',[11],true],['recurring-seal-gate.cjs',[6],true],
 ['recurring-boss-shifts.cjs',[5,8,22]],['recurring-boss-pressures.cjs',[1,9,10]],['recurring-late-turns.cjs',[25,29,37]],
 ['recurring-distinct-turns.cjs',[2,3,21]],['recurring-siege-shell.cjs',[26,30]],['crypt-recurring-turns.cjs',[33,34,38]]
];
const snapshot=`JSON.stringify({time,anim,hp:p.hp,px:p.x,py:p.y,sp:p.speed,bossX:b.x,bossY:b.y,bossHP:b.hp,bossPhase:b.phase,active:!!RecurringTurnBusy(),starts:starts.length,ends:ends.length,kills,gold,
 stage:[b.feastState,b.sealGateState,b.recurringShiftState,b.recurringPressureState,b.lateTurnState,b.siegeShellState,b.distinctTurnState,b.cryptTurnState],obstacles:CryptRecurringTurns.obstacles().map(o=>[o.x,o.y,o.w,o.h])})`;
for(const [file,ids,single] of groups){
 const header=fs.readFileSync(path.join(__dirname,file),'utf8').split('for(const hz of [22,60])')[0];const setup=new Function('require','__dirname',header+';return setup;')(require,__dirname);
 for(const id of ids){const make=()=>single?setup(false):setup(id,false);
  let a=make(),r=a.run;
  r('trigger(1/60)');A(r('starts.length===1&&RecurringTurnBusy()'),`${file}:${id} real phase start`);
  r('pause()');A.equal(r('state'),'pause');const paused=r(snapshot),save=a.storage.get('grimborn_3d_solo_save_v1');
  // 3 seconds of real animation-frame timestamps; no advancing phase timers,
  // no motion, no repeated reward, no stale warning on orientation-independent update.
  r('for(let i=1;i<=180;i++)loop(i*1000/60)');A.equal(r(snapshot),paused,`${file}:${id} paused state`);A.equal(a.storage.get('grimborn_3d_solo_save_v1'),save);
  r('resume()');A.equal(r('state'),'play');r('loop(3017)');A(r('time>540&&starts.length===1&&RecurringTurnBusy()'),`${file}:${id} resumed`);
  r('pause();main();hero=2;start({cinematic:false})');A(r('state==="play"&&!RecurringTurnBusy()&&CryptRecurringTurns.obstacles().length===0&&enemies.length===0&&kills===0&&gold===0&&time===0&&!GuardianFieldNotes.recurringRecords()["chain"]'),`${file}:${id} real new run cleanup`);
  A.equal(a.storage.get('grimborn_3d_solo_save_v1'),save,`${file}:${id} aborted turn no permanent gain`);
  console.log('PASS',id,'real paused frames, exact phase/timer state, resume and restart cleanup');
 }
}
