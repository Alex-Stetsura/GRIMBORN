/* Native controlled ordinary Swamp QA: current geometry, real player input,
   renderer draw commands, actual night hazard and ordinary contact. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]),out=process.argv[3],source=fs.readFileSync(path.join(root,'tests','regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',source+';return load;')(require,path.join(root,'tests')),a=load(root),r=a.run;
r(`var qaE,qaHits=[],qaDefended=[],qaOrigin;
GameEvents.on('player:hurt',q=>{const at={x:q.x,y:q.y};qaHits.push({kind:q.kind,type:q.sourceType,damage:q.damage,time,x:at.x,y:at.y,sx:q.sourceX,sy:q.sourceY,actualEnemyDistance:Math.hypot(at.x-qaE.x,at.y-qaE.y),insideMarked:(qaE.nightZones||[]).some(z=>insideBossZone(z,at.x,at.y)&&!LocationGeometry.firstBlock(map,z.x,z.y,at.x-z.x,at.y-z.y,0)),insideVenom:NightHazards.some(z=>z.kind==='venom'&&z.life>0&&dist(z,at)<z.radius&&!LocationGeometry.firstBlock(map,z.x,z.y,at.x-z.x,at.y-z.y,0))});});
GameEvents.on('player:defended',q=>qaDefended.push(q.kind));
function qaFresh(h,type,d,covered=false){main();map=3;hero=h;level=1;start();encounterPlan=null;sideQuest=sideSecret=null;time=1012;p.need=1e9;p.cool=1e9;p.inv=0;mx=my=0;keys={};enemies=[];enemyShots.length=0;resetNightHazards();resetCaveHazards();resetMapEnemyHazards();qaHits=[];qaDefended=[];qaOrigin=null;
 for(let x=-1000;x<1000&&!qaOrigin;x+=70)for(let y=-1000;y<1000&&!qaOrigin;y+=70){if(LocationGeometry.blocked(3,x,y,11)||LocationGeometry.blocked(3,x+d,y,12)||LocationGeometry.firstBlock(3,x,y,d,0,12))continue;if([0,Math.PI/3,Math.PI/2,-Math.PI/2].every(a=>!LocationGeometry.firstBlock(3,x+d,y,Math.cos(a)*80,Math.sin(a)*80,12)))qaOrigin={x,y,d};}
 if(!qaOrigin)throw Error('no genuine open Swamp corridor');spawn(false,type);qaE=enemies[0];if(!qaE||qaE.type!==type)throw Error('wrong native enemy');enemies=[qaE];Object.assign(qaE,{x:qaOrigin.x,y:qaOrigin.y,nightCD:0});p.x=qaOrigin.x+d;p.y=qaOrigin.y;
 if(covered){let wall=null;for(let cx=-3;cx<=3&&!wall;cx++)for(let cy=-3;cy<=3&&!wall;cy++)for(const w of LocationGeometry.cell(3,cx,cy).blocks){const x=w.x-14,y=w.y+w.h*.5,tx=w.x+w.w+14;if(tx-x>=NightRules.defs[type].range||!LocationGeometry.firstBlock(3,x,y,tx-x,0,0)||LocationGeometry.blocked(3,x,y,11)||LocationGeometry.blocked(3,tx,y,12))continue;wall={x,y,tx};break;}if(!wall)throw Error('no real cover in attack range');Object.assign(qaE,{x:wall.x,y:wall.y});p.x=wall.tx;p.y=wall.y;}
}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);updateMapEnemyHazards(dt);updateCaveHazards(dt);updateNightHazards(dt);updateEnemyShots(dt);if(LocationGeometry.blocked(3,p.x,p.y,12))throw Error('illegal player position');}
function qaBegin(dt){for(let i=0;i<6&&!qaE.nightWarn;i++)qaTick(dt);if(!qaE.nightWarn)throw Error('warning missing');}
function qaWarn(){return qaE.nightWarn||0;}
function qaCommit(dt){while(qaWarn()&&nightAimTracking(qaE))qaTick(dt);}
function qaGeometry(){return JSON.stringify((qaE.nightZones||[]).map(({fired,...q})=>q));}
function qaWalk(x,y,dt){const dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy);const a=n<.001?0:Math.min(1,n/(p.speed*nightSlowFactor()*dt));mx=n<.001?0:dx/n*a;my=n<.001?0:dy/n*a;qaTick(dt);}
function qaSlow(dt){nightField({x:p.x,y:p.y,r:29,t:0},NightRules.defs[22],{damage:8});updateNightHazards(dt);}
function qaToad(dt,mode,slow){const start={x:p.x,y:p.y},remain=qaWarn(),geo=qaGeometry(),z=JSON.parse(geo),speed=p.speed,slowFactor=nightSlowFactor();let target=start;
 if(mode==='enter-disc')target={x:z[0].x,y:z[0].y};else if(mode==='walk-gap')target={x:start.x+Math.cos(Math.PI/3)*65,y:start.y+Math.sin(Math.PI/3)*65};else if(mode==='dash-gap'){mx=Math.cos(Math.PI/3);my=Math.sin(Math.PI/3);p.dx=mx;p.dy=my;dash();target={x:start.x+Math.cos(Math.PI/3)*90,y:start.y+Math.sin(Math.PI/3)*90};}
 while(qaWarn()>0||qaE.nightActive>0){qaWalk(target.x,target.y,dt);if(qaGeometry()!==geo)throw Error('toad mark drifts');}
 // Keep actual venom alive long enough to show the damage field, but stop
 // before a second warning. Walk target remains legal through geometry.
 for(let i=0;i<Math.ceil(1.7/dt);i++)qaWalk(target.x,target.y,dt);
 return {id:23,mode,slow,remain,speed,slowFactor,geo:z,position:{x:p.x,y:p.y},hits:qaHits,defended:qaDefended,hazards:NightHazards.filter(z=>z.kind==='venom').map(z=>({x:z.x,y:z.y,r:z.radius,life:z.life}))};}
function qaDrownedContact(dt,mode){qaFresh(qaHero,21,mode==='stand'?8:12.9);qaE.nightCD=999;const before=dist(p,qaE);if(mode==='retreat')mx=1;if(mode==='dash'){mx=1;p.dx=1;p.dy=0;dash();}qaTick(dt);
 return {id:21,mode,before,after:dist(p,qaE),speed:p.speed,hits:qaHits,defended:qaDefended};}
function qaDrownedLunge(dt,mode,slow){qaFresh(qaHero,21,80);qaBegin(dt);if(slow)qaSlow(dt);qaCommit(dt);const geo=qaGeometry(),remain=qaWarn(),start={x:p.x,y:p.y};const target=mode==='walk-side'?{x:p.x,y:p.y+70}:start;
 while(qaWarn()>0||qaE.nightDash>0){qaWalk(target.x,target.y,dt);if(qaGeometry()!==geo)throw Error('drowned warning drifts');}
 return {id:21,mode,slow,remain,geo:JSON.parse(geo),speed:p.speed,hits:qaHits,defended:qaDefended};}
`);
const rows=[];
for(const hz of [22,60]){const dt=1/hz;
 for(const h of [0,2]){
  for(const slow of [false,true])for(const mode of ['stand-gap','enter-disc','walk-gap','dash-gap']){
   r(`qaFresh(${h},23,100);qaBegin(${dt});${slow?`qaSlow(${dt});`:''}qaCommit(${dt})`);
   const marks=r('JSON.parse(qaGeometry())');A.equal(marks.length,3);A(marks.every(q=>q.shape==='disc'&&q.r===13));
   const calls=JSON.parse(a.capture(()=>r('NightVisuals.warnings(qaE)'))),arcs=calls.filter(q=>q[0]==='arc');A.equal(arcs.length,3);A(arcs.every(q=>q[1]===0&&q[2]===0&&q[3]===13));const translate=calls.filter(q=>q[0]==='translate');A.equal(JSON.stringify(translate),JSON.stringify(marks.map(q=>['translate',r(`X(${q.x})`),r(`Y(${q.y})`)]))); A(!calls.some(q=>q[0]==='setLineDash'&&q.length>1&&q[1]==='object'),'committed warning uses solid outlines');
   const q=r(`qaToad(${dt},${JSON.stringify(mode)},${slow})`);const fieldCalls=JSON.parse(a.capture(()=>r('NightVisuals.hazards()')));const fieldArcs=fieldCalls.filter(z=>z[0]==='arc'&&z[1]===0&&z[2]===0&&z[3]===13);A.equal(fieldArcs.length,q.hazards.length);for(const field of q.hazards){A.equal(field.r,13);A(marks.some(z=>z.x===field.x&&z.y===field.y));A(fieldCalls.some(z=>z[0]==='translate'&&z[1]===r(`X(${field.x})`)&&z[2]===r(`Y(${field.y})`)));}rows.push({hz,h,renderedDiscs:arcs.length,renderedVenomDiscs:fieldArcs.length,...q});
   A(q.hits.filter(x=>x.kind==='night-toadSpit').every(x=>x.insideMarked));A(q.hits.filter(x=>x.kind==='night-venom').every(x=>x.insideVenom));
   if(mode==='enter-disc'){A(q.hits.some(x=>x.kind==='night-toadSpit'),'marked disc actually hurts');A(q.hits.some(x=>x.kind==='night-venom'),'lingering marked venom actually hurts');}else A.equal(q.hits.filter(x=>['night-toadSpit','night-venom'].includes(x.kind)).length,0,'safe gap legal counter '+[hz,h,mode,slow]);
  }
  for(const mode of ['stand','retreat','dash']){const q=r(`var qaHero=${h};qaDrownedContact(${dt},${JSON.stringify(mode)})`);rows.push({hz,h,...q});A(q.hits.every(x=>x.actualEnemyDistance<13));if(mode==='stand')A(q.hits.some(x=>x.kind==='contact'));else A.equal(q.hits.length,0);}
  for(const slow of [false,true])for(const mode of ['stand','walk-side']){const q=r(`var qaHero=${h};qaDrownedLunge(${dt},${JSON.stringify(mode)},${slow})`);rows.push({hz,h,...q});if(mode==='stand')A(q.hits.some(x=>x.kind==='night-mudLunge'));else A.equal(q.hits.length,0,'legal walk from lunge');}
 }
 r(`qaFresh(0,23,100);qaBegin(${dt});var qaInitial=qaGeometry();mx=0;my=1;qaTick(${dt});qaTick(${dt});var qaLive=qaGeometry();qaCommit(${dt});var qaLocked=qaGeometry();mx=0;my=-1;while(qaWarn()>0){qaTick(${dt});if(qaGeometry()!==qaLocked)throw Error('locked aim drift');}`);A.notEqual(r('qaInitial'),r('qaLive'));rows.push({hz,id:23,mode:'track-then-lock',initial:r('JSON.parse(qaInitial)'),tracking:r('JSON.parse(qaLive)'),locked:r('JSON.parse(qaLocked)'),hits:r('qaHits')});
 for(const type of [21,23]){r(`qaFresh(0,${type},80,true);qaTick(${dt})`);A.equal(r('qaWarn()'),0);rows.push({hz,id:type,mode:'covered-before-warning',hits:r('qaHits'),warn:r('qaWarn()')});}
}
fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log('PASS '+rows.length+' native controlled Swamp warning/contact cases');
