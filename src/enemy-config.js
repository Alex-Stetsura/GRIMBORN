// GRIMBORN | enemy-config
const EnemyTypes = (()=>{
 const defs=new Map();
 const custom=[];
 const builtins=[ [27,25,8],[18,38,6],[46,33,12],[85,17,15],null,[58,14,7],[72,12,8] ];
 const bossNames=["КОСТЯНОЙ МАРШАЛ","ПРИЗРАЧНЫЙ АББАТ","ПЕПЕЛЬНЫЙ ПАЛАЧ","ПАДШИЙ МАРШАЛ","ЛЕСНОЙ МУЧЕНИК","БАГРОВЫЙ СТРЕЛОК","МАГ ПЕЧАТЕЙ"];
 builtins.forEach((v,i)=>defs.set(i,{stats:t=>v||[1200+t*2,22,24],boss:[0,1,2,3,5,6].includes(i),bossName:bossNames[i]}));
 defs.set(7,{stats:()=>[1900,18,18]});
 defs.get(5).move=(e,dt,n,vx,vy)=>{
  // Ranged bosses must expose themselves to melee between telegraphs. On
  // every difficulty, ranged bosses close to within the barbarian
  // melee reach; regular archers keep their original ranged behavior.
  const bp=balanceProfile(),close=e.big?bp.bossGap:245,retreat=e.big?bp.bossRetreat:155;
  if(n>close){e.x+=vx*e.speed*dt;e.y+=vy*e.speed*dt;}
  else if(n<retreat){e.x-=vx*e.speed*.72*dt;e.y-=vy*e.speed*.72*dt;}
  e.shootCD-=dt;
  if(e.shootWarn>0){
   e.shootWarn-=dt;
   if(e.shootWarn<=0){
    const dx=(e.shotTX??p.x)-e.x,dy=(e.shotTY??p.y)-e.y,len=Math.hypot(dx,dy)||1;
    addEnemyShot({x:e.x,y:e.y,vx:dx/len*142,vy:dy/len*142,life:3.1,damage:7*diff[level][2],sourceType:e.type,sourceBig:e.big,sourceX:e.x,sourceY:e.y,kind:"ranged"});
    e.shootCD=bp.arrowGap;e.attackAnim=.32;e.attackKind="ranged";e.attackTX=e.x+dx;e.attackTY=e.y+dy;GameEvents.emit("enemy:attack",e);
   }
  }else if(e.shootCD<=0&&n<440){
   e.shootWarn=bp.arrowWarn;
   e.shotTX=p.x;e.shotTY=p.y;
  }
 };
 defs.get(6).move=(e,dt,n,vx,vy)=>{
  const bp=balanceProfile(),retreat=e.big?bp.guardRetreat:165,close=e.big?bp.bossGap:215;
  if(n<retreat){e.x-=vx*e.speed*.72*dt;e.y-=vy*e.speed*.72*dt;}
  else if(n>close){e.x+=vx*e.speed*.38*dt;e.y+=vy*e.speed*.38*dt;}
 };
 return Object.freeze({
  register(id,def){if(!Number.isInteger(id)||id<8||defs.has(id)||typeof def.stats!=="function")throw Error("Invalid enemy: "+id);const entry={...def};defs.set(id,entry);custom.push([id,entry]);},
  get(id){return defs.get(id);},
  bossPool(){return [...defs].filter(([,v])=>v.boss).map(([id])=>id);},
  chooseExtra(fallback,t){
   if(!custom.length)return fallback;
   const choices=custom.filter(([id,v])=>v.spawnChance>0&&t>=(v.minTime||0));
   if(!choices.length)return fallback;
   const roll=Math.random();let cumulative=0;
   for(const [id,v] of choices){cumulative+=v.spawnChance;if(roll<cumulative)return id;}
   return fallback;
  }
 });
})();
