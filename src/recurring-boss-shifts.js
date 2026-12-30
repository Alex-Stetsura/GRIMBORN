/* Three independent one-off turning points for recurring bosses only.
   Everything uses real traversal, ground clearance and finite states. */
const RecurringBossShifts=(()=>{
 const Q=Object.freeze({warn:1.15,travel:2.55,pick:14,reach:23});
 const T=Object.freeze({warn:1.11,lock:.48,range:155,speed:162,recover:1.35});
 const S=Object.freeze({warn:1.15,life:5.5,radius:17,pin:1.4});
 let shift=null;
 const open=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 function kind(e){
  if(!open()||!e||!e.big||e.dead||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss)return null;
  if(map===0&&e.type===5&&e.bossKind==="martyr")return "quiver";
  if(map===1&&e.type===8&&e.bossKind==="mapRecurring")return "troll";
  if(map===3&&e.type===22&&e.bossKind==="mapRecurring")return "snare";
  return null;
 }
 const valid=()=>!!shift&&kind(shift.boss)===shift.kind&&enemies.includes(shift.boss)&&shift.boss.hp/shift.boss.max>=.34;
 const visible=(o,margin)=>Math.abs(o.x-p.x)<W/2-margin&&Math.abs((o.y-p.y)*.72)<H/2-margin;
 const clear=(a,b,r)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 function hazard(e,o){return enemies.some(b=>b!==e&&!b.dead&&b.big&&(b.warn>0||b.specialActive>0)&&(b.specialZones||[]).some(z=>insideBossZone(z,o.x,o.y)));}
 function side(e,ux,uy,d=44){
  for(const sign of [-1,1]){const safe={x:p.x-uy*d*sign,y:p.y+ux*d*sign};if(visible(safe,14)&&clear(p,safe,12)&&!hazard(e,safe))return safe;}
  return null;
 }
 function pointSegment(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,t=d?clamp(((x-a.x)*dx+(y-a.y)*dy)/d,0,1):0;return Math.hypot(x-a.x-dx*t,y-a.y-dy*t);}
 function finish(result){
  if(!shift)return;
  const q=shift,e=q.boss;shift=null;e.recurringShiftState=null;e.attackAnim=0;
  if(!e.dead){e.attack=Math.max(e.attack||0,result==="intercepted"||result==="pinned"?1.5:.85);if(q.kind==="quiver"){e.shootWarn=0;e.shootCD=Math.max(e.shootCD||0,result==="intercepted"?1.6:.85);}}
  GameEvents.emit("boss:shift-end",{boss:e,kind:q.kind,result,hit:!!q.hit,point:q.point});
 }
 function reset(){finish("cancelled");}
 function quiverPlan(e){
  const n=dist(e,p);if(n<68||n>145||!visible(e,30))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n;
  for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
   const at={x:e.x+ux*54-uy*27*sign,y:e.y+uy*54+ux*27*sign};
   if(dist(at,p)<36||dist(at,p)>90||!visible(at,18)||!clear(e,at,24)||!clear(p,at,12)||hazard(e,at)||!pressureAllowed(e,Math.atan2(at.y-e.y,at.x-e.x)))continue;
   return {point:at};
  }
  return null;
 }
 function trollPlan(e){
  const n=dist(e,p);if(n<48||n>112||!visible(e,28))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n;
  const hit=LocationGeometry.firstBlock(map,e.x,e.y,ux*T.range,uy*T.range,24);
  if(!hit||!hit.o.solid||!(["caveWall","stalagmite","crystalClump"].includes(hit.o.kind)))return null;
  const length=hit.t*T.range-.12;
  if(length<n+6||length>145||length<55)return null;
  const point={x:e.x+ux*length,y:e.y+uy*length};
  const safe=side(e,ux,uy,44);
  if(!safe||!visible(point,14)||hazard(e,point)||!pressureAllowed(e,Math.atan2(uy,ux)))return null;
  return {point,origin:{x:e.x,y:e.y},ux,uy,length,safe,wall:hit.o};
 }
 function snarePlan(e){
  const n=dist(e,p);if(n<76||n>140||!visible(e,30))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n;
  for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
   const at={x:e.x+ux*51-uy*34*sign,y:e.y+uy*51+ux*34*sign};
   const safe={x:p.x+uy*46*sign,y:p.y-ux*46*sign};
   if(dist(at,p)<36||!visible(at,18)||!clear(e,at,24)||!clear(p,at,12)||!clear(p,safe,12)||!visible(safe,14)||hazard(e,safe)||hazard(e,at)||!pressureAllowed(e,Math.atan2(at.y-e.y,at.x-e.x)))continue;
   return {point:at,safe};
  }
  return null;
 }
 function begin(e){
  if(RecurringTurnBusy())return;
  const id=kind(e);if(typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.active())return;if(shift||!id||e.recurringShiftUsed||e.phase!==2||e.hp/e.max<.34||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.58)return;
  if(enemies.some(o=>o!==e&&RecurringTurningPoints.hold(o)))return;
  const plan=id==="quiver"?quiverPlan(e):id==="troll"?trollPlan(e):snarePlan(e);if(!plan)return;
  shift={...plan,dropOrigin:{x:e.x,y:e.y},boss:e,kind:id,stage:"warn",left:id==="quiver"?Q.warn:id==="troll"?T.warn:S.warn,previous:{x:p.x,y:p.y}};
  e.recurringShiftUsed=true;e.recurringShiftState="warn";e.specialAngle=Math.atan2(plan.point.y-e.y,plan.point.x-e.x);e.attackAnim=0;
  if(id==="quiver"){e.shootWarn=0;e.shootCD=Math.max(e.shootCD||0,.9);toast("БАГРОВЫЙ СТРЕЛОК · ПЕРЕХВАТИ ЗАПАСНОЙ КОЛЧАН");}
  if(id==="troll")toast("КАМЕННЫЙ ТРОЛЛЬ · ТАРАН ОПОРЫ");
  if(id==="snare")toast("ТРЯСИННЫЙ ЛОВЧИЙ · КАПКАН");
  GameEvents.emit("boss:shift-start",{boss:e,kind:id,...plan});
 }
 function hold(e){return !!shift&&shift.boss===e&&valid()&&shift.stage!=="armed";}
 function updateQuiver(e,dt){
  const q=shift,prev=q.previous,now={x:p.x,y:p.y};q.previous=now;
  if((q.stage!=="warn"||Q.warn-q.left>=.22)&&pointSegment(q.point.x,q.point.y,prev,now)<=Q.pick&&!LocationGeometry.firstBlock(map,prev.x,prev.y,now.x-prev.x,now.y-prev.y,12)){particle(q.point.x,q.point.y,"#d1b58a",8);finish("intercepted");toast("КОЛЧАН СБИТ");return true;}
  q.left-=dt;e.specialAngle=Math.atan2(q.point.y-e.y,q.point.x-e.x);e.shootWarn=0;e.shootCD=Math.max(e.shootCD||0,.9);
  if(q.stage==="warn"){if(q.left<=0){q.stage="travel";q.left=Q.travel;e.recurringShiftState="travel";}return true;}
  const n=dist(e,q.point);
  if(n<=Q.reach+.02){finish("retrieved");return true;}
  if(q.left<=0||!clear(e,q.point,24)){finish("cancelled");return true;}
  const step=Math.min(n-Q.reach,e.speed*dt);e.x+=(q.point.x-e.x)/n*step;e.y+=(q.point.y-e.y)/n*step;return true;
 }
 function updateTroll(e,dt){
  let q=shift;
  if(q.stage==="warn"){
   q.left-=dt;
   if(q.left>T.lock){const plan=trollPlan(e);if(!plan){finish("cancelled");return true;}Object.assign(q,plan);e.specialAngle=Math.atan2(q.uy,q.ux);}
   else if(dist(e,q.origin)>1.5){finish("cancelled");return true;}
   else if(!q.locked){q.locked=true;GameEvents.emit("boss:troll-lock",{boss:e,point:{...q.point},safe:{...q.safe},wall:q.wall});}
   if(q.left<=0){q.stage="charge";q.travel=0;q.hit=false;e.recurringShiftState="charge";}
   return true;
  }
  if(q.stage==="stuck"){q.left-=dt;e.attackAnim=Math.max(.04,q.left);if(q.left<=0)finish("freed");return true;}
  const from={x:e.x,y:e.y},step=Math.min(T.speed*dt,q.length-q.travel),to={x:e.x+q.ux*step,y:e.y+q.uy*step};
  // Ground collision is committed by the original updateEnemies wrapper.
  // Stop immediately if solid cover enters the actual current sweep.
  const block=LocationGeometry.firstBlock(map,from.x,from.y,to.x-from.x,to.y-from.y,24),f=block?.t??1;
  to.x=from.x+(to.x-from.x)*Math.max(0,f-.0001*(block?1:0));to.y=from.y+(to.y-from.y)*Math.max(0,f-.0001*(block?1:0));
  if(!q.hit&&pointSegment(p.x,p.y,from,to)<=26&&!LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,0)){
   q.hit=true;takeDamage(e.guardianProfile.damage,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:from.x,y:from.y,kind:"boss-special",attackTitle:"Рывок к стене",reviewWarned:true,sourceBoss:e});
  }
  if(!shift)return true; // lethal player hit reset the transformation
  e.x=to.x;e.y=to.y;q.travel+=step*f;e.attackAnim=.16;
  if(block||q.travel>=q.length-.02){q.stage="stuck";q.left=T.recover;e.recurringShiftState="stuck";particle(e.x,e.y,"#bcad91",14);GameEvents.emit("boss:troll-stuck",{boss:e,point:{x:e.x,y:e.y},wall:q.wall,hit:q.hit});}
  return true;
 }
 function updateSnare(e,dt){
  const q=shift;
  if(q.stage==="armed")return false;
  q.left-=dt;
  if(q.stage==="snared"){e.attackAnim=Math.max(.04,q.left);if(q.left<=0)finish("pinned");return true;}
  if(q.left<=0){
   if(!clear(e,q.point,24)||dist(p,q.point)<S.radius+12){finish("cancelled");return true;}
   q.stage="armed";q.left=S.life;q.previous={x:p.x,y:p.y};q.bossPrevious={x:e.x,y:e.y};e.recurringShiftState=null;e.attack=.8;
   GameEvents.emit("boss:snare-armed",{boss:e,point:q.point,safe:q.safe});
  }return true;
 }
 function update(e,dt){
  if(!shift||shift.boss!==e)return false;
  if(!valid()||e.frozen>0){finish("cancelled");return false;}
  return shift.kind==="quiver"?updateQuiver(e,dt):shift.kind==="troll"?updateTroll(e,dt):updateSnare(e,dt);
 }
 function sweep(dt){
  if(!shift)return;
  if(!valid()||shift.boss.frozen>0){finish("cancelled");return;}
  if(shift.kind!=="snare"||shift.stage!=="armed")return;
  const q=shift,e=q.boss,now={x:p.x,y:p.y},bossNow={x:e.x,y:e.y};q.left-=dt;
  if(q.left<=0){finish("expired");return;}
  // The actual moving body consumes the spring, not the warned position.
  // A dash can avoid its damage via the native invulnerability rules.
  if(pointSegment(q.point.x,q.point.y,q.previous,now)<=S.radius&&!LocationGeometry.firstBlock(map,q.previous.x,q.previous.y,now.x-q.previous.x,now.y-q.previous.y,12)){
   const hp=p.hp;takeDamage(e.guardianProfile.damage*.65,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:q.point.x,y:q.point.y,kind:"boss-special",attackTitle:"Капкан ловчего",reviewWarned:true,sourceBoss:e});
   if(p.hp<hp)p.nightSlowUntil=Math.max(p.nightSlowUntil||0,time+.9);
   if(shift){shift.hit=p.hp<hp;finish("hero-sprung");}return;
  }
  if(pointSegment(q.point.x,q.point.y,q.bossPrevious,bossNow)<=S.radius&&!LocationGeometry.firstBlock(map,q.bossPrevious.x,q.bossPrevious.y,bossNow.x-q.bossPrevious.x,bossNow.y-q.bossPrevious.y,24)){
   q.stage="snared";q.left=S.pin;e.recurringShiftState="snared";e.warn=0;e.specialActive=0;e.specialZones=[];e.attackAnim=S.pin;e.attack=1.5;
   particle(e.x,e.y,"#bfbc89",12);GameEvents.emit("boss:snare-pinned",{boss:e,point:q.point});toast("ЛОВЧИЙ ПОПАЛ В КАПКАН");return;
  }
  q.previous=now;q.bossPrevious=bossNow;
 }
 function label(x,y,t,col="#eed2a0"){
  const w=Math.min(W-4,Math.max(42,t.length*6+10));x=clamp(x,w/2+2,W-w/2-2);c.fillStyle="#21171a";c.fillRect(x-w/2,y-15,w,12);c.fillStyle=col;c.font="bold 9px monospace";c.textAlign="center";c.fillText(t,x,y-6);
 }
 function quiverArt(x,y){
  c.save();c.translate(x,y);c.rotate(-.25);c.fillStyle="#201714";c.beginPath();c.ellipse(0,6,9,3,0,0,Math.PI*2);c.fill();
  const g=c.createLinearGradient(-7,-6,7,5);g.addColorStop(0,"#c09358");g.addColorStop(.45,"#825130");g.addColorStop(1,"#43281c");c.fillStyle=g;c.strokeStyle="#39251c";c.lineWidth=1;c.beginPath();c.moveTo(-6,-9);c.lineTo(6,-8);c.lineTo(4,5);c.lineTo(-4,7);c.closePath();c.fill();c.stroke();
  c.strokeStyle="#d8c5a5";c.lineWidth=1.4;for(const dx of [-3,0,3]){c.beginPath();c.moveTo(dx,-8);c.lineTo(dx+2,-17);c.stroke();}
  c.fillStyle="#d4ab73";c.fillRect(-6,-7,12,2);c.fillRect(-4,2,8,2);c.restore();
 }
 function lodgedClub(q){
  // Separate original stone club prop physically lies against the actual
  // cave collision plane, not in the boss's hands or an arbitrary circle.
  const pull=clamp((.24-q.left)/.24,0,1),reach=24*(1-pull)+9*pull;
  const x=X(q.point.x+q.ux*reach),y=Y(q.point.y+q.uy*reach)-7-pull*7;
  c.save();c.translate(x,y);c.rotate(Math.atan2(q.uy*.72,q.ux));
  c.strokeStyle="#4a4234";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(-25,0);c.lineTo(-2,0);c.stroke();c.strokeStyle="#8b8065";c.lineWidth=2;c.beginPath();c.moveTo(-24,-1);c.lineTo(-3,-1);c.stroke();
  const stone=c.createLinearGradient(-7,-8,8,7);stone.addColorStop(0,"#c4bea3");stone.addColorStop(.48,"#8a846e");stone.addColorStop(1,"#575348");c.fillStyle=stone;c.strokeStyle="#403e36";c.lineWidth=1.5;
  c.beginPath();c.moveTo(-7,-7);c.lineTo(5,-9);c.lineTo(10,-5);c.lineTo(9,6);c.lineTo(4,9);c.lineTo(-8,7);c.lineTo(-10,1);c.closePath();c.fill();c.stroke();
  c.strokeStyle="#d4cdb0";c.lineWidth=1;c.beginPath();c.moveTo(-7,-7);c.lineTo(5,-6);c.lineTo(8,-3);c.stroke();c.strokeStyle="#625c4b";c.beginPath();c.moveTo(2,-6);c.lineTo(-.5,0);c.lineTo(4,5);c.stroke();c.restore();
 }
 function trapArt(x,y,armed,closed=false){
  c.save();c.translate(x,y);c.fillStyle="#211917";c.beginPath();c.ellipse(0,4,13,6,0,0,Math.PI*2);c.fill();
  c.strokeStyle=armed?"#c7c28c":"#917956";c.lineWidth=3;c.beginPath();c.ellipse(0,0,closed?8:12,closed?4:5,0,0,Math.PI*2);c.stroke();
  c.lineWidth=1;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.fillStyle="#afaa8a";c.beginPath();c.moveTo(Math.cos(a)*12,Math.sin(a)*5);c.lineTo(Math.cos(a+.13)*8,Math.sin(a+.13)*3);c.lineTo(Math.cos(a+.25)*12,Math.sin(a+.25)*5);c.closePath();c.fill();}
  c.strokeStyle="#8b8062";c.beginPath();c.moveTo(-8,0);c.lineTo(8,0);c.stroke();c.restore();
 }
 function draw(e,x,y){
  if(!valid()||e!==shift.boss)return;
  const q=shift,X0=X(q.point.x),Y0=Y(q.point.y);c.save();
  if(q.kind==="quiver"){
   const f=q.stage==="warn"?clamp((Q.warn-q.left)/.22,0,1):1,dr=q.dropOrigin;
   quiverArt(X(dr.x+(q.point.x-dr.x)*f),Y(dr.y+(q.point.y-dr.y)*f)-Math.sin(f*Math.PI)*9);
   label(X0+(q.point.x<p.x?-13:13),Y0+23,"КОЛЧАН");if(q.stage==="warn"){c.strokeStyle="#d9b27b";c.setLineDash([4,4]);c.beginPath();c.moveTo(x,y-4);c.lineTo(X0,Y0);c.stroke();c.setLineDash([]);}}
  else if(q.kind==="troll"){
   if(q.stage==="warn"){c.strokeStyle="#efb274";c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.moveTo(x,y);c.lineTo(X0,Y0);c.stroke();c.setLineDash([]);c.strokeRect(X0-8,Y0-5,16,10);label(X0,Y0-12,"ТАРАН ОПОРЫ");}
   else if(q.stage==="charge"){c.globalAlpha=.5;c.strokeStyle="#efb274";c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(X0,Y0);c.stroke();}
   else if(q.stage==="stuck"){if(typeof RecurringShiftArt!=="undefined"){lodgedClub(q);label(x,y-102,"ДУБИНА ЗАСТРЯЛА");}else label(x,y-102,"ТРОЛЛЬ ОГЛУШЁН");}
  }else if(q.stage==="snared"){trapArt(X0,Y0,true,true);label(x,y-106,"ЛОВЧИЙ ПОЙМАН");}
  else{
   const f=q.stage==="warn"?clamp((S.warn-q.left)/.38,0,1):1,dr=q.dropOrigin;
   trapArt(X(dr.x+(q.point.x-dr.x)*f),Y(dr.y+(q.point.y-dr.y)*f)-Math.sin(f*Math.PI)*10,q.stage==="armed");
   label(X0,Y0-17,q.stage==="armed"?"КАПКАН · ЗАМАНИ":"СТАВИТ КАПКАН","#dfcf99");}
  c.restore();
 }
 GameEvents.on("enemy:death",e=>{if(shift?.boss===e)reset();});
 GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});
 GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 return {Q,T,S,begin,hold,update,sweep,draw,reset,active:()=>!!shift&&valid()};
})();
