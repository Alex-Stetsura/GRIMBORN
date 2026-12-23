// GRIMBORN | weapons
// Automatic attacks target the closest vulnerable enemy in range. Movement
// input is independent of targeting and remains available for running/dodging.
function aimAngle(target,origin=p){
 if(target){
  const dx=target.x-origin.x,dy=target.y-origin.y;
  if(Math.abs(dx)+Math.abs(dy)>.001)return Math.atan2(dy,dx);
 }
 return Math.atan2(p.dy||0,p.dx||0);
}
function autoTarget(origin=p,used=[],range=p.range){
 let best=null,blocked=null,bestDist=range*range,blockedDist=bestDist;
 for(const e of enemies){
  if(e.dead||used.includes(e))continue;
  const dx=e.x-origin.x,dy=e.y-origin.y,n=dx*dx+dy*dy;
  if(e.immortalBy&&!e.immortalBy.dead){
   if(n<blockedDist){blocked=e;blockedDist=n;}
  }else if(n<bestDist){best=e;bestDist=n;}
 }
 return best||blocked;
}
function castCue(kind,target,animate=true,options={}){
 const evolution=options.evolution??(kind==="fire"?p.evoFire:kind==="lightning"?p.evoBolt:kind==="blades"?p.evoBlades:kind==="multishot"?p.evoMulti:false);
 const origin=options.origin||{x:p.x,y:p.y};
 GameEvents.emit("weapon:cast",{kind,hero,evolution:!!evolution,origin,target:target?{x:target.x,y:target.y}:null,angle:options.angle??aimAngle(target,origin),radius:options.radius,baseKind:options.baseKind});
 if(animate)GameEvents.emit("player:shoot",{x:target?.x??p.x,y:target?.y??p.y,angle:options.angle??aimAngle(target,origin)});
}
function shoot(e,fire=false){
if(hero===0&&!fire){
 const angle=aimAngle(e),radius=level===0?124:112,halfArc=level===0?1.31:1.18;
 const targets=enemies.filter(o=>{
  if(o.dead)return false;
  const dx=o.x-p.x,dy=o.y-p.y,distance=Math.hypot(dx,dy);
  const delta=Math.atan2(Math.sin(Math.atan2(dy,dx)-angle),Math.cos(Math.atan2(dy,dx)-angle));
  return distance<=radius&&Math.abs(delta)<=halfArc;
 });
 for(const target of targets){hit(target,p.damage*(target.big ? 0.78 : 1),"melee");particle(target.x,target.y,"#d8a45c",4);}
 castCue("melee",e,true,{angle});return;
}
let angle=aimAngle(e);
let count=fire?p.fire:p.multi;

for(let i=0;i<count;i++){
 let a=angle+(i-(count-1)/2)*.17;
 const kind=fire?"fire":hero===3?"bat":hero===2?"arrow":"magic";
 const castKind=!fire&&count>1?"multishot":kind;
 addShot({castKind,evolution:fire?p.evoFire:p.evoMulti,x:p.x,y:p.y,vx:Math.cos(a)*p.projectileSpeed*(hero===3?1.12:1),vy:Math.sin(a)*p.projectileSpeed*(hero===3?1.12:1),life:1.4,fire,damage:p.damage*(fire?(p.evoFire?1.8:1.35):(p.evoMulti?1.35:1))*(hero===3?1.08:1),pierce:p.evoMulti?2:1,hitTargets:[],kind});
}
const baseKind=fire?"fire":hero===3?"bat":hero===2?"arrow":"magic";
castCue(!fire&&count>1?"multishot":baseKind,e,true,{baseKind,evolution:fire?p.evoFire:p.evoMulti,angle});
}

function lightning(){
let origin=p;
let used=[];

for(let i=0;i<p.bolt+1+(p.evoBolt?3:0);i++){
let e=autoTarget(origin,used);
if(!e)break;
if(i&&dist(e,origin)>(p.evoBolt?165:110))break;

addEffect({
x:origin.x,y:origin.y,
x2:e.x,y2:e.y,
bolt:true,life:.18,
vx:0,vy:0,color:"#80e8ff"
});

if(!i)castCue("lightning",e);
used.push(e);
hit(e,p.damage*(p.evoBolt?1.15:.85),"lightning",{evolution:p.evoBolt});
origin=e;
}
}

