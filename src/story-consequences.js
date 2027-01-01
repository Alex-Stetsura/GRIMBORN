// TEST2 | Persistent choices, isolated from the campaign/seal ledger.
// The live simulation is currently solo/host-owned. Peers cannot choose or
// trigger these effects. No changes to the main plot, seals or unlock economy.
const StoryConsequences=(()=>{
const defs=Object.freeze({
 "m1-arrival":Object.freeze({id:"edric",voice:"scribe",target:2,offer:"Эдрика держит цепь печати. Можно освободить его или оставить цепь нетронутой. Писарь не забудет твоего решения.",rescue:"Разбить цепь Эдрика",leave:"Оставить писаря и идти дальше",thanks:"Эдрик: «Я запомнил твоё имя. Теперь очередь за мной»",curse:"Эдрик: «Ты оставил меня в темноте. Теперь она идёт за тобой»",title:"ЭДРИК · ПРОКЛЯТЫЙ ПИСАРЬ",type:11,color:"#8ec7df",pattern:"cross",help:"ДАР ПИСАРЯ · 12% здоровья"}),
 "m2-arrival":Object.freeze({id:"leya",voice:"child",target:3,offer:"Из тёмного колокола тянется нить к душе Леи. Ты можешь оборвать её сейчас или оставить девочку ждать.",rescue:"Освободить душу Леи",leave:"Не вмешиваться и уйти",thanks:"Лея: «Я не забыла. Эти огни покажут тебе дорогу»",curse:"Лея: «Колокол всё ещё зовёт меня. Почему ты не вернулся?»",title:"КОЛОКОЛЬНАЯ ТЕНЬ ЛЕИ",type:21,color:"#c8d69c",pattern:"bog",help:"ОГОНЬ ЛЕИ · 2 секунды защиты"})
});
const byId=Object.fromEntries(Object.values(defs).map(d=>[d.id,d]));
function normalize(){
 const raw=save.storyConsequences?.choices||{};
 save.storyConsequences={version:1,choices:{}};
 for(const id of Object.keys(byId)){const v=raw[id];if(v&&["rescue","leave"].includes(v.decision))save.storyConsequences.choices[id]={decision:v.decision,resolved:v.resolved===true};}
}
normalize();
const choices=()=>save.storyConsequences.choices;
let owned=false,runMap=-1,helper=null,enemy=null;
function offer(scene){const d=defs[scene?.id];return d&&!choices()[d.id]?d:null;}
function selection(scene){const d=defs[scene?.id];return d?choices()[d.id]?.decision:null;}
// Read-only journal projection: the choice and its actual in-world resolution
// are separate. A skipped dialogue, uncollected help or retired echo must
// never read as completed. No new save fields or story mechanics.
function journalRecord(sceneId){
 const d=defs[sceneId],q=d&&choices()[d.id];if(!q)return null;
 const rescued=q.decision==="rescue",resolved=q.resolved===true;
 const outcome=rescued?(d.id==="edric"?(resolved?"Дар писаря получен.":"Дар писаря ещё не получен."):(resolved?"Огонь Леи получен.":"Огонь Леи ещё не получен.")):(resolved?"Проклятое эхо упокоено.":"Проклятое эхо ещё не упокоено.");
 return {id:d.id,name:d.id==="edric"?"Эдрик":"Лея",decision:rescued?d.rescue:d.leave,resolved,outcome};
}
function decide(scene,decision,owner="solo"){
 const d=offer(scene);
 if(owner!=="solo"||state!=="story"||!d||!["rescue","leave"].includes(decision))return false;
 choices()[d.id]={decision,resolved:false};store();
 GameEvents.emit("story:consequence-choice",{ownerId:"solo",id:d.id,decision});return true;
}
function consume(d){
 if(!choices()[d.id]||choices()[d.id].resolved)return false;
 choices()[d.id].resolved=true;store();return true;
}
function spawnCurse(d){
 // The encounter is offered once per run; only its genuine solo defeat
 // resolves the persisted decision. Leaving or dying preserves the threat.
 if(offered.has(d.id)||choices()[d.id]?.decision!=="leave"||choices()[d.id].resolved)return;
 offered.add(d.id);
 const def=EnemyTypes.get(d.type),stats=def.stats(time),a=Math.atan2(p.dy||0,p.dx||1)+.8;
 const pos=LocationGeometry.free(map,p.x+Math.cos(a)*110,p.y+Math.sin(a)*110,24);
 const hp=(360+time*.4)*diff[level][1]*mapThreat(),damage=Math.min(32,Math.max(14,stats[2]*diff[level][2]*1.3));
 enemy={...pos,type:d.type,big:true,miniBoss:true,storyConsequence:d.id,bossKind:"storyConsequence",bossTitle:d.title,phase:1,wave:0,hp,max:hp,speed:Math.max(38,Math.min(55,enemyMovementSpeed(d.type,true,stats))),damage,dead:false,hit:0,bladeCD:0,attack:1.75,warn:0,attackAnim:0,specialActive:0,specialColor:d.color,specialZones:[],shootCD:99,shootWarn:0,serial:0};
 def.init?.(enemy,{big:true,time,level,map});enemies.push(enemy);boss=enemy;
 particle(enemy.x,enemy.y,d.color,18);toast(d.curse);GameEvents.emit("boss:spawn",enemy);
}
function tick(){
 if(!owned||state!=="play"||runMap!==map||time<45||p.hp<=0||p.challenge||chosenChallenge||portalMode||morbiusFight||sideQuestActive()||encounterActive())return;
 if(helper){
  if(dist(p,helper)<28){
   const d=helper.def;if(!challengeNoHeal()&&consume(d)){
    if(d.id==="edric")p.hp=Math.min(p.max,p.hp+p.max*.12);
    else p.inv=Math.max(p.inv,2);
    toast(d.help);particle(helper.x,helper.y,d.color,16);GameEvents.emit("story:consequence-help",{ownerId:"solo",id:d.id});
   }
   helper=null;
  }else if(time>helper.until||dist(p,helper)>350)helper=null;
  return;
 }
 if(enemy&&!enemy.dead)return;
 const d=Object.values(defs).find(d=>d.target===map&&choices()[d.id]&&!choices()[d.id].resolved);
 if(!d||time>=1650||challengeNoHeal())return;
 if(choices()[d.id].decision==="leave"){spawnCurse(d);return;}
 // Place the physical apparition close but not at the player. Opportunity is
 // once per run; successful interaction is once per campaign, across retries.
 if(offered.has(d.id))return;offered.add(d.id);
 const a=Math.atan2(p.dy||0,p.dx||1)-.5,pos=LocationGeometry.free(map,p.x+Math.cos(a)*56,p.y+Math.sin(a)*56,11);
 helper={...pos,def:d,until:time+18};toast(d.thanks);particle(helper.x,helper.y,d.color,10);
}
const offered=new Set();
GameEvents.on("run:beforeStart",()=>{owned=false;runMap=-1;helper=enemy=null;offered.clear();});
GameEvents.on("run:started",v=>{owned=v?.ownerId==="solo";runMap=v?.map;});
GameEvents.on("enemy:death",e=>{
 if(e!==enemy||!e)return;
 enemy=null;refreshBossPointer();
 const d=byId[e.storyConsequence];
 if(!owned||runMap!==map||!d||d.target!==map||!e.dead||e.killOwnerId!=="solo"||choices()[d.id]?.decision!=="leave"||!consume(d))return;
 particle(e.x,e.y,e.specialColor,18);toast("ПРОКЛЯТОЕ ЭХО УПОКОЕНО");
});
BossTypes.register("storyConsequence",(e,dt,n)=>{
 if(e.dead||e.frozen>0)return;
 const d=byId[e.storyConsequence];if(!d)return;
 if(e.warn>0){e.warn-=dt;if(e.warn<=0)finishRecurringSpecial(e);return;}
 if(e.specialActive>0){advanceRecurringSpecial(e,dt);return;}
 if((e.attack-=dt)>0||n>210)return;
 e.specialKind="storyConsequence";e.specialName=d.id==="edric"?"ПИСЬМО БЕЗ ИМЕНИ":"ПРОКЛЯТЫЙ ЗВОН";
 e.specialOX=e.x;e.specialOY=e.y;e.tx=p.x;e.ty=p.y;e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);e.specialDamage=e.damage*1.25;e.specialZones=SideQuestRules.zones(d.pattern,1,e,p,e.serial++);
 e.specialDuration=Math.max(...e.specialZones.map(z=>z.t+z.d));e.specialElapsed=0;e.specialHit=false;e.warnMax=1.1;e.warn=e.warnMax;GameEvents.emit("boss:warn",e);
});
function draw(){
 if(!helper)return;
 const {x,y,def:d}=helper,sx=X(x),sy=Y(y),b=Math.sin(anim*4)*2;
 c.save();c.globalAlpha=.85;c.fillStyle=d.color;c.beginPath();c.ellipse(sx,sy-1,12,4,0,0,Math.PI*2);c.fill();
 c.fillStyle="#19232d";c.beginPath();c.moveTo(sx,sy-28+b);c.lineTo(sx-11,sy-2);c.lineTo(sx+11,sy-2);c.closePath();c.fill();
 c.strokeStyle=d.color;c.lineWidth=1.5;c.stroke();c.fillStyle="#ded5bd";c.beginPath();c.arc(sx,sy-21+b,4,0,Math.PI*2);c.fill();
 c.font="bold 8px monospace";c.textAlign="center";c.fillStyle=d.color;c.fillText(d.id==="edric"?"ЭДРИК":"ЛЕЯ",sx,sy-35+b);c.fillText("ПОДОЙТИ",sx,sy+10);c.restore();
}
return Object.freeze({offer,selection,journalRecord,decide,tick,draw,defs,get helper(){return helper;},get enemy(){return enemy;}});
})();
