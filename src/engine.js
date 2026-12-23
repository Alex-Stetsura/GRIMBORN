// GRIMBORN | engine
function update(dt){
if(state!=="play")return;

time+=dt;
if(level===2&&time>=1500&&!portal&&!portalMode){portal={x:p.x+Math.cos(Math.atan2(p.dy||0,p.dx||1)+Math.PI/2)*135,y:p.y+Math.sin(Math.atan2(p.dy||0,p.dx||1)+Math.PI/2)*135};toast("ПОРТАЛ ОТКРЫТ · КОШМАР");}
const currentMinute=Math.floor(time/60);
if(currentMinute>altarRollMinute){altarRollMinute=currentMinute;if(currentMinute>0&&!altar&&Math.random()<.09){const angle=rnd(0,Math.PI*2),radius=rnd(115,175);altar={x:p.x+Math.cos(angle)*radius,y:p.y+Math.sin(angle)*radius,used:false};toast("НАЙДЕН ЗОЛОТОЙ АЛТАРЬ");}}
if(portal){const nearPortal=dist(p,portal)<62;$("portalEnter").classList.toggle("hidden",!nearPortal);}
if(save.morbius&&!p.ultimateReady){p.ultimateCharge=(p.ultimateCharge||0)+dt;if(p.ultimateCharge>=120){p.ultimateCharge=120;p.ultimateReady=true;toast("СВИТОК МОРБИУСА ЗАРЯЖЕН");}}
const goldPerRun=[100,150,200][level]||100;
gold+=goldPerRun*(save.midas?1.4:1)*(portalMode?2:1)*dt/1800;
if(time>=600)award(9);
if(time>=1800){finish(true);return;}

updatePlayer(dt);
atlasTravel();
spawnCD-=dt;
if(!morbiusFight&&spawnCD<=0&&enemies.length<(level===0?Math.min(115,Math.floor(58+time/30)):130)){
spawn();
spawnCD=level===0?Math.max(.22,.83-time*.00068):Math.max(.12,.58-time*.0018);
}

if(time>=nextBoss&&!boss){
spawn(true);
// Never pile up several overdue waves immediately after a long boss fight.
nextBoss=level===0?time+180:nextBoss+180;
}
updateWeapons(dt);
if(state!=="play")return;
updateEnemies(dt);
if(state==="play")soundtrack.updateScene?.(dt);
updateEnemyShots(dt);
if(state!=="play")return;
updatePlayerShots(dt);

if(state!=="play")return;

for(let g of gems){
let n=dist(p,g);

if(n<p.magnet){
let f=Math.min(1,dt*10);
g.x+=(p.x-g.x)*f;
g.y+=(p.y-g.y)*f;
}

if(n<11){
p.xp+=g.value*(1+p.xpBonus);
g.used=true;
}
}

if(soulCache&&dist(p,soulCache)<23){
 const recovered=Math.max(0,Math.floor(soulCache.gold));save.gold+=recovered;
 save.pendingSoul=null;soulCache=null;store();toast("КАМЕНЬ ДУШИ: ВОЗВРАЩЕНО "+recovered+" ЗОЛОТА");
}
if(!morbiusEncounterDone&&!morbiusFight&&dist(p,morbiusPoint)<48)startMorbiusEncounter();
if(altar&&!altar.used&&dist(p,altar)<25){
altar.used=true;
p.hp=p.max;
p.damage*=1.15;
gold+=20*(save.midas?1.4:1)*(portalMode?2:1);
award(4);
particle(altar.x,altar.y,"#c481ff",30);
altar=null;
}

enemies=enemies.filter(e=>!e.dead);
recycleExpired(shots,shotPool);
recycleExpired(enemyShots,enemyShotPool);
gems=gems.filter(g=>!g.used&&dist(p,g)<900);

if(gems.length>350)gems.shift();

if(p.hp<=0){if(hero===2&&p.rangerReviveUsed<p.rangerRevives){p.rangerReviveUsed++;p.hp=Math.max(1,Math.round(p.max*.38));p.inv=2.2;particle(p.x,p.y,"#b6e7c8",34);toast("ВОСКРЕШЕНИЕ "+p.rangerReviveUsed+"/"+p.rangerRevives);}else{finish(false);return;}}

if(p.xp>=p.need){
p.xp-=p.need;
p.need=Math.floor(p.need*(level===0?1.075:1.1))+3;
if(level===0)p.hp=Math.min(p.max,p.hp+p.max*.04);
p.lv++;

if(p.lv>=10)award(3);

upgrade();
}

$("stats").textContent=
"LV "+p.lv+"  ♥ "+Math.ceil(p.hp)+
"  ☠ "+kills+"  🪙 "+Math.floor(gold)+(portalMode?"  ⛧ ПОРТАЛ ×2":"");

$("hp").style.width=clamp(p.hp/p.max*100,0,100)+"%";
$("xp").style.width=clamp(p.xp/p.need*100,0,100)+"%";

$("timer").textContent=clock(time);

$("boss").textContent=boss?(
 "☠ "+(boss.morbiusBoss?"МОРБИУС":boss.bossTitle||EnemyTypes.get(boss.type)?.bossName||"МУЧЕНИК")+
 (boss.wave&&!boss.morbiusBoss?" · ВОЛНА "+boss.wave:"")+
 " · ФАЗА "+(boss.phase||1)+" · "+Math.ceil(boss.hp/boss.max*100)+"%"+
 ((boss.warn>0||boss.mWarn>0)&&boss.specialName?" · "+boss.specialName:"")
):"";

$("dash").textContent=p.dash>0?p.dash.toFixed(1):"РЫВОК";
$("ultimate").classList.toggle("hidden",!save.morbius);
if(save.morbius)$("ultimate").textContent=p.ultimateReady?"МОРБИУС ✓":"МОРБИУС "+Math.max(0,Math.ceil(120-(p.ultimateCharge||0)))+"с";

$("skills").textContent=
"🔥 "+p.fire+(p.evoFire?"★":"")+" ⚡ "+p.bolt+(p.evoBolt?"★":"")+" 🌀 "+p.blades+(p.evoBlades?"★":"")+" 🏹 "+p.multi+(p.evoMulti?"★":"");
}

let last=performance.now();

function loop(now){
countFPS(now);

let dt=Math.min(.045,(now-last)/1000);
last=now;

const speedFactor=save.clock?2:1;
if(state==="play"||state==="menu")anim+=dt*speedFactor;
update(dt*speedFactor);
refreshAtlas(now);

if(state==="play"){
for(let f of fx){
f.x+=f.vx*dt;
f.y+=f.vy*dt;
f.life-=dt;
}

recycleExpired(fx,effectPool);

if(fx.length>250){const excess=fx.splice(0,fx.length-250);for(const f of excess)effectPool.release(f);}
}

c.save();

if(screenShake>0.1&&
state==="play"&&
window.gameSettings?.shake!==false){

 c.fillStyle="#080b12";
 c.fillRect(0,0,W,H);

 c.translate(
  Math.round((Math.random()-.5)*screenShake*2),
  Math.round((Math.random()-.5)*screenShake*2)
 );

 screenShake*=Math.exp(-14*dt);

}else{
 screenShake=0;
}

render();

c.restore();

requestAnimationFrame(loop);
}

main();
requestAnimationFrame(loop);
