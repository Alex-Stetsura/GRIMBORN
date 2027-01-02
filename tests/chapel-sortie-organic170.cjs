// Actual ordinary engine under a forced rare event placement. No direct hits,
// invulnerability, HP overrides or forced upgrades. Suppress only unrelated
// ordinary spawn scheduler and select first real offered cards.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const raw=fs.readFileSync(root+'/tests/regression.cjs','utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',raw+';return load;')(require,root+'/tests'),rows=[];
for(const hz of [22,60])for(const mode of ["accept","sortie"]){
 const a=load(root,hz===22?[390,844]:[844,390]),r=a.run;
 r(`main();hero=0;map=0;level=0;start();encounterPlan=null;var dt=1/${hz};var e=null;var steps=0;var hits=[],choices=[];GameEvents.on('player:hurt',q=>{if(q.appliedDamage>0)hits.push({at:time,dmg:q.appliedDamage})});forceRandomEncounter(3);e=randomEncounter;var aim=v=>{const d=dist(p,v);mx=d>.3?(v.x-p.x)/d*Math.min(1,d/(p.speed*dt)):0;my=d>.3?(v.y-p.y)/d*Math.min(1,d/(p.speed*dt)):0;};var sim=()=>{update(dt);if(state==='upgrade'){choices.push({at:time,idx:0});selectSkill(0);}if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('terrain overlap');};spawnCD=nextBoss=9999;while(state==='play'&&steps++<120){aim(e);sim()}mx=my=0;`);
 assert.equal(r('state'),'encounter');assert(r(`resolveRandomEncounter(e.id,${JSON.stringify(mode)})`));
 // Predeclared orbit: move at ~54 units/s, engage attackers with native auto-weapon.
 // Return only after all of the actual sortie enemies are killed.
 r(`var prev=0,waves=[];while(state==='play'&&e.phase==='active'&&steps++<Math.ceil(32/dt)){const age=time-e.start,rad=e.sortie&&e.defeated>=e.count?0:46,angle=age*1.17,target={x:e.x+rad*Math.cos(angle),y:e.y+rad*Math.sin(angle)};aim(target);sim();if(e.spawned!==prev){waves.push({count:e.spawned,at:time-e.start});prev=e.spawned;}}mx=my=0;`);
 const got={hz,mode,...JSON.parse(r('JSON.stringify({phase:e.phase,spawned:e.spawned,defeated:e.defeated,hp:p.hp,max:p.max,chapelHP:e.hp,lv:p.lv,choices,hits,result:e.result,time:time-e.start,state,waves})'))};rows.push(got);console.log(JSON.stringify(got));
 assert.equal(got.max,175);assert(got.hits.length>=1&&got.choices.length>=1);if(mode==='sortie'){assert.equal(got.phase,'done');assert.equal(got.spawned,24);assert.equal(got.defeated,24);assert(got.hp>0);assert.equal(got.result.amount,60);assert(r('e.targets.every(m=>m.killOwnerId==="solo")&&!finishRandomEncounter(true)'));}
 else if(got.phase==='done'){assert(got.time>=30&&got.result.amount===60&&got.chapelHP>0);assert(!r('finishRandomEncounter(true)'));}else assert(!got.result);
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(rows,null,2));
