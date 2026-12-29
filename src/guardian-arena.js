// Final arena is a one-way boundary for the hero and final bosses only.
// Existing terrain remains solid for ground units. Ordinary enemies are free to enter.
const GuardianArena=(()=>{
 const R=470,A=340,DELAY=150;
 let arena=null;
 const recurring=e=>!!(e?.big&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.morbiusBoss&&!e.trialJudge&&!e.encounterId&&!e.questBoss&&e.wave>=1);
 const active=()=>!!arena;
 const auraActive=()=>!!(arena&&!arena.guardian.dead&&time-arena.startedAt>=DELAY);
 const inside=(x,y,r=12)=>arena&&Math.hypot(x-arena.x,y-arena.y)<=R-r-.008;
 const buffed=e=>!!(auraActive()&&recurring(e)&&Math.hypot(e.x-arena.guardian.x,e.y-arena.guardian.y)<=A);
 function safePoint(angle,r,occupied=[],body=24){
  for(const distance of [r,305,245,360,195,400,145,95,55])for(let i=0;i<48;i++){
   const a=angle+(i===0?0:Math.ceil(i/2)*(i%2?1:-1)*Math.PI/24);
   const x=arena.x+Math.cos(a)*distance,y=arena.y+Math.sin(a)*distance;
   if(inside(x,y,body)&&!LocationGeometry.blocked(arena.map,x,y,body)&&occupied.every(o=>Math.hypot(x-o.x,y-o.y)>=58))return {x,y};
  }
  for(let distance=40;distance<=R-body-1;distance+=20)for(let i=0;i<48;i++){
   const a=angle+i*Math.PI/24,x=arena.x+Math.cos(a)*distance,y=arena.y+Math.sin(a)*distance;
   if(inside(x,y,body)&&!LocationGeometry.blocked(arena.map,x,y,body))return {x,y};
  }
  return null;
 }
 function settle(e,angle,r,occupied){
  const pos=safePoint(angle,r,occupied);
  if(pos)Object.assign(e,pos);
  // Only interrupted attacks are reset; normal HP, phase, speed, and cooldowns survive.
  if((e.warn||0)>0||(e.specialActive||0)>0){
   e.warn=0;e.specialActive=0;e.specialZones=[];e.attackAnim=0;e.attack=Math.max(e.attack||0,1.35);
  }
  if(e.shootWarn>0){e.shootWarn=0;e.shootCD=Math.max(e.shootCD||0,1);}
 }
 function begin(g){
  if(arena||time<1800&&!(typeof GuardianEcho!=="undefined"&&GuardianEcho.arenaAllowed(g)))return;
  arena={x:p.x,y:p.y,map,startedAt:time,guardian:g};
  portal=null;$("portalEnter").classList.add("hidden");
  const survivors=enemies.filter(recurring),occupied=[p];
  settle(g,Math.atan2(g.y-p.y,g.x-p.x),165,occupied);occupied.push(g);
  survivors.forEach((e,i)=>{
   settle(e,Math.atan2(g.y-p.y,g.x-p.x)+Math.PI/2+i*Math.PI*2/Math.max(1,survivors.length),290,occupied);
   occupied.push(e);
  });
  GameEvents.emit("guardian:arena",{x:arena.x,y:arena.y,map,radius:R});
 }
 // Projection allows sliding along the circular edge. If the projection would
 // cross solid terrain, clip the real movement segment instead (no wall jump).
 function constrain(e,ox,oy,body=12,flies=false){
  if(!arena||inside(e.x,e.y,body))return;
  const dx=e.x-arena.x,dy=e.y-arena.y,n=Math.hypot(dx,dy),limit=R-body-.02;
  const tx=arena.x+dx/n*limit,ty=arena.y+dy/n*limit;
  if(flies||(!LocationGeometry.blocked(arena.map,tx,ty,body)&&!LocationGeometry.firstBlock(arena.map,ox,oy,tx-ox,ty-oy,body))){e.x=tx;e.y=ty;return;}
  if(inside(ox,oy,body)&&!LocationGeometry.blocked(arena.map,ox,oy,body)){
   let lo=0,hi=1;
   for(let i=0;i<24;i++){const t=(lo+hi)/2;if(inside(ox+(e.x-ox)*t,oy+(e.y-oy)*t,body))lo=t;else hi=t;}
   let ax=(e.x-ox)*lo,ay=(e.y-oy)*lo;
   const hit=LocationGeometry.firstBlock(arena.map,ox,oy,ax,ay,body);
   if(hit){const t=Math.max(0,hit.t-.0001);ax*=t;ay*=t;}
   e.x=ox+ax;e.y=oy+ay;return;
  }
  const pos=safePoint(Math.atan2(dy,dx),Math.min(400,limit),[],body);
  if(pos)Object.assign(e,pos);
 }
 function boundBoss(e){return active()&&(recurring(e)||e.finalGuardian||e.bossKind==="detachedArm");}
 return Object.freeze({begin,active,buffed,constrain,boundBoss,tick(){if(auraActive()&&!arena.announced){arena.announced=true;toast("☠ АУРА ХРАНИТЕЛЯ · БОССЫ +15% СКОРОСТИ / +25% УРОНА");GameEvents.emit("guardian:aura",arena.guardian);}},reset(){arena=null;},speedFactor:e=>buffed(e)?1.15:1,
  damageFactor:e=>buffed(e)?1.25:1,
  snapshot:()=>({active:active(),x:arena?.x??0,y:arena?.y??0,radius:R,map:arena?.map??null,startedAt:arena?.startedAt??null,
   auraActive:auraActive(),auraRadius:A,auraX:arena?.guardian.x??0,auraY:arena?.guardian.y??0})});
})();
