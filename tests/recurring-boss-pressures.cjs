const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(id,crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=${({1:0,9:1,10:2})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=${({1:1,9:1,10:0})[id]};if(${id}===1)bossSpawnCount=EnemyTypes.bossPool().indexOf(1);spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var wall=null;
 if(${id}===10){for(let x=-3;x<=3&&!wall;x++)for(let y=-3;y<=3&&!wall;y++)for(const w of LocationGeometry.cell(2,x,y).blocks){if(w.kind!=="plagueHouse"||w.w<80)continue;const xx=w.x+w.w/2,by=w.y-145,py=w.y-75;if(!LocationGeometry.blocked(2,xx,by,24)&&!LocationGeometry.blocked(2,xx,py,12)&&!LocationGeometry.firstBlock(2,xx,by,0,70,24)&&!LocationGeometry.firstBlock(2,xx,py,46,0,12)){wall=w;break;}}if(!wall)throw Error("no genuine Village wall");Object.assign(b,{x:wall.x+wall.w/2,y:wall.y-145});Object.assign(p,{x:b.x,y:wall.y-75});}
 else{Object.assign(p,{x:0,y:0});Object.assign(b,{x:0,y:-104});}
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[],commits=[],released=[],landed=[],pivots=[],hurts=[];GameEvents.on("boss:pressure-turn-start",v=>starts.push({...v,at:time}));GameEvents.on("boss:pressure-turn-end",v=>ends.push({...v,at:time}));GameEvents.on("boss:pressure-turn-commit",v=>commits.push({...v,at:time}));GameEvents.on("boss:acid-shell-released",v=>released.push({...v,at:time}));GameEvents.on("boss:acid-shell-landed",v=>landed.push({...v,at:time}));GameEvents.on("boss:executioner-pivot",v=>pivots.push({...v,at:time}));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<420&&!list.length;i++)tick(d);}
 `);return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(1),r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.recurringPressureState==="warn"&&starts.length===1&&starts[0].kind==="abbot"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringBossPressures.draw(b,X(b.x),Y(b.y))')).includes('ЦЕПЬ ПАНИХИДЫ'));
 r(`var origin={x:b.x,y:b.y},target=starts[0].safe,goal=starts[0].end,stats=[b.hp,b.max,b.speed,b.damage],k=kills,g=gold;for(let i=0;i<300&&!ends.length;i++){walk(target,${dt});tick(${dt});}`);
 assert(r('ends.length===1&&ends[0].result==="procession-complete"&&!ends[0].hit&&dist(b,goal)<1&&dist(b,origin)>85&&dist(p,target)<3&&b.hp===stats[0]&&b.speed===stats[2]&&b.damage===stats[3]&&kills===k&&gold===g'));
 a=setup(1,false);r=a.run;r(`trigger(${dt});p.inv=0;till(${dt},ends)`);assert(r('ends.length===1&&ends[0].hit&&hurts.length===1'));
 // The same anchor-to-body tether is visibly clipped by real Forest
 // cover. A hero standing behind it remains safe even when the real ghost
 // flies past and the uncropped line would have intersected the hero.
 a=setup(1,false);r=a.run;r(`var cover=null;for(let x=-3;x<=3&&!cover;x++)for(let y=-3;y<=3&&!cover;y++)for(const w of LocationGeometry.cell(0,x,y).blocks){if(w.kind!=="tree"&&w.kind!=="fallenLog")continue;let xx=w.x+w.w/2,by=w.y-26,py=w.y+w.h+18;if(!LocationGeometry.blocked(0,xx,by,8)&&!LocationGeometry.blocked(0,xx,py,12)&&!LocationGeometry.blocked(0,xx,py+48,24)&&!LocationGeometry.firstBlock(0,xx,py,46,0,12)){cover=w;break;}}if(!cover)throw Error("no genuine Forest cover");Object.assign(b,{x:cover.x+cover.w/2,y:cover.y-26});Object.assign(p,{x:b.x,y:cover.y+cover.h+18});p.inv=0;trigger(${dt});till(${dt},ends)`);
 assert(r('starts.length===1&&ends.length===1&&!ends[0].hit&&hurts.length===0&&LocationGeometry.projectileBlock(0,starts[0].origin.x,starts[0].origin.y,p.x-starts[0].origin.x,p.y-starts[0].origin.y,1)'));
 a=setup(1,false);r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3&&!b.recurringPressureForm'));
 a=setup(1,false);r=a.run;r(`trigger(${dt});hit(b,1e9);tick(${dt})`);assert(r('ends.length===1&&b.dead&&!b.recurringPressureForm'));
 console.log('PASS',hz,'Hz: actual Abbot phase/36 crowd, physical curved body route, real tether hit vs actual safe walk, no extra reward/stats, phase III/death cleanup.');
 a=setup(9);r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.recurringPressureState==="warn"&&starts.length===1&&starts[0].kind==="acid"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringBossPressures.draw(b,X(b.x),Y(b.y))')).includes('ОБОЛОЧКА'));
 r(`var origin={x:b.x,y:b.y},target=starts[0].safe,goal=starts[0].end,stats=[b.hp,b.max,b.speed,b.damage],k=kills,g=gold,gemsBefore=gems.length,count=enemies.length;for(let i=0;i<300&&!landed.length;i++){walk(target,${dt});tick(${dt});}`);
 assert(r('released.length===1&&landed.length===1&&!landed[0].hit&&dist(landed[0].point,goal)<1&&dist(b,origin)>10&&dist(p,target)<3&&AcidTrails.some(q=>q.colossus===b&&dist(q,goal)<1)&&b.hp===stats[0]&&b.speed===stats[2]&&b.damage===stats[3]&&kills===k&&gold===g&&gems.length===gemsBefore&&enemies.length===count&&!b.recurringPressureForm'));
 a=setup(9,false);r=a.run;r(`trigger(${dt});p.inv=0;till(${dt},landed)`);assert(r('landed.length===1&&landed[0].hit&&hurts.length>=1&&hurts[0].kind==="boss-special"'));
 a=setup(9,false);r=a.run;r(`var w=null;for(let x=-3;x<=3&&!w;x++)for(let y=-3;y<=3&&!w;y++){w=LocationGeometry.cell(1,x,y).blocks.find(o=>o.kind==="caveWall"&&o.w>80);}if(!w)throw Error("no cave wall");Object.assign(b,{x:w.x+w.w/2,y:w.y-30});Object.assign(p,{x:b.x,y:w.y+w.h+24});trigger(${dt})`);
 assert(r('b.phase===2&&starts.length===0&&!b.recurringPressureUsed'));
 a=setup(9,false);r=a.run;r(`trigger(${dt});till(${dt},released);var k=kills;hit(b,1e9);hit(b,1e9);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.dead&&kills===k+1&&!b.recurringPressureForm'));
 a=setup(9,false);r=a.run;r(`trigger(${dt});till(${dt},released);time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&GuardianArena.active()'));
 console.log('PASS',hz,'Hz: actual Acid Colossus phase/36 crowd, physically detached shell vs main boss moving independently, real hit/dodge, bounded existing acid pool endpoint, no extra target or reward, death/arena cleanup.');
 a=setup(10);r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.recurringPressureState==="warn"&&starts.length===1&&starts[0].kind==="executioner"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringBossPressures.draw(b,X(b.x),Y(b.y))')).includes('КРЮК'));
 r(`var origin={x:b.x,y:b.y},target=starts[0].safe,goal=starts[0].pivotEnd,stats=[b.hp,b.max,b.speed,b.damage],k=kills,g=gold;for(let i=0;i<300&&!ends.length;i++){walk(target,${dt});tick(${dt});if(LocationGeometry.blocked(map,b.x,b.y,24))throw Error("body passed through wall");}`);
 assert(r('pivots.length===1&&ends.length===1&&ends[0].result==="hook-released"&&!ends[0].hit&&dist(b,goal)<1&&dist(b,origin)>40&&dist(p,target)<3&&b.hp===stats[0]&&b.speed===stats[2]&&b.damage===stats[3]&&kills===k&&gold===g'));
 a=setup(10,false);r=a.run;r(`trigger(${dt});var oldP={x:p.x,y:p.y};p.inv=0;till(${dt},ends)`);assert(r('ends.length===1&&ends[0].hit&&hurts.length===1&&hurts[0].kind==="boss-special"&&dist(oldP,p)<.01'));
 a=setup(10,false);r=a.run;r(`trigger(${dt});till(${dt},commits);time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&GuardianArena.active()'));
 a=setup(10,false);r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3'));
 console.log('PASS',hz,'Hz: actual Village Executioner phase/36 crowd, real cover cleaver anchor, body reels and pivots on terrain-safe path, actual walk dodge and actual hit, no pulling player or stale point damage, unchanged rewards and stats, phaseIII/arena cleanup.');
}
