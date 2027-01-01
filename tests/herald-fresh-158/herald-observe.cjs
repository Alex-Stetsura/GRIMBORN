/* One natural Forest legal route. Existing controller; read-only event observations. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),A=require('node:assert/strict');
const file=path.join(path.resolve(process.argv[2]),'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';A(source.includes(anchor));
function addon(){
 assert(process.env.BALANCE_HERO==='9'&&process.env.BALANCE_BUILD==='echoquake'&&process.env.BALANCE_DIFFICULTY==='0'&&process.env.BALANCE_MAP==='0');
 assert(process.env.AUDIT_NO_BUDGET==='1'&&process.env.AUDIT_GOAL==='blades'&&process.env.AUDIT_GOAL_FOLLOW==='1'&&process.env.BALANCE_SEED_OFFSET==='4');
 patch('let ultimateUses=0;',`const heraldTelemetry={viewport:[W,H],ultimateUnlockedAtStart:heroUltimateUnlocked(),ultimateChargesAtEnd:0,ultimateUnlockedAtEnd:false,dashes:0,shoutCalls:0,shoutCasts:0,mainMaxDistance:0,mainMaxReach:0,mainInvalid:0,acceptedAreaHits:0,acceptedAreaDamage:0,areaMaxDistance:0,areaOutOfRange:0,areaBlocked:0,areaOutsideVisibleBody:0,areaHitsOutsideShout:0,thirdCasts:0,thirdWithMovedMob:0,thirdMovedMobs:0,thirdMaxMovedMobs:0,thirdMaxDisplacement:0,thirdBossMoved:0,thirdOutsideRadius:0,unexpectedNonThirdMotion:0,signatureStatus:null,minCastInterval:null,maxHalfArc:0,samples:[],violations:[]};
 let scope=null,lastCast=null;
 const violation=(kind,z)=>{if(heraldTelemetry.violations.length<12)heraldTelemetry.violations.push({kind,time,...z});};
 GameEvents.on('weapon:cast',q=>{if(q.hero!==9||q.kind!=='chapaEcho')return;const t=heraldTelemetry;t.shoutCasts++;t.maxHalfArc=Math.max(t.maxHalfArc,q.halfArc||0);if(lastCast!==null)t.minCastInterval=Math.min(t.minCastInterval??Infinity,time-lastCast);lastCast=time;});
 GameEvents.on('analytics:damage-dealt',q=>{if(q.hero!==9||q.baseKind!=='chapaEcho'||q.appliedDamage<=0)return;const t=heraldTelemetry;if(!scope){t.areaHitsOutsideShout++;return;}const d=dist(p,q.enemy),reach=basicAttackReach(),blocked=!!LocationGeometry.firstBlock(map,p.x,p.y,q.enemy.x-p.x,q.enemy.y-p.y,0);t.acceptedAreaHits++;t.acceptedAreaDamage+=q.appliedDamage;t.areaMaxDistance=Math.max(t.areaMaxDistance,d);if(d>reach+1e-7){t.areaOutOfRange++;violation('area radius',{d,reach});}if(blocked){t.areaBlocked++;violation('area blocked',{d});}if(!visibleCombatBody(q.enemy))t.areaOutsideVisibleBody++;});
 GameEvents.on('player:dash',()=>heraldTelemetry.dashes++);
 // The native shoot() call is synchronous. Observe before/after positions
 // around it, not enemy movement on later update() ticks. Original call unmodified.
 const originalShoot=shoot;
 shoot=function(e,fire=false){if(fire||!e)return originalShoot(e,fire);const t=heraldTelemetry,d=dist(p,e),reach=basicAttackReach(),vis=visibleCombatBody(e),origin={x:p.x,y:p.y},before=new Map(enemies.filter(e=>!e.dead).map(e=>[e,{x:e.x,y:e.y,big:e.big,d:dist(p,e)}]));
  t.shoutCalls++;t.mainMaxDistance=Math.max(t.mainMaxDistance,d);t.mainMaxReach=Math.max(t.mainMaxReach,reach);if(d>reach+1e-7||!vis&&!e.rootHeart){t.mainInvalid++;violation('direct',{d,reach,vis,root:!!e.rootHeart});}
  const previous=p.buildCasts||0;scope=e;let result;try{result=originalShoot(e,fire);}finally{scope=null;}
  const third=(p.buildCasts||0)===previous+1&&p.buildCasts%3===0,changed=[];
  for(const [mob,old] of before){if(mob.dead)continue;const move=Math.hypot(mob.x-old.x,mob.y-old.y);if(move>1e-7)changed.push({type:mob.type,big:old.big,d:old.d,move});}
  if(third){t.thirdCasts++;if(changed.length)t.thirdWithMovedMob++;t.thirdMovedMobs+=changed.length;t.thirdMaxMovedMobs=Math.max(t.thirdMaxMovedMobs,changed.length);for(const q of changed){t.thirdMaxDisplacement=Math.max(t.thirdMaxDisplacement,q.move);if(q.big)t.thirdBossMoved++;if(q.d>90+1e-7)t.thirdOutsideRadius++;}if(changed.length&&t.samples.length<8)t.samples.push({time,cast:p.buildCasts,origin,moved:changed});}
  else if(changed.length)t.unexpectedNonThirdMotion+=changed.length;
  return result;
 };
 let ultimateUses=0;`);
 patch('return {legalBudget:',`heraldTelemetry.ultimateChargesAtEnd=p.ultimateCharge||0;heraldTelemetry.ultimateUnlockedAtEnd=heroUltimateUnlocked();heraldTelemetry.signatureStatus=HeroBuilds.signatureStatus(p);return {heraldTelemetry,finalEngineSeed:simSeed,finalControllerSeed:rng,legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')();\n'+anchor),file);
