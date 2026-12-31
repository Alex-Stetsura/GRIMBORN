// Maximum world-space ranges are tested in wide viewports where those exact
// horizontal targets are on camera. Mobile visible/hidden acquisition and
// near-attack parity are independently audited in visible-direct-aim.cjs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE||root;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const melee=[0,4,5,8,9],caps={0:154,4:136,5:176,8:130,9:148},base={0:124,4:104,5:138,8:98,9:108},ranged=[1,2,3,6,7],results=[];
function setup(r,hero,build='default',upgrade=false){
 r(`main();hero=${hero};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};save.ranger={damage:0,rate:0,hp:0,regen:0,armor:0,speed:0,crit:0,revives:0,dodge:0,reflect:0};HeroBuilds.choose(hero,'${build}');start();p.x=p.y=0;p.crit=0;p.leech=0;p.need=1e9;spawnCD=nextBoss=9999;p.leinadWebCD=999;enemies=[];clearProjectiles();var casts=[];if(!globalThis.rangeListener){globalThis.rangeListener=true;GameEvents.on("weapon:cast",v=>casts.push(v));}var oldRate=p.rate,oldDamage=p.damage;var upgrades=0;`);
 if(upgrade)r("while(p.range<365){const u=getRunUpgradeOptions().find(q=>q[0]==='Охотничий инстинкт');if(!u)break;u[2]();upgrades++;}");
}
function target(r,d,big=false){r(`var target={x:${d},y:0,hp:1e6,max:1e6,type:0,dead:false,big:${big},speed:0,bladeCD:0};enemies=[target];p.cool=0;clearProjectiles();casts=[];updateWeapons(.016);`);}
// Malkar's primary is an instantaneous thread, not an ordinary projectile.
 // The diagonal is the farthest valid screen-space direction; purchased
 // range can exceed that on portrait, and must not unlock hidden enemies.
function malkarTarget(r,d){r('var sx=W/2+7,sy=(H/2+18)/.72,diag=Math.hypot(sx,sy);var target={x:'+d+'*sx/diag,y:'+d+'*sy/diag,hp:1e6,max:1e6,type:0,dead:false,big:false,speed:0,bladeCD:0};enemies=[target];p.cool=0;clearProjectiles();casts=[];updateWeapons(.016);');}
const malkarVisibleReach=r=>r('Math.min(p.range-1,Math.hypot(W/2+7,(H/2+18)/.72)-1)');

