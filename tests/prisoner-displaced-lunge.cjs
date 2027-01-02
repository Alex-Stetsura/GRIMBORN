/* Native source/ordinary menu controlled fixture: actual legal Gust card,
   body threshold, weapon push and committed Bone Prisoner lunge. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2];
if(!baseline)throw Error('Provide baseline');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
for(const viewport of [[390,844],[844,390]])for(const hz of [22,60]){
 const paired={};
 for(const [name,dir] of [['baseline',baseline],['candidate',root]]){
  const a=load(dir,viewport),r=a.run;
  r(`var logs=[],casts=0;GameEvents.on('player:hurt',ev=>{if(ev.kind==='prisoner-lunge')logs.push(ev.kind)});GameEvents.on('weapon:cast',q=>{if(q.kind==='gust')casts++});`);
  for(const phase of ['none','walk','tracking','locked','active']){
   a.resetSeed();r(`main();map=6;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});pause();pauseTab('build')`);
   a.get('weaponPathPlanned').value='gust';A(r('selectPlannedWeaponPath()&&p.gust===0'));r('resume();upgrade()');
   const choices=[...a.get('panel').innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)];const gust=choices.find(q=>q[2].includes('Порыв воздуха'));A(gust&&choices.length===3);r(`selectSkill(${gust[1]})`);A(r('p.gust===1&&state==="play"'));
   r(`time=300;enemies=[];gems=[];p.x=p.y=0;mx=my=0;keys={};p.cool=1e9;p.need=1e9;p.gustCD=1e9;p.inv=p.burst=0;spawnCD=nextBoss=999999;encounterPlan=sideQuest=sideSecret=null;morbiusEncounterDone=true;spawn(false,58);var e=enemies.at(-1),dt=1/${hz};var pos={x:-62,y:0};if(LocationGeometry.blocked(map,pos.x,pos.y,11)||LocationGeometry.firstBlock(map,pos.x,pos.y,-72,0,11)||LocationGeometry.firstBlock(map,pos.x,pos.y,150,0,11))throw Error('fixture not open');Object.assign(e,pos);var initialHP=e.hp,initialDamage=p.damage;var step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt)};logs.length=0;casts=0;hit(e,e.max*.6);while(!e.prisonFreed)step();e.prisonCD=e.prisonRecover=0;Object.assign(e,pos);step();`);
   A(r('e.prisonFreed&&e.prisonWarn>0&&e.hp>0'));
   r(`var beforeSave=JSON.stringify(save),beforeEconomy=JSON.stringify({gold,kills,gems:gems.length}),beforeP=p.hp;var phase=${JSON.stringify(phase)};if(phase!=='tracking')while(e.prisonWarn>.48)step();if(phase==='active'){while(e.prisonWarn>0)step();step();}var beforePush={x:e.x,y:e.y};var originalPlan=e.prisonPlan||e.prisonDash;var preHP=e.hp;casts=0;if(phase!=='none'&&phase!=='walk'){p.gustCD=0;updateWeapons(dt);}if(phase==='walk'){keys={KeyW:true};};var pushed=Math.hypot(e.x-beforePush.x,e.y-beforePush.y),postHP=e.hp;var postPush={x:e.x,y:e.y};step();var firstStep=Math.hypot(e.x-postPush.x,e.y-postPush.y),firstDash=!!e.prisonDash,firstWarn=e.prisonWarn;var reaim=phase==='tracking'&&e.prisonPlan?.a.x===postPush.x&&e.prisonPlan?.a.y===postPush.y;var maxStep=firstStep;var steps=0;while((e.prisonWarn>0||e.prisonDash)&&steps++<${hz*4}){const prev={x:e.x,y:e.y};step();maxStep=Math.max(maxStep,Math.hypot(e.x-prev.x,e.y-prev.y));}`);
   const row=JSON.parse(r(`JSON.stringify({phase,hz:1/dt,initialHP,initialDamage,pushed,preHP,postHP,casts,firstStep,firstDash,firstWarn,reaim,maxStep,hits:logs.length,damage:beforeP-p.hp,dead:e.dead,position:{x:e.x,y:e.y},limit:BonePrisoner.R.dashSpeed*dt,economySame:beforeEconomy===JSON.stringify({gold,kills,gems:gems.length}),saveSame:beforeSave===JSON.stringify(save)})`));console.log(name,viewport.join('x'),row);
   A(row.economySame&&row.saveSame&&!row.dead);
   if(phase==='none'||phase==='walk'){A(row.hits===(phase==='none'?1:0)&&row.maxStep<=row.limit+.01);}
   else{A(row.pushed>40&&row.postHP<row.preHP&&row.casts===1);if(phase==='tracking'){A(row.firstWarn>0&&row.reaim&&row.maxStep<=row.limit+.01);}
    else if(name==='baseline'){A(row.maxStep>row.limit+40&&row.hits===1&&row.damage>0,`expected old jump/hit ${phase} ${row.maxStep}`);}
    else{A(!row.firstWarn&&!row.firstDash&&row.maxStep<=row.limit+.01&&row.hits===0&&row.damage===0);r(`var retry=0;while(!e.prisonWarn&&retry++<${hz*2})step()`);A(r('e.prisonWarn>0&&e.prisonPlan.a.x===e.x&&e.prisonPlan.a.y===e.y&&e.prisonPlan.a.x!==originalPlan.a.x&&e.prisonCD===0'));}}
   if(name==='baseline')paired[phase]=row;else if(['none','walk','tracking'].includes(phase))A.deepEqual(row,paired[phase]);else for(const k of ['initialHP','initialDamage','pushed','preHP','postHP','casts','economySame','saveSame'])A.equal(row[k],paired[phase][k],k);
  }
 }
}
console.log("PASS 40 actual-source fixtures (20 before/after pairs), 12 exact unaffected rows, 8 corrected displaced rows; both viewport sizes and 22/60Hz");
