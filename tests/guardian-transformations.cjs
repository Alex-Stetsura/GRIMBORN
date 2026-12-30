const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const report={rootCases:0,rootCuts:0,rootTimeout:0,choirCases:0,choirActual:0,choirMoved:0,killCleanup:0,crowd:0,activeDeath:0,playerDeath:0,render:0};
for(const hz of [22,60])for(const heroId of [0,2])for(const radius of [150,285,400]){
 const app=load(root,[390,844]),r=app.run,dt=1/hz;
 function setup(m,crowd){
  r(`main();hero=${heroId};map=${m};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.inv=0;p.crit=0;enemies=[];time=1800;var g=spawnFinalGuardian();var ar=GuardianArena.snapshot();var a0=NaN;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=ar.x+Math.cos(a)*${radius},y=ar.y+Math.sin(a)*${radius};if(!LocationGeometry.blocked(map,ar.x,ar.y,24)&&!LocationGeometry.blocked(map,x,y,12)){a0=a;break;}}if(!Number.isFinite(a0))throw Error('fixture legal position');Object.assign(p,{x:ar.x+Math.cos(a0)*${radius},y:ar.y+Math.sin(a0)*${radius},dx:-Math.sin(a0),dy:Math.cos(a0)});Object.assign(g,{x:ar.x,y:ar.y,hp:g.max*.69,attack:999});var origin={x:g.x,y:g.y};var initialGold=gold;`);
  if(crowd)r(`for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=a0+i*Math.PI/18;const pos=LocationGeometry.free(map,p.x+Math.cos(a)*(80+(i%3)*26),p.y+Math.sin(a)*(80+(i%3)*26),11);Object.assign(e,pos)}`);
  r(`hit(g,g.max*.03,'normal',{terrainDamage:true});updateEnemies(${dt});`);
  if(crowd){assert(r('enemies.filter(e=>!e.big&&!e.dead).length>=36'));report.crowd++;}
 }
 setup(0,true);
 assert(r('g.phase===2&&g.rootHearts?.points.length===2&&GuardianTransformations.factor(g)===.64'),r('JSON.stringify({phase:g.phase,roots:g.rootHearts,p:p.challenge,chosen:chosenChallenge})'));report.rootCases++;r('GuardianTransformations.draw()');report.render++;
 r(`var pts=g.rootHearts.points.slice();var initialGold2=gold;for(const pt of pts){let steps=0;while(dist(p,pt)>28){const dx=pt.x-p.x,dy=pt.y-p.y,n=dist(p,pt);mx=dx/n;my=dy/n;time+=${dt};updatePlayer(${dt});updateEnemies(${dt});if(++steps>300)throw Error('walk failed');}mx=my=0;if(!sideQuestInteraction())throw Error('native cut failed');if(dist(g,origin)>1&&GuardianTransformations.hold(g))throw Error('boss wandered');}`);
 assert(r('!g.rootHearts&&GuardianTransformations.factor(g)===1&&gold===initialGold2&&!GuardianTransformations.interact()'));report.rootCuts+=2;
 r(`hit(g,g.max*3,'normal',{terrainDamage:true});`);assert(r('guardianRun.defeated&&!GuardianArena.active()&&!GuardianTransformations.status()'));report.killCleanup++;
 setup(0,false);assert(r('!!g.rootHearts'));r(`for(let i=0;i<${Math.ceil(16/dt)};i++){time+=${dt};updateEnemies(${dt});}`);assert(r('!g.rootHearts&&GuardianTransformations.factor(g)===1&&!GuardianTransformations.hold(g)'));report.rootTimeout++;
 r(`var conduct=[];var hurts=0;GameEvents.on('guardian:choirConduct',q=>conduct.push({index:q.index,x:q.x,y:q.y,actual:q.actual}));GameEvents.on('player:hurt',q=>{if(q.kind==='boss-special')hurts++});`);
 setup(5,true);assert(r('g.phase===2&&g.choirRelay?.points.length===2'));report.choirCases++;r('GuardianTransformations.draw()');report.render++;
 r(`var stations=g.choirRelay.points.slice(),wasTravel=false,walked=0;for(let i=0;i<${Math.ceil(15/dt)}&&g.choirRelay;i++){const q=g.choirRelay;const moving=q.stage==='travel';if(moving){wasTravel=true;if(!GuardianTransformations.noContact(g))throw Error('travel contact');}const x=g.x,y=g.y;const safe=g.cathedralResonance?.locked&&g.cathedralResonance.safe;if(safe){const dx=safe.x-p.x,dy=safe.y-p.y,n=Math.hypot(dx,dy);mx=n>2?dx/n:0;my=n>2?dy/n:0;}else{const a=Math.atan2(p.y-g.y,p.x-g.x);mx=-Math.sin(a);my=Math.cos(a);}time+=${dt};updatePlayer(${dt});updateEnemies(${dt});if(moving)walked+=Math.hypot(x-g.x,y-g.y);if(LocationGeometry.blocked(map,g.x,g.y,24))throw Error('blocked boss');}`);
 const res=JSON.parse(r('JSON.stringify({conduct,stations,wasTravel,walked,hurts,finished:!g.choirRelay})'));assert(res.finished&&res.wasTravel&&res.walked>=100,JSON.stringify(res));assert.equal(res.conduct.length,2,JSON.stringify(res));assert(res.conduct.every((q,i)=>Math.hypot(q.x-res.stations[i].x,q.y-res.stations[i].y)<4),JSON.stringify(res));report.choirActual+=res.conduct.filter(q=>q.actual).length;report.choirMoved+=res.conduct.length;
 r(`hit(g,g.max*3,'normal',{terrainDamage:true});`);assert(r('guardianRun.defeated&&!GuardianArena.active()&&!GuardianTransformations.status()'));report.killCleanup++;
 for(const m of [0,5]){setup(m,false);assert(r('!!GuardianTransformations.status()'));r(`hit(g,g.max*3,'normal',{terrainDamage:true});`);assert(r('guardianRun.defeated&&!GuardianArena.active()&&!GuardianTransformations.status()&&Economy.guardianReward()===0'));report.activeDeath++;setup(m,false);r('p.hp=0');assert(r('!GuardianTransformations.status()&&!GuardianTransformations.prompt()'));report.playerDeath++;}
}
assert(report.choirActual>=4,JSON.stringify(report));console.log(JSON.stringify(report,null,2));