const malkarDigest='JSON.stringify({hp:target.hp,casts:casts.map(v=>[v.kind,v.target,v.evolution]),threads:p.sealFx,shots:shots.length,cool:p.cool})';
function exactDamage(r,expected){assert(Math.abs(r("target.max-target.hp")-expected)<1e-7);}
function realMalkarDash(r){r('p.dx=1;p.dy=0;mx=1;my=0;dash();for(let i=0;i<6;i++)updatePlayer(.035);release();');assert(r('Malkar.echo()&&Malkar.echo().x===0&&p.x>0'));}
function impact(r,dt=.045){r(`for(let i=0;i<200;i++)updatePlayerShots(${dt})`);}
for(const viewport of [[2560,1440],[2880,1620]]){
 const a=load(root,viewport),b=load(baseline,viewport),r=a.run,s=b.run;
 for(let hero=0;hero<10;hero++){
  setup(r,hero);setup(s,hero);target(r,60);target(s,60);
  const sign="JSON.stringify({shots:shots.map(q=>[q.kind,q.vx,q.vy,q.life,q.damage,q.pierce]),hp:target.hp,rate:p.rate,damage:p.damage})";
  assert.equal(r(sign),s(sign),`base near hero ${hero}`);
  const row={hero,defaultReach:r('basicAttackReach()'),builds:[]};
  setup(r,hero,'default',true);
  row.statRange=r('p.range');row.actualReach=r('basicAttackReach()');
  assert.equal(r('p.rate'),r('oldRate'));assert.equal(r('p.damage'),r('oldDamage'));
  if(melee.includes(hero)){
   assert.equal(row.defaultReach,base[hero]);assert.equal(row.actualReach,caps[hero]);
   target(r,caps[hero]-1);assert(r('target.hp<target.max&&p.cool===p.rate'));
   assert.equal(r('casts[0].radius'),caps[hero]);
   const arc=r('casts[0].halfArc');
   assert(arc>1&&arc<=Math.PI);
   if(hero<8){
    const trace=JSON.parse(a.capture(()=>r('WeaponArtV2.cue(c,{kind:"melee",stage:"cast",angle:0,radius:casts[0].radius,halfArc:casts[0].halfArc},0,0,.2)')));
    assert(trace.some(q=>q[0]==='arc'&&q[3]===caps[hero]&&q[4]===-arc&&q[5]===arc));
   }
   target(r,caps[hero]+1);assert(r('target.hp===target.max&&p.cool<=0&&casts.length===0'));
   target(r,350);assert(r('target.hp===target.max&&p.cool<=0'));
   assert(r("basicRangeCardText().includes('дополнительного оружия')&&basicRangeCardText().includes('предел')"));
   r('p.bolt=6');assert(r("canEvolveWeapon('bolt')"));
   r("pause();pauseTab('build')");assert.match(a.get('panel').innerHTML,/Дальность основной атаки/);assert.match(a.get('panel').innerHTML,/Выбор цели другого оружия/);
  }else if(hero===7){
   assert.equal(row.actualReach,row.statRange);
   for(let count=1;count<=6;count++)for(const dt of [.016,.045]){
    setup(r,hero,'default',true);setup(s,hero,'default',true);r('p.multi='+count);s('p.multi='+count);
    const limit=malkarVisibleReach(r);malkarTarget(r,limit);malkarTarget(s,limit);
    assert(r('Malkar.visibleEnemy(target)&&shots.length===0&&casts.length===1&&casts[0].kind==="ashasArc"&&p.cool===p.rate'),r('JSON.stringify({W,H,target,pRange:p.range,visible:Malkar.visibleEnemy(target),blocked:!!LocationGeometry.firstBlock(map,p.x,p.y,target.x-p.x,target.y-p.y,0),casts,shots:shots.length,cool:p.cool,rate:p.rate})'));
    assert.equal(r(malkarDigest),s(malkarDigest));
    exactDamage(r,r('p.damage*.83*(1+.12*(p.multi-1))'));
    const before=r('target.hp');impact(r,dt);assert.equal(r('target.hp'),before,'instant thread cannot hit twice in projectile updates');
    // Actual nearest-first link count, with an extra target to detect
    // overruns. Every distinct link is immediate and exactly bounded.
    setup(r,hero,'default',true);r('p.multi='+count+';var target={x:35,y:0,hp:1e6,max:1e6,type:0,dead:false};enemies=[target,...Array.from({length:6},(_,i)=>({x:48+i*8,y:20,hp:1e6,max:1e6,type:0,dead:false}))];p.cool=0;updateWeapons(.016);');
    assert.equal(r('enemies.filter(e=>e.hp<e.max).length'),count);
    assert(r('enemies.slice(1,p.multi).every(e=>Math.abs(e.max-e.hp-p.damage*.56*.83)<1e-7)&&shots.length===0'));
   }
   setup(r,hero,'default',true);malkarTarget(r,r('p.range')+1);assert(r('shots.length===0&&p.cool<=0&&target.hp===target.max'));
   setup(r,hero,'default');malkarTarget(r,r('p.range')+1);assert(r('Malkar.visibleEnemy(target)&&target.hp===target.max&&p.cool<=0'));
   setup(r,hero,'default',true);r('p.evoMulti=true');malkarTarget(r,malkarVisibleReach(r));exactDamage(r,r('p.damage*.83*1.35'));
   setup(r,hero,'default');r('p.multi=6;p.projectileSpeed=224;');assert(r('canEvolveWeapon("multi")&&evolveRunWeapon("multi")'));
   r('var target={x:35,y:0,hp:1e6,max:1e6,type:0,dead:false};enemies=[target,...Array.from({length:7},(_,i)=>({x:48+i*7,y:20,hp:1e6,max:1e6,type:0,dead:false}))];var sx=W/2+7,sy=(H/2+18)/.72,diag=Math.hypot(sx,sy);var outside={x:(p.range+1)*sx/diag,y:(p.range+1)*sy/diag,hp:1e6,max:1e6,type:0,dead:false};enemies.push(outside);p.cool=0;updateWeapons(.016);');
   assert(r('Malkar.visibleEnemy(outside)&&outside.hp===outside.max&&enemies.filter(e=>e.hp<e.max).length===7&&enemies[7].hp===enemies[7].max&&shots.length===0'));
   exactDamage(r,r('p.damage*.83*1.35*(1+.12*5)'));
   assert(r('enemies.slice(1,7).every(e=>Math.abs(e.max-e.hp-p.damage*.56*.83)<1e-7)'));
   // Fully hidden horizontal target within purchased range on portrait.
   setup(r,hero,'default',true);if(r('W/2+12<p.range')){r('var target={x:W/2+12,y:0,hp:1e6,max:1e6,type:0,dead:false};enemies=[target];p.cool=0;p.multi=6;p.evoMulti=true;updateWeapons(.016);');assert(r('!Malkar.visibleEnemy(target)&&target.hp===target.max&&p.cool<=0&&casts.length===0'));}
   if(r("W/2+12<p.range")){
   setup(r,hero,'default',true);r('var target={x:W/2+8,y:0,hp:1e6,max:1e6,type:0,dead:false},hidden={x:W/2+12,y:0,hp:1e6,max:1e6,type:0,dead:false};enemies=[target,hidden];p.multi=6;p.evoMulti=true;p.threadCount=2;p.cool=0;updateWeapons(.016);');
   assert(r('Malkar.visibleEnemy(target)&&!Malkar.visibleEnemy(hidden)&&target.hp<target.max&&hidden.hp===hidden.max&&p.threadCount===3&&shots.length===0'));
   }
   // Real dash creates a fixed copy. The same visible target just inside
   // its 90% radius receives the independent .60 thread; just outside
   // still gets the full primary but no invisible/long-range echo.
   for(const margin of [-.1,.1]){
    setup(r,hero,'default');r('getRunUpgradeOptions().find(q=>q[0]==="Охотничий инстинкт")[2]();');assert.equal(r('p.range'),265);realMalkarDash(r);r('var echoDistance=p.range*.90+'+margin+',axisX=echoDistance-p.x<W/2+8;var target={x:axisX?echoDistance:0,y:axisX?0:echoDistance,hp:1e6,max:1e6,type:0,dead:false};enemies=[target];p.cool=0;updateWeapons(.016);');
    assert(r('Malkar.visibleEnemy(target)&&shots.length===0'),r('JSON.stringify({W,H,target,pX:p.x,pY:p.y,pRange:p.range,visible:Malkar.visibleEnemy(target),shots:shots.length,echo:Malkar.echo()})'));
    exactDamage(r,r('p.damage*.83')*(margin<0?1.6:1));
    assert.equal(r('p.sealFx.filter(f=>f.color==="#7cffed"&&f.r===0).length'),margin<0?1:0);
    const trace=JSON.parse(a.capture(()=>r('Malkar.draw()')));assert(trace.some(q=>q[0]==='drawImage'),'actual copy renders from existing sprite adapter');
   }
  }else{
   assert.equal(row.actualReach,row.statRange);
   for(let count=1;count<=6;count++)for(const dt of [.016,.045]){
    setup(r,hero,'default',true);setup(s,hero,'default',true);r(`p.multi=${count}`);s(`p.multi=${count}`);
    const limit=r('p.range');target(r,limit-1);target(s,limit-1);
    assert.equal(r('shots.length'),count);
    const signature="JSON.stringify(shots.map(q=>[q.kind,Math.round(Math.hypot(q.vx,q.vy)*1e7),q.damage,q.pierce]))";
    assert.equal(r(signature),s(signature));assert(r('shots.every(q=>q.life>=1.4&&q.basicReach.r2===p.range*p.range)'));
    impact(r,dt);assert(r('target.hp<target.max'),`hero ${hero} count ${count} dt ${dt}`);
   }
   setup(r,hero,'default',true);target(r,r('p.range')+1);assert(r('shots.length===0&&p.cool<=0'));
   setup(r,hero,'default',true);r('p.evoMulti=true');target(r,r('p.range')-12);
   r('var outside={x:p.range+70,y:0,hp:1e6,max:1e6,big:true,type:0,dead:false,bladeCD:0};enemies.push(outside)');
   impact(r);assert(r('target.hp<target.max&&outside.hp===outside.max'));
  }
  setup(r,hero);
  const variants=JSON.parse(r(`JSON.stringify(HeroBuilds.list(${hero}).slice(1).map(d=>d.id))`));
  for(const id of variants){
   setup(r,hero,id,true);assert.equal(r('HeroBuilds.active().id'),id);
   if(melee.includes(hero)){
    target(r,caps[hero]-1);assert(r('target.hp<target.max'));
    target(r,caps[hero]+1);assert(r('target.hp===target.max&&p.cool<=0'));
   }else if(hero===7){
    malkarTarget(r,malkarVisibleReach(r));assert(r('target.hp<target.max&&shots.length===0'));
    if(id==='twinconverge'){const before=r('target.hp');r('casts=[];p.cool=0;updateWeapons(.016);');assert(r('shots.length===0&&casts.length===1&&p.buildCasts===2'));assert(Math.abs(before-r('target.hp')-r('p.damage*(.78*.83+.55)'))<1e-7);}
    malkarTarget(r,r('p.range')+1);assert(r('target.hp===target.max&&p.cool<=0&&shots.length===0'));
   }else{
    target(r,r('p.range')-1);impact(r);assert(r('target.hp<target.max'));
   }
   row.builds.push(id);
  }
  // Existing five-rank melee reach nodes remain fully effective (including
  // their inherited 75% numerical value outside the forest).
  if([5,8,9].includes(hero)){
   const key=({5:"cursedKnight",8:"leinad",9:"chapaevsk"})[hero];
   r(`main();save.classRanks.${key}.range=5;map=0;start();`);
   assert.equal(r("basicAttackReach()"),base[hero]+20);
   r("main();map=1;save.campaign.unlocked[1]=true;start()");
   assert.equal(r("basicAttackReach()"),base[hero]+15);
   r(`save.classRanks.${key}.range=0;`);
  }
  // Existing named secondary fire has exactly the old flight and power.
  setup(r,hero,'default',true);setup(s,hero,'default',true);
  for(const run of [r,s])run('p.fire=4;var t={x:85,y:0,hp:500,max:500,type:0,dead:false};clearProjectiles();shootNative(t,true)');
  assert.equal(r("JSON.stringify(shots.map(q=>[q.vx,q.vy,q.life,q.damage,q.pierce]))"),s("JSON.stringify(shots.map(q=>[q.vx,q.vy,q.life,q.damage,q.pierce]))"));
  results.push({viewport,...row});
 }
}
console.log(JSON.stringify({results},null,2));
