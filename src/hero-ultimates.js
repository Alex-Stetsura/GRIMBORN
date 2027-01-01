// GRIMBORN | scroll-granted hero ultimates.
// The existing save.morbius unlock is global, but ability state is per hero/run.
// Charge is credited from authoritative enemy deaths, not wall-clock seconds.
// No additional game loop; the host can later route an owner's effects and
// kill credit through the same simulation interfaces.
const HERO_ULTIMATE_KILLS=100;
const HeroUltimateDefs=Object.freeze([
 {id:"berserk",name:"Кровавая ярость",short:"ЯРОСТЬ",symbol:"⚒",color:"#e3a34e",duration:4,radius:104,interval:.48,description:"4 с вращается с секирами, поражая врагов вокруг. Дополнительное оружие продолжает работать."},
 {id:"fallen",name:"Восстание павших",short:"ПАВШИЕ",symbol:"☠",color:"#bca0f8",duration:8,description:"На 8 с призывает трёх павших воинов. Они самостоятельно выбирают врагов и атакуют."},
 {id:"arrowstorm",name:"Град стрел",short:"ГРАД СТРЕЛ",symbol:"➶",color:"#a8c987",duration:3.85,radius:30,interval:.8,description:"Четыре залпа стрел сверху по отмеченным врагам. Каждая стрела поражает небольшую область."},
 {id:"bats",name:"Рой ночи",short:"РОЙ НОЧИ",symbol:"☾",color:"#f181ae",duration:3.2,description:"Три расходящихся круга летучих мышей, наносящих урон на своём пути."},
 {id:"rampage",name:"Кровавый натиск",short:"НАТИСК",symbol:"⚔",color:"#fb684b",duration:4,radius:118,interval:.55,description:"До восьми волн двойных секир вокруг героя за 4 с; урон сильнее при низком здоровье."},
 {id:"bastion",name:"Могильный бастион",short:"БАСТИОН",symbol:"⛨",color:"#92ddba",duration:4,radius:146,interval:1,description:"Четыре ударные волны и 40% дополнительного снижения входящего урона на 4 с."},
 {id:"coven",name:"Лунный шабаш",short:"ШАБАШ",symbol:"☽",color:"#ce85ff",duration:4.2,radius:72,interval:1,description:"Четыре проклятия на земле вокруг ближайших врагов; каждый круг взрывается после короткого предвестника."},
 {id:"ashasStorm",name:"Прялка судеб",short:"НИТИ",symbol:"✧",color:"#79caff",duration:3.2,radius:145,interval:.8,description:"Шесть теней четырежды натягивают три пересекающиеся нити вокруг точки активации."},
 {id:"leinadPounce",name:"Паучий натиск",short:"НАТИСК",symbol:"✣",color:"#91bd75",duration:2.6,radius:120,interval:.52,description:"Пять стремительных атак когтями в сторону ближайшей цели."},
 {id:"chapaRoar",name:"Великий отзвук",short:"ОТЗВУК",symbol:"♪",color:"#e5c084",duration:3.1,radius:175,interval:1,description:"Четыре мощных крика, поражающих всех врагов вокруг."}
].map(Object.freeze));
function heroUltimateUnlocked(){return save.morbius||GuardianEcho.equal();}
function heroUltimateDef(){return HeroUltimateDefs[hero]||HeroUltimateDefs[0];}
function ultimateOwner(){return "solo";} // Local adapter; a future server supplies the actual owner ID.
function heroUltimateActive(){return p.ultimateState||null;}
function heroUltimateLocksBasic(){return ["berserk","rampage"].includes(p.ultimateState?.kind)&&time<p.ultimateState.ends;}
function creditHeroUltimateKill(enemy){
 if(!heroUltimateUnlocked()||state!=="play"||enemy?.killOwnerId!==ultimateOwner()||enemy.killedByUltimate||enemy.ultimateCreditGranted)return false;
 enemy.ultimateCreditGranted=true;
 const before=p.ultimateCharge||0;
 p.ultimateCharge=Math.min(HERO_ULTIMATE_KILLS,before+1);
 p.ultimateReady=p.ultimateCharge>=HERO_ULTIMATE_KILLS;
 if(p.ultimateReady&&before<HERO_ULTIMATE_KILLS)toast(heroUltimateDef().name.toUpperCase()+" · ГОТОВО");
 return true;
}
GameEvents.on("enemy:death",creditHeroUltimateKill);
function ultimateDamage(enemy,damage,kind,owner){
 if(!enemy||enemy.dead||ghostPhased(enemy))return false;
 hit(enemy,damage,kind,{ultimate:true,ownerId:owner});
 return true;
}
function ultimateTargets(origin,radius,except=[]){
 return enemies.filter(e=>!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead)&&!except.includes(e)&&dist(e,origin)<=radius)
 .sort((a,b)=>dist(a,origin)-dist(b,origin));
}
function ultimate(){
 if(state!=="play"||!heroUltimateUnlocked()||!p.ultimateReady||p.ultimateState)return false;
 const def=heroUltimateDef(),owner=ultimateOwner();
 p.ultimateCharge=0;p.ultimateReady=false;
 const u={hero,kind:def.id,owner,started:time,ends:time+def.duration,next:time,serial:0,damage:p.damage,allies:[],zones:[],bats:[],batWaveHits:[],pulses:[]};
 // Malkar’s fixed shades belong to the accepted activation point, before
 // the next player movement slice (including a dash) can move the hero.
 if(hero===7)u.centre={x:p.x,y:p.y};
 p.ultimateState=u;
 if(u.kind==="fallen"){
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;u.allies.push({id:i,...LocationGeometry.free(map,p.x+Math.cos(a)*38,p.y+Math.sin(a)*38,9),dx:1,dy:0,attackAt:time+.40+i*.15,attackEnd:0,spawned:time});}
 }
 GameEvents.emit("player:ultimate",{hero,kind:u.kind,owner,x:p.x,y:p.y});
 toast(def.name.toUpperCase());particle(p.x,p.y,def.color,16);refreshHeroUltimateUI();return true;
}
function ultimateCue(u,stage,x=p.x,y=p.y){GameEvents.emit("player:ultimate-step",{hero:u.hero,kind:u.kind,owner:u.owner,stage,x,y});}
function ultimatePulse(u,x,y,radius,kind){u.pulses.push({x,y,radius,kind,born:time,ends:time+.38});if(u.pulses.length>16)u.pulses.shift();}
function updateBerserk(u,def){
 if(time<u.ends&&time>=u.next){
  const targets=ultimateTargets(p,def.radius);
  for(const enemy of targets)if(!LocationGeometry.firstBlock(map,p.x,p.y,enemy.x-p.x,enemy.y-p.y,0))ultimateDamage(enemy,u.damage*.72*(enemy.big?.82:1),"melee",u.owner);
  ultimatePulse(u,p.x,p.y,def.radius,"axe");ultimateCue(u,"swing");
  u.serial++;u.next+=def.interval;
 }
}
function updateFallen(u,dt){
 const used=[];
 for(const a of u.allies){
  if(time>=u.ends)continue;
  const target=ultimateTargets(a,165,used)[0]||ultimateTargets(p,220,used)[0]||ultimateTargets(a,165)[0];
  const orbit=(time-u.started)*1.5+a.id*Math.PI*2/3,goal=target||{x:p.x+Math.cos(orbit)*40,y:p.y+Math.sin(orbit)*40};
  if(target)used.push(target);
  let dx=goal.x-a.x,dy=goal.y-a.y,n=Math.hypot(dx,dy)||1;
  if(n>4){a.dx=dx/n;a.dy=dy/n;}
  const desired=target?30:6;
  if(n>desired){const d=Math.min(n-desired,100*dt);LocationGeometry.steer(map,a,a.dx*d,a.dy*d,9);}
  // Summons cannot kite the player across the map; return within the aura.
  if(dist(a,p)>235){Object.assign(a,LocationGeometry.free(map,p.x+Math.cos(orbit)*40,p.y+Math.sin(orbit)*40,9));}
  if(target&&dist(a,target)<39&&!LocationGeometry.firstBlock(map,a.x,a.y,target.x-a.x,target.y-a.y,0)&&time>=a.attackAt){
   if(ultimateDamage(target,u.damage*.92*(target.big?.60:1),"magic",u.owner)){
    a.attackEnd=time+.24;a.tx=target.x;a.ty=target.y;ultimatePulse(u,target.x,target.y,16,"bone");ultimateCue(u,"summon-hit",a.x,a.y);
   }
   a.attackAt=time+.85;
  }
 }
}
function updateArrowstorm(u,def){
 if(time<u.ends&&time>=u.next&&u.serial<4){
  const volley=u.serial++,targets=ultimateTargets(p,235).filter(visibleSoloAim).slice(0,5),hits=new Set();
  for(const e of targets)u.zones.push({x:e.x,y:e.y,radius:def.radius,born:time,strikeAt:time+.45,ends:time+.77,volley,hits,hit:false});
  if(targets.length)ultimateCue(u,"volley");
  u.next+=def.interval;
 }
 for(const z of u.zones)if(!z.hit&&time>=z.strikeAt){z.hit=true;
  for(const e of ultimateTargets(z,z.radius)){if(z.hits.has(e))continue;z.hits.add(e);ultimateDamage(e,u.damage*1.6,"arrow",u.owner);}
  ultimateCue(u,"arrow-hit",z.x,z.y);particle(z.x,z.y,def.color,4);
 }
 u.zones=u.zones.filter(z=>time<z.ends);
}
function ultimateSegmentHit(x,y,nx,ny,e,radius){
 const dx=nx-x,dy=ny-y,len=dx*dx+dy*dy||1;
 const t=clamp(((e.x-x)*dx+(e.y-y)*dy)/len,0,1);
 return Math.hypot(e.x-x-dx*t,e.y-y-dy*t)<=radius;
}
function updateBats(u,dt){
 if(time<u.ends&&time>=u.next&&u.serial<3){
  const volley=u.serial++;u.batWaveHits[volley]=new Map();
  for(let i=0;i<16;i++){const a=i*Math.PI/8+volley*Math.PI/24;u.bats.push({x:p.x+Math.cos(a)*8,y:p.y+Math.sin(a)*8,vx:Math.cos(a)*200,vy:Math.sin(a)*200,life:1.55,hits:new Set(),angle:a,volley});}
  ultimateCue(u,"bat-wave");ultimatePulse(u,p.x,p.y,55,"blood");u.next+=.76;
 }
 for(const b of u.bats){if(b.life<=0)continue;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
  for(const e of enemies){if(e.dead||ghostPhased(e)||e.immortalBy&&!e.immortalBy.dead||b.hits.has(e))continue;
   if(ultimateSegmentHit(b.x,b.y,nx,ny,e,e.big?24:11)){
    const wave=u.batWaveHits[b.volley],used=wave.get(e)||0;if(used>=(e.big?3:2))continue;wave.set(e,used+1);b.hits.add(e);ultimateDamage(e,u.damage*1.25,"bat",u.owner);
    if(b.hits.size>=3){b.life=0;break;}
   }
  }
  b.x=nx;b.y=ny;b.life-=dt;
 }
 u.bats=u.bats.filter(b=>b.life>0);
}
function updateTrialUltimate(u,def){
 if(u.kind==="coven"){
  if(time<u.ends&&time>=u.next&&u.serial<4){
   const e=ultimateTargets(p,240).find(visibleSoloAim)||p;
   u.zones.push({x:e.x,y:e.y,radius:def.radius,born:time,strikeAt:time+.55,ends:time+.95,hit:false});
   u.serial++;u.next+=def.interval;ultimateCue(u,"hex-mark",e.x,e.y);
  }
  for(const z of u.zones)if(!z.hit&&time>=z.strikeAt){z.hit=true;for(const e of ultimateTargets(z,z.radius))ultimateDamage(e,u.damage*2.15,"hex",u.owner);ultimatePulse(u,z.x,z.y,z.radius,"hex");ultimateCue(u,"hex-burst",z.x,z.y);}
  u.zones=u.zones.filter(z=>time<z.ends);return;
 }
 if(time<u.ends&&time>=u.next){
  const rage=u.kind==="rampage"?1+(.45+(p.frenzyBonus||0))*clamp(1-p.hp/p.max,0,1):1;
  for(const e of ultimateTargets(p,def.radius))if(!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))ultimateDamage(e,u.damage*(u.kind==="rampage"?.9:1.55)*rage,"melee",u.owner);
  ultimatePulse(u,p.x,p.y,def.radius,u.kind);ultimateCue(u,u.kind==="rampage"?"double-swing":"shield-wave");
  u.serial++;u.next+=def.interval;
 }
}
function updateFriendUltimate(u,def){
 if(time>=u.ends||time<u.next)return;
 // These two documented pulse counts are exact; floating-point clock
 // accumulation at the deadline must not admit an additional pulse.
 if((u.hero===7&&u.serial>=4)||(u.hero===8&&u.serial>=5))return;
 if(u.hero===7)return Malkar.host(u,def);
 const kind=u.hero===8?"leinadClaw":"chapaEcho";
 const targets=ultimateTargets(p,def.radius),angle=aimAngle(targets.find(visibleSoloAim));
 for(const e of targets){
  const a=Math.atan2(e.y-p.y,e.x-p.x)-angle;
  if(u.hero===8&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>1.3)continue;
  if(!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))ultimateDamage(e,u.damage*(u.hero===7?1.35:u.hero===8?1.1:1.6),kind,u.owner);
 }
 ultimatePulse(u,p.x,p.y,def.radius,kind);u.pulses.at(-1).angle=angle;ultimateCue(u,"pulse");u.serial++;u.next+=def.interval;
}
function updateHeroUltimate(dt){
 const u=p.ultimateState;if(!u||state!=="play")return;
 const def=HeroUltimateDefs[u.hero];
 if(u.kind==="berserk")updateBerserk(u,def);
 else if(u.kind==="fallen")updateFallen(u,dt);
 else if(u.kind==="arrowstorm")updateArrowstorm(u,def);
 else if(u.kind==="bats")updateBats(u,dt);
 else if(u.hero>=7)updateFriendUltimate(u,def);
 else if(u.hero>=4)updateTrialUltimate(u,def);
 u.pulses=u.pulses.filter(q=>time<q.ends);
 if(time>=u.ends&&u.bats.length===0&&u.zones.length===0){p.ultimateState=null;GameEvents.emit("player:ultimate-end",{hero:u.hero,owner:u.owner,kind:u.kind});}
}
function refreshHeroUltimateUI(){
 const b=$("ultimate");b.classList.toggle("hidden",!heroUltimateUnlocked());
 if(!heroUltimateUnlocked())return;
 const d=heroUltimateDef(),u=p.ultimateState,count=Math.min(HERO_ULTIMATE_KILLS,p.ultimateCharge||0),ready=p.ultimateReady&&!u;
 const stateText=u?Math.max(0,Math.ceil(u.ends-time))+"с":ready?"ГОТОВО":count+"/"+HERO_ULTIMATE_KILLS;
 const str=d.symbol+" "+d.short+"\n"+stateText;
 if(b.textContent!==str)b.textContent=str;
 b.classList.toggle("ultimate-ready",ready);b.classList.toggle("ultimate-active",!!u);
 b.style.setProperty?.("--ult-color",d.color);b.style.setProperty?.("--ult-progress",String(u?Math.max(0,(u.ends-time)/d.duration)*360:count/HERO_ULTIMATE_KILLS*360)+"deg");
 b.setAttribute?.("aria-label",d.name+" "+stateText);
}
function heroUltimateArsenal(){
 if(!heroUltimateUnlocked())return "";
 const d=heroUltimateDef(),count=p.ultimateCharge||0;
 const title=GuardianEcho.equal()&&!save.morbius?"ЭХО РАВНЫХ · ЗАЁМНАЯ УЛЬТА":"СВИТОК МОРБИУСА · УЛЬТА";
 return '<div class="pause-build-section">'+title+'</div><div class="pause-build-card" style="border-color:'+d.color+'"><b>'+d.symbol+' '+d.name+'</b><strong>'+count+'/'+HERO_ULTIMATE_KILLS+' убийств</strong><small>'+d.description+'</small></div>';
}
