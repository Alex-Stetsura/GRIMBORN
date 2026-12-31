// GRIMBORN | One temporary physical choir grille; exact native obstacle.
// No direct damage, no reward, no automatic teleport or spawn barriers over actors.
const ChoirGate=(()=>{
 const R=Object.freeze({type:57,minRange:50,range:145,warning:1.18,life:3.75,travel:.48,unfold:.30,close:.28,cooldown:10.4,width:66,depth:12,lead:44,skipRadius:16});
 const EMPTY=Object.freeze([]);let owner=null,object=null;
 const valid=e=>e&&e.type===57&&!e.dead&&!e.big&&map===5&&!morbiusFight;
 const overlap=(q,x,y,r)=>x>q.x-r&&x<q.x+q.w+r&&y>q.y-r&&y<q.y+q.h+r;
 const rect=(x,y,horizontal)=>({x:x-(horizontal?R.width:R.depth)/2,y:y-(horizontal?R.depth:R.width)/2,w:horizontal?R.width:R.depth,h:horizontal?R.depth:R.width,kind:'choirGrille',map:5,solid:true,choirGate:true,id:'choir-grille',horizontal,cx:x,cy:y});
 const inside=(q,x,y,r)=>overlap(q,x,y,r);
 function rectIntersects(q,x,y,dx,dy,r){
  let a=0,b=1;for(const [v,d,lo,hi] of [[x,dx,q.x-r,q.x+q.w+r],[y,dy,q.y-r,q.y+q.h+r]]){
   if(Math.abs(d)<1e-8){if(v<=lo||v>=hi)return false;continue;}
   const l=(lo-v)/d,h=(hi-v)/d;a=Math.max(a,Math.min(l,h));b=Math.min(b,Math.max(l,h));if(a>=b)return false;
  }return a<1&&b>0;
 }
 function walkClear(q,a,b){return !LocationGeometry.firstBlock(5,a.x,a.y,b.x-a.x,b.y-a.y,12)&&!rectIntersects(q,a.x,a.y,b.x-a.x,b.y-a.y,12);}
 function sideRoute(q,from){
  // Each proposed route must pass around a genuine end of the exact screen-axis rectangle.
  if(inside(q,from.x,from.y,12))return false;
  const horizontal=q.horizontal,sy=horizontal?(from.y<q.cy?-1:1):(from.x<q.cx?-1:1),r=15,along=R.width/2+r,across=R.depth/2+r;
  if(horizontal)return [-1,1].some(k=>{
   const a={x:q.cx+along*k,y:q.cy+across*sy},b={x:q.cx+along*k,y:q.cy-across*sy};return walkClear(q,from,a)&&walkClear(q,a,b);
  });
  return [-1,1].some(k=>{
   const a={x:q.cx+across*sy,y:q.cy+along*k},b={x:q.cx-across*sy,y:q.cy+along*k};return walkClear(q,from,a)&&walkClear(q,a,b);
  });
 }
 function staticClear(q){
  // Conservatively reject any architecture near the panel, including both ends.
  return !LocationGeometry.query(5,q.x-18,q.y-18,q.x+q.w+18,q.y+q.h+18,true).some(o=>!o.choirGate);
 }
 function plan(e){
  if(!OrdinaryAim.reachable(e,p,R.range))return null;
  const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy);if(n<R.minRange)return null;
  const ux=dx/n,uy=dy/n,horizontal=Math.abs(dy)>=Math.abs(dx);
  const x=p.x+(horizontal?0:Math.sign(ux)*R.lead),y=p.y+(horizontal?Math.sign(uy)*R.lead:0),q=rect(x,y,horizontal);
  if(!staticClear(q)||!sideRoute(q,p)||LocationGeometry.firstBlock(5,e.x,e.y,x-e.x,y-e.y,6))return null;
  return {q,ox:e.x,oy:e.y};
 }
 function empty(q){
  if(overlap(q,p.x,p.y,12))return false;
  if(enemies.some(e=>!e.dead&&overlap(q,e.x,e.y,e.big?27:13)))return false;
  return sideRoute(q,p)&&staticClear(q);
 }
 function sweep(){if(owner&&!valid(owner))reset();}
 function reset(){if(owner){owner.choirWarn=0;owner.choirPlan=null;owner.choirHold=0;}owner=null;object=null;}
 function cancel(e){e.choirWarn=0;e.choirPlan=null;e.choirHold=0;e.attackAnim=0;e.choirCD=OrdinaryAim.retry;if(owner===e)reset();}
 function launch(e){const a=e.choirPlan;e.choirWarn=0;e.choirPlan=null;if(!a){cancel(e);return;}object={...a,phase:'travel',at:time,end:time+R.travel,x:e.x,y:e.y};e.choirHold=R.travel+R.unfold+R.life+R.close;e.choirCD=R.cooldown;e.attackAnim=R.travel+R.unfold;e.attackKind='choir-grille-release';GameEvents.emit('enemy:attack',e);}
 function tick(e,dt){
  if(!valid(e)){if(owner===e)reset();return;}
  e.choirCD=Math.max(0,(e.choirCD??(2.4+(e.shootCD||0)))-dt);e.choirHold=Math.max(0,(e.choirHold||0)-dt);
  if(e.frozen>0&&owner===e){cancel(e);return;}if(owner!==e||!object)return;
  const a=object,q=a.q;
  if(a.phase==='travel'){
   const f=clamp((time-a.at)/R.travel,0,1),x=a.ox+(q.cx-a.ox)*f,y=a.oy+(q.cy-a.oy)*f;
   if(LocationGeometry.firstBlock(5,a.x,a.y,x-a.x,y-a.y,6)){cancel(e);return;}
   a.x=x;a.y=y;if(time>=a.end){a.phase='unfold';a.at=time;a.end=time+R.unfold;}
  }else if(a.phase==='unfold'&&time>=a.end){
   // Opened visual only becomes solid if no living actor overlaps and a real escape still exists.
   if(!empty(q)){a.phase='close';a.at=time;a.end=time+R.close;e.choirHold=R.close;return;}
   a.phase='live';a.at=time;a.end=time+R.life;a.blockers=Object.freeze([q]);GameEvents.emit('enemy:release-sound',e);
  }else if(a.phase==='live'&&time>=a.end){a.phase='close';a.at=time;a.end=time+R.close;e.choirHold=R.close;}
  else if(a.phase==='close'&&time>=a.end)reset();
 }
 function move(e,dt,n,vx,vy){
  if(!valid(e)){localMove(e,dt,n,vx,vy);return;}
  if(owner&&!valid(owner))reset();
  if(e.choirWarn>0){
   if(OrdinaryAim.tracking(e.choirWarn)){const q=plan(e);if(!q){cancel(e);return;}e.choirPlan=q;e.attackTX=q.q.cx;e.attackTY=q.q.cy;}
   e.choirWarn=Math.max(0,e.choirWarn-dt);if(!e.choirWarn)launch(e);return;
  }
  if(e.choirHold>0||owner===e)return;
  if(!owner&&e.choirCD<=0&&n>=R.minRange&&n<=R.range){const a=plan(e);if(a){owner=e;e.choirPlan=a;e.choirWarn=R.warning;e.attackAnim=R.warning;e.attackKind='choir-grille-warn';e.attackTX=a.q.cx;e.attackTY=a.q.cy;GameEvents.emit('enemy:telegraph',e);return;}}
  localMove(e,dt,n,vx,vy);
 }
 function obstacles(){return object?.phase==='live'&&time<object.end&&valid(owner)&&!(owner.frozen>0)?object.blockers:EMPTY;}
 function holding(e){return owner===e&&!!object;}
 function warning(e){
  if(owner!==e||e.choirWarn<=0||!e.choirPlan)return;const q=e.choirPlan.q;
  c.save();c.lineWidth=1.5;c.globalAlpha=OrdinaryAim.tracking(e.choirWarn)?.62:.90;c.strokeStyle='#c9b9a2';c.fillStyle='#594d68';c.setLineDash(OrdinaryAim.tracking(e.choirWarn)?[5,4]:[]);
  c.strokeRect(X(q.x),Y(q.y),q.w,q.h*.72);c.globalAlpha=.16;c.fillRect(X(q.x),Y(q.y),q.w,q.h*.72);c.restore();
 }
 function render(){
  const a=object;if(!a||!valid(owner)||owner.frozen>0||typeof ChoirGateArt==='undefined')return;const q=a.q;
  const f=clamp((time-a.at)/(a.end-a.at),0,1),slot=a.phase==='travel'?0:a.phase==='unfold'?Math.min(2,Math.floor(f*3)):a.phase==='close'?Math.max(0,2-Math.floor(f*3)):2;
  const tile=ChoirGateArt.gate(q.horizontal,slot);if(!tile)return;
  // Native horizontal and true perpendicular sprites, with exact ground anchors.
  const scale=q.horizontal?.39:.44,cx=a.phase==='travel'?X(a.x):X(q.cx),ground=a.phase==='travel'?Y(a.y):Y(q.y+q.h)+1,z=192*scale;
  if(cx<-z||cx>W+z||ground<-z||ground>H+z)return;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(a.phase!=='travel'){c.globalAlpha=.22;c.fillStyle='#24202b';c.fillRect(X(q.x),Y(q.y),q.w,q.h*.72);c.globalAlpha=1;}
  c.drawImage(tile,cx-z/2,ground-183*scale,z,z);c.restore();
 }
 // Actual art is drawn once with other world props, even if caster offscreen.
 GameEvents.on('enemy:death',e=>{if(owner===e)reset();});GameEvents.on('run:beforeStart',reset);GameEvents.on('guardian:arena',reset);
 return Object.freeze({R,plan,tick,move,obstacles,holding,warning,render,reset,sweep});
})();
