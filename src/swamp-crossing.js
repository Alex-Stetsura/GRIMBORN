// Authored Swamp fork, using real native bog crossing / dry bank terrain.
// RouteChoices still owns its state, ambush, deadline and economy. The chain
// is a run-local condition, not an item, currency, permanent ability or buff.
const SwampCrossing=(()=>{
 let cached=null;const replayReceipts=new WeakMap();
 const color="#bdc7a2",chainColor="#d8c6a0",INTERACT=32;
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const qnow=()=>map===3&&!window.CampaignCoop?.active?RouteChoices.current:null;
 function legalPath(fork,path){return [fork,...path].every((v,i,ar)=>!LocationGeometry.blocked(3,v.x,v.y,22)&&(!i||!LocationGeometry.firstBlock(3,ar[i-1].x,ar[i-1].y,v.x-ar[i-1].x,v.y-ar[i-1].y,15)));}
 function layout(){
  if(!cached){const choices=[];
   for(let cy=-3;cy<=3;cy++)for(let cx=-3;cx<=3;cx++){
    const cross=LocationGeometry.cell(3,cx,cy).objects.find(o=>o.kind==="bogCrossing");if(!cross)continue;
    const x=cross.x+cross.w/2,y=cross.y+cross.h/2,fork={x,y:y-92},distance=Math.hypot(x,y-92);
    if(distance<500||distance>2500)continue;
    const risk=[{x,y:y-47},{x,y},{x,y:y+47},{x,y:y+100}],west=cross.x-154-31;
    // The first green marker must be inside the existing 125-unit choice area.
    const safe=[{x:x-80,y:y-92},{x:west,y:y-92},{x:west,y:y+73},{x,y:y+100}];
    const winch={x:x+24,y:y+47};
    if(!legalPath(fork,risk)||!legalPath(fork,safe)||LocationGeometry.blocked(3,winch.x,winch.y,8))continue;
    choices.push({fork,risk,safe,cross,winch,distance});
   }
   choices.sort((a,b)=>a.distance-b.distance||a.fork.x-b.fork.x||a.fork.y-b.fork.y);cached=choices[0]||null;
  }
  if(!cached)return null;
  const {fork,risk,safe,cross,winch}=cached;
  return {fork:{...fork},risk:risk.map(v=>({...v})),safe:safe.map(v=>({...v})),swamp:{crossing:{...cross},winch:{...winch},chainRecovered:false,winchEmptied:false,chainUsed:false,post:null,failed:null}};
 }
 function canRecover(q){return !!(q?.swamp&&q.phase==="active"&&q.selected==="risk"&&q.index===2&&!q.swamp.chainRecovered&&q.spawned&&q.targets.length&&q.targets.every(e=>e.routeKilled)&&d(p,q.swamp.winch)<INTERACT&&p.hp>0&&state==="play");}
 function recover(q){
  if(!canRecover(q))return false;q.swamp.chainRecovered=true;q.swamp.winchEmptied=true;q.index++;
  particle(q.swamp.winch.x,q.swamp.winch.y,chainColor,12);toast("ЦЕПЬ ПАРОМЩИКА · ВЕРНИСЬ НА БЕРЕГ");
  GameEvents.emit("swamp:chain-recovered",{map:3,x:q.swamp.winch.x,y:q.swamp.winch.y});return true;
 }
 function cancel(q){if(q?.swamp){q.swamp.chainRecovered=false;q.swamp.post=null;q.swamp.chainUsed=false;q.swamp.failed=null;}}
 function eligible(q){return !!(q?.swamp&&q.phase==="done"&&q.rewarded&&q.selected==="risk"&&q.swamp.chainRecovered&&!q.swamp.chainUsed&&q.swamp.post&&state==="play"&&p.hp>0&&guardianRun.spawned&&SwampPatriarch.is(guardianRun.enemy)&&!guardianRun.enemy.dead);}
 function alternate(e,post,player,arena){
  const original=e.swampDive;if(!original||!arena.active||arena.map!==3)return null;
  let best=null,score=-Infinity;
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,t={x:post.x+Math.cos(a)*95,y:post.y+Math.sin(a)*95};
   if(d(t,arena)>arena.radius-24||LocationGeometry.blocked(3,t.x,t.y,24))continue;
   const plan=SwampPatriarch.plan(e,t,arena);if(!plan||d(plan,original)<45||d(plan,player)<Math.max(55,d(original,player)+35))continue;
   if(d(plan,player)>score){score=d(plan,player);best={target:t,plan};}
  }return best;
 }
 function finalPost(q){
  if(!q?.swamp||q.phase!=="done"||!q.rewarded||!q.swamp.chainRecovered||q.swamp.chainUsed)return;
  const ar=GuardianArena.snapshot(),e=guardianRun.enemy;if(!ar.active||ar.map!==3||!SwampPatriarch.is(e))return;
  // The actual arena follows the hero at minute 30. Select real reachable
  // dry ground here, not a fictional guaranteed pool in every arena.
  const clear=[];
  for(const distance of [110,150,80,190])for(let i=0;i<8;i++){
   const a=i*Math.PI/4,post={x:ar.x+Math.cos(a)*distance,y:ar.y+Math.sin(a)*distance};
   if(LocationGeometry.blocked(3,post.x,post.y,18)||LocationGeometry.firstBlock(3,ar.x,ar.y,post.x-ar.x,post.y-ar.y,12))continue;
   clear.push(post);
   const plan=SwampPatriarch.plan(e,post,ar);
   if(plan&&alternate({...e,swampDive:plan},post,post,ar)){q.swamp.post=post;return;}
  }
  q.swamp.post=clear[0]||null;
 }
 GameEvents.on("guardian:arena",ev=>{if(ev.map===3&&!window.CampaignCoop?.active)finalPost(RouteChoices.current);});
 function canLure(q){
  if(!eligible(q)||d(p,q.swamp.post)>=INTERACT)return false;
  const e=guardianRun.enemy;if(!(e.warn>0)||e.specialActive>0||e.specialKind!=="guardianSwampDive"||!e.swampDive)return false;
  // A failed attempt at this exact position/warning is not repeatedly offered.
  const fail=q.swamp.failed;
  return !fail||fail.serial!==e.guardianAttackSerial||Math.hypot(p.x-fail.x,p.y-fail.y)>=12;
 }
 function lure(q){
  if(!canLure(q))return false;
  const e=guardianRun.enemy,choice=alternate(e,q.swamp.post,p,GuardianArena.snapshot());
  if(!choice||!SwampPatriarch.redirect(e,choice.target,p)){
   q.swamp.failed={serial:e.guardianAttackSerial,x:p.x,y:p.y};toast("ЦЕПЬ НЕ ДОСТАЁТ · СЛЕДУЮЩЕЕ ПОГРУЖЕНИЕ");return false;
  }
  q.swamp.chainUsed=true;q.swamp.failed=null;
  if(ChapterReplayChoice.activeFor(3))replayReceipts.set(q,{guardian:e,player:p,dive:e.swampDive,phase:e.phase,serial:e.guardianAttackSerial,landed:false,done:false});
  particle(q.swamp.post.x,q.swamp.post.y,chainColor,14);toast("ЦЕПЬ · НОВОЕ МЕСТО ВСПЛЫТИЯ");
  GameEvents.emit("swamp:chain-used",{map:3,x:e.swampDive.x,y:e.swampDive.y});return true;
 }
 // Separate replay evidence from charge consumption: E can redirect a warning
 // that is subsequently canceled. Only a genuinely committed landing and
 // completed existing damage window of this same dive qualify.
 function confirmLanding(e,d){
  const q=qnow(),r=q&&replayReceipts.get(q);
  if(r&&!r.done&&r.guardian===e&&r.player===p&&r.dive===d&&r.phase===e.phase&&r.serial===e.guardianAttackSerial&&!e.dead&&Math.hypot(e.x-d.x,e.y-d.y)<1e-5)r.landed=true;
 }
 function completeDive(e){
  const q=qnow(),r=q&&replayReceipts.get(q);
  if(!r||r.done||!r.landed||!ChapterReplayChoice.activeFor(3)||q.phase!=="done"||!q.swamp.chainUsed||!q.rewarded||r.guardian!==e||e!==guardianRun.enemy||r.player!==p||e.dead||p.hp<=0||state!=="play"||r.dive!==e.swampDive||r.phase!==e.phase||r.serial!==e.guardianAttackSerial||e.specialKind!=="guardianSwampDive"||e.warn>0||e.specialActive>0||e.specialElapsed+1e-6<e.specialDuration||!e.specialZones.length||!e.specialZones.every(z=>z.fired))return false;
  r.done=true;GameEvents.emit("swamp:replay-dive-complete",{ownerId:"solo",map:3});return true;
 }
 function replayResult(e,q){const r=q&&replayReceipts.get(q);return !!(r?.done&&r.landed&&r.guardian===e&&r.player===p&&q===qnow()&&q.phase==="done"&&q.rewarded&&q.swamp.chainUsed);}
 function prompt(){const q=qnow();return canRecover(q)?"⚓ ПОДНЯТЬ ЦЕПЬ · E":canLure(q)?"⚓ НАТЯНУТЬ ЦЕПЬ · E":"";}
 function interact(){const q=qnow();return canRecover(q)?recover(q):canLure(q)?lure(q):false;}
 function status(q){
  if(!q?.swamp)return "";
  if(q.phase==="choice")return "↔ ДАМБА: +"+Economy.format(Economy.amount(28))+" ◈ · ЦЕПЬ\nНАСЫПЬ: +"+Economy.format(Economy.amount(6))+" ◈ · ОБХОД";
  if(q.phase==="active"){
   const timeLeft=Math.ceil(Math.max(0,q.deadline-time))+" с";
   if(q.selected==="safe")return "↔ СУХАЯ НАСЫПЬ · "+q.index+"/"+q.safe.length+" · "+timeLeft;
   if(!q.swamp.chainRecovered){const kills=q.targets.filter(e=>e.routeKilled).length;return "⚓ ДАМБА · "+(kills<q.targets.length?"ЗАСАДА "+kills+"/"+q.targets.length:q.index<2?"К ПЕРЕПРАВЕ":"ПОДНЯТЬ ЦЕПЬ")+" · "+timeLeft;}
   return "⚓ ЦЕПЬ ПОДНЯТА · ВЫХОД · "+timeLeft;
  }
  return eligible(q)&&guardianRun.enemy.warn>0&&guardianRun.enemy.specialKind==="guardianSwampDive"?"⚓ ЦЕПЬ · ПОДОЙДИ К СТОЙКЕ":"";
 }
 function markers(q){
  if(!q?.swamp)return [];
  if(q.phase==="active"&&q.selected==="risk"&&!q.swamp.chainRecovered)return [{...q.swamp.winch,color:chainColor,symbol:"⚓",name:"Лебёдка · цепь",track:true}];
  if(q.swamp.post&&!q.swamp.chainUsed&&q.phase==="done"&&GuardianArena.active()&&!guardianRun.enemy?.dead)return [{...q.swamp.post,color:chainColor,symbol:"⚓",name:"Цепь · отвести всплытие",track:true}];
  return [];
 }
 // Dedicated prop art is integrated from an original transparent source atlas.
 function prop(site,kind,label,used=false){
  if(!site)return;const x=X(site.x),y=Y(site.y);if(x<-65||x>W+65||y<-65||y>H+65)return;
  c.save();c.globalAlpha=.30;c.fillStyle="#141918";c.fillRect(x-14,y-2,28,5);c.globalAlpha=used?.70:1;
  SwampCrossingArt.draw(c,kind,x,y);c.restore();
  if(label){c.save();c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle=used?"#a3aaa1":chainColor;c.fillText(label,x,y-46);c.restore();}
 }
 function draw(q){
  if(!q?.swamp)return;
  // The authored physical prop remains at the same bank after finish or abort;
  // only its optional interaction and label end.
  prop(q.swamp.winch,"winch",q.phase==="active"&&q.selected==="risk"&&q.targets.every(e=>e.routeKilled)?(q.swamp.winchEmptied?"ЦЕПЬ СНЯТА":"ЦЕПЬ"):"",q.swamp.winchEmptied);
  if(q.swamp.post&&GuardianArena.active())prop(q.swamp.post,"post","",q.swamp.chainUsed);
 }
 return Object.freeze({layout,canRecover,recover,cancel,prompt,interact,status,markers,draw,alternate,confirmLanding,completeDive,replayResult});
})();
