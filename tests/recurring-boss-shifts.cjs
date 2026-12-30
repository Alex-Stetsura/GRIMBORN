const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(id,crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=${({5:0,8:1,22:3})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=${({5:5,8:0,22:1})[id]};if(${id}===5)bossSpawnCount=EnemyTypes.bossPool().indexOf(5);spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var wall=null;
 if(${id}===8){for(let x=-3;x<=3&&!wall;x++)for(let y=-3;y<=3&&!wall;y++)for(const w of LocationGeometry.cell(1,x,y).blocks){if(w.kind!=="caveWall"||w.w<80)continue;const xx=w.x+w.w/2,by=w.y-110,py=w.y-42;if(!LocationGeometry.blocked(1,xx,by,24)&&!LocationGeometry.blocked(1,xx,py,12)&&!LocationGeometry.firstBlock(1,xx,by,0,68,24)&&!LocationGeometry.firstBlock(1,xx,py,44,0,12)){wall=w;break;}}if(!wall)throw Error("no genuine cave cover");Object.assign(b,{x:wall.x+wall.w/2,y:wall.y-110});Object.assign(p,{x:b.x,y:wall.y-42});}
 else{Object.assign(p,{x:0,y:0});Object.assign(b,{x:0,y:-100});}
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[],locks=[],sticks=[],armed=[],pinned=[],hurts=[],attacks=[];GameEvents.on("boss:shift-start",v=>starts.push({...v,at:time}));GameEvents.on("boss:shift-end",v=>ends.push({...v,at:time}));GameEvents.on("boss:troll-lock",v=>locks.push({...v,at:time}));GameEvents.on("boss:troll-stuck",v=>sticks.push({...v,at:time}));GameEvents.on("boss:snare-armed",v=>armed.push({...v,at:time}));GameEvents.on("boss:snare-pinned",v=>pinned.push({...v,at:time}));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});GameEvents.on("enemy:attack",v=>{if(v===b)attacks.push(v.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<420&&!list.length;i++)tick(d);}
 `);return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(5),r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.recurringShiftState==="warn"&&starts.length===1&&starts[0].kind==="quiver"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringBossShifts.draw(b,X(b.x),Y(b.y))')).includes('КОЛЧАН'));
 r(`var origin={x:b.x,y:b.y},target=starts[0].point,stats=[b.hp,b.max,b.speed,b.damage],k=kills,g=gold;for(let i=0;i<240&&!ends.length;i++){walk(target,${dt});tick(${dt});}`);
 assert(r('ends.length===1&&ends[0].result==="intercepted"&&dist(origin,b)<.01&&b.shootWarn===0&&b.shootCD>=1.6&&b.hp===stats[0]&&b.speed===stats[2]&&b.damage===stats[3]&&kills===k&&gold===g'));
 a=setup(5);r=a.run;r(`trigger(${dt});var origin={x:b.x,y:b.y},target=starts[0].point;till(${dt},ends)`);
 assert(r('ends.length===1&&ends[0].result==="retrieved"&&dist(b,target)<=RecurringBossShifts.Q.reach+.1&&dist(b,origin)>20&&b.shootCD>=.85'));
 r(`for(let i=0;i<180;i++)tick(${dt})`);assert(r('starts.length===1&&!b.recurringShiftState'));
 a=setup(5,false);r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3'));
 a=setup(5,false);r=a.run;r(`trigger(${dt});var k=kills;hit(b,1e9);hit(b,1e9);tick(${dt})`);assert(r('ends.length===1&&b.dead&&kills===k+1'));
 console.log('PASS',hz,'Hz: actual archer phase, 36 crowd, physical quiver intercept vs boss retrieval, finite silence, unchanged stats/reward, phase III/death cleanup.');
 a=setup(8);r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.recurringShiftState==="warn"&&starts.length===1&&starts[0].kind==="troll"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringBossShifts.draw(b,X(b.x),Y(b.y))')).includes('ТАРАН ОПОРЫ'));
 r(`var origin={x:b.x,y:b.y},stats=[b.hp,b.max,b.speed,b.damage],k=kills,g=gold;till(${dt},locks);var lock=locks[0],target=lock.safe;for(let i=0;i<240&&!sticks.length;i++){walk(target,${dt});tick(${dt});if(LocationGeometry.blocked(map,b.x,b.y,24))throw Error("through cave wall");}`);
 assert(r('locks.length===1&&sticks.length===1&&!sticks[0].hit&&dist(b,lock.point)<1&&dist(origin,b)>35&&hurts.length===0&&!LocationGeometry.blocked(map,b.x,b.y,24)&&b.recurringShiftState==="stuck"'));
 r(`till(${dt},ends)`);assert(r('ends.length===1&&ends[0].result==="freed"&&b.hp===stats[0]&&b.speed===stats[2]&&b.damage===stats[3]&&kills===k&&gold===g'));
 a=setup(8,false);r=a.run;r(`trigger(${dt});p.inv=0;till(${dt},sticks)`);assert(r('sticks.length===1&&sticks[0].hit&&hurts.length===1&&hurts[0].kind==="boss-special"'));
 a=setup(8,false);r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3'));
 a=setup(8,false);r=a.run;r(`trigger(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&GuardianArena.active()'));
 console.log('PASS',hz,'Hz: actual cave wall charge, 36 crowd, real lateral walk dodge and actual hit when standing, actual terrain stop and finite stuck recovery, phase III/arena cleanup.');
 a=setup(22);r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.recurringShiftState==="warn"&&starts.length===1&&starts[0].kind==="snare"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringBossShifts.draw(b,X(b.x),Y(b.y))')).includes('СТАВИТ КАПКАН'));
 r(`till(${dt},armed);var q=armed[0].point,origin={x:b.x,y:b.y},target={x:origin.x+2*(q.x-origin.x),y:origin.y+2*(q.y-origin.y)};for(let i=0;i<420&&!pinned.length&&!ends.length;i++){walk(target,${dt});tick(${dt});}`);
 assert(r('pinned.length===1&&b.recurringShiftState==="snared"&&dist(b,q)<18&&hurts.length===0'));
 r(`till(${dt},ends)`);assert(r('ends.length===1&&ends[0].result==="pinned"'));
 a=setup(22,false);r=a.run;r(`trigger(${dt});till(${dt},armed);p.inv=0;var q=armed[0].point;for(let i=0;i<240&&!ends.length;i++){walk(q,${dt});tick(${dt});}`);
 assert(r('ends.length===1&&ends[0].result==="hero-sprung"&&ends[0].hit&&p.nightSlowUntil>time&&hurts.length>=1'));
 a=setup(22,false);r=a.run;r(`trigger(${dt});till(${dt},armed);hit(b,1e9);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.dead'));
 a=setup(22,false);r=a.run;r(`trigger(${dt});till(${dt},armed);time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&GuardianArena.active()'));
 a=setup(22,false);r=a.run;r(`trigger(${dt});till(${dt},armed);hit(b,b.max*.35);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3'));
 a=setup(22,false);r=a.run;r(`trigger(${dt});till(${dt},armed);till(${dt},ends)`);assert(r('ends.length===1&&ends[0].result==="expired"'));
 console.log('PASS',hz,'Hz: actual native Swamp trapper, 36 crowd, actual player movement baited boss into same armed trap, hero contact can trigger damage and existing slow, death/arena cleanup.');
}
