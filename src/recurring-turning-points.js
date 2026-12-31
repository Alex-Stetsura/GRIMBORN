/* A recurring boss's optional, one-off turning point. No persistent rewards,
   no extra spawns: the Hungry Corpse tries to consume an actual ordinary mob. */
const RecurringTurningPoints=(()=>{
 const R=Object.freeze({warn:1.55,travel:2.6,feed:.85,reach:30,heal:.055});
 let feast=null,gate=null;
 const commonOpen=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const open=()=>map===2&&commonOpen();
 const eligible=e=>open()&&e?.type===11&&e.big&&e.bossKind==="mapRecurring"&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!e.morbiusBoss;
 const valid=()=>!!feast&&eligible(feast.boss)&&!feast.prey.dead&&enemies.includes(feast.boss)&&enemies.includes(feast.prey)&&feast.boss.hp/feast.boss.max>=.34;
 const ordinary=o=>!o.dead&&!o.big&&(o.type===10||o.type===11||o.type===60)&&!o.elite&&!o.encounterId&&!o.storyConsequence&&o.witnessIndex==null&&!o.boneGuard&&!o.royalRetainer&&!o.immortalBy&&!(o.frozen>0)&&!(o.villageGrabWarn>0||o.villageGrabFX>0||o.censerWarn>0||o.censerFX>0);
 const visible=(o,margin)=>Math.abs(o.x-p.x)<W/2-margin&&Math.abs((o.y-p.y)*.72)<H/2-margin;
 function select(e){
  let prey=null,best=Infinity;
  // Both bodies and the intervening prey must be visible and genuinely
  // reachable without threading through walls. Ordinary enemies stay live.
  if(!visible(e,42))return null;
  for(const o of enemies){
   if(!ordinary(o)||!visible(o,35))continue;
   const d=dist(e,o),q=dist(p,o);
   if(d<48||d>112||q<38||q>130||LocationGeometry.firstBlock(map,e.x,e.y,o.x-e.x,o.y-e.y,24)||LocationGeometry.firstBlock(map,p.x,p.y,o.x-p.x,o.y-p.y,12))continue;
   if(enemies.some(b=>b!==e&&!b.dead&&b.big&&(b.warn>0||b.specialActive>0)&&(b.specialZones||[]).some(z=>insideBossZone(z,o.x,o.y))))continue;
   if(d<best){best=d;prey=o;}
  }
  return prey;
 }
 function settle(result,heal=0){
  if(!feast)return;
  const {boss,prey}=feast;feast=null;
  boss.feastState=null;boss.attackAnim=0;
  if(!boss.dead){boss.attack=Math.max(boss.attack||0,result==="denied"?1.25:.9);}
  GameEvents.emit("boss:feast-end",{boss,prey,result,heal});
 }
 function reset(){settle("cancelled");settleGate("cancelled");}
 function sweep(){
  if(feast&&!valid())settle(feast.prey.dead?"denied":"cancelled");
  if(gate&&!validGate())settleGate("cancelled");
 }
 const gateR=Object.freeze({warn:2.05,offset:46,half:44});
 const mage=e=>map===0&&commonOpen()&&e?.type===6&&e.big&&e.bossKind==="martyr"&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!e.morbiusBoss;
 const validGate=()=>!!gate&&mage(gate.boss)&&enemies.includes(gate.boss)&&gate.boss.hp/gate.boss.max>=.34;
 function settleGate(result){
  if(!gate)return;
  const {boss,a,b}=gate;gate=null;boss.sealGateState=null;boss.attackAnim=0;
  if(!boss.dead)boss.attack=Math.max(boss.attack||0,result==="broken"?1.5:.9);
  GameEvents.emit("boss:seal-gate-end",{boss,a,b,result});
 }
 function gatePlan(e){
  const n=dist(e,p);if(n<70||n>145||!visible(e,38))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n;
  // Parallel to the current retreat direction but offset sideways. A
  // deliberate sidestep interrupts it; just running forward will not.
  for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
   const m={x:p.x-uy*gateR.offset*sign,y:p.y+ux*gateR.offset*sign},
    a={x:m.x-ux*gateR.half,y:m.y-uy*gateR.half},b={x:m.x+ux*gateR.half,y:m.y+uy*gateR.half};
   if(!visible(a,32)||!visible(b,32)||LocationGeometry.blocked(map,a.x,a.y,24)||LocationGeometry.blocked(map,b.x,b.y,24)||LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,12))continue;
   const beyond={x:m.x-uy*14*sign,y:m.y+ux*14*sign};
   if(LocationGeometry.firstBlock(map,p.x,p.y,beyond.x-p.x,beyond.y-p.y,12)||!pressureAllowed(e,Math.atan2(b.y-e.y,b.x-e.x)))continue;
   if(enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,m.x,m.y)||insideBossZone(z,beyond.x,beyond.y))))continue;
   return {a,b,m,beyond};
  }
  return null;
 }
 function beginGate(e){
  if(RecurringTurnBusy())return;
  if(typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.active())return;
  if(gate||!mage(e)||e.sealGateUsed||e.phase!==2||e.hp/e.max<.34||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.58)return;
  const plan=gatePlan(e);if(!plan)return;
  gate={...plan,boss:e,left:gateR.warn,previous:{x:p.x,y:p.y}};
  e.sealGateUsed=true;e.sealGateState="warn";e.specialAngle=Math.atan2(gate.b.y-e.y,gate.b.x-e.x);
  toast("МАГ ПЕЧАТЕЙ · ПЕРЕСЕКИ ПЕЧАТЬ");
  GameEvents.emit("boss:seal-gate-start",{boss:e,...plan});
 }
 function crossesGate(q,from,to){
  const dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,len=Math.hypot(dx,dy);
  const ax=from.x-q.a.x,ay=from.y-q.a.y,bx=to.x-q.a.x,by=to.y-q.a.y;
  const u=(dx*ay-dy*ax)/len,v=(dx*by-dy*bx)/len;
  if(Math.abs(u-v)<1e-8||u*v>0)return false;
  const t=u/(u-v);if(t<0||t>1)return false;
  const along=((ax+(bx-ax)*t)*dx+(ay+(by-ay)*t)*dy)/(len*len);
  return along>=0&&along<=1;
 }
 function updateGate(e,dt){
  if(!gate||e!==gate.boss)return false;
  if(!validGate()||e.frozen>0){settleGate("cancelled");return false;}
  const at={x:p.x,y:p.y};
  if(crossesGate(gate,gate.previous,at)&&!LocationGeometry.firstBlock(map,gate.previous.x,gate.previous.y,at.x-gate.previous.x,at.y-gate.previous.y,12)){
   particle(gate.m.x,gate.m.y,"#a4dfcd",16);settleGate("broken");toast("ПЕЧАТЬ РАЗОРВАНА");return true;
  }
  gate.previous=at;gate.left-=dt;
  if(gate.left<=0){
   if(dist(gate.b,p)<42||LocationGeometry.blocked(map,gate.b.x,gate.b.y,24)){settleGate("cancelled");return true;}
   particle(e.x,e.y,"#a4dfcd",8);e.x=gate.b.x;e.y=gate.b.y;particle(e.x,e.y,"#a4dfcd",12);settleGate("relocated");return true;
  }
  return true;
 }
 function drawGate(e){
  if(!gate||e!==gate.boss||!validGate())return;
  const a=gate.a,b=gate.b,m=gate.m;
  c.save();c.strokeStyle="#a6e8d7";c.fillStyle="#15322d";c.lineWidth=2;
  c.beginPath();c.moveTo(X(a.x),Y(a.y));c.lineTo(X(b.x),Y(b.y));c.stroke();
  for(const q of [a,b]){const x=X(q.x),y=Y(q.y);c.beginPath();c.moveTo(x,y-11);c.lineTo(x+10,y);c.lineTo(x,y+11);c.lineTo(x-10,y);c.closePath();c.fill();c.stroke();if(q===b){c.fillStyle="#a6e8d7";c.beginPath();c.moveTo(x,y-25);c.lineTo(x+6,y-17);c.lineTo(x-6,y-17);c.closePath();c.fill();}}
  const x=X(m.x),y=Y(m.y);c.fillStyle="#172621";c.fillRect(x-48,y-31,96,12);c.font="bold 9px monospace";c.textAlign="center";c.fillStyle="#b7f5e1";c.fillText("ПЕРЕСЕКИ ПЕЧАТЬ",x,y-22);
  c.fillStyle="#194137";c.fillRect(x-24,y-17,48,3);c.fillStyle="#b7f5e1";c.fillRect(x-24,y-17,48*clamp(gate.left/gateR.warn,0,1),3);c.restore();
 }
 function begin(e){
  if(RecurringTurnBusy())return;
  if(typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.active())return;
  if(feast||!eligible(e)||e.feastUsed||e.phase!==2||e.hp/e.max<.34||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.65)return;
  const prey=select(e);if(!prey)return;
  e.feastUsed=true;e.feastState="warn";e.specialAngle=Math.atan2(prey.y-e.y,prey.x-e.x);
  feast={boss:e,prey,left:R.warn};
  toast("НЕСЫТЫЙ МЕРТВЕЦ · СОРВИ ПИР");
  GameEvents.emit("boss:feast-start",{boss:e,prey});
 }
 function hold(e){return !!feast&&(e===feast.boss||e===feast.prey)&&valid()||!!gate&&e===gate.boss&&validGate();}
 function update(e,dt){
  if(!feast||e!==feast.boss)return false;
  if(!valid()){settle(feast.prey.dead?"denied":"cancelled");return false;}
  if(e.frozen>0){settle("denied");return false;}
  const q=feast.prey;
  e.specialAngle=Math.atan2(q.y-e.y,q.x-e.x);
  if(e.feastState==="warn"){
   feast.left-=dt;if(feast.left<=0){e.feastState="travel";feast.left=R.travel;}return true;
  }
  if(e.feastState==="travel"){
   const dx=q.x-e.x,dy=q.y-e.y,d=Math.hypot(dx,dy);
   if(d<=R.reach+.01){e.feastState="feed";feast.left=R.feed;e.attackAnim=R.feed;return true;}
   feast.left-=dt;
   const step=Math.min(d-R.reach,e.speed*dt);
   if(feast.left<=0||LocationGeometry.firstBlock(map,e.x,e.y,dx/d*step,dy/d*step,24)){settle("denied");return true;}
   // Existing updateEnemies applies the final physical ground move.
   e.x+=dx/d*step;e.y+=dy/d*step;return true;
  }
  feast.left-=dt;e.attackAnim=Math.max(.04,feast.left);
  if(feast.left<=0){
   if(dist(e,q)>R.reach+1||LocationGeometry.firstBlock(map,e.x,e.y,q.x-e.x,q.y-e.y,0)){settle("denied");return true;}
   const hp=Math.min(e.max*.665,e.hp+e.max*R.heal),healed=Math.max(0,hp-e.hp);
   if(healed>0)e.hp=hp;
   retireEnemy(q);particle(e.x,e.y,"#d28b68",12);settle("fed",healed);toast("МЕРТВЕЦ ПОЖРАЛ ДОБЫЧУ");
  }
  return true;
 }
 function draw(e,x,y){
  drawGate(e);
  if(!feast||(e!==feast.boss&&e!==feast.prey)||!valid())return;
  const q=feast.prey,b=feast.boss;
  c.save();
  if(e===b){
   c.strokeStyle="#b98462";c.lineWidth=1.5;c.setLineDash([6,5]);
   c.beginPath();c.moveTo(x,y-6);c.lineTo(X(q.x),Y(q.y)-6);c.stroke();c.setLineDash([]);
  }else{
   // This is a target marker, not a damage circle. Paint a bracket/signet
   // over the ordinary prey so the action is understandable in a crowd.
   const lift=47;c.strokeStyle="#ffe0a0";c.fillStyle="#2e2018";c.lineWidth=2;
   c.beginPath();c.moveTo(x,y-lift+4);c.lineTo(x+7,y-lift-3);c.lineTo(x,y-lift-10);c.lineTo(x-7,y-lift-3);c.closePath();c.fill();c.stroke();
   c.fillStyle="#1a1516";c.fillRect(x-31,y-lift-23,62,11);c.font="bold 9px monospace";c.textAlign="center";c.fillStyle="#fff0b5";c.fillText("ДОБЫЧА",x,y-lift-14);
   c.beginPath();c.moveTo(x-12,y-8);c.lineTo(x-12,y+4);c.lineTo(x-6,y+4);c.moveTo(x+12,y-8);c.lineTo(x+12,y+4);c.lineTo(x+6,y+4);c.stroke();
  }
  c.restore();
 }
 GameEvents.on("enemy:death",e=>{if(feast&&(e===feast.boss||e===feast.prey))settle(e===feast.prey?"denied":"cancelled");if(gate&&e===gate.boss)settleGate("cancelled");});
 GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});
 GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 return {R,begin,hold,update,draw,reset,sweep,beginGate,updateGate,active:()=>!!feast&&valid()||!!gate&&validGate()};
})();
