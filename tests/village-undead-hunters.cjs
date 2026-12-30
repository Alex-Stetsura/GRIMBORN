const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(id,crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=600;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];Object.assign(p,{x:0,y:0,dx:0,dy:1});spawn(false,${id});var b=enemies.at(-1),q=null;
 if(b.type!==${id})throw Error('missing genuine native mob');
 if(${id}===43){for(let i=0;i<80;i++){spawn();const e=enemies.at(-1);if(e.type===10&&!e.elite){q=e;break;}}if(!q)throw Error('missing native prey');Object.assign(q,{x:10,y:-65});Object.assign(b,{x:0,y:-100,villageBoneCD:0});enemies=[b,q];}
 else{Object.assign(b,{x:45,y:-35,villageStalkCD:0,flankLane:0});enemies=[b];mx=0;my=1;}
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(2,Math.cos(angle)*280,Math.sin(angle)*280,12));if(e.type===41)e.villageCallCD=999;if(e.type===42)e.villageSlabCD=999;if(e.type===43)e.villageBoneCD=999;if(e.type===44)e.villageStalkCD=999;}
 var calls=[],impacts=[],hurts=[],attacks=[];GameEvents.on("enemy:village-bones",v=>calls.push(v));GameEvents.on("enemy:village-bone-impact",v=>impacts.push(v));GameEvents.on("enemy:village-stalk",v=>calls.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id})hurts.push(v)});GameEvents.on("enemy:attack",e=>{if(e===b)attacks.push(e.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function prep(d){hit(q,q.hp*1.25);for(let i=0;i<180&&b.attackKind!=="village-bones-warn";i++)tick(d);}
 function lock(d){while(b.villageBoneWarn>OrdinaryAim.lock)tick(d);}
 function fire(d){for(let i=0;i<180&&!calls.length;i++)tick(d);}
 function finishRoll(d){for(let i=0;i<180&&!impacts.length;i++)tick(d);}
 `);return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(43),r=a.run;r(`var origin={x:b.x,y:b.y},k=kills,g=gems.length;prep(${dt})`);
 assert(r('q.dead&&kills===k+1&&gems.length===g+1&&b.villageBoneWarn>0&&b.attackKind==="village-bones-warn"&&dist(origin,b)>16&&enemies.length>=36'));
 assert(a.capture(()=>r('VillageHunters.draw(b)')).includes('КОСТЯНОЙ БРОСОК'));
 r(`var initial=b.attackTX;p.x+=10;tick(${dt});var retarget=b.attackTX;lock(${dt})`);assert(r('retarget!==initial'));
 r(`var locked={x:b.attackTX,y:b.attackTY},goal={x:p.x+36,y:p.y};while(!calls.length){walk(goal,${dt});tick(${dt});if(b.attackTX!==locked.x||b.attackTY!==locked.y)throw Error("homing after lock");}while(!impacts.length){walk(goal,${dt});tick(${dt});}`);
 assert(r('impacts.length===1&&!impacts[0].landed&&hurts.length===0&&dist(p,goal)<4&&kills===k+1&&gems.length===g+1'));
 a=setup(43,false);r=a.run;r(`prep(${dt});p.inv=0;fire(${dt});finishRoll(${dt})`);
 assert(r('impacts.length===1&&impacts[0].landed&&hurts.length===1&&hurts[0].kind==="village-bone-roll"'));
 a=setup(43,false);r=a.run;r(`prep(${dt});var k2=kills,g2=gems.length;hit(b,1e9);hit(b,1e9);tick(${dt});`);assert(r('b.dead&&calls.length===0&&kills===k2+1&&gems.length===g2+1'));
 a=setup(43,false);r=a.run;r(`prep(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('GuardianArena.active()&&!b.villageBoneWarn&&calls.length===0'));
 a=setup(43,false);r=a.run;r(`enemies=[b];for(let i=0;i<${hz};i++)tick(${dt})`);assert(r('!b.villageBoneWarn&&calls.length===0'));
 // Native rolling bundle stops at actual Village house cover after the
 // hero steps aside; the body and source are on the open side of the wall.
 a=setup(43,false);r=a.run;r(`var wall=null;for(let x=-3;x<=3&&!wall;x++)for(let y=-3;y<=3&&!wall;y++)for(const w of LocationGeometry.cell(2,x,y).blocks){if(w.kind!=="plagueHouse")continue;const yy=w.y+w.h/2,px=w.x-20,qx=w.x-77,bx=w.x-103;if(!LocationGeometry.blocked(2,px,yy,12)&&!LocationGeometry.blocked(2,qx,yy,11)&&!LocationGeometry.blocked(2,bx,yy,11)&&!LocationGeometry.firstBlock(2,bx,yy,qx-bx,0,11)&&!LocationGeometry.firstBlock(2,px,yy,0,36,12)){wall=w;break;}}if(!wall)throw Error("no genuine house flank");var yy=wall.y+wall.h/2;Object.assign(b,{x:wall.x-103,y:yy});Object.assign(q,{x:wall.x-77,y:yy});Object.assign(p,{x:wall.x-20,y:yy});prep(${dt});lock(${dt});var side={x:p.x,y:p.y+36};while(!calls.length){walk(side,${dt});tick(${dt});}while(!impacts.length){walk(side,${dt});tick(${dt});}`);
 assert(r('calls[0].plan.wall&&impacts.length===1&&!impacts[0].landed&&impacts[0].cover'));
 console.log('PASS',hz,'Hz: actual ordinary death and native corpse approach, finite rolling bundle tracks aim then commits, actual walk dodge and actual hit, no loot/reward duplication, death/arena/no corpse cancellation.');
 a=setup(44);r=a.run;r(`var origin={x:b.x,y:b.y},k=kills,g=gems.length,count=enemies.length;tick(${dt});`);
 assert(r('b.villageStalkWarn===VillageHunters.H.warn&&attacks.at(-1)==="village-stalk-warn"&&enemies.length>=36'));
 assert(a.capture(()=>r('VillageHunters.draw(b)')).includes('ЗАСАДА'));
 r(`fire(${dt});var target=calls[0].goal,safe=calls[0].safe,oldSpeed=b.speed,oldDamage=b.damage;for(let i=0;i<180&&b.villageStalkActive>0;i++){var old={x:b.x,y:b.y};walk(safe,${dt});tick(${dt});if(dist(old,b)>b.speed*${dt}+1e-5)throw Error("nonphysical dash");}`);
 assert(r('calls.length===1&&dist(b,target)<5&&dist(origin,b)>30&&dist(p,safe)<5&&hurts.length===0&&b.speed===oldSpeed&&b.damage===oldDamage&&kills===k&&gems.length===g&&enemies.length===count'));
 a=setup(44,false);r=a.run;r(`tick(${dt});var k3=kills,g3=gems.length;hit(b,1e9);hit(b,1e9);tick(${dt})`);assert(r('b.dead&&!b.villageStalkWarn&&calls.length===0&&kills===k3+1&&gems.length===g3+1'));
 a=setup(44,false);r=a.run;r(`tick(${dt});b.frozen=2;tick(${dt})`);assert(r('!b.villageStalkWarn&&calls.length===0'));
 a=setup(44,false);r=a.run;r(`tick(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('GuardianArena.active()&&!b.villageStalkWarn&&calls.length===0'));
 console.log('PASS',hz,'Hz: original stalker, 36 mob crowd, visible crouched preparation, committed walk route at native speed, actual lateral walking escape, no stale point damage or actor/stat/reward inflation, death/freeze/arena cancellation.');
}
const a=setup(44,false),r=a.run;
r('time=359;var a=Array.from({length:1000},(_,i)=>mapMobType(2,(i+.5)/1000));time=360;var bmix=Array.from({length:1000},(_,i)=>mapMobType(2,(i+.5)/1000));time=480;var cmix=Array.from({length:1000},(_,i)=>mapMobType(2,(i+.5)/1000));');
assert(r('!a.includes(43)&&bmix.filter(t=>t===43).length===110&&!bmix.includes(44)&&cmix.filter(t=>t===43).length===100&&cmix.filter(t=>t===44).length===100&&new Set(cmix).size===6'));
for(const id of [43,44]){r(`map=2;enemies=[];spawn(false,${id});spawn(false,${id});spawn(false,${id})`);assert.equal(r("enemies.length"),id===43?1:2);for(const map of [0,1,3,4,5,6,7]){r(`map=${map};enemies=[];spawn(false,${id})`);assert(r('enemies.length===0'));}}
r('map=2;save.bestiary=true;save.bestiaryKills[41]=save.bestiaryKills[42]=save.bestiaryKills[43]=save.bestiaryKills[44]=1;bestiary()');
const text=a.get("panel").innerHTML,area=text.split("КРОВАВАЯ ДЕРЕВНЯ")[1].split("БОЛОТО")[0];for(const name of ["Звонарь могил","Гробовщик-заслонщик","Праховик","Ночной вылазчик"])assert(area.includes(name));
console.log('PASS six ordinary native Village types with staged arrivals, unchanged 100% spawn mix, other seven maps excluded.');
