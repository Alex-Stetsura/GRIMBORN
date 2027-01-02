/* Native controlled real normal-start / Gust upgrade fixtures, no physical iPhone claim. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),before=process.argv[2];if(!before)throw Error('Provide baseline');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const rows=[];
for(const viewport of [[390,844],[844,390]])for(const hz of [22,60]){
 const old=new Map();
 for(const [kind,dir] of [['baseline',before],['candidate',root]]){
  const a=load(dir,viewport),r=a.run;
  r("var logs=[],casts=0,e=null;GameEvents.on('player:hurt',ev=>{if(e&&ev.kind==='night-'+NightRules.defs[e.type].kind)logs.push({x:p.x,y:p.y,hp:p.hp});});GameEvents.on('weapon:cast',ev=>{if(ev.kind==='gust')casts++;});");
  for(const [area,type] of [[3,21],[4,25],[5,30],[6,34],[7,39]])for(const mode of ['stand','sidestep','track','locked','active']){
   a.resetSeed();r(`main();map=${area};hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});pause();pauseTab('build')`);
   a.get('weaponPathPlanned').value='gust';A(r('selectPlannedWeaponPath()&&p.gust===0'));r('resume();upgrade()');
   const choices=[...a.get('panel').innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)];const gust=choices.find(q=>q[2].includes('Порыв воздуха'));A(gust&&choices.length===3);r(`selectSkill(${gust[1]})`);A(r('p.gust===1&&state==="play"'));
   r(`time=600;enemies=[];gems=[];p.x=p.y=0;mx=my=0;keys={};p.cool=p.need=p.gustCD=1e9;p.inv=p.burst=0;spawnCD=nextBoss=999999;encounterPlan=sideQuest=sideSecret=null;morbiusEncounterDone=true;spawn(false,${type});var e=enemies.at(-1),dt=1/${hz};Object.assign(e,{x:-58,y:0,nightCD:0});var step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt)};logs=[];casts=0;var mode=${JSON.stringify(mode)};step();var old=JSON.parse(JSON.stringify(e.nightZones[0]));if(mode!=='track')while(e.nightWarn>.48)step();var beforeSave=JSON.stringify(save),beforeEconomy=JSON.stringify({gold,kills,gems:gems.length}),beforeP=p.hp;var push=0,preHP=e.hp,postHP=e.hp,stepAfterPush=0,wasCancelled=false,reaim=false;var te={x:e.x,y:e.y};`);
   A(r('old.shape==="strip"&&old.len>100&&e.nightWarn>0'));
   if(mode==='sidestep')r(`keys={KeyS:true};while(p.y<old.w+16&&e.nightWarn>0)step();keys={}`);
   if(mode==='track'||mode==='locked'||mode==='active'){
    r(`keys={KeyS:true};while(p.y<28&&e.nightWarn>${mode==='track'?.60:0})step();keys={};if(mode==='active'){while(e.nightWarn>0)step();step();}var prePush={x:e.x,y:e.y};var windowFrames=Math.ceil((e.nightWarn+(e.nightDash>0?e.nightDash:old.len/(e.speed*2.45)))/dt)+1;preHP=e.hp;p.gustCD=0;updateWeapons(dt);postHP=e.hp;var pushed={x:e.x,y:e.y};push=Math.hypot(pushed.x-prePush.x,pushed.y-prePush.y);step();stepAfterPush=Math.hypot(e.x-pushed.x,e.y-pushed.y);wasCancelled=!(e.nightWarn>0||e.nightDash>0);reaim=e.nightWarn>0&&e.nightOX===pushed.x&&e.nightOY===pushed.y;
    if(mode!=='track'){for(let i=1;i<windowFrames;i++){keys=p.y>pushed.y?{KeyW:true}:{};step();}keys={};}`);
   }
   r(`var steps=0;while(mode!=='locked'&&mode!=='active'&&(e.nightWarn>0||e.nightDash>0)&&steps++<${4*hz})step();var result={mode,area:map,type:e.type,preHP,postHP,beforeP,afterP:p.hp,push,casts,stepAfterPush,wasCancelled,reaim,original:old,positions:{x:e.x,y:e.y,px:p.x,py:p.y},logs,saveSame:beforeSave===JSON.stringify(save),economySame:beforeEconomy===JSON.stringify({gold,kills,gems:gems.length}),dead:e.dead};`);
   const row=JSON.parse(r('JSON.stringify(result)'));A(row.saveSame&&row.economySame&&!row.dead);const key=type+mode;
   if(kind==='baseline')old.set(key,row);
   else if(['stand','sidestep','track'].includes(mode))A.deepEqual(row,old.get(key),key);
   else {
    const b=old.get(key);
    A(row.wasCancelled&&!row.logs.length&&row.stepAfterPush<1e-7&&row.beforeP===row.afterP,key+JSON.stringify(row));A(row.positions.px===b.positions.px&&row.positions.py===b.positions.py,key+': same player path');
    for(const k of ['preHP','postHP','push','casts','beforeP','saveSame','economySame','dead'])A.deepEqual(row[k],b[k],key+':'+k);
   }
   if(mode==='stand')A(row.logs.length===1,key);
   if(mode==='sidestep')A(row.logs.length===0,key);
   if(mode==='track')A(row.push>40&&row.casts===1&&row.reaim,key+JSON.stringify(row));
   if(['locked','active'].includes(mode)){
    A(row.push>40&&row.postHP<row.preHP&&row.casts===1,key);
    if(kind==='baseline')A(!row.wasCancelled&&row.logs.length===1&&row.logs.some(q=>Math.abs(q.y)>row.original.w+4),key+JSON.stringify(row));
   }
   if(type===39&&mode==='locked'&&kind==='candidate')A(r('e.nightSerial===2&&e.nightWarn>0&&e.nightOX===e.x&&e.nightOY===e.y&&e.nightZones.length===1'),'fresh real warning rearmed after recovery');
   if(type===39&&mode==='locked'&&kind==='baseline')A(row.logs.length===1&&Math.abs(row.logs[0].y)>old.get(key).original.w+4,'real hit outside warned width');
   rows.push({viewport,hz,kind,...row});
  }
 }
}
console.log(JSON.stringify({status:'PASS',rows:rows.length,pairs:rows.length/2,untouchedPairs:rows.length*3/10,correctedPairs:rows.length*2/10,oldOutOfLane:rows.filter(x=>x.kind==='baseline'&&(x.mode==='locked'||x.mode==='active')&&x.logs.some(q=>Math.abs(q.y)>x.original.w+4)).map(x=>({viewport:x.viewport,hz:x.hz,type:x.type,mode:x.mode,y:x.logs[0].y,width:x.original.w,damage:x.beforeP-x.afterP})),physicalIPhone:false},null,2));
if(process.env.GB_NIGHTDASH_PROOF)fs.writeFileSync(process.env.GB_NIGHTDASH_PROOF,JSON.stringify(rows,null,2));
