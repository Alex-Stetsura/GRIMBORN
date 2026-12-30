/* GRIMBORN | Long retreat counterplay for the late recurring bosses.
   No speed/stat/HP inflation. The chariot and knight physically traverse the
   exact committed path. The eye projects a real cover-clipped beam. */
const LateRecurringPursuit=(()=>{
 const R=Object.freeze({sample:.58,lock:.46,min:145,max:380,chargeSpeed:220,stepSpeed:205,chargeMax:430,stepMax:390,beamMax:420,chargeWidth:20,stepWidth:18,beamWidth:11,beamLife:.30,warn:1.22});
 let owner=null;
 const config={34:{kind:"cryptChariotIntercept",name:"КОЛЕСНИЦА · ПЕРЕХВАТ",max:R.chargeMax,speed:R.chargeSpeed,width:R.chargeWidth},37:{kind:"abyssKnightIntercept",name:"РЫЦАРЬ · ТЕНЕВОЙ ШАГ",max:R.stepMax,speed:R.stepSpeed,width:R.stepWidth},38:{kind:"abyssEyeIntercept",name:"ОКО · ПЕРЕХВАТ ЛУЧОМ",max:R.beamMax,speed:0,width:R.beamWidth}};
 const open=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const eligible=e=>!!(open()&&e?.big&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!e.morbiusBoss&&e.bossKind==="mapRecurring"&&(map===6&&e.type===34||map===7&&(e.type===37||e.type===38)));
 const pt=(x,y)=>({x,y}),lerp=(a,b,t)=>pt(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t),clear=(a,b,r=24)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const near=(q,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,t=d?clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/d,0,1):0;return Math.hypot(q.x-a.x-t*dx,q.y-a.y-t*dy);};
 const visible=(q,m=14)=>Math.abs(q.x-p.x)<W/2-m&&Math.abs((q.y-p.y)*.72)<H/2-m;
 const hazard=(e,q)=>enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,q.x,q.y)));
 const active=()=>!!(owner&&!owner.dead&&owner.latePursuit&&(owner.warn>0||owner.specialActive>0)&&open());
 function sample(e,dt){if(!config[e?.type]||e.bossKind!=="mapRecurring")return;if(!eligible(e)){e.lateRetreat=0;return;}e.lateRetreat=recurringRetreat(e)?Math.min(R.sample,(e.lateRetreat||0)+dt):0;}
 // The old first-phase geometry has a finite reach. Don't burn a cooldown
 // on a cast whose entire path ends well short of the stationary target.
 function canNative(e,n){if(!eligible(e)||e.phase!==1)return true;return n<=({34:165,37:144,38:205})[e.type];}
 function segments(points,speed,width){let t=0;return points.slice(1).map((b,i)=>{const a=points[i],len=dist(a,b),d=speed?len/speed:R.beamLife,q={shape:"strip",x:a.x,y:a.y,a:Math.atan2(b.y-a.y,b.x-a.x),len,w:width,t,d};t+=d;return q;});}
 function safe(e,points,angle,remaining,cfg){
  const available=p.speed*nightSlowFactor()*CursedVows.movement()*(remaining+(cfg.speed?Math.max(.55,dist(e,p)/cfg.speed):0))*.86;
  const d=Math.min(68,available);if(d<cfg.width+13)return null;
  for(const s of [-1,1]){const q=pt(p.x-Math.sin(angle)*d*s,p.y+Math.cos(angle)*d*s);if(!visible(q)||!clear(p,q,12)||hazard(e,q)||points.slice(1).some((b,i)=>near(q,points[i],b)<=cfg.width+9))continue;return q;}return null;
 }
 function plan(e,retreat,remaining){
  if(!eligible(e))return null;const cfg=config[e.type],origin=pt(e.x,e.y),n=dist(e,p);if(n<95||n>R.max+30)return null;
  const leadTime=Math.max(0,remaining)+(cfg.speed?Math.min(1.45,n/cfg.speed):0),rv=retreat?Math.hypot(retreat.x,retreat.y):0,lead=rv?Math.min(165,rv*leadTime)/rv:0;
  const ahead=retreat?pt(p.x+retreat.x*lead,p.y+retreat.y*lead):pt(p.x,p.y),dx=ahead.x-origin.x,dy=ahead.y-origin.y,len=Math.hypot(dx,dy),ux=dx/(len||1),uy=dy/(len||1),angle=Math.atan2(uy,ux);
  if(len<70||!pressureAllowed(e,angle))return null;
  const max=Math.min(cfg.max,len+(cfg.speed?12:18)),goal=pt(origin.x+ux*max,origin.y+uy*max);if(dist(origin,goal)<n-28)return null;
  if(e.type===38){
   const wall=LocationGeometry.projectileBlock(map,origin.x,origin.y,goal.x-origin.x,goal.y-origin.y,cfg.width),t=wall?Math.max(0,wall.t-.002):1,end=lerp(origin,goal,t);if(dist(origin,end)<n-15||near(p,origin,end)>cfg.width+30)return null;
   const points=[origin,end],exit=safe(e,points,angle,remaining,cfg);return exit?{points,zones:segments(points,0,cfg.width),safe:exit,angle,duration:R.beamLife,locked:false}:null;
  }
  const signs=e.type===37?[-1,1]:[0];for(const s of signs){
   const mid=pt(origin.x+(goal.x-origin.x)*.50-uy*36*s,origin.y+(goal.y-origin.y)*.50+ux*36*s),points=e.type===34?[origin,goal]:[origin,mid,goal];
   if(points.slice(1).some((b,i)=>!clear(points[i],b)))continue;
   const exit=safe(e,points,angle,remaining,cfg);if(!exit)continue;
   const zones=segments(points,cfg.speed,cfg.width),duration=zones.reduce((sum,z)=>sum+z.d,0);if(duration<=0||duration>2.65)continue;
   return {points,zones,safe:exit,angle,duration,locked:false};
  }return null;
 }
 function commit(e,q){e.latePursuit=q;e.specialOX=q.points[0].x;e.specialOY=q.points[0].y;e.tx=q.points.at(-1).x;e.ty=q.points.at(-1).y;e.specialAngle=q.angle;e.specialZones=q.zones;e.specialDuration=q.duration;}
 function begin(e){
  if(!eligible(e)||e.lateRetreat<R.sample||RecurringTurnBusy()||active())return false;
  const v=recurringRetreat(e);if(!v||v.n<R.min||v.n>R.max)return false;
  const q=plan(e,v,R.warn);if(!q)return false;const cfg=config[e.type];owner=e;commit(e,q);e.specialKind=cfg.kind;e.specialName=cfg.name;e.specialType=e.phase;e.specialDamage=e.guardianProfile.damage*(1+(e.phase-1)*.12);e.specialColor=e.guardianProfile.color;e.specialElapsed=0;e.specialActive=0;e.specialHit=false;e.warnMax=e.warn=R.warn;e.attackAnim=0;e.lateRetreat=0;e.guardianAttackSerial++;GameEvents.emit("boss:warn",e);return true;
 }
 function cancel(e){if(owner===e)owner=null;e.latePursuit=null;e.warn=e.specialActive=e.attackAnim=0;e.specialZones=[];e.lateRetreat=0;e.attack=Math.max(.85,e.attack||0);}
 function aim(e,remaining){
  if(!eligible(e)){cancel(e);return false;}if(e.latePursuit.locked)return true;
  const old=e.latePursuit,q=plan(e,recurringRetreat(e),Math.max(R.lock,remaining));if(!q){cancel(e);return false;}
  // Origin cannot drift during the visible committed warning.
  if(dist(e,old.points[0])>1.5){cancel(e);return false;}commit(e,q);if(remaining<=R.lock){e.latePursuit.locked=true;GameEvents.emit("boss:late-pursuit-lock",{boss:e,kind:e.specialKind,points:q.points,safe:q.safe});}return true;
 }
 function hurt(e,from){if(e.specialHit)return;e.specialHit=true;takeDamage(e.specialDamage,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:from.x,y:from.y,kind:"boss-special",sourceBoss:e,reviewWarned:true,attackTitle:e.specialName});}
 function advance(e,dt){
  const q=e.latePursuit;if(!eligible(e)||!q||!q.locked){cancel(e);return;}
  const from=e.specialElapsed,to=Math.min(q.duration,from+dt),cfg=config[e.type];
  if(e.type===38){const a=q.points[0],b=q.points[1],wall=LocationGeometry.projectileBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,1),end=lerp(a,b,wall?Math.max(0,wall.t-.002):1);if(near(p,a,end)<=cfg.width&&!LocationGeometry.firstBlock(map,a.x,a.y,p.x-a.x,p.y-a.y,0))hurt(e,a);q.zones[0].fired=true;}
  else {q.lastSegments=[];for(let i=0;i<q.zones.length;i++){const z=q.zones[i];if(from>z.t+z.d||to<z.t)continue;const a=lerp(q.points[i],q.points[i+1],clamp((from-z.t)/z.d,0,1)),b=lerp(q.points[i],q.points[i+1],clamp((to-z.t)/z.d,0,1));if(!clear(a,b,24)){cancel(e);return;}q.lastSegments.push({a,b});if(near(p,a,b)<=cfg.width&&!LocationGeometry.firstBlock(map,a.x,a.y,p.x-a.x,p.y-a.y,0))hurt(e,a);e.x=b.x;e.y=b.y;z.fired=true;}}
  e.specialElapsed=to;e.specialActive=Math.max(0,q.duration-to);e.attackAnim=e.specialActive;if(e.specialActive<=0){e.latePursuit=null;if(owner===e)owner=null;}
 }
 function sweep(){if(owner&&!owner.latePursuit){owner=null;return;}if(owner&&(!eligible(owner)||owner.frozen>0||!enemies.includes(owner)))cancel(owner);}
 GameEvents.on("run:beforeStart",()=>{if(owner)cancel(owner);});GameEvents.on("guardian:arena",()=>{if(owner)cancel(owner);});GameEvents.on("enemy:death",e=>{if(e===owner)cancel(e);});GameEvents.on("player:hurt",ev=>{if(owner&&ev.hpAfter<=0)cancel(owner);});
 return Object.freeze({R,eligible,active,sample,canNative,begin,aim,advance,sweep,cancel,plan});
})();
