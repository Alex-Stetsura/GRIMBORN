// Ash Fortress expedition: a real tower fires the exact existing siege bolt
// strip primitive, clipped by solid masonry. Locks break only on activation,
// never on a warning or a simulated player hit. No mob/reward stat changes.
const FortressArsenal=(()=>{
 const R=Object.freeze({range:205,warning:1.12,cooldown:3.25,retry:.55,chestGap:83,baitGap:143});
 const clear=(a,b,r=12)=>!LocationGeometry.firstBlock(4,a.x,a.y,b.x-a.x,b.y-a.y,r);
 function layout(cx,cy,need=1){
  const cell=LocationGeometry.cell(4,cx,cy),tower=cell.objects.find(o=>o.kind==="fortTower");
  if(!tower)return null;
  // Muzzle is just beyond the actual right face, not inside solid masonry.
  const source={x:tower.x+tower.w+8,y:tower.y+tower.h/2},chest={x:source.x+R.chestGap,y:source.y},bait={x:source.x+R.baitGap,y:source.y};
  if(LocationGeometry.blocked(4,source.x,source.y,1)||LocationGeometry.blocked(4,chest.x,chest.y,32)||LocationGeometry.blocked(4,bait.x,bait.y,12)||!clear(source,bait,1)||!clear(chest,bait))return null;
  const exits=[{x:bait.x,y:bait.y-61},{x:bait.x,y:bait.y+61}].filter(p=>!LocationGeometry.blocked(4,p.x,p.y,12)&&clear(bait,p));
  if(!exits.length)return null;
  return {...chest,source,bait,exits,need,lockHits:0,opened:false,openedAt:-1,breached:false,breachedAt:-1,started:false,shots:0,shotHits:false,playerHit:false,cool:.6,warn:0,elapsed:0,duration:0,active:0,zones:[],wave:false};
 }
 function createSites(){
  const wanted=[[1,-1],[2,0],[2,1]],used=new Set(),sites=[];
  for(const [i,[cx,cy]] of wanted.entries()){
   let chosen;
   for(const [x,y] of [[cx,cy],[cx+1,cy],[cx,cy+1],[cx-1,cy],[cx,cy-1]]){const key=x+":"+y;if(used.has(key))continue;const q=layout(x,y,i===2?2:1);if(q){chosen=q;used.add(key);break;}}
   if(!chosen)return null;chosen.label=["Первый оружейный склад","Второй оружейный склад","Склад маршала"][i];sites.push(chosen);
  }
  return sites;
 }
 function plan(s,target){
  if(!OrdinaryAim.reachable(s.source,target,R.range,false))return [];
  return FortressSiege.clip("siegeBolt",NightRules.attack("siegeBolt",1,s.source,target,s.shots),s.source,4);
 }
 function begin(s){if(s.started||s.opened)return false;s.started=true;s.cool=.6;return true;}
 function advance(s,dt){
  const from=s.elapsed,to=Math.min(s.duration,from+dt);
  for(const q of s.zones){
   if(q.t>to||q.t+q.d<from)continue;
   if(!q.fired){q.fired=true;
    if(!s.shotHits&&!s.breached&&insideBossZone(q,s.x,s.y)&&clear(s.source,s,1)){
     s.shotHits=true;s.lockHits++;s.breached=s.lockHits>=s.need;
     if(s.breached)s.breachedAt=time;
     particle(s.x,s.y,"#d4ab72",12);
     toast(s.breached?"ЗАМОК РАЗБИТ · МОЖНО ОТКРЫТЬ":"ОДНА ЦЕПЬ ЛОПНУЛА · НУЖЕН ЕЩЁ ВЫСТРЕЛ");
     GameEvents.emit("expedition:arsenal-lock",{id:s.label,hit:s.lockHits,need:s.need});
    }
   }
   if(!s.playerHit&&p.hp>0&&insideBossZone(q,p.x,p.y)&&clear(s.source,p,1)){
    s.playerHit=true;const bp=balanceProfile(),base=NightRules.defs[26].stats[2];
    const damage=base*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35);
    takeDamage(damage,{sourceType:26,sourceTitle:"Осадная башня",attackTitle:"Выстрел башни",reviewWarned:true,kind:"night-siegeBolt",x:s.source.x,y:s.source.y});
   }
  }
  s.elapsed=to;s.active=Math.max(0,s.duration-to);
  if(s.active<=1e-8){s.active=0;s.zones=[];}
 }
 function update(s,dt){
  if(!s.started||s.opened||state!=="play")return false;
  if(s.active>0){advance(s,dt);return s.breached&&!s.active;}
  if(s.breached)return true;
  if(s.warn>0){
   if(OrdinaryAim.tracking(s.warn)){
    const zones=plan(s,p);if(!zones.length){s.warn=0;s.zones=[];s.cool=R.retry;return false;}s.zones=zones;
   }
   s.warn=Math.max(0,s.warn-dt);
   if(s.warn===0&&s.zones.length){s.shots++;s.elapsed=0;s.duration=Math.max(...s.zones.map(q=>q.t+q.d));s.active=s.duration;s.cool=R.cooldown;s.shotHits=s.playerHit=false;GameEvents.emit("expedition:arsenal-shot",{type:26,x:s.source.x,y:s.source.y,attackKind:"night-siegeBolt"});advance(s,0);}
   return false;
  }
  s.cool=Math.max(0,s.cool-dt);
  if(s.cool<=0){const zones=plan(s,p);if(zones.length){s.warn=R.warning;s.zones=zones;GameEvents.emit("expedition:arsenal-warning",{type:26,x:s.source.x,y:s.source.y,attackKind:"night-siegeBolt-warn"});}else s.cool=R.retry;}
  return false;
 }
 function status(s){
  if(s.breached)return "ЗАМОК РАЗБИТ · ОТКРОЙ СКЛАД";
  if(s.active>0)return "ВЫСТРЕЛ · УЙДИ С ЛИНИИ";
  if(s.warn>0&&!OrdinaryAim.tracking(s.warn))return "БАШНЯ ЦЕЛИТСЯ · ПРОЙДИ ПОПЕРЁК";
  return "ПОДСТАВЬ ЗАМОК ПОД ВЫСТРЕЛ · "+s.lockHits+"/"+s.need;
 }
 function draw(s){
  const x=X(s.x),y=Y(s.y);
  if(x>=-90&&x<=W+90&&y>=-90&&y<=H+90){
   const variant=s.opened?"open":s.lockHits>0?"broken":"locked";
   FortressArsenalArt.draw(c,variant,x,y,58);
   if(s.breached&&!s.opened){const f=Math.max(0,1-(time-s.breachedAt)/.35);if(f>0)glow(x,y-12,20*f,"#d6a86a",.13*f);}
  }
  if(s.warn>0||s.active>0){
   const o=s.source;glow(X(o.x),Y(o.y)-6,14,s.active?"#ffbb7a":"#d4aa73",.16);
   NightVisuals.warnings({type:26,x:o.x,y:o.y,big:false,nightWarn:s.warn,nightActive:s.active,nightElapsed:s.elapsed,nightZones:s.zones});
   // The existing authored bolt appears at the leading *active* strip, never
   // flies through the clipped endpoint; ground warning retains exact damage geometry.
   if(s.active>0){
    const q=s.zones.filter(z=>z.t<=s.elapsed&&s.elapsed<=z.t+z.d).at(-1);
    if(q){const f=Math.max(0,Math.min(1,(s.elapsed-q.t)/.07)),vx=Math.cos(q.a),vy=Math.sin(q.a),xx=q.x+vx*q.len*f,yy=q.y+vy*q.len*f;
     WeaponArtV2.projectile(c,{vx,vy},X(xx),Y(yy)-9,"arrow",false,false,anim);}
   }
  }
 }
 return Object.freeze({R,layout,createSites,begin,update,status,draw,plan});
})();
