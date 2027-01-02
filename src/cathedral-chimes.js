// The Cathedral's voluntary service-chime trial rehearses its real final
// resonance cadence. RouteChoices owns the deadline, enemies and payout.
const CathedralChimes=(()=>{
 const color="#c6b5ec",d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),INTERACT=24;
 let cached=null,alternate=null;
 const qnow=()=>map===5&&!window.CampaignCoop?.active?RouteChoices.current:null;
 function layout(useAlternate=false){
  if(!cached){
   const list=[];
   for(let cx=-3;cx<=3;cx++)for(let cy=-3;cy<=3;cy++){
    const cell=LocationGeometry.cell(5,cx,cy),aisle=cell.objects.find(o=>o.kind==="cathedralAisle"),pillars=cell.blocks.filter(o=>o.kind==="cathedralPillar");
    if(!aisle||pillars.length!==2)continue;
    const ox=aisle.x+aisle.w/2,oy=aisle.y+aisle.h+105,origin={x:ox,y:oy},fork={x:ox,y:oy+145},lectern={x:ox+74,y:oy+145};
    const stations=[{x:ox,y:oy+95},{x:ox-85,y:oy+75},{x:ox+85,y:oy+75}],risk=[...stations,fork],safe=[lectern,fork],distance=Math.hypot(fork.x,fork.y);
    const clear=path=>[fork,...path].every((v,i,ar)=>!LocationGeometry.blocked(5,v.x,v.y,15)&&(!i||!LocationGeometry.firstBlock(5,ar[i-1].x,ar[i-1].y,v.x-ar[i-1].x,v.y-ar[i-1].y,12)));
    if(distance<500||distance>2500||LocationGeometry.blocked(5,origin.x,origin.y,15)||!clear(risk)||!clear(safe))continue;
    list.push({fork,origin,stations,lectern,risk,safe,distance});
   }
   const valid=list.sort((a,b)=>a.distance-b.distance||a.fork.x-b.fork.x);
   cached=valid[0]||null;
   // Only the opposite southern nave, equally distant from the camp.
   // Preserve the exact old nearest candidate as the ordinary layout.
   if(cached)alternate=valid.find(v=>v.fork.x*cached.fork.x<0&&Math.abs(v.fork.y-cached.fork.y)<=24&&d(v.fork,cached.fork)>=500&&Math.abs(v.distance-cached.distance)<=cached.distance*.05)||null;
  }
  if(!cached||useAlternate&&!alternate)return null;
  const {fork,risk,safe,origin,stations,lectern}=useAlternate?alternate:cached;
  return {fork:{...fork},risk:risk.map(v=>({...v})),safe:safe.map(v=>({...v})),cathedral:{origin:{...origin},stations:stations.map(v=>({...v})),lectern:{...lectern},next:0,read:false,cast:null,completed:false}};
 }
 function begin(q){q.index=0;}
 function cancel(q){if(q?.cathedral)q.cathedral.cast=null;}
 function nearby(q){
  if(!q?.cathedral||q.phase!=="active"||state!=="play"||p.hp<=0)return "";
  const s=q.cathedral;
  if(q.selected==="safe")return !s.read&&d(p,s.lectern)<INTERACT?"◇ ПРОЧИТАТЬ · E":"";
  return !s.cast&&s.next<3&&d(p,s.stations[s.next])<INTERACT?"♢ ЗАЗВОНИТЬ "+(s.next+1)+"/3 · E":"";
 }
 function prompt(){return nearby(qnow());}
 function interact(){
  const q=qnow();if(!nearby(q))return false;
  const s=q.cathedral;
  if(q.selected==="safe"){s.read=true;q.index=1;toast("ЛЕТОПИСЬ: ПОСЛЕДНИЙ ЗВОН ИДЁТ ОБРАТНО · К ЗНАКУ");GameEvents.emit("cathedral:lectern-read",{map:5});return true;}
  const phase=s.next+1,serial=phase===3?3:1,ordinary=GuardianRules.attack("guardianCathedral",phase,s.origin,p,serial),duration=Math.max(...ordinary.map(z=>z.t+z.d));
  const wave=cathedralWavePlan(s.origin.x,s.origin.y,phase,serial,duration,p,{...s.origin,radius:470});
  if(!wave){toast("НЕТ ПРОХОДА · ПОДОЙДИ К КАНАТУ");return false;}
  const warn=1.30-(phase-1)*.04,bp=balanceProfile(),base=EnemyTypes.get(q.def.types[0]).stats(time)[2];
  const damage=base*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35);
  s.cast={specialKind:"guardianCathedralResonance",specialColor:color,cathedralResonance:wave,specialZones:wave.zones,specialDuration:duration,specialElapsed:0,specialHit:false,warn,warnMax:warn,damage};
  soundtrack.playSfx("villageBell");toast(phase===3?"ОБРАТНЫЙ ЗВОН · В ТИХИЙ ЛУЧ":"ЗВОН "+phase+"/3 · В ТИХИЙ ЛУЧ");
  GameEvents.emit("cathedral:chime-start",{map:5,phase,reverse:wave.reverse,warning:warn,duration});return true;
 }
 function tick(q,dt){
  const s=q.cathedral,w=s.cast;
  if(w){
   let activeDt=dt;
   if(w.warn>0){const wait=Math.min(w.warn,dt);w.warn=Math.max(0,w.warn-wait);activeDt-=wait;if(w.warn>1e-8)return;}
   const from=w.specialElapsed,to=Math.min(w.specialDuration,from+activeDt);
   if(!w.specialHit&&w.specialZones.some(z=>z.t<=to&&z.t+z.d>=from&&insideBossZone(z,p.x,p.y))){
    w.specialHit=true;takeDamage(w.damage,{sourceTitle:"ЗВОН НЕФОВ",attackTitle:"Резонанс",kind:"night-cathedral-chime",reviewWarned:true,x:s.origin.x,y:s.origin.y});
    GameEvents.emit("cathedral:chime-hit",{phase:s.next+1,map:5});
   }
   w.specialElapsed=to;if(to<w.specialDuration-1e-8)return;
   GameEvents.emit("cathedral:chime-finished",{map:5,phase:s.next+1,hit:w.specialHit});s.cast=null;s.next++;q.index=s.next;
   if(s.next===3){s.completed=true;toast("ТРИ ЗВОНА · "+(q.targets.every(e=>e.routeKilled)?"ВЕРНИСЬ К ЗНАКУ":"ОДОЛЕЙ ЗАСАДУ"));}
   return;
  }
  if(q.selected==="safe"&&s.read&&d(p,q.fork)<18)q.index=q.safe.length;
  if(q.selected==="risk"&&s.completed&&q.targets.every(e=>e.routeKilled)&&d(p,q.fork)<18)q.index=q.risk.length;
 }
 function status(q){
  if(q.phase==="choice")return "↔ ЗВОН НЕФОВ: +"+Economy.format(Economy.amount(28))+" ◈"+CathedralRouteJourney.choiceSuffix("risk")+"\nЛЕТОПИСЬ: +"+Economy.format(Economy.amount(6))+" ◈"+CathedralRouteJourney.choiceSuffix("safe");
  if(q.phase==="done")return CathedralRouteJourney.status(q);
  if(q.phase!=="active")return "";
  const s=q.cathedral,left=Math.ceil(Math.max(0,q.deadline-time))+" с";
  if(q.selected==="safe")return "◇ "+(s.read?"ВЕРНИСЬ К ЗНАКУ":"ПРОЧИТАЙ ЛЕТОПИСЬ")+" · "+left;
  const kills=q.targets.filter(e=>e.routeKilled).length;
  if(s.cast)return "♢ "+(s.cast.cathedralResonance.reverse?"ОБРАТНЫЙ ЗВОН":"ТИХИЙ ЛУЧ")+" · "+(s.next+1)+"/3 · ЗАСАДА "+kills+"/"+q.targets.length;
  if(s.completed&&kills===q.targets.length)return "♢ ТРИ ЗВОНА · ВЕРНИСЬ · "+left;
  return "♢ ЗВОН "+s.next+"/3 · ЗАСАДА "+kills+"/"+q.targets.length+" · "+left;
 }
 function markers(q){
  if(q.phase!=="active")return [];
  const s=q.cathedral;
  if(q.selected==="safe")return [{...(s.read?q.fork:s.lectern),color:"#a6ccaf",symbol:"◇",name:s.read?"Вернуться":"Летопись",track:true}];
  return [{...(s.next<3?s.stations[s.next]:q.fork),color,symbol:"♢",name:s.completed?"Вернуться":"Звон "+(s.next+1),track:true}];
 }
 function prop(pt,kind,used=false){
  const x=X(pt.x),y=Y(pt.y);if(x<-65||x>W+65||y<-65||y>H+65)return;
  c.save();c.globalAlpha=.25;c.fillStyle="#15131a";c.fillRect(x-13,y-2,26,4);c.globalAlpha=used?.68:1;CathedralChimeArt.draw(c,kind,x,y);c.restore();
 }
 function draw(q){
  const s=q.cathedral;
  if(s.cast)bossSpecialShape(s.cast,s.cast.warn>0?.68:.88,s.cast.warn<=0);
  prop(s.origin,"bell");s.stations.forEach((v,i)=>prop(v,"rope",i<s.next));prop(s.lectern,"lectern",s.read);
  if(q.phase!=="active")return;
  const marker=markers(q)[0];if(!marker)return;
  const x=X(marker.x),y=Y(marker.y);if(x<-50||x>W+50||y<-50||y>H+50)return;
  c.save();c.strokeStyle=marker.color;c.globalAlpha=.78;c.lineWidth=1.7;c.beginPath();c.ellipse(x,y,16,8,0,Math.PI*2);c.stroke();c.restore();
 }
 return Object.freeze({layout,begin,cancel,prompt,interact,tick,status,markers,draw});
})();

