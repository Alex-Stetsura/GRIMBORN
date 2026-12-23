// GRIMBORN | server-portable encounter balancing. No DOM, player globals,
// canvas, wall-clock timers or network dependency. A future host supplies
// difficulty, locked party size and the authoritative simulation clock.
const EncounterRules=Object.freeze({
 profile({mode,id,baseCount=0,difficulty=0,partySize=1}){
  const n=Math.max(1,Math.min(4,Math.trunc(partySize)||1)),tier=Math.max(0,Math.min(2,difficulty|0));
  const size=1+(n-1)*.65,tierCount=1+tier*.12;
  const count=baseCount?Math.ceil(baseCount*size*tierCount):0;
  const arenaWave=Math.ceil(6*size*tierCount);
  return Object.freeze({partySize:n,difficulty:tier,count:mode==="arena"?arenaWave*3:count,arenaWave,
   mobHp:1.45*(1+tier*.10)*(1+(n-1)*.12),
   eliteHp:7.6*(1+tier*.13)*(1+(n-1)*.42),
   mobDamage:1.15*(1+tier*.08),eliteDamage:1.45*(1+tier*.08),
   objectiveHP:1+(n-1)*.24,objectivePressure:5.7*(1+tier*.12),
   maxActive:Math.min(34,Math.ceil(13*size)),waveSize:Math.ceil((id==="refugees"?4:id==="chapel"?3:2)*size),
   rainGap:Math.max(2.5,3.55-tier*.35),rainWarning:1.05,rainRadius:34+tier*2,
   rainDamage:.105+tier*.012,collectHold:1.3,collectRadius:96});
 },
 // Deterministic target selection once the host provides participant snapshots.
 // Stable IDs avoid dependence on join order. Never target a defeated player.
 hazardTargets(participants){
  return participants.filter(p=>p.alive).sort((a,b)=>a.id.localeCompare(b.id)).map(p=>({id:p.id,x:p.x,y:p.y,maxHp:p.maxHp}));
 },
 inside(point,zone){return Math.hypot(point.x-zone.x,point.y-zone.y)<zone.radius;},
});
