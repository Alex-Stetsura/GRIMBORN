// Final grotto geology. The existing guardian's real, world-space attack
// contacts a finite mineral deposit. Its subsequent collapse has a separate,
// dodgeable warning, and can injure BOTH sides. No currency or permanent ranks.
const CaveSupports=(()=>{
 const radius=76,delay=1.65,span=34;
 let sites=[],g=null,route=null,announced=false;
 const active=()=>map===1&&GuardianArena.active()&&g===guardianRun.enemy&&!g?.dead&&sites.length>0;
 const clear=()=>{sites=[];g=null;route=null;announced=false;};
 const kindCount=()=>sites.filter(s=>s.kind==="crystal").length;
 function choosePoint(arena,idx,kind){
  const ideal=idx*Math.PI*2/4+.48;
  for(const distance of [215,260,170,310,130,360])for(let i=0;i<32;i++){
   const a=ideal+(i===0?0:Math.ceil(i/2)*(i%2?1:-1)*Math.PI/16);
   const x=arena.x+Math.cos(a)*distance,y=arena.y+Math.sin(a)*distance;
   if(Math.hypot(x-arena.x,y-arena.y)>arena.radius-radius-16||
    LocationGeometry.blocked(1,x,y,24)||dist(g,{x,y})<75||
    sites.some(s=>dist(s,{x,y})<radius*2+10))continue;
   return {id:idx+1,x,y,kind,phase:"intact",impactAt:0,spentAt:0};
  }
  return null;
 }
 function begin(arena){
  clear();
  // Trials and future co-op keep their original, explicitly tested rules.
  if(arena.map!==1||p.challenge||chosenChallenge||window.CampaignCoop?.active||!guardianRun.enemy?.finalGuardian)return;
  g=guardianRun.enemy;
  const q=RouteChoices.current;
  route=q?.map===1&&q.phase==="done"&&q.rewarded?q.selected:null;
  for(let n=0;n<3+(route?1:0);n++){
   const kind=n===3&&route==="safe"?"shelter":"crystal",s=choosePoint(arena,n,kind);
   if(s)sites.push(s);
  }
  if(sites.length)GameEvents.emit("cave:geology",{route,crystals:kindCount(),shelter:sites.some(s=>s.kind==="shelter")});
 }
 // Called ONLY when one real warning zone fires, not at warning start and
 // not on player attacks. Center of the physical deposit must be in the
 // actual hit geometry; no proximity-only timer.
 function zone(e,q){
  if(!active()||e!==g||!q.fired)return;
  for(const s of sites)if(s.kind==="crystal"&&s.phase==="intact"&&insideBossZone(q,s.x,s.y)){
   s.phase="warning";s.impactAt=time+delay;
   if(!announced){announced=true;toast("КРИСТАЛЛ ТРЕСНУЛ · ВЫВЕДИ ТРОЛЛЯ ПОД ОБВАЛ");}
   particle(s.x,s.y,"#d1e6e9",8);GameEvents.emit("cave:fracture",{id:s.id,x:s.x,y:s.y,radius,guardian:e});
  }
 }
 // The route's safe branch gives one intact old support. It intercepts a
 // single *actual* guardian special hit only while the player stands under it.
 // No invulnerability, no standard mob/contact protection and no second use.
 function protect(e,q){
  if(!active()||e!==g||p.inv>0||p.hp<=0)return false;
  const s=sites.find(s=>s.kind==="shelter"&&s.phase==="intact"&&dist(s,p)<=span&&insideBossZone(q,p.x,p.y));
  if(!s)return false;
  s.phase="spent";s.spentAt=time;particle(s.x,s.y,"#a4d5e0",18);
  toast("ОПОРА ПРИНЯЛА УДАР · УКРЫТИЕ РАЗРУШЕНО");
  window.DeathReview?.defended("caveShelter",{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:e.specialOX,y:e.specialOY,kind:"boss-special",sourceBoss:e},e.specialDamage);
  GameEvents.emit("player:defended",{ownerId:"solo",hero,kind:"caveShelter"});GameEvents.emit("cave:shelter",{id:s.id,guardian:e});return true;
 }
 function affected(s,entity){
  return dist(s,entity)<radius&&!LocationGeometry.firstBlock(1,s.x,s.y,entity.x-s.x,entity.y-s.y,0);
 }
 function tick(){
  if(!active()||state!=="play")return;
  for(const s of sites){
   if(s.phase!=="warning"||time<s.impactAt)continue;
   s.phase="spent";s.spentAt=time;particle(s.x,s.y,"#b8c5c7",24);
   GameEvents.emit("cave:collapse",{id:s.id,x:s.x,y:s.y,radius,guardianDistance:dist(s,g),playerDistance:dist(s,p)});
   // Player damage first: a simultaneous lethal collapse is not a victory
   // or guardian relic unlock. Existing invulnerability/armor remain real.
   if(affected(s,p)){
    takeDamage(24*diff[level][2],{sourceType:-1,sourceTitle:"Обвал кристалла",sourceBig:false,reviewWarned:true,x:s.x,y:s.y,kind:"cave-collapse"});
    if(p.hp<=0)return;
   }
   for(const e of enemies.slice()){
    if(e.dead||!affected(s,e))continue;
    // Fixed geological damage, never scaled by player weapons, crits,
    // passives or lifesteal. Four crystals can remove at most 10% of the
    // guardian health, and only if the player successfully positions it.
    const damage=e===g?g.max*.025:e.big?Math.min(260,e.max*.075):Math.min(160,e.max*.65);
    hit(e,damage,"normal",{terrainDamage:true,analyticsKind:"caveCollapse",ownerId:"solo"});
   }
   if(!active())return;
  }
 }
 function polygon(fill,pts,stroke=null){c.fillStyle=fill;c.beginPath();c.moveTo(...pts[0]);for(const pt of pts.slice(1))c.lineTo(...pt);c.closePath();c.fill();if(stroke){c.lineWidth=.85;c.strokeStyle=stroke;c.stroke();}}
 function deposit(x,y,s){
  c.save();c.translate(x,y);
  c.fillStyle="#15182399";c.beginPath();c.ellipse(0,3,22,10,0,0,Math.PI*2);c.fill();
  if(s.phase==="spent"){
   if(s.kind==="shelter"){polygon("#413b35",[[-18,4],[12,-7],[15,-4],[-14,7]],"#27282e");polygon("#685747",[[-15,-4],[8,6],[12,3],[-13,-7]],"#342b27");}else for(let i=0;i<6;i++){const a=i*2.39,bx=Math.cos(a)*(10+i*2),by=Math.sin(a)*(4+i*.7);polygon(i%2?"#667887":"#3f505c",[[bx-5,by],[bx-2,by-5],[bx+4,by-2],[bx+5,by+3],[bx,by+5]],"#27313c");}
   if(time-s.spentAt<.8){c.globalAlpha=.6*(1-(time-s.spentAt)/.8);c.fillStyle="#c1d6dc";c.beginPath();c.ellipse(0,-16,48,20,0,0,Math.PI*2);c.fill();}
   c.restore();return;
  }
  if(s.kind==="shelter"){
   // Timber mine prop rather than a second glowing collectible.
   polygon("#27272d",[[-18,4],[-14,-35],[-9,-39],[-5,3]],"#14171c");
   polygon("#8b7962",[[-13,-34],[-9,-36],[-6,1],[-10,1]],"#48423b");
   polygon("#27272d",[[6,2],[9,-39],[14,-36],[18,4]],"#14171c");
   polygon("#8b7962",[[11,-34],[13,-34],[16,1],[12,0]],"#48423b");
   polygon("#514c4c",[[-18,-38],[-12,-46],[13,-45],[19,-37],[10,-33],[-10,-33]],"#303039");
   polygon("#807d77",[[-13,-42],[11,-42],[14,-38],[-16,-39]],"#38363c");
   c.fillStyle="#a5dce3";c.fillRect(-2,-39,4,4);
  }else{
   const pulse=.5+.5*Math.sin(anim*(s.phase==="warning"?11:2));
   for(const [a,b,size] of [[-13,1,.6],[10,2,.75],[0,0,1]]){
    c.save();c.translate(a,b);c.scale(size,size);
    polygon("#273e56",[[-9,2],[-12,-23],[-3,-46],[8,-35],[12,-12],[9,1]],"#141d2e");
    polygon("#557b98",[[-9,2],[-12,-23],[-3,-46],[1,-28],[-1,-5]],"#355369");
    polygon("#89bdcb",[[-3,-46],[8,-35],[4,-17],[1,-28]],"#355369");
    polygon("#456783",[[1,-28],[4,-17],[12,-12],[9,1],[-1,-5]],"#334c63");
    c.strokeStyle=s.phase==="warning"?"#ffe5bf":"#a8d7dc";c.globalAlpha=s.phase==="warning"?.8+pulse*.2:.65;c.lineWidth=s.phase==="warning"?2:1;
    c.beginPath();c.moveTo(-2,-39);c.lineTo(1,-29);c.lineTo(-3,-21);c.lineTo(3,-14);c.lineTo(0,-6);c.stroke();c.restore();
   }
   if(s.phase==="warning")glow(x,y-17,35+18*pulse,"#ffbf8b");
  }
  c.restore();
 }
 function draw(){
  if(!active())return;
  for(const s of sites){
   const x=X(s.x),y=Y(s.y);if(x<-100||x>W+100||y<-100||y>H+100)continue;
   if(s.phase==="warning"){
    c.save();c.fillStyle="#edb36f";c.globalAlpha=.14+.08*Math.sin(anim*9);c.beginPath();c.ellipse(x,y,radius,radius*.72,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.95;c.strokeStyle="#f1c48b";c.lineWidth=2;c.stroke();
    c.lineWidth=4;c.beginPath();c.ellipse(x,y,radius,radius*.72,0,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(1-(s.impactAt-time)/delay,0,1));c.stroke();c.restore();
   }else if(s.phase==="intact"&&s.kind==="shelter"){
    c.save();c.strokeStyle="#8ed0d8";c.lineWidth=1.7;c.globalAlpha=.65;c.beginPath();c.ellipse(x,y,span,span*.72,0,0,Math.PI*2);c.stroke();c.restore();
   }
   deposit(x,y,s);
   if(s.phase!=="spent"){
    c.save();c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle=s.phase==="warning"?"#ffd6a2":s.kind==="shelter"?"#b4e1e6":"#b3c5cf";
    c.fillText(s.phase==="warning"?"ОБВАЛ · "+Math.max(0,s.impactAt-time).toFixed(1)+"с":s.kind==="shelter"?"УКРЫТИЕ · 1 УДАР":"ХРУПКИЙ КРИСТАЛЛ",x,y-52);c.restore();
   }
  }
 }
 GameEvents.on("run:beforeStart",clear);
 GameEvents.on("guardian:arena",begin);
 // Existing guardian announcement is followed by a concise native toast
 // once the first real crack occurs (no new panel or permanent HUD).
 return Object.freeze({active,zone,protect,tick,draw,points:()=>sites.map(s=>({...s})),route:()=>route,radius,delay});
})();