// One learned rite, two consequences in the existing normal Cathedral run.
// A completed chime rehearsal can change the *unaccepted* Last Chime quest
// to three movable stations. Reading instead teaches where the old hidden
// sacristy should be; it neither discovers it nor grants a new reward.
const CathedralRouteJourney=(()=>{
 const R=Object.freeze({radius:36,seconds:4,count:3});
 let owner=null,plan=null,linked=null,clue=null;
 const distTo=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const floorReady=()=>map===5&&!!p&&p.hp>0&&!p.challenge&&!chosenChallenge&&!Expedition.active()&&!GuardianEcho.active()&&!window.CampaignCoop?.active;
 const quiet=()=>floorReady()&&state==="play"&&!guardianRun.spawned&&time<1730&&!morbiusFight&&!portalMode&&!encounterActive()&&randomEncounter?.phase!=="offer";
 const staticLine=(a,b,r=12)=>!LocationGeometry.firstBlock(5,a.x,a.y,b.x-a.x,b.y-a.y,r,o=>!o.choirGate);
 // The three rings cannot overlap, must have solid-free ground, and every
 // pair as well as the original bell has a direct legal walking segment.
 // Compute once per run on native geometry; no per-frame world search.
 function layout(origin){
  if(!origin)return null;
  const base=Math.atan2(origin.y,origin.x)+.31;
  for(const distance of [96,84,108,124,145])for(let i=0;i<24;i++){
   const a=base+i*Math.PI/12,points=Array.from({length:R.count},(_,j)=>({x:origin.x+Math.cos(a+j*Math.PI*2/3)*distance,y:origin.y+Math.sin(a+j*Math.PI*2/3)*distance}));
   if(points.some(pt=>distTo(pt,origin)>185||LocationGeometry.query(5,pt.x-R.radius-12,pt.y-R.radius-12,pt.x+R.radius+12,pt.y+R.radius+12,true).some(o=>!o.choirGate)||!staticLine(origin,pt)))continue;
   if(points.some((pt,k)=>points.slice(k+1).some(other=>distTo(pt,other)<R.radius*2+14||!staticLine(pt,other))))continue;
   return points.map((pt,i)=>({...pt,id:i+1,hold:0,done:false}));
  }
  return null;
 }
 function reset(){owner=plan=linked=clue=null;}
 function prepare(ev){
  reset();if(ev?.ownerId!=="solo"||ev.map!==5||!floorReady())return;
  owner=p;
  if(sideQuest?.def.id==="lastChime"&&sideQuest.phase==="waiting"){
   const points=layout(sideQuest);if(points)plan={quest:sideQuest,points};
  }
 }
 const same=()=>owner===p&&floorReady();
 const canRed=()=>!!(same()&&plan&&sideQuest===plan.quest&&sideQuest.phase==="waiting"&&!sideQuest.rewarded&&!sideQuest.procession);
 const canGreen=()=>!!(same()&&sideSecret?.def.id==="lastChime"&&sideSecret.phase==="waiting"&&!sideSecret.rewarded&&!sideSecret.discovered);
 function choiceSuffix(path){return (path==="risk"?canRed():canGreen())?(path==="risk"?" · ТРИ НЕФА ЗАДАНИЯ":" · ПОДСКАЗКА К РИЗНИЦЕ"):"";}
 function proof(q){
  if(!same()||!q||q!==RouteChoices.current||q.map!==5||!q.cathedral||q.ownerId!=="solo"||q.phase!=="done"||!q.rewarded||!["risk","safe"].includes(q.selected)||q.index!==q[q.selected].length)return false;
  const s=q.cathedral;
  return q.selected==="risk"?q.spawned&&q.targets.length===3&&q.targets.every(e=>e.dead&&e.routeKilled&&e.killOwnerId==="solo")&&s.completed&&s.next===3&&!s.cast:s.read&&q.targets.length===0;
 }
 function rewardSuffix(q){if(!proof(q)||!quiet()||linked)return "";return q.selected==="risk"&&canRed()?" · ОТКРЫТ ОБРЯД ТРЁХ НЕФОВ":q.selected==="safe"&&canGreen()?" · ЛЕТОПИСЬ УКАЗАЛА РИЗНИЦУ":"";}
 function link(ev){
  const q=RouteChoices.current;
  if(linked||!quiet()||ev?.ownerId!=="solo"||ev.map!==5||ev.path!==q?.selected||!proof(q))return;
  // The actual quest object is changed only before being offered. A completed,
  // declined, failed, or active quest cannot be reissued or changed.
  if(q.selected==="risk"&&canRed()){
   const quest=plan.quest;quest.procession={points:plan.points.map(pt=>({...pt})),source:q};linked=q;
   GameEvents.emit("cathedral:journey-linked",{map:5,kind:"threeNaves",questId:quest.id,points:quest.procession.points.map(({x,y})=>({x,y}))});
  }else if(q.selected==="safe"&&canGreen()){
   clue={secret:sideSecret,source:q};linked=q;
   GameEvents.emit("cathedral:journey-linked",{map:5,kind:"sacristyClue"});
  }
 }
 const valid=q=>!!(same()&&q===sideQuest&&q?.def.id==="lastChime"&&q.procession?.source===linked&&linked===RouteChoices.current&&proof(linked));
 function current(q){return valid(q)&&q.phase==="active";}
 function offerText(q){return valid(q)?"Звон нефов открыл другой обряд: соверши по 4 секунды у трёх канатов в любом порядке. Время уже пройденных нефов не сбрасывается. Упокой звонаря и двух его стражей. Срок и награда прежние.":null;}
 function tick(q,dt){
  if(!current(q)||state!=="play"||!quiet()||!q.spawned||!(dt>0)||time>q.deadline)return;
  const points=q.procession.points;
  // Hold counts only when the actual hero is in one marked radius and can
  // reach the rope across clear ground. A transient choir grille cannot be
  // interacted through; wait or approach its other side instead.
  const pt=points.find(a=>!a.done&&distTo(p,a)<R.radius&&!LocationGeometry.firstBlock(5,p.x,p.y,a.x-p.x,a.y-p.y,0));
  if(pt){
   pt.hold=Math.min(R.seconds,pt.hold+dt);
   if(pt.hold>=R.seconds-1e-8){
    pt.hold=R.seconds;pt.done=true;particle(pt.x,pt.y,"#d3c3ed",8);soundtrack.playSfx("villageBell",false);
    const completed=points.filter(v=>v.done).length;
    toast("НЕФ "+pt.id+" · "+completed+"/3"+(completed===3?" · УПОКОЙ ЗВОНАРЯ":""));GameEvents.emit("cathedral:procession-station",{map:5,questId:q.id,id:pt.id,completed,seconds:pt.hold});
   }
  }
  q.hold=points.reduce((sum,a)=>sum+a.hold,0);
 }
 function complete(q){return current(q)&&q.procession.points.length===R.count&&q.procession.points.every(a=>a.done&&a.hold===R.seconds)&&q.hold===R.count*R.seconds&&q.targets.length===3&&q.targets.every(e=>e.dead&&e.questKilled&&e.killOwnerId==="solo");}
 function questStatus(q){
  if(!current(q))return "";
  const points=q.procession.points,done=points.filter(a=>a.done).length,base="НЕФЫ "+done+"/3 · "+q.hold.toFixed(1)+"/12 с";
  if(done===R.count)return base+" · УПОКОЙ ЗВОНАРЯ";
  const nearest=points.filter(a=>!a.done).sort((a,b)=>distTo(a,p)-distTo(b,p))[0];
  if(!nearest)return base;
  return base+(distTo(nearest,p)<R.radius?" · "+nearest.id+": "+nearest.hold.toFixed(1)+"/4 с":" · К "+nearest.id+": "+headingTo(nearest));
 }
 function questMarkers(q){
  if(!current(q))return [];
  const pending=q.procession.points.filter(pt=>!pt.done);
  if(pending.length)return pending.map(pt=>({x:pt.x,y:pt.y,color:q.def.color,symbol:"♢",name:"Неф "+pt.id+" · "+pt.hold.toFixed(1)+"/4 с",track:true}));
  const e=q.targets.filter(e=>!e.dead).sort((a,b)=>distTo(a,p)-distTo(b,p))[0];return e?[{x:e.x,y:e.y,color:q.def.color,symbol:"!",name:"Последний звон · стража",track:true}]:[];
 }
 const directions=["ВОСТОК","ЮГО-ВОСТОК","ЮГ","ЮГО-ЗАПАД","ЗАПАД","СЕВЕРО-ЗАПАД","СЕВЕР","СЕВЕРО-ВОСТОК"];
 function headingTo(target){const a=Math.atan2(target.y-p.y,target.x-p.x),n=(Math.round(a/(Math.PI/4))+8)%8;return directions[n];}
 function guide(target){return headingTo(target)+" · ≈"+Math.max(100,Math.round(distTo(p,target)/250)*250)+" м";}
 function status(q){
  if(!quiet()||!same()||linked!==q||!proof(q)||sideQuestActive()||RouteChoices.active())return "";
  if(q.selected==="risk"&&sideQuest?.phase==="waiting"&&valid(sideQuest))return "♢ ПОСЛЕДНИЙ ЗВОН · ТРИ НЕФА · "+guide(sideQuest);
  if(q.selected==="safe"&&clue?.source===q&&sideSecret===clue.secret&&sideSecret.phase==="waiting"&&!sideSecret.discovered&&!sideSecret.rewarded)return "◇ РИЗНИЦА · "+guide(sideSecret);
  return "";
 }
 function drawQuest(q){
  if(!current(q))return;
  for(const pt of q.procession.points){const x=X(pt.x),y=Y(pt.y);if(x<-65||x>W+65||y<-65||y>H+65)continue;
   c.save();c.globalAlpha=pt.done?.72:1;CathedralChimeArt.draw(c,"rope",x,y);c.restore();
   c.save();c.strokeStyle=pt.done?"#a3c4ad":q.def.color;c.globalAlpha=pt.done?.48:.76;c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,R.radius,R.radius*.72,0,0,Math.PI*2);c.stroke();
   if(!pt.done){c.globalAlpha=.96;c.lineWidth=3;c.beginPath();c.ellipse(x,y,R.radius,R.radius*.72,0,-Math.PI/2,-Math.PI/2+pt.hold/R.seconds*Math.PI*2);c.stroke();}
   c.globalAlpha=1;c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle=pt.done?"#bad6c1":"#e2d4f8";const label="НЕФ "+pt.id+" · "+(pt.done?"✓":pt.hold.toFixed(1)+"/4с"),half=Math.max((c.measureText?.(label)?.width||0)/2,label.length*4.6)+6;c.fillText(label,Math.max(half,Math.min(W-half,x)),pt.y<q.y-20?y-49:y+R.radius*.72+14);c.restore();
  }
 }
 GameEvents.on("run:beforeStart",reset);GameEvents.on("run:started",prepare);GameEvents.on("route:complete",link);
 return Object.freeze({R,layout,choiceSuffix,rewardSuffix,offerText,tick,complete,questStatus,questMarkers,status,drawQuest});
})();

