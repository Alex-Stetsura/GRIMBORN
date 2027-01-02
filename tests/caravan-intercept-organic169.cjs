// Isolated rare-event combat: actual normal engine, actual HP and native attacks.
// The only overrides force the event at start, disable the unrelated ordinary
// spawn clock, and choose the first genuine offered card if leveled. Test save only.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const rows=[];const raw=fs.readFileSync(root+'/tests/regression.cjs','utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',raw+';return load;')(require,root+'/tests');
for(const hz of [22,60]){
 const a=load(root,hz===22?[390,844]:[844,390]),r=a.run;
 const base=`main();hero=0;map=0;level=0;start();encounterPlan=null;var dt=1/${hz};var e=null;var steps=0;var hits=[],choices=[];GameEvents.on('player:hurt',q=>{if(q.appliedDamage>0)hits.push({at:time,dmg:q.appliedDamage,hold:e?.intercept?.hold||0})});forceRandomEncounter(18);e=randomEncounter;var aim=v=>{const d=dist(p,v);mx=d>.3?(v.x-p.x)/d*Math.min(1,d/(p.speed*dt)):0;my=d>.3?(v.y-p.y)/d*Math.min(1,d/(p.speed*dt)):0;};var sim=()=>{update(dt);if(state==='upgrade'){choices.push({at:time,idx:0});selectSkill(0);}if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('terrain overlap');};spawnCD=nextBoss=9999;while(state==='play'&&steps++<120){aim(e);sim()}mx=my=0;`;
 r(base);if(r('state')!=='encounter')throw Error('no real event offer');r('resolveRandomEncounter(e.id,"intercept")');
 // Predeclared orbit: hold close while circling the wagon with regular movement.
 // After stopping, orbit at 58 units and return when all guards are slain.
 r(`var stoppedAt=null,stopTravel=null;while(state==='play'&&e.phase==='active'&&steps++<Math.ceil(54/dt)){const age=time-e.start,rad=e.intercept.stopped?(e.defeated>=e.count?0:58):21,angle=age*(e.intercept.stopped?1.05:2.1),target={x:e.x+rad*Math.cos(angle),y:e.y+rad*Math.sin(angle)};aim(target);sim();if(stoppedAt===null&&e.intercept.stopped){stoppedAt=time-e.start;stopTravel=dist(e,e.origin)}}mx=my=0;`);
 const got={hz,...JSON.parse(r('JSON.stringify({phase:e.phase,held:e.intercept.hold,stoppedAt,stopTravel,spawned:e.spawned,defeated:e.defeated,hp:p.hp,max:p.max,lv:p.lv,choices,hits,result:e.result,time:time-e.start,state})'))};
 assert.equal(got.phase,'done');assert.equal(got.spawned,14);assert.equal(got.defeated,14);assert.equal(got.max,175);assert(got.hp>0&&got.hp<175&&got.hits.length>=2&&got.choices.length===2);assert(got.stoppedAt>5&&got.stoppedAt<6&&got.stopTravel>100&&got.stopTravel<120);assert.deepEqual(got.result,{amount:60,extraXP:30,bonus:''});assert(r('e.targets.every(m=>m.killOwnerId==="solo")&&!finishRandomEncounter(true)'));rows.push(got);
}

if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
