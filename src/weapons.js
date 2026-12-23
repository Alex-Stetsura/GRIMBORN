// GRIMBORN | weapons
// Direction is the last nonzero movement input, including while stationary.
function aimAngle(){ return Math.atan2(p.dy||0,p.dx||0); }
function facingMatches(e,halfArc=1.18){
 const dx=e.x-p.x,dy=e.y-p.y;
 const n=Math.hypot(dx,dy);
 if(n<.001)return true;
 return (dx*(p.dx||0)+dy*(p.dy||0))/n >= Math.cos(halfArc);
}
function nearestAhead(halfArc=1.18){
 let best=null,range=p.range*p.range;
 for(const e of enemies){
  if(e.dead||!facingMatches(e,halfArc))continue;
  const dx=e.x-p.x,dy=e.y-p.y,n=dx*dx+dy*dy;
  if(n<range){range=n;best=e;}
 }
 return best;
}
function castCue(kind,target,animate=true){
 GameEvents.emit("weapon:cast",{kind,hero});
 if(animate)GameEvents.emit("player:shoot",target);
}
function shoot(e,fire=false){
if(hero===0&&!fire){
 const angle=aimAngle(),radius=level===0?124:112,halfArc=level===0?1.31:1.18;
 const targets=enemies.filter(o=>{
  if(o.dead)return false;
  const dx=o.x-p.x,dy=o.y-p.y,distance=Math.hypot(dx,dy);
  const delta=Math.atan2(Math.sin(Math.atan2(dy,dx)-angle),Math.cos(Math.atan2(dy,dx)-angle));
  return distance<=radius&&Math.abs(delta)<=halfArc;
 });
 for(const target of targets){hit(target,p.damage*(target.big ? 0.78 : 1),"melee");particle(target.x,target.y,"#d8a45c",4);}
 castCue("melee",e);return;
}
let angle=aimAngle();
let count=fire?p.fire:p.multi;

for(let i=0;i<count;i++){
 let a=angle+(i-(count-1)/2)*.17;
 const kind=fire?"fire":hero===3?"bat":hero===2?"arrow":"magic";
 addShot({x:p.x,y:p.y,vx:Math.cos(a)*p.projectileSpeed*(hero===3?1.12:1),vy:Math.sin(a)*p.projectileSpeed*(hero===3?1.12:1),life:1.4,fire,damage:p.damage*(fire?(p.evoFire?1.8:1.35):(p.evoMulti?1.35:1))*(hero===3?1.08:1),pierce:p.evoMulti?2:1,hitTargets:[],kind});
}
castCue(fire?"fire":hero===3?"bat":hero===2?"arrow":"magic",e);
}

function lightning(){
let origin=p;
let used=[];

for(let i=0;i<p.bolt+1+(p.evoBolt?3:0);i++){
let e=i?nearest(origin,used):nearestAhead();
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
hit(e,p.damage*(p.evoBolt?1.15:.85),"lightning");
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
  registerWeapon("spear", {targetRequired:true,fire:(target)=>{const a=aimAngle();addShot({x:p.x,y:p.y,vx:Math.cos(a)*p.projectileSpeed*1.35,vy:Math.sin(a)*p.projectileSpeed*1.35,life:1.9,damage:p.damage*(1+p.spear*.16),pierce:Math.min(7,2+p.spear),hitTargets:[],kind:"spear"});p.spearCD=Math.max(.65,2.4-p.spear*.18);castCue("spear",target);}});
  registerWeapon("poison", {targetRequired:true,fire:(target)=>{const a=aimAngle();addShot({x:p.x,y:p.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175,life:1.15,damage:p.damage*.48*(1+p.poison*.12),pierce:1,hitTargets:[],kind:"poison"});p.poisonCD=Math.max(1.7,4.2-p.poison*.3);castCue("poison",target);}});
  registerWeapon("ice", {targetRequired:true,fire:(target)=>{const a=aimAngle();addShot({x:p.x,y:p.y,vx:Math.cos(a)*145,vy:Math.sin(a)*145,life:1.35,damage:p.damage*.72*(1+p.ice*.12),pierce:1,hitTargets:[],kind:"ice"});p.iceCD=Math.max(1.4,3.8-p.ice*.28);castCue("ice",target);}});
  registerWeapon("gust", {targetRequired:true,fire:(target)=>{const radius=72+p.gust*9;for(const e of enemies){if(e.dead)continue;const vx=e.x-p.x,vy=e.y-p.y,n=Math.hypot(vx,vy)||1;if(n<radius){hit(e,p.damage*.22*(1+p.gust*.1),"gust");e.x+=vx/n*(52+p.gust*8);e.y+=vy/n*(52+p.gust*8);particle(e.x,e.y,"#a9c7d2",3);}}p.gustCD=Math.max(1.2,3.5-p.gust*.22);castCue("gust",target);}});
  registerWeapon("dragon", {targetRequired:false,fire:(target)=>{const dragonTarget=nearest();if(dragonTarget){const a=Math.atan2(dragonTarget.y-p.y,dragonTarget.x-p.x),orbit=time*1.8;addShot({x:p.x+Math.cos(orbit)*35,y:p.y+Math.sin(orbit)*25,vx:Math.cos(a)*210,vy:Math.sin(a)*210,life:1.5,damage:p.damage*.65*(1+p.dragon*.18),pierce:1,hitTargets:[],kind:"dragon"});p.dragonCD=Math.max(.8,2.8-p.dragon*.22);castCue("dragon",dragonTarget,false);}}});
function updateWeapons(dt){

p.cool-=dt;
p.fireCD-=dt;
p.boltCD-=dt;
// Cooldowns for active weapon definitions, in original order.
for(const id of weaponDefinitions.keys())p[id+"CD"]=Math.max(0,p[id+"CD"]-dt);

let target=nearest();
const aimTarget=level===0?nearestAhead(hero===0?1.31:.65):target;
if(aimTarget&&p.cool<=0&&(level!==0||hero!==0||dist(aimTarget,p)<=124)){
shoot(aimTarget);
p.cool=p.rate;
}

if(aimTarget&&p.fire&&p.fireCD<=0){
shoot(aimTarget,true);
p.fireCD=1.6;
}

if(p.bolt&&p.boltCD<=0&&nearestAhead()){lightning();p.boltCD=2;}
for(const [id,def] of weaponDefinitions){
 const chosen=level===0&&["spear","poison","ice"].includes(id)?aimTarget:target;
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
hit(e,p.damage*(p.evoBlades?1.8:1.2),"melee");
castCue("blades",e,false);
e.bladeCD=p.evoBlades ? .22 : .35;
break;
}
}
}
}
