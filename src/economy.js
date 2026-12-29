// One run ledger: exact repeatable base income and one reward per scheduled wave.
const Economy=(()=>{
 const income=Object.freeze([210,270,330]),boss=Object.freeze([12,18,25]),guardian=Object.freeze([60,90,140]),maps=Object.freeze([1,1.15,1.3,1.45,1.6,1.75,1.9,2]);
 const prices=Object.freeze({mapChart:90,bestiary:100,soulStone:180,midas:450,clock:450,morbius:500,grimoireSynergy:140,grimoireBosses:160,fateDice:240,collectorBell:260,blackFlask:300});
 const pursePrices=Object.freeze([120,200,300]);
 const tier=d=>Number.isInteger(d)&&d>=0&&d<=2?d:0;
 const multiplier=(m=map,midas=save.midas)=>(maps[m]??1)*(midas?1.25:1);
 const amount=(base,m=map,midas=save.midas,throughPortal=portalMode)=>Math.round(base*multiplier(m,midas)*(throughPortal?2:1)*100)/100;
 const format=n=>Number(n.toFixed(2)).toLocaleString("ru-RU");
 const lossRate=(rank=save.purse)=>(20-5*Math.max(0,Math.min(3,Math.floor(rank)||0)))/100;
 const payout=(n,win,rank=save.purse)=>{const total=Math.floor(Math.max(0,n)+1e-8),earned=win?total:Math.floor(total*(1-lossRate(rank))+1e-8);return {total,earned,lost:total-earned};};
 let paid=new Set(),guardianPaid=false,settled=false;
 function reset(){paid=new Set();guardianPaid=false;settled=false;}
 function beginSettlement(){if(settled)return false;settled=true;return true;}
 function grant(base){if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active())return 0;const gain=amount(base);gold+=gain;return gain;}
 function tick(from,to){if(typeof GuardianEcho!=="undefined"&&GuardianEcho.active())return;const elapsed=Math.max(0,Math.min(1800,to)-Math.max(0,Math.min(1800,from)));gold+=income[tier(level)]*multiplier()*(portalMode?2:1)*elapsed/1800;}
 function waveReward(e){
  if(map<0||!e?.big||!e.dead||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss||!Number.isInteger(e.economyWave)||e.economyWave<1||e.economyWave>9||paid.has(e.economyWave))return 0;
  paid.add(e.economyWave);return grant(boss[tier(level)]);
 }
 function guardianReward(){if(guardianPaid||!guardianRun.defeated)return 0;guardianPaid=true;return grant(guardian[tier(level)]);}
 // The same old packet is never multiplied by Midas again on recovery.
 function rememberLoss(lost,death){if(!death||lost<=0||!save.soulStone||save.pendingSoul)return false;save.pendingSoul={x:p.x,y:p.y,map,gold:lost};return true;}
 function cacheFor(m){const q=save.pendingSoul;if(!q||q.map!==m)return null;const loc=LocationGeometry.free(m,q.x,q.y,8);return {x:loc.x,y:loc.y,gold:q.gold};}
 function recover(){if(!soulCache||!save.pendingSoul||save.pendingSoul.map!==map)return 0;const g=Math.max(0,Math.floor(save.pendingSoul.gold));save.pendingSoul=null;soulCache=null;save.gold+=g;store();return g;}
 GameEvents.on("run:beforeStart",reset);GameEvents.on("enemy:death",waveReward);
 return Object.freeze({income,boss,guardian,maps,prices,pursePrices,multiplier,amount,format,grant,tick,waveReward,guardianReward,lossRate,payout,rememberLoss,cacheFor,recover,reset,beginSettlement,altar:25,fullVictory:d=>income[tier(d)]+9*boss[tier(d)]+guardian[tier(d)]});
})();
