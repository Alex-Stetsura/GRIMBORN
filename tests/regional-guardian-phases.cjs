const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const report={cases:0,weakSideHits:0,strongSideHits:0,dryRoutes:0,tombsMoved:0,walkForward:0,walkBack:0,projectileCover:0,dashBlocked:0,actualDashBlocked:0,playerNoCrush:0,activeDeath:0,cleanup:0,crowd:0,render:0};
for(const hz of [22,60])for(const heroId of [0,2])for(const radius of [160,285])for(const region of [1,3,6]){
 const app=load(root,[390,844]),r=app.run,dt=1/hz;
 function setup(crowd){
  r(`main();hero=${heroId};map=${region};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.inv=0;p.crit=0;enemies=[];time=1800;var g=spawnFinalGuardian();var ar=GuardianArena.snapshot();var a0=NaN;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=ar.x+Math.cos(a)*${radius},y=ar.y+Math.sin(a)*${radius};if(!LocationGeometry.blocked(map,ar.x,ar.y,24)&&!LocationGeometry.blocked(map,x,y,12)){a0=a;break;}}if(!Number.isFinite(a0))throw Error('fixture legal position');Object.assign(p,{x:ar.x+Math.cos(a0)*${radius},y:ar.y+Math.sin(a0)*${radius},dx:-Math.sin(a0),dy:Math.cos(a0)});Object.assign(g,{x:ar.x,y:ar.y,hp:g.max*.69,attack:999});var origin={x:g.x,y:g.y};var initialGold=gold;`);
  if(crowd){r(`for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=a0+i*Math.PI/18;const pos=LocationGeometry.free(map,g.x+Math.cos(a)*(108+(i%3)*26),g.y+Math.sin(a)*(108+(i%3)*26),11);Object.assign(e,pos)}`);assert(r('enemies.filter(e=>!e.big&&!e.dead).length===36'));report.crowd++;}
  r(`hit(g,g.max*.03,'normal',{terrainDamage:true});updateEnemies(${dt});`);
  assert.equal(r('g.phase'),2);assert(r('!!RegionalGuardianPhases.active()'));report.cases++;
 }
 const step=`time+=${dt};updatePlayer(${dt});updateEnemies(${dt});`;
 setup(true);r('RegionalGuardianPhases.draw();RegionalGuardianPhases.labels()');report.render++;
 r(`var q=g.regionalPhase,old=q.crypt?.blocks.map(b=>({x:b.x,y:b.y}));mx=my=0;for(let i=0;i<${Math.ceil(1/dt)};i++){${step}}`);
 if(region===1){
  assert(r('RegionalGuardianPhases.factor(g)===.72||RegionalGuardianPhases.factor(g)===1.12'));
  // Walk actual path towards vulnerable side, taking no shortcuts.
  r(`var sawStrong=false,sawWeak=false;for(let i=0;i<${Math.ceil(10/dt)};i++){const a=Math.atan2(p.y-g.y,p.x-g.x),da=Math.atan2(Math.sin(q.a-a),Math.cos(q.a-a));const side=Math.sign(da)||1;mx=-Math.sin(a)*side;my=Math.cos(a)*side;const factor=RegionalGuardianPhases.factor(g);sawStrong ||= factor===.72;sawWeak ||= factor===1.12;if(sawStrong&&sawWeak)break;${step}}`);
  assert(r('sawWeak'),r('JSON.stringify({p:{x:p.x,y:p.y},g:{x:g.x,y:g.y},a:q.a,fac:RegionalGuardianPhases.factor(g),sawStrong,sawWeak})'));report.weakSideHits++;
  // Actual nonterrain damage is factored and terrain still bypasses.
  r('var oldHp=g.hp,fac=RegionalGuardianPhases.factor(g);hit(g,20,"normal");var damage=oldHp-g.hp;');assert(r('damage>0&&fac!==1'));report.strongSideHits++;
 }else if(region===3){
  assert(r('q.islands.length>=1&&RegionalGuardianPhases.movement()===.86'));
  r(`var goal=q.islands[0],walk=0;while(dist(p,goal)>28&&walk++<${Math.ceil(7/dt)}){const n=dist(p,goal);mx=(goal.x-p.x)/n;my=(goal.y-p.y)/n;${step}}`);
  assert(r('RegionalGuardianPhases.movement()===1'),r('JSON.stringify({walk,goal,p:{x:p.x,y:p.y}})'));report.dryRoutes++;
 }else{
  assert(r('q.crypt.blocks.length===2&&q.crypt.corridors.every(Boolean)&&NecropolisShift.obstacles().length===2'),r('JSON.stringify(q.crypt)'));
  r(`var z=q.crypt,b=z.blocks[0];var center={x:b.x+b.w/2,y:b.y+b.h/2},through=z.axis==="x"?[{x:center.x,y:b.y-24},{x:center.x,y:b.y+b.h+24}]:[{x:b.x-24,y:center.y},{x:b.x+b.w+24,y:center.y}];var blocked=LocationGeometry.projectileBlock(map,through[0].x,through[0].y,through[1].x-through[0].x,through[1].y-through[0].y,1);var dashProbe={...through[0]};LocationGeometry.move(map,dashProbe,through[1].x-through[0].x,through[1].y-through[0].y,12);`);
  assert(r('blocked?.o?.movingCrypt&&dist(dashProbe,through[1])>20&&!LocationGeometry.blocked(map,dashProbe.x,dashProbe.y,12)'));report.projectileCover++;report.dashBlocked++;
  // Cross the real gap in both directions. Move the actual player by the
  // native input update, with ordinary mobs active; no teleport.
  r(`var walked=0,passed=0;function currentGate(side){const a=z.blocks[0],b=z.blocks[1],offset=z.axis==="x"?((a.x+a.w+b.x)/2-z.at.x):((a.y+a.h+b.y)/2-z.at.y);return z.axis==="x"?{x:z.at.x+offset,y:z.at.y+side*66}:{x:z.at.x+side*66,y:z.at.y+offset};}function walkToSide(side,max){let n=0;while(n++<max){const pt=currentGate(side),d=dist(p,pt);if(d<=8){mx=my=0;return true;}mx=(pt.x-p.x)/d;my=(pt.y-p.y)/d;${step}if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error("actual player overlapped a wall");}mx=my=0;return false;}var side=dist(p,currentGate(-1))<dist(p,currentGate(1))?-1:1;var legal=walkToSide(side,${Math.ceil(5/dt)});var crossed=legal&&walkToSide(-side,${Math.ceil(4/dt)});var returned=crossed&&walkToSide(side,${Math.ceil(4/dt)});var startPt=currentGate(side),endPt=currentGate(-side);`);
  assert(r('crossed&&returned'),r('JSON.stringify({p:{x:p.x,y:p.y},legal,crossed,returned,startPt,endPt,z:{axis:z.axis,stage:z.stage,blocks:z.blocks,moved:z.moved}})'));report.walkForward++;report.walkBack++;
  assert(r('z.moved>20&&z.blocks.every(b=>!LocationGeometry.blocked(map,b.x-15,b.y-15,1))'),r('JSON.stringify(z)'));report.tombsMoved++;
  // Actual dash activation from a legal controlled fixture beside the current
  // physical tomb, then native movement integration at this test frame rate.
  r(`var obstacle=z.blocks[0],mid={x:obstacle.x+obstacle.w/2,y:obstacle.y+obstacle.h/2},approach=z.axis==="x"?{x:mid.x,y:obstacle.y-20}:{x:obstacle.x-20,y:mid.y},beyond=z.axis==="x"?{x:mid.x,y:obstacle.y+obstacle.h+20}:{x:obstacle.x+obstacle.w+20,y:mid.y};if(LocationGeometry.blocked(map,approach.x,approach.y,12))throw Error("dash fixture blocked");Object.assign(p,approach);p.dash=0;mx=(beyond.x-approach.x)/dist(approach,beyond);my=(beyond.y-approach.y)/dist(approach,beyond);p.dx=mx;p.dy=my;dash();for(let i=0;i<${Math.ceil(.17/dt)};i++)updatePlayer(${dt});mx=my=0;`);
  assert(r('p.dash>0&&dist(p,approach)>1&&dist(p,beyond)>25&&!LocationGeometry.blocked(map,p.x,p.y,12)'));report.actualDashBlocked++;
  // With the player touching the moving surface (but not inside), no
  // physical edge can shove him into the tomb. Resume normal enemies too.
  r(`for(let i=0;i<${Math.ceil(.5/dt)};i++){var px=p.x,py=p.y;${step}if(Math.hypot(p.x-px,p.y-py)>1e-5||LocationGeometry.blocked(map,p.x,p.y,12))throw Error("moving tomb crushed player");}`);
  report.playerNoCrush++;


 }
 assert(r('gold===initialGold'));r('hit(g,g.max*3,"normal",{terrainDamage:true})');assert(r('guardianRun.defeated&&!GuardianArena.active()&&!RegionalGuardianPhases.status()&&NecropolisShift.obstacles().length===0&&Economy.guardianReward()===0'));report.activeDeath++;
 setup(false);r('p.hp=0');assert(r('!RegionalGuardianPhases.status()&&RegionalGuardianPhases.movement()===1&&NecropolisShift.obstacles().length===0'));report.cleanup++;
}
console.log(JSON.stringify(report,null,2));
