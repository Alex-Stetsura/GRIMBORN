const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const a=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root),r=a.run;
let blocked=0,clear=0,volley=0;
for(let m=0;m<8;m++){
 r(`main();hero=2;level=0;map=${m};start();clearProjectiles();enemies=[];p.hp=p.max=155;p.inv=0;var qa_o=LocationGeometry.cell(map,1,1).blocks.find(q=>!["stream","bogPool","abyssRift"].includes(q.kind));var qa_u=LocationGeometry.free(map,qa_o.x-60,qa_o.y+qa_o.h/2,24),qa_v=LocationGeometry.free(map,qa_o.x+qa_o.w+60,qa_o.y+qa_o.h/2,24);var qa_dx=qa_v.x-qa_u.x,qa_dy=qa_v.y-qa_u.y,qa_d=Math.hypot(qa_dx,qa_dy);p.x=qa_v.x;p.y=qa_v.y;p.boneWard=0;p.boneCharges=0;`);
 assert(r('LocationGeometry.projectileBlock(map,qa_u.x,qa_u.y,qa_dx,qa_dy,1)'),`map ${m} obstructed`);
 r('addEnemyShot({x:qa_u.x,y:qa_u.y,vx:qa_dx/qa_d*142,vy:qa_dy/qa_d*142,life:5,damage:20,kind:"ranged",sourceType:5});for(let i=0;i<120;i++)updateEnemyShots(.05)');
 assert.equal(r("p.hp"),155,`enemy arrow blocked map ${m}`);assert.equal(r("enemyShots.length"),0);
 r('p.x=qa_u.x;p.y=qa_u.y;p.crit=0;var qa_target={x:qa_v.x,y:qa_v.y,type:0,hp:500,max:500,dead:false,big:false};enemies=[qa_target];for(const kind of ["arrow","spear"]){addShot({x:p.x,y:p.y,vx:qa_dx/qa_d*240,vy:qa_dy/qa_d*240,life:5,damage:30,pierce:3,hitTargets:[],kind});for(let i=0;i<90;i++)updatePlayerShots(.05);}');
 assert.equal(r('qa_target.hp'),500,`player arrow/spear blocked map ${m}`);assert(r('shots.every(b=>b.life<=0)'));blocked++;
 // Same native paths on unobstructed ground.
 r('p.x=100;p.y=0;p.hp=155;p.inv=0;addEnemyShot({x:0,y:0,vx:142,vy:0,life:3.1,damage:20,kind:"ranged",sourceType:5});for(let i=0;i<50;i++)updateEnemyShots(.05);');
 assert.equal(r("p.hp"),135,`open arrow ${m}`);
 r('p.x=0;p.y=0;qa_target.x=100;qa_target.y=0;qa_target.hp=500;for(const kind of ["arrow","spear"]){addShot({x:p.x,y:p.y,vx:240,vy:0,life:1.9,damage:30,pierce:3,hitTargets:[],kind});for(let i=0;i<50;i++)updatePlayerShots(.05);}');
 assert.equal(r("qa_target.hp"),440,`open hero arrow/spear ${m}`);clear++;
 for(let phase=1;phase<=3;phase++){
  r(`var qa_archer={x:qa_u.x,y:qa_u.y,type:5,big:true,dead:false,hp:1000,max:1000,hit:0,bladeCD:0};p.x=qa_v.x;p.y=qa_v.y;p.hp=155;p.inv=0;initRecurringBoss(qa_archer,1);qa_archer.phase=${phase};beginRecurringWarning(qa_archer);`);
  assert(r('qa_archer.specialZones.length>0'),`warning exists ${m}/${phase}`);
  assert(r('qa_archer.specialZones.every(q=>!LocationGeometry.projectileBlock(map,q.x,q.y,Math.cos(q.a)*q.len,Math.sin(q.a)*q.len,q.w))'));
  assert(!r('insideBossSpecial(qa_archer,p.x,p.y)'),`blocked boss warning ${m}/${phase}`);
  r('finishRecurringSpecial(qa_archer);while(qa_archer.specialActive>0)advanceRecurringSpecial(qa_archer,.025)');
  assert.equal(r("p.hp"),155);
  r(`qa_archer.x=0;qa_archer.y=0;p.x=100;p.y=0;p.inv=0;beginRecurringWarning(qa_archer);var qa_openCount=qa_archer.specialZones.length;finishRecurringSpecial(qa_archer);while(qa_archer.specialActive>0)advanceRecurringSpecial(qa_archer,.025);`);
  assert.equal(r("qa_openCount"),(3+(phase-1)*2)*6);assert(r("p.hp<155&&qa_archer.specialHit"));
  volley++;
 }
}
// Air gaps are not invisible walls in flight. All three cover types retain
// their grounded collision and permit flight in this controlled direct ray.
for(const [m,kind] of [[0,"stream"],[3,"bogPool"],[7,"abyssRift"]]){
 r(`map=${m};var qa_gap=LocationGeometry.cell(map,1,1).blocks.find(q=>q.kind===${JSON.stringify(kind)});var qa_a0={x:qa_gap.x+qa_gap.w/2,y:qa_gap.y-30};var qa_span=qa_gap.h+60;var qa_a1={x:qa_a0.x,y:qa_a0.y+qa_span};`);
 assert(r('LocationGeometry.firstBlock(map,qa_a0.x,qa_a0.y,0,qa_span,1)'));assert(!r('LocationGeometry.projectileBlock(map,qa_a0.x,qa_a0.y,0,qa_span,1)'));
 r('p.x=qa_a1.x;p.y=qa_a1.y;p.hp=155;p.inv=0;addEnemyShot({x:qa_a0.x,y:qa_a0.y,vx:0,vy:142,life:5,damage:20,kind:"ranged",sourceType:5});for(let i=0;i<80;i++)updateEnemyShots(.05);');assert.equal(r('p.hp'),135);
}
// Nearest obstructed qa_target must not consume the real basic/spear cooldown.
// TEST.126 restricted initial auto-aim to the projected visible body. The
// original ±138/160 horizontal fixture is entirely offscreen in the default
// 390×844 portrait (logical W=195). Preserve the original geometry/range,
// assert that NO offscreen cast occurs, then rotate the real viewport. In
// 844×390 the exact same two bodies are on screen: the nearer body is behind
// solid cover, the farther body is clear. Strengthen rather than remove
// either the aim or the actual hit test.
r('main();hero=2;map=0;level=0;start();var qa_tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="tree");p.x=qa_tree.x-50;p.y=qa_tree.y+qa_tree.h/2;p.range=260;p.damage=30;p.crit=0;var qa_hidden={x:qa_tree.x+qa_tree.w+50,y:p.y,type:0,hp:500,max:500,dead:false,big:false},qa_visible={x:p.x-160,y:p.y,type:0,hp:500,max:500,dead:false,big:false};enemies=[qa_hidden,qa_visible];p.multi=1;p.spear=1;p.cool=p.spearCD=0;var qa_start={x:p.x,y:p.y,range:p.range};');
assert(r('W===195&&H===422&&dist(p,qa_hidden)<dist(p,qa_visible)&&dist(p,qa_visible)<p.range'));
assert(r('!visibleCombatBody(qa_hidden)&&!visibleCombatBody(qa_visible)'));
assert(r('!!LocationGeometry.projectileBlock(map,p.x,p.y,qa_hidden.x-p.x,qa_hidden.y-p.y,1)&&!LocationGeometry.projectileBlock(map,p.x,p.y,qa_visible.x-p.x,qa_visible.y-p.y,1)'));
r('updateWeapons(.01)');
assert(r('shots.length===0&&p.cool<=0&&p.spearCD===0&&qa_hidden.hp===500&&qa_visible.hp===500'),"offscreen bodies cannot consume either cooldown");
r('innerWidth=844;innerHeight=390;resize()');
assert(r('W===422&&H===195&&p.x===qa_start.x&&p.y===qa_start.y&&p.range===qa_start.range&&visibleCombatBody(qa_hidden)&&visibleCombatBody(qa_visible)'));
assert(r('autoTarget()===qa_hidden&&autoTarget(p,[],p.range,"projectile")===qa_visible'),"nearer body really is visible but obstructed");
r('var qa_hits=[];GameEvents.on("analytics:damage-dealt",v=>{if(v.enemy===qa_hidden||v.enemy===qa_visible)qa_hits.push({kind:v.baseKind,visible:v.enemy===qa_visible});});updateWeapons(.01)');
assert(r('shots.filter(b=>["arrow","spear"].includes(b.kind)).every(b=>b.vx<0)'));assert(r('shots.some(b=>b.kind==="arrow")&&shots.some(b=>b.kind==="spear")&&p.cool>0&&p.spearCD>0'));
r('for(let i=0;i<80;i++)updatePlayerShots(.025)');assert.equal(r('qa_hidden.hp'),500);assert(r('qa_visible.hp<500'));
assert(r('qa_hits.length===2&&qa_hits.every(v=>v.visible)&&qa_hits.some(v=>v.kind==="arrow")&&qa_hits.some(v=>v.kind==="spear")&&Math.abs(qa_visible.hp-435.2)<.00001'),"both real weapons hit the same clear body exactly once");
// Ordinary qa_archer finds line of fire rather than wasting all shots.
r('var qa_ai={x:qa_hidden.x,y:qa_hidden.y,type:5,big:false,dead:false,speed:45,damage:5,hp:800,max:800,hit:0,bladeCD:0,shootCD:0,shootWarn:0,archerCadence:1};enemies=[qa_ai];clearProjectiles();var qa_startedWarn=0;for(let i=0;i<240;i++){updateEnemies(.025);if(qa_ai.shootWarn>0)qa_startedWarn++;}');assert(r('qa_startedWarn>0'),"qa_archer should move around cover and reacquire");
// Continuous low-FPS hit and piercing order; expiry cannot hit beyond life.
r('enemies=[];clearProjectiles();p.x=50;p.y=0;p.hp=155;p.inv=0;p.boneWard=0;addEnemyShot({x:0,y:0,vx:500,vy:0,life:1,damage:20,kind:"ranged",sourceType:5});updateEnemyShots(.2)');assert.equal(r("p.hp"),135);
r('p.hp=155;p.inv=0;addEnemyShot({x:0,y:0,vx:500,vy:0,life:.01,damage:20,kind:"ranged",sourceType:5});updateEnemyShots(.2)');assert.equal(r("p.hp"),155);
r('p.x=0;p.y=0;var qa_e1={x:25,y:0,type:0,hp:500,max:500,dead:false,big:false},qa_e2={x:60,y:0,type:0,hp:500,max:500,dead:false,big:false};enemies=[qa_e2,qa_e1];addShot({x:0,y:0,vx:500,vy:0,life:1,damage:30,pierce:1,hitTargets:[],kind:"arrow"});updatePlayerShots(.2)');assert.equal(r("qa_e1.hp"),470);assert.equal(r("qa_e2.hp"),500);
// Shields consume a charge only for a physical ray on their own side.
r('p.x=qa_tree.x+qa_tree.w+50;p.y=qa_tree.y+qa_tree.h/2;p.hp=155;p.inv=0;p.boneWard=10;p.boneCharges=2;p.boneRadius=100;clearProjectiles();addEnemyShot({x:qa_tree.x-80,y:p.y,vx:142,vy:0,life:3.1,damage:20,kind:"ranged",sourceType:5});for(let i=0;i<90;i++)updateEnemyShots(.05)');assert.equal(r("p.boneCharges"),2);assert.equal(r("p.hp"),155);
r('p.x=100;p.y=0;addEnemyShot({x:-30,y:0,vx:142,vy:0,life:3.1,damage:20,kind:"ranged",sourceType:5});for(let i=0;i<50;i++)updateEnemyShots(.05)');assert.equal(r("p.boneCharges"),1);assert.equal(r("p.hp"),155);
console.log("PASS direct enemy arrows/hero arrows/spears blocked and clear on "+blocked+" maps each; "+volley+" blocked/open crimson archer phases; water gaps, visible-target selection, reposition, swept hit, expiry, shield, piercing order");
