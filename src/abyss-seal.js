// Final region's authored fork: genuine bridge, bank, runic seal and obelisk.
// RouteChoices owns all progression, authentic defenders, deadline and reward.
const AbyssSeal=(()=>{
 const color="#ce98ed",R=24,lockTime=1.16,impactTime=.42,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let cached;
 const clear=(a,b,r=12)=>!LocationGeometry.firstBlock(7,a.x,a.y,b.x-a.x,b.y-a.y,r);
 function layout(){
  if(cached===undefined){
   const list=[];
   for(let cy=-3;cy<=3;cy++)for(let cx=-3;cx<=3;cx++){
    const cell=LocationGeometry.cell(7,cx,cy),bridge=cell.objects.find(o=>o.kind==="abyssBridge"),rune=cell.objects.find(o=>o.kind==="voidRune"),obelisk=cell.blocks.find(o=>o.kind==="voidObelisk");
    if(!bridge||!rune||!obelisk)continue;
    const x=bridge.x+bridge.w/2,y=bridge.y, fork={x,y:y-85},seal={x:rune.x+rune.w/2,y:rune.y+rune.h/2},exit={x,y:y+112};
    const risk=[{x,y:y-36},{x,y:y+bridge.h/2},{x,y:y+bridge.h+32},seal,exit];
    const west=bridge.x-155-30,safe=[{x:x-80,y:y-85},{x:west,y:y-85},{x:west,y:y+bridge.h+42},exit];
    const origin={x:obelisk.x-14,y:obelisk.y+obelisk.h/2},ambush={x,y:y+bridge.h+80};
    const paths=[risk,safe].every(path=>[fork,...path].every((v,i,ar)=>!LocationGeometry.blocked(7,v.x,v.y,16)&&(!i||clear(ar[i-1],v,15))&&d(v,fork)<=480));
    const distance=Math.hypot(fork.x,fork.y);
    if(!paths||distance<500||distance>2500||LocationGeometry.blocked(7,origin.x,origin.y,4)||!clear(origin,seal,4)||d(origin,seal)>160||LocationGeometry.blocked(7,ambush.x,ambush.y,14))continue;
    list.push({fork,risk,safe,bridge,rune,obelisk,origin,seal,ambush,distance});
   }
   cached=list.sort((a,b)=>a.distance-b.distance||a.fork.x-b.fork.x||a.fork.y-b.fork.y)[0]||null;
  }
  if(!cached)return null;
  const {fork,risk,safe,bridge,rune,obelisk,origin,seal,ambush}=cached;
  return {fork:{...fork},risk:risk.map(v=>({...v})),safe:safe.map(v=>({...v})),abyss:{bridge:{...bridge},rune:{...rune},obelisk:{...obelisk},origin:{...origin},seal:{...seal},ambush:{...ambush},cast:null,broken:false}};
 }
 function rays(origin,a){
  const zones=[],ux=Math.cos(a),uy=Math.sin(a);
  for(let i=0;i<6;i++){
   const off=-15+6*i,x=origin.x-uy*off,y=origin.y+ux*off,len=245;
   if(LocationGeometry.projectileBlock(7,x,y,0,0,3.05))continue;
   const hit=LocationGeometry.projectileBlock(7,x,y,ux*len,uy*len,3.05),end=hit?len*hit.t-.02:len;
   if(end>12)zones.push({shape:"strip",x:x+ux*12,y:y+uy*12,a,len:end-12,w:3.05,t:0,d:impactTime,beat:0,lane:i});
  }
  return zones;
 }
 function onRune(p,s){const o=s.rune;return d(p,s.seal)<R||(p.x>=o.x&&p.x<=o.x+o.w&&p.y>=o.y&&p.y<=o.y+o.h);}
 function eligible(q){
  return !!(q?.abyss&&q.phase==="active"&&q.selected==="risk"&&q.index===3&&q.spawned&&q.targets.length===3&&q.targets.every(e=>e.routeKilled)&&!q.abyss.cast&&!q.abyss.broken&&state==="play"&&p.hp>0&&time<=q.deadline&&onRune(p,q.abyss)&&clear(p,q.abyss.seal,0));
 }
 function prompt(){return map===7&&!window.CampaignCoop?.active&&eligible(RouteChoices.current)?"◇ РАЗРУШИТЬ ПЕЧАТЬ · E":"";}
 function interact(){
  const q=RouteChoices.current;if(!eligible(q))return false;
  const s=q.abyss,a=Math.atan2(p.y-s.origin.y,p.x-s.origin.x),zones=rays(s.origin,a);
  // A pulse is never invisible or guaranteed to hit. Validate an ordinary
  // sidestep at the slowest current hero's real movement speed.
  if(!zones.length)return false;
  const distance=Math.max(0,p.speed||0)*lockTime*.8;
  const safe=!zones.some(z=>insideBossZone(z,p.x,p.y))||Array.from({length:16},(_,i)=>i*Math.PI/8).some(b=>{
   const t={x:p.x+Math.cos(b)*distance,y:p.y+Math.sin(b)*distance};
   return d(t,q.fork)<515&&clear(p,t)&&!LocationGeometry.blocked(7,t.x,t.y,12)&&!zones.some(z=>insideBossZone(z,t.x,t.y));
  });
  if(!safe){toast("ПЕЧАТЬ · ПОДОЙДИ С ДРУГОЙ СТОРОНЫ");return false;}
  const base=EnemyTypes.get(q.def.types[0]).stats(time)[2],bp=balanceProfile();
  const damage=base*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35);
  s.cast={specialKind:"guardianAbyssJudgment",specialColor:color,abyssJudgment:{ox:s.origin.x,oy:s.origin.y,angle:a,locked:true},specialZones:zones,specialDuration:impactTime,specialElapsed:0,specialHit:false,warn:lockTime,warnMax:lockTime,damage};
  toast("ПЕЧАТЬ · ЛУЧ ЗАФИКСИРОВАН · УКЛОНИСЬ");
  GameEvents.emit("abyss:seal-warn",{map:7,x:s.origin.x,y:s.origin.y,angle:a,warning:lockTime});return true;
 }
 function tick(q,dt){
  const s=q.abyss,w=s.cast;
  if(!w)return;
  let activeDt=dt;
  if(w.warn>0){const wait=Math.min(dt,w.warn);w.warn=Math.max(0,w.warn-wait);activeDt-=wait;if(w.warn>1e-8)return;}
  const from=w.specialElapsed,to=Math.min(impactTime,from+activeDt);
  if(!w.specialHit&&w.specialZones.some(z=>z.t<=to&&z.t+z.d>=from&&insideBossZone(z,p.x,p.y))){
   w.specialHit=true;takeDamage(w.damage,{sourceTitle:"РАСКОЛОТЫЙ ОБЕЛИСК",attackTitle:"Луч печати",kind:"night-abyss-seal",reviewWarned:true,x:s.origin.x,y:s.origin.y});
   if(p.hp<=0||q.phase!=="active")return;
  }
  w.specialElapsed=to;if(to<impactTime-1e-8)return;
  s.cast=null;s.broken=true;q.index=4;particle(s.seal.x,s.seal.y,color,15);toast("ПЕЧАТЬ РАЗРУШЕНА · К ВЫХОДУ");
  GameEvents.emit("abyss:seal-broken",{map:7,hit:w.specialHit});
 }
 function cancel(q){if(q?.abyss){q.abyss.cast=null;q.abyss.broken=false;}}
 function status(q){
  if(q.phase==="choice")return "↔ МОСТ · РАЗРУШЬ ПЕЧАТЬ +"+Economy.format(Economy.amount(28))+" ◈"+AbyssQuestFold.choiceSuffix()+"\nОБХОД ВДОЛЬ РАЗЛОМА +"+Economy.format(Economy.amount(6))+" ◈";
  if(q.phase!=="active")return AbyssQuestFold.status(q);
  const left=" · "+Math.ceil(Math.max(0,q.deadline-time))+" с",s=q.abyss;
  if(q.selected==="safe")return "↔ ОБХОД · "+q.index+"/"+q.safe.length+left;
  if(s.cast)return "◇ ЛУЧ ЗАФИКСИРОВАН · УКЛОНИСЬ"+left;
  if(s.broken)return "◇ ПЕЧАТЬ РАЗРУШЕНА · К ВЫХОДУ"+left;
  return "◇ "+(q.index<3?"ПЕРЕЙДИ МОСТ":q.targets.every(e=>e.routeKilled)?"РАЗРУШЬ ПЕЧАТЬ · E":"ОДОЛЕЙ ЗАСАДУ")+" · "+q.targets.filter(e=>e.routeKilled).length+"/3"+left;
 }
 function draw(q){
  const s=q.abyss;if(s.cast)bossSpecialShape(s.cast,s.cast.warn>0?.68:.88,s.cast.warn<=0);
  if(q.phase!=="active"&&q.phase!=="done"||q.selected!=="risk")return;
  const x=X(s.seal.x),y=Y(s.seal.y);if(x<-60||x>W+60||y<-60||y>H+60)return;
  c.save();c.strokeStyle=s.broken?"#8e879d":color;c.globalAlpha=s.broken?.45:.9;c.lineWidth=2;c.beginPath();c.ellipse(x,y,25,15,0,0,Math.PI*2);c.stroke();c.restore();
 }
 return Object.freeze({layout,prompt,interact,tick,cancel,status,draw,rays});
})();

