const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
function setup(r,phase,serial=0,map=6){
 r(`main();hero=1;map=${map};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.hp=p.max=2000;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:135,y:0,phase:${phase},hp:g.max*(${phase}===1?1:${phase}===2?.5:.2),attack:0,guardianAttackSerial:${serial}});var expected=GuardianRules.attack(g.guardianProfile.kind,g.phase,g,p,${serial}),duration=Math.max(...expected.map(q=>q.t+q.d));updateEnemies(.016);var hp=p.hp;`);
}
const results=[];
for(const viewport of [[390,844],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 setup(r,1);assert(r("g.specialKind==='guardianNecropolis'&&JSON.stringify(g.specialZones)===JSON.stringify(expected)"));
 setup(r,2);assert(r("g.specialKind==='guardianNecropolisRitual'&&g.royalTombs.length===2&&g.specialDuration===duration&&g.warn===1.26"));
 assert(r('g.royalTombs.every(o=>dist(o,p)>=120&&dist(o,g)>=80&&!LocationGeometry.blocked(map,o.x,o.y,23)&&!LocationGeometry.firstBlock(map,o.x,o.y,p.x-o.x,p.y-o.y,11))&&dist(...g.royalTombs)>=100'));
 const trace=a.capture(()=>r('bossSpecialShape(g,1,false)'));
 assert(trace.includes('САРКОФАГ')&&trace.includes('drawImage')&&!trace.includes('NaN'));
 r('var oldTombs=JSON.stringify(g.royalTombs);while(g.warn>0)updateEnemies(.04)');
 assert(r('JSON.stringify(g.royalTombs)===oldTombs&&enemies.length===1&&p.hp===hp'));
 r('while(g.specialActive>0)updateEnemies(.04);var royals=enemies.filter(o=>o.royalRetainer);');
 assert(r('royals.length===2&&royals[0].type===33&&royals[1].type===34&&g.royalRitualUsed&&g.royalTombs===null&&p.hp===hp'));
 const royalStats=JSON.parse(r('JSON.stringify(royals.map(({type,hp,speed,damage,x,y})=>({type,hp,speed,damage,x,y})))'));
 assert(r('royals.every(o=>!o.big&&o.frozen>1&&o.hp<g.max*.05&&o.damage<g.damage)'));
 r('var m=royals[0];Object.assign(p,{x:m.x,y:m.y});p.inv=0;var hp2=p.hp;updateEnemies(.1)');
 assert(r('p.hp===hp2'));
 r('Object.assign(p,{x:0,y:0,hp:1e6,max:1e6});hp2=p.hp;var beforeDist=dist(m,p),sawSlab=false,sawCharge=false,moved=false,realHit=false;for(let i=0;i<200;i++){time+=.04;p.inv=0;updateEnemies(.04);if(dist(m,p)<beforeDist-10)moved=true;if(m.nightWarn>0&&m.nightKind==="tombSlab")sawSlab=true;if(royals[1].nightDash>0)sawCharge=true;if(p.hp<hp2)realHit=true;}');
 assert(r('moved&&sawSlab&&sawCharge&&realHit'),r('JSON.stringify({moved,sawSlab,sawCharge,realHit})'));
 r('var oldKills=kills,oldSaveKills=save.kills,oldGems=gems.length,oldGold=gold,oldXP=p.xp;hit(m,1e9);');
 assert(r('m.dead&&kills===oldKills&&save.kills===oldSaveKills&&gems.length===oldGems&&gold===oldGold&&p.xp===oldXP'));
 r('Object.assign(p,{x:0,y:0});g.attack=0;g.specialActive=0;g.warn=0;beginGuardianWarning(g)');
 assert(r("g.specialKind==='guardianNecropolis'&&g.royalTombs===null&&enemies.filter(o=>o.royalRetainer).length===2"));
 r('time=1815;updateEnemies(.01)');assert(r('royals.every(o=>o.dead)'));
 setup(r,2);r('g.hp=g.max*.2;updateEnemies(.04)');assert(r('g.phase===3&&g.warn===0&&g.royalTombs===null&&!g.royalRitualUsed&&enemies.length===1'));
 r('beginGuardianWarning(g);while(g.warn>0||g.specialActive>0)updateEnemies(.04)');
 assert(r('g.royalRitualUsed&&enemies.filter(o=>o.royalRetainer&&!o.dead).length===2'));
 r('save.campaign.unlocked[7]=false;var reward=gold;hit(g,1e9);completeGuardianVictory();var settled=gold;completeGuardianVictory()');
 assert(r("state==='over'&&save.relics.graveCrown&&save.campaign.unlocked[7]&&gold===settled&&settled>reward&&!enemies.some(o=>o.royalRetainer&&!o.dead)"));
 setup(r,2);r('while(g.warn>0||g.specialActive>0)updateEnemies(.04);p.hp=0;finish(false)');
 assert(r("state==='over'&&!enemies.some(o=>o.royalRetainer&&!o.dead)"));
 setup(r,3);assert(r("g.royalTombs.length===2&&g.specialKind==='guardianNecropolisRitual'"));
 r('var ar=GuardianArena.snapshot(),ok=0,bad=null;for(let i=0;i<48;i++){const a=i*Math.PI*2/48;Object.assign(p,{x:ar.x+Math.cos(a)*435,y:ar.y+Math.sin(a)*435});const pts=necropolisRitual(g);if(!pts){bad={x:p.x,y:p.y};continue;}ok++;if(pts.length!==2||pts.some(o=>Math.hypot(o.x-ar.x,o.y-ar.y)>ar.radius-28||LocationGeometry.blocked(map,o.x,o.y,23)||LocationGeometry.firstBlock(map,o.x,o.y,p.x-o.x,p.y-o.y,11)))throw Error("bad location");}');
 assert(r('bad!==null'));r('Object.assign(p,bad);g.royalTombs=null;beginGuardianWarning(g)');assert(r("g.specialKind==='guardianNecropolis'&&g.royalTombs===null"));
 results.push({viewport,royalStats,edgePlans:r('ok'),actualAttacks:true,terrainFallback:true,rewardFree:true,deathClean:true,phaseCancel:true,victoryOnce:true});
}
let signatures=0;
if(baseline){
 const a=load(root).run,b=load(baseline).run;
 // Abyss judgment is separately compared to TEST.33 in abyss-judgment.cjs.
 for(const map of [0,1,2,3,4,5])for(let phase=1;phase<=3;phase++)for(let serial=0;serial<4;serial++){
  setup(a,phase,serial,map);setup(b,phase,serial,map);
  const sig="JSON.stringify({kind:g.specialKind,name:g.specialName,zones:g.specialZones,damage:g.specialDamage,duration:g.specialDuration,warn:g.warn})";
  assert.equal(a(sig),b(sig));signatures++;
 }
}
console.log(JSON.stringify({results,otherGuardianSignatures:signatures},null,2));
