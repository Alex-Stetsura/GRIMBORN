/* GRIMBORN online encounter simulation - pure fixed-step, authoritative.
 * Browser: first load src/location-geometry.js. Node: loads that same source.
 * Do not substitute the old geometric coop-arena: this uses original hero IDs,
 * base stats, attack arcs/projectiles, creature IDs and map obstacle rules.
 */
(function(root,factory){
 const geo=typeof module==="object"&&module.exports?
   require("node:vm").runInNewContext(require("node:fs").readFileSync(require("node:path").join(__dirname,"location-geometry.js"),"utf8")+";LocationGeometry"):
   (typeof LocationGeometry!=="undefined"?LocationGeometry:root.LocationGeometry);
 const api=factory(geo); if(typeof module==="object"&&module.exports)module.exports=api;else root.GrimbornCoopNative=api;
})(typeof globalThis==="object"?globalThis:this,function(G){
 "use strict";
 if(!G)throw Error("GRIMBORN original LocationGeometry required");
 const TICK_HZ=30,DT=1/TICK_HZ,TETHER=300,BOUND=900,MAX_TICKS=TICK_HZ*600,
 MAX_ENEMIES=28,MAX_SHOTS=80,MAX_HAZARDS=18,MAX_GEMS=40,REST_TICKS=TICK_HZ*8;
 const ZERO=Object.freeze({x:0,y:0,dash:false,upgrade:-1});
 const raw=[
 ["Варвар",175,25,72,.60,"#a45b35",125,"melee",.10,1.31],
 ["Некромант",110,33,78,.50,"#884db2",240,"magic",0,0],
 ["Охотница",125,20,91,.31,"#42845e",240,"arrow",0,0],
 ["Морбиус",132,24,80,.48,"#9d3e62",240,"bat",0,0],
 ["Берсерк",145,22,82,.43,"#d56b35",104,"melee",.04,1.12],
 ["Проклятый рыцарь",190,25,70,.63,"#588b72",138,"melee",.16,1.50],
 ["Ведьма",105,26,82,.50,"#9264bf",240,"hex",0,0],
 ["Заклинатель",105,26,79,.60,"#518fc2",240,"ashasArc",0,0],
 ["Арахнид",140,19,92,.45,"#688d59",98,"leinadClaw",0,1.12],
 ["Глашатай",145,23,76,.80,"#aa855c",108,"chapaEcho",0,Math.PI]];
 const HEROES=Object.freeze(raw.map((a,id)=>Object.freeze({id,name:a[0],hp:a[1],damage:a[2],speed:a[3],rate:a[4],color:a[5],range:a[6],kind:a[7],armor:a[8],arc:a[9]})));
 const UPGRADE_NAMES=Object.freeze(["Острая сталь · +18% урона","Боевой ритм · −12% интервал атаки","Живучесть · +16 HP и лечение"]);
 const MAPS=Object.freeze([
  Object.freeze({id:0,name:"Лес проклятых",waves:[38,56,66],duration:[58,70,78],bossType:0,bossTitle:"КОСТЯНОЙ МАРШАЛ"}),
  Object.freeze({id:1,name:"Пещера",waves:[40,58,68],duration:[62,72,82],bossType:8,bossTitle:"КАМЕННЫЙ ТРОЛЛЬ"})]);
 const DIFFICULTIES=Object.freeze([
  {hp:1,damage:.80,spawn:1,bossHp:1},{hp:1.26,damage:1.13,spawn:1.08,bossHp:1.22},{hp:1.55,damage:1.43,spawn:1.15,bossHp:1.50}].map(Object.freeze));
 const E=Object.freeze({
  0:[27,25,8,"Скелет"],1:[18,38,6,"Призрак"],2:[46,33,12,"Падальщик"],3:[85,17,15,"Падший рыцарь"],5:[58,14,7,"Лучник"],6:[72,12,8,"Маг печатей"],
  8:[41,43,9,"Пещерный тролль"],9:[27,49,5.5,"Кислотный слизень"],13:[45,43,8,"Каменный голем-метатель"],14:[33,64,6.5,"Горгулья"],15:[28,58,5.5,"Пещерный паук"],16:[35,60,7,"Слепой охотник"],17:[43,42,8,"Кристальный страж"],18:[37,42,5.5,"Грибной заразитель"],20:[46,44,5,"Шаман-целитель"]
 });
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const num=n=>typeof n==="number"&&Number.isFinite(n);
 const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const unit=(x,y)=>{const n=Math.hypot(x,y)||1;return [x/n,y/n];};
 const side=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 const live=p=>p.hp>0;
 const hostGuest=w=>[w.host,w.guest];
 const clear=(m,a,b,r=0)=>!G.firstBlock(m,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const inBounds=(x,y,r=12)=>Math.abs(x)<=BOUND-r&&Math.abs(y)<=BOUND-r;
 function random(w){w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0;return w.seed/4294967296;}
 function makeHero(id,x,y){
  const h=HEROES[id];return {x,y,hero:id,hp:h.hp,max:h.hp,damage:h.damage,rate:h.rate,speed:h.speed,armor:h.armor,
   dx:0,dy:1,moving:false,attack:0,aimX:x,aimY:y+24,inv:0,dash:0,dashTime:0,revive:0,cool:0,web:0,regen:0,
   lv:1,xp:0,need:8,pending:false,pendingCount:0,upgradeLatch:-1,upgrades:[0,0,0],kills:0};
 }
 function makeWorld(map=0,hostHero=0,guestHero=2,difficulty=0){
  if(!int(map,0,1)||!int(hostHero,0,9)||!int(guestHero,0,9)||!int(difficulty,0,2))throw Error("Invalid co-op world");
  return {version:2,map,difficulty,tick:0,phase:"fight",wave:1,waveTick:0,spawned:0,waveSpawned:0,killed:0,bossKilled:false,
   level:1,xp:0,need:8,nextSpawn:30,seed:(0x1234abcd^(map*13933+hostHero*8191+guestHero*347+difficulty*3563))>>>0,id:1,
   host:makeHero(hostHero,-48,0),guest:makeHero(guestHero,48,0),enemies:[],shots:[],gems:[],hazards:[]};
 }
 function setGuestHero(w,id){if(!int(id,0,9)||w.tick!==0)return w;w.guest=makeHero(id,w.guest.x,w.guest.y);return w;}
 function moveOk(v){return v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).every(k=>["x","y","dash","upgrade"].includes(k))&&int(v.x,-1,1)&&int(v.y,-1,1)&&(v.dash===undefined||typeof v.dash==="boolean")&&(v.upgrade===undefined||int(v.upgrade,-1,2));}
 function heroOk(p){
  return p&&int(p.hero,0,9)&&num(p.x)&&num(p.y)&&inBounds(p.x,p.y)&&num(p.hp)&&p.hp>=0&&p.hp<=p.max+.001&&num(p.max)&&p.max>=90&&p.max<=500&&
  num(p.damage)&&p.damage>0&&p.damage<2500&&num(p.rate)&&p.rate>=.15&&p.rate<=1&&num(p.speed)&&p.speed>=65&&p.speed<=100&&num(p.armor)&&p.armor>=0&&p.armor<=.3&&
  num(p.dx)&&num(p.dy)&&Math.hypot(p.dx,p.dy)<=1.0001&&typeof p.moving==="boolean"&&num(p.attack)&&p.attack>=0&&p.attack<=.35&&num(p.aimX)&&num(p.aimY)&&num(p.inv)&&p.inv>=0&&p.inv<=2.1&&num(p.dash)&&p.dash>=0&&p.dash<=3.1&&num(p.dashTime)&&p.dashTime>=0&&p.dashTime<=.24&&num(p.revive)&&p.revive>=0&&p.revive<=2.5&&num(p.cool)&&p.cool>=0&&p.cool<=1&&num(p.web)&&p.web>=0&&p.web<=1.1&&
  int(p.lv,1,31)&&num(p.xp)&&p.xp>=0&&num(p.need)&&p.need>0&&typeof p.pending==="boolean"&&int(p.pendingCount,0,30)&&int(p.upgradeLatch,-1,2)&&Array.isArray(p.upgrades)&&p.upgrades.length===3&&p.upgrades.every(x=>int(x,0,30))&&int(p.kills,0,200);
 }
 function worldOk(w){
  if(!(w&&w.version===2&&int(w.map,0,1)&&int(w.difficulty,0,2)&&int(w.tick,0,MAX_TICKS)&&["fight","rest","won","lost"].includes(w.phase)&&int(w.wave,1,3)&&int(w.waveTick,0,MAX_TICKS)&&heroOk(w.host)&&heroOk(w.guest)&&dist(w.host,w.guest)<=TETHER+.001&&int(w.spawned,0,180)&&int(w.killed,0,w.spawned)&&int(w.waveSpawned,0,85)&&typeof w.bossKilled==="boolean"&&int(w.level,1,31)&&num(w.xp)&&w.xp>=0&&num(w.need)&&w.need>0&&int(w.id,1,100000000)&&int(w.seed,0,4294967295)&&int(w.nextSpawn,0,MAX_TICKS)))return false;
  const point=e=>e&&int(e.id,1,100000000)&&num(e.x)&&num(e.y)&&Math.abs(e.x)<=BOUND+40&&Math.abs(e.y)<=BOUND+40;
  return Array.isArray(w.enemies)&&w.enemies.length<=MAX_ENEMIES&&w.enemies.every(e=>point(e)&&Object.hasOwn(E,e.type)&&num(e.hp)&&e.hp>0&&num(e.max)&&e.hp<=e.max+.001&&typeof e.big==="boolean"&&int(e.phase,1,3)&&num(e.warn)&&e.warn>=0&&num(e.attackAnim)&&e.attackAnim>=0&&num(e.speed)&&e.speed>=0&&num(e.damage)&&e.damage>=0)&&
    Array.isArray(w.shots)&&w.shots.length<=MAX_SHOTS&&w.shots.every(s=>point(s)&&num(s.vx)&&num(s.vy)&&num(s.life)&&s.life>0&&typeof s.kind==="string"&&int(s.owner,-1,1))&&
    Array.isArray(w.gems)&&w.gems.length<=MAX_GEMS&&w.gems.every(g=>point(g)&&num(g.value)&&g.value>0)&&
    Array.isArray(w.hazards)&&w.hazards.length<=MAX_HAZARDS&&w.hazards.every(h=>point(h)&&typeof h.kind==="string"&&num(h.r)&&h.r>0&&num(h.warn)&&h.warn>=0&&num(h.life)&&h.life>=0);
 }
 function copy(w){return {...w,host:{...w.host,upgrades:w.host.upgrades.slice()},guest:{...w.guest,upgrades:w.guest.upgrades.slice()},
  enemies:w.enemies.map(e=>({...e,route:e.route?.map(q=>({...q}))||[]})),shots:w.shots.map(s=>({...s,hitIds:s.hitIds?.slice()||[]})),gems:w.gems.map(e=>({...e})),hazards:w.hazards.map(e=>({...e,hitIds:e.hitIds?.slice()||[]}))};}
 function moveEntity(m,p,dx,dy,r=12,fly=false){
  if(fly){p.x+=dx;p.y+=dy;} else G.move(m,p,dx,dy,r);
  p.x=clamp(p.x,-BOUND+r,BOUND-r);p.y=clamp(p.y,-BOUND+r,BOUND-r);
 }
 function tickPlayer(w,p,input){
  p.cool=Math.max(0,p.cool-DT);p.inv=Math.max(0,p.inv-DT);p.attack=Math.max(0,p.attack-DT);p.dash=Math.max(0,p.dash-DT);p.web=Math.max(0,p.web-DT);
  if(!live(p)){p.moving=false;p.dashTime=0;return}
  const choice=input.upgrade??-1,lastChoice=p.upgradeLatch;p.upgradeLatch=choice;if(choice>=0&&choice!==lastChoice&&p.pendingCount>0){
   p.pendingCount--;p.pending=!!p.pendingCount;p.upgrades[choice]++;
   if(choice===0)p.damage*=1.18;
   if(choice===1)p.rate=Math.max(.15,p.rate*.88);
   if(choice===2){p.max=Math.min(500,p.max+16);p.hp=Math.min(p.max,p.hp+28);}
  }
  if(input.x||input.y){[p.dx,p.dy]=unit(input.x,input.y);}
  if(input.dash&&p.dash<=0){p.dash=3;p.dashTime=.22;p.inv=Math.max(p.inv,.24);}
  const bursting=p.dashTime>0,active=bursting||input.x||input.y,mult=bursting?3.5:(p.web>0?.70:1);
  p.moving=!!active;
  p.dashTime=Math.max(0,p.dashTime-DT);
  if(active)moveEntity(w.map,p,p.dx*p.speed*mult*DT,p.dy*p.speed*mult*DT);
 }
 function keepTogether(w,a,b,oldA,oldB){
  if(dist(a,b)<=TETHER)return;
  // Move both through geometry with a shared fractional step. No projection
  // teleport: each trial follows the same original collision/slide function.
  let lo=0,hi=1,bestA=oldA,bestB=oldB;
  const da={x:a.x-oldA.x,y:a.y-oldA.y},db={x:b.x-oldB.x,y:b.y-oldB.y};
  for(let i=0;i<15;i++){
   const f=(lo+hi)/2,aa={...oldA},bb={...oldB};moveEntity(w.map,aa,da.x*f,da.y*f);moveEntity(w.map,bb,db.x*f,db.y*f);
   if(dist(aa,bb)<=TETHER){lo=f;bestA=aa;bestB=bb;}else hi=f;
  }
  // Also let a converging partner move the full step where legal, even if the
  // other is trying to flee at the tether. Nearest legal correction stays local.
  for(const [p,q,old,delta] of [[bestA,bestB,oldA,da],[bestB,bestA,oldB,db]]){
   const f={...old};moveEntity(w.map,f,delta.x,delta.y);
   if(dist(f,q)<=TETHER){p.x=f.x;p.y=f.y;}
  }
  a.x=bestA.x;a.y=bestA.y;b.x=bestB.x;b.y=bestB.y;
 }
 function hurt(p,damage){
  if(!live(p)||p.inv>0||damage<=0)return false;
  p.hp=Math.max(0,p.hp-damage*(1-p.armor));p.inv=.48;if(!live(p)){p.attack=0;p.dashTime=0;p.revive=0;}return true;
 }
 function strike(w,e,damage,owner){
  if(e.hp<=0||(e.type===1&&!e.big&&e.ghostPhase>0))return false;
  e.hp=Math.max(0,e.hp-damage);e.hit=.14;
  if(e.hp<=0){w.killed++;if(e.big){w.bossKilled=true;}if(owner>=0)hostGuest(w)[owner].kills++;
   const value=e.big?12:e.type===3||e.type===8||e.type===17?3:2;
   if(w.gems.length<MAX_GEMS)w.gems.push({id:w.id++,x:e.x,y:e.y,value});else w.xp+=value;
  }
  return true;
 }
 function addShot(w,owner,origin,angle,damage,kind,speed=195,life=1.5,pierce=1){
  if(w.shots.length>=MAX_SHOTS)return;
  w.shots.push({id:w.id++,owner,x:origin.x,y:origin.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,kind,damage,life,pierce,hitIds:[]});
 }
 function targetEnemy(w,p){
  let best=null,near=HEROES[p.hero].range;
  for(const e of w.enemies){if(e.hp<=0||e.ghostPhase>0&&!e.big)continue;const d=dist(e,p);if(d<=near&&clear(w.map,p,e)){near=d;best=e;}}
  return best;
 }
 function cast(w,p,owner){
  if(!live(p)||p.cool>0)return;
  const target=targetEnemy(w,p);if(!target)return;
  const d=HEROES[p.hero],angle=Math.atan2(target.y-p.y,target.x-p.x);
  p.aimX=target.x;p.aimY=target.y;p.attack=.30;p.cool=p.rate;
  const damage=p.damage*(random(w)<.08?2:1);
  if(d.arc>0){
   for(const e of w.enemies){if(e.hp<=0||dist(p,e)>d.range||!clear(w.map,p,e))continue;
    if(Math.abs(side(Math.atan2(e.y-p.y,e.x-p.x),angle))<=d.arc){
     const n=damage*(p.hero===4?1+.25*(1-p.hp/p.max):p.hero===9?.86:1)*(e.big?.90:1);
     if(strike(w,e,n,owner)&&p.hero===8&&e.hp>0)e.slow=.75;
    }
   }
  }else if(p.hero===7){
   for(const hand of [-1,1]){
    const q={x:p.x-Math.sin(angle)*hand*8,y:p.y+Math.cos(angle)*hand*8};
    addShot(w,owner,G.blocked(w.map,q.x,q.y,1)?p:q,angle,damage*.55,"ashasArc");
   }
  }else addShot(w,owner,p,angle,damage*(p.hero===3?1.08:1),d.kind,p.hero===3?220:195);
 }
 function moveShots(w){
  const players=hostGuest(w);
  for(const s of w.shots){
   s.life-=DT;if(s.life<=0)continue;
   const ox=s.x,oy=s.y,dx=s.vx*DT,dy=s.vy*DT,wall=G.firstBlock(w.map,ox,oy,dx,dy,1);
   const max=wall?Math.max(0,wall.t-.0001):1,dx2=dx*max,dy2=dy*max,n=dx2*dx2+dy2*dy2||1;
   let hits=[];const group=s.owner>=0?w.enemies:players;
   group.forEach((e,i)=>{
    const id=s.owner>=0?e.id:i;if(e.hp<=0||s.hitIds.includes(id))return;
    if(s.owner>=0&&e.ghostPhase>0&&!e.big)return;
    const t=clamp(((e.x-ox)*dx2+(e.y-oy)*dy2)/n,0,1),rad=s.owner<0?14:e.big?24:12;
    if(Math.hypot(e.x-ox-dx2*t,e.y-oy-dy2*t)<=rad)hits.push({e,id,t});
   });
   hits.sort((a,b)=>a.t-b.t);
   for(const h of hits){if(s.owner>=0){strike(w,h.e,s.damage,s.owner);if(s.kind==="hex"&&h.e.hp>0)h.e.slow=.60;}else hurt(h.e,s.damage);
    s.hitIds.push(h.id);if(--s.pierce<=0){s.life=0;break;}}
   s.x=ox+dx2;s.y=oy+dy2;
   if(wall||Math.abs(s.x)>BOUND+20||Math.abs(s.y)>BOUND+20)s.life=0;
  }
  w.shots=w.shots.filter(s=>s.life>0);
 }
 function addHazard(w,kind,x,y,r,warn,life,damage,tx=x,ty=y,src=-1){
  if(w.hazards.length>=MAX_HAZARDS)return;
  w.hazards.push({id:w.id++,kind,x,y,r,warn,life,damage,tx,ty,src,hitIds:[]});
 }
 function segmentDistance(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-dx*t,y-a.y-dy*t);}
 function tickHazards(w){
  const players=hostGuest(w);
  for(const q of w.hazards){
   if(q.warn>0){q.warn=Math.max(0,q.warn-DT);continue;}
   q.life-=DT;if(q.life<=0)continue;
   if(q.kind==="heal"){const e=w.enemies.find(e=>e.id===q.src&&e.hp>0);if(e&&q.hitIds.length===0){e.hp=Math.min(e.max,e.hp+e.max*.18);q.hitIds.push(e.id);}continue;}
   for(let i=0;i<2;i++){
    const p=players[i];if(!live(p)||q.hitIds.includes(i))continue;
    const hit=q.kind==="beam"||q.kind==="charge"?segmentDistance(p.x,p.y,{x:q.x,y:q.y},{x:q.tx,y:q.ty})<q.r:Math.hypot(p.x-q.x,p.y-q.y)<q.r;
    if(!hit||!clear(w.map,q,p))continue;
    if(q.kind==="web"){p.web=.85;q.hitIds.push(i);}else if(hurt(p,q.damage))q.hitIds.push(i);
   }
  }
  w.hazards=w.hazards.filter(q=>q.warn>0||q.life>0);
 }
 function pickMob(w){
  const pool=w.map===0?(w.wave===1?[0,0,0,1,1,0,2]:w.wave===2?[0,1,2,2,3,5,0,1]:[0,1,2,3,5,6,0,2,3]):
   w.wave===1?[8,9,8,9,8,13,14]:w.wave===2?[8,9,13,14,15,16,9,8]:[8,9,13,14,15,16,17,18,20,9,8];
  let type=pool[Math.floor(random(w)*pool.length)];
  if([5,13,17].includes(type)&&w.enemies.filter(e=>[5,13,17].includes(e.type)).length>=4)type=w.map===0?0:8;
  if([6,20].includes(type)&&w.enemies.some(e=>e.type===type))type=w.map===0?0:8;
  return type;
 }
 function spawn(w,big=false){
  if(w.enemies.length>=MAX_ENEMIES)return false;
  const players=hostGuest(w),mid={x:(players[0].x+players[1].x)/2,y:(players[0].y+players[1].y)/2};
  let pos=null;for(let i=0;i<20;i++){
   const angle=random(w)*Math.PI*2,r=(big?235:170)+random(w)*80,raw={x:clamp(mid.x+Math.cos(angle)*r,-BOUND+27,BOUND-27),y:clamp(mid.y+Math.sin(angle)*r,-BOUND+27,BOUND-27)};
   const q=G.free(w.map,raw.x,raw.y,big?24:11);
   if(inBounds(q.x,q.y,big?24:11)&&players.every(p=>dist(p,q)>100)&&w.enemies.every(e=>dist(e,q)>22)){pos=q;break;}
  }
  if(!pos)return false;
  const m=MAPS[w.map],type=big?m.bossType:pickMob(w),spec=E[type],tier=DIFFICULTIES[w.difficulty];
  const hp=big?(w.map===0?1550:1700)*tier.bossHp:spec[0]*(1+(w.wave-1)*.34)*(w.map===1?1.07:1)*tier.hp;
  const speed=big?(w.map===0?48:51):spec[1],damage=(big?(w.map===0?23:26):spec[2])*tier.damage*(1+(w.wave-1)*.13);
  w.enemies.push({id:w.id++,type,x:pos.x,y:pos.y,hp,max:hp,big,phase:1,damage,speed,hit:0,warn:0,attackAnim:0,cool:1.0+random(w),slow:0,
   aimX:pos.x,aimY:pos.y,tx:pos.x,ty:pos.y,attackKind:"",ghostPhase:0,phaseCD:2+random(w)*2,acidCD:0,bossTitle:big?m.bossTitle:""});
  w.spawned++;if(!big)w.waveSpawned++;return true;
 }
 function bossWarn(w,e,target){
  const phase=e.phase,kind=w.map===0?(phase===1?"bone":phase===2?"charge":"bone"):(phase===1?"slam":phase===2?"spore":"slam");
  e.warn=w.map===0?1.15:1.28;e.attackKind=kind;e.tx=target.x;e.ty=target.y;e.aimX=target.x;e.aimY=target.y;
  if(kind==="charge"){
   const [dx,dy]=unit(target.x-e.x,target.y-e.y);const tx=e.x+dx*180,ty=e.y+dy*180;
   addHazard(w,"charge",e.x,e.y,22,e.warn,.27,e.damage*1.35,tx,ty);
  }else if(kind==="spore"){
   for(let j=0;j<3;j++){const a=j*Math.PI*2/3;addHazard(w,"spore",target.x+Math.cos(a)*39,target.y+Math.sin(a)*39,32,e.warn,2.1,e.damage*.8);}
  }else{
   addHazard(w,kind,target.x,target.y,phase===3?60:43,e.warn,.30,e.damage*1.4);
   if(phase===3)addHazard(w,kind,e.x,e.y,48,e.warn+.38,.30,e.damage*1.2);
  }
  e.cool=phase===3?2.45:3.3;
 }
 function special(w,e,target){
  const d=dist(target,e),type=e.type;
  if(e.big){if(e.cool<=0&&d<=225){bossWarn(w,e,target);return true;}return false;}
  if(e.cool>0)return false;
  const angles=Math.atan2(target.y-e.y,target.x-e.x);
  const finalStragglers=w.waveSpawned>=MAPS[w.map].waves[w.wave-1]&&w.enemies.filter(o=>o.hp>0).length<=2;
  if([5,13,17].includes(type)&&d<(finalStragglers?75:220)&&clear(w.map,e,target)){
   const kind=type===5?"enemy-arrow":type===13?"enemy-rock":"enemy-beam";
   e.warn=type===5?.72:type===13?1.04:1.12;e.attackKind=kind;e.tx=target.x;e.ty=target.y;e.cool=type===5?3.1:4.7;
   addHazard(w,"aim",e.x,e.y,8,e.warn,.01,0,target.x,target.y,-1);
   return true;
  }
  if([8,14,15,16,18].includes(type)&&d<(type===8?84:145)){
   const kind=type===8?"slam":type===14||type===16?"charge":type===15?"web":"spore";
   e.warn=type===8?.9:1.0;e.attackKind=kind;e.tx=target.x;e.ty=target.y;e.cool=4.3;
   if(kind==="charge")addHazard(w,kind,e.x,e.y,18,e.warn,.32,e.damage*1.3,target.x,target.y);
   else addHazard(w,kind,target.x,target.y,kind==="slam"?34:31,e.warn,kind==="slam"?.30:2.4,kind==="web"?0:e.damage);
   return true;
  }
  if(type===20||type===6){
   let best=w.enemies.filter(o=>o.id!==e.id&&o.hp>0&&!o.big&&dist(o,e)<140&&o.hp<o.max*.72&&clear(w.map,e,o)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
   if(best){e.warn=1.15;e.cool=6;e.attackKind="heal";e.tx=best.x;e.ty=best.y;addHazard(w,"heal",best.x,best.y,16,e.warn,.4,0,e.x,e.y,best.id);return true;}
  }
  return false;
 }
 // Serialize route across Worker requests. Original LocationGeometry.steer
 // memo is a WeakMap keyed by the actor instance; immutable/JSON tick copies
 // cannot carry that memo. Use precisely its original collision-query slabs
 // and expanded-corner visibility graph with a small persisted corner list.
 function routeAround(w,e,goal,r,blocking){
  const inset=r+5,wall=blocking.o;
  const pts=[{x:e.x,y:e.y}];
  for(const o of G.query(w.map,wall.x-130,wall.y-130,wall.x+wall.w+130,wall.y+wall.h+130)){
   if(pts.length>24)break;
   for(const q of [{x:o.x-inset,y:o.y-inset},{x:o.x+o.w+inset,y:o.y-inset},{x:o.x-inset,y:o.y+o.h+inset},{x:o.x+o.w+inset,y:o.y+o.h+inset}])
    if(inBounds(q.x,q.y,r)&&!G.blocked(w.map,q.x,q.y,r))pts.push(q);
  }
  pts.push(goal);
  const N=pts.length,score=Array(N).fill(Infinity),prev=Array(N).fill(-1),seen=new Set();score[0]=0;
  for(let turn=0;turn<N;turn++){
   let at=-1;for(let i=0;i<N;i++)if(!seen.has(i)&&(at<0||score[i]<score[at]))at=i;
   if(at<0||!Number.isFinite(score[at]))break;seen.add(at);if(at===N-1)break;
   for(let j=1;j<N;j++)if(!seen.has(j)&&clear(w.map,pts[at],pts[j],r)){
    const cost=score[at]+dist(pts[at],pts[j]);if(cost<score[j]){score[j]=cost;prev[j]=at;}
   }
  }
  let end=N-1;
  if(prev[end]<0){let best=Infinity;for(let i=1;i<N-1;i++)if(prev[i]>=0){const value=dist(pts[i],goal)+score[i]*.25;if(value<best){best=value;end=i;}}}
  if(prev[end]<0)return [];
  const out=[];for(let i=end;i>0;i=prev[i])out.unshift(pts[i]);return out.slice(0,8);
 }
 function movePursuer(w,e,target,vx,vy,s,r){
  const goal=G.free(w.map,target.x,target.y,r),block=G.firstBlock(w.map,e.x,e.y,goal.x-e.x,goal.y-e.y,r);
  if(!block){e.route=[];moveEntity(w.map,e,vx*s,vy*s,r);return;}
  if(e.route?.length&&dist(e,e.route[0])<2.1)e.route.shift();
  if(!e.route?.length||!clear(w.map,e,e.route[0],r)){e.route=routeAround(w,e,goal,r,block);}
  const q=e.route?.[0];
  if(q){const d=dist(q,e),[dx,dy]=unit(q.x-e.x,q.y-e.y);moveEntity(w.map,e,dx*Math.min(d,s),dy*Math.min(d,s),r);}
  else G.steer(w.map,e,vx*s,vy*s,r,e.id%2?1:-1);
 }
 function tickEnemies(w){
  const players=hostGuest(w);
  for(const e of w.enemies){
   if(e.hp<=0)continue;e.hit=Math.max(0,e.hit-DT);e.attackAnim=Math.max(0,e.attackAnim-DT);e.cool=Math.max(0,e.cool-DT);e.slow=Math.max(0,e.slow-DT);e.acidCD=Math.max(0,e.acidCD-DT);
   if(e.big)e.phase=e.hp/e.max<.34?3:e.hp/e.max<.67?2:1;
   if(e.type===1&&!e.big){e.phaseCD-=DT;if(e.phaseCD<=0){e.ghostPhase=.36;e.phaseCD=4.7;}e.ghostPhase=Math.max(0,e.ghostPhase-DT);}
   const targets=players.filter(live).sort((a,b)=>dist(a,e)-dist(b,e));const target=targets[0];if(!target)continue;
   let n=dist(target,e);e.aimX=target.x;e.aimY=target.y;
   if(e.warn>0){
    e.warn=Math.max(0,e.warn-DT);
    if(e.warn<=0){
     e.attackAnim=.36;
     if(e.attackKind==="enemy-arrow"||e.attackKind==="enemy-rock"||e.attackKind==="enemy-beam"){
      const a=Math.atan2(e.ty-e.y,e.tx-e.x);if(e.attackKind==="enemy-beam")addHazard(w,"beam",e.x,e.y,9,0,.32,e.damage*1.15,e.x+Math.cos(a)*220,e.y+Math.sin(a)*220);else addShot(w,-1,e,a,e.damage,e.attackKind,e.attackKind==="enemy-rock"?128:142,2.4);
     }
    }
    continue;
   }
   if(special(w,e,target))continue;
   const [ux,uy]=unit(target.x-e.x,target.y-e.y),r=e.big?24:11,fly=e.type===1||e.type===14;
   let radial=1;
   if(!e.big&&[5,13,17].includes(e.type))radial=n>132?1:n<64?-.55:n<92?.2:0;
   if(!e.big&&[6,20].includes(e.type))radial=!w.enemies.some(o=>o!==e&&o.hp>0)?1:n>120?1:n<55?-.55:0;
   if(!clear(w.map,e,target)||w.waveSpawned>=MAPS[w.map].waves[w.wave-1]&&w.enemies.filter(o=>o.hp>0).length<=2)radial=1;
   let vx=ux*radial,vy=uy*radial;
   if(n<110){ // original anti-pile movement, capped local repulsion
    for(const o of w.enemies){if(o===e||o.hp<=0)continue;const d=dist(o,e);if(d>0&&d<21){vx+=(e.x-o.x)/d*(1-d/21)*.65;vy+=(e.y-o.y)/d*(1-d/21)*.65;}}
   }
   const norm=Math.max(1,Math.hypot(vx,vy)),s=e.speed*DT*(e.slow>0?.64:1)*(e.big&&e.phase===3?1.18:1);
   if(n>r+10||radial<0){
    // Use solo's deterministic obstacle steering; flying enemies avoid physical
    // walls only by explicitly flying over them, just like original ghosts.
    if(fly)moveEntity(w.map,e,vx/norm*s,vy/norm*s,r,true);
    else if(radial>0)movePursuer(w,e,target,vx/norm,vy/norm,s,r);else{e.route=[];moveEntity(w.map,e,vx/norm*s,vy/norm*s,r);}
   }
   if(e.type===9&&e.acidCD<=0&&n<150){e.acidCD=.95;addHazard(w,"acid",e.x,e.y,18,0,2.3,e.damage*.52);}
   n=dist(target,e);if(n<r+16&&e.cool<=0&&clear(w.map,e,target)){
    e.cool=e.big?.95:.85;e.attackAnim=.30;e.attackKind="contact";hurt(target,e.damage);
   }
  }
 }
 function levelUp(w){
  for(const g of w.gems){if(g.value<=0)continue;let p=hostGuest(w).filter(live).sort((a,b)=>dist(a,g)-dist(b,g))[0];if(!p)continue;
   const d=dist(g,p);if(d<18){w.xp+=g.value;g.value=0;}else if(d<80){const [dx,dy]=unit(p.x-g.x,p.y-g.y);g.x+=dx*Math.min(d,155*DT);g.y+=dy*Math.min(d,155*DT);}
  }
  w.gems=w.gems.filter(g=>g.value>0);
  while(w.xp>=w.need&&w.level<31){w.xp-=w.need;w.level++;w.need=Math.ceil(w.need*1.16+3);for(const p of hostGuest(w)){p.pendingCount++;p.pending=true;p.lv=w.level;}}
  for(const p of hostGuest(w)){p.xp=w.xp;p.need=w.need;}
 }
 function tickRevive(w){
  for(const [a,b] of [[w.host,w.guest],[w.guest,w.host]]){
   if(live(a)||!live(b)){a.revive=0;continue;}
   if(dist(a,b)<=45&&clear(w.map,a,b)){a.revive+=DT;if(a.revive>=2.50-1e-8){a.hp=a.max*.5;a.inv=2;a.revive=0;}}
   else a.revive=Math.max(0,a.revive-DT*2);
  }
 }
 function stepWorld(old,h=ZERO,g=ZERO){
  if(!moveOk(h)||!moveOk(g))throw Error("Bad co-op intent");
  if(old.phase==="won"||old.phase==="lost")return old;
  const w=copy(old);w.tick++;w.waveTick++;
  const oa={x:w.host.x,y:w.host.y},ob={x:w.guest.x,y:w.guest.y};
  tickPlayer(w,w.host,h);tickPlayer(w,w.guest,g);keepTogether(w,w.host,w.guest,oa,ob);
  tickRevive(w);
  if(w.phase==="fight"){
   const m=MAPS[w.map],total=m.waves[w.wave-1],sec=m.duration[w.wave-1],spawnEvery=Math.max(15,Math.floor(sec*TICK_HZ/total/DIFFICULTIES[w.difficulty].spawn));
   if(w.waveSpawned<total&&w.waveTick>=w.nextSpawn&&spawn(w)){if(w.waveSpawned<total&&w.enemies.length<MAX_ENEMIES)spawn(w);w.nextSpawn=w.waveTick+spawnEvery*2;}
   if(w.wave===3&&!w.bossKilled&&!w.enemies.some(e=>e.big)&&w.waveTick>=Math.ceil(sec*.62*TICK_HZ)&&w.enemies.length<MAX_ENEMIES)spawn(w,true);
   cast(w,w.host,0);cast(w,w.guest,1);moveShots(w);tickEnemies(w);tickHazards(w);
   w.enemies=w.enemies.filter(e=>e.hp>0);
   if(w.waveSpawned>=total&&!w.enemies.length&&(w.wave<3||w.bossKilled)){
    w.phase=w.wave===3?"won":"rest";w.waveTick=0;w.shots=[];w.hazards=[];
    if(w.phase==="rest")for(const p of hostGuest(w))if(live(p))p.hp=Math.min(p.max,p.hp+18);
   }
  }else if(w.phase==="rest"&&w.waveTick>=REST_TICKS){w.wave++;w.waveTick=0;w.waveSpawned=0;w.nextSpawn=30;w.phase="fight";}
  levelUp(w);
  if(!live(w.host)&&!live(w.guest)||w.tick>=MAX_TICKS&&w.phase!=="won")w.phase="lost";
  return w;
 }
 return Object.freeze({TICK_HZ,TETHER,BOUND,MAX_TICKS,MAX_ENEMIES,MAX_SHOTS,MAX_GEMS,MAX_HAZARDS,REST_TICKS,ZERO,HEROES,MAPS,DIFFICULTIES,UPGRADE_NAMES,makeWorld,setGuestHero,moveOk,stepWorld,worldOk,Geometry:G});
});
