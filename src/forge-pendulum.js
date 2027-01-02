// GRIMBORN | Cast-iron Brazier. An ordinary Fortress body swings one actual
// articulated chain weight through a committed, terrain-valid arc. The warning
// never harms by itself; only the moving weight's swept contact can hurt.
const ForgePendulum=(()=>{
 const R=Object.freeze({type:56,range:126,minRange:48,warning:1.13,cooldown:7.8,halfArc:1.20,swingTime:1.04,minRadius:56,maxRadius:113,hitRadius:14,drawSize:25,recover:.32});
 const valid=e=>e&&e.type===R.type&&!e.dead&&!e.big&&map===4&&!morbiusFight;
 const active=e=>e.forgeWarn>0||!!e.forgeSwing;
 const at=(e,a,r)=>({x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r});
 const clear=(e,q)=>!LocationGeometry.firstBlock(map,e.x,e.y,q.x-e.x,q.y-e.y,6)&&!LocationGeometry.blocked(map,q.x,q.y,6);
 function cancel(e){e.forgeWarn=0;e.forgePlan=null;e.forgeSwing=null;e.forgeRecover=0;e.forgeCD=OrdinaryAim.retry;e.attackAnim=0;}
 function plan(e){
  if(!OrdinaryAim.reachable(e,p,R.range)||dist(e,p)<R.minRange)return null;
  const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),r=clamp(n,R.minRadius,R.maxRadius),sign=((e.forgeSerial??e.flankLane??0)%2)?1:-1;
  const start=a-sign*R.halfArc,sweep=sign*R.halfArc*2,points=[];let end=1;
  // Every physical swing sample must have a clear chain and floor path.
  // The committed warning stops at the first wall, and never starts if that
  // blocks the central target. No hidden extension or through-wall contact.
  for(let i=0;i<=24;i++){
   const f=i/24,q=at(e,start+sweep*f,r),prev=points.at(-1);
   if(!clear(e,q)||prev&&LocationGeometry.firstBlock(map,prev.x,prev.y,q.x-prev.x,q.y-prev.y,6)){end=(i-1)/24;break;}
   points.push(q);
  }
  if(end<.58||points.length<14)return null;
  // A walkable escape away from the actual physical path is mandatory.
  // Test inward/outward and both tangent directions; no abstract safe gap.
  const ux=dx/n,uy=dy/n,escapeDirs=[[ux,uy],[-ux,-uy],[-uy,ux],[uy,-ux]];
  if(!escapeDirs.some(([x,y])=>{const q={x:p.x+x*43,y:p.y+y*43};if(LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,12))return false;return points.every((v,i)=>!i||cavePointSegment(q.x,q.y,points[i-1].x,points[i-1].y,v.x,v.y)>R.hitRadius+5);} ))return null;
  return {ox:e.x,oy:e.y,start,sweep:sweep*end,r,points,duration:R.swingTime*end,targetX:p.x,targetY:p.y,sign};
 }
 function launch(e){const q=e.forgePlan;e.forgePlan=null;e.forgeWarn=0;if(!q){cancel(e);return false;}e.forgeSwing={...q,elapsed:0,x:q.points[0].x,y:q.points[0].y,hit:false};e.forgeCD=R.cooldown;e.forgeSerial=(e.forgeSerial??e.flankLane??0)+1;e.attackAnim=q.duration;e.attackKind='forge-pendulum-release';GameEvents.emit('enemy:attack',e);return true;}
 function tick(e,dt){
  if(!valid(e)){e.forgeWarn=0;e.forgePlan=e.forgeSwing=null;return;}
  e.forgeCD=Math.max(0,(e.forgeCD??(2.2+(e.shootCD||0)))-dt);e.forgeRecover=Math.max(0,(e.forgeRecover||0)-dt);
  if(e.frozen>0&&(e.forgeWarn>0||e.forgeSwing)){cancel(e);return;}
  const q=e.forgeSwing;if(!q)return;
  const old={x:q.x,y:q.y},elapsed=Math.min(q.duration,q.elapsed+dt),f=elapsed/q.duration,a=q.start+q.sweep*f,next={x:q.ox+Math.cos(a)*q.r,y:q.oy+Math.sin(a)*q.r};
  // A real interrupted terrain collision drops the weight where it stopped.
  if(e.x!==q.ox||e.y!==q.oy||!clear(e,next)||LocationGeometry.firstBlock(map,old.x,old.y,next.x-old.x,next.y-old.y,6)){e.forgeSwing=null;e.forgeRecover=R.recover;return;}
  q.elapsed=elapsed;q.x=next.x;q.y=next.y;
  if(!q.hit&&cavePointSegment(p.x,p.y,old.x,old.y,next.x,next.y)<=R.hitRadius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){
   q.hit=true;if(p.hp>0&&p.inv<=0&&!(p.burst>0))takeDamage(e.damage*1.16*nightEnemyDamageFactor(e),{sourceType:e.type,x:q.x,y:q.y,kind:'forge-pendulum'});
  }
  if(elapsed>=q.duration-1e-8){e.forgeSwing=null;e.forgeRecover=R.recover;e.attackAnim=R.recover;}
 }
 function move(e,dt,n,vx,vy){
  if(!valid(e)){localMove(e,dt,n,vx,vy);return;}
  if(e.forgeWarn>0){if(OrdinaryAim.tracking(e.forgeWarn)){const q=plan(e);if(!q){cancel(e);return;}e.forgePlan=q;e.attackTX=p.x;e.attackTY=p.y;}
   e.forgeWarn=Math.max(0,e.forgeWarn-dt);if(e.forgeWarn===0)launch(e);return;}
  if(e.forgeSwing||e.forgeRecover>0)return;
  if(e.forgeCD<=0&&n>=R.minRange&&n<=R.range&&!enemies.some(o=>o!==e&&valid(o)&&active(o))){const q=plan(e);if(q){e.forgePlan=q;e.forgeWarn=R.warning;e.attackAnim=R.warning;e.attackKind='forge-pendulum-warn';e.attackTX=p.x;e.attackTY=p.y;GameEvents.emit('enemy:telegraph',e);return;}}
  localMove(e,dt,n,vx,vy);
 }
 function warning(e){if(!valid(e)||!(e.forgeWarn>0)||!e.forgePlan)return;const q=e.forgePlan;c.save();c.lineWidth=1.6;c.strokeStyle='#e3b173';c.globalAlpha=OrdinaryAim.tracking(e.forgeWarn)?.62:.90;c.setLineDash(OrdinaryAim.tracking(e.forgeWarn)?[5,4]:[]);
  // The weight hits within R.hitRadius along the entire curved sweep, not
  // just its end. Reuse the same rounded projected centreline and give it
  // the existing physical width under the world Y projection. No new path
  // samples, decorative shape or change to the committed collision.
  c.save();c.scale(1,.72);c.setLineDash([]);c.lineCap=c.lineJoin='round';c.lineWidth=R.hitRadius*2;c.globalAlpha=OrdinaryAim.tracking(e.forgeWarn)?.10:.16;
  c.beginPath();for(const [i,p] of q.points.entries()){if(i)c.lineTo(X(p.x),Y(p.y)/.72);else c.moveTo(X(p.x),Y(p.y)/.72);}c.stroke();c.restore();
  c.stroke();c.setLineDash([]);const last=q.points.at(-1);c.beginPath();c.ellipse(X(last.x),Y(last.y),R.hitRadius,R.hitRadius*.72,0,0,Math.PI*2);c.stroke();c.restore();}
 const visualWeights=new WeakMap();
 function visual(e,x,y){const q=e.forgeSwing,prep=e.forgePlan,t=prep?clamp(1-e.forgeWarn/R.warning,0,1):0,reach=prep?16+(prep.r-16)*(t*t*(3-2*t)):16;
  const peek=typeof LateSpeciesArt!=='undefined'?LateSpeciesArt.peek?.(e):null,tx=(e.attackTX??p.x)-e.x,ty=(e.attackTY??p.y)-e.y,attackDir=Math.abs(tx)>Math.abs(ty)?(tx>=0?1:3):(ty>=0?0:2),dir=prep||q||e.forgeRecover>0?attackDir:peek?.dir??attackDir;
  const swingAngle=prep?.start??Math.atan2(p.y-e.y,p.x-e.x),idleAngle=[Math.PI/2,0,-Math.PI/2,Math.PI][dir]+[0,.13,-.11,.16,-.12,.10][peek?.slot%6||0];let w=q?{x:q.x,y:q.y}:at(e,prep?swingAngle:idleAngle,reach);
  if(!q&&!prep){const dx=w.x-e.x,dy=w.y-e.y,wall=LocationGeometry.firstBlock(map,e.x,e.y,dx,dy,6);if(wall)w={x:e.x+dx*Math.max(0,wall.t-.02),y:e.y+dy*Math.max(0,wall.t-.02)};}
  const extended=!!(prep||q||e.forgeRecover>0),offset=(dir===0||dir===1?1:-1)*(extended?(dir%2?19:18):12),ax=x+offset,ay=y-(extended?(dir%2?14:9):(dir%2?13:12));
  return {w,ax,ay,behind:w.y<e.y-1,stamp:anim,ex:e.x,ey:e.y};
 }
 function weapon(e,x,y,behind=false){if(!valid(e)||typeof ForgePendulumArt==='undefined')return;
  // One visual calculation per two-pass render, even across a direction
  // change. The rear and front passes can never draw two different weights.
  let v=visualWeights.get(e);if(behind||!v||v.stamp!==anim||v.ex!==e.x||v.ey!==e.y){v=visual(e,x,y);visualWeights.set(e,v);}if(behind!==v.behind)return;
  // Art attachment offset is not a hitbox; only real q.x/y does damage.
  const {w,ax,ay}=v,wx=X(w.x),wy=Y(w.y),cx=wx,cy=wy-10,dx=cx-ax,dy=cy-ay,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,rot=Math.atan2(dy,dx)-Math.PI/2,ex=cx-ux*R.drawSize*.36,ey=cy-uy*R.drawSize*.36,count=Math.max(2,Math.min(24,Math.round(Math.hypot(ex-ax,ey-ay)/6)));
  if(x<-80&&wx<-60||x>W+80&&wx>W+60||y<-80&&wy<-60||y>H+80&&wy>H+60)return;
  c.save();c.strokeStyle='#211c18';c.lineWidth=2.3;c.beginPath();c.moveTo(ax,ay);c.lineTo(ex,ey);c.stroke();c.strokeStyle='#8e755b';c.lineWidth=1;
  for(let i=1;i<=count;i++){const t=i/(count+1);c.beginPath();c.ellipse(ax+(ex-ax)*t,ay+(ey-ay)*t,2.1,1.3,Math.atan2(ey-ay,ex-ax)+(i%2?.5:-.5),0,Math.PI*2);c.stroke();}
  const tile=ForgePendulumArt.weight();if(tile){c.globalAlpha=.55;c.fillStyle='#211a17';c.beginPath();c.ellipse(wx,wy,8,3,0,0,Math.PI*2);c.fill();c.globalAlpha=1;c.translate(cx,cy);c.rotate(rot);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(tile,-R.drawSize/2,-R.drawSize/2,R.drawSize,R.drawSize);}c.restore();
 }
 return Object.freeze({R,plan,tick,move,warning,weapon});
})();
