/* One-off recurring phase turns: the siege marksman's linked weights and
   the choir gargoyle's discarded stone shell. A committed moving object,
   not a delayed hit at the player's former position. */
const RecurringSiegeShell=(()=>{
 const R=Object.freeze({warn:1.55,flight:.8,tension:.6,reel:1.05,recover:.9,side:64,boltRadius:8,shellRadius:19,shellFlight:.7,shellRoll:1.15});
 let turn=null;
 const kind=e=>!e||e.dead||!e.big||e.bossKind!=="mapRecurring"||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss?null:map===4&&e.type===26?"chain":map===5&&e.type===30?"shell":null;
 const open=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const hpPhase=e=>e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
 const valid=()=>!!turn&&open()&&kind(turn.boss)===turn.kind&&enemies.includes(turn.boss)&&hpPhase(turn.boss)===turn.phase;
 const point=(x,y)=>({x,y}),lerp=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t),visible=(a,m=20)=>Math.abs(a.x-p.x)<W/2-m&&Math.abs((a.y-p.y)*.72)<H/2-m;
 const clear=(a,b,r=12)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const near=(q,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,t=d?clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/d,0,1):0;return Math.hypot(q.x-a.x-t*dx,q.y-a.y-t*dy);};
 const hazard=(e,q)=>enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,q.x,q.y)));
 function safe(e,ux,uy,avoid){
  if(p.speed*nightSlowFactor()*CursedVows.movement()*R.warn*.88<R.side)return null;
  for(const s of [-1,1]){const q=point(p.x-uy*R.side*s,p.y+ux*R.side*s);if(visible(q,14)&&clear(p,q)&&!hazard(e,q)&&!avoid(q))return q;}return null;
 }
 function plan(e,id){
  const n=dist(e,p);if(n<70||n>145||!visible(e,30))return null;
  const origin=point(e.x,e.y),ux=(p.x-e.x)/n,uy=(p.y-e.y)/n,angle=Math.atan2(uy,ux);
  if(!pressureAllowed(e,angle))return null;
  if(id==="chain"){
   const a=point(p.x+ux*48-uy*34,p.y+uy*48+ux*34),b=point(p.x+ux*48+uy*34,p.y+uy*48-ux*34);
   if(!visible(a,16)||!visible(b,16)||!clear(origin,a,8)||!clear(origin,b,8)||!clear(a,b,0)||hazard(e,a)||hazard(e,b))return null;
   const side=safe(e,ux,uy,q=>near(q,origin,a)<25||near(q,origin,b)<25||near(q,a,b)<18);
   return side?{origin,a,b,safe:side,angle}:null;
  }
  const target=point(p.x+ux*52,p.y+uy*52);
  if(!visible(target,24)||!clear(origin,target,19)||hazard(e,target))return null;
  for(const s of [-1,1]){
   const landing=point(e.x+ux*38-uy*62*s,e.y+uy*38+ux*62*s);
   if(!visible(landing,35)||!clear(origin,landing,24)||hazard(e,landing))continue;
   const side=safe(e,ux,uy,q=>near(q,origin,target)<R.shellRadius+15||dist(q,landing)<40);
   if(side)return {origin,target,landing,safe:side,angle};
  }
  return null;
 }
 const hold=e=>valid()&&turn.boss===e;
 const active=()=>valid();
 function otherBusy(e){return enemies.some(o=>o!==e&&!o.dead&&o.big&&(RecurringTurningPoints.hold(o)||RecurringBossShifts.hold(o)||RecurringBossPressures.hold(o)||RecurringLateTurns.hold(o)));}
 function begin(e){
  const id=kind(e);if(turn||!id||!open()||e.siegeShellUsed||e.phase<2||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.58||otherBusy(e)||typeof RecurringTurnBusy==="function"&&RecurringTurnBusy(e))return;
  const q=plan(e,id);if(!q)return;
  turn={...q,boss:e,kind:id,phase:e.phase,stage:"warn",elapsed:0,hit:false,prev:point(p.x,p.y)};e.siegeShellUsed=true;e.siegeShellState="warn";e.specialAngle=q.angle;
  toast(id==="chain"?"АРБАЛЕТЧИК · НЕ ПОПАДИ В ТРОС":"ГОРГУЛЬЯ · КАМЕННАЯ ОБОЛОЧКА");GameEvents.emit("boss:siege-shell-start",{boss:e,kind:id,...q});
 }
 function finish(result){
  if(!turn)return;const q=turn,e=q.boss;turn=null;e.siegeShellState=null;e.attackAnim=0;e.gargoyleLift=0;if(!e.dead)e.attack=Math.max(e.attack||0,result==="completed"?1.2:.85);
  GameEvents.emit("boss:siege-shell-end",{boss:e,kind:q.kind,result,hit:q.hit});
 }
 function reset(){finish("cancelled");}
 function sweep(){if(turn&&(!valid()||turn.boss.frozen>0))reset();}
 function stage(q,s){q.stage=s;q.elapsed=0;q.boss.siegeShellState=s;GameEvents.emit("boss:siege-shell-stage",{boss:q.boss,kind:q.kind,stage:s});}
 function hurt(q,a,title){if(q.hit)return;q.hit=true;takeDamage(q.boss.guardianProfile.damage,{sourceType:q.boss.type,sourceTitle:q.boss.bossTitle,sourceBig:true,x:a.x,y:a.y,kind:"boss-special",reviewWarned:true,attackTitle:title,sourceBoss:q.boss});}
 function bolt(q,a,b){if(near(p,a,b)<=R.boltRadius&&clear(a,p,0))hurt(q,a,"Тяжёлый осадный болт");}
 function cable(q,t){return [lerp(q.a,q.origin,t),lerp(q.b,q.origin,t)];}
 function update(e,dt){
  if(!turn||turn.boss!==e)return false;if(!valid()||e.frozen>0){reset();return false;}
  const q=turn,old=q.elapsed;q.elapsed+=dt;e.attackAnim=q.stage==="warn"?0:.18;
  if(q.stage==="warn"){
   if(dist(e,q.origin)>3){reset();return false;}
   if(q.elapsed>=R.warn)stage(q,q.kind==="chain"?"flight":"shed");return true;
  }
  if(q.stage==="recover"){if(q.elapsed>=R.recover)finish("completed");return true;}
  if(q.kind==="chain"){
   if(q.stage==="flight"){
    const t0=clamp(old/R.flight,0,1),t1=clamp(q.elapsed/R.flight,0,1);for(const end of [q.a,q.b]){const a=lerp(q.origin,end,t0),b=lerp(q.origin,end,t1);if(!clear(a,b,R.boltRadius)){reset();return true;}bolt(q,a,b);if(!turn)return true;}
    if(q.elapsed>=R.flight)stage(q,"tension");return true;
   }
   if(q.stage==="tension"){if(q.elapsed>=R.tension)stage(q,"reel");return true;}
   const t0=clamp(old/R.reel,0,1),t1=clamp(q.elapsed/R.reel,0,1),[a0,b0]=cable(q,t0),[a1,b1]=cable(q,t1);
   if(!clear(a1,b1,0)||!clear(a0,a1,0)||!clear(b0,b1,0)){reset();return true;}
   // Swept adjacent cross-sections prevent tunnelling at 22 Hz; damage
   // exists only during the visibly taut return, not the arming stage.
   for(let i=0;i<=4;i++){const [a,b]=cable(q,t0+(t1-t0)*i/4);const dx=b.x-a.x,dy=b.y-a.y,n=dx*dx+dy*dy,t=n?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/n,0,1):0,at=lerp(a,b,t);if(dist(p,at)<=10&&clear(at,p,0)){hurt(q,at,"Возврат осадного троса");break;}}
   if(!turn)return true;if(q.elapsed>=R.reel)stage(q,"recover");return true;
  }
  if(q.stage==="shed"){
   const t=clamp(q.elapsed/R.shellFlight,0,1),at=lerp(q.origin,q.landing,t);if(!clear(e,at,24)){reset();return true;}e.x=at.x;e.y=at.y;e.gargoyleLift=32*Math.sin(Math.PI*t);
   if(t>=1){e.gargoyleLift=0;stage(q,"roll");}return true;
  }
  const a=lerp(q.origin,q.target,clamp(old/R.shellRoll,0,1)),b=lerp(q.origin,q.target,clamp(q.elapsed/R.shellRoll,0,1));
  if(!clear(a,b,R.shellRadius)){reset();return true;}
  if(near(p,a,b)<=R.shellRadius&&clear(a,p,0))hurt(q,a,"Падающая каменная оболочка");
  if(!turn)return true;if(q.elapsed>=R.shellRoll){particle(q.target.x,q.target.y,"#a8b6bd",9);stage(q,"recover");}return true;
 }
 function line(a,b,col,width,dashed=false){c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dashed?[5,4]:[]);c.beginPath();c.moveTo(X(a.x),Y(a.y));c.lineTo(X(b.x),Y(b.y));c.stroke();c.setLineDash([]);}
 function label(x,y,t,col){const w=Math.min(W-4,t.length*6+10);x=clamp(x,w/2+2,W-w/2-2);c.fillStyle="#211b21";c.fillRect(x-w/2,y-14,w,12);c.font="bold 9px monospace";c.textAlign="center";c.fillStyle=col;c.fillText(t,x,y-5);}
 function weight(at,angle){const x=X(at.x),y=Y(at.y);c.save();c.translate(x,y);c.rotate(Math.atan2(Math.sin(angle)*.72,Math.cos(angle)));
  c.fillStyle="#292329";c.beginPath();c.ellipse(0,3,11,3,0,0,Math.PI*2);c.fill();
  const g=c.createLinearGradient(0,-6,0,5);g.addColorStop(0,"#a7987f");g.addColorStop(.28,"#5d5548");g.addColorStop(.65,"#86735a");g.addColorStop(1,"#302b29");
  c.strokeStyle="#241f20";c.lineWidth=1.2;c.fillStyle="#544237";c.fillRect(-13,-1.7,18,3.4);c.strokeRect(-13,-1.7,18,3.4);
  c.fillStyle=g;c.beginPath();c.moveTo(0,-3);c.lineTo(5,-6);c.lineTo(13,-1);c.lineTo(12,2);c.lineTo(5,6);c.lineTo(0,3);c.closePath();c.fill();c.stroke();
  c.strokeStyle="#cab68a";c.lineWidth=.9;c.beginPath();c.moveTo(5,-4);c.lineTo(11,-1);c.lineTo(5,1);c.stroke();c.fillStyle="#c5a06c";c.fillRect(-7,-3.3,1.8,6.6);c.fillRect(-4,-2.7,1.3,5.4);c.fillStyle="#302423";c.fillRect(3,-.6,4,1.2);c.restore();
 }
 function chainLinks(a,b,live){const ax=X(a.x),ay=Y(a.y),bx=X(b.x),by=Y(b.y),dx=bx-ax,dy=by-ay,n=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),count=Math.min(48,Math.ceil(n/5));
  c.save();c.strokeStyle="#332923";c.lineWidth=3.5;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
  for(let i=0;i<count;i++){const t=(i+.5)/count;c.strokeStyle=live?"#d6a86d":"#8b765d";c.lineWidth=1.1;c.beginPath();c.ellipse(ax+dx*t,ay+dy*t,3.1,i%2?1.1:1.75,angle,0,Math.PI*2);c.stroke();}c.restore();
 }
 function stone(q,at,roll){const x=X(at.x),y=Y(at.y),sprite=BossArtV2.sprite("30",q.phase,0,0,0);c.save();c.translate(x,y);c.fillStyle="#25242b";c.beginPath();c.ellipse(0,2,20,7,0,0,Math.PI*2);c.fill();if(sprite){c.save();c.translate(0,-18);c.rotate(roll*Math.PI*.85);c.filter="grayscale(1) brightness(.78)";c.drawImage(sprite,-29,-29,58,58);c.restore();}c.strokeStyle="#acb6bd";c.lineWidth=1.5;c.beginPath();c.moveTo(-9,-25);c.lineTo(-4,-18);c.lineTo(-8,-11);c.lineTo(4,-4);c.stroke();c.restore();}
 function draw(e,x,y){if(!hold(e))return;const q=turn;c.save();const warn=q.stage==="warn";
  if(q.kind==="chain"){
   if(warn||q.stage==="tension"){c.save();c.globalAlpha=.16;line(q.origin,q.a,"#caa775",16);line(q.origin,q.b,"#caa775",16);c.restore();line(q.a,q.b,"#e9bd7a",2,true);}
   if(q.stage==="flight")for(const end of [q.a,q.b])weight(lerp(q.origin,end,clamp(q.elapsed/R.flight,0,1)),Math.atan2(end.y-q.origin.y,end.x-q.origin.x));
   if(q.stage==="tension"||q.stage==="reel"){const [a,b]=cable(q,q.stage==="reel"?clamp(q.elapsed/R.reel,0,1):0);chainLinks(a,b,q.stage==="reel");for(const at of [a,b])weight(at,q.angle);}
   label(x,y+24,q.stage==="recover"?"ТРОС ВЕРНУЛСЯ":q.stage==="reel"?"НАТЯЖЕНИЕ":"ОСАДНЫЙ ТРОС","#eacda0");
  }else{
   if(warn||q.stage==="shed"){c.save();c.globalAlpha=.16;line(q.origin,q.target,"#b7d5df",38);c.restore();line(q.origin,q.target,"#c8d6dd",2,true);line(q.origin,q.landing,"#96aeb8",1,true);}
   if(q.stage==="shed")stone(q,q.origin,0);if(q.stage==="roll"){const t=clamp(q.elapsed/R.shellRoll,0,1);stone(q,lerp(q.origin,q.target,t),t);}
   label(x,y+24,q.stage==="recover"?"ОБОЛОЧКА РАСКОЛОЛАСЬ":q.stage==="roll"?"ОБОЛОЧКА":"КАМЕННАЯ ОБОЛОЧКА","#c0d8e2");
  }c.restore();
 }
 GameEvents.on("enemy:death",e=>{if(turn?.boss===e)reset();});GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 return Object.freeze({R,begin,hold,active,update,sweep,draw,reset});
})();
