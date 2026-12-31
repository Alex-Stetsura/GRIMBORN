const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const baseline=process.argv[2];if(!baseline)throw Error('Provide baseline directory');
for(const [name,dir,lock] of [['before',baseline,.48],['after',path.resolve(__dirname,'..'),.62]]){
 const a=load(dir),r=a.run;
 for(const hz of [22,60])for(const escape of [false,true]){
  const dt=1/hz;
  a.resetSeed();
  r(`main();map=6;hero=1;level=0;start();encounterPlan=null;time=400;p.hp=p.max=2000;p.need=1e9;p.cool=1e9;p.inv=0;mx=my=0;keys={};enemies=[];resetNightHazards();spawn(false,33);var guard=enemies[0];Object.assign(guard,{x:112,y:0,nightCD:0,shootCD:0});p.x=p.y=0;var initialHP=p.hp;var dt=${dt};var tick=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt)};tick();`);
  assert.equal(r('guard.nightWarn'),1.08);assert(r('guard.x>W/2'));
  r(`while(guard.nightWarn>${lock})tick();var locked=JSON.stringify(guard.nightZones.map(({fired,...q})=>q));var lockedAt=time;while(time-lockedAt<.28-1e-8)tick();`);
  if(escape)a.events.keydown({code:'KeyA',preventDefault(){}});
  r('while(guard.nightWarn>0||guard.nightActive>0){tick();if(JSON.stringify(guard.nightZones.map(({fired,...q})=>q))!==locked)throw Error("locked target moved")}');
  if(escape)a.events.keyup({code:'KeyA'});
  const result=r('({damage:initialHP-p.hp,x:p.x,cast:guard.attackKind})');console.log(name,hz,escape?'walk':'stand',result);
  assert.equal(result.cast,'night-tombSlab');
  assert.equal(result.damage>0,!escape||(name==='before'&&hz===22));
 }
 if(name==='after')assert(r('Object.keys(NightRules.defs).filter(t=>+t!==33).every(t=>[0,.01,.47,.48,.49,.61,.62,.7,1.08].every(n=>nightAimTracking({type:+t,nightWarn:n})===OrdinaryAim.tracking(n)))'));
}
console.log('PASS actual keyboard walking, locked geometry, exact cast and other species commitment parity');
