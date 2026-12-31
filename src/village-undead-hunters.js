/* Two independent ordinary Blood Village roles. Fallen-body interaction is
   recorded only on actual ordinary deaths. Neither role fabricates mobs,
   rewards, gems, teleportation or invisible damage. */
const VillageHunters=(()=>{
 const B=Object.freeze({id:43,minTime:360,cap:1,gather:2.1,lift:.38,warn:1.04,cool:7.5,speed:118,range:119,radius:9});
 const T=Object.freeze({id:44,minTime:480,cap:2,warn:.72,walk:2.05,cool:6.4,range:130});
 let remains=[],job=null,bundle=null,flank=null;
 const open=()=>p.hp>0&&map===2&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const ordinary=e=>!!e&&!e.dead&&!e.big&&!e.elite&&!e.encounterId&&!e.storyConsequence&&e.witnessIndex===undefined&&!e.boneGuard&&!e.royalRetainer;
 const eligible=(e,id)=>open()&&ordinary(e)&&e.type===id;
 const visible=(o,margin=15)=>Math.abs(o.x-p.x)<W/2-margin&&Math.abs((o.y-p.y)*.72)<H/2-margin;
 const clear=(a,b,r=11)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 function spawnCap(id){const cap=id===B.id?B.cap:id===T.id?T.cap:Infinity;return enemies.filter(e=>!e.dead&&!e.big&&e.type===id).length>=cap?10:id;}
 function forced(id){return map===2&&(id===B.id||id===T.id)&&spawnCap(id)===id;}
 function stopJob(){if(!job)return;const e=job.source;e.villageBoneWarn=0;e.attackAnim=0;e.villageBoneCD=B.cool;job=null;}
 function stopFlank(){if(!flank)return;const e=flank.source;e.villageStalkWarn=0;e.villageStalkActive=0;e.attackAnim=0;e.villageStalkCD=T.cool;flank=null;}
 function reset(){stopJob();stopFlank();remains=[];bundle=null;}
 function safeSide(e,ux,uy,distance=42){
  for(const sign of [-1,1]){
   const q={x:p.x-uy*distance*sign,y:p.y+ux*distance*sign};
   if(!visible(q,13)||!clear(p,q,12))continue;
   if(enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,q.x,q.y))))continue;
   return q;
  }
  return null;
 }
 function aimBundle(e){
  const n=dist(e,p);if(n<32||n>B.range||!visible(e,26)||!OrdinaryAim.reachable(e,p,B.range))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n,nominal=Math.min(B.range+20,n+20),hit=LocationGeometry.projectileBlock(map,e.x,e.y,ux*nominal,uy*nominal,6),len=nominal*(hit?.t??1);
  if(len<n+2)return null;const safe=safeSide(e,ux,uy,36);if(!safe)return null;
  return {x:e.x,y:e.y,ux,uy,len,safe,wall:!!hit};
 }
 function tick(e,dt){
  if(e.type===B.id){e.villageBoneCD=Math.max(0,(e.villageBoneCD??2.3)-dt);e.villageBoneFX=Math.max(0,(e.villageBoneFX||0)-dt);}
  if(e.type===T.id){e.villageStalkCD=Math.max(0,(e.villageStalkCD??2.4)-dt);}
 }
 function walkTo(e,q,dt){
  const n=dist(e,q);if(n<.01)return;
  const s=Math.min(n,e.speed*dt);e.x+=(q.x-e.x)/n*s;e.y+=(q.y-e.y)/n*s;
 }
 function moveBone(e,dt,n,vx,vy){
  if(!eligible(e,B.id)){localMove(e,dt,n,vx,vy);return;}
  if(job?.source===e){
   job.left-=dt;
   if(job.state==="gather"){
    if(!remains.includes(job.remains)||time>=job.remains.until||job.left<=0||!clear(e,job.remains,11)){stopJob();return;}
    if(dist(e,job.remains)>14){walkTo(e,job.remains,dt);return;}
    job.state="lift";job.left=B.lift;e.villageBoneWarn=B.lift;e.attackAnim=B.lift;e.attackTX=job.remains.x;e.attackTY=job.remains.y;return;
   }
   if(job.state==="lift"){
    e.villageBoneWarn=Math.max(0,job.left);
    if(job.left<=0){
     const plan=aimBundle(e);if(!plan){stopJob();return;}
     remains=remains.filter(q=>q!==job.remains);
     job.state="aim";job.left=B.warn;job.plan=plan;e.villageBoneWarn=B.warn;e.attackAnim=B.warn;e.attackKind="village-bones-warn";
     e.attackTX=plan.x+plan.ux*plan.len;e.attackTY=plan.y+plan.uy*plan.len;GameEvents.emit("enemy:attack",e);
    }return;
   }
   if(job.left>OrdinaryAim.lock){const plan=aimBundle(e);if(!plan){stopJob();return;}job.plan=plan;e.attackTX=plan.x+plan.ux*plan.len;e.attackTY=plan.y+plan.uy*plan.len;}
   else if(dist(e,job.plan)>1.5){stopJob();return;}
   e.villageBoneWarn=Math.max(0,job.left);
   if(job.left<=0){
    const q=job.plan;stopJob();bundle={...q,source:e,travel:0,x:q.x,y:q.y,damage:e.damage};
    e.villageBoneFX=.34;e.attackAnim=.34;e.attackKind="village-bones-roll";GameEvents.emit("enemy:attack",e);GameEvents.emit("enemy:village-bones",{source:e,plan:{...q}});
   }return;
  }
  if(e.villageBoneFX>0)return;
  if(time>=B.minTime&&e.villageBoneCD<=0&&!job&&!bundle){
   let best=null,dd=Infinity;
   for(const q of remains){const d=dist(e,q);if(d>80||d>=dd||!visible(q)||!clear(e,q,11)||dist(p,q)>B.range+40)continue;best=q;dd=d;}
   if(best){job={source:e,remains:best,state:"gather",left:B.gather};return;}
  }
  localMove(e,dt,n,vx,vy);
 }
 function segmentDistance(x,y,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,d=dx*dx+dy*dy,t=d?clamp(((x-x0)*dx+(y-y0)*dy)/d,0,1):0;return Math.hypot(x-x0-dx*t,y-y0-dy*t);}
 function advanceBundle(dt){
  if(!bundle)return;
  const q=bundle;if(!eligible(q.source,B.id)){bundle=null;return;}
  const step=Math.min(q.len-q.travel,B.speed*dt),dx=q.ux*step,dy=q.uy*step,hit=LocationGeometry.projectileBlock(map,q.x,q.y,dx,dy,6),f=hit?.t??1,x=q.x+dx*f,y=q.y+dy*f;
  if(segmentDistance(p.x,p.y,q.x,q.y,x,y)<=B.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,1)){
   takeDamage(q.damage,{sourceType:B.id,sourceX:q.x,sourceY:q.y,x:q.x,y:q.y,kind:"village-bone-roll"});GameEvents.emit("enemy:village-bone-impact",{source:q.source,landed:true});bundle=null;return;
  }
  q.x=x;q.y=y;q.travel+=step*f;
  if(hit||q.travel>=q.len-.01){particle(q.x,q.y,"#bca88c",5);GameEvents.emit("enemy:village-bone-impact",{source:q.source,landed:false,cover:!!hit||q.wall&&!!LocationGeometry.projectileBlock(map,x,y,q.ux*.2,q.uy*.2,6)});bundle=null;}
 }
 function heading(e,n){
  let dx=mx,dy=my;if(Math.hypot(dx,dy)<.1){dx=p.dx??(p.x-e.x)/n;dy=p.dy??(p.y-e.y)/n;}
  const d=Math.hypot(dx,dy)||1;return {x:dx/d,y:dy/d};
 }
 function flankPlan(e,n){
  if(n<50||n>T.range||!visible(e,25))return null;
  const a=heading(e,n);
  for(const sign of [e.flankLane%2?1:-1,e.flankLane%2?-1:1]){
   const q={x:p.x+a.x*38-a.y*44*sign,y:p.y+a.y*38+a.x*44*sign};
   const d=dist(e,q),safe={x:p.x+a.y*45*sign,y:p.y-a.x*45*sign};
   if(d<27||d>e.speed*T.walk*.8||!visible(q,15)||!clear(e,q,11)||!clear(p,safe,12)||!visible(safe,14))continue;
   if(enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,safe.x,safe.y))))continue;
   return {q,safe};
  }
  return null;
 }
 function moveStalk(e,dt,n,vx,vy){
  if(!eligible(e,T.id)){localMove(e,dt,n,vx,vy);return;}
  if(flank?.source===e){
   flank.left-=dt;
   if(!flank.moving){
    e.villageStalkWarn=Math.max(0,flank.left);
    if(flank.left<=0){
     if(!clear(e,flank.q,11)){stopFlank();return;}
     flank.moving=true;flank.left=T.walk;e.villageStalkWarn=0;e.attackAnim=0;e.villageStalkActive=T.walk;
     GameEvents.emit("enemy:village-stalk",{source:e,goal:{...flank.q},safe:{...flank.safe}});
    }return;
   }
   e.villageStalkActive=Math.max(0,flank.left);
   if(flank.left<=0||dist(e,flank.q)<=3||!clear(e,flank.q,11)||n<15){stopFlank();return;}
   // Walk a physical route at native speed; no damage at the old waypoint,
   // no invulnerability, no dash. Contact still uses actual body overlap.
   walkTo(e,flank.q,dt);return;
  }
  if(time>=T.minTime&&e.villageStalkCD<=0&&!flank){
   const plan=flankPlan(e,n);if(plan){
    flank={...plan,source:e,left:T.warn,moving:false};e.villageStalkWarn=T.warn;e.attackAnim=T.warn;e.attackKind="village-stalk-warn";e.attackTX=plan.q.x;e.attackTY=plan.q.y;GameEvents.emit("enemy:attack",e);return;
   }
  }
  localMove(e,dt,n,vx,vy);
 }
 function noContact(e){return job?.source===e&&job.state!=="gather"||e.type===B.id&&e.villageBoneFX>0||flank?.source===e&&!flank.moving;}
 function sweep(dt){
  if(!open()){reset();return;}
  remains=remains.filter(q=>time<q.until);
  if(job&&(!eligible(job.source,B.id)||!enemies.includes(job.source)||job.source.frozen>0))stopJob();
  if(flank&&(!eligible(flank.source,T.id)||!enemies.includes(flank.source)||flank.source.frozen>0))stopFlank();
  advanceBundle(dt);
 }
 function draw(e){
  if(job?.source===e){
   c.save();const x=X(e.x),y=Y(e.y);c.strokeStyle="#d7bb8d";c.lineWidth=1.5;c.setLineDash([4,3]);
   if(job.state==="aim"){const q=job.plan;c.beginPath();c.moveTo(X(q.x),Y(q.y));c.lineTo(X(q.x+q.ux*q.len),Y(q.y+q.uy*q.len));c.stroke();c.setLineDash([]);c.fillStyle="#211a17";c.fillRect(x-50,y-59,100,12);c.fillStyle="#e9cda3";c.font="bold 9px monospace";c.textAlign="center";c.fillText("КОСТЯНОЙ БРОСОК",x,y-50);}
   else{const q=job.remains;c.beginPath();c.moveTo(x,y);c.lineTo(X(q.x),Y(q.y));c.stroke();}
   c.restore();
  }
  if(flank?.source===e){
   const x=X(e.x),y=Y(e.y),tx=X(flank.q.x),ty=Y(flank.q.y);
   c.save();c.strokeStyle="#cf9d86";c.lineWidth=1.5;c.setLineDash([3,5]);c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();c.setLineDash([]);
   c.beginPath();c.moveTo(tx-6,ty-5);c.lineTo(tx,ty+2);c.lineTo(tx+6,ty-5);c.stroke();
   if(!flank.moving){c.fillStyle="#211716";c.fillRect(x-28,y-57,56,12);c.fillStyle="#f1baa3";c.font="bold 9px monospace";c.textAlign="center";c.fillText("ЗАСАДА",x,y-48);}
   c.restore();
  }
 }
 function pile(x,y,roll=0,large=false){
  c.save();c.translate(x,y);c.fillStyle="#211610";c.beginPath();c.ellipse(0,2,large?9:6,large?4:3,0,0,Math.PI*2);c.fill();c.rotate(roll);
  const scale=large?1:.66;c.scale(scale,scale);
  const cloth=c.createLinearGradient(-6,-6,5,3);cloth.addColorStop(0,"#b6a08b");cloth.addColorStop(.45,"#77614c");cloth.addColorStop(1,"#433329");
  c.fillStyle=cloth;c.strokeStyle="#34291f";c.lineWidth=1;c.beginPath();c.ellipse(-1,-2,7,4.7,.17,0,Math.PI*2);c.fill();c.stroke();
  c.strokeStyle="#a58a69";c.lineWidth=1.3;c.beginPath();c.moveTo(-3,-6);c.quadraticCurveTo(-.5,-1,-3,2);c.moveTo(1,-6);c.quadraticCurveTo(3,-1,1,2.4);c.stroke();
  // Two visible bone ends protrude from the cloth binding; no luminous damage marker.
  c.strokeStyle="#c9bcaa";c.lineWidth=2.2;c.lineCap="round";c.beginPath();c.moveTo(3,-4);c.lineTo(9,-5);c.moveTo(4,-.9);c.lineTo(10,.2);c.stroke();
  c.fillStyle="#d8cbb5";for(const [x,y] of [[9,-5],[10,.2]]){c.beginPath();c.ellipse(x,y,1.9,1.4,.15,0,Math.PI*2);c.fill();}c.restore();
 }
 function drawWorld(){
  if(map!==2)return;for(const q of remains)pile(X(q.x),Y(q.y),q.seed,false);
  if(bundle)pile(X(bundle.x),Y(bundle.y),bundle.travel*.14,true);
 }
 GameEvents.on("enemy:death",e=>{
  if(job?.source===e)stopJob();if(bundle?.source===e)bundle=null;if(flank?.source===e)stopFlank();
  if(open()&&!e.big&&!e.elite&&!e.encounterId&&!e.storyConsequence&&e.witnessIndex===undefined&&(e.type===10||e.type===11||e.type===60)&&time>=B.minTime){
   if(remains.length>=6)remains.shift();remains.push({x:e.x,y:e.y,until:time+6,seed:(e.flankLane||0)*.79});
  }
 });
 GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});
 return {B,H:T,spawnCap,forced,tick,moveBone,moveStalk,noContact,sweep,draw,drawWorld,reset};
})();
