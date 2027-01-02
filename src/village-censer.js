// GRIMBORN | Village mortuary censer. A moving, wall-stopped cloud, not a
// homing circle. One clearly marked lane, one cloud, independent ordinary mob.
const VillageCenser=(()=>{
 const R=Object.freeze({id:60,minTime:660,cap:2,range:112,min:37,warn:1.07,cool:8.5,speed:57,life:2.55,radius:20,pulse:.82,regen:.55});
 let cast=null,cloud=null;
 const open=()=>p.hp>0&&map===2&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const ordinary=e=>!!e&&e.type===R.id&&!e.dead&&!e.big&&!e.elite&&!e.encounterId&&!e.storyConsequence&&e.witnessIndex===undefined;
 const eligible=e=>open()&&ordinary(e);
 const visible=(q,m=14)=>Math.abs(q.x-p.x)<W/2-m&&Math.abs((q.y-p.y)*.72)<H/2-m;
 const clear=(a,b,r=0)=>!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r)&&!LocationGeometry.blocked(map,b.x,b.y,r);
 const cap=id=>id!==R.id||enemies.filter(e=>e.type===R.id&&!e.dead&&!e.big).length<R.cap?id:10;
 function forced(id){return map===2&&id===R.id&&cap(id)===id;}
 function stopCast(retry=false){if(!cast)return;const e=cast.owner;e.censerWarn=0;e.attackAnim=0;e.censerCD=retry?OrdinaryAim.retry:R.cool;cast=null;}
 function reset(){stopCast();cloud=null;}
 function safe(a,ux,uy){for(const sign of [-1,1]){const to={x:a.x-uy*sign*48,y:a.y+ux*sign*48};if(!visible(to,16)||!clear(a,to,12))continue;
  if(enemies.some(e=>!e.dead&&e.big&&(e.warn>0||e.specialActive>0)&&(e.specialZones||[]).some(z=>insideBossZone(z,to.x,to.y))))continue;return to;}return null;}
 function plan(e){
  const n=dist(e,p);if(n<R.min||n>R.range||!visible(e,26)||!OrdinaryAim.reachable(e,p,R.range))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n,origin={x:e.x+ux*12,y:e.y+uy*12};
  const hit=LocationGeometry.projectileBlock(map,origin.x,origin.y,ux*(R.range+28),uy*(R.range+28),R.radius*.72),length=(R.range+28)*(hit?.t??1);
  if(length<n-12||!clear(e,origin,5))return null;
  const end={x:origin.x+ux*length,y:origin.y+uy*length},exit=safe(p,ux,uy);if(!exit||!visible(origin,10)||!visible(end,12))return null;
  return {origin,end,ux,uy,length,exit,target:{x:p.x,y:p.y}};
 }
 function tick(e,dt){if(e.type===R.id){e.censerCD=Math.max(0,(e.censerCD??(2.2+(e.shootCD||0)*.4))-dt);e.censerFX=Math.max(0,(e.censerFX||0)-dt);}}
 function move(e,dt,n,vx,vy){
  if(!eligible(e)){localMove(e,dt,n,vx,vy);return;}
  if(cast?.owner===e){
   if(dist(e,cast.body)>1.5){stopCast(true);return;}
   if(OrdinaryAim.tracking(cast.left)){const q=plan(e);if(!q){stopCast(true);return;}Object.assign(cast,q);}
   cast.left=Math.max(0,cast.left-dt);e.censerWarn=cast.left;e.attackTX=cast.end.x;e.attackTY=cast.end.y;
   if(cast.left<=0){const q=cast;stopCast();e.censerFX=.36;e.attackAnim=.36;e.attackKind='village-miasma-release';cloud={...q,x:q.origin.x,y:q.origin.y,travel:0,age:0,next:0,damage:e.damage};GameEvents.emit('enemy:attack',e);GameEvents.emit('enemy:censer-cloud',{source:e,origin:q.origin,end:q.end});}
   return;
  }
  if(e.censerFX>0)return;
  if(time>=R.minTime&&e.censerCD<=0&&!cast&&!cloud){const q=plan(e);if(q){cast={...q,owner:e,body:{x:e.x,y:e.y},left:R.warn};e.censerWarn=R.warn;e.attackAnim=R.warn;e.attackKind='village-miasma-warn';e.attackTX=q.end.x;e.attackTY=q.end.y;GameEvents.emit('enemy:attack',e);return;}}
  localMove(e,dt,n,vx,vy);
 }
 function inside(q,player=p){return !!q&&Math.hypot(player.x-q.x,player.y-q.y)<R.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,player.x-q.x,player.y-q.y,0);}
 function exposed(player=p){return open()&&inside(cloud,player);}
 function sweep(dt){
  if(!open()){reset();return;}
  if(cast&&(!eligible(cast.owner)||cast.owner.frozen>0||!enemies.includes(cast.owner)))stopCast(true);
  if(!cloud)return;
  const q=cloud;q.age+=dt;if(!eligible(q.owner)||!enemies.includes(q.owner)||q.age>R.life){cloud=null;return;}
  const remaining=q.length-q.travel,d=Math.max(0,Math.min(remaining,R.speed*dt)),block=d>0?LocationGeometry.projectileBlock(map,q.x,q.y,q.ux*d,q.uy*d,R.radius*.72):null;const distance=d*(block?.t??1);q.travel+=distance;q.x+=q.ux*distance;q.y+=q.uy*distance;if(block)q.length=q.travel;
  if(q.age>=q.next&&inside(q)&&p.inv<=0){q.next=q.age+R.pulse;takeDamage(q.damage*.64,{sourceType:R.id,sourceX:q.x,sourceY:q.y,kind:'village-miasma'});GameEvents.emit('enemy:censer-pulse',{source:q.owner,x:q.x,y:q.y});}
 }
 function noContact(e){return cast?.owner===e||e.type===R.id&&e.censerFX>0;}
 // The damaging cloud is a moving circle, including the space just beyond
 // its stopped centre. Keep the existing warning's width, colors and lane,
 // but close both ends at the actual cloud radius rather than a flat tip.
 function draw(e){if(cast?.owner!==e)return;const q=cast,r=R.radius;c.save();c.translate(X(q.origin.x),Y(q.origin.y));c.scale(1,.72);c.rotate(Math.atan2(q.uy,q.ux));
  c.fillStyle='#9f4f3e25';c.strokeStyle='#e3ad84';c.lineWidth=1.5;c.setLineDash(OrdinaryAim.tracking(q.left)?[5,4]:[]);
  c.beginPath();c.moveTo(0,r);c.lineTo(q.length,r);c.arc(q.length,0,r,Math.PI/2,-Math.PI/2,true);c.lineTo(0,-r);c.arc(0,0,r,-Math.PI/2,Math.PI/2,true);c.closePath();c.fill();c.stroke();c.restore();
  c.save();c.fillStyle='#261914';c.fillRect(X(e.x)-28,Y(e.y)-56,56,12);c.fillStyle='#f6d2a6';c.font='bold 9px monospace';c.textAlign='center';c.fillText('МОР',X(e.x),Y(e.y)-47);c.restore();
 }
 function drawWorld(){if(!cloud||map!==2)return;const q=cloud,x=X(q.x),y=Y(q.y),r=R.radius;c.save();c.translate(x,y);const a=Math.min(1,(R.life-q.age)*3),dense=window.gameSettings?.graphics==='low'?4:7;
  // Layered drifting soot, with a precise thin boundary beneath the plumes.
  // Paint is deterministic (no gameplay RNG), travels at the actual cloud center.
  c.globalAlpha=a*.26;c.fillStyle='#77513d';c.beginPath();c.ellipse(0,0,r,r*.72,0,0,Math.PI*2);c.fill();
  for(let i=0;i<dense;i++){const f=(q.age*.64+i*.31)%1,b=(i*2.399+q.age*.72),px=Math.cos(b)*r*(.13+.5*f)-q.ux*f*3,py=Math.sin(b)*r*.35-q.uy*f*3-3-7*f,rad=4.5+f*7;const g=c.createRadialGradient(px,py,1,px,py,rad);g.addColorStop(0,i%3===0?'#ab8260':'#665648');g.addColorStop(.55,i%3===0?'#8a6148':'#50453d');g.addColorStop(1,'#392c2420');c.globalAlpha=a*(.50-.18*f);c.fillStyle=g;c.beginPath();c.ellipse(px,py,rad*1.1,rad*.86,0,0,Math.PI*2);c.fill();}
  for(let i=0;i<5;i++){const f=(q.age*1.5+i*.19)%1,b=i*2.399,px=Math.cos(b)*r*.58-q.ux*f*4,py=Math.sin(b)*r*.42-7*f;c.globalAlpha=a*(1-f)*.73;c.fillStyle=i%2?'#b88761':'#a34f35';c.fillRect(px,py,1.3,1.3);}
  c.globalAlpha=a*.80;c.strokeStyle='#b78458';c.lineWidth=1;c.setLineDash([4,3]);c.beginPath();c.ellipse(0,0,r,r*.72,0,0,Math.PI*2);c.stroke();c.restore();}

 GameEvents.on('enemy:death',e=>{if(cast?.owner===e)stopCast();if(cloud?.owner===e)cloud=null;});GameEvents.on('run:beforeStart',reset);GameEvents.on('guardian:arena',reset);GameEvents.on('player:hurt',e=>{if(e.hpAfter<=0)reset();});
 return Object.freeze({R,cap,forced,move,tick,sweep,noContact,draw,drawWorld,exposed,reset,current:()=>cast,active:()=>cloud});
})();
