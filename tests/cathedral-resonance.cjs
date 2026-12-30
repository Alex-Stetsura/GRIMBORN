const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const log=[];
function setup(r,phase,serial,map=5){
 r(`main();hero=1;map=${map};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.hp=p.max=2000;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:135,y:0,phase:${phase},hp:g.max*(${phase}===1?1:${phase}===2?.5:.2),attack:0,guardianAttackSerial:${serial}});specialHits=0;var expected=GuardianRules.attack(g.guardianProfile.kind,g.phase,g,p,${serial}),duration=Math.max(...expected.map(q=>q.t+q.d));updateEnemies(.016);var wave=g.cathedralResonance,hp=p.hp;`);
}
function init(app){app.run("var specialHits=0;GameEvents.on('player:hurt',q=>{if(q.kind==='boss-special')specialHits++});");return app.run;}
for(const viewport of [[390,844],[1024,768]]){
 const a=load(root,viewport),r=init(a);let result=[];
 for(const [phase,serial] of [[1,1],[2,1],[3,1],[3,3]]){
  setup(r,phase,serial);
  assert(r("wave&&g.specialKind==='guardianCathedralResonance'&&g.specialZones.length===3&&g.specialDuration===duration"));
  assert.equal(r("g.specialZones.map(q=>q.r).join(',')"),phase===3&&serial===3?"224,164,104":"104,164,224");
  assert.equal(r('g.warnMax'),1.30-(phase-1)*.04);
  const trace=a.capture(()=>r('bossSpecialShape(g,1,false)'));
  assert(trace.includes('arc')&&trace.includes('#b9e8dc')&&trace.includes('#e1fff2')&&!trace.includes('NaN'));
  r(`var dir=wave.direction,pt=d=>({x:wave.ox+Math.cos(dir)*d,y:wave.oy+Math.sin(dir)*d}),entry=pt(135),goal=entry,steps=0,minR=135;while(g.warn>0||g.specialActive>0){if(dist(p,entry)<5)goal=pt(100);const dx=goal.x-p.x,dy=goal.y-p.y,n=Math.hypot(dx,dy);mx=n>3?dx/n:0;my=n>3?dy/n:0;updatePlayer(.04);updateEnemies(.04);minR=Math.min(minR,Math.hypot(p.x-wave.ox,p.y-wave.oy));if(++steps>100)throw Error('loop');}`);
  assert(r('specialHits===0&&minR<110&&p.hp>=hp-.01'),r('JSON.stringify({specialHits,minR,hp,current:p.hp})'));
  const close=r('minR');
  setup(r,phase,serial);r("mx=-1;my=0;var steps=0;while(g.warn>0||g.specialActive>0){updatePlayer(.04);updateEnemies(.04);if(++steps>100)throw Error('loop')}");
  assert(r('specialHits===0&&p.x<-120'));
  setup(r,phase,serial);r("while(g.warn>0)updateEnemies(.04);while(g.specialActive>0){const target=g.specialZones.find(q=>q.t<=g.specialElapsed+.04&&q.t+q.d>=g.specialElapsed+.04)||g.specialZones.at(-1),rad=target.r-target.w/2;Object.assign(p,{x:target.x+Math.cos(target.a)*rad,y:target.y+Math.sin(target.a)*rad});p.inv=0;updateEnemies(.04)}");
  assert(r('specialHits===1&&g.specialHit'));
  result.push({phase,serial,minSafeRadius:close,unsafeHits:r('specialHits')});
 }
 setup(r,1,0);assert(r("g.cathedralResonance===null&&g.specialKind==='guardianCathedral'&&JSON.stringify(g.specialZones)===JSON.stringify(expected)"));
 setup(r,2,1);r("var prior=g.hp;hit(g,20,'magic')");assert(r('g.hp<prior'));
 r("var ar=GuardianArena.snapshot(),allowed=0;for(let i=0;i<48;i++){const a=i*Math.PI*2/48;Object.assign(g,{x:ar.x+Math.cos(a)*440,y:ar.y+Math.sin(a)*440});const q=cathedralWavePlan(g.x,g.y,g.phase,1,duration,p,ar);if(!q)continue;allowed++;for(const rad of [66,224]){const x=q.ox+Math.cos(q.direction)*rad,y=q.oy+Math.sin(q.direction)*rad;if(Math.hypot(x-ar.x,y-ar.y)>ar.radius-13||LocationGeometry.blocked(5,x,y,12))throw Error('unsafe edge');}}");
 const edgePlans=r('allowed');
 r("var stone=LocationGeometry.cell(5,1,1).blocks.find(q=>q.kind==='cathedralWall');GuardianArena.reset();Object.assign(p,LocationGeometry.free(5,stone.x+stone.w/2,stone.y-75,12));GuardianArena.begin(g);var fallback=null;for(let dx=-250;dx<=250&&!fallback;dx+=25)for(let dy=-250;dy<=250&&!fallback;dy+=25){if(Math.hypot(dx,dy)<70||Math.hypot(dx,dy)>=185)continue;Object.assign(g,{x:p.x+dx,y:p.y+dy});if(!cathedralResonance(g,1,duration))fallback={x:g.x,y:g.y};}");
 assert(r('fallback!==null'));r('g.guardianAttackSerial=1;beginGuardianWarning(g)');assert(r("g.specialKind==='guardianCathedral'&&g.cathedralResonance===null"));
 setup(r,1,1);r('g.hp=g.max*.3;updateEnemies(.04)');assert(r('g.phase===3&&g.warn===0&&g.specialActive===0'));
 setup(r,1,1);r('save.campaign.unlocked[6]=false;var oldGold=gold;hit(g,1e9);completeGuardianVictory()');assert(r("state==='over'&&save.relics.silentBell&&save.campaign.unlocked[6]&&gold>oldGold"),r('JSON.stringify({state,gold,oldGold,relics:save.relics,unlocked:save.campaign.unlocked})'));
 log.push({viewport,result,edgePlans,terrainFallback:true,phaseCancel:true,victory:true});
}
let signatures=0;
if(baseline){
 const a=init(load(root)),b=init(load(baseline));
 // Necropolis has an independent deliberate ritual change in TEST.33,
 // compared by necropolis-retainers.cjs against the immediately preceding release.
 // Abyss also has its separately verified deliberate judgment change in TEST.34.
 for(const map of [0,1,2,3,4])for(let phase=1;phase<=3;phase++)for(let serial=0;serial<4;serial++){
  setup(a,phase,serial,map);setup(b,phase,serial,map);
  const sig="JSON.stringify({kind:g.specialKind,name:g.specialName,zones:g.specialZones,damage:g.specialDamage,duration:g.specialDuration,warn:g.warn})";
  assert.equal(a(sig),b(sig),`map ${map} phase ${phase} serial ${serial}`);signatures++;
 }
}
console.log(JSON.stringify({log,otherGuardianSignatures:signatures},null,2));