// A one-use detour in the existing hunt, earned by actually breaking the
// seal and returning. The terrain is never changed; both sides of the
// existing obelisk must also be reachable on foot within the original radius.
const AbyssQuestFold=(()=>{
 const R=330,reach=24,color="#dcb2f1",distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let owner=null,plan=null,linked=null;const replayCrossings=new WeakMap();
 const floorReady=()=>map===7&&!!p&&p.hp>0&&!p.challenge&&!chosenChallenge&&!window.CampaignCoop?.active;
 const quiet=()=>floorReady()&&state==="play"&&!sideQuestBusy()&&!Expedition.active()&&!GuardianEcho.active();
 const clear=(a,b,r=12)=>!LocationGeometry.firstBlock(7,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const legal=(q,v,r=12)=>distance(q,v)<=R-r&&!LocationGeometry.blocked(7,v.x,v.y,r);
 function layout(q){
  if(!q)return null;
  const obelisks=LocationGeometry.query(7,q.x-R,q.y-R,q.x+R,q.y+R,true).filter(o=>o.kind==="voidObelisk").sort((a,b)=>distance(q,a)-distance(q,b));
  for(const ob of obelisks){
   const center={x:ob.x+ob.w/2,y:ob.y+ob.h/2};
   for(const offset of [76,72,80]){
    const points=[-1,1].map(s=>({x:center.x+s*offset,y:center.y,landing:{x:center.x+s*(offset+18),y:center.y}}));
    if(points.some(v=>!legal(q,v,reach)||!legal(q,v.landing)||!clear(v,v.landing)))continue;
    const crossing=LocationGeometry.firstBlock(7,points[0].x,points[0].y,points[1].x-points[0].x,0,12);
    if(crossing?.o?.id!==ob.id)continue;
    const way=points.map(v=>{
     if(clear(q,v))return [v];
     for(const y of [ob.y+ob.h+22,ob.y-22]){
      const mid={x:v.x,y};if(legal(q,mid)&&clear(q,mid)&&clear(mid,v))return [mid,v];
     }
     return null;
    });
    if(way.some(v=>!v)||!points.every((v,i)=>way[i].every((pt,j)=>legal(q,pt)&&clear(j?way[i][j-1]:q,pt))))continue;
    return {obelisk:ob,points,way};
   }
  }
  return null;
 }
 function reset(){owner=plan=linked=null;}
 function prepare(ev){
  reset();if(ev?.ownerId!=="solo"||ev.map!==7||!floorReady())return;owner=p;
  if(sideQuest?.def.id==="voidOath"&&sideQuest.phase==="waiting"){
   const geometry=layout(sideQuest);if(geometry)plan={quest:sideQuest,geometry};
  }
 }
 const canLink=()=>!!(floorReady()&&owner===p&&plan&&sideQuest===plan.quest&&sideQuest.phase==="waiting"&&!sideQuest.rewarded&&!sideQuest.voidFold);
 function proof(q){return !!(floorReady()&&owner===p&&q&&q===RouteChoices.current&&q.map===7&&q.ownerId==="solo"&&q.phase==="done"&&q.selected==="risk"&&q.rewarded&&q.index===q.risk.length&&q.abyss?.broken&&!q.abyss.cast&&q.spawned&&q.targets.length===3&&q.targets.every(e=>e.dead&&e.routeKilled&&e.killOwnerId==="solo"));}
 function choiceSuffix(){return canLink()?" · ВРАТА В ОБЕТЕ":"";}
 function rewardSuffix(q){return proof(q)&&quiet()&&!linked&&canLink()?" · ОТКРЫТЫ ОДНИ ВРАТА В ПОСЛЕДНЕМ ОБЕТЕ":"";}
 function link(ev){
  const q=RouteChoices.current;if(linked||!quiet()||ev?.ownerId!=="solo"||ev.map!==7||ev.path!=="risk"||!proof(q)||!canLink())return;
  const quest=plan.quest;quest.voidFold={geometry:plan.geometry,source:q,spent:false};linked=q;
  GameEvents.emit("abyss:quest-fold-linked",{map:7,questId:quest.id,points:quest.voidFold.geometry.points.map(({x,y})=>({x,y}))});
 }
 const valid=q=>!!(q===sideQuest&&q?.def.id==="voidOath"&&q.voidFold?.source===linked&&proof(linked));
 function active(q=sideQuest){return valid(q)&&quiet()&&q.phase==="active"&&q.spawned&&!q.rewarded&&!q.voidFold.spent&&!q.targets.every(e=>e.questKilled)&&time<=q.deadline&&distance(p,q)<=R;}
 function entry(q=sideQuest){
  if(!active(q))return null;
  return q.voidFold.geometry.points.find(v=>distance(v,p)<=reach&&clear(p,v,0))||null;
 }
 function safeLanding(q,pt){
  if(!legal(q,pt.landing)||!clear(pt,pt.landing))return false;
  const dest=pt.landing;
  if(enemies.some(e=>!e.dead&&(distance(e,dest)<(e.big?35:18)||(e.warn>0||e.specialActive>0)&&(e.specialZones||[]).some(z=>[[0,0],[12,0],[-12,0],[0,12],[0,-12],[8,8],[-8,8],[8,-8],[-8,-8]].some(([x,y])=>insideBossZone(z,dest.x+x,dest.y+y))))))return false;
  if(enemyShots.some(b=>b.life>0&&distance(b,dest)<26))return false;
  const limit=Math.hypot(W,H)*1.25+80;
  // The crossing cannot purge a trailing crowd via ordinary retirement.
  if(enemies.some(e=>!e.dead&&!e.big&&!e.ashOath&&distance(e,p)<=limit&&distance(e,dest)>limit))return false;
  // Do not turn the gate into a reward interaction.
  return !((altar&&!altar.used&&distance(altar,dest)<25)||(soulCache&&distance(soulCache,dest)<23));
 }
 const other=(q,at)=>q.voidFold.geometry.points.find(v=>v!==at);
 function usable(q,at){return !(p.burst>0||Malkar.echo())&&safeLanding(q,other(q,at));}
 function prompt(){const q=sideQuest,at=entry(q);return at?(usable(q,at)?"↔ ПРОЙТИ · E · 1 РАЗ":"↔ ВРАТА ЗАНЯТЫ · E"):"";}
 function interact(){
  const q=sideQuest,at=entry(q);if(!at)return false;
  if(!usable(q,at)){toast("ВРАТА ЗАНЯТЫ · ПОПРОБУЙ ПОЗЖЕ");return true;}
  const dest=other(q,at).landing;q.voidFold.spent=true;
  const from={x:p.x,y:p.y};p.x=dest.x;p.y=dest.y;release();
  if(ChapterReplayChoice.activeFor(7))replayCrossings.set(q,{player:p,route:linked,fold:q.voidFold});
  particle(at.x,at.y,color,12);particle(dest.x,dest.y,color,12);toast("ВРАТА ЗАКРЫЛИСЬ · ОДИН ПЕРЕХОД");
  $("sideQuestInteract").classList.add("hidden");GameEvents.emit("abyss:quest-fold-cross",{map:7,questId:q.id,from,to:{...dest}});return true;
 }
 function offerText(q){return valid(q)?q.def.desc+" Разрушенная печать открыла двое связанных врат у обелиска: один короткий переход между ними (E), только если выход свободен. Срок и награда прежние.":null;}
 function questStatus(q){return valid(q)&&q.phase==="active"?"ВРАТА · "+(q.voidFold.spent?"ЗАКРЫТЫ":"1 ПЕРЕХОД"):"";}
 function markers(q){return active(q)?q.voidFold.geometry.points.map(pt=>({x:pt.x,y:pt.y,color,symbol:"↔",name:"Врата · один переход",track:true})):[];}
 function status(q){return quiet()&&valid(sideQuest)&&linked===q&&sideQuest.phase==="waiting"?"↔ ВРАТА В ЗАДАНИИ «ПОСЛЕДНИЙ ОБЕТ»":"";}
 function draw(q){
  if(!active(q))return;
  for(const [i,pt] of q.voidFold.geometry.points.entries()){
   const x=X(pt.x),y=Y(pt.y);if(x<-65||x>W+65||y<-65||y>H+65)continue;
   c.save();ArenaStageArt.draw(c,7,x,y,44,i===1);c.globalAlpha=.94;c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,reach,reach*.66,0,0,Math.PI*2);c.stroke();c.restore();
   c.save();c.font="bold 10px sans-serif";c.textAlign="center";const label="ВРАТА "+(i+1)+" · E",dy=i===0?-38:-54,half=Math.max((c.measureText?.(label)?.width||0)/2,label.length*3.4)+5,xx=Math.max(half,Math.min(W-half,x));c.fillStyle="#15131c";c.fillRect(xx-half,y+dy,half*2,15);c.fillStyle=color;c.fillText(label,xx,y+dy+11);c.restore();
  }
 }
 GameEvents.on("run:beforeStart",reset);GameEvents.on("run:started",prepare);GameEvents.on("route:complete",link);
 function replayCrossed(q,route){const r=q&&replayCrossings.get(q);return !!(r&&r.player===p&&owner===p&&r.route===route&&linked===route&&r.fold===q.voidFold&&q.voidFold.spent&&valid(q));}
 return Object.freeze({layout,choiceSuffix,rewardSuffix,offerText,questStatus,status,markers,prompt,interact,draw,replayCrossed});
})();
