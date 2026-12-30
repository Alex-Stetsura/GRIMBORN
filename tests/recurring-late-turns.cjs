const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(id,crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=${({25:4,29:5,37:7})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=0;spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
  let a={x,y},z={x,y:y-100};if(LocationGeometry.blocked(map,z.x,z.y,24)||LocationGeometry.blocked(map,x,y,12)||LocationGeometry.firstBlock(map,z.x,z.y,0,190,24)||LocationGeometry.firstBlock(map,x,y,60,0,12)||LocationGeometry.firstBlock(map,x,y,-60,0,12))continue;
  if(LocationGeometry.firstBlock(map,x,y,0,70,12)||LocationGeometry.firstBlock(map,x,y,0,-70,12)||LocationGeometry.firstBlock(map,x-85,y,170,0,12)||LocationGeometry.blocked(map,x-65,y,12)||LocationGeometry.blocked(map,x+65,y,12))continue;
  found=a;
 }
 if(!found)throw Error("no clear test lane");Object.assign(p,found);Object.assign(b,{x:p.x,y:p.y-100});
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 if(${id}===29){spawn(false,29);var bearer=enemies.at(-1);bearer.elite=null;Object.assign(bearer,{x:p.x-65,y:p.y});if(bearer.big||NightRules.defs[bearer.type]?.support)throw Error("bad bearer "+bearer.type);}
 var starts=[],ends=[],live=[],hurts=[],intercepts=[],shatters=[];GameEvents.on("boss:late-start",v=>starts.push(v));GameEvents.on("boss:late-end",v=>ends.push(v));GameEvents.on("boss:late-live",v=>live.push(v));GameEvents.on("boss:armor-intercept",v=>intercepts.push(v));GameEvents.on("boss:pavise-shatter",v=>shatters.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<480&&!list.length;i++)tick(d);}
 `);return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(25),r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&starts.length===1&&starts[0].kind==="pavise"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringLateTurns.draw(b,X(b.x),Y(b.y))')).includes('ЩИТ-ЗАСЛОН'));
 r(`var origin={x:b.x,y:b.y},target=starts[0].safe,stats=[b.hp,b.max,b.speed,b.damage],k=kills,g=gold;for(let i=0;i<420&&!ends.length;i++){walk(target,${dt});tick(${dt});}`);
 assert(r('ends.length===1&&ends[0].result==="shattered"&&shatters.length===1&&dist(b,origin)>35&&hurts.length===0&&b.hp===stats[0]&&b.speed===stats[2]&&b.damage===stats[3]&&kills===k&&gold===g'));
 a=setup(25,false);r=a.run;r(`trigger(${dt});p.inv=0;till(${dt},ends)`);assert(r('ends.length===1&&ends[0].hit&&hurts.length===1'));
 a=setup(29);r=a.run;r(`trigger(${dt})`);assert(r('starts.length===1&&starts[0].kind==="procession"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringLateTurns.draw(b,X(b.x),Y(b.y))')).includes('ПОСЛАННИК'));
 r(`var target=starts[0].safe;for(let i=0;i<420&&!ends.length;i++){walk(target,${dt});tick(${dt});}`);assert(r('ends.length===1&&ends[0].result==="completed"&&!ends[0].hit'));
 a=setup(29,false);r=a.run;r(`trigger(${dt});var k=kills;hit(starts[0].a,1e9);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="silenced"&&kills===k+1'));
 a=setup(37);r=a.run;r(`trigger(${dt})`);assert(r('starts.length===1&&starts[0].kind==="armor"&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringLateTurns.draw(b,X(b.x),Y(b.y))')).includes('ОСКОЛКИ ДОСПЕХА'));
 r(`var stats=[b.hp,b.max,b.speed,b.damage];till(${dt},live);var origin={x:b.x,y:b.y};for(let i=0;i<420&&!ends.length;i++){walk(starts[0].safe,${dt});tick(${dt});}`);assert(r('ends.length===1&&ends[0].result==="completed"&&!ends[0].hit&&dist(origin,b)>10&&b.hp===stats[0]&&b.speed===stats[2]&&b.damage===stats[3]'));
 a=setup(37,false);r=a.run;
 r(`trigger(${dt});till(${dt},live);var hp=b.hp;
 function shootFrom(x,y){const n=Math.hypot(b.x-x,b.y-y);shots.push({x,y,vx:(b.x-x)/n*900,vy:(b.y-y)/n*900,life:.5,damage:5,kind:"arrow",pierce:1,hitTargets:[]});for(let i=0;i<20;i++)updatePlayerShots(${dt});}
 shootFrom(p.x,p.y);shootFrom(p.x,p.y);`);
 assert(r('intercepts.length===2&&intercepts[0].left===1&&intercepts[1].left===0&&b.hp===hp'));
 r('shootFrom(p.x,p.y)');assert(r('intercepts.length===2&&b.hp<hp'));
 r('var oldHp=b.hp;shootFrom(b.x+80,b.y)');assert(r('intercepts.length===2&&b.hp<oldHp'));
 a=setup(29,false);r=a.run;r(`trigger(${dt});p.inv=0;till(${dt},ends)`);assert(r('ends.length===1&&ends[0].hit&&hurts.length===1'));
 for(const id of [25,29,37]){a=setup(id,false);r=a.run;r(`hit(b,b.max*.75);tick(${dt})`);assert(r('starts.length===1&&b.phase===3&&b.lateTurnState==="warn"'));}
 for(const id of [25,29,37]){a=setup(id,false);r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3'));
 a=setup(id,false);r=a.run;r(`trigger(${dt});var k=kills;hit(b,1e9);hit(b,1e9);tick(${dt})`);assert(r('ends.length===1&&b.dead&&kills===k+1'));}
 for(const id of [25,29,37]){a=setup(id,false);r=a.run;r(`trigger(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('ends.length===1&&ends[0].result==="cancelled"&&GuardianArena.active()'));}
 console.log("PASS",hz,"Hz native late recurring turns, 36 active enemies, actual movement, normal boss rewards and phase cleanup.");
}
