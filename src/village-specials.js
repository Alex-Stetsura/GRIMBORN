/* Blood Village's native ordinary support roles. The Bell Crier redirects a
   bounded number of existing undead; no new actors, rewards or damage bonus. */
const VillageSpecials=(()=>{
 const C=Object.freeze({id:41,minTime:150,warn:1.15,cool:8.2,range:145,orders:2,life:2.55,cap:2});
 const S=Object.freeze({id:42,minTime:240,warn:.95,life:1.75,cool:7.8,range:105,cap:2});
 let call=null,orders=[],slab=null;
 const open=()=>map===2&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const freeOrdinary=e=>!!e&&!e.dead&&!e.big&&!e.elite&&!e.encounterId&&!e.storyConsequence&&e.witnessIndex===undefined&&!e.boneGuard&&!e.royalRetainer&&!e.immortalBy;
 const crier=e=>open()&&freeOrdinary(e)&&e.type===C.id;
 const recruit=e=>freeOrdinary(e)&&(e.type===10||e.type===11||e.type===60)&&!(e.frozen>0||e.villageGrabWarn>0||e.villageGrabFX>0||e.censerWarn>0||e.censerFX>0)&&!RecurringTurningPoints.hold(e)&&!(typeof GuardianBattleShifts!=="undefined"&&GuardianBattleShifts.marshalGoal(e));
 function visible(e,margin=15){return Math.abs(e.x-p.x)<W/2-margin&&Math.abs((e.y-p.y)*.72)<H/2-margin;}
 function clear(a,b,r=11){return !LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);}
 function spawnCap(id){if(id===60)return VillageCenser.cap(id);if(id===43||id===44)return VillageHunters.spawnCap(id);const cap=id===C.id?C.cap:id===S.id?S.cap:Infinity;return cap!==Infinity&&enemies.filter(e=>!e.dead&&!e.big&&e.type===id).length>=cap?10:id;}
 function forced(id){return map===2&&(id===C.id||id===S.id)&&spawnCap(id)===id||VillageHunters.forced(id)||VillageCenser.forced(id);}
 function stopCall(){if(!call)return;call.source.villageCallWarn=0;call.source.attackAnim=0;call.source.villageCallCD=C.cool;call=null;}
 function reset(){stopCall();orders=[];stopSlab();}
 function alive(o){return crier(o.source)&&recruit(o.mob)&&enemies.includes(o.source)&&enemies.includes(o.mob);}
 function sweep(){
  if(!open()){reset();return;}
  if(call&&(!crier(call.source)||!enemies.includes(call.source)||call.source.frozen>0))stopCall();
  orders=orders.filter(o=>alive(o)&&time<o.until);
  if(slab&&(!bearer(slab.source)||!enemies.includes(slab.source)||slab.source.frozen>0))stopSlab();
 }
 function plan(e){
  const n=dist(e,p);if(n<42||n>C.range||!visible(e,30)||!OrdinaryAim.reachable(e,p,C.range))return null;
  let ux=(p.x-e.x)/n,uy=(p.y-e.y)/n;
  // The crier predicts a flank, not a homing damage location. Give the
  // player one real opposite-side walkable exit before starting the tell.
  if(Math.hypot(mx,my)>.2){const m=Math.hypot(mx,my);ux=mx/m;uy=my/m;}
  for(const sign of [e.flankLane%2?1:-1,e.flankLane%2?-1:1]){
   const safe={x:p.x-uy*55*sign,y:p.y+ux*55*sign};
   if(!clear(p,safe,12)||!visible(safe,14))continue;
   if(enemies.some(o=>o.big&&!o.dead&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,safe.x,safe.y))))continue;
   const picks=[];
   for(const ahead of [20,48]){
    const target={x:p.x+ux*ahead+uy*45*sign,y:p.y+uy*ahead-ux*45*sign};
    if(!visible(target,18)||LocationGeometry.blocked(map,target.x,target.y,12))continue;
    let chosen=null,best=Infinity;
    for(const o of enemies){
     if(!recruit(o)||picks.some(q=>q.mob===o)||orders.some(q=>q.mob===o)||!visible(o,12)||dist(o,e)>125)continue;
     const d=dist(o,target);
     if(d<18||d>78||d>o.speed*C.life*.75||!clear(o,target,11)||d>=best)continue;
     chosen=o;best=d;
    }
    if(chosen)picks.push({mob:chosen,target});
   }
   if(picks.length)return {picks,safe};
  }
  return null;
 }
 function tick(e,dt){
  if(e.type===S.id){e.villageSlabCD=Math.max(0,(e.villageSlabCD??3.2)-dt);return;}
  if(e.type!==C.id)return;
  e.villageCallCD=Math.max(0,(e.villageCallCD??(2.5+(e.shootCD||0)*.55))-dt);
  e.villageCallFX=Math.max(0,(e.villageCallFX||0)-dt);
 }
 function move(e,dt,n,vx,vy){
  if(!crier(e)){localMove(e,dt,n,vx,vy);return;}
  if(call?.source===e){
   // The destination is visibly fixed; the cast cancels if the caster
   // gets displaced or the marked flank loses its original eligible bodies.
   if(dist(e,call.origin)>1.5||!call.picks.some(q=>recruit(q.mob)&&enemies.includes(q.mob))){stopCall();return;}
   call.left-=dt;e.villageCallWarn=Math.max(0,call.left);
   if(call.left<=0){
    const q=call;stopCall();e.villageCallFX=.38;e.attackAnim=.38;e.attackKind="village-bell-call";
    for(const pick of q.picks)if(recruit(pick.mob)&&enemies.includes(pick.mob)&&clear(pick.mob,pick.target,11))orders.push({...pick,source:e,until:time+C.life});
    if(orders.some(o=>o.source===e)){particle(e.x,e.y,"#d1a96c",7);GameEvents.emit("enemy:attack",e);GameEvents.emit("enemy:village-call",{source:e,orders:orders.filter(o=>o.source===e).map(o=>({mob:o.mob,x:o.target.x,y:o.target.y})),safe:q.safe});}
   }return;
  }
  if(e.villageCallFX>0)return;
  if(time>=C.minTime&&e.villageCallCD<=0&&!call&&!orders.length){
   const q=plan(e);if(q){
    call={...q,source:e,origin:{x:e.x,y:e.y},left:C.warn};e.villageCallWarn=C.warn;e.attackAnim=C.warn;e.attackKind="village-bell-warn";
    e.attackTX=q.picks[0].target.x;e.attackTY=q.picks[0].target.y;GameEvents.emit("enemy:attack",e);return;
   }
  }
  // Support positioning, not a speed multiplier; when isolated it closes
  // normally rather than staying unreachable at the edge of the screen.
  if(enemies.some(o=>o!==e&&recruit(o)&&dist(o,e)<100)){
   const f=n<62?-.6:n>105?.75:0;e.x+=vx*e.speed*dt*f;e.y+=vy*e.speed*dt*f;
  }else localMove(e,dt,n,vx,vy);
 }
 function goal(e){const order=orders.find(o=>o.mob===e);return order&&alive(order)&&time<order.until?order.target:null;}
 function noContact(e){return call?.source===e||e.type===C.id&&e.villageCallFX>0||slab?.source===e;}
 const bearer=e=>open()&&freeOrdinary(e)&&e.type===S.id;
 function coverObjects(){return slab?.active&&bearer(slab.source)?[slab.box]:[];}
 function overlap(q,box,r){return q.x>box.x-r&&q.x<box.x+box.w+r&&q.y>box.y-r&&q.y<box.y+box.h+r;}
 function stopSlab(){if(!slab)return;slab.source.villageSlabWarn=0;slab.source.villageSlabActive=0;slab.source.attackAnim=0;slab.source.villageSlabCD=S.cool;slab=null;}
 function slabPlan(e){
  const n=dist(e,p);if(n<47||n>S.range||!visible(e,30))return null;
  let dx=(p.x-e.x)/n,dy=(p.y-e.y)/n;
  // A planted coffin lid blocks a short, axis-aligned footprint. The
  // cardinal direction matches actual authored front / side poses.
  if(Math.abs(dx)>Math.abs(dy)){dx=Math.sign(dx);dy=0;}else{dy=Math.sign(dy);dx=0;}
  const at={x:e.x+dx*6,y:e.y+dy*6},w=dx?8:18,h=dx?18:8;
  const box={kind:"villageCoffinLid",x:at.x-w/2,y:at.y-h/2,w,h,solid:true,map:2};
  if(!clear(e,at,15)||LocationGeometry.blocked(map,at.x,at.y,20)||overlap(p,box,13)||enemies.some(o=>o!==e&&!o.dead&&overlap(o,box,o.big?26:12)))return null;
  const escapes=[];
  for(const sign of [-1,1]){
   const safe={x:p.x-dy*48*sign,y:p.y+dx*48*sign};
   if(!clear(p,safe,12)||!visible(safe,14)||overlap(safe,box,12))continue;
   if(enemies.some(o=>!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,safe.x,safe.y))))continue;
   escapes.push(safe);
  }
  if(!escapes.length)return null;
  return {at,box,escapes};
 }
 function moveSlab(e,dt,n,vx,vy){
  if(!bearer(e)){localMove(e,dt,n,vx,vy);return;}
  if(slab?.source===e){
   // No dynamic solid may materialize underneath a hero or actor.
   if(dist(e,slab.origin)>1.5){stopSlab();return;}
   slab.left-=dt;
   if(!slab.active){
    e.villageSlabWarn=Math.max(0,slab.left);
    if(slab.left<=0){
     if(overlap(p,slab.box,13)||enemies.some(o=>o!==e&&!o.dead&&overlap(o,slab.box,o.big?26:12))){stopSlab();return;}
     slab.active=true;slab.left=S.life;e.villageSlabWarn=0;e.villageSlabActive=S.life;e.attackAnim=S.life;e.attackKind="village-coffin-planted";
     GameEvents.emit("enemy:attack",e);GameEvents.emit("enemy:village-slab",{source:e,box:{...slab.box},escapes:slab.escapes});
    }
   }else{
    e.villageSlabActive=Math.max(0,slab.left);e.attackAnim=e.villageSlabActive;
    if(slab.left<=0){stopSlab();return;}
   }
   return;
  }
  if(time>=S.minTime&&e.villageSlabCD<=0&&!slab){
   const q=slabPlan(e);if(q){
    slab={...q,source:e,origin:{x:e.x,y:e.y},left:S.warn,active:false};
    e.villageSlabWarn=S.warn;e.attackAnim=S.warn;e.attackKind="village-coffin-warn";e.attackTX=q.at.x;e.attackTY=q.at.y;
    GameEvents.emit("enemy:attack",e);return;
   }
  }
  localMove(e,dt,n,vx,vy);
 }
 function drawSlab(e){
  if(slab?.source!==e)return;
  const q=slab.box,x=X(q.x),y=Y(q.y),w=X(q.x+q.w)-x,h=Y(q.y+q.h)-y;
  c.save();
  if(!slab.active){c.strokeStyle="#edbb79";c.fillStyle="#bb905e28";c.lineWidth=1.5;c.setLineDash([3,3]);c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h);c.setLineDash([]);c.fillStyle="#201715";c.fillRect(X(e.x)-31,Y(e.y)-62,62,12);c.fillStyle="#f1d2a3";c.font="bold 9px monospace";c.textAlign="center";c.fillText("ЗАСЛОН",X(e.x),Y(e.y)-53);}
  else{c.strokeStyle="#8d6949";c.fillStyle="#271b15a0";c.fillRect(x,y,w,h);c.lineWidth=1;c.strokeRect(x,y,w,h);}
  c.restore();
 }
 function draw(e){
  if(map!==2)return;
  drawSlab(e);
  if(call?.source===e){
   const x=X(e.x),y=Y(e.y);c.save();c.strokeStyle="#f1c87e";c.lineWidth=1.6;c.setLineDash([4,3]);
   for(const q of call.picks){const tx=X(q.target.x),ty=Y(q.target.y);c.beginPath();c.moveTo(X(q.mob.x),Y(q.mob.y)-3);c.lineTo(tx,ty);c.stroke();}
   c.setLineDash([]);c.fillStyle="#221d1a";c.fillRect(x-36,y-58,72,12);c.fillStyle="#ffe5b1";c.font="bold 9px monospace";c.textAlign="center";c.fillText("ЗОВ МОГИЛ",x,y-49);c.restore();
  }
  const pick=call?.picks.find(o=>o.mob===e)||orders.find(o=>o.mob===e);
  if(pick){
   const tx=X(pick.target.x),ty=Y(pick.target.y),x=X(e.x),y=Y(e.y);c.save();c.strokeStyle="#e8b779";c.lineWidth=1.5;c.globalAlpha=.9;
   c.beginPath();c.moveTo(tx-8,ty-4);c.lineTo(tx,ty+4);c.lineTo(tx+8,ty-4);c.stroke();
   c.beginPath();c.moveTo(x-6,y-29);c.lineTo(x,y-35);c.lineTo(x+6,y-29);c.stroke();c.restore();
  }
 }
 GameEvents.on("enemy:death",e=>{if(call?.source===e)stopCall();if(slab?.source===e)stopSlab();orders=orders.filter(o=>o.source!==e&&o.mob!==e);});
 GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});
 return {C,S,spawnCap,forced,tick,move,moveSlab,goal,noContact,draw,sweep,reset,coverObjects};
})();