// One shared replay selector. A choice applies to exactly the next ordinary
// run; only a land with its actual Guardian clear may offer an alternative.
const ChapterReplayChoice=(()=>{
 let next=null,active=null;
 const available=(id=5)=>[0,1,2,3,4,5,6,7].includes(id)&&CampaignProgress.isCleared(id)&&CampaignProgress.isUnlocked(id)&&!window.CampaignCoop?.active&&(id===1||id===0&&!!RouteChoices.layout(0)&&!!ForestWatch.layout(RouteChoices.layout(0).fork)||id===2&&!!VillageCart.layout(SideQuestRules.positions(2).quest)||id===3&&!!RouteChoices.layout(3)?.swamp||id===4&&!!RouteChoices.layout(4)||id===5&&!!CathedralChimes.layout(true)||id===6&&!!NecropolisEpitaphs.layout(SideQuestRules.positions(6).quest)||id===7&&!!RouteChoices.layout(7)?.abyss&&!!AbyssQuestFold.layout(LocationGeometry.clearing(7,SideQuestRules.positions(7).quest.x,SideQuestRules.positions(7).quest.y,125)));
 const selected=id=>next===id;
 function select(alternate){
  if(state!=="menu"||typeof alternate!=="boolean"||!available(map)||CampaignMapLoad.active())return false;
  next=alternate?map:null;openCampaignMaps();return true;
 }
 function consume(){
  const wanted=next;next=active=null;
  if(wanted===map&&available(map)&&!p.challenge&&!chosenChallenge&&!Expedition.active()&&!GuardianEcho.active())active={map,player:p};
  return active?.map===5; // physical layout only in the Cathedral
 }
 function activeFor(id){return active?.map===id&&active.player===p&&map===id;}
 function caveActive(){return activeFor(1);}
 function clear(){next=null;}
 function controls(id){
  if(map!==id||!available(id))return "";
  const cathedral=id===5,forest=id===0,village=id===2,swamp=id===3,fortress=id===4,necropolis=id===6,abyss=id===7,head=cathedral?"ДВА НЕФА":"ДВА ПОРУЧЕНИЯ",note=cathedral?"Западный — прежний путь. Восточный — другой подход к звону; те же поручения и награды.":forest?"Дозор — прежнее поручение. Переправа — засада у моста или обход реки; обе записи только после победы Хранителя, без дополнительного золота.":village?"Свидетели — прежнее поручение. Долг могильщика — принеси воду к повозке и упокой стражу; запись после победы Хранителя, без дополнительного золота.":swamp?"Цепь — прежнее поручение. Переправа — пройди по сухой насыпи либо подними цепь и дождись настоящего отведённого всплытия Хранителя. Обе записи только после победы, без дополнительного золота.":fortress?"Знамя — прежнее поручение. Тайник — разведай двор или галерею; успешно примени заряд или щит против Маршала и победи. Только запись в летописи.":necropolis?"Имена — прежнее поручение. Покой свиты — вспомни имена и запечатай один из двух саркофагов Царя: стража или колесницы. Другая часть Свиты выйдет в бой. Запись после победы, без дополнительного золота.":abyss?"Печать — прежнее поручение. Врата — разрушь печать, пройди врата в Последнем обете и заверши охоту; либо обойди разлом и соверши рывок через врата Регента в финале. Записи только после победы, без дополнительного золота.":"Разведка — прежнее поручение. Эхо — три осколка и Каменный палач; запись после победы Хранителя, без дополнительного золота.",first=cathedral?"ЗАПАДНЫЙ НЕФ":forest?"ПОСЛЕДНИЙ ДОЗОР":village?"СВИДЕТЕЛИ":swamp?"ЦЕПЬ БОЛОТНИКА":fortress?"ЗНАМЯ ЛЕГИОНА":necropolis?"ИМЕНА ЦАРЕЙ":abyss?"ПЕЧАТЬ БЕЗДНЫ":"РАЗВЕДКА",second=cathedral?"ВОСТОЧНЫЙ НЕФ":forest?"ПЕРЕПРАВА":village?"ДОЛГ МОГИЛЬЩИКА":swamp?"ПЕРЕПРАВА БОЛОТНИКА":fortress?"ОСАДНЫЙ ТАЙНИК":necropolis?"ПОКОЙ СВИТЫ":abyss?"ДВОЕ ВРАТ":"ЭХО ПОД КАМНЕМ";
  const chosen=selected(id),progress=ChapterJourney.replayProgress(id);
  return `<div class="curse-good" style="grid-column:1/-1"><b>ПОВТОРНЫЙ ПУТЬ · ${head}</b><small>${note}</small>${progress?`<small style="display:block;margin-top:5px">Записи повторных поручений: ${progress.done}/${progress.total}</small>`:""}<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px"><button style="min-height:44px;font-size:10px;padding:6px" class="full ${!chosen?"start":""}" onclick="ChapterReplayChoice.select(false)">${!chosen?"✓ ":""}${first}</button><button style="min-height:44px;font-size:10px;padding:6px" class="full ${chosen?"start":""}" onclick="ChapterReplayChoice.select(true)">${chosen?"✓ ":""}${second}</button></div></div>`;
 }
 const summary=()=>selected(map)&&available(map)?map===5?" · восточный неф":map===0?" · переправа":map===2?" · Долг могильщика":map===3?" · переправа болотника":map===4?" · осадный тайник":map===6?" · покой свиты":map===7?" · двое врат":" · Эхо под камнем":"";
 GameEvents.on("run:beforeStart",()=>{active=null;});
 return Object.freeze({available,select,consume,caveActive,activeFor,clear,controls,summary});
})();
// Compatibility for the previously published Cathedral selection/tests.
const CathedralReplayRoad=ChapterReplayChoice;
