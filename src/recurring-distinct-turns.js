/* Three recurring-only tactical turns with physical interaction.
   No persistent rewards, new actors, baseline stat changes or forced arenas. */
const RecurringDistinctTurns=(()=>{
 const A=Object.freeze({warn:.94,throw:.52,charge:1.46,kick:.52,kickDist:54,kickRadius:13,flareSpeed:152,flareRadius:10,range:105});
 const M=Object.freeze({warn:1.20,travel:116,shieldOffset:28,shieldHalf:23,time:2.8});
 const D=Object.freeze({warn:1.32,life:1.85,width:20,flow:42});
 let turn=null;
 const pt=(x,y)=>({x,y});
 const open=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!encounterActive()&&!sideQuestActive()&&!RouteChoices.active()&&!window.CampaignCoop?.active;
 function kind(e){
  if(!open()||!e||!e.big||e.dead||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss)return null;
  if(map===0&&e.type===2&&e.bossKind==="martyr")return "ember";
  if(map===0&&e.type===3&&e.bossKind==="martyr")return "shield";
  if(map===3&&e.type===21&&e.bossKind==="mapRecurring")return "current";
  return null;
 }
 const valid=()=>!!turn&&kind(turn.boss)===turn.kind&&enemies.includes(turn.boss)&&turn.boss.hp/turn.boss.max>=.34&&turn.boss.phase===2;
 const visible=(q,m=22)=>Math.abs(q.x-p.x)<W/2-m&&Math.abs((q.y-p.y)*.72)<H/2-m;
 const clear=(a,b,r=12)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const hazard=(e,q)=>enemies.some(b=>b!==e&&!b.dead&&b.big&&(b.warn>0||b.specialActive>0)&&(b.specialZones||[]).some(z=>insideBossZone(z,q.x,q.y)));
 const segment=(q,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,dd=dx*dx+dy*dy,t=dd?clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/dd,0,1):0;return Math.hypot(q.x-a.x-dx*t,q.y-a.y-dy*t);};
 const far=(a,b,d)=>pt(a.x+(b.x-a.x)*d,a.y+(b.y-a.y)*d);
 const vec=(a,b)=>{const n=dist(a,b)||.01;return {n,ux:(b.x-a.x)/n,uy:(b.y-a.y)/n};};
 function safeAt(e,ux,uy,seconds,test,d=46){
  const reach=p.speed*caveSlowFactor()*nightSlowFactor()*CursedVows.movement()*seconds*.9;
  if(reach<d+2)return null;
  for(const sign of [-1,1]){
   const q=pt(p.x-uy*d*sign,p.y+ux*d*sign);
   if(visible(q,14)&&clear(p,q,12)&&!hazard(e,q)&&test(q))return {q,sign};
  }
  return null;
 }
 function competition(e){
  return RecurringBossShifts.active()||RecurringBossPressures.active()||
   typeof RecurringLateTurns.active==="function"&&RecurringLateTurns.active()||
   typeof RecurringTurningPoints.active==="function"&&RecurringTurningPoints.active()||
   enemies.some(o=>o!==e&&(RecurringLateTurns.hold(o)||RecurringTurningPoints.hold(o)));
 }
 function clipped(a,angle,length,r){
  const ux=Math.cos(angle),uy=Math.sin(angle),block=LocationGeometry.projectileBlock(map,a.x,a.y,ux*length,uy*length,r);
  const len=block?Math.max(0,length*block.t-.5):length;return {ux,uy,len,end:pt(a.x+ux*len,a.y+uy*len),angle};
 }
 function emberPlan(e){
  const origin=pt(e.x,e.y),{n,ux,uy}=vec(origin,p),base=Math.atan2(uy,ux);
  if(n<67||n>145||!visible(origin,28)||!pressureAllowed(e,base))return null;
  for(const lead of [35,25]){
   const at=pt(p.x+ux*lead,p.y+uy*lead);
   if(!visible(at,18)||LocationGeometry.blocked(map,at.x,at.y,12)||!clear(origin,at,8)||LocationGeometry.projectileBlock(map,origin.x,origin.y,at.x-origin.x,at.y-origin.y,8)||!clear(p,at,12))continue;
   const rays=[-.31,0,.31].map(k=>clipped(at,base+Math.PI+k,A.range,A.flareRadius));
   if(rays[1].len<lead+13||rays.some(q=>q.len<20))continue;
   const safe=safeAt(e,ux,uy,A.warn+A.throw+A.charge,q=>rays.every(v=>segment(q,at,v.end)>A.flareRadius+13)&&dist(q,at)>25);
   if(!safe)continue;
   return {origin,at,rays,safe:safe.q,base,ux,uy};
  }
  return null;
 }
 function shieldPlan(e){
  const origin=pt(e.x,e.y),{n,ux,uy}=vec(origin,p),base=Math.atan2(uy,ux);
  if(n<66||n>142||!visible(origin,28)||!pressureAllowed(e,base))return null;
  const length=Math.min(M.travel,n+20),end=pt(e.x+ux*length,e.y+uy*length);
  if(!visible(end,20)||!clear(origin,end,24)||!clear(origin,pt(end.x+ux*M.shieldOffset,end.y+uy*M.shieldOffset),M.shieldHalf+2))return null;
  const safe=safeAt(e,ux,uy,M.warn,q=>segment(q,origin,end)>38,48);
  if(!safe)return null;
  return {origin,end,length,ux,uy,base,safe:safe.q};
 }
 function currentPlan(e){
  const origin=pt(e.x,e.y),{n,ux,uy}=vec(origin,p),base=Math.atan2(uy,ux);
  if(n<70||n>142||!visible(origin,28)||!pressureAllowed(e,base))return null;
  const a=pt(origin.x+ux*16,origin.y+uy*16),b=pt(p.x+ux*37,p.y+uy*37),length=dist(a,b);
  if(!visible(b,16)||!clear(a,b,D.width)||!clear(p,b,12))return null;
  const safe=safeAt(e,ux,uy,D.warn,q=>segment(q,a,b)>D.width+15,48);
  if(!safe)return null;
  const side=-safe.sign,bank=pt(origin.x+ux*Math.min(58,n*.55)-uy*side*35,origin.y+uy*Math.min(58,n*.55)+ux*side*35);
  if(!visible(bank,22)||!clear(origin,bank,24)||segment(safe.q,origin,bank)<38||hazard(e,bank))return null;
  return {origin,a,b,length,ux,uy,base,bank,safe:safe.q};
 }
 function finish(result){
  if(!turn)return;const q=turn,e=q.boss;turn=null;e.distinctTurnState=null;e.attackAnim=0;
  if(!e.dead)e.attack=Math.max(e.attack||0,.75);
  GameEvents.emit("boss:distinct-end",{boss:e,kind:q.kind,result,hit:!!q.hit,blocks:q.blocks||0,pushed:q.pushed||0});
 }
 function reset(){finish("cancelled");}
 function begin(e){
  if(RecurringTurnBusy())return;
  const id=kind(e);if(turn||!id||e.distinctTurnUsed||e.phase!==2||e.hp/e.max<.34||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.58||competition(e))return;
  const plan=id==="ember"?emberPlan(e):id==="shield"?shieldPlan(e):currentPlan(e);if(!plan)return;
  turn={...plan,boss:e,kind:id,stage:"warn",left:id==="ember"?A.warn:id==="shield"?M.warn:D.warn,hit:false,blocks:0,pushed:0};
  e.distinctTurnUsed=true;e.distinctTurnState="warn";e.attackAnim=0;e.specialAngle=plan.base;
  toast(id==="ember"?"ПЕПЕЛЬНЫЙ ПАЛАЧ · ЖИВОЙ УГОЛЁК":id==="shield"?"ПАДШИЙ МАРШАЛ · СТАЛЬНОЙ ОБЕТ":"УТОПЛЕННИК · ТРОСТНИКОВЫЙ ПОТОК");
  GameEvents.emit("boss:distinct-start",{boss:e,kind:id,...plan});
 }
 const hold=e=>!!turn&&turn.boss===e&&valid();
 function hurt(q,from,amount){
  if(q.hit)return;q.hit=true;const e=q.boss;
  takeDamage(amount,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:from.x,y:from.y,kind:"boss-special",sourceBoss:e,attackTitle:q.kind==="ember"?"Осколок живого угля":q.kind==="shield"?"Стальной обет":"Тростниковый поток"});
 }
 function emberDamage(e){return recurringProfile(e).damage*diff[level][2]*(1+Math.min(.2,(e.wave-1)*.02));}
 function moveBoss(e,q,to){
  const from=pt(e.x,e.y);if(!clear(from,to,24)){finish("blocked");return false;}
  if(segment(p,from,to)<=26&&!LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,0))hurt(q,from,e.damage);
  if(!turn)return false;e.x=to.x;e.y=to.y;e.specialAngle=q.base;return true;
 }
 function updateEmber(e,dt){
  const q=turn;
  if(q.stage==="throw"){
   q.elapsed=Math.min(A.throw,q.elapsed+dt);e.attackAnim=.15;
   q.ember=far(q.origin,q.at,q.elapsed/A.throw);
   if(q.elapsed>=A.throw-.0001){q.stage="charge";q.left=A.charge;e.distinctTurnState="charge";q.ember={...q.at};e.attackAnim=0;GameEvents.emit("boss:ember-land",{boss:e,point:q.at});}
   return true;
  }
  if(q.stage==="charge"){
   q.left-=dt;if(q.left<=0){q.stage="flare";q.elapsed=0;q.shards=q.rays.map(v=>({...v,d:0,at:{...q.at}}));e.distinctTurnState="flare";GameEvents.emit("boss:ember-flare",{boss:e,point:q.at,rays:q.rays});}
   return true;
  }
  if(q.stage==="kicked"){
   q.elapsed=Math.min(A.kick,q.elapsed+dt);
   const length=q.kickLen*q.elapsed/A.kick;
   q.ember=pt(q.at.x+q.kickUX*length,q.at.y+q.kickUY*length);
   if(q.elapsed>=A.kick-.0001){particle(q.ember.x,q.ember.y,"#a4a0a0",7);finish("quenched");}
   return true;
  }
  for(const s of q.shards){
   if(s.d>=s.len-.01)continue;
   const nominal=Math.min(A.flareSpeed*dt,s.len-s.d),from=s.at,wall=LocationGeometry.projectileBlock(map,from.x,from.y,s.ux*nominal,s.uy*nominal,A.flareRadius),step=nominal*(wall?.t??1),to=pt(from.x+s.ux*step,from.y+s.uy*step);
   // Continuous collision with the actual moving shard, clipped at cover.
   if(segment(p,from,to)<=A.flareRadius&&!LocationGeometry.projectileBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,1))hurt(q,from,emberDamage(e));
   if(!turn)return true;
   s.at=to;s.d=wall?s.len:s.d+step;
  }
  if(q.shards.every(s=>s.d>=s.len-.01))finish("burned-out");
  return true;
 }
 function updateShield(e,dt){
  const q=turn;q.left-=dt;q.flash=Math.max(0,(q.flash||0)-dt);
  const step=Math.min(e.speed*dt,q.length-q.travel),d=q.travel+step;
  if(step>0&&!moveBoss(e,q,pt(q.origin.x+q.ux*d,q.origin.y+q.uy*d)))return true;
  q.travel=d;e.attackAnim=.15;
  if(q.travel>=q.length-.01||q.left<=0)finish("march-ended");
  return true;
 }
 function updateCurrent(e,dt){
  const q=turn;q.left-=dt;
  const n=dist(e,q.bank),step=Math.min(e.speed*dt,n);
  if(step>.02&&!moveBoss(e,q,far(e,q.bank,step/n)))return true;
  e.attackAnim=.13;
  if(q.left<=0)finish("water-settled");
  return true;
 }
 function update(e,dt){
  if(!turn||turn.boss!==e)return false;
  if(!valid()||e.frozen>0){finish("cancelled");return false;}
  const q=turn;
  if(q.stage==="warn"){
   if(hazard(e,q.safe)||dist(e,q.origin)>1.5){finish("cancelled");return true;}
   q.left-=dt;if(q.left<=0){
    if(q.kind==="ember"){q.stage="throw";q.elapsed=0;q.ember={...q.origin};e.distinctTurnState="throw";}
    else if(q.kind==="shield"){q.stage="march";q.travel=0;q.left=M.time;e.distinctTurnState="march";}
    else{q.stage="flow";q.left=D.life;e.distinctTurnState="flow";}
    GameEvents.emit("boss:distinct-live",{boss:e,kind:q.kind,safe:q.safe});
   }
   return true;
  }
  if(q.kind==="ember")return updateEmber(e,dt);
  if(q.kind==="shield")return updateShield(e,dt);
  return updateCurrent(e,dt);
 }
 // Intercept only a genuine player burst segment. A normal step touching an
 // unlit ember is safe but doesn't redirect it. The kicked ember physically
 // travels in the burst direction and extinguishes at its first obstruction.
 function dashCross(x0,y0,x1,y1){
  if(!valid())return;const q=turn;
  if(q.kind==="current"){q.dashAt=time;return;}
  if(q.kind!=="ember"||q.stage!=="charge")return;
  const from=pt(x0,y0),to=pt(x1,y1),{n,ux,uy}=vec(from,to);
  if(n<.1||segment(q.at,from,to)>A.kickRadius)return;
  if(LocationGeometry.firstBlock(map,from.x,from.y,q.at.x-from.x,q.at.y-from.y,1))return;
  const limit=LocationGeometry.firstBlock(map,q.at.x,q.at.y,ux*A.kickDist,uy*A.kickDist,8);
  q.stage="kicked";q.elapsed=0;q.kickUX=ux;q.kickUY=uy;q.kickLen=limit?Math.max(0,A.kickDist*limit.t-.5):A.kickDist;q.boss.distinctTurnState="kicked";
  GameEvents.emit("boss:ember-kicked",{boss:q.boss,point:q.at,direction:pt(ux,uy),length:q.kickLen});
 }
 // Physical shield plate is the actor's actual locked front, not an all-angle
 // damage immunity. A projectile from behind/flank never crosses this plane.
 function projectileBarrier(x,y,dx,dy,stop){
  if(!valid()||turn.kind!=="shield"||turn.stage!=="march")return null;
  const q=turn,e=q.boss,front=(x-e.x)*q.ux+(y-e.y)*q.uy,v=dx*q.ux+dy*q.uy;
  if(front<M.shieldOffset-.01||v>=-.001)return null;
  const t=(M.shieldOffset-front)/v;if(t<0||t>stop)return null;
  const at=pt(x+dx*t,y+dy*t),side=(at.x-e.x)*-q.uy+(at.y-e.y)*q.ux;
  return Math.abs(side)<=M.shieldHalf?{t,turn:q,at}:null;
 }
 function hitBarrier(h,b,x,y,dx,dy){
  if(!valid()||h?.turn!==turn||turn.stage!=="march")return false;
  b.x=x+dx*h.t;b.y=y+dy*h.t;b.life=0;b.pierce=0;turn.blocks++;turn.flash=.16;
  particle(b.x,b.y,"#d1d6e8",4);GameEvents.emit("boss:marshal-shield-block",{boss:turn.boss,point:h.at,blocks:turn.blocks});return true;
 }
 function insideCurrent(q,o){
  const t=(o.x-q.a.x)*q.ux+(o.y-q.a.y)*q.uy;
  const side=(o.x-q.a.x)*-q.uy+(o.y-q.a.y)*q.ux;
  return t>0&&t<q.length&&Math.abs(side)<=D.width?t:0;
 }
 function currentPush(q,o,dt,r){
  const t=insideCurrent(q,o);if(!t)return 0;
  const step=Math.min(D.flow*dt,t),x=o.x,y=o.y;
  LocationGeometry.move(map,o,-q.ux*step,-q.uy*step,r);
  return Math.hypot(o.x-x,o.y-y);
 }
 function sweep(dt){
  if(!turn)return;
  if(!valid()||turn.boss.frozen>0){reset();return;}
  const q=turn;
  if(q.kind!=="current"||q.stage!=="flow")return;
  // Only actual bodies within the visible water channel drift. No pull from
  // outside, no damage multiplier, no movement lock; a burst clears current.
  if(!(p.burst>0)&&q.dashAt!==time){
   const n=currentPush(q,p,dt,12);
   if(n>0){q.pushed+=n;if(!q.playerPushed){q.playerPushed=true;GameEvents.emit("boss:current-contact",{boss:q.boss,player:true});}}
  }
  for(const e of enemies){
   if(e.dead||e.big||e.elite||e.encounterId||e.storyConsequence||e.witnessIndex!=null||e.boneGuard||e.royalRetainer||e.immortalBy||e.frozen>0||e.nightDash>0||e.nightWarn>0||e.nightActive>0||e.caveDash>0||e.pursuitDash>0||e.lateWarn>0||e.lateTravel>0||e.lateGather>0||enemyFlies(e))continue;
   const n=currentPush(q,e,dt,11);
   if(n>0&&!q.carried){q.carried=true;GameEvents.emit("boss:current-contact",{boss:q.boss,actor:e});}
  }
 }
 function label(x,y,t,col){
  const w=Math.min(W-4,Math.max(42,t.length*6+10));x=clamp(x,w/2+2,W-w/2-2);
  c.fillStyle="#201e23";c.fillRect(x-w/2,y-14,w,12);c.font="bold 9px monospace";c.textAlign="center";c.fillStyle=col;c.fillText(t,x,y-5);
 }
 function path(a,b,color,width,dashed=false){
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dashed?[5,4]:[]);c.beginPath();c.moveTo(X(a.x),Y(a.y));c.lineTo(X(b.x),Y(b.y));c.stroke();c.setLineDash([]);
 }
 function emberArt(at,lift=0,hot=true,s=1){
  const x=X(at.x),y=Y(at.y);c.save();c.translate(x,y-lift);c.scale(s,s);
  c.fillStyle="#21191b";c.beginPath();c.ellipse(0,4,9,3,0,0,Math.PI*2);c.fill();
  if(hot){const glow=c.createRadialGradient(0,-5,2,0,-5,15);glow.addColorStop(0,"#ff9b5470");glow.addColorStop(1,"#e9722700");c.fillStyle=glow;c.beginPath();c.arc(0,-5,15,0,Math.PI*2);c.fill();}
  const poly=(ps,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(...ps[0]);for(const p of ps.slice(1))c.lineTo(...p);c.closePath();c.fill();};
  const crust=c.createLinearGradient(-7,-12,8,2);crust.addColorStop(0,hot?"#9f6542":"#8d827b");crust.addColorStop(.38,hot?"#65412f":"#574f4d");crust.addColorStop(1,"#302528");
  poly([[-10,-4],[-7,-9],[-6,-12],[-2,-10],[3,-14],[7,-9],[10,-7],[8,-3],[10,0],[4,4],[-3,3],[-8,1]],crust);
  poly([[-7,-9],[-2,-10],[-3,-4],[-8,-2],[-10,-4]],"#51352e");
  poly([[3,-14],[7,-9],[10,-7],[4,-6],[0,-9]],hot?"#b77a48":"#77716c");
  poly([[4,-6],[8,-3],[10,0],[4,4],[1,0]],"#49312b");
  poly([[-3,-4],[1,0],[4,4],[-3,3],[-8,1]],"#503229");
  if(hot){
   c.lineCap="round";c.lineJoin="round";c.strokeStyle="#f58b3d";c.lineWidth=2;c.beginPath();c.moveTo(-6,-9);c.lineTo(-2,-6);c.lineTo(-3,-3);c.lineTo(1,-1);c.lineTo(0,2);c.moveTo(-2,-6);c.lineTo(2,-8);c.lineTo(5,-6);c.lineTo(4,-3);c.stroke();
   c.strokeStyle="#ffd78a";c.lineWidth=.85;c.beginPath();c.moveTo(-5,-8);c.lineTo(-2,-6);c.lineTo(2,-8);c.moveTo(-3,-3);c.lineTo(1,-1);c.lineTo(4,-3);c.stroke();
   c.fillStyle="#ffd9a1";for(let i=0;i<3;i++){const t=anim*2.7+i*2.1,h=2+(t%1)*5;c.fillRect(Math.sin(t)*8,-8-h,1,1);}
  }else{c.strokeStyle="#8b8178";c.lineWidth=1;c.beginPath();c.moveTo(-5,-8);c.lineTo(-2,-5);c.lineTo(-3,-2);c.lineTo(1,1);c.stroke();}
  c.restore();
 }
 function reedArt(at,ux,uy){
  const x=X(at.x),y=Y(at.y),a=Math.atan2(uy*.72,ux);c.save();c.translate(x,y);c.rotate(a+Math.PI/2);
  c.fillStyle="#222a20";c.beginPath();c.ellipse(0,3,13,4,0,0,Math.PI*2);c.fill();c.lineCap="round";
  // A small uneven bundle of real-looking reeds, lashed at two places.
  const lengths=[16,22,18,24,19,21,15],colors=["#89945b","#9a8b4e","#646d40","#b7a56a","#7f8e52","#a99555","#626c42"];
  for(let i=0;i<7;i++){
   const sy=-6+i*1.9,len=lengths[i],off=(i%3-1)*1.8;
   c.strokeStyle="#3c4230";c.lineWidth=3.1;c.beginPath();c.moveTo(-len*.48,sy+off);c.quadraticCurveTo(0,sy-2,len*.5,sy+1);c.stroke();
   c.strokeStyle=colors[i];c.lineWidth=1.5;c.beginPath();c.moveTo(-len*.48,sy+off-.6);c.quadraticCurveTo(0,sy-2.6,len*.5,sy+.6);c.stroke();
   if(i%2===0){c.strokeStyle="#657a40";c.lineWidth=1.3;c.beginPath();c.moveTo(len*.28,sy);c.quadraticCurveTo(len*.38,sy-5,len*.56,sy-3);c.stroke();}
  }
  c.strokeStyle="#4a3728";c.lineWidth=2.8;c.beginPath();c.moveTo(-5,-9);c.quadraticCurveTo(-3,-2,-4,7);c.moveTo(5,-9);c.quadraticCurveTo(7,-2,6,7);c.stroke();
  c.strokeStyle="#a18b5f";c.lineWidth=1.15;c.beginPath();c.moveTo(-5,-8);c.quadraticCurveTo(-3,-2,-4,6);c.moveTo(5,-8);c.quadraticCurveTo(7,-2,6,6);c.stroke();
  c.restore();
 }
 function shieldRim(a,b,q){
  c.lineCap="round";
  path(a,b,"#424959",q.stage==="warn"?2.5:5,q.stage==="warn");
  path(a,b,q.flash>0?"#edf3ff":(q.stage==="warn"?"#a8b7d0":"#aababf"),q.flash>0?3.4:2,q.stage==="warn");
  if(q.stage==="march")for(const t of [.08,.32,.50,.68,.92]){const v=far(a,b,t),x=X(v.x),y=Y(v.y);c.fillStyle=q.flash>0?"#eff6ff":"#c7cbd4";c.beginPath();c.arc(x,y,1.8,0,Math.PI*2);c.fill();}
 }
 function draw(e,x,y){
  if(!valid()||turn.boss!==e)return;
  const q=turn;c.save();
  if(q.kind==="ember"){
   if(q.stage==="warn"){path(q.origin,q.at,"#ffbf6c",1.3,true);emberArt(q.at,0,false,.7);label(X(q.at.x),Y(q.at.y)-15,"БРОСОК УГЛЯ","#ffd09a");}
   else if(q.stage==="throw"){emberArt(q.ember,Math.sin(q.elapsed/A.throw*Math.PI)*15,true);}
   else if(q.stage==="charge"){
    for(const v of q.rays)path(q.at,v.end,"#e98a4f",2,true);
    emberArt(q.ember,0,true,1+.12*Math.sin(anim*9));label(X(q.at.x),Y(q.at.y)-18,"УГОЛЁК · РЫВОК","#ffdb9c");
   }else if(q.stage==="kicked"){const trail=pt(q.ember.x-q.kickUX*12,q.ember.y-q.kickUY*12);path(trail,q.ember,"#c0ab8c",2);emberArt(q.ember,0,false,.9);label(X(q.ember.x),Y(q.ember.y)-17,"УГОЛЁК СБИТ","#d8d0b9");}
   else for(const s of q.shards){if(s.d<s.len-.01){const behind=pt(s.at.x-s.ux*Math.min(16,s.d),s.at.y-s.uy*Math.min(16,s.d));path(behind,s.at,"#ff9750",3);emberArt(s.at,0,true,.58);}}
  }else if(q.kind==="shield"){
   if(q.stage==="warn"){path(q.origin,q.end,"#aebcde",2,true);label(x,y-106,"ЩИТ · ЗАЙДИ СБОКУ","#e2e8fa");}
   const at=pt(e.x+q.ux*M.shieldOffset,e.y+q.uy*M.shieldOffset),a=pt(at.x-q.uy*M.shieldHalf,at.y+q.ux*M.shieldHalf),b=pt(at.x+q.uy*M.shieldHalf,at.y-q.ux*M.shieldHalf);
   shieldRim(a,b,q);
   if(q.stage==="march")label(x,y-106,"ЩИТ НАПРАВЛЕН","#e1e9fa");
  }else{
   const a=pt(q.a.x-q.uy*D.width,q.a.y+q.ux*D.width),b=pt(q.b.x-q.uy*D.width,q.b.y+q.ux*D.width),z=pt(q.b.x+q.uy*D.width,q.b.y-q.ux*D.width),v=pt(q.a.x+q.uy*D.width,q.a.y-q.ux*D.width);
   c.fillStyle=q.stage==="warn"?"#a3b46b22":"#657b4980";c.beginPath();c.moveTo(X(a.x),Y(a.y));c.lineTo(X(b.x),Y(b.y));c.lineTo(X(z.x),Y(z.y));c.lineTo(X(v.x),Y(v.y));c.closePath();c.fill();
   // Animated silt and curved surface ripples stay inside the EXACT physical
   // channel. The arrows below retain transparent direction/readability.
   if(q.stage==="flow"){
    c.save();c.clip();c.lineCap="round";
    for(let i=0;i<8;i++){const t=((i/8-anim*.27)%1+1)%1,mid=far(q.a,q.b,t),l=pt(mid.x-q.uy*D.width,mid.y+q.ux*D.width),r=pt(mid.x+q.uy*D.width,mid.y-q.ux*D.width);
     c.strokeStyle=i%2?"#9faf7a55":"#3f5b4770";c.lineWidth=i%2?1.3:2;c.beginPath();c.moveTo(X(l.x),Y(l.y));c.quadraticCurveTo(X(mid.x-q.ux*5),Y(mid.y-q.uy*5),X(r.x),Y(r.y));c.stroke();
    }c.restore();
   }
   path(a,b,"#9db86f",1.3,q.stage==="warn");path(v,z,"#9db86f",1.3,q.stage==="warn");
   for(let i=0;i<5;i++){const t=((i/5+(q.stage==="flow"?-(anim*.33):0))%1+1)%1,at=far(q.a,q.b,t),tail=pt(at.x+q.ux*10,at.y+q.uy*10);
    path(tail,at,"#c0d0a6",1.8);path(pt(at.x+q.ux*4-q.uy*4,at.y+q.uy*4+q.ux*4),at,"#c0d0a6",1.6);path(pt(at.x+q.ux*4+q.uy*4,at.y+q.uy*4-q.ux*4),at,"#c0d0a6",1.6);
   }
   reedArt(q.a,q.ux,q.uy);reedArt(q.b,q.ux,q.uy);label(X(q.b.x),Y(q.b.y)-18,"ПОТОК · В СТОРОНУ","#c9dda5");
  }
  c.restore();
 }
 GameEvents.on("enemy:death",e=>{if(turn?.boss===e)reset();});
 GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});
 GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 return Object.freeze({A,M,D,active:()=>!!turn&&valid(),hold,begin,update,draw,reset,sweep,dashCross,projectileBarrier,hitBarrier});
})();
