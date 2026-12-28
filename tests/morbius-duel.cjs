/* Native engine, deterministic browser/CSS/canvas stubs. All game scripts
 * loaded from the actual entry point. Controlled scenarios are not a human
 * mobile playtest. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
r('main();hero=0;map=0;level=0;save.morbiusHero=false;start();p.x=morbiusPoint.x;p.y=morbiusPoint.y;spawnCD=999;nextBoss=999;p.cool=999;p.need=1e9;update(.01);let v=boss;let hudHits=[];GameEvents.on("player:hurt",q=>hudHits.push(q));');
assert(r('morbiusFight&&v.morbiusBoss&&activeBosses().length===1'));
assert.equal(r('morbiusArenaRadius'),230);
assert(r('MorbiusDuel.phases.length===3&&MorbiusDuel.attacks.length===6'));
const patterns=[[1,0],[1,1],[2,0],[2,1],[3,0],[3,1]];
const unique=new Set();
for(const [phase,index] of patterns){
 const pattern=r(`v.phase=${phase};v.hp=v.max*[1,.6,.25][${phase}-1];v.mWarn=0;v.mActive=0;v.mRecovery=0;v.frozen=0;v.mNextPattern=${index};v.x=morbiusPoint.x+38;v.y=morbiusPoint.y+10;p.x=morbiusPoint.x+90;p.y=morbiusPoint.y-12;p.hp=p.max;p.inv=0;hudHits=[];morbiusBeginWarning(v,Math.atan2(p.y-v.y,p.x-v.x));v.mPattern`);
 unique.add(pattern);assert(r('v.mWarn>=1.14&&v.mZones.length<=22&&v.mZones.length>0&&v.mZones.every(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.t)&&q.d>0)'));
 const shape=r('JSON.stringify(v.mZones)');
 const aim=r('v.mDashAngle');
 // Find a genuine safe area in the displayed geometry, then move there during warning.
 assert(r(`(()=>{const A=morbiusPoint,R=morbiusArenaRadius-28;
  for(let dx=-R;dx<=R;dx+=12)for(let dy=-R;dy<=R;dy+=12){
   if(Math.hypot(dx,dy)>R)continue;
   if(!v.mZones.some(q=>insideBossZone(q,A.x+dx,A.y+dy))){p.x=A.x+dx;p.y=A.y+dy;return true;}
  }return false;})()`));
 const castBefore=a.capture(()=>r('drawMorbiusBoss(v,X(v.x),Y(v.y))'));
 assert(castBefore.includes("stroke")&&castBefore.includes("fillText"));
 r('var life=p.hp;updateMorbiusBoss(v,v.mWarn+.001,dist(v,p));while(v.mActive>0)updateMorbiusWithBounds(v,.025,dist(v,p));');
 assert(r('p.hp===life&&hudHits.length===0&&v.mRecovery>0'));
 assert.equal(r('v.mDashAngle'),aim);
 assert.equal(r('JSON.stringify(v.mZones.map(({fired,...q})=>q))'),shape);
 assert(r('dist(v,morbiusPoint)<=morbiusArenaRadius-35+.0001'));
 // Deliberately stand on the first marked live primitive. One actual hit per
 // cast, even when multiple zones overlap; same takeDamage event and source.
 r(`v.x=morbiusPoint.x+38;v.y=morbiusPoint.y+10;p.x=morbiusPoint.x+90;p.y=morbiusPoint.y-12;v.mNextPattern=${index};v.mWarn=0;v.mActive=0;v.mRecovery=0;morbiusBeginWarning(v,Math.atan2(p.y-v.y,p.x-v.x));var q=v.mZones[0];p.x=q.x;p.y=q.y;if(q.shape==="strip"){p.x+=Math.cos(q.a)*q.len*.5;p.y+=Math.sin(q.a)*q.len*.5;}else if(q.shape==="sector"){p.x+=Math.cos(q.a)*(q.r-q.w*.5);p.y+=Math.sin(q.a)*(q.r-q.w*.5);}p.hp=p.max;p.inv=0;hudHits=[];morbiusFinishWarning(v);while(v.mActive>0){p.inv=0;updateMorbiusWithBounds(v,.025,dist(v,p));}`);
 assert(r('hudHits.length===1&&hudHits[0].sourceTitle.includes(v.specialName)&&hudHits[0].kind==="boss-special"'));
 assert(r('p.hp<p.max&&v.mRecovery>0'));
 // A phase threshold cancels old attacks & preserves normal buff timing.
 if(phase<3){r(`v.hp=v.max*[${phase===1?".60":".25"}][0];v.mNextPattern=0;v.mWarn=0;v.mActive=0;v.mRecovery=0;v.mAttackCD=0;morbiusBeginWarning(v,0);updateMorbiusBoss(v,.01,dist(v,p));`);assert(r(`v.phase===${phase+1}&&v.mWarn===0&&v.mZones.length===0&&v.mTransition>0`));}
 // Clear block-scope lexical var used in each repetition through separate eval.
}
assert.equal(unique.size,6);
// Physical player bound via native player update and real dash.
r('p.x=morbiusPoint.x+morbiusArenaRadius-29;p.y=morbiusPoint.y;p.dx=1;p.dy=0;keys.KeyD=true;p.dash=0;dash();for(let i=0;i<10;i++)updatePlayer(.04);release();');
assert(r('dist(p,morbiusPoint)<=morbiusArenaRadius-28+.0001'));
r('hit(v,1e9,"normal");');
assert(r('!morbiusFight&&morbiusEncounterDone&&save.morbiusHero&&heroUnlocked(3)&&bossSouls.some(s=>s.type===7)'));
assert(JSON.parse(a.storage.get('grimborn_3d_solo_save_v1')).morbiusHero);
console.log("PASS six distinctive patterns: locked visible shapes, safe spots, genuine one-hit damage, phase cancellation, boss/hero bounds, recovery, native save and soul unlock.");
