// Final Swamp Guardian only. A committed, targetable submerged approach to a
// dry landing, across bog water but never solid scenery or the arena boundary.
const SwampPatriarch=(()=>{
 const BODY=24,MAX_TRAVEL=166,TRAVEL=.72,DURATION=1.02;
 const is=e=>!!(e?.finalGuardian&&e.guardianId==="swamp"&&e.guardianMap===3);
 const active=e=>is(e)&&e.specialKind==="guardianSwampDive"&&e.specialActive>0&&!!e.swampDive;
 const locked=e=>active(e); // no ordinary chase/impact while wind-up or recovery
 const submerged=e=>active(e)&&e.specialElapsed<TRAVEL;
 function plan(e,target,arena=GuardianArena.snapshot()){
  if(!is(e)||!arena.active||arena.map!==3||LocationGeometry.blocked(3,e.x,e.y,BODY))return null;
  const angle=Math.atan2(target.y-e.y,target.x-e.x),desired=clamp(dist(e,target),74,MAX_TRAVEL);
  const lengths=[desired,MAX_TRAVEL,145,124,104,84,64,46],angles=[0,.18,-.18,.36,-.36,.62,-.62,.92,-.92,1.3,-1.3,1.7,-1.7,Math.PI];
  let best=null,score=Infinity;
  for(const len of lengths)for(const off of angles){
   const a=angle+off,dx=Math.cos(a)*len,dy=Math.sin(a)*len,x=e.x+dx,y=e.y+dy;
   if(Math.hypot(x-arena.x,y-arena.y)>arena.radius-BODY-1||LocationGeometry.blocked(3,x,y,BODY)||
    LocationGeometry.firstBlock(3,e.x,e.y,dx,dy,BODY,o=>o.kind!=="bogPool"))continue;
   const wet=!!LocationGeometry.firstBlock(3,e.x,e.y,dx,dy,BODY,o=>o.kind==="bogPool");
   // Prefer an actual crossing only if it remains a credible approach.
   // Native dry arenas still support a mud dive, no artificial pool/teleport.
   const remaining=Math.hypot(x-target.x,y-target.y),value=remaining+Math.abs(off)*8+(wet&&remaining<170?-24:0);
   if(value<score){score=value;best={ox:e.x,oy:e.y,x,y,dx,dy,wet,len};}
  }
  return best;
 }
 function begin(e,target){
  const dive=plan(e,target);if(!dive)return false;
  e.swampDive=dive;e.specialKind="guardianSwampDive";e.specialName="ПОГРУЖЕНИЕ · ВСПЛЫТИЕ";
  e.specialAngle=Math.atan2(dive.dy,dive.dx);e.specialZones=[{shape:"disc",x:dive.x,y:dive.y,r:27+e.phase*2,t:TRAVEL,d:DURATION-TRAVEL}];
  return true;
 }
 // One optional earned ferryman-chain lure. Revalidate the actual plan
 // while the existing warning is live; do not extend its clock or damage.
 function redirect(e,target,player){
  if(!is(e)||e.dead||!(e.warn>0)||e.specialActive>0||e.specialKind!=="guardianSwampDive"||!e.swampDive)return false;
  const next=plan(e,target),old=e.swampDive;if(!next||dist(next,old)<45||dist(next,player)<Math.max(55,dist(old,player)+35))return false;
  e.swampDive=next;e.specialAngle=Math.atan2(next.dy,next.dx);
  e.specialZones=[{shape:"disc",x:next.x,y:next.y,r:27+e.phase*2,t:TRAVEL,d:DURATION-TRAVEL}];
  return true;
 }
 function step(e,elapsed){
  if(!is(e)||e.specialKind!=="guardianSwampDive"||!e.swampDive)return;
  const d=e.swampDive,f=clamp(elapsed/TRAVEL,0,1);
  e.x=d.ox+d.dx*f;e.y=d.oy+d.dy*f;
 }
 // Called only for a step produced above. Plan and each segment have the same
 // bog-only filter, and both endpoints stay inside the convex arena disk.
 function commit(e,ox,oy,dx,dy){
  if(!is(e)||e.specialKind!=="guardianSwampDive"||!e.swampDive)return false;
  const d=e.swampDive,f=clamp(e.specialElapsed/TRAVEL,0,1),x=d.ox+d.dx*f,y=d.oy+d.dy*f;
  if(Math.abs(x-(ox+dx))>1e-5||Math.abs(y-(oy+dy))>1e-5)return false;
  if(LocationGeometry.firstBlock(3,ox,oy,dx,dy,BODY,o=>o.kind!=="bogPool"))return false;
  e.x=x;e.y=y;return true;
 }
 function warning(e){
  if(!is(e)||e.specialKind!=="guardianSwampDive"||!e.swampDive||!(e.warn>0||active(e)))return;
  const d=e.swampDive,x=X(d.ox),y=Y(d.oy),tx=X(d.x),ty=Y(d.y);
  c.save();
  if(e.warn>0){ // a muted dashed *route*, not a harmful damage strip
   c.strokeStyle="#b6d6bf";c.lineWidth=1.5;c.globalAlpha=.74;c.setLineDash([5,6]);
   c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();c.setLineDash([]);
   c.fillStyle="#d2dfc2";c.font="bold 9px sans-serif";c.textAlign="center";c.fillText("ВСПЛЫТИЕ",tx,ty-25);
  }
  const px=X(e.x),py=Y(e.y);c.strokeStyle="#91c5a5";c.lineWidth=1.6;
  for(let i=0;i<3;i++){const f=(anim*.8+i/3)%1,r=17+f*22;c.globalAlpha=.72*(1-f);c.beginPath();c.ellipse(px,py,r,r*.62,0,0,Math.PI*2);c.stroke();}
  c.restore();
 }
 function drawBody(e,x,y){
  if(!submerged(e)||typeof BossArtV2==="undefined")return false;
  // The head and shoulders remain visible and targetable at the true
  // position. The body does not vanish or acquire immunity.
  c.save();c.beginPath();c.rect(x-74,y-57,148,59);c.clip();const drew=BossArtV2.draw(e,x,y+57);c.restore();
  return drew;
 }
 return Object.freeze({is,plan,begin,redirect,step,commit,active,locked,submerged,warning,drawBody,TRAVEL,DURATION,MAX_TRAVEL});
})();
