/* One-time physical turns of recurring Necropolis/Abyss bosses only.
   Existing native models, actual geometry, same economy and boss stats.
   All damage requires visible committed travel or a lens-origin sightline. */
const CryptRecurringTurns=(()=>{
 const R=Object.freeze({warn:1.55,guardSpeed:145,guardLife:2.55,guardRecovery:.95,lidLong:54,lidShort:16,pivotTime:1.08,pivotRecovery:1.05,eyeFlight:.60,eyeAim:1.04,eyeFire:.28,eyeRecovery:.90,bodyReach:26,beamReach:10});
 let turn=null;
 const pnt=(x,y)=>({x,y});
 const kind=e=>!e||e.dead||!e.big||e.bossKind!=="mapRecurring"||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss?null:
  map===6&&e.type===33?"lid":map===6&&e.type===34?"axle":map===7&&e.type===38?"lens":null;
 const open=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const valid=()=>!!turn&&open()&&kind(turn.boss)===turn.kind&&enemies.includes(turn.boss)&&turn.phase===(turn.boss.hp/turn.boss.max<.34?3:2);
 const active=()=>valid();
 const hold=e=>valid()&&turn.boss===e;
 const visible=(q,m=22)=>Math.abs(q.x-p.x)<W/2-m&&Math.abs((q.y-p.y)*.72)<H/2-m;
 const clear=(a,b,r=12)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const hazard=(e,q)=>enemies.some(b=>b!==e&&!b.dead&&b.big&&(b.warn>0||b.specialActive>0)&&(b.specialZones||[]).some(z=>insideBossZone(z,q.x,q.y)));
 const budget=(seconds)=>Math.max(0,p.speed*caveSlowFactor()*nightSlowFactor()*CursedVows.movement()*Math.max(0,seconds-.12)-3);
 const near=(q,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,t=d?clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/d,0,1):0;return Math.hypot(q.x-a.x-t*dx,q.y-a.y-t*dy);};
 function overlap(o,x,y,r){return x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r;}
 function rectHit(o,a,b,r){let t0=0,t1=1;for(const [v,d,l,h] of [[a.x,b.x-a.x,o.x-r,o.x+o.w+r],[a.y,b.y-a.y,o.y-r,o.y+o.h+r]]){if(Math.abs(d)<1e-8){if(v<=l||v>=h)return false;continue;}const x=(l-v)/d,y=(h-v)/d;t0=Math.max(t0,Math.min(x,y));t1=Math.min(t1,Math.max(x,y));if(t0>=t1)return false;}return t0<1&&t1>0;}
 const freeLid=o=>!LocationGeometry.query(map,o.x,o.y,o.x+o.w,o.y+o.h,true).some(v=>v!==o&&v.x<o.x+o.w&&v.x+v.w>o.x&&v.y<o.y+o.h&&v.y+v.h>o.y);
 const actorFree=o=>!overlap(o,p.x,p.y,12)&&!enemies.some(v=>!v.dead&&overlap(o,v.x,v.y,v.big?24:v.type===8?15:11));
 function safePoint(e,q,seconds,r=12){return dist(p,q)<=budget(seconds)&&visible(q,14)&&clear(p,q,r)&&!hazard(e,q);}
 function planLid(e){
  const n=dist(e,p);if(n<94||n>138||!visible(e,30))return null;
  const dx=p.x-e.x,dy=p.y-e.y,alongX=Math.abs(dx)>Math.abs(dy);
  if(Math.min(Math.abs(dx),Math.abs(dy))>Math.max(Math.abs(dx),Math.abs(dy))*.55)return null;
  const ax=alongX?Math.sign(dx):0,ay=alongX?0:Math.sign(dy),nx=-ay,ny=ax,mid=pnt((p.x+e.x)/2,(p.y+e.y)/2),target=pnt(p.x,p.y);
  const w=alongX?R.lidShort:R.lidLong,h=alongX?R.lidLong:R.lidShort,slab={map:6,kind:"cryptGuardLid",x:mid.x-w/2,y:mid.y-h/2,w,h,solid:true,recurringLid:true};
  if(!freeLid(slab)||!actorFree(slab)||!visible(mid,18)||!pressureAllowed(e,Math.atan2(dy,dx)))return null;
  // Both routes around the newly upright slab must be real and reachable.
  // Choose the boss's flank only when the opposite escape is safe.
  for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
   const edge=R.lidLong/2+34,off=R.lidShort/2+34;
   const a=pnt(mid.x+nx*edge*sign-ax*off,mid.y+ny*edge*sign-ay*off),
    b=pnt(mid.x+nx*edge*sign+ax*off,mid.y+ny*edge*sign+ay*off),
    safe=pnt(p.x-nx*58*sign,p.y-ny*58*sign),other=pnt(p.x+nx*58*sign,p.y+ny*58*sign);
   if(!safePoint(e,safe,R.warn)||!safePoint(e,other,R.warn)||rectHit(slab,p,safe,12)||rectHit(slab,p,other,12))continue;
   const route=[a,b,target];let prev=e,total=0,ok=true;
   for(const at of route){if(!visible(at,14)||!clear(prev,at,24)||rectHit(slab,prev,at,24)||near(safe,prev,at)<R.bodyReach+12||hazard(e,at)){ok=false;break;}total+=dist(prev,at);prev=at;}
   if(!ok||total>R.guardSpeed*R.guardLife*.92)continue;
   return {slab,mid,route,target,safe,other,alongX,sign,origin:pnt(e.x,e.y)};
  }
  return null;
 }
 function arcAt(q,t){const a=q.startAngle+q.delta*t;return pnt(q.anchor.x+Math.cos(a)*q.radius,q.anchor.y+Math.sin(a)*q.radius);}
 function planAxle(e){
  const n=dist(e,p);if(n<72||n>137||!visible(e,30))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n,rad=n*.73,offset=Math.sqrt(rad*rad-n*n*.25),middle=pnt((p.x+e.x)/2,(p.y+e.y)/2);
  if(!pressureAllowed(e,Math.atan2(uy,ux)))return null;
  for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
   const anchor=pnt(middle.x-uy*offset*sign,middle.y+ux*offset*sign);
   if(!visible(anchor,18)||LocationGeometry.blocked(map,anchor.x,anchor.y,10)||hazard(e,anchor))continue;
   if(enemies.some(o=>o!==e&&!o.dead&&dist(o,anchor)<(o.big?34:18)))continue;
   const startAngle=Math.atan2(e.y-anchor.y,e.x-anchor.x),endAngle=Math.atan2(p.y-anchor.y,p.x-anchor.x),short=Math.atan2(Math.sin(endAngle-startAngle),Math.cos(endAngle-startAngle)),delta=short+Math.sign(short)*.24;
   const target=pnt(p.x,p.y),q={origin:pnt(e.x,e.y),anchor,radius:rad,startAngle,delta,target},safe=pnt(p.x+(p.x-anchor.x)/rad*52,p.y+(p.y-anchor.y)/rad*52);
   if(!safePoint(e,safe,R.warn))continue;
   let prev=e,ok=true;
   for(let j=1;j<=20;j++){const at=arcAt(q,j/20);if(!visible(at,15)||!clear(prev,at,24)||near(safe,prev,at)<R.bodyReach+12||hazard(e,at)){ok=false;break;}prev=at;}
   if(ok)return {...q,safe,end:arcAt(q,1)};
  }
  return null;
 }
 function beamPlan(e,lens){
  const n=dist(p,lens);if(n<42||n>162||!visible(lens,14)||LocationGeometry.projectileBlock(map,lens.x,lens.y,p.x-lens.x,p.y-lens.y,1))return null;
  const ux=(p.x-lens.x)/n,uy=(p.y-lens.y)/n;
  if(!pressureAllowed(e,Math.atan2(uy,ux)))return null;
  const block=LocationGeometry.projectileBlock(map,lens.x,lens.y,ux*185,uy*185,1),len=185*(block?.t??1);
  if(len<n+2)return null;
  const end=pnt(lens.x+ux*len,lens.y+uy*len);
  for(const sign of [-1,1]){const safe=pnt(p.x-uy*38*sign,p.y+ux*38*sign);if(safePoint(e,safe,R.eyeAim)&&near(safe,lens,end)>R.beamReach+12)return {target:pnt(p.x,p.y),end,safe,angle:Math.atan2(uy,ux)};}
  return null;
 }
 function planLens(e){
  const n=dist(e,p);if(n<55||n>160||!visible(e,25))return null;
  const all=LocationGeometry.query(map,p.x-180,p.y-180,p.x+180,p.y+180,true).filter(o=>o.kind==="abyssColumn"||o.kind==="voidObelisk");
  const candidates=[];
  for(const o of all){
   const mx=o.x+o.w/2,my=o.y+o.h/2,dx=p.x-mx,dy=p.y-my,ax=Math.abs(dx)>Math.abs(dy),lens=ax?pnt(dx>0?o.x+o.w+6:o.x-6,clamp(p.y,o.y+5,o.y+o.h-5)):pnt(clamp(p.x,o.x+5,o.x+o.w-5),dy>0?o.y+o.h+6:o.y-6);
   // A real column face with a lit line; never shoot through its own wall.
   if(!visible(pnt(mx,my),20)||!visible(lens,24)||dist(e,lens)>184||LocationGeometry.projectileBlock(map,e.x,e.y,lens.x-e.x,lens.y-e.y,1)||hazard(e,lens))continue;
   const aim=beamPlan(e,lens);if(!aim)continue;
   candidates.push({lens,column:o,origin:pnt(e.x,e.y),...aim});
  }
  return candidates.sort((a,b)=>dist(p,a.lens)-dist(p,b.lens))[0]||null;
 }
 function otherTurn(e){return (typeof RecurringBossShifts!=="undefined"&&RecurringBossShifts.active?.())||(typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.active?.())||enemies.some(o=>o!==e&&!o.dead&&((typeof RecurringLateTurns!=="undefined"&&RecurringLateTurns.hold(o))||(typeof RecurringTurningPoints!=="undefined"&&RecurringTurningPoints.hold(o))));}
 function preview(e){const id=kind(e);return !id||!open()?null:id==="lid"?planLid(e):id==="axle"?planAxle(e):planLens(e);}
 function begin(e){
  const id=kind(e);if(turn||!id||!open()||e.cryptTurnUsed||e.phase<2||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.58||(typeof RecurringTurnBusy==="function"&&RecurringTurnBusy())||otherTurn(e))return;
  const q=preview(e);if(!q)return;
  turn={...q,boss:e,kind:id,phase:e.phase,stage:id==="lens"?"flight":"warn",left:id==="lens"?R.eyeFlight:R.warn,elapsed:0,hit:false,attempt:false,routeIndex:0};
  e.cryptTurnUsed=true;e.cryptTurnState="warn";e.attackAnim=0;e.specialAngle=id==="lens"?Math.atan2(q.lens.y-e.y,q.lens.x-e.x):Math.atan2(p.y-e.y,p.x-e.x);
  toast(id==="lid"?"СТРАЖ · КРЫШКА ГРОБНИЦЫ":id==="axle"?"КОЛЕСНИЦА · СЛОМАННАЯ ОСЬ":"ГЛАЗ · ИРИС НА ОБЕЛИСКЕ");
  GameEvents.emit("boss:crypt-turn-start",{boss:e,kind:id,...q});
 }
 function finish(result){if(!turn)return;const q=turn,e=q.boss;turn=null;e.cryptTurnState=null;e.attackAnim=0;if(!e.dead)e.attack=Math.max(e.attack||0,result==="cancelled"?.85:1.15);GameEvents.emit("boss:crypt-turn-end",{boss:e,kind:q.kind,result,hit:q.hit,contact:q.attempt});}
 function reset(){finish("cancelled");}
 function obstacles(){return valid()&&turn.kind==="lid"&&(turn.stage==="live"||turn.stage==="recover")?[turn.slab]:[];}
 function hurt(q,from){
  if(q.attempt)return;q.attempt=true;const hp=p.hp,e=q.boss;
  takeDamage(e.guardianProfile.damage,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:from.x,y:from.y,kind:"boss-special",sourceBoss:e,reviewWarned:true,attackTitle:q.kind==="lid"?"Обход крышки гробницы":q.kind==="axle"?"Разворот на сломанной оси":"Луч ириса с обелиска"});
  q.hit=p.hp<hp;
 }
 function bodyStep(q,at){
  const e=q.boss,old=pnt(e.x,e.y);if(!clear(old,at,24)){finish("cancelled");return false;}
  if(near(p,old,at)<=R.bodyReach&&!LocationGeometry.firstBlock(map,old.x,old.y,p.x-old.x,p.y-old.y,0))hurt(q,old);
  if(!turn)return false;e.specialAngle=Math.atan2(at.y-old.y,at.x-old.x);e.x=at.x;e.y=at.y;e.attackAnim=.18;return true;
 }
 function recover(q,seconds){q.stage="recover";q.left=seconds;q.boss.cryptTurnState="recover";GameEvents.emit("boss:crypt-turn-recover",{boss:q.boss,kind:q.kind});}
 function update(e,dt){
  if(!turn||turn.boss!==e)return false;
  if(!valid()||e.frozen>0){reset();return false;}
  const q=turn;q.left-=dt;q.elapsed+=dt;
  if(q.stage==="warn"){
   if(q.left<=0){
    if(q.kind==="lid"&&(!freeLid(q.slab)||!actorFree(q.slab))||dist(e,q.origin)>1.5){finish("cancelled");return true;}
    q.stage="live";q.elapsed=0;q.left=q.kind==="lid"?R.guardLife:R.pivotTime;e.cryptTurnState="live";
    GameEvents.emit("boss:crypt-turn-live",{boss:e,kind:q.kind,safe:q.safe,point:q.kind==="lid"?q.mid:q.anchor});
   }return true;
  }
  if(q.stage==="flight"){
   // The lens visibly travels to the actual column before its own aim lock.
   if(q.left<=0){const aim=beamPlan(e,q.lens);if(!aim){finish("occluded");return true;}Object.assign(q,aim);q.stage="aim";q.left=R.eyeAim;q.elapsed=0;e.specialAngle=Math.atan2(q.lens.y-e.y,q.lens.x-e.x);GameEvents.emit("boss:crypt-lens-lock",{boss:e,lens:q.lens,end:q.end,safe:q.safe,column:q.column,target:q.target});}
   return true;
  }
  if(q.stage==="aim"){
   if(q.left<=0){q.stage="fire";q.left=R.eyeFire;q.elapsed=0;e.cryptTurnState="live";GameEvents.emit("boss:crypt-turn-live",{boss:e,kind:q.kind,safe:q.safe,point:q.lens});}return true;
  }
  if(q.stage==="fire"){
   // The marked beam stops at the actual cover, even if an obstacle
   // changes while live. A player behind that column is never hit.
   const dx=q.end.x-q.lens.x,dy=q.end.y-q.lens.y,block=LocationGeometry.projectileBlock(map,q.lens.x,q.lens.y,dx,dy,1),end=pnt(q.lens.x+dx*(block?.t??1),q.lens.y+dy*(block?.t??1));
   if(near(p,q.lens,end)<=R.beamReach&&!LocationGeometry.projectileBlock(map,q.lens.x,q.lens.y,p.x-q.lens.x,p.y-q.lens.y,1))hurt(q,q.lens);
   if(!turn)return true;e.attackAnim=.16;
   if(q.left<=0)recover(q,R.eyeRecovery);return true;
  }
  if(q.stage==="recover"){
   e.attackAnim=Math.max(.04,q.left);
   if(q.left<=0)finish(q.kind==="lid"?"lid-lowered":q.kind==="axle"?"axle-rejoined":"lens-rejoined");return true;
  }
  if(q.kind==="lid"){
   if(q.left<=0){finish("cancelled");return true;}
   const at=q.route[q.routeIndex],n=dist(e,at),step=Math.min(n,R.guardSpeed*dt),b=n<.001?at:pnt(e.x+(at.x-e.x)/n*step,e.y+(at.y-e.y)/n*step);
   if(!bodyStep(q,b))return true;if(n<=step+.02){q.routeIndex++;if(q.routeIndex>=q.route.length)recover(q,R.guardRecovery);}
   return true;
  }
  if(q.kind==="axle"){
   const at=arcAt(q,clamp(q.elapsed/R.pivotTime,0,1));if(!bodyStep(q,at))return true;
   if(q.left<=0||q.elapsed>=R.pivotTime)recover(q,R.pivotRecovery);return true;
  }
  return false;
 }
 function sweep(){if(turn&&(!valid()||turn.boss.frozen>0))reset();}
 // Technical alpha crops of the actual existing authored source, never
 // a foreign game icon or a newly invented low-detail geometry sprite.
 let lidArt=null,wheelArt=null,lensArt=null;
 function lid(){if(lidArt)return lidArt;const src=typeof ArenaStageArt!=="undefined"?ArenaStageArt.sprite(6):null;if(!src)return null;
  const cv=document.createElement("canvas");cv.width=158;cv.height=51;const g=cv.getContext("2d");g.beginPath();for(const [i,[x,y]] of [[91,62],[120,52],[208,38],[226,43],[240,67],[236,72],[143,85],[130,80],[118,71],[95,70]].entries())i?g.lineTo(x-86,y-36):g.moveTo(x-86,y-36);g.closePath();g.clip();g.drawImage(src,-86,-36);lidArt=cv;return cv;}
 // The remodeled native192 war vehicle uses wider, lower wheels than the old gold cart.
 // Exact authored wheel body pixels are detached; retain the old source mapping for fallback.
 const wheelSpec=(src,dir)=>src.width===192?[[41,136,15,43],[68,146,34,32],[52,137,15,43],[128,146,34,32]][dir&3]:[dir===0?26.5:dir===2?32:34,91.5,dir===2?12.8:15.5,15.8];
 function wheel(){if(wheelArt)return wheelArt;const src=typeof BossArtV2!=="undefined"?BossArtV2.sprite("34",2,1,0,2):null;if(!src)return null;const [x,y,rx,ry]=wheelSpec(src,1),n=Math.ceil(Math.max(rx,ry)*2+2);const cv=document.createElement("canvas");cv.width=cv.height=n;const g=cv.getContext("2d");g.beginPath();g.ellipse(n/2,n/2,rx,ry,0,0,Math.PI*2);g.clip();g.drawImage(src,n/2-x,n/2-y);wheelArt=cv;return cv;}
 const irisSpec=(src,dir)=>src.width===192?[[102,103,24,19],[132,96,18,22],null,[58,96,18,22]][dir&3]:[dir===1?70:dir===3?42:56,55,dir===0?19:16,15];
 function iris(){if(lensArt)return lensArt;const src=typeof BossArtV2!=="undefined"?BossArtV2.sprite("38",2,0,0,0):null;if(!src)return null;const [x,y,rx,ry]=irisSpec(src,0),cv=document.createElement("canvas");cv.width=Math.ceil(rx*2+2);cv.height=Math.ceil(ry*2+2);const g=cv.getContext("2d");g.beginPath();g.ellipse(cv.width/2,cv.height/2,rx,ry,0,0,Math.PI*2);g.clip();g.drawImage(src,cv.width/2-x,cv.height/2-y);lensArt=cv;return cv;}
 // Reuse a cached native-source variant only while a physical piece is gone.
 // Keep original body alpha except the actual missing wheel; no ghost body.
 const forms=new WeakMap();
 function formSprite(src,form,dir=0){
  if(!src||!form)return src;let cache=forms.get(src);if(!cache){cache=new Map();forms.set(src,cache);}const key=form+":"+dir;if(cache.has(key))return cache.get(key);
  const cv=document.createElement("canvas");cv.width=src.width;cv.height=src.height;const g=cv.getContext("2d");g.drawImage(src,0,0);const s=src.width/112;
  g.save();g.scale(s,s);g.beginPath();
  if(form==="wheel"){g.globalCompositeOperation="destination-out";const [x,y,rx,ry]=wheelSpec(src,dir);g.ellipse(x/s,y/s,rx/s,ry/s,0,0,Math.PI*2);g.fill();}
  g.restore();
  if(form==="iris"&&dir!==2){
   // Dim only the source iris pixels in that true facing, rather than a
   // pasted opaque oval over the body. Preserve every source alpha byte.
   const im=g.getImageData?.(0,0,cv.width,cv.height),a=im?.data,cx=dir===1?70:dir===3?42:56;
   if(a){const hd=src.width===192,spec=hd?irisSpec(src,dir):null;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const k=(y*cv.width+x)*4,dx=hd?(x-spec[0])/spec[2]:(x/s-cx)/(dir===0?19:16),dy=hd?(y-spec[1])/spec[3]:(y/s-55)/15,d=dx*dx+dy*dy;if(d>1.25||a[k+3]<16||!hd&&(a[k]<85||a[k]<a[k+1]*1.12))continue;const t=hd?.88*clamp((1.25-d)/.45,0,1):clamp((a[k]-75)/115,0,1);a[k]=Math.round(a[k]*(1-.65*t));a[k+1]=Math.round(a[k+1]*(1-.64*t));a[k+2]=Math.round(a[k+2]*(1-.50*t));}g.putImageData(im,0,0);}
  }
  let out=cv;
  if(form==="wheel"){
   // Cart leans onto its one remaining wheel, anchored at the existing
   // floor foot plane. The crop is technical, source body still opaque.
   out=document.createElement("canvas");out.width=cv.width;out.height=cv.height;const o=out.getContext("2d");o.save();o.translate(76*s,103*s);o.rotate(-.07);o.drawImage(cv,-76*s,-103*s);o.restore();
  }
  cache.set(key,out);return out;
 }
 function visualForm(e){if(!hold(e))return null;const q=turn;if(q.kind==="axle"&&(q.stage==="live"||q.stage==="recover"&&q.left>.20))return "wheel";if(q.kind==="lens"&&(q.stage!=="recover"||q.left>.14))return "iris";return null;}
 function label(x,y,t,col){c.font="bold 9px monospace";const measured=c.measureText?.(t)?.width||t.length*6,w=Math.min(W-4,measured+10);x=clamp(x,w/2+2,W-w/2-2);c.fillStyle="#211b21";c.fillRect(x-w/2,y-14,w,12);c.textAlign="center";c.fillStyle=col;c.fillText(t,x,y-5);}
 function pathLine(points,color,live=false){c.save();c.strokeStyle=color;c.lineWidth=live?2.4:1.2;c.setLineDash(live?[]:[5,5]);c.beginPath();for(const [i,q] of points.entries())i?c.lineTo(X(q.x),Y(q.y)):c.moveTo(X(q.x),Y(q.y));c.stroke();c.restore();}
 function lidDraw(q){const art=lid();if(!art)return;const x=X(q.mid.x),y=Y(q.mid.y),len=q.alongX?q.slab.h*.72:q.slab.w,w=len+4,h=Math.max(15,w*art.height/art.width);
  c.save();c.translate(x,y);if(q.alongX)c.rotate(Math.PI/2);c.fillStyle="#14131c88";c.beginPath();c.ellipse(0,0,w*.5,7,0,0,Math.PI*2);c.fill();c.globalAlpha=q.stage==="warn"?.65:1;c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(art,-w*.5,-h*.67,w,h);c.restore();
 }
 function wheelDraw(q){const art=wheel();if(!art)return;let at=q.anchor;if(q.stage==="recover"&&q.left<.42){const f=clamp(1-q.left/.42,0,1);at=pnt(q.anchor.x+(q.boss.x-q.anchor.x)*f,q.anchor.y+(q.boss.y-q.anchor.y)*f);}
  c.save();c.translate(X(at.x),Y(at.y));c.fillStyle="#19121b99";c.beginPath();c.ellipse(0,2,12,4,0,0,Math.PI*2);c.fill();c.globalAlpha=q.stage==="warn"?.70:1;c.imageSmoothingEnabled=true;c.drawImage(art,-12,-23,24,24);c.restore();
  pathLine([at,q.boss],"#c4a46f",q.stage!=="warn");
 }
 function lensAt(q){if(q.stage==="flight"){const t=clamp(q.elapsed/R.eyeFlight,0,1);return pnt(q.origin.x+(q.lens.x-q.origin.x)*t,q.origin.y+(q.lens.y-q.origin.y)*t);}if(q.stage==="recover"){const t=clamp(1-q.left/R.eyeRecovery,0,1);return pnt(q.lens.x+(q.boss.x-q.lens.x)*t,q.lens.y+(q.boss.y-q.lens.y)*t);}return q.lens;}
 function lensDraw(q){const art=iris();if(!art)return;const at=lensAt(q),x=X(at.x),y=Y(at.y);c.save();c.imageSmoothingEnabled=true;c.drawImage(art,x-13,y-23,26,19);c.restore();if(q.stage==="flight")pathLine([q.origin,q.lens],"#bd91d3",false);
  if(q.stage==="aim"||q.stage==="fire"){const dx=q.end.x-q.lens.x,dy=q.end.y-q.lens.y,block=LocationGeometry.projectileBlock(map,q.lens.x,q.lens.y,dx,dy,1),end=pnt(q.lens.x+dx*(block?.t??1),q.lens.y+dy*(block?.t??1));
   c.save();c.strokeStyle=q.stage==="fire"?"#dcb5ec":"#b98bcf";c.globalAlpha=q.stage==="fire"?.24:.12;c.lineWidth=R.beamReach*1.6;c.beginPath();c.moveTo(X(q.lens.x),Y(q.lens.y));c.lineTo(X(end.x),Y(end.y));c.stroke();c.restore();pathLine([q.lens,end],"#d4b0e8",q.stage==="fire");
   // Connect the actual visible raised iris to the same grounded trace.
   c.save();c.strokeStyle="#dfb9f1";c.lineWidth=q.stage==="fire"?2:1;c.globalAlpha=q.stage==="fire"?.9:.7;c.setLineDash(q.stage==="fire"?[]:[4,5]);c.beginPath();c.moveTo(X(q.lens.x),Y(q.lens.y)-13);c.lineTo(X(end.x),Y(end.y));c.stroke();c.restore();
  }
 }
 function draw(e,x,y){if(!hold(e))return;const q=turn;c.save();
  if(q.kind==="lid"){lidDraw(q);if(q.stage==="warn"||q.stage==="live")pathLine([e,...q.route.slice(q.routeIndex)],"#c8ae80",q.stage==="live");label(X(q.mid.x),Y(q.mid.y)-15,q.stage==="warn"?"КРЫШКА · ОБХОД":"КАМЕННАЯ КРЫШКА","#ecdaa7");}
  else if(q.kind==="axle"){wheelDraw(q);if(q.stage==="warn"){const a=[];for(let i=0;i<=16;i++)a.push(arcAt(q,i/16));
   // The committed body sweep reaches R.bodyReach in world space. Keep the
   // original dashed centerline; show the same projected contact width under it.
   c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.strokeStyle="#d4af79";c.globalAlpha=.13;c.lineWidth=R.bodyReach*2;c.lineCap="round";c.lineJoin="round";c.beginPath();for(const [i,v] of a.entries())i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y);c.stroke();c.restore();
   pathLine(a,"#d4af79",false);}label(X(q.anchor.x),Y(q.anchor.y)-24,"СЛОМАННАЯ ОСЬ","#edd2a1");}
  else{lensDraw(q);label(X(q.lens.x),Y(q.lens.y)-27,q.stage==="aim"?"ИРИС · ЛУЧ":"ИРИС НА ОБЕЛИСКЕ","#e4c4ef");}
  c.restore();
 }
 GameEvents.on("enemy:death",e=>{if(turn?.boss===e)reset();});
 GameEvents.on("player:hurt",()=>{if(p.hp<=0){if(turn?.attempt)turn.hit=true;reset();}});GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 return Object.freeze({R,active,hold,preview,begin,update,draw,reset,sweep,obstacles,visualForm,formSprite});
})();
