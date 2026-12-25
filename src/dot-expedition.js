/* TEST DOT only · finite expedition prototype. Reuses original world collision,
   enemies, player combat and controller. No campaign clock or wallet payout. */
const DotExpedition=(()=>{
 "use strict";
 const RANGE=42,VEIL_BASE=-7300,MAX_PRESSURE=100,ECHO_SECONDS=3.2,ECHO_STILL=8,SURVEY_CELL=64,SURVEY_RADIUS=120,SURVEY_STEP=24,SURVEY_MAX_TRAIL=160,ESCORT_SPEED=68,ESCORT_LOST=4,ESCORT_MAX_GAP=185,ESCORT_EXIT_RANGE=66,WARD_SECONDS=6,WARD_RADIUS=68,WARD_PRESSURE=30,WARD_RATE=2,HUNT_RANGE=98,HUNT_RADIUS=29,HUNT_WARN=.95,HUNT_RECOVERY=1.65,HUNT_DISTORTION=5,FRACTURE_PRESSURE=65,FRACTURE_STEP=120,FRACTURE_DELAY=1.05,FRACTURE_OPEN=3.15,FRACTURE_RADIUS=9,FRACTURE_COST=5,FRACTURE_CAP=3;
 const edition=()=>GameEdition.channel==="TEST DOT"&&GameEdition.saveKey==="grimveil_dot_save_v1";
 const bounds=Object.freeze({
  world:Object.freeze({left:-1220,right:310,top:-340,bottom:340}),
  veil:Object.freeze({left:-8760,right:-7040,top:-350,bottom:350})
 });
 const siteDefs=Object.freeze([
  Object.freeze({id:"near",x:-7670,y:0,name:"Отголосок",cost:8}),
  Object.freeze({id:"middle",x:-8070,y:-100,name:"Осадок",cost:15}),
  Object.freeze({id:"deep",x:-8510,y:135,name:"Ядро",cost:25})
 ]);
 let q=null,briefKit="plain";
 const SEALED_RATE=1.5;
 const validKit=kit=>kit==="sealed"?"sealed":"plain";
 const sampleCost=(s,kit)=>kit==="sealed"?Math.ceil(s.cost/2):s.cost;
 const owner=()=>p?.ownerId||"solo";
 const ownsRun=()=>!!q&&edition()&&q.player===p;
 const active=()=>ownsRun()&&map===0&&owner()==="solo"&&!window.CampaignCoop?.active;
 const running=()=>active()&&!q.settled;
 const inVeil=()=>running()&&q.phase==="veil";
 const within=(a,r=RANGE)=>dist(p,a)<=r;
 function cleanPoint(x,y,r=28){
  const at=LocationGeometry.free(0,x,y,r);return Object.freeze({x:at.x,y:at.y});
 }
 function hide(){ $("dotExpAction").classList.add("hidden");$("dotExpDistortion").classList.add("hidden"); }
 // A normal start, return to menu or stale run must not carry expedition state.
 function leave(){
  if(!q)return;
  map=q.previousMap;q=null;hide();
  document.body.classList.remove("dot-expedition");
 }
 function beforeStart(options){
  if(options?.dotExpedition===true&&q&&!q.player&&map===0)return true;
  leave();return false;
 }
 function bind(player,enabled){
  if(!enabled||!q)return;
  q.player=player;surveyVisit(true);morbiusEncounterDone=true;challengeDiscovery=null;soulCache=null;
  document.body.classList.add("dot-expedition");$("sideQuestInteract").classList.add("hidden");
 }
 function startRun(hunt=false,kit="plain"){
  if(!edition()||state!=="menu"||window.CampaignCoop?.active||!heroUnlocked(hero))return false;
  leave();
  const previousMap=map;map=0;chosenChallenge=null;challengeDiscovery=null;
  q={previousMap,kit:validKit(kit),player:null,phase:"outbound",samples:new Set(),peak:0,pressure:0,spawnTimer:1.5,serial:0,
   camp:cleanPoint(0,0),gate:cleanPoint(-950,0,35),exit:cleanPoint(VEIL_BASE,0,35),
   sites:siteDefs.map(d=>Object.freeze({...d,...cleanPoint(d.x,d.y,26)})),
   breach:cleanPoint(-8410,250,32),sacrificed:null,
   echo:cleanPoint(-8030,185,28),echoKnown:!!FieldJournal.snapshot().echoFirst,echoRead:false,echoListen:null,
   escortOrigin:cleanPoint(-7830,220,16),escort:{type:1,phase:FieldJournal.snapshot().escortFirst?"known":"waiting",x:0,y:0,gap:0},
   wardPoint:cleanPoint(-8090,-245,28),ward:{phase:"cold",left:0,relief:0},
   hunt:hunt===true?{phase:"armed",enemy:null,strike:null,cooldown:0,hits:0}:null,
   fracture:{seams:[],stride:0,cooldown:0,hits:0,opened:0},
   survey:{world:newSurvey(),veil:newSurvey()},entered:false,settled:false,settling:false,returnProof:false};
  Object.assign(q.escort,q.escortOrigin);
  start({dotExpedition:true});
  if(!active()){leave();return false;}
  hud();toast("ВЫЛАЗКА · НАЙДИ ЗАВЕСУ НА ЗАПАДЕ");return true;
 }
 const carried=()=>q.samples.size-(q.sacrificed?1:0);
 // The field sketch is strictly expedition-local. It records actual movement,
 // never the objective's distant coordinates or a pre-revealed terrain map.
 function newSurvey(){return {cells:new Set(),seen:new Set(),trail:[],last:null};}
 const surveyLayer=()=>q.phase==="veil"?"veil":"world";
 function surveyPoints(layer){return layer==="world"?[{id:"camp",name:"Костёр",kind:"camp",...q.camp},{id:"gate",name:"Вход в Завесу",kind:"gate",...q.gate}]:[
  {id:"exit",name:"Обратный проход",kind:"gate",...q.exit},...q.sites.map(s=>({...s,kind:"sample"})),{id:"breach",name:"Пролом",kind:"breach",...q.breach},{id:"echo",name:"Камень-свидетель",kind:"echo",...q.echo},{id:"ward",name:"Пепельная чаша",kind:"ward",...q.wardPoint},...(q.escort.phase!=="known"?[{id:"escort",name:"Место встречи с тенью",kind:"echo",...q.escortOrigin}]:[])];}
 function surveyVisit(force=false){
  if(!running()||state!=="play"||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
  const layer=surveyLayer(), b=bounds[layer],r=q.survey[layer];
  if(!force&&r.last&&dist(p,r.last)<12)return;
  r.last={x:p.x,y:p.y};
  const cols=Math.ceil((b.right-b.left)/SURVEY_CELL),rows=Math.ceil((b.bottom-b.top)/SURVEY_CELL),ix=Math.floor((p.x-b.left)/SURVEY_CELL),iy=Math.floor((p.y-b.top)/SURVEY_CELL);
  for(let y=Math.max(0,iy-2);y<Math.min(rows,iy+3);y++)for(let x=Math.max(0,ix-2);x<Math.min(cols,ix+3);x++){
   const cx=Math.min(b.right,b.left+(x+.5)*SURVEY_CELL),cy=Math.min(b.bottom,b.top+(y+.5)*SURVEY_CELL);
   if(Math.hypot(p.x-cx,p.y-cy)<=SURVEY_RADIUS)r.cells.add(y*cols+x);
  }
  for(const a of surveyPoints(layer))if(!r.seen.has(a.id)&&dist(p,a)<=SURVEY_RADIUS&&!LocationGeometry.firstBlock(0,p.x,p.y,a.x-p.x,a.y-p.y,0))r.seen.add(a.id);
  const last=r.trail.at(-1),d=last?dist(p,last):Infinity;if(!last||d>=SURVEY_STEP){r.trail.push({x:p.x,y:p.y,disjoint:!last||d>180});if(r.trail.length>SURVEY_MAX_TRAIL)r.trail.shift();}
 }
 function surveySnapshot(layer){
  if(!running())return null;layer??=surveyLayer();if(!["world","veil"].includes(layer)||layer==="veil"&&!q.entered)return null;
  const r=q.survey[layer],b=bounds[layer],cols=Math.ceil((b.right-b.left)/SURVEY_CELL),rows=Math.ceil((b.bottom-b.top)/SURVEY_CELL);
  return {layer,bounds:{...b},cols,rows,cell:SURVEY_CELL,cells:[...r.cells],trail:r.trail.map(a=>({...a})),points:surveyPoints(layer).filter(a=>r.seen.has(a.id)).map(a=>({id:a.id,name:a.name,kind:a.kind,x:a.x,y:a.y,collected:q.samples.has(a.id),lost:q.sacrificed===a.id,read:a.id==="echo"&&(q.echoRead||q.echoKnown)||a.id==="ward"&&q.ward.phase==="spent"})),player:surveyLayer()===layer?{x:p.x,y:p.y}:null};
 }
 function showSurvey(layer){
  if(!running()||state!=="pause")return false;
  const r=surveySnapshot(layer===undefined?surveyLayer():layer);if(!r)return false;
  const b=r.bounds,w=344,h=156,fx=x=>8+(x-b.left)/(b.right-b.left)*w,fy=y=>8+(y-b.top)/(b.bottom-b.top)*h,fmt=n=>Number(n).toFixed(1),mapPoint=a=>fmt(fx(a.x))+","+fmt(fy(a.y));
  const tile=r.cells.map(i=>{const x=i%r.cols,y=Math.floor(i/r.cols),ax=b.left+x*r.cell,ay=b.top+y*r.cell;return '<rect x="'+fmt(fx(ax))+'" y="'+fmt(fy(ay))+'" width="'+fmt(fx(Math.min(b.right,ax+r.cell))-fx(ax))+'" height="'+fmt(fy(Math.min(b.bottom,ay+r.cell))-fy(ay))+'" class="dot-map-surveyed"/>';}).join("");
  const trail=r.trail.map((a,i)=>(i===0||a.disjoint?"M":"L")+mapPoint(a)).join(" ");
  const styles={camp:["#d7b783","circle"],gate:["#bfbad5","gate"],sample:["#dac495","diamond"],breach:["#c89d6d","gate"],echo:["#a3c4b0","echo"],ward:["#b1d0d5","ward"]};
  const marker=a=>{const [col,kind]=styles[a.kind],x=fmt(fx(a.x)),y=fmt(fy(a.y)),fill=a.collected||a.read?"#a7c3a2":col,fade=a.lost?.45:1;return '<g data-survey-marker="'+a.id+'" transform="translate('+x+' '+y+')" opacity="'+fade+'"><title>'+a.name+'</title>'+ (kind==="circle"?'<circle r="4" fill="'+fill+'" stroke="#151719" stroke-width="1.3"/>':kind==="gate"?'<path d="M-4 4V-1L0-5L4-1V4Z" fill="#24232a" stroke="'+fill+'" stroke-width="1.25"/>':kind==="ward"?'<path d="M-5-3Q0 3 5-3L3 1H-3Z M0 1V5 M-3 5H3" fill="none" stroke="'+fill+'" stroke-width="1.3"/>':kind==="echo"?'<rect x="-3" y="-4" width="6" height="8" rx="1" fill="'+fill+'" stroke="#25282b"/>':'<path d="M0-5L4 0L0 5L-4 0Z" fill="'+fill+'" stroke="#28262b" stroke-width="1.2"/>')+'</g>';};
  const player=r.player?'<g data-survey-player="true" transform="translate('+fmt(fx(r.player.x))+' '+fmt(fy(r.player.y))+')"><circle r="7" fill="none" stroke="#eee6cf" stroke-width="1"/><circle r="2.6" fill="#eee6cf"/></g>':"";
  const label=r.layer==="world"?"Вальден":"За Завесой",legend=r.points.map(a=>'<li class="dot-map-key" data-survey-key="'+a.id+'"><i style="color:'+styles[a.kind][0]+'">'+(a.kind==="sample"?"◆":a.kind==="camp"?"●":a.kind==="echo"?"▪":a.kind==="ward"?"∪":"◇")+'</i><span>'+a.name+(a.lost?" · утрачен":a.collected?" · взят":a.read?(a.kind==="ward"?" · погасла":" · прочитано"):"")+'</span></li>').join("");
  const explored=Math.round(r.cells.length/(r.cols*r.rows)*100);
  $("toast").classList.add("hidden");
  panel(`<section class="gv-screen dot-exp-pause dot-exp-map">${gvHead("ПОЛЕВАЯ КАРТА",label,"pauseTab('game')")}
   <div class="dot-map-tabs"><button ${r.layer==="world"?'aria-current="true"':''} onclick="DotExpedition.showSurvey('world')">ВАЛЬДЕН</button><button ${!q.entered?'disabled':r.layer==="veil"?'aria-current="true"':''} onclick="DotExpedition.showSurvey('veil')">ЗА ЗАВЕСОЙ</button></div>
   <div class="dot-map-frame"><svg class="dot-map-svg" viewBox="0 0 360 172" role="img" aria-label="Разведанная часть ${label}"><rect x="8" y="8" width="344" height="156" rx="3" class="dot-map-fog"/>${tile}<rect x="8" y="8" width="344" height="156" rx="3" fill="none" stroke="#66626b" stroke-width=".65"/><path d="${trail}" class="dot-map-trail"/>${r.points.map(marker).join("")}${player}<g transform="translate(339 19)" fill="#cfc6b4" font-size="7" text-anchor="middle"><path d="M0 0L-3 7L0 5L3 7Z"/><text y="-2">С</text></g></svg><div class="dot-map-caption"><span>РАЗВЕДАНО ${explored}%</span><span>— СЛЕД · ○ ТЫ</span></div></div>
   <ul class="dot-map-legend">${legend}</ul><p class="gv-screen-intro">Туман скрывает неисследованные места. Карта запоминает путь только в этой вылазке и не показывает врагов.</p><button class="full start" onclick="resume()">ПРОДОЛЖИТЬ</button></section>`);return true;
 }
 function sacrifice(){return q.sites.filter(o=>q.samples.has(o.id)).sort((a,b)=>b.cost-a.cost)[0];}
 function open(){
  if(!edition()||state!=="menu"||window.CampaignCoop?.active)return false;
  state="dotBrief";briefKit="plain";
  panel(`<section class="gv-screen dot-exp-brief" aria-labelledby="dot-plan-heading">
   ${gvHead("TEST DOT · ЗАБЫТЫЙ ТРАКТ","ПЛАН ВЫЛАЗКИ","main()").replace("<h2>","<h2 id=\"dot-plan-heading\">")}
   <div class="dot-plan-route">
    <div class="dot-plan-meta"><span>${heroes[hero][0]}</span><span>${diff[level][0]}</span></div>
    <div class="dot-plan-subhead"><b>3 образца</b><span id="dot-plan-kit-status">ЦЕЛЬ: ВЕРНУТЬСЯ</span></div>
    <ol class="dot-plan-samples" aria-label="Образцы и прирост Искажения">${siteDefs.map(d=>`<li><span>${d.name}</span><b id="dot-plan-cost-${d.id}">+${d.cost}%</b></li>`).join("")}</ol>
    <p class="dot-plan-route-note">От костра к Завесе (запад) и обратно. Запись в журнал — только у костра.</p>
    <div class="dot-plan-risk"><div><b>40%</b><span>Убывает здоровье</span></div><div><b>${FRACTURE_PRESSURE}%</b><span>Разломы на следу</span></div></div>
    <p id="dot-plan-kit-risk" class="dot-plan-risk-note">Время и находки усиливают Искажение и врагов. Трещина: до +${FRACTURE_COST}%.</p>
   </div>
   <div class="dot-plan-choices" aria-label="Режим вылазки">
    <div class="dot-plan-choice"><button class="full start dot-exp-start" aria-describedby="dot-plan-normal-note" onclick="DotExpedition.fromBrief()">НАЧАТЬ ВЫЛАЗКУ</button><p id="dot-plan-normal-note">Обычный маршрут. Без Карателя.</p></div>
    <div class="dot-plan-choice"><button class="full dot-hunt-start" aria-describedby="dot-plan-hunt-note" onclick="DotExpedition.fromBrief(true)">ВЫЛАЗКА · ПЕЧАТЬ ОХОТЫ</button><p id="dot-plan-hunt-note">Первый образец привлечёт Карателя. Победи и вернись с находкой, чтобы записать охоту.</p></div>
    <p class="dot-plan-save-note">Прервёшь вылазку — потеряешь находки. Нет дополнительных денег или усилений. Старые награды и открытия локаций не меняются.</p>
   </div>
   <details class="dot-plan-reference"><summary><span>Полевые сведения</span><small>Снаряжение · 4 возможности</small></summary>
    <div class="dot-plan-reference-body">
     <div class="dot-kit-choice">
      <h3>Снаряжение · на одну вылазку</h3>
      <button id="dot-kit-plain" type="button" aria-pressed="true" onclick="DotExpedition.chooseKit('plain')"><b>Обычная сумка</b><span>Без изменений</span></button>
      <button id="dot-kit-sealed" type="button" aria-pressed="false" onclick="DotExpedition.chooseKit('sealed')"><b>Серебряный футляр</b><span>Искажение от образцов: 4 / 8 / 13%. После первой находки Искажение со временем растёт на 50% быстрее.</span></button>
      <p>Футляр выгоден для быстрого сбора, но опасен в долгом бою. Выбор бесплатный; не меняет награды или здоровье напрямую.</p>
     </div>
     <article><h3>Пролом · быстрый выход</h3><b>2+ образца · потеря одного</b><p>На дальнем краю пролом вернёт тебя к внешней Завесе, но заберёт самый насыщенный образец. Обычный выход сохраняет всё. В обоих случаях вернись к костру.</p></article>
     <article><h3>Камень-свидетель · эхо</h3><b>2+ образца · ${String(ECHO_SECONDS).replace(".",",")} с</b><p>На юге остановись у свидетеля. Движение или удар сорвут чтение; Искажение и враги не ждут. История сохранится только у костра.</p></article>
     <article><h3>Потерянная тень · сопровождение</h3><b>1+ образец · держись рядом</b><p>Проводи тень к обычному обратному проходу. Если оторваться на ${ESCORT_LOST} с, она исчезнет. Пролом её не переносит.</p></article>
     <article><h3>Пепельная чаша · передышка</h3><b>2+ образца · от ${WARD_PRESSURE}% Искажения</b><p>На севере зажги чашу один раз. ${WARD_SECONDS} с рядом с ней снижают Искажение, но бой не остановится и здоровье не восстановится.</p></article>
     <p class="dot-plan-reference-tip">Каратель заранее отмечает место удара. Уклонись от отметки: попадание добавляет до +${HUNT_DISTORTION}% Искажения. При высоком Искажении обходи открытые трещины или жди их закрытия.</p>
    </div>
   </details>
  </section>`);
  return true;
 }
 function chooseKit(kit){
  if(state!=="dotBrief"||!["plain","sealed"].includes(kit))return false;
  briefKit=kit;
  for(const name of ["plain","sealed"])$("dot-kit-"+name).setAttribute("aria-pressed",String(name===kit));
  for(const d of siteDefs)$("dot-plan-cost-"+d.id).textContent="+"+sampleCost(d,kit)+"%";
  $("dot-plan-kit-status").textContent=kit==="sealed"?"СЕРЕБРЯНЫЙ ФУТЛЯР":"ЦЕЛЬ: ВЕРНУТЬСЯ";
  $("dot-plan-kit-risk").textContent=kit==="sealed"?"После первой находки рост Искажения со временем +50%. Трещина: до +"+FRACTURE_COST+"%.":"Время и находки усиливают Искажение и врагов. Трещина: до +"+FRACTURE_COST+"%.";
  return true;
 }
 function fromBrief(hunt=false){if(state!=="dotBrief")return false;state="menu";return startRun(hunt===true,briefKit);}
 function clearedCombat(){
  for(const e of enemies)if(!e.dead)retireEnemy(e);
  enemies=[];clearProjectiles();gems=[];clearEffects();poisonPools=[];weaponZones.length=0;DragonCompanion.reset();resetMapEnemyHazards();resetCaveHazards();resetNightHazards();
  q.spawnTimer=2.2;
 }
 function relocate(point,side){
  if(q.hunt&&["armed","hunting"].includes(q.hunt.phase)&&q.phase==="return"){q.hunt.phase="escaped";q.hunt.strike=null;}

  if(q.ward.phase==="burning"){q.ward.phase="spent";q.ward.left=0;}
  q.echoListen=null;clearFractures();clearedCombat();p.x=point.x;p.y=point.y;p.burst=0;p.inv=Math.max(p.inv,.6);p.dx=side;p.dy=0;
  // Retire location-bound casts/minions. Keep earned class progression,
  // cooldowns, HP, XP and charge; no spatial effects can cross the gate.
  p.ultimateState=null;if(p.heraldShouts)p.heraldShouts.cast=null;
  if(p.archanit){const a=p.archanit;a.poison.clear();a.cocoons.length=a.minions.length=a.trail.length=0;a.pounce=a.flash=null;a.lastX=p.x;a.lastY=p.y;}
  release();surveyVisit(true);
 }
 function increase(n){
  q.pressure=Math.min(MAX_PRESSURE,q.pressure+Math.max(0,n));q.peak=Math.max(q.peak,q.pressure);
 }
 // High distortion remembers real footsteps. A fixed fissure forms behind a
 // moving player, never a homing attack or an invisible contact penalty.
 function clearFractures(){q.fracture.seams.length=0;q.fracture.stride=0;q.fracture.cooldown=0;}
 function fractureSnapshot(){if(!running())return null;const f=q.fracture;return {seams:f.seams.map(a=>({...a})),hits:f.hits,opened:f.opened,threshold:FRACTURE_PRESSURE};}
 function seamProjection(a,x,y){const dx=a.x2-a.x1,dy=a.y2-a.y1,k=clamp(((x-a.x1)*dx+(y-a.y1)*dy)/(dx*dx+dy*dy),0,1);return {x:a.x1+dx*k,y:a.y1+dy*k};}
 function seamCrossed(a,x0,y0,x1,y1){
  // Sweep real terrain-resolved motion; a fast dash cannot tunnel between
  // endpoints. A wall between a foot sample and the fissure prevents contact.
  const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/4));
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,v=seamProjection(a,x,y);
   if(Math.hypot(x-v.x,y-v.y)<=FRACTURE_RADIUS&&!LocationGeometry.firstBlock(0,x,y,v.x-x,v.y-y,0))return true;
  }
  return false;
 }
 function makeFracture(dx,dy,n){
  const b=bounds.veil,ux=-dy/n,uy=dx/n,x=p.x-dx/n*24,y=p.y-dy/n*24;
  if(x<b.left+5||x>b.right-5||y<b.top+5||y>b.bottom-5||LocationGeometry.blocked(0,x,y,5))return null;
  // Clip each tip to traversable ground. No line through stone or beyond
  // the map edge, and no short invisible sliver.
  const extent=dir=>{let reach=0;for(let i=5;i<=35;i+=5){const tx=x+ux*i*dir,ty=y+uy*i*dir;
   if(tx<b.left+4||tx>b.right-4||ty<b.top+4||ty>b.bottom-4||LocationGeometry.firstBlock(0,x,y,tx-x,ty-y,4))break;
   reach=i;}return reach;};
  const left=extent(-1),right=extent(1);if(left+right<35)return null;
  return {x1:x-ux*left,y1:y-uy*left,x2:x+ux*right,y2:y+uy*right,left:FRACTURE_DELAY,phase:"warning",spent:false};
 }
 function advanceFractures(dt,x0,y0){
  if(!inVeil())return;
  const f=q.fracture,dx=p.x-x0,dy=p.y-y0,n=Math.hypot(dx,dy);
  for(const a of f.seams){
   const prior=a.left;a.left-=dt;
   // Sweep only the active portion of this frame. Crossing before the
   // warning expires or after the rift shuts has no contact effect.
   let t0=0,t1=clamp(prior/dt,0,1);
   if(a.phase==="warning"&&a.left<=0){t0=t1;t1=clamp((prior+FRACTURE_OPEN)/dt,0,1);a.phase="open";a.left+=FRACTURE_OPEN;f.opened++;}
   if(a.phase==="open"&&t1>t0&&!a.spent&&seamCrossed(a,x0+dx*t0,y0+dy*t0,x0+dx*t1,y0+dy*t1)){
    a.spent=true;f.hits++;const before=q.pressure;increase(FRACTURE_COST);const gain=q.pressure-before;
    if(gain>0)toast("СЛЕД РАЗЛОМА · ИСКАЖЕНИЕ +"+(Math.round(gain*10)/10));
   }
  }
  f.seams=f.seams.filter(a=>a.left>0);
  f.cooldown=Math.max(0,f.cooldown-dt);
  if(q.pressure<FRACTURE_PRESSURE){f.stride=0;return;}
  if(n<=.01||p.burst>0)return;
  f.stride=Math.min(FRACTURE_STEP,f.stride+n);
  if(f.stride<FRACTURE_STEP||f.cooldown>0||f.seams.length>=FRACTURE_CAP)return;
  const a=makeFracture(dx,dy,n);
  if(a){f.seams.push(a);f.stride=0;f.cooldown=1.6;}
 }
 function interruptEcho(message){
  if(!q?.echoListen)return false;q.echoListen=null;if(message)toast(message);return true;
 }
 function advanceEcho(dt){
  const a=q.echoListen;if(!a)return;
  if(!inVeil()||!within(q.echo)||dist(p,a)>ECHO_STILL||p.burst>0){interruptEcho("ЭХО СОРВАНО · ОСТАНОВИСЬ У КАМНЯ");return;}
  a.elapsed=Math.min(ECHO_SECONDS,a.elapsed+dt);
  if(a.elapsed+1e-8>=ECHO_SECONDS){q.echoListen=null;q.echoRead=true;particle(q.echo.x,q.echo.y,"#b9d1c5",16);toast("ЭХО ПРОЧИТАНО · ДОСТАВЬ К КОСТРУ");}
 }
 GameEvents.on("player:hurt",e=>{if(inVeil()&&state==="play"&&e?.ownerId==="solo"&&e.appliedDamage>0)interruptEcho("ЭХО СОРВАНО · УДАР");});
 GameEvents.on("player:dash",()=>{if(inVeil()&&state==="play")interruptEcho("ЭХО СОРВАНО · РЫВОК");});
 function escortSnapshot(){if(!running())return null;const e=q.escort;return {phase:e.phase,x:e.x,y:e.y,gap:e.gap,origin:{...q.escortOrigin},close:escortCanExit()};}
 function escortCanExit(){const e=q?.escort;return !!(e&&e.phase==="following"&&dist(e,q.exit)<=ESCORT_EXIT_RANGE&&!LocationGeometry.firstBlock(0,e.x,e.y,q.exit.x-e.x,q.exit.y-e.y,0));}
 function escortLost(){if(q.escort.phase!=="following")return false;q.escort.phase="lost";q.escort.gap=0;return true;}
 function advanceEscort(dt){
  const e=q.escort;if(!inVeil()||e.phase!=="following"||p.hp<=0)return;
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d>ESCORT_MAX_GAP)e.gap+=dt;else e.gap=0;
  if(e.gap+1e-8>=ESCORT_LOST){escortLost();toast("ТЕНЬ РАСТВОРИЛАСЬ · ТЫ ОТОРВАЛСЯ");return;}
  // Uses the same collision steering as other walking actors; no instant
  // jumps to the player. A following memory is not a pet, target or attacker.
  const step=Math.min(Math.max(0,d-23),ESCORT_SPEED*dt);if(step>0)LocationGeometry.steer(0,e,dx/d*step,dy/d*step,10,1);
 }
 // A one-use physical ward. A player can fight and move inside its radius;
 // walls block relief, and the six-second lifetime runs even when absent.
 function wardInside(){return inVeil()&&dist(p,q.wardPoint)<=WARD_RADIUS&&!LocationGeometry.firstBlock(0,p.x,p.y,q.wardPoint.x-p.x,q.wardPoint.y-p.y,0);}
 function wardReady(){return inVeil()&&q.ward.phase==="cold"&&q.samples.size>=2&&q.pressure>=WARD_PRESSURE&&within(q.wardPoint)&&wardInside();}
 function wardSnapshot(){if(!running())return null;return {phase:q.ward.phase,left:q.ward.left,relief:q.ward.relief,point:{...q.wardPoint},radius:WARD_RADIUS,inside:wardInside(),ready:wardReady()};}
 function advanceDistortion(dt){
  const w=q.ward,rate=(1.3+level*.16)*(q.kit==="sealed"&&carried()>0?SEALED_RATE:1);
  if(w.phase!=="burning"){increase(dt*rate);return;}
  const span=Math.min(dt,w.left);
  if(wardInside()){
   const before=q.pressure;q.pressure=Math.max(0,before-WARD_RATE*span);w.relief+=before-q.pressure;
  }else increase(rate*span);
  w.left=Math.max(0,w.left-span);
  if(w.left<1e-8){w.left=0;w.phase="spent";}
  if(dt>span)increase(rate*(dt-span));
 }
 function interaction(){
  if(!running()||state!=="play"||p.hp<=0)return null;
  if(q.phase==="outbound"&&within(q.gate))return {kind:"enter",text:"ВОЙТИ В ЗАВЕСУ",point:q.gate};
  if(q.phase==="veil"){
   if(q.echoListen)return {kind:"echoCancel",text:"ЭХО · "+Math.max(0,ECHO_SECONDS-q.echoListen.elapsed).toFixed(1)+" С · ОТМЕНА",point:q.echo};
   if(within(q.exit))return {kind:"exit",text:q.escort.phase==="following"?(escortCanExit()?"ВЫВЕСТИ ТЕНЬ":"ВЫЙТИ · ТЕНЬ ОСТАНЕТСЯ"):"ВЕРНУТЬСЯ ИЗ ЗАВЕСЫ",point:q.exit};
   if(q.escort.phase==="waiting"&&q.samples.size>=1&&within(q.escort)&&!LocationGeometry.firstBlock(0,p.x,p.y,q.escort.x-p.x,q.escort.y-p.y,0))return {kind:"escort",text:"ПРОВОДИТЬ ТЕНЬ",point:q.escort};
   if(within(q.echo)&&q.samples.size>=2&&!q.echoKnown&&!q.echoRead&&p.burst<=0)return {kind:"echoStart",text:"ПРОЧИТАТЬ ЭХО · 3,2 С",point:q.echo};
   if(wardReady())return {kind:"ward",text:"ЗАЖЕЧЬ ЧАШУ · 6 С",point:q.wardPoint};
   if(within(q.breach)&&q.samples.size>=2&&!q.sacrificed)return {kind:"breach",text:"ПРОЛОМ · ОТДАТЬ: "+sacrifice().name.toUpperCase()+(q.escort.phase==="following"?" · ТЕНЬ ОСТАНЕТСЯ":""),point:q.breach};
   const s=q.sites.filter(o=>!q.samples.has(o.id)&&within(o)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
   if(s)return {kind:"sample",text:"ИССЛЕДОВАТЬ · "+s.name.toUpperCase(),point:s};
  }
  if(q.phase==="return"&&within(q.camp))return {kind:"camp",text:q.samples.size?"ЗАВЕРШИТЬ ВЫЛАЗКУ":"ВЕРНУТЬСЯ БЕЗ НАХОДОК",point:q.camp};
  return null;
 }
 function target(){
  if(q.phase==="outbound")return {point:q.gate,name:"Завеса"};
  if(q.phase==="return")return {point:q.camp,name:"Костёр"};
  if(q.escort.phase==="following")return {point:q.exit,name:"Обратный проход"};
  if(q.samples.size===siteDefs.length||q.pressure>=58||q.samples.size>0&&p.hp<p.max*.38)return {point:q.exit,name:"Обратный проход"};
  const s=q.sites.filter(o=>!q.samples.has(o.id)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
  return {point:s||q.exit,name:s?s.name:"Обратный проход"};
 }
 function interact(){
  const a=interaction();if(!a)return false;
  if(a.kind==="enter"){
   if(q.entered)return false;
   q.entered=true;q.phase="veil";q.pressure=0;relocate(q.exit,-1);toast("ЗА ЗАВЕСОЙ · НАЙДИ ОБРАЗЦЫ И ВЕРНИСЬ");
  }else if(a.kind==="escort"){
   q.escort.phase="following";q.escort.gap=0;toast("ДЕРЖИСЬ РЯДОМ · ПРОВОДИ ТЕНЬ К ВЫХОДУ");
  }else if(a.kind==="echoStart"){
   q.echoListen={x:p.x,y:p.y,elapsed:0};toast("НЕ ДВИГАЙСЯ · ЧТЕНИЕ ЭХА");
  }else if(a.kind==="echoCancel"){
   interruptEcho("ЧТЕНИЕ ПРЕРВАНО");
  }else if(a.kind==="sample"){
   if(q.samples.has(a.point.id))return false;
   const cost=sampleCost(a.point,q.kit);q.samples.add(a.point.id);increase(cost);particle(a.point.x,a.point.y,"#d4c2ed",12);
   toast("ОБРАЗЕЦ "+q.samples.size+"/3 · ИСКАЖЕНИЕ +"+cost);
  }else if(a.kind==="ward"){
   if(!wardReady())return false;q.ward.phase="burning";q.ward.left=WARD_SECONDS;$("toast").classList.add("hidden");
  }else if(a.kind==="breach"){
   if(q.samples.size<2||q.sacrificed)return false;
   const lost=sacrifice();q.sacrificed=lost.id;const ghostLost=escortLost();q.phase="return";relocate(q.gate,1);toast("ПРОЛОМ ЗАКРЫТ · "+lost.name.toUpperCase()+" УТРАЧЕН"+(ghostLost?" · ТЕНЬ ОСТАЛАСЬ":""));
  }else if(a.kind==="exit"){
   const freed=escortCanExit();if(freed)q.escort.phase="freed";else escortLost();q.phase="return";relocate(q.gate,1);toast(freed?"ТЕНЬ ВЫВЕДЕНА · ВЕРНИСЬ К КОСТРУ":q.samples.size?"НЕСИ НАХОДКИ К КОСТРУ":"ЗАВЕСА ПОЗАДИ · ВЕРНИСЬ К КОСТРУ");
  }else if(a.kind==="camp"){
   q.returnProof=true;return finish(q.samples.size?"return":"exit");
  }
  hud();return true;
 }
 // Journal checks the actual private settlement transaction and provenance,
 // not just a public string reason or the displayed count.
 function proof(outcome){
  if(!active()||!q.settling||q.settled||!["play","pause"].includes(state))return null;
  if(outcome==="return"&&(!q.entered||!q.returnProof||q.phase!=="return"||!within(q.camp)||p.hp<=0||q.samples.size<1))return null;
  if(outcome==="exit"&&p.hp<=0||outcome==="dead"&&p.hp>0||!["return","exit","dead"].includes(outcome))return null;
  return {found:q.samples.size,samples:outcome==="return"?carried():0,peak:Math.round(q.peak),...(q.kit==="sealed"?{kit:"sealed"}:{}),...(q.sacrificed?{sacrificed:1}:{}),...(outcome==="return"&&q.echoRead&&!q.echoKnown?{echo:true}:{}),...(outcome==="return"&&q.escort.phase==="freed"&&!q.sacrificed?{escort:true}:{}),...(outcome==="return"&&q.hunt?.phase==="defeated"?{hunt:true}:{})};
 }
 function finish(outcome){
  if(!active()||q.settling||q.settled||!["play","pause"].includes(state))return false;
  q.settling=true;const record=proof(outcome);
  if(!record){q.settling=false;return false;}
  const journal=FieldJournal.settle(outcome);
  q.settled=true;q.settling=false;q.echoListen=null;clearFractures();window.DeathReview?.finish(outcome==="dead"?"dead":"exit");RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold:0,duration:time,hp:p.hp,maxHp:p.max,outcome:outcome==="dead"?"dead":"exit",player:p});
  state="over";soundtrack.pause();release();clearedCombat();hide();document.body.classList.remove("dot-expedition");
  const head=outcome==="return"?"ВЫЛАЗКА ЗАВЕРШЕНА":outcome==="dead"?"ТЫ ПАЛ ВО ВРЕМЯ ВЫЛАЗКИ":q.returnProof?"ВОЗВРАЩЕНИЕ БЕЗ НАХОДОК":"ВЫЛАЗКА ПРЕРВАНА";
  panel('<section class="gv-screen dot-exp-result">'+gvHead("TEST DOT · ЭКСПЕДИЦИЯ",head,"main()")+
   '<p class="gv-screen-intro">'+(outcome==="return"?(journal?"Образцы доставлены к костру. Возвращение записано в полевой журнал.":"Образцы доставлены, но запись журнала не подтверждена."):"Находки не доставлены. Они остались за Завесой.")+'</p>'+
   '<div class="pause-overview"><div><b>'+clock(time)+'</b><span>ВРЕМЯ</span></div><div><b>'+record.samples+'/3</b><span>ДОСТАВЛЕНО</span></div><div><b>'+record.peak+'%</b><span>МАКС. ИСКАЖЕНИЕ</span></div><div><b>'+kills+'</b><span>УБИЙСТВ</span></div></div>'+
   (q.kit==="sealed"?'<p class="gv-screen-intro">Снаряжение: Серебряный футляр.</p>':"")+
   (q.sacrificed?'<p class="gv-screen-intro">Пролом забрал образец: '+q.sites.find(o=>o.id===q.sacrificed).name+'.</p>':'')+
   (record.echo&&journal?'<p class="gv-screen-intro">Эхо камня-свидетеля внесено в полевой журнал.</p>':q.echoRead&&outcome!=="return"?'<p class="gv-screen-intro">Неподтверждённое эхо осталось за Завесой.</p>':'')+
   (record.hunt&&journal?'<p class="gv-screen-intro">Каратель повержен. Охота подтверждена в полевом журнале.</p>':q.hunt&&outcome==="return"?'<p class="gv-screen-intro">Охота не подтверждена: Каратель остался за Завесой.</p>':"")+
   (record.escort&&journal?'<p class="gv-screen-intro">Потерянная тень возвращена. Её имя внесено в полевой журнал.</p>':q.escort.phase==="freed"&&outcome!=="return"?'<p class="gv-screen-intro">Возвращение тени не подтверждено у костра.</p>':'')+
   '<button class="full start" onclick="DotExpedition.retry()">ЕЩЁ ВЫЛАЗКА</button><button class="full" onclick="main();FieldJournal.open()">ПОЛЕВОЙ ЖУРНАЛ</button><button class="full" onclick="main()">В МЕНЮ</button></section>');
  return true;
 }
 function retry(){if(!q?.settled||state!=="over")return false;const hunt=!!q.hunt,kit=q.kit;main();return startRun(hunt,kit);}
 function abandon(){return running()&&state==="pause"?finish(p.hp<=0?"dead":"exit"):false;}
 function pauseContent(){
  const t=target(),hp=Math.ceil(Math.max(0,p.hp)),max=Math.ceil(p.max),veil=q.phase==="veil";
  return `<section class="gv-screen gv-pause-screen dot-exp-pause">${gvHead("TEST DOT · ЭКСПЕДИЦИЯ","ПАУЗА","resume()")}
   <div class="dot-run-summary">
    <div><span>ЗДОРОВЬЕ</span><b data-dot-summary="hp">${hp}/${max}</b></div>
    <div><span>ОБРАЗЦЫ</span><b data-dot-summary="samples">${carried()}/3</b></div>
    <div><span>ИСКАЖЕНИЕ</span><b data-dot-summary="pressure">${veil?Math.floor(q.pressure)+"%":"Вне Завесы"}</b></div>
    <p data-dot-summary="route"><span>Цель</span> ${t.name} · ${Math.ceil(dist(p,t.point)/12)} м${q.kit==="sealed"?" · Футляр":""}</p>
   </div>
   <button class="full start" onclick="resume()">ПРОДОЛЖИТЬ</button><button class="full dot-map-open" onclick="pauseTab('map')">ПОЛЕВАЯ КАРТА</button><button class="full" onclick="pauseTab('settings')">НАСТРОЙКИ</button>${RunShop.pauseItems()}
   <button class="full pause-exit" onclick="DotExpedition.confirmAbandon()">ПОКИНУТЬ ВЫЛАЗКУ</button></section>`;
 }
 function confirmAbandon(){
  if(!running()||state!=="pause")return;
  panel('<section class="gv-screen dot-exp-pause">'+gvHead("TEST DOT · ЭКСПЕДИЦИЯ","ПОКИНУТЬ ВЫЛАЗКУ?","pauseTab(\'game\')")+
   '<p>Все недоставленные образцы будут потеряны. Старый баланс и покупки не затрагиваются.</p><button class="full start" onclick="pauseTab(\'game\')">ОСТАТЬСЯ</button><button class="full pause-exit" onclick="DotExpedition.abandon()">ПОКИНУТЬ</button></section>');
 }
 function clampPlayer(){
  const b=bounds[q.phase==="veil"?"veil":"world"];
  p.x=clamp(p.x,b.left,b.right);p.y=clamp(p.y,b.top,b.bottom);
 }
 function spawnAt(){
  const veil=inVeil(),cap=veil?Math.min(12,5+Math.floor(q.pressure/15)):3;
  if(enemies.filter(e=>!e.dead).length>=cap||!veil&&dist(p,q.camp)<160)return false;
  const b=bounds[veil?"veil":"world"],i=q.serial++;
  // Reuse canonical enemy spawn and authentic class-specific behavior; pick a
  // free point on a ring, away from the camp and within the finite region.
  for(let k=0;k<12;k++){
   const angle=(i*2.399963+k*Math.PI/6),radius=Math.min(410,enemySpawnDistance(angle,false));
   const a=LocationGeometry.free(0,clamp(p.x+Math.cos(angle)*radius,b.left+20,b.right-20),clamp(p.y+Math.sin(angle)*radius,b.top+20,b.bottom-20),12);
   if(a.x<b.left+10||a.x>b.right-10||a.y<b.top+10||a.y>b.bottom-10||dist(p,a)<105||!veil&&dist(q.camp,a)<165||LocationGeometry.blocked(0,a.x,a.y,12))continue;
   if(Math.abs(a.x-p.x)<W/2+18&&Math.abs((a.y-p.y)*.72)<H/2+18)continue;
   if(enemies.some(e=>!e.dead&&dist(e,a)<24))continue;
   const mix=veil?(q.pressure<24?[0,1,3]:q.pressure<58?[0,1,3,5]:[1,3,5,0,3]):[0,0,1];
   const hunt=veil&&q.hunt?.phase==="armed"&&q.samples.size>=1;
   const type=hunt?3:mix[i%mix.length],factor=veil?1+q.pressure*.012:.78;
   const e=spawn(false,type,{dotExpedition:true,x:a.x,y:a.y,hp:factor*(hunt?2:1),damage:veil?.85+q.pressure*.012:.70});
   if(e&&hunt){
    e.dotHunter=true;e.speed=75;e.bossTitle="Каратель";q.hunt.phase="hunting";q.hunt.enemy=e;q.hunt.cooldown=.35;
    toast("КАРАТЕЛЬ ИДЁТ ПО ТВОЕМУ СЛЕДУ");
   }
   return !!e;
  }
  return false;
 }
 // One existing spawn slot, real native damage and death. No extra spawn
 // scheduler, no contact DPS or unavoidable/re-aimed hits.
 function hunterSnapshot(){
  const h=q?.hunt;if(!running()||!h)return null;
  const e=h.enemy;return {phase:h.phase,x:e?.x??null,y:e?.y??null,hp:e?.hp??null,max:e?.max??null,cooldown:h.cooldown,hits:h.hits,strike:h.strike?{...h.strike}:null,radius:HUNT_RADIUS};
 }
 const ownsHunter=e=>inVeil()&&q.hunt?.phase==="hunting"&&q.hunt.enemy===e&&!e.dead;
 function hunterFight(e,dt){
  if(!ownsHunter(e))return false;
  const h=q.hunt,b=bounds.veil,los=(x,y)=>!LocationGeometry.firstBlock(0,e.x,e.y,x-e.x,y-e.y,0);
  // Frozen/fear-cancelled attacks never become hidden deferred hits.
  if(e.frozen>0||window.HeraldShouts?.fear(e)){
   if(h.strike){h.strike=null;h.cooldown=HUNT_RECOVERY;e.dotHunterWarn=false;e.attackAnim=0;}
   return true;
  }
  if(h.strike){
   const a=h.strike;a.left=Math.max(0,a.left-dt);
   if(a.left>1e-8)return true;
   h.strike=null;h.cooldown=HUNT_RECOVERY;e.dotHunterWarn=false;
   e.attackAnim=.27;e.attackKind="hunt-strike";e.attackTX=a.x;e.attackTY=a.y;GameEvents.emit("enemy:attack",e);
   if(los(a.x,a.y)&&dist(p,a)<=HUNT_RADIUS&&!LocationGeometry.firstBlock(0,a.x,a.y,p.x-a.x,p.y-a.y,0)){
    const hp=p.hp;takeDamage(e.damage*1.12,e);
    if(p.hp<hp){increase(HUNT_DISTORTION);h.hits++;}
   }
   particle(a.x,a.y,"#aa735d",12);return true;
  }
  h.cooldown=Math.max(0,h.cooldown-dt);
  if(h.cooldown>.45)return true; // grounded recovery, no contact or pursuit
  const n=dist(e,p),visible=Math.abs(e.x-p.x)<=W/2-4&&Math.abs((e.y-p.y)*.72)<=H/2-4;
  if(h.cooldown<=1e-8&&n<=HUNT_RANGE&&visible&&los(p.x,p.y)){
   h.strike={x:p.x,y:p.y,left:HUNT_WARN};
   e.dotHunterWarn=true;e.attackAnim=0;e.attackKind="hunt-warning";e.attackTX=p.x;e.attackTY=p.y;
   return true;
  }
  if(n>24){
   const slow=Math.min(time<Math.max(e.chainSlowUntil||0,e.webSlowUntil||0)?LEINAD_WEB.slow:1,time<(e.relicSlowUntil||0)?.65:1);
   const step=Math.min(n-24,e.speed*dt*slow);LocationGeometry.steer(0,e,(p.x-e.x)/n*step,(p.y-e.y)/n*step,11,1);
   e.x=clamp(e.x,b.left+11,b.right-11);e.y=clamp(e.y,b.top+11,b.bottom-11);
  }
  return true;
 }
 GameEvents.on("enemy:death",e=>{
  if(!inVeil()||q.hunt?.phase!=="hunting"||q.hunt.enemy!==e||!e.dead||e.killOwnerId!=="solo"||e.hp>0)return;
  q.hunt.phase="defeated";q.hunt.strike=null;toast("КАРАТЕЛЬ ПОВЕРЖЕН · ВЕРНИСЬ С ОБРАЗЦОМ");
 });
 function update(dt){
  if(!running()||state!=="play"||!Number.isFinite(dt)||dt<=0)return;
  time+=dt;window.DeathReview?.sample();
  if(Math.floor(time*2)!==Math.floor((time-dt)*2))RunAnalytics.sample("solo",time,p.hp,p.max,hero);
  const footX=p.x,footY=p.y;updatePlayer(dt);clampPlayer();surveyVisit();advanceEscort(dt);
  if(inVeil()){
   advanceDistortion(dt);advanceFractures(dt,footX,footY);
   if(q.pressure>=40){
    const before=Math.max(0,p.hp),loss=p.max*(.006+Math.max(0,q.pressure-40)*.00034)*dt;
    p.hp=Math.max(0,p.hp-loss);
    if(before>p.hp)GameEvents.emit("player:hp-cost",{ownerId:"solo",hero,kind:"dot-distortion",appliedDamage:before-p.hp,hpAfter:p.hp,maxHp:p.max});
   }
  }
  if(p.hp>0){
   q.spawnTimer-=dt;
   if(q.spawnTimer<=0){const spawned=spawnAt();q.spawnTimer=spawned?(inVeil()?Math.max(.85,2.4-q.pressure*.017):3.1):.8;}
   window.HeraldShouts?.tick();updateHeroUltimate(dt);updateWeapons(dt);window.Archanit?.update(dt);
   if(state!=="play")return;
   updateEnemies(dt);if(q.hunt?.phase==="hunting"&&q.hunt.enemy.dead){q.hunt.phase="escaped";q.hunt.strike=null;}updateMapEnemyHazards(dt);updateCaveHazards(dt);updateNightHazards(dt);updateEnemyShots(dt);updatePlayerShots(dt);
   if(state!=="play")return;
   for(const g of gems){
    const n=dist(p,g);if(n<RunShop.magnet()){const f=Math.min(1,dt*10);g.x+=(p.x-g.x)*f;g.y+=(p.y-g.y)*f;}
    if(n<11){p.xp+=CursedVows.gemXP(g.value*balanceProfile().xpScale*(1+p.xpBonus));g.used=true;}
   }
   enemies=enemies.filter(e=>!e.dead);
   recycleExpired(shots,shotPool);recycleExpired(enemyShots,enemyShotPool);gems=gems.filter(g=>!g.used&&dist(p,g)<900).slice(-200);
  }
  relicLethalSave();
  if(p.hp<=0){
   if(hero===2&&!challengeNoHeal()&&p.rangerReviveUsed<p.rangerRevives){p.rangerReviveUsed++;p.hp=Math.max(1,Math.round(p.max*.38));p.inv=2.2;GameEvents.emit("player:revive",{ownerId:"solo",hero});}
   else{finish("dead");return;}
  }
  advanceEcho(dt);
  if(p.xp>=p.need){p.xp-=p.need;p.need=Math.floor(p.need*balanceProfile().xpRamp)+3;p.hp=Math.min(p.max,p.hp+p.max*balanceProfile().levelHeal);p.lv++;hide();upgrade();return;}
  soundtrack.updateScene?.(dt);hud();
 }
 function hud(){
  if(!running()||state!=="play"){hide();return;}
  const t=target(),a=interaction(),hp=Math.max(0,p.hp);
  $("stats").textContent=heroes[hero][0]+" · "+Math.ceil(hp)+"/"+Math.ceil(p.max);
  $("hp").style.width=clamp(hp/p.max*100,0,100)+"%";$("xp").style.width=clamp(p.xp/p.need*100,0,100)+"%";
  $("timer").textContent="ОБРАЗЦЫ "+carried()+"/3 · "+clock(time);
  $("boss").textContent=t.name+" · "+Math.ceil(dist(p,t.point)/12)+" м"+(inVeil()&&q.samples.size>=2&&dist(p,q.breach)<440?" · Пролом "+Math.ceil(dist(p,q.breach)/12)+" м (−1)":"")+(inVeil()&&!q.echoKnown&&!q.echoRead&&dist(p,q.echo)<300?" · Эхо "+Math.ceil(dist(p,q.echo)/12)+" м":"")+(inVeil()&&q.escort.phase==="following"?" · Тень "+Math.ceil(dist(p,q.escort)/12)+" м"+(q.escort.gap>0?" · теряется":""):inVeil()&&q.escort.phase==="waiting"&&dist(p,q.escort)<220?" · Тень "+Math.ceil(dist(p,q.escort)/12)+" м":"");
  if(inVeil()&&q.hunt?.phase==="hunting")$("boss").textContent+=" · Каратель "+Math.ceil(dist(p,q.hunt.enemy)/12)+" м";
  if(inVeil()&&q.ward.phase==="burning")$("boss").textContent+=" · Чаша "+Math.ceil(q.ward.left)+" с"+(wardInside()?" · в свете":" · вне света");
  $("dotExpDistortion").classList.toggle("hidden",!inVeil());$("dotExpDistortionValue").textContent=Math.floor(q.pressure)+"%";
  $("dotExpDistortionFill").style.width=q.pressure+"%";$("dotExpDistortion").setAttribute("aria-valuenow",String(Math.floor(q.pressure)));
  $("dotExpAction").classList.toggle("hidden",!a);if(a)$("dotExpAction").textContent=a.text;
  $("dash").textContent=p.dash>0?p.dash.toFixed(1):"РЫВОК";
  $("skills").textContent="";refreshHeroUltimateUI();window.HeraldShouts?.updateUI();
 }
 function drawGround(){
  if(!running())return;
  c.save();
  if(inVeil()){
   const alpha=.10+q.pressure*.0022;c.fillStyle="rgba(57,38,78,"+alpha+")";c.fillRect(0,0,W,H);
   c.strokeStyle="rgba(178,157,191,"+(.07+q.pressure*.0014)+")";c.lineWidth=.8;
   // Deterministic lines are fixed in the world, not a second effects loop.
   for(let gx=Math.floor((p.x-W/2)/94);gx<=Math.floor((p.x+W/2)/94);gx++)for(let gy=Math.floor((p.y-H)/106);gy<=Math.floor((p.y+H)/106);gy++){
    if(hash(gx,gy)>q.pressure*.006+.08)continue;const x=X(gx*94),y=Y(gy*106);
    c.beginPath();c.moveTo(x-15,y);c.lineTo(x-3,y-5);c.lineTo(x+2,y+2);c.lineTo(x+14,y-6);c.stroke();
   }
   if(q.ward.phase==="burning")drawWardLight();
   drawFractures();
   const a=q.hunt?.strike;if(a){
    const x=X(a.x),y=Y(a.y),r=HUNT_RADIUS;c.save();c.translate(x,y);c.scale(1,.72);
    c.fillStyle="rgba(111,48,42,.35)";c.strokeStyle="#bd8274";c.lineWidth=1.5;
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();
    c.strokeStyle="#e0b3a0";c.lineWidth=1.2;c.beginPath();c.arc(0,0,r*.78,0,Math.PI*2*(1-a.left/HUNT_WARN));c.stroke();c.restore();
   }
  }
  // A dark boundary mist makes the finite route edge visible before the
  // collision clamp, rather than an unexplained invisible wall.
  const b=bounds[q.phase==="veil"?"veil":"world"],left=X(b.left),right=X(b.right),top=Y(b.top),bottom=Y(b.bottom);
  c.fillStyle="rgba(13,14,18,.73)";
  if(left>0)c.fillRect(0,0,left,H);if(right<W)c.fillRect(right,0,W-right,H);
  if(top>0)c.fillRect(Math.max(0,left),0,Math.min(W,right)-Math.max(0,left),top);
  if(bottom<H)c.fillRect(Math.max(0,left),bottom,Math.min(W,right)-Math.max(0,left),H-bottom);
  for(const [a,d,n] of [[left,left+18,"x"],[right,right-18,"x"],[top,top+14,"y"],[bottom,bottom-14,"y"]]){
   if(n==="x"?Math.min(a,d)>W||Math.max(a,d)<0:Math.min(a,d)>H||Math.max(a,d)<0)continue;
   const g=n==="x"?c.createLinearGradient(a,0,d,0):c.createLinearGradient(0,a,0,d);g.addColorStop(0,"#0d0e12aa");g.addColorStop(1,"#0d0e1200");c.fillStyle=g;
   if(n==="x")c.fillRect(Math.min(a,d),0,Math.abs(a-d),H);else c.fillRect(0,Math.min(a,d),W,Math.abs(a-d));
  }
  c.restore();
 }
 function drawFractures(){
  for(const a of q.fracture.seams){
   const x1=X(a.x1),y1=Y(a.y1),x2=X(a.x2),y2=Y(a.y2);
   if(Math.max(x1,x2)<-20||Math.min(x1,x2)>W+20||Math.max(y1,y2)<-20||Math.min(y1,y2)>H+20)continue;
   const dx=x2-x1,dy=y2-y1,n=Math.max(1,Math.hypot(dx,dy)),ux=-dy/n,uy=dx/n,warning=a.phase==="warning",fade=a.spent?.24:warning?.58+.30*(1-a.left/FRACTURE_DELAY):Math.min(1,a.left/.5);
   c.save();c.globalAlpha=fade;c.lineJoin="miter";c.lineCap="round";
   const ts=[0,.13,.24,.31,.47,.59,.65,.82,1],offsets=[0,2.2,-2.4,1.3,-4.1,-.8,3,-2,0],widths=[.2,2.3,1.2,3.9,2.4,3.5,1.7,2.7,.2];
   const nodes=ts.map((t,i)=>({x:x1+dx*t+ux*offsets[i],y:y1+dy*t+uy*offsets[i],w:widths[i]}));
   const trace=()=>{c.beginPath();c.moveTo(nodes[0].x,nodes[0].y);for(const v of nodes.slice(1))c.lineTo(v.x,v.y);};
   if(!warning){
    // Irregular broken-earth banks: tapered tips, chipped sides, a hairline
    // of hot material, not a uniform outlined zigzag or a filled UI stripe.
    const bank=scale=>{c.beginPath();for(let i=0;i<nodes.length;i++){const v=nodes[i],x=v.x+ux*v.w*scale,y=v.y+uy*v.w*scale;i?c.lineTo(x,y):c.moveTo(x,y);}for(let i=nodes.length-1;i>=0;i--){const v=nodes[i];c.lineTo(v.x-ux*v.w*scale*.9,v.y-uy*v.w*scale*.9);}c.closePath();};
    bank(1.7);c.fillStyle="#29262c";c.fill();
    bank(1);c.fillStyle="#17151a";c.fill();
    trace();c.strokeStyle=a.spent?"#60535d":"#a96d68";c.lineWidth=2.1;c.stroke();
    trace();c.strokeStyle=a.spent?"#79646b":"#e6b29a";c.lineWidth=.85;c.stroke();
    for(const i of [1,3,5,7]){const v=nodes[i],j=i%4===1?1:-1;c.beginPath();c.moveTo(v.x+ux*(v.w+2)*j,v.y+uy*(v.w+2)*j);c.lineTo(v.x+ux*(v.w+5)*j+dx*.02,v.y+uy*(v.w+5)*j+dy*.02);c.lineTo(v.x+ux*(v.w+2.6)*j+dx*.06,v.y+uy*(v.w+2.6)*j+dy*.06);c.closePath();c.fillStyle="#7e6a63";c.fill();}
   }else{
    trace();c.strokeStyle="#2a2631";c.lineWidth=3.1;c.stroke();trace();c.strokeStyle="#d1bfdc";c.lineWidth=1.1;c.stroke();
   }
   for(const i of [2,4,6]){const v=nodes[i],j=i===4?1:-1;c.beginPath();c.moveTo(v.x,v.y);c.lineTo(v.x+ux*5*j+dx*.035,v.y+uy*5*j+dy*.035);c.lineTo(v.x+ux*10*j+dx*.08,v.y+uy*10*j+dy*.08);c.lineWidth=warning?.8:1.4;c.strokeStyle=warning?"#bba8c9":"#211d26";c.stroke();if(!warning){c.lineWidth=.55;c.strokeStyle=a.spent?"#705d65":"#b98a79";c.stroke();}}
   if(warning){const t=1-a.left/FRACTURE_DELAY;c.beginPath();c.moveTo(x1,y1);c.lineTo(x1+dx*t,y1+dy*t);c.strokeStyle="#f1d8ce";c.lineWidth=.65;c.stroke();}
   c.restore();
  }
 }
 function drawWardLight(){
  const x=X(q.wardPoint.x),y=Y(q.wardPoint.y),r=WARD_RADIUS,a=0.21+0.13*Math.min(1,q.ward.left);
  if(x<-r||y<-r||x>W+r||y>H+r)return;
  c.save();c.translate(x,y);c.scale(1,.72);
  const g=c.createRadialGradient(0,0,9,0,0,r);g.addColorStop(0,"rgba(163,206,211,.16)");g.addColorStop(.82,"rgba(163,206,211,.11)");g.addColorStop(1,"rgba(163,206,211,.015)");c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  c.strokeStyle="rgba(182,220,218,"+a+")";c.lineWidth=1.1;c.setLineDash([6,5]);c.stroke();c.restore();
 }
 function drawWard(){
  const x=X(q.wardPoint.x),y=Y(q.wardPoint.y),w=q.ward;if(x<-70||y<-80||x>W+70||y>H+70)return;
  if(!window.ForestLandmarks?.eventProp("altar",x,y,"#aacdd4")){
   c.save();c.translate(x,y);c.fillStyle="#433b36";c.strokeStyle="#807770";c.fillRect(-8,-16,16,15);c.strokeRect(-8,-16,16,15);c.beginPath();c.ellipse(0,-19,14,5,0,0,Math.PI*2);c.fill();c.stroke();c.restore();
  }
  c.save();c.textAlign="center";c.font="600 8px system-ui";c.fillStyle=w.phase==="spent"?"#a4a19a":"#d5e5e3";
  if(w.phase==="burning"){
   // Existing public painted flame, not a cut-out geometric icon. A dim
   // halo remains available while its image loads or in painted fallback.
   if(!window.ForestLandmarks?.fire(x,y-35,.76,13)){
    const glow=c.createRadialGradient(x,y-37,0,x,y-37,10);glow.addColorStop(0,"rgba(239,221,173,.82)");glow.addColorStop(1,"rgba(239,221,173,0)");c.fillStyle=glow;c.fillRect(x-10,y-47,20,20);
   }
   c.fillStyle="#d5e5e3";
  }
  c.fillText(w.phase==="spent"?"ЧАША · ПОГАСЛА":w.phase==="burning"?"ЧАША · "+Math.ceil(w.left)+" С":q.samples.size<2?"ЧАША · 2 ОБРАЗЦА":q.pressure<WARD_PRESSURE?"ЧАША · 30% ИСКАЖЕНИЯ":"ПЕПЕЛЬНАЯ ЧАША",Math.max(58,Math.min(W-58,x)),y+(w.phase==="burning"?WARD_RADIUS*.72+5:12));c.restore();
 }
 function mark(point,kind){
  const x=X(point.x),y=Y(point.y);if(x<-60||y<-70||x>W+60||y>H+70)return;
  if(window.ForestLandmarks?.expeditionProp(x,y,kind,point.id)){
   if(kind==="echo"){drawEchoLabel(x,y);}
   if(kind==="breach"){c.save();c.font="600 7px system-ui";c.textAlign="center";c.fillStyle="#e4cba3";c.fillText(q.samples.size>=2?"ПРОЛОМ · −1":"ПРОЛОМ · 2 ОБРАЗЦА",x,y+10);c.restore();}
   return;
  }
  c.save();c.translate(x,y);
  if(kind==="gate"||kind==="exit"){
   const cold=kind==="gate",rail=cold?"#b6b5c5":"#a88b62",shade=cold?"#514e62":"#594130";
   c.fillStyle="#15161f";c.fillRect(-28,-7,56,7);c.strokeStyle=shade;c.lineWidth=7;
   c.beginPath();c.moveTo(-25,0);c.lineTo(-25,-38);c.lineTo(0,-62);c.lineTo(25,-38);c.lineTo(25,0);c.stroke();
   c.strokeStyle=rail;c.lineWidth=2;c.stroke();
   const g=c.createLinearGradient(-24,0,24,0);g.addColorStop(0,cold?"#7f759844":"#92704d66");g.addColorStop(.5,cold?"#c9bfd2aa":"#c89b5b88");g.addColorStop(1,cold?"#7f759844":"#513c4666");
   c.fillStyle=g;c.beginPath();c.moveTo(-22,-36);c.lineTo(0,-57);c.lineTo(22,-36);c.lineTo(22,-4);for(let n=22;n>=-22;n-=4)c.lineTo(n,-5+Math.sin(anim*2+n*.26)*(cold?2:5));c.closePath();c.fill();
   c.strokeStyle=rail;c.globalAlpha=.6;c.lineWidth=.9;
   for(let n=-18;n<=18;n+=6){c.beginPath();c.moveTo(n,-37-Math.max(0,20-Math.abs(n)));c.quadraticCurveTo(n+Math.sin(anim*2+n)*3,-25,n,-6);c.stroke();}
  }else if(kind==="breach"){
   // Fractured, narrow stone passage: bronze seams and a dark opening,
   // not the silver main curtain or the amber return chapel.
   c.fillStyle="#15151b";c.beginPath();c.ellipse(0,0,29,8,0,0,Math.PI*2);c.fill();
   c.fillStyle="#25232a";c.beginPath();c.moveTo(-26,0);c.lineTo(-20,-39);c.lineTo(-4,-49);c.lineTo(-6,-28);c.lineTo(-12,-7);c.closePath();c.fill();
   c.beginPath();c.moveTo(11,0);c.lineTo(7,-26);c.lineTo(16,-47);c.lineTo(26,-28);c.lineTo(29,0);c.closePath();c.fill();
   c.strokeStyle="#846f5c";c.lineWidth=2;c.beginPath();c.moveTo(-23,-2);c.lineTo(-18,-35);c.lineTo(-7,-44);c.moveTo(14,-2);c.lineTo(10,-24);c.lineTo(16,-43);c.lineTo(23,-28);c.stroke();
   const g=c.createLinearGradient(-8,0,10,0);g.addColorStop(0,"#16131d");g.addColorStop(.5,"#dbaf7a88");g.addColorStop(1,"#16131d");
   c.fillStyle=g;c.beginPath();c.moveTo(-10,-5);c.lineTo(-4,-39);c.lineTo(5,-30);c.lineTo(10,-4);c.closePath();c.fill();
   c.font="600 7px system-ui";c.textAlign="center";c.fillStyle="#e4cba3";c.fillText(q.samples.size>=2?"ПРОЛОМ · −1":"ПРОЛОМ · 2 ОБРАЗЦА",0,10);
  }else if(kind==="echo"){
   c.strokeStyle="#728c80";c.fillStyle="#293531";c.lineWidth=1.5;c.beginPath();c.moveTo(-19,0);c.lineTo(-14,-18);c.lineTo(-8,-27);c.lineTo(7,-24);c.lineTo(15,-13);c.lineTo(18,0);c.closePath();c.fill();c.stroke();
   c.strokeStyle="#b9d1c5";c.beginPath();c.moveTo(-7,-17);c.lineTo(0,-11);c.lineTo(7,-17);c.stroke();
  }else if(kind==="camp"){
   c.fillStyle="#352c23";c.fillRect(-19,0,38,6);c.strokeStyle="#806341";c.lineWidth=3;c.beginPath();c.moveTo(-10,1);c.lineTo(10,-2);c.moveTo(-10,-2);c.lineTo(10,1);c.stroke();
   c.fillStyle="#d49d5e";c.beginPath();c.moveTo(-7,-3);c.quadraticCurveTo(-9,-12,0,-18+Math.sin(anim*3)*2);c.quadraticCurveTo(8,-11,7,-3);c.closePath();c.fill();
   c.fillStyle="#f2d6a0";c.fillRect(-2,-7,4,5);
  }else{
   c.fillStyle="#252633";c.fillRect(-12,0,24,6);c.fillRect(-7,-11,14,12);
   c.strokeStyle="#8f849e";c.lineWidth=1.5;c.strokeRect(-7,-11,14,12);
   c.fillStyle=point.id==="deep"?"#d2a29a":point.id==="middle"?"#c5b0d8":"#bac9d0";c.beginPath();c.moveTo(0,-24);c.lineTo(7,-14);c.lineTo(0,-7);c.lineTo(-7,-14);c.closePath();c.fill();
   c.strokeStyle="#e1d5ec";c.lineWidth=.8;c.stroke();
  }
  c.restore();if(kind==="echo")drawEchoLabel(x,y);
 }
 function drawEchoLabel(x,y){
  c.save();c.textAlign="center";c.font="600 7px system-ui";c.fillStyle="#d2e1cf";c.fillText(q.echoKnown?"ЭХО · ИЗУЧЕНО":q.echoRead?"ЭХО · ПРОЧИТАНО":q.samples.size>=2?"КАМЕНЬ-СВИДЕТЕЛЬ":"ЭХО · 2 ОБРАЗЦА",x,y+12);
  if(q.echoListen){const progress=q.echoListen.elapsed/ECHO_SECONDS;c.fillStyle="#1a2523";c.fillRect(x-25,y-42,50,5);c.fillStyle="#a2c6af";c.fillRect(x-25,y-42,50*progress,5);c.strokeStyle="#c6d8c6";c.lineWidth=.6;c.strokeRect(x-25,y-42,50,5);}
  c.restore();
 }
 function drawEscort(labelOnly=false){
  const e=q.escort;if(!["waiting","following"].includes(e.phase))return;const x=X(e.x),y=Y(e.y);if(x<-60||y<-70||x>W+60||y>H+70)return;
  c.save();if(!labelOnly&&e.phase==="following"&&e.gap===0){c.strokeStyle="#a6c4be";c.globalAlpha=.30;c.lineWidth=.75;c.beginPath();c.moveTo(W/2,H/2-9);c.quadraticCurveTo((W/2+x)/2,(H/2+y)/2-18,x,y-18);c.stroke();}
  if(!labelOnly){c.globalAlpha=e.gap>0?.45:.76;MobArtV2.draw(e,x,y);c.restore();return;}c.globalAlpha=1;c.font="600 8px system-ui";c.textAlign="center";c.fillStyle=e.gap>0?"#d7c2ae":"#d3e6dc";c.fillText(e.phase==="waiting"?"ПОТЕРЯННАЯ ТЕНЬ":e.gap>0?"ТЕНЬ ТЕРЯЕТСЯ · "+Math.ceil(ESCORT_LOST-e.gap)+" С":"ТЕНЬ С ТОБОЙ",Math.max(54,Math.min(W-54,x)),y-42);c.restore();
 }
 function drawMarkers(){
  if(!running())return;
  if(inVeil()){drawEscort();drawWard();mark(q.exit,"exit");mark(q.breach,"breach");mark(q.echo,"echo");for(const s of q.sites)if(!q.samples.has(s.id))mark(s,"sample");}
  else{mark(q.camp,"camp");mark(q.gate,"gate");}
  if(inVeil()){drawEscort(true);const h=q.hunt,e=h?.enemy;if(h?.phase==="hunting"&&!e.dead){
   const x=X(e.x),y=Y(e.y);if(x>=-30&&x<=W+30&&y>=-60&&y<=H+30){c.save();c.textAlign="center";c.font="600 9px system-ui";c.fillStyle="#e9b9a2";c.fillText("КАРАТЕЛЬ",x,y-57);c.restore();}
  }}
  const t=target(),x=X(t.point.x),y=Y(t.point.y),dx=x-W/2,dy=y-H/2;
  if(x>=23&&x<=W-23&&y>=32&&y<=H-32)return;
  const k=Math.min((W/2-21)/Math.max(1,Math.abs(dx)),(H/2-34)/Math.max(1,Math.abs(dy)));
  c.save();c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.fillStyle="#e7d4a0";c.strokeStyle="#2a241b";c.lineWidth=1.2;
  c.beginPath();c.moveTo(8,0);c.lineTo(-6,-4.5);c.lineTo(-4,0);c.lineTo(-6,4.5);c.closePath();c.fill();c.stroke();c.restore();
 }
 function snapshot(){
  if(!q)return null;return {phase:q.phase,...(q.kit==="sealed"?{kit:"sealed"}:{}),pressure:q.pressure,peak:q.peak,samples:[...q.samples],entered:q.entered,settled:q.settled,
   camp:{...q.camp},gate:{...q.gate},exit:{...q.exit},sites:q.sites.map(s=>({...s})),breach:{...q.breach},echo:{...q.echo},echoKnown:q.echoKnown,echoRead:q.echoRead,echoListening:q.echoListen?.elapsed??null,sacrificed:q.sacrificed,carried:carried(),bounds:{...bounds[q.phase==="veil"?"veil":"world"]}};
 }
 return Object.freeze({open,chooseKit,fromBrief,startRun,beforeStart,bind,leave,ownsRun,active,running,inVeil,interact,proof,finish,retry,abandon,pauseContent,confirmAbandon,hide,hud,update,drawGround,drawMarkers,snapshot,surveySnapshot,showSurvey,escortSnapshot,wardSnapshot,hunterSnapshot,hunterFight,fractureSnapshot});
})();
window.DotExpedition=DotExpedition;
