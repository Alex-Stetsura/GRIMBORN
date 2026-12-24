/* Арханит / ID8. Run-only mutation progression, authoritative single-owner events.
   No permanent stat or save mutations, no custom damage path, no new audio. */
(()=>{
"use strict";
const ID=8,FORMS=Object.freeze(["Заражённый человек","Мутант","Полупаук","Панцирный паук"]);
const RULES=Object.freeze({killGoals:[0,70,220,520],timeGoals:[0,90,270,600],poisonTargets:24,poisonStacks:3,poisonInterval:.85,poisonLife:3.1,
 cocoonEvery:7,cocoons:4,cocoonLife:14,hatchDelay:3.5,minions:2,minionLife:12,trailMax:8,trailLife:3.2,trailRadius:23,trailInterval:.52,
 pounceRadius:70,pounceCooldown:9,healCooldown:14});
function solo(a){return !!a?.archanit&&(!a.ownerId||a.ownerId==="solo")&&!window.CampaignCoop?.active;}
function init(a,id){if(id!==ID)return; a.archanit={stage:0,kills:0,cocoonCharge:0,poison:new Map(),cocoons:[],minions:[],trail:[],victims:new WeakSet(),nextTrail:0,lastX:a.x,lastY:a.y,lastDuel:false,nextHeal:0,nextPounce:0,pounce:null,flash:null,aux:0};}
function stage(a){return solo(a)?a.archanit.stage:0;}
function size(a){return [36,41,48,57][stage(a)];}
function rate(a){return solo(a)&&stage(a)>=1?.87:1;}
function allowWeb(a){return !solo(a)||stage(a)>=2;}
function scale(){return [1,.75,.50][level]??.5;}
function ready(a){return state==="play"&&hero===ID&&solo(a)&&a.hp>0;}
function blocker(x,y,e){return !!LocationGeometry.firstBlock(map,x,y,e.x-x,e.y-y,0);}
function eligible(e){return e&&!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead);}
function ordinary(e){return e&&!e.big&&!e.trialJudge&&!e.storyConsequence&&!e.morbiusBoss&&!e.miniBoss&&!e.finalGuardian;}
function mutation(a,s){
 while(s.stage<3&&s.kills>=RULES.killGoals[s.stage+1]&&time>=RULES.timeGoals[s.stage+1]){
  s.stage++;s.flash={kind:"mutation",x:a.x,y:a.y,at:time};toast("МУТАЦИЯ "+(s.stage+1)+" · "+FORMS[s.stage]);
 }
}
function damage(a,e,amount,kind){if(!ready(a)||!eligible(e)||!Number.isFinite(amount)||amount<=0)return;const s=a.archanit;s.aux++;try{hit(e,amount,"leinadClaw",{ownerId:"solo",analyticsKind:kind});}finally{s.aux--;}}
function accepted(ev){
 if(!ready(p)||ev?.ownerId!=="solo"||ev.hero!==ID||ev.baseKind!=="leinadClaw"||ev.ultimate||ev.appliedDamage<=0||ev.lethal||!eligible(ev.enemy))return;
 const s=p.archanit;if(s.aux)return;
 const e=ev.enemy,old=s.poison.get(e);
 if(!old&&s.poison.size>=RULES.poisonTargets)return;
 // Reapplication renews duration, but never refreshes tick timer or adds an immediate duplicate hit.
 s.poison.set(e,{stacks:Math.min(RULES.poisonStacks,(old?.stacks||0)+1),next:old?.next??time+RULES.poisonInterval,expires:time+RULES.poisonLife});
}
function killed(e){
 if(!ready(p)||e?.killOwnerId!=="solo"||!e.dead||!ordinary(e))return;
 const s=p.archanit;if(s.victims.has(e))return;s.victims.add(e);s.poison.delete(e);s.kills++;mutation(p,s);
 // A minion/poison/pounce kill is rewarded once by the native hit() but cannot
 // reproduce an army, and neither duel nor scripted NPC deaths seed cocoons.
 if(s.stage<1||s.aux||morbiusFight)return;
 s.cocoonCharge++;
 if(s.cocoonCharge<RULES.cocoonEvery)return;s.cocoonCharge=0;
 if(s.cocoons.length>=RULES.cocoons||LocationGeometry.blocked(map,e.x,e.y,3))return;
 s.cocoons.push({x:e.x,y:e.y,born:time,expires:time+RULES.cocoonLife});
}
function dash(a){
 if(!ready(a)||stage(a)!==3)return;
 const s=a.archanit;if(s.pounce||time<s.nextPounce)return;
 s.pounce={x:a.x,y:a.y,born:time};s.nextPounce=time+RULES.pounceCooldown;
}
function land(a,s){
 const v=s.pounce;if(!v||a.burst>0)return;s.pounce=null;
 if(Math.hypot(a.x-v.x,a.y-v.y)<10)return;
 s.flash={kind:"pounce",x:a.x,y:a.y,at:time};
 const targets=enemies.filter(e=>eligible(e)&&dist(a,e)<=RULES.pounceRadius&&!blocker(a.x,a.y,e)).sort((a1,b1)=>dist(a,a1)-dist(a,b1)).slice(0,7);
 for(const e of targets)damage(a,e,a.damage*(e.big?.42:.82)*scale(),"archanitPounce");
}
function update(dt){
 if(!ready(p))return;const a=p,s=a.archanit;mutation(a,s);
 // Prevent a previously spawned minion, trail or cocoon entering an isolated duel.
 if(morbiusFight!==s.lastDuel){s.cocoons.length=s.minions.length=s.trail.length=0;s.poison.clear();s.pounce=null;s.lastDuel=morbiusFight;}
 for(const [e,v] of s.poison){
  if(e.dead||v.expires<=time||dist(a,e)>240){s.poison.delete(e);continue;}
  if(time>=v.next){if(!enemies.includes(e)){s.poison.delete(e);continue;}v.next=time+RULES.poisonInterval;if(eligible(e))damage(a,e,a.damage*v.stacks*(e.big?.065:.105)*scale(),"archanitVenom");}
 }
 if(!ready(a))return;
 if(s.stage>=2&&!morbiusFight&&time>=s.nextTrail&&Math.hypot(a.x-s.lastX,a.y-s.lastY)>19){
  s.nextTrail=time+RULES.trailInterval;s.lastX=a.x;s.lastY=a.y;
  if(s.trail.length>=RULES.trailMax)s.trail.shift();s.trail.push({x:a.x,y:a.y,born:time,expires:time+RULES.trailLife,next:time});
 }
 for(const v of s.trail){
  if(v.expires<=time||time<v.next)continue;v.next=time+.32;
  for(const e of enemies)if(ordinary(e)&&eligible(e)&&dist(v,e)<=RULES.trailRadius&&!blocker(v.x,v.y,e))e.webSlowUntil=Math.max(e.webSlowUntil||0,time+.50);
 }
 s.trail=s.trail.filter(v=>v.expires>time&&dist(a,v)<220);
 if(!morbiusFight){
  for(const v of s.cocoons){
   if(v.expires<=time||dist(a,v)>230){v.used=true;continue;}
   // Automatic consumption ONLY when wounded and touching a cocoon. Low,
   // difficulty-scaled heal with independent cooldown; forbidden by blood vow.
   if(s.stage===3&&a.hp/a.max<=.70&&time>=s.nextHeal&&!challengeNoHeal()&&dist(a,v)<=19&&!blocker(a.x,a.y,v)){
    const before=a.hp;a.hp=Math.min(a.max,a.hp+a.max*.045*scale());if(a.hp>before){s.nextHeal=time+RULES.healCooldown;v.used=true;s.flash={kind:"heal",x:v.x,y:v.y,at:time};continue;}
   }
   if(s.minions.length<RULES.minions&&time>=v.born+RULES.hatchDelay){
    v.used=true;s.minions.push({x:v.x,y:v.y,dx:1,dy:0,born:time,expires:time+RULES.minionLife,nextAttack:time+.7,nextSearch:0,target:null});
   }
  }
  s.cocoons=s.cocoons.filter(v=>!v.used);
  for(const m of s.minions){
   if(m.expires<=time||dist(a,m)>210){m.expires=0;continue;}
   if(time>=m.nextSearch){m.nextSearch=time+.35;let n=110;m.target=null;for(const e of enemies){const d=dist(m,e);if(eligible(e)&&d<n&&dist(a,e)<180&&!blocker(m.x,m.y,e)){m.target=e;n=d;}}}
   let target=eligible(m.target)?m.target:a;const dx=target.x-m.x,dy=target.y-m.y,d=Math.hypot(dx,dy);
   if(d>11){m.dx=dx/d;m.dy=dy/d;const step=Math.min(d-9,88*dt);LocationGeometry.move(map,m,m.dx*step,m.dy*step,3);}
   if(target!==a&&time>=m.nextAttack&&dist(m,target)<17&&!blocker(m.x,m.y,target)){m.nextAttack=time+1.05;damage(a,target,a.damage*(target.big?.15:.26)*scale(),"archanitBrood");}
  }
 }
 s.minions=s.minions.filter(m=>m.expires>time);
 if(ready(a))land(a,s);
}
function mitigate(a,n){if(!solo(a)||stage(a)!==3||!(n>0))return n;return n-Math.min(n*.10*scale(),a.max*.025*scale());}
function hud(a){if(!solo(a)||hero!==ID)return "";const s=a.archanit,n=s.stage+1,next=s.stage<3?(" · "+Math.min(s.kills,RULES.killGoals[s.stage+1])+"/"+RULES.killGoals[s.stage+1]+" ☠"+(time<RULES.timeGoals[s.stage+1]?" · после "+clock(RULES.timeGoals[s.stage+1]):"")):" · панцирь";return "МУТАЦИЯ "+n+"/4 · "+FORMS[s.stage]+next+(s.stage>0?" · "+s.minions.length+"/2 паука · "+s.cocoons.length+"/4 кокона":"")+(s.stage===3?" · прыжок "+(time>=s.nextPounce?"ГОТОВ":Math.ceil(s.nextPounce-time)+"с"):"");}
function description(){return '<div class="archanit-info"><b>АРХАНИТ · 4 МУТАЦИИ</b><br><small>Убийства в забеге: 70 / 220 / 520, не ранее 1:30 / 4:30 / 10:00. Ядовитые когти → быстрые когти и коконы → замедляющий след и радиальная паутина → бронированный паук. Коснись кокона при HP ≤70% для ограниченного лечения. Рывок последней стадии становится прыжком с уроном по области (КД 9 с). В одном забеге не более 2 пауков одновременно.</small></div>';}
window.Archanit=Object.freeze({init,stage,size,rate,allowWeb,dash,update,mitigate,hud,description,RULES,FORMS});
GameEvents.on("analytics:damage-dealt",accepted);GameEvents.on("enemy:death",killed);
})();
