/* Native source cover audit: a legal 10-unit post-lock sidestep takes cover
 * behind a real map-4 wall corner while still geometrically within a wide
 * bolt strip. Start/spawn, walk, warning, contact, and clocks are native;
 * positions and time are controlled, not an organic full-run replay. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||null;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const rows=[];
const cases=[];
for(const type of ['ordinary','recurring','guardian'])for(const mode of ['stand','outside','earlyCover','corner','return'])cases.push({type,phase:1,mode});
for(const type of ['recurring','guardian'])for(const phase of [2,3])for(const mode of ['stand','corner'])cases.push({type,phase,mode});
function install(a){a.run(`var e,wall,dt,actualType,phase,mode,damageLog=[],warnings=[],casts=[],walk=[],pathLog=[];
 const attackKind=()=>actualType==='ordinary'?'night-siegeBolt':'boss-special';
 const active=()=>actualType==='ordinary'?e.nightActive:e.specialActive;
 const warning=()=>actualType==='ordinary'?e.nightWarn:e.warn;
 const zones=()=>actualType==='ordinary'?e.nightZones:e.specialZones;
 const progress=()=>actualType==='ordinary'?e.nightElapsed:e.specialElapsed;
 const origin=()=>actualType==='ordinary'?{x:e.nightOX,y:e.nightOY}:{x:e.specialOX,y:e.specialOY};
 const isHit=()=>actualType==='ordinary'?e.nightHit:e.specialHit;
 GameEvents.on('player:hurt',ev=>{if(e&&ev.kind===attackKind()&&ev.sourceType===e.type){const o=origin();damageLog.push({damage:ev.appliedDamage,x:p.x,y:p.y,hp:ev.hpAfter,from:o,progress:progress(),cover:!!LocationGeometry.projectileBlock(map,o.x,o.y,p.x-o.x,p.y-o.y,1),cover0:!!LocationGeometry.projectileBlock(map,o.x,o.y,p.x-o.x,p.y-o.y,0),inside:zones().map(q=>({shape:q.shape,t:q.t,d:q.d,active:q.t<=progress()+dt+1e-8&&q.t+q.d>=progress()-1e-8,inside:insideBossZone(q,p.x,p.y),clear:!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)})),invAfter:p.inv});}});
 GameEvents.on('enemy:attack',o=>{if(o===e&&actualType==='ordinary'){if(o.attackKind==='night-siegeBolt-warn')warnings.push(time);if(o.attackKind==='night-siegeBolt')casts.push(time);}});
 GameEvents.on('boss:warn',o=>{if(o===e&&actualType!=='ordinary')warnings.push(time);});
 GameEvents.on('boss:attack',o=>{if(o===e&&actualType!=='ordinary')casts.push(time);});
 function step(){time+=dt;updatePlayer(dt);updateEnemies(dt);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player entered terrain');pathLog.push({x:p.x,y:p.y,e:[e.x,e.y],warn:warning(),active:active(),progress:progress()});}
 function walkTo(at){let i=0;while(dist(p,at)>.001&&i++<80){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy),frac=Math.min(1,n/(p.speed*dt)),from={x:p.x,y:p.y};mx=dx/n*frac;my=dy/n*frac;step();if(LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,12))throw Error('unwalkable movement');}mx=my=0;if(dist(p,at)>.001)throw Error('fixture did not reach target');walk.push({x:p.x,y:p.y,warn:warning(),cover:!!LocationGeometry.projectileBlock(map,origin().x,origin().y,p.x-origin().x,p.y-origin().y,1)});}
 `);}
for(const viewport of [[390,844],[844,390]])for(const hz of [22,60]){
 const old=new Map();for(const [version,dir] of [...(before?[['baseline',before]]:[]),['candidate',root]]){
  const a=load(dir,viewport),r=a.run;install(a);
  for(const item of cases){const {type,phase,mode}=item;const key=type+phase+mode;a.resetSeed();
   r(`actualType=${JSON.stringify(type)};phase=${phase};mode=${JSON.stringify(mode)};dt=1/${hz};main();map=4;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=actualType==='guardian'?1800:actualType==='recurring'?600:360;
    p.x=1173;p.y=1138;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;
    wall=LocationGeometry.cell(4,1,1).blocks.find(q=>q.kind==='fortWall');if(wall.x!==950||wall.y!==1087||wall.w!==168||wall.h!==38)throw Error('fixture wall drift');
    if(mode==='earlyCover'){p.x=1030;p.y=1165;}
    if(actualType==='recurring'){bossSpawnCount=1;spawn(true);e=boss;}
    else if(actualType==='guardian')e=spawnFinalGuardian();else{spawn(false,26);e=enemies[0];}
    Object.assign(e,mode==='earlyCover'?{x:1030,y:1040}:{x:1048,y:1017},{nightCD:0,attack:0,guardianAttackSerial:0});
    if(actualType!=='ordinary'){e.phase=phase;e.hp=e.max*(phase===1?1:phase===2?.55:.25);}
    damageLog=[];warnings=[];casts=[];walk=[];pathLog=[];var startSave=JSON.stringify(save),startEconomy=JSON.stringify({gold,kills,gems:gems.length}),hp0=p.hp;
    var startState={p:[p.x,p.y],e:[e.x,e.y,e.hp,e.damage,e.speed],mode,phase};
    step();if(warning()<=0||warnings.length!==1)throw Error('no real warning '+actualType+' '+mode);
    var orig=origin(),kind=actualType==='ordinary'?e.nightKind:e.specialKind;var startWarn=warning();if(!['siegeBolt','guardianFortress'].includes(kind))throw Error('wrong native special '+kind);
    while(warning()>.48)step();var locked=JSON.stringify(zones()),lock=warning(),lockP={x:p.x,y:p.y},lockClear=!LocationGeometry.projectileBlock(map,orig.x,orig.y,p.x-orig.x,p.y-orig.y,1);
    if(mode==='corner'||mode==='return'){walkTo({x:1163,y:1138});if(mode==='return')walkTo({x:1173,y:1138});}
    if(mode==='outside')walkTo({x:1195,y:1116});
    var actualCover=!!LocationGeometry.projectileBlock(map,orig.x,orig.y,p.x-orig.x,p.y-orig.y,1),lockedAtEnd=JSON.stringify(zones())===locked,playerInLock=zones().some(q=>insideBossZone(q,p.x,p.y)),legalEnd=[p.x,p.y],fullWarn=warning();
    if(!lockedAtEnd||fullWarn<=0||p.burst!==0||p.inv>0)throw Error('invalid locked walk');
   `);
   // Actual native renderer draw command stream for the unchanged locked warning.
   const warningDraw=a.capture(()=>r(type==='ordinary'?'NightVisuals.warnings(e)':'bossSpecialShape(e,.85,false)'));
   r(`var limit=0;while((warning()>0||active()>0&&progress()<.32)&&limit++<300)step();if(!(active()>0))throw Error('active draw fixture missing');`);
   const activeDraw=a.capture(()=>r(type==='ordinary'?'NightVisuals.warnings(e)':'bossSpecialShape(e,.85,true)'));
   r(`while((warning()>0||active()>0)&&limit++<300)step();if(limit>=300)throw Error('attack did not complete');
    var result={actualType,phase,mode,startState,kind,orig,startWarn,lock,lockP,lockClear,walk,actualCover,lockedAtEnd,playerInLock,legalEnd,fullWarn,damageLog,warnings,casts,pathLog,hp0,hp:p.hp,hit:isHit(),zones:zones(),p:[p.x,p.y,p.burst,p.dash],e:[e.x,e.y,e.hp,e.damage,e.speed,e.dead],saveSame:startSave===JSON.stringify(save),economySame:startEconomy===JSON.stringify({gold,kills,gems:gems.length}),arena:GuardianArena.active(),rng:Math.random()};`);
   const row=JSON.parse(r('JSON.stringify(result)'));row.warningDraw=warningDraw;row.activeDraw=activeDraw;
   A(row.saveSame&&row.economySame&&!row.e[5]&&row.warnings.length===1&&row.casts.length===1,key+': economy and actual warning/cast');
   if(mode==='corner')A(row.actualCover&&row.playerInLock&&row.lockClear&&row.walk.length===1&&row.walk[0].cover&&row.legalEnd[0]===1163,key+': actual locked 10-unit native cover path');
   if(mode==='earlyCover')A(row.actualCover&&!row.lockClear,key+': direct covered initial fixture');
   if(mode==='stand'||mode==='return')A(!row.actualCover&&row.playerInLock,key+': uncovered stationary/return within original lane');
   if(mode==='outside')A(!row.actualCover&&!row.playerInLock,key+': legal uncovered sidestep outside all strips');
   if(version==='baseline')old.set(key,row);
   else if(before){
    const base=old.get(key);if(mode!=='corner'||type==='guardian'&&phase===2)A.deepEqual(row,base,key+': unrelated case / already-clear overhead exact');
    else {
     const omit=new Set(['damageLog','hp','hit','rng']);
     A.deepEqual(Object.fromEntries(Object.entries(row).filter(([k])=>!omit.has(k))),Object.fromEntries(Object.entries(base).filter(([k])=>!omit.has(k))),key+': exact physical path/timing/zones/warning draw/economy/rewards/stats');
     A(base.damageLog.length===1&&base.damageLog[0].cover&&base.damageLog[0].cover0&&base.damageLog[0].inside.some(q=>q.shape==='strip'&&q.inside&&q.active),key+': confirmed baseline through intact wall');
     if(phase===1)A(row.damageLog.length===0&&!row.hit&&row.hp===row.hp0,key+': no physical damage through wall');
     else {A(row.damageLog.length===1&&row.hit&&row.damageLog[0].damage===base.damageLog[0].damage,key+': overhead discs still deal original damage');A(row.damageLog[0].progress>base.damageLog[0].progress&&!row.damageLog[0].inside.some(q=>q.shape==='strip'&&q.inside&&q.active)&&row.damageLog[0].inside.some(q=>q.shape==='disc'&&q.inside&&q.active),key+': now only falling disc actual hit, not bow through wall');}
    }
   }
   if(version==='candidate'&&mode==='corner'){if(phase===1)A(row.damageLog.length===0&&!row.hit&&row.hp===row.hp0,key+': physical strip protected by existing wall');else A(row.damageLog.length===1&&row.hit&&row.damageLog[0].inside.some(q=>q.shape==='disc'&&q.inside&&q.active),key+': native overhead still hurts');}
   if(mode==='stand'||mode==='return')A(row.damageLog.length===1&&row.hit,key+': genuine open hit unchanged');
   if(mode==='outside'||mode==='earlyCover')A(row.damageLog.length===0&&!row.hit,key+': ordinary legal evade or complete cover unchanged');
   rows.push({viewport,hz,version,...row});
  }
 }
}
const summarize=x=>({viewport:x.viewport,hz:x.hz,version:x.version,type:x.actualType,phase:x.phase,mode:x.mode,damage:x.damageLog[0]?.damage??0,hitElapsed:x.damageLog[0]?.progress??null,cover:x.actualCover,inside:x.playerInLock,kind:x.kind,source:x.orig,player:x.legalEnd,wall:x.damageLog[0]?.cover0??null});
console.log(JSON.stringify({status:'PASS',rows:rows.length,pairs:before?rows.length/2:0,untouchedControls:rows.filter(r=>r.version==='candidate'&&(r.mode!=='corner'||r.actualType==='guardian'&&r.phase===2)).length,correctedCases:rows.filter(r=>r.version==='candidate'&&r.mode==='corner'&&!(r.actualType==='guardian'&&r.phase===2)).length,physicalStopped:rows.filter(r=>r.version==='candidate'&&r.mode==='corner'&&r.phase===1).length,overheadDeferred:rows.filter(r=>r.version==='candidate'&&r.mode==='corner'&&r.phase>1&&!(r.actualType==='guardian'&&r.phase===2)).length, overheadExact:rows.filter(r=>r.version==='candidate'&&r.mode==='corner'&&r.actualType==='guardian'&&r.phase===2).length,cornerRows:rows.filter(r=>r.mode==='corner').map(summarize),physicalIPhone:false},null,2));
if(process.env.GB_SIEGE_COVER_PROOF)fs.writeFileSync(process.env.GB_SIEGE_COVER_PROOF,JSON.stringify(rows,null,2));
