// GRIMBORN | rare run-only elites. Clock tickets are consumed even on a missed
// spawn; retirement, portals and secret encounters cannot reroll a ticket.
const EliteAffixes=Object.freeze([
 Object.freeze({name:"ЖЕЛЕЗНАЯ КОЖА",color:"#e5c573",kind:"ward"}),
 Object.freeze({name:"КРОВАВЫЙ РАЗЛОМ",color:"#dd647b",kind:"rupture"}),
 Object.freeze({name:"МЕТКА ОХОТНИКА",color:"#8cddda",kind:"mark"})
]);
const EliteEnemies=(()=>{
 let nextAt=140,serial=0,loot=null;
 function reset(){nextAt=140;serial=0;loot=null;}
 function eligible(e){return !e.big&&!e.dead&&!e.encounterId&&!e.storyConsequence&&![6,20,24,28,32,36,40].includes(e.type);}
 function empower(e,index,rank){
  if(!eligible(e)||e.elite)return false;
  const def=EliteAffixes[index];if(!def)return false;
  e.elite={index,rank,cd:3.2,warning:null,wardUntil:0,flashUntil:0};
  e.hp*=rank===2?2.45:1.75;e.max*=rank===2?2.45:1.75;
  return true;
 }
 function onSpawn(e){
  if(time<nextAt)return;
  // No catch-up elite swarm after a long isolation.
  const ticket=Math.floor((time-nextAt)/160)+1;
  nextAt+=ticket*160;serial+=ticket;
  if(window.CampaignCoop?.active||time>=1800||morbiusFight||encounterActive()||(typeof RouteChoices!=="undefined"&&RouteChoices.active())||loot||!eligible(e)||enemies.some(o=>!o.dead&&o.elite))return;
  if(empower(e,(serial-1+map)%3,time>=900?2:1)){
   toast("✦ ЭЛИТА · "+EliteAffixes[e.elite.index].name);
   GameEvents.emit("elite:spawn",{enemy:e,rank:e.elite.rank,affix:EliteAffixes[e.elite.index].kind});
  }
 }
 function mitigation(e,damage){return e.elite&&e.elite.wardUntil>time?damage*(e.elite.rank===2?.55:.65):damage;}
 function tick(e,dt){
  const q=e.elite;if(!q||e.dead||morbiusFight||window.CampaignCoop?.active)return;
  if(e.frozen>0){q.warning=null;return;}
  const def=EliteAffixes[q.index];
  if(q.warning){
   const w=q.warning;
   // Ward is self-cast, but offensive affixes follow a reachable opponent
   // only through preparation. Keep the final .48s as a fixed ground sign.
   if(def.kind!=="ward"&&OrdinaryAim.tracking(w.left-dt)){
    const range=def.kind==="mark"?w.length:145;
    if(!OrdinaryAim.reachable(e,p,range)){q.warning=null;q.cd=OrdinaryAim.retry;return;}
    const dx=p.x-e.x,dy=p.y-e.y,len=Math.hypot(dx,dy)||1;
    w.ux=dx/len;w.uy=dy/len;
    if(def.kind==="rupture"){w.x=p.x;w.y=p.y;}else{w.x=e.x;w.y=e.y;}
   }
   q.warning.left-=dt;if(q.warning.left>0)return;
   q.warning=null;q.cd=q.rank===2?5:6.5;
   if(def.kind==="ward"){q.wardUntil=time+2.25;q.flashUntil=time+.27;}
   else {
    q.flashUntil=time+.25;q.last=w;
    const dx=p.x-w.x,dy=p.y-w.y;
    let hitPlayer;
    if(def.kind==="rupture")hitPlayer=Math.hypot(dx,dy)<=w.radius;
    else {const along=dx*w.ux+dy*w.uy,across=dx*w.uy-dy*w.ux;hitPlayer=along>=0&&along<=w.length&&Math.abs(across)<=w.width;}
    if(hitPlayer&&!LocationGeometry.firstBlock(map,w.x,w.y,dx,dy,0))takeDamage(e.damage*(q.rank===2?1.12:.9),{sourceType:e.type,sourceX:w.x,sourceY:w.y,sourceTitle:"Элита: "+def.name,kind:"elite-"+def.kind});
   }
   GameEvents.emit("enemy:attack",{...e,attackKind:"elite-"+def.kind});
   GameEvents.emit("elite:cast",{enemy:e,kind:def.kind,warning:w});
   return;
  }
  q.cd-=dt;if(q.cd>0||dist(e,p)>145||LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0))return;
  let x=e.x,y=e.y,dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)||1;
  const w={left:def.kind==="ward"?.8:1.05,max:def.kind==="ward"?.8:1.05,x,y,radius:36+(q.rank-1)*6,ux:dx/d,uy:dy/d,length:120,width:13};
  if(def.kind==="rupture"){w.x=p.x;w.y=p.y;}
  q.warning=w;
  GameEvents.emit("enemy:attack",{...e,attackKind:"elite-"+def.kind+"-warn"});
  GameEvents.emit("elite:warning",{enemy:e,kind:def.kind,warning:w});
 }
 function death(e){
  if(!e.elite||loot||morbiusFight||window.CampaignCoop?.active)return;
  const at=LocationGeometry.free(map,e.x,e.y,12),ang=Math.atan2(p.y-at.y,p.x-at.x)+Math.PI/2;
  const options=[{kind:"xp",...LocationGeometry.free(map,at.x+Math.cos(ang)*22,at.y+Math.sin(ang)*22,8)}];
  if(!challengeNoHeal())options.push({kind:"heal",...LocationGeometry.free(map,at.x-Math.cos(ang)*22,at.y-Math.sin(ang)*22,8)});
  // Degenerate geometry: move the heal token to a nearby alternate free cell.
  if(options.length===2&&dist(options[0],options[1])<24){
   for(let i=0;i<8;i++){const a=i*Math.PI/4,o=LocationGeometry.free(map,at.x+Math.cos(a)*38,at.y+Math.sin(a)*38,8);if(dist(options[0],o)>=24){Object.assign(options[1],o);break;}}
   if(dist(options[0],options[1])<24)options.pop();
  }
  loot={options,rank:e.elite.rank,until:time+35,availableAt:time+.65};
  toast("✦ ТРОФЕЙ ЭЛИТЫ · "+(options.length===1?"ОПЫТ":"ВЫБЕРИ ОПЫТ ИЛИ ЛЕЧЕНИЕ"));
 }
 function update(){
  if(!loot||morbiusFight||window.CampaignCoop?.active)return;
  if(time>=loot.until){loot=null;return;}
  if(time<loot.availableAt||state!=="play")return;
  const choice=loot.options.filter(o=>o.kind!=="heal"||!challengeNoHeal()).sort((a,b)=>dist(p,a)-dist(p,b))[0];
  if(!choice||dist(p,choice)>10)return;
  const rank=loot.rank;loot=null;
  if(choice.kind==="xp")p.xp+=rank===2?13:8;
  else p.hp=Math.min(p.max,p.hp+p.max*(rank===2?.10:.08));
  toast(choice.kind==="xp"?"✦ ТРОФЕЙ · ОПЫТ":"✦ ТРОФЕЙ · ЗДОРОВЬЕ");
  GameEvents.emit("elite:loot",{ownerId:"solo",kind:choice.kind,rank});
 }
 function drawEnemy(e,x,y){
  const q=e.elite;if(!q)return;const def=EliteAffixes[q.index],col=def.color;
  c.save();
  weaponEllipse(x,y+3,17,7,col,1.5);
  c.textAlign="center";c.font="bold 9px monospace";c.fillStyle="#111017";c.fillRect(x-9,y-55,18,11);
  c.fillStyle=col;c.fillText(q.rank===2?"◆◆":"◆",x,y-46);
  if(q.wardUntil>time){c.globalAlpha=.6;weaponEllipse(x,y-11,19,23,col,2);c.globalAlpha=1;}
  c.fillStyle="#151019";c.fillRect(x-54,y-70,108,11);c.fillStyle=col;c.fillText(def.name,x,y-62);
  c.restore();
 }
 function drawWarning(e){
  const q=e.elite;if(!q)return;const def=EliteAffixes[q.index],col=def.color;
  c.save();
  const w=q.warning||(q.flashUntil>time?q.last:null);
  if(w&&def.kind!=="ward"){
   const tracking=!!q.warning&&OrdinaryAim.tracking(w.left);
   const xx=X(w.x),yy=Y(w.y);c.globalAlpha=.23;
   if(def.kind==="rupture"){weaponEllipse(xx,yy,w.radius,w.radius*.72,col,1,true);c.globalAlpha=tracking?.60:.95;c.setLineDash(tracking?[4,3]:[]);weaponEllipse(xx,yy,w.radius,w.radius*.72,col,1.5);c.setLineDash([]);}
   else {const perpX=-w.uy*w.width,perpY=w.ux*w.width;
    const x1=w.x+perpX,y1=w.y+perpY,x2=w.x-perpX,y2=w.y-perpY,dx=w.ux*w.length,dy=w.uy*w.length;
    c.fillStyle=col;c.beginPath();c.moveTo(X(x1),Y(y1));c.lineTo(X(x1+dx),Y(y1+dy));c.lineTo(X(x2+dx),Y(y2+dy));c.lineTo(X(x2),Y(y2));c.closePath();c.fill();
    c.globalAlpha=tracking?.60:.95;c.strokeStyle=col;c.lineWidth=1.5;c.setLineDash(tracking?[4,3]:[]);c.stroke();c.setLineDash([]);
   }
   c.globalAlpha=1;
  }
  c.restore();
 }
 function drawLoot(){
  if(!loot||morbiusFight||window.CampaignCoop?.active)return;
  c.save();c.textAlign="center";c.font="bold 9px monospace";
  for(const o of loot.options){const x=X(o.x),y=Y(o.y),col=o.kind==="xp"?"#e8c273":"#8cddaf";if(x<-30||x>W+30||y<-30||y>H+30)continue;
   weaponEllipse(x,y+3,11,7,col,1.4);c.fillStyle=col;c.beginPath();c.moveTo(x,y-13+Math.sin(anim*4)*2);c.lineTo(x+6,y-5);c.lineTo(x,y+1);c.lineTo(x-6,y-5);c.closePath();c.fill();
   c.fillStyle="#19121c";c.fillRect(x-19,y-27,38,10);c.fillStyle=col;c.fillText(o.kind==="xp"?"ОПЫТ":"ЛЕЧЕНИЕ",x,y-19);
  }c.restore();
 }
 GameEvents.on("enemy:death",death);
 return Object.freeze({reset,onSpawn,tick,mitigation,update,drawEnemy,drawWarning,drawLoot,empower,loot:()=>loot,nextAt:()=>nextAt});
})();
