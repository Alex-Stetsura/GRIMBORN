const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2];if(!before)throw Error('Provide baseline');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
for(const hz of [22,60])for(const phase of [2,3])for(const stone of [false,true]){
 const vals=[];
 for(const dir of [before,root]){
  const a=load(dir,[390,844]),r=a.run;
  r(`main();hero=1;map=7;level=0;save.campaign.unlocked.fill(true);if(${stone}){openCursedVows();if(!CursedVows.choose('stone'))throw Error('vow');main()}start();if(CursedVows.current().id!=="${stone?'stone':'none'}")throw Error('bad vow');spawnCD=nextBoss=9999;p.hp=p.max=2000;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:135,y:0,phase:${phase},hp:g.max*(${phase}===2?.5:.2),attack:0,guardianAttackSerial:1});var dt=1/${hz};updateEnemies(dt);var max=g.warnMax,len=g.specialDuration,lock=g.abyssJudgment.lockAt,hp=p.hp;while(!g.abyssJudgment.locked)updateEnemies(dt);var lockedAt=g.warn;var at=g.specialZones.find(q=>q.beat===0&&q.lane===2);Object.assign(p,{x:at.x+Math.cos(at.a)*90,y:at.y+Math.sin(at.a)*90});while(g.warn>0||g.specialActive>0){p.inv=0;updateEnemies(dt)}`);
  A(r('g.specialHit'));vals.push(JSON.parse(r('JSON.stringify({max,len,lock,lockedAt,damage:hp-p.hp,movement:CursedVows.movement(p),warn:0})')));
 }
 const [old,cur]=vals;A.equal(old.max,cur.max);A.equal(old.len,cur.len);A.equal(old.damage,cur.damage);A.equal(old.movement,cur.movement);
 A.equal(old.lock,.66);A.equal(cur.lock,stone?.76:.66);if(!stone)A.deepEqual(old,cur);else A(cur.lockedAt>old.lockedAt);
 console.log({hz,phase,stone,old,cur});
}
console.log('PASS actual Stone vow selection, only earlier aim commitment, unchanged standing damage/total windup/duration, ordinary exact');
