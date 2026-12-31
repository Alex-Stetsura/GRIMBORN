const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const repo=path.resolve(__dirname,'..'),header=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',header+';return load;')(require,__dirname);
const a=load(repo,[390,844]),r=a.run;
const local=[[0,1,2,3],[8,9,13,16],[10,11,43,44],[21,22,23],[25,26,27],[29,30,31],[33,34,35],[37,38,39]];
for(let map=0;map<8;map++){
 r('main();hero=2;level=0;map='+map+';save.campaign.unlocked.fill(true);start({cinematic:false});encounterPlan=null;');
 for(let i=0;i<20;i++){const types=JSON.parse(r('JSON.stringify(Array.from({length:24},(_,spawned)=>encounterSpawnType({def:RandomEncounterDefs['+i+'],index:'+i+',spawned})))'));A(types.every(q=>local[map].includes(q.type)));A.equal(types.filter(x=>x.elite).length,[9,13,14].includes(i)?1:0);}
}
for(const hz of [22,60])for(const map of [0,1,2,3,4,5,6,7]){
 r('main();hero=2;level=0;map='+map+';save.campaign.unlocked.fill(true);start({cinematic:false});encounterPlan=null;spawnCD=nextBoss=999999;p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;var center=LocationGeometry.clearing(map,0,0,150);p.x=center.x;p.y=center.y;forceRandomEncounter(9);p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,"accept");updateRandomEncounter(.01);var m=randomEncounter.targets.find(v=>v.encounterElite);if(!m)throw Error("actual elite missing");var lane;for(let j=0;j<20&&!lane;j++){let a=j*Math.PI/10,x=p.x+Math.cos(a)*92,y=p.y+Math.sin(a)*92;if(!LocationGeometry.blocked(map,x,y,12)&&!LocationGeometry.firstBlock(map,x,y,p.x-x,p.y-y,0))lane={x,y};}if(!lane)throw Error("no clear lane");Object.assign(m,lane);m.speed=0;m.eventAttackAt=0;m.ghostPhase=m.ghostPhaseWarn=0;m.caveWarn=m.caveDash=m.nightWarn=m.nightDash=0;var ori={x:m.x,y:m.y},step=()=>{time+=1/'+hz+';updateEnemies(1/'+hz+');updateRandomEncounter(1/'+hz+')};updateRandomEncounter(.01);');
 A(r('m.eventWarn>0'),map+' starts');
 // Move in its clear approach direction, not through a wall.
 r('var old={...m.eventImpact},ux=(m.x-p.x)/dist(m,p),uy=(m.y-p.y)/dist(m,p);p.x+=ux*20;p.y+=uy*20;step();');
 A(r('dist(old,m.eventImpact)>10&&dist(ori,m)<1.6'),map+' tracks then holds body');
 r('while(m.eventWarn>.40)step();var locked={...m.eventImpact};p.x=locked.x-ux*70;p.y=locked.y-uy*70;var before=p.hp;while(m.eventWarn>0)step();');
 A(r('m.eventImpact===null&&p.hp===before'),map+' no stale hit on moving hero');
 // A fresh valid wind-up hits exactly once when player remains inside.
 r('p.x=locked.x;p.y=locked.y;m.eventAttackAt=0;m.ghostPhase=m.ghostPhaseWarn=0;m.caveWarn=m.caveDash=m.nightWarn=m.nightDash=0;updateRandomEncounter(.01);p.inv=0;before=p.hp;while(m.eventWarn>0)step();var after=p.hp;step();');
 A(r('after<before&&after===p.hp'),map+' genuine hit once');
 // Frozen attacker cannot release a pending strike.
 r('m.eventAttackAt=0;m.ghostPhase=m.ghostPhaseWarn=0;updateRandomEncounter(.01);m.frozen=2;before=p.hp;step();');
 A(r('m.eventWarn===0&&m.eventImpact===null&&p.hp===before'),map+' freeze cancels');
 // A real local solid prop lies between the caster and player. Neither
 // a fresh wind-up nor a committed mark can strike through that cover.
 r('var cover;for(const o of LocationGeometry.query(map,-850,-850,850,850,false)){if(!o.solid)continue;for(const dir of [0,1]){const aa=dir?{x:o.x+o.w/2,y:o.y-18}:{x:o.x-18,y:o.y+o.h/2},bb=dir?{x:o.x+o.w/2,y:o.y+o.h+18}:{x:o.x+o.w+18,y:o.y+o.h/2};if(dist(aa,bb)<=145&&!LocationGeometry.blocked(map,aa.x,aa.y,12)&&!LocationGeometry.blocked(map,bb.x,bb.y,12)&&LocationGeometry.firstBlock(map,aa.x,aa.y,bb.x-aa.x,bb.y-aa.y,0)){cover={aa,bb};break;}}if(cover)break;}if(!cover)throw Error("actual cover fixture");Object.assign(m,cover.aa);Object.assign(p,cover.bb);m.frozen=0;m.ghostPhase=m.ghostPhaseWarn=0;m.eventAttackAt=0;p.inv=0;before=p.hp;EncounterEliteAim.tick(randomEncounter,m,.01);');
 A(r('m.eventWarn===0&&p.hp===before'),map+' cannot aim through actual cover');
 r('m.eventOrigin={x:m.x,y:m.y};m.eventImpact={x:p.x,y:p.y,radius:39};m.eventWarn=.01;EncounterEliteAim.tick(randomEncounter,m,.02);');
 A(r('m.eventWarn===0&&m.eventImpact===null&&p.hp===before'),map+' cover blocks committed actual hit');
}
console.log('PASS 8 local regional pools × 20 events, 16 actual elite warning/hold/track/lock/dodge/hit/freeze/cover lifecycles at 22/60Hz.');
