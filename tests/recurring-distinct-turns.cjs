const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(id,crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=${id===21?3:0};hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;p.dash=p.burst=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=${id===21?0:id};spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native spawn "+b.type);
 // Find a genuine open corridor; never disable native geometry or enemy AI.
 var chosen=null;for(let i=-500;i<500&&!chosen;i+=60)for(let j=-500;j<500&&!chosen;j+=60){const a={x:i,y:j},z={x:i,y:j+90},end={x:i,y:j+160};
  const left={x:i-52,y:j+90},right={x:i+52,y:j+90};
  const bankL={x:i-35,y:j+55},bankR={x:i+35,y:j+55};
  const clear=(q,v,r)=>!LocationGeometry.blocked(map,q.x,q.y,r)&&!LocationGeometry.blocked(map,v.x,v.y,r)&&!LocationGeometry.firstBlock(map,q.x,q.y,v.x-q.x,v.y-q.y,r);
  if(clear(a,end,27)&&clear(z,left,12)&&clear(z,right,12)&&clear(a,bankL,24)&&clear(a,bankR,24))chosen={a,z};}
 if(!chosen)throw Error("no genuine open corridor");Object.assign(b,chosen.a);Object.assign(p,chosen.z);b.attack=1.6;
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));if(e.type===21)e.nightCD=999;}
 var starts=[],live=[],ends=[],kicks=[],land=[],flares=[],blocks=[],currentContacts=[],hurts=[];
 GameEvents.on("boss:distinct-start",v=>starts.push(v));GameEvents.on("boss:distinct-live",v=>live.push(v));GameEvents.on("boss:distinct-end",v=>ends.push(v));GameEvents.on("boss:ember-kicked",v=>kicks.push(v));GameEvents.on("boss:ember-land",v=>land.push(v));GameEvents.on("boss:ember-flare",v=>flares.push(v));GameEvents.on("boss:marshal-shield-block",v=>blocks.push(v));GameEvents.on("boss:current-contact",v=>currentContacts.push(v));GameEvents.on("player:hurt",v=>hurts.push(v));
 function tick(d){time+=d;anim+=d;updatePlayer(d);updateEnemies(d);updatePlayerShots(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};tick(d);}
 function stop(){mx=my=0;keys={};}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function until(list,d,max=600){for(let i=0;i<max&&!list.length;i++)tick(d);}
 function untilEnd(d,max=600){for(let i=0;i<max&&RecurringDistinctTurns.active();i++)tick(d);}
 function shoot(kind="arrow"){const dx=b.x-p.x,dy=b.y-p.y,n=Math.hypot(dx,dy);addShot({x:p.x,y:p.y,vx:dx/n*480,vy:dy/n*480,life:1,kind,damage:13,pierce:1,hitTargets:[]});return shots.at(-1);}
 `);
 return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 // Native ember: actual dash across real landed object denies it, no new
 // actor/reward, and another path can simply evade the three physical shards.
 let a=setup(2),r=a.run;r(`var initialK=kills,initialG=gold,initialXP=gems.length;trigger(${dt})`);
 A(r('b.phase===2&&starts.length===1&&starts[0].kind==="ember"&&enemies.length>=36'));
 A(a.capture(()=>r('RecurringDistinctTurns.draw(b,X(b.x),Y(b.y))')).includes('БРОСОК УГЛЯ'));
 r(`until(land,${dt});var emberAt=land[0].point,dashDx=emberAt.x-p.x,dashDy=emberAt.y-p.y,dashD=Math.hypot(dashDx,dashDy);mx=dashDx/dashD;my=dashDy/dashD;dash();for(let i=0;i<Math.ceil(.25*${hz})&&!kicks.length;i++)tick(${dt});stop();untilEnd(${dt})`);
 A(r('kicks.length===1&&flares.length===0&&ends[0]?.result==="quenched"&&!ends[0].hit&&kills===initialK&&gold===initialG&&gems.length===initialXP&&b.distinctTurnUsed'));
 a=setup(2);r=a.run;r(`trigger(${dt});var safe=starts[0].safe;for(let i=0;i<Math.ceil(1.2*${hz});i++)walk(safe,${dt});stop();untilEnd(${dt})`);
 A(r('flares.length===1&&ends[0]?.result==="burned-out"&&!ends[0].hit&&dist(safe,p)<3'));
 a=setup(2);r=a.run;r(`trigger(${dt});until(flares,${dt});p.inv=0;untilEnd(${dt})`);
 A(r('ends[0]?.result==="burned-out"&&ends[0].hit&&hurts.some(v=>v.sourceType===2&&v.kind==="boss-special"&&v.appliedDamage>0)'));
 console.log("PASS",hz,"Hz native Ash Executioner: physical thrown ember, real dash redirect and quench, walking evade, stationary actual flare hit, 36 living ordinary, no reward duplication.");
 // Marshal: actual frontal physical projectile stops on shield, magic and
 // later flank projectile hit the same boss; lateral walking avoids its march.
 a=setup(3);r=a.run;r(`trigger(${dt});until(live,${dt});var hp=b.hp,shot=shoot();for(let i=0;i<Math.ceil(.35*${hz})&&!blocks.length;i++)tick(${dt})`);
 A(r('live[0]?.kind==="shield"&&blocks.length===1&&shot.life<=0&&b.hp===hp&&RecurringDistinctTurns.active()'));
 r(`var safe=starts[0].safe,magicHP=b.hp,magic=shoot("magic");for(let i=0;i<Math.ceil(.35*${hz})&&magic.life>0;i++)walk(safe,${dt})`);
 A(r('b.hp<magicHP&&blocks.length===1'));
 r(`for(let i=0;i<Math.ceil(.8*${hz})&&RecurringDistinctTurns.active();i++)walk(safe,${dt});var flankHP=b.hp,flank=shoot();for(let i=0;i<Math.ceil(.35*${hz})&&flank.life>0;i++)walk(safe,${dt});stop();untilEnd(${dt})`);
 A(r('b.hp<flankHP&&blocks.length===1&&ends[0]?.result==="march-ended"&&!ends[0].hit&&dist(p,safe)<3'));
 a=setup(3);r=a.run;r(`trigger(${dt});until(live,${dt});p.inv=0;untilEnd(${dt})`);
 A(r('ends[0]?.result==="march-ended"&&ends[0].hit&&hurts.some(v=>v.sourceType===3&&v.kind==="boss-special"&&v.appliedDamage>0)'));
 console.log("PASS",hz,"Hz Fallen Marshal: actual locked directional shield intercepts physical shot only, magic and walking flank hit normally, real march contact and lateral safe route under crowd.");
 // Drowned: only actual contact with visible channel causes drift. Native
 // ordinary crowd retains full state and is carried only while physically in it.
 a=setup(21);r=a.run;r(`trigger(${dt});var start={x:p.x,y:p.y},oldK=kills,oldG=gold,oldXP=gems.length,carrier=enemies.find(e=>!e.big&&!e.elite&&e.type===21);until(live,${dt});if(!carrier)throw Error("missing native drowned carrier");Object.assign(carrier,{x:starts[0].a.x,y:starts[0].a.y+25});tick(${dt});untilEnd(${dt})`);
 A(r('starts[0]?.kind==="current"&&ends[0]?.result==="water-settled"&&ends[0].pushed>15&&dist(p,start)>15&&currentContacts.some(v=>v.player)&&currentContacts.some(v=>v.actor)&&kills===oldK&&gold===oldG&&gems.length===oldXP'));
 a=setup(21);r=a.run;r(`trigger(${dt});var safe=starts[0].safe;for(let i=0;i<Math.ceil(1.2*${hz});i++)walk(safe,${dt});stop();untilEnd(${dt})`);
 A(r('ends[0]?.result==="water-settled"&&ends[0].pushed===0&&!ends[0].hit&&dist(p,safe)<3&&!currentContacts.some(v=>v.player)'));
 console.log("PASS",hz,"Hz Drowned: visible physical current moves only overlapping player and existing ordinary bodies, no damage/stat/reward inflation, real lateral walking exit.");
 // Shared one-shot/death/phaseIII/freeze/arena cancellation, no stale effect.
 for(const id of [2,3,21]){
  a=setup(id);r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);A(r('b.phase===3&&!RecurringDistinctTurns.active()&&ends[0]?.result==="cancelled"'));
  a=setup(id);r=a.run;r(`trigger(${dt});hit(b,1e9);tick(${dt})`);A(r('b.dead&&!RecurringDistinctTurns.active()&&ends[0]?.result==="cancelled"'));
  a=setup(id);r=a.run;r(`trigger(${dt});b.frozen=2;tick(${dt})`);A(r('!RecurringDistinctTurns.active()&&ends[0]?.result==="cancelled"'));
  a=setup(id,false);r=a.run;r(`trigger(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);A(r('GuardianArena.active()&&!RecurringDistinctTurns.active()&&ends[0]?.result==="cancelled"'));
 }
 console.log("PASS",hz,"Hz all three phaseIII/death/freeze/final arena cleanup, no stale special.");
}
const a=setup(2,false),r=a.run;A.deepEqual(JSON.parse(r('JSON.stringify(EnemyTypes.bossPool())')),[0,1,2,3,5,6]);
A(r('mapBossType(3,1)===21&&mapBossType(3,2)===22&&mapBossType(2,1)===10'));
console.log("PASS active native wave roster unchanged, Forest legacy type4 remains dormant.");