const weaponDefinitions=new Map();
function registerWeapon(id,def){
 if(!/^[a-z][a-zA-Z0-9]*$/.test(id)||weaponDefinitions.has(id)||typeof def.fire!=="function")throw Error("Invalid weapon: "+id);
 weaponDefinitions.set(id,Object.freeze({...def}));
}
function initializeRegisteredWeapons(player){
 for(const [id,def] of weaponDefinitions){
  if(!(id in player))player[id]=def.initialLevel||0;
  if(!(id+"CD" in player))player[id+"CD"]=0;
 }
}
  registerWeapon("spear", {targetRequired:true,fire:(target)=>{const a=aimAngle(target);addShot({x:p.x,y:p.y,vx:Math.cos(a)*p.projectileSpeed*1.35,vy:Math.sin(a)*p.projectileSpeed*1.35,life:1.9,damage:p.damage*(1+p.spear*.16),pierce:Math.min(7,2+p.spear),hitTargets:[],kind:"spear"});p.spearCD=Math.max(.65,2.4-p.spear*.18);castCue("spear",target);}});
  registerWeapon("poison", {targetRequired:true,fire:(target)=>{const a=aimAngle(target);addShot({x:p.x,y:p.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175,life:1.15,damage:p.damage*.48*(1+p.poison*.12),pierce:1,hitTargets:[],kind:"poison"});p.poisonCD=Math.max(1.7,4.2-p.poison*.3);castCue("poison",target);}});
  registerWeapon("ice", {targetRequired:true,fire:(target)=>{const a=aimAngle(target);addShot({x:p.x,y:p.y,vx:Math.cos(a)*145,vy:Math.sin(a)*145,life:1.35,damage:p.damage*.72*(1+p.ice*.12),pierce:1,hitTargets:[],kind:"ice"});p.iceCD=Math.max(1.4,3.8-p.ice*.28);castCue("ice",target);}});
  registerWeapon("gust", {targetRequired:true,fire:(target)=>{const radius=72+p.gust*9;for(const e of enemies){if(e.dead)continue;const vx=e.x-p.x,vy=e.y-p.y,n=Math.hypot(vx,vy)||1;if(n<radius){hit(e,p.damage*.22*(1+p.gust*.1),"gust");e.x+=vx/n*(52+p.gust*8);e.y+=vy/n*(52+p.gust*8);particle(e.x,e.y,"#a9c7d2",3);}}p.gustCD=Math.max(1.2,3.5-p.gust*.22);castCue("gust",target,true,{radius});}});
  registerWeapon("dragon", {targetRequired:false,fire:(target)=>{const dragonTarget=autoTarget();if(dragonTarget){const orbit=time*1.8,origin={x:p.x+Math.cos(orbit)*35,y:p.y+Math.sin(orbit)*25};const a=aimAngle(dragonTarget,origin);addShot({x:origin.x,y:origin.y,vx:Math.cos(a)*210,vy:Math.sin(a)*210,life:1.5,damage:p.damage*.65*(1+p.dragon*.18),pierce:1,hitTargets:[],kind:"dragon"});p.dragonCD=Math.max(.8,2.8-p.dragon*.22);castCue("dragon",dragonTarget,false,{origin,angle:a});}}});
function updateWeapons(dt){

p.cool-=dt;
p.fireCD-=dt;
p.boltCD-=dt;
// Cooldowns for active weapon definitions, in original order.
for(const id of weaponDefinitions.keys())p[id+"CD"]=Math.max(0,p[id+"CD"]-dt);

let target=autoTarget();
const basicTarget=hero===0?autoTarget(p,[],level===0?124:112):target;
if(basicTarget&&p.cool<=0){
shoot(basicTarget);
p.cool=p.rate;
}

if(target&&p.fire&&p.fireCD<=0){
shoot(target,true);
p.fireCD=1.6;
}

if(p.bolt&&p.boltCD<=0&&autoTarget()){lightning();p.boltCD=2;}
for(const [id,def] of weaponDefinitions){
 const chosen=id==="gust"?autoTarget(p,[],72+p.gust*9):target;
 if(p[id]&&p[id+"CD"]<=0&&(!def.targetRequired||chosen))def.fire(chosen);
}
}
function updateBladeHits(e,size){
if(e.bladeCD<=0){
for(let i=0;i<p.blades;i++){
let a=time*3+i*Math.PI*2/p.blades;
let orbit=p.evoBlades?56:43;
let x=p.x+Math.cos(a)*orbit;
let y=p.y+Math.sin(a)*orbit;
if(Math.hypot(e.x-x,e.y-y)<size+(p.evoBlades?12:6)){
hit(e,p.damage*(p.evoBlades?1.8:1.2),"melee",{castKind:"blades",evolution:p.evoBlades});
castCue("blades",e,false,{origin:{x,y},angle:a});
e.bladeCD=p.evoBlades ? .22 : .35;
break;
}
}
}
}
