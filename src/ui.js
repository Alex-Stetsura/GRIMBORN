// GRIMBORN | ui
function toast(text){
$("toast").textContent=text;
$("toast").classList.remove("hidden");
clearTimeout(toastTimer);
toastTimer=setTimeout(()=>{
$("toast").classList.add("hidden");
},2400);
}

function award(i){
if(save.awards.includes(i))return;
save.awards.push(i);
store();
toast("🏆 "+awards[i]);
}

function panel(html){
const panelEl=$("panel");
panelEl.classList.toggle("title-mode",html.includes("class=\"title-screen\""));
panelEl.innerHTML=html;
Atlas.full=html.includes('id="fullMap"');
Atlas.lastFrame=-Infinity;
panelEl.scrollTop=0;
$("menu").classList.remove("hidden");
}

function clock(t){
return String(Math.floor(t/60)).padStart(2,"0")
+":"+String(Math.floor(t%60)).padStart(2,"0");
}

function main(){
state="menu";
Atlas.reset();
enemies=[];clearProjectiles();gems=[];clearEffects();
boss=null;bossSpawnCount=0;altar=null;
p={x:0,y:0,inv:0};

const heroInfo=[
 ["Владыка секиры","Ближний бой · широкие размашистые удары","Сокрушает группы врагов тяжёлыми взмахами."],
 ["Повелитель праха","Тёмная магия · высокий урон","Хрупок, но карает врагов запретными силами."],
 ["Следопыт","Скорость · ловкость","Быстро меняет позицию и избегает окружения."],
 ["Морбиус","Вампир · стремительные атаки и похищение жизни","Питается кровью врагов и обращает их силу против них."]
];
panel(`
<div class="title-screen">
 <div class="title-kicker">Хроники проклятых земель</div>
 <div class="title-emblem"><span>†</span></div>
 <h1>GRIMBORN</h1>
 <div class="title-subtitle">Выживание начинается здесь</div>
 <div class="title-rule"></div>
 <div class="title-meta">
  <span>◈ ${save.gold} золота</span>
  <span>✦ ${save.awards.length}/10 трофеев</span>
 </div>
 <div class="title-section">Избранный воин</div>
 <div class="hero-current"><span class="hero-current-symbol">${["⚒","✧","➶","☠"][hero]}</span><div><b>${heroes[hero][0]}</b><small>${heroInfo[hero][1]}</small></div><button onclick="heroSelect()">СМЕНИТЬ ГЕРОЯ</button></div>
 <div class="title-traits"><strong>${heroInfo[hero][0]}:</strong> ${heroInfo[hero][2]} <span style="color:#817b76">·</span> HP ${heroes[hero][1]} <span style="color:#817b76">·</span> Урон ${heroes[hero][2]}</div>
 <div class="title-section">Уровень угрозы</div>
 <div class="title-difficulties">
 ${diff.map((v,i)=>`
 <button class="title-diff ${level===i?"selected":""}" onclick="level=${i};main()">
  <b>${v[0]}</b>
  <small>${["Милосердный путь","Суровое испытание","На грани гибели"][i]}</small>
 </button>`).join("")}
 </div>
 <div class="title-section">Земли за завесой</div>
 <div class="title-maps">
 <button class="title-map ${map===0?"selected":""}" onclick="map=0;main()">
  <b>Лес проклятых</b><small>Доступная область</small>
 </button>
 <button class="title-map ${map===1?"selected":""}" ${save.forest?"":"disabled"} onclick="map=1;main()">
  <b>${save.forest?"Забытые руины":"Закрытая область"}</b><small>${save.forest?"Земля древнего зла":"Одержите победу над боссом"}</small>
 </button>
 <button class="title-map ${map===2?"selected":""}" ${save.ashlands?"":"disabled"} onclick="map=2;main()">
  <b>${save.ashlands?"Пепельные пустоши":"Закрытая область"}</b><small>${save.ashlands?"Новая земля за завесой":"Требуется 1400 золота"}</small>
 </button>
 </div>
 ${!save.ashlands?'<button class="full" onclick="unlockAshlands()" '+(save.gold>=1400?'':'disabled')+'>ОТКРЫТЬ ПЕПЕЛЬНЫЕ ПУСТОШИ · 1400 ЗОЛОТА</button>':''}
 <div class="title-primary"><button class="title-start" onclick="start()">ВОЙТИ ВО ТЬМУ　➤</button></div>
 <div class="title-nav-label">ТВОЙ ПУТЬ · СНАРЯЖЕНИЕ И ЛЕТОПИСЬ</div>
 <div class="title-secondary">
  <button onclick="characterProgression()"><b>✦ Прокачка персонажей</b><small>Постоянные навыки</small></button>
  <button onclick="shop()"><b>⚒ Магазин</b><small>Предметы и усиления</small></button>
  <button onclick="worldMap()"><b>🗺 Карта</b><small>${save.mapChart?"Атлас земель":"Не куплена"}</small></button>
  <button onclick="book()"><b>♜ Достижения</b><small>${save.awards.length}/10 трофеев</small></button>
  <button onclick="bestiary()"><b>☠ Бестиарий</b><small>${save.bestiary?"Летопись врагов":"Не куплен"}</small></button>
  <button onclick="openSettings()"><b>⚙ Настройки</b><small>Звук и графика</small></button>
 </div>
 <div class="title-bottom">РЕКОРД · ${clock(save.best)}　 /　 УБИЙСТВ · ${save.kills}<br>ВЕРСИЯ 0.3.2 · ПУТЬ НЕВОЗВРАТЕН</div>
</div>
`);
}
function unlockAshlands(){
 if(save.ashlands)return;
 if(save.gold<1400){toast("Нужно 1400 золота");return;}
 save.gold-=1400;save.ashlands=true;store();toast("✦ ПЕПЕЛЬНЫЕ ПУСТОШИ ОТКРЫТЫ");main();
}
function heroSelect(){
 state="heroes";
 const descriptions=["Ближний бой · широкие размашистые удары","Тёмная магия · высокий урон","Скорость · ловкость"];
 const symbols=["⚒","✧","➶"];
 let cards=heroes.slice(0,3).map((v,i)=>({name:v[0],desc:descriptions[i],symbol:symbols[i],index:i,open:true}));
 lockedHeroes.forEach((name,i)=>{const hidden=name==="Морбиус";cards.push({name,desc:hidden?(save.morbiusHero?"Вампир · похищение жизни":"Скрытый вампир · найдите на карте и победите"):"Герой пока недоступен",symbol:hidden?"☠":"🔒",index:i+3,open:hidden&&save.morbiusHero});});
 panel('<div class="hero-select-screen"><div class="title-kicker">Избранники проклятых земель</div><h2>ГЕРОИ</h2><p>Три воина готовы вступить в бой. Морбиус скрывается за тайной первой метки на карте.</p><div class="hero-grid">'+cards.map(v=>'<button class="hero-card '+(v.open?(hero===v.index?'selected':''):'locked')+'" '+(v.open?'onclick="hero='+v.index+';heroSelect()"':'disabled')+'><span class="hero-card-symbol">'+v.symbol+'</span><b>'+v.name+'</b><small>'+v.desc+'</small><em>'+(v.open?(hero===v.index?'ВЫБРАН':'ДОСТУПЕН'):'ЗАБЛОКИРОВАН')+'</em></button>').join('')+'</div><button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>');
}
function shop(){
 const items=[
  {id:"mapChart",name:"Карта Леса проклятых",desc:"Динамическая мини-карта, пройденный путь и метки найденных объектов.",price:180,owned:save.mapChart},
  {id:"bestiary",name:"Бестиарий",desc:"Статистика убийств по каждому типу врагов и боссов.",price:220,owned:save.bestiary},
  {id:"purse",name:"Кошель",desc:"Снижает потери золота при смерти. До 3 уровней.",price:150+save.purse*100,owned:save.purse>=3,level:save.purse},
  {id:"soulStone",name:"Камень души",desc:"Сохраняет потерянное золото: вернись к месту гибели и подбери его.",price:320,owned:save.soulStone||!!save.pendingSoul},
  {id:"midas",name:"Мидас",desc:"Увеличивает весь заработок золота в 1,4 раза.",price:420,owned:save.midas},
  {id:"clock",name:"Часы",desc:"Ускоряют игровой процесс и ход игрового времени в 2 раза.",price:520,owned:save.clock},
  {id:"morbius",name:"Свиток Морбиуса",desc:"Ультимативная способность с зарядом раз в 2 минуты.",price:650,owned:save.morbius}
 ];
 panel(`<div class="title-kicker">Торговец у проклятого алтаря</div><h2>МАГАЗИН</h2><p class="gold">🪙 ${save.gold} золота</p>
 ${items.map(v=>{const owned=v.owned;return `<button class="full" ${owned||save.gold<v.price?"disabled":""} onclick="purchaseItem('${v.id}')">${v.name}${v.level!==undefined?" · "+v.level+"/3":""}<small>${owned?(v.id==="soulStone"&&save.pendingSoul?"Камень уже хранит потерянное золото":"Уже приобретено"):v.desc+" · "+v.price+" золота"}</small></button>`;}).join("")}
 <div class="section-label">Постоянные улучшения</div>
 ${[["damage","Урон +5%"],["health","Здоровье +10"],["speed","Скорость +3%"]].map(([id,name])=>{const price=60+save[id]*50;return `<button class="full" ${save.gold<price||save[id]>=10?"disabled":""} onclick="buy('${id}')">${name} · ${save[id]}/10 <small>${save[id]>=10?"Максимум":price+" золота"}</small></button>`;}).join("")}
 <button class="full" onclick="main()">НАЗАД</button>`);
}
function purchaseItem(id){
 const prices={mapChart:180,bestiary:220,purse:150+save.purse*100,soulStone:320,midas:420,clock:520,morbius:650};
 const price=prices[id];if(!price||save.gold<price)return;
 if((id==="mapChart"&&save.mapChart)||(id==="bestiary"&&save.bestiary)||(id==="purse"&&save.purse>=3)||(id==="soulStone"&&(save.soulStone||save.pendingSoul))||(["midas","clock","morbius"].includes(id)&&save[id]))return;
 save.gold-=price;if(id==="purse")save.purse++;else save[id]=true;
 store();toast("ПРИОБРЕТЕНО: "+id.toUpperCase());shop();
}
// Cartographer: transient run-only history, no changes to save format.
const Atlas={
 active:false,full:false,folded:false,overview:false,trail:[],cx:0,cy:0,
 lastFrame:-Infinity,reset(){
  this.active=false;this.full=false;this.folded=false;this.overview=false;
  this.trail=[];this.cx=this.cy=0;this.lastFrame=-Infinity;
 }
};
GameEvents.on("run:beforeStart",()=>Atlas.reset());
function atlasTravel(){
 if(!save.mapChart||state!=="play")return;
 if(!Atlas.active){Atlas.active=true;Atlas.cx=p.x;Atlas.cy=p.y;}
 const last=Atlas.trail[Atlas.trail.length-1];
 if(!last||dist(last,p)>=26){
  Atlas.trail.push({x:p.x,y:p.y});
  if(Atlas.trail.length>720)Atlas.trail.shift();
 }
 // Keep the map north-up, moving the player within a comfortable tracking window.
 const margin=220;
 if(p.x-Atlas.cx>margin)Atlas.cx=p.x-margin;
 if(Atlas.cx-p.x>margin)Atlas.cx=p.x+margin;
 if(p.y-Atlas.cy>margin)Atlas.cy=p.y-margin;
 if(Atlas.cy-p.y>margin)Atlas.cy=p.y+margin;
}
function atlasMarkers(active){
 const points=[];
 if(active){
  if(altar&&!altar.used)points.push({x:altar.x,y:altar.y,color:"#efc46d",symbol:"✦",name:"Золотой алтарь",track:true});
  if(portal&&!portalMode)points.push({x:portal.x,y:portal.y,color:"#c080ee",symbol:"◎",name:"Портал",track:true});
  if(soulCache)points.push({x:soulCache.x,y:soulCache.y,color:"#7fd7e6",symbol:"◇",name:"Камень души",track:true});
  if(boss&&!boss.dead)points.push({x:boss.x,y:boss.y,color:"#df7767",symbol:"✕",name:"Босс",track:false});
  // The blood trail remains a clue until the player reaches its vicinity.
  if(!morbiusEncounterDone&&!save.morbiusHero&&dist(p,morbiusPoint)<650)
   points.push({x:morbiusPoint.x,y:morbiusPoint.y,color:"#dba3bb",symbol:"?",name:"След крови",track:false});
 }else if(save.pendingSoul&&save.pendingSoul.map===map){
  points.push({x:save.pendingSoul.x,y:save.pendingSoul.y,color:"#7fd7e6",symbol:"◇",name:"Камень души",track:true});
 }
 return points;
}
function toggleMiniMap(){
 if(!save.mapChart)return;
 Atlas.folded=!Atlas.folded;
 $("mapHud").classList.toggle("folded",Atlas.folded);
 $("mapCollapse").textContent=Atlas.folded?"+":"−";
 $("mapCollapse").setAttribute?.("aria-label",Atlas.folded?"Развернуть мини-карту":"Свернуть мини-карту");
 Atlas.lastFrame=-Infinity;
}
function atlasZoom(overview){
 Atlas.overview=!!overview;
 $("mapLocal").classList.toggle("selected",!Atlas.overview);
 $("mapOverview").classList.toggle("selected",Atlas.overview);
 Atlas.lastFrame=-Infinity;
}
function drawAtlas(canvasId,now,large){
 const element=$(canvasId),ctx=element?.getContext?.("2d");if(!ctx)return;
 const w=element.width||(large?420:160),h=element.height||(large?285:116);
 const active=Atlas.active&&state!=="menu"&&state!=="heroes"&&state!=="progression";
 const points=atlasMarkers(active);
 const player=active?p:{x:0,y:0};
 let cx=active?Atlas.cx:0,cy=active?Atlas.cy:0;
 let scale=(large?Math.min(w,h)/1150:Math.min(w,h)/1050);
 if(large&&Atlas.overview){
  let xMin=player.x-450,xMax=player.x+450,yMin=player.y-450,yMax=player.y+450;
  for(const a of Atlas.trail){xMin=Math.min(xMin,a.x-150);xMax=Math.max(xMax,a.x+150);yMin=Math.min(yMin,a.y-150);yMax=Math.max(yMax,a.y+150);}
  for(const a of points){xMin=Math.min(xMin,a.x-120);xMax=Math.max(xMax,a.x+120);yMin=Math.min(yMin,a.y-120);yMax=Math.max(yMax,a.y+120);}
  cx=(xMin+xMax)/2;cy=(yMin+yMax)/2;
  scale=Math.min((w-26)/(xMax-xMin),(h-26)/(yMax-yMin));
 }
 const X=x=>w/2+(x-cx)*scale,Y=y=>h/2+(y-cy)*scale;
 const visible=(x,y,pad=0)=>x>=-pad&&x<=w+pad&&y>=-pad&&y<=h+pad;
 ctx.clearRect(0,0,w,h);
 ctx.fillStyle=map===2?"#1a181e":map===1?"#171b24":"#111c1b";ctx.fillRect(0,0,w,h);
 // Old cartographic paper grain, always tied to world coordinates, not the player.
 const step=Math.max(100,Math.ceil(25/scale/100)*100);
 const x0=Math.floor((cx-w/2/scale)/step)*step,y0=Math.floor((cy-h/2/scale)/step)*step;
 ctx.lineWidth=.6;ctx.strokeStyle="#bfa57919";
 ctx.beginPath();
 for(let x=x0;X(x)<w;x+=step){ctx.moveTo(X(x),0);ctx.lineTo(X(x),h);}
 for(let y=y0;Y(y)<h;y+=step){ctx.moveTo(0,Y(y));ctx.lineTo(w,Y(y));}ctx.stroke();
 // Show explored corridor (not secret locations or invented terrain).
 if(active&&Atlas.trail.length){
  ctx.strokeStyle="#a5bb8b23";ctx.lineWidth=Math.max(8,scale*175);
  ctx.lineJoin="round";ctx.lineCap="round";ctx.beginPath();
  const first=Atlas.trail[0];ctx.moveTo(X(first.x),Y(first.y));
  for(let i=1;i<Atlas.trail.length;i++){const a=Atlas.trail[i];ctx.lineTo(X(a.x),Y(a.y));}
  ctx.lineTo(X(player.x),Y(player.y));ctx.stroke();
  ctx.strokeStyle="#d6b36a9c";ctx.lineWidth=large?1.5:1.2;ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
 }
 // Nearby enemies only; unexplored offscreen mobs remain hidden.
 if(active){ctx.fillStyle="#a95c57b9";let counted=0;
  for(const e of enemies){if(counted>=45)break;if(e.dead||e.big||dist(e,p)>240)continue;
   const ex=X(e.x),ey=Y(e.y);if(!visible(ex,ey))continue;ctx.fillRect(ex-1,ey-1,2,2);counted++;}
 }
 const pulse=(Math.sin(now/280)+1)/2;
 // Ring compass and map border.
 ctx.strokeStyle="#a7884d80";ctx.lineWidth=1;ctx.strokeRect(4,4,w-8,h-8);
 ctx.fillStyle="#a99576";ctx.font=(large?12:9)+"px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.fillText("С",w/2,11);ctx.fillText("Ю",w/2,h-10);ctx.fillText("З",10,h/2);ctx.fillText("В",w-10,h/2);
 for(const a of points){
  let x=X(a.x),y=Y(a.y),edge=false;
  if(!visible(x,y,-14)){
   if(!a.track)continue;
   const dx=x-w/2,dy=y-h/2;
   const k=Math.min((w/2-14)/Math.max(Math.abs(dx),.001),(h/2-14)/Math.max(Math.abs(dy),.001));
   x=w/2+dx*k;y=h/2+dy*k;edge=true;
  }
  ctx.fillStyle="#0a1018";ctx.beginPath();ctx.arc(x,y,large?10:7,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=a.color;ctx.globalAlpha=.5+pulse*.5;ctx.beginPath();ctx.arc(x,y,(large?10:7)+pulse*2,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle=a.color;ctx.font=(large?14:11)+"px Georgia";ctx.fillText(a.symbol,x,y+.5);
  if(large&&!edge){ctx.font="11px Georgia";ctx.fillText(a.name,clamp(x,60,w-60),y<h-28?y+18:y-18);}
 }
 if(active){
  const px=X(player.x),py=Y(player.y);
  ctx.strokeStyle="#efd6a485";ctx.beginPath();ctx.arc(px,py,6+pulse*3,0,Math.PI*2);ctx.stroke();
  const angle=Math.atan2(player.dy||0,player.dx||0);
  ctx.save();ctx.translate(px,py);ctx.rotate(angle);
  ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,-4);ctx.lineTo(-2,0);ctx.lineTo(-4,4);ctx.closePath();
  ctx.fillStyle="#fbdea2";ctx.fill();ctx.strokeStyle="#594728";ctx.stroke();ctx.restore();
 }else{
  ctx.fillStyle="#c5ab7d";ctx.font="13px Georgia";ctx.fillText("Маршрут появится в забеге",w/2,h/2);
 }
}
function refreshAtlas(now){
 const shown=save.mapChart&&state==="play";
 $("mapHud").classList.toggle("hidden",!shown);
 $("mapOpen").classList.toggle("hidden",!shown);
 $("mapHud").classList.toggle("folded",Atlas.folded);
 if(!save.mapChart||now-Atlas.lastFrame<50)return;
 if(shown&&!Atlas.folded){
  drawAtlas("miniMap",now,false);
  const target=atlasMarkers(true).find(a=>a.track);
  const label=target?`${target.symbol} ${target.name}`:"Разведка · север ↑";
  if($("mapHint").textContent!==label)$("mapHint").textContent=label;
 }
 if(Atlas.full)drawAtlas("fullMap",now,true);
 Atlas.lastFrame=now;
}
function worldMap(returnToGame=false){
 if(!save.mapChart){
  if(returnToGame){toast("Сначала купи карту в магазине");return;}
  panel(`<div class="title-kicker">Разведка</div><h2>КАРТА ЗАКРЫТА</h2><p>Купи карту за 180 золота в магазине. В забеге она покажет маршрут, ближайших противников и обнаруженные объекты.</p><button class="full start" onclick="shop()">В МАГАЗИН</button><button class="full" onclick="main()">НАЗАД</button>`);return;
 }
 Atlas.overview=false;
 const title=["ЛЕС ПРОКЛЯТЫХ","ЗАБЫТЫЕ РУИНЫ","ПЕПЕЛЬНЫЕ ПУСТОШИ"][map]||"АТЛАС ЗЕМЕЛЬ";
 panel(`<div class="title-kicker">Атлас проклятых земель</div><h2>${title}</h2>
 <div class="atlas"><div class="atlas-frame"><canvas id="fullMap" width="420" height="285"></canvas></div>
 <div class="atlas-toolbar"><button id="mapLocal" class="selected" onclick="atlasZoom(false)">ВБЛИЗИ</button><button id="mapOverview" onclick="atlasZoom(true)">ВЕСЬ МАРШРУТ</button></div>
 <div class="atlas-legend"><span><b style="color:#f4d18a">➤</b>Герой / путь</span><span><b style="color:#efc46d">✦</b>Алтарь</span><span><b style="color:#c080ee">◎</b>Портал</span><span><b style="color:#7fd7e6">◇</b>Камень души</span><span><b style="color:#df7767">✕</b>Ближайшая угроза</span><span><b style="color:#dba3bb">?</b>Тайна</span></div>
 <div class="atlas-status">${!save.morbiusHero?"СЛЕД КРОВИ · Скрытая тайна находится далеко на западе; точная метка появится рядом с ней.":"Тайна Следа крови раскрыта."}<br>${returnToGame?"Карта обновляется из текущего забега. Пунктир — пройденный путь.":"Маршрут и метки открываются во время забега."}</div></div>
 ${returnToGame?'<button class="full start" onclick="resume()">ВЕРНУТЬСЯ В ИГРУ</button><button class="full" onclick="pauseTab(&quot;game&quot;)">К ПАУЗЕ</button>':'<button class="full" onclick="main()">НАЗАД</button>'}`);
 drawAtlas("fullMap",performance.now(),true);
}
function openWorldMap(){
 if(state!=="play")return;
 if(!save.mapChart){toast("Сначала купи карту в магазине");return;}
 soundtrack.pause();state="pause";release();worldMap(true);
}
function bestiary(){
 if(!save.bestiary){panel(`<h2>БЕСТИАРИЙ ЗАКРЫТ</h2><p>Купи Бестиарий в магазине, чтобы вести летопись поверженных существ.</p><button class="full" onclick="shop()">В МАГАЗИН</button><button class="full" onclick="main()">НАЗАД</button>`);return;}
 const names=["Скелет","Призрак","Кровавый демон","Падший рыцарь","Лесной мученик","Пепельный рейдер","Хранитель оберега"];
 const total=names.reduce((n,_,i)=>n+(Number(save.bestiaryKills[i])||0),0);
 panel(`<div class="title-kicker">Полевые записи охотника</div><h2>БЕСТИАРИЙ</h2><p class="gold">Всего повержено: ${total}</p>
 ${names.map((name,i)=>`<div style="display:flex;justify-content:space-between;gap:12px;text-align:left;padding:10px;border:1px solid #383542;background:#0d0f18;margin:5px 0"><span>${name}</span><b class="gold">${Number(save.bestiaryKills[i])||0}</b></div>`).join("")}
 <button class="full" onclick="main()">НАЗАД</button>`);
}

function buy(id){
let price=60+save[id]*50;
if(save.gold>=price&&save[id]<10){
save.gold-=price;
save[id]++;
store();
shop();
}
}

function book(){
panel(`
<h2>ДОСТИЖЕНИЯ</h2>
${awards.map((a,i)=>`
<p style="text-align:left">
${save.awards.includes(i)?"🏆":"🔒"} ${a}
</p>`).join("")}
<button class="full" onclick="main()">НАЗАД</button>
`);
}

function characterProgression(){
state="progression";
panel(`<div class="hero-select-screen"><div class="title-kicker">Постоянное развитие</div><h2>ПРОКАЧКА ПЕРСОНАЖЕЙ</h2><p>Улучшения покупаются за золото и сохраняются между забегами.</p><div class="hero-grid"><button class="hero-card selected" onclick="rangerPermanentMenu()"><span class="hero-card-symbol">➶</span><b>Следопыт</b><small>Урон · Здоровье · Броня</small><em>ОТКРЫТ</em></button></div><p class="gold">🪙 ${save.gold} золота</p><button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>`);
}
function rangerPermanentMenu(){
state="progression";
const r=save.ranger;
const branches=[["damage","УРОН","Сила атаки · Скорость стрельбы · Критический шанс"],["health","ЗДОРОВЬЕ","Воскрешение · Запас HP · Регенерация · Скорость"],["armor","БРОНЯ","Поглощение · Уклонение · Отражение"]];
panel(`<div class="hero-select-screen"><div class="title-kicker">Постоянное развитие · Следопыт</div><h2>ВЕТКИ ПРОКАЧКИ</h2><p class="gold">🪙 ${save.gold} золота</p><div class="hero-grid">${branches.map(v=>`<button class="hero-card" onclick="rangerPermanentBranch('${v[0]}')"><span class="hero-card-symbol">${v[0]==="damage"?"⚔":v[0]==="health"?"♥":"⛨"}</span><b>${v[1]}</b><small>${v[2]}</small><em>ОТКРЫТЬ</em></button>`).join("")}</div><button class="title-start" onclick="characterProgression()">НАЗАД</button></div>`);
}
function rangerPermanentBranch(k){
state="progression";
const defs={
damage:[["damage","МЕТКИЙ ВЫСТРЕЛ","+12% урона",8],["rate","БЫСТРАЯ ТЕТИВА","+10% скорости стрельбы",8],["crit","СМЕРТЕЛЬНАЯ ТОЧНОСТЬ","+7% критического шанса",8]],
health:[["revives","ВТОРОЕ ДЫХАНИЕ","+1 воскрешение (максимум 3)",3],["hp","КРЕПКОЕ ТЕЛО","+20 максимального HP",8],["regen","ЖИВИТЕЛЬНАЯ СИЛА","+0.6 HP/с",7],["speed","ЛЁГКИЙ ШАГ","+8% скорости движения",8]],
armor:[["armor","ЗАКАЛЁННАЯ КОЖА","+6% поглощения урона",8],["dodge","ШАГ В СТОРОНУ","+5% уклонения",7],["reflect","ОТВЕТНЫЙ УДАР","+5% отражения атаки",6]]
};
const names={damage:"ВЕТКА УРОНА",health:"ВЕТКА ЗДОРОВЬЯ",armor:"ВЕТКА БРОНИ"};
panel(`<div class="hero-select-screen"><div class="title-kicker">Следопыт · ${names[k]}</div><h2>${names[k]}</h2><p class="gold">🪙 ${save.gold} золота</p>${defs[k].map(([id,name,desc,max])=>{const rank=save.ranger[id]||0,price=50+rank*35,done=rank>=max;return `<button class="full" ${done||save.gold<price?"disabled":""} onclick="buyRangerUpgrade('${id}',${max},'${k}')"><b>${name}</b><small>${desc} · Уровень ${rank}/${max}</small><small>${done?"МАКСИМУМ":price+" золота"}</small></button>`;}).join("")}<button class="title-start" onclick="rangerPermanentMenu()">НАЗАД К ВЕТКАМ</button></div>`);
}
function buyRangerUpgrade(id,max,k){
const rank=save.ranger[id]||0,price=50+rank*35;
if(rank>=max||save.gold<price)return;
save.gold-=price;save.ranger[id]=rank+1;store();rangerPermanentBranch(k);
}
function upgrade(){
state="upgrade";
release();

let options=[
["Сила","+20% урона",()=>p.damage*=1.2],
["Живучесть","+25 HP",()=>{p.max+=25;p.hp+=25;}],
["Пламя","+1 огненная сфера",()=>p.fire++,p.fire<5],
["Молния","+1 цель разряда",()=>p.bolt++,p.bolt<6],
["Клинки","+1 вращающийся клинок",()=>p.blades++,p.blades<7],
["Мультивыстрел","+1 снаряд",()=>p.multi++,p.multi<6],
["Магнит","+25 радиуса сбора",()=>p.magnet+=25],
["Регенерация","+0.5 HP/сек",()=>p.regen+=.5,p.regen<4],
["Броня","−7% входящего урона",()=>p.armor+=.07,p.armor<.49],
["Вампиризм","+1% лечения от урона",()=>p.leech+=.01,p.leech<.05],
["Точность","+8% критического шанса",()=>p.crit+=.08,p.crit<.72],
["Ярость","Атака быстрее на 14%",()=>p.rate*=.86,p.rate>.12],
["Жадность","+20% получаемого опыта",()=>p.xpBonus+=.2,p.xpBonus<1.01],
["Ускоренные снаряды","+15% скорости снарядов",()=>p.projectileSpeed*=1.15,p.projectileSpeed<500],
["Охотничий инстинкт","+25 к дальности автоатаки",()=>p.range+=25,p.range<390],
["Смертельный удар","+0.25× критического урона",()=>p.critPower+=.25,p.critPower<4],
["Метательное копьё","+1 копьё, пробивающее до 4 врагов",()=>p.spear++,p.spear<5],
["Выплеск яда","+1 уровень ядовитого выброса",()=>p.poison++,p.poison<5],
["Ледяная глыба","+1 уровень замораживающей атаки",()=>p.ice++,p.ice<5],
["Порыв воздуха","+1 уровень отталкивающей волны",()=>p.gust++,p.gust<5],
["Маленький дракон","+1 уровень серого драконьего плевка",()=>p.dragon++,p.dragon<5],
["Закалка","+20 к максимуму здоровья и лечение",()=>{p.max+=20;p.hp=Math.min(p.max,p.hp+20);},p.max<300],
["Лёгкая поступь","+8% скорости движения",()=>p.speed*=1.08,p.speed<150],
["Тяжёлые удары","+12% базового урона",()=>p.damage*=1.12],
["Притяжение","+35 радиуса сбора опыта",()=>p.magnet+=35,p.magnet<300]
].filter(o=>o[3]!==false);

if(p.fire>=5&&p.critPower>=2.5&&!p.evoFire)
options.push(["Эволюция: Адское пламя","Огненные сферы взрываются сильнее и наносят больше урона",()=>p.evoFire=true]);
if(p.bolt>=6&&p.range>=265&&!p.evoBolt)
options.push(["Эволюция: Грозовой разряд","Молния поражает больше целей и прыгает дальше",()=>p.evoBolt=true]);
if(p.blades>=7&&p.armor>=.14&&!p.evoBlades)
options.push(["Эволюция: Клинки жнеца","Клинки расширяют орбиту и наносят больше урона",()=>p.evoBlades=true]);
if(p.multi>=6&&p.projectileSpeed>=224&&!p.evoMulti)
options.push(["Эволюция: Тайная очередь","Снаряды наносят больше урона и пробивают дополнительную цель",()=>p.evoMulti=true]);

for(const [id,def] of weaponDefinitions){
 if(def.upgrade && p[id]<(def.maxLevel??5))options.push([def.upgrade.name,def.upgrade.description,()=>p[id]++]);
}

let choices=[];

// Если условия эволюции выполнены, одна эволюция гарантированно
// появляется среди трёх вариантов улучшения.
let evolutions=options.filter(o=>o[0].startsWith("Эволюция:"));

if(evolutions.length){
let evolution=evolutions[Math.floor(Math.random()*evolutions.length)];
choices.push(evolution);
options=options.filter(o=>o!==evolution);
}

while(choices.length<3&&options.length){
let index=Math.floor(Math.random()*options.length);
choices.push(options.splice(index,1)[0]);
}

window.selectSkill=i=>{
if(state!=="upgrade")return;
choices[i][2]();
resume();
};

panel(`
<h2>УРОВЕНЬ ${p.lv}</h2>
<p>Выбери благословение</p>

${choices.map((o,i)=>`
<button class="full" onclick="selectSkill(${i})">
${o[0]}
<small>${o[1]}</small>
</button>`).join("")}
`);
}

function victory(){
soundtrack.setMode("ambient");
state="victory";
release();

panel(`
<h2>БОСС ПОВЕРЖЕН!</h2>
<p>🏆 ${diff[level][0]}</p>
<p>Открыта карта «Проклятые руины»</p>
<p class="gold">Добыча: ${Math.floor(gold)}</p>
<button class="full start" onclick="resume()">
∞ ПРОДОЛЖИТЬ
</button>
<button class="full" onclick="finish(true)">
Забрать добычу
</button>
`);
}

function finish(win){
if(state==="over")return;
soundtrack.pause();

state="over";
release();

const lossRate=Math.max(.05,.30-save.purse*.08);
let earned=Math.floor(gold*(win?1:1-lossRate));
const lost=Math.max(0,Math.floor(gold)-earned);
if(!win&&lost>0&&save.soulStone&&!save.pendingSoul){save.pendingSoul={x:p.x,y:p.y,map,gold:lost};save.soulStone=false;}
if(win&&map===1&&level===2){save.ruinsClears=(Number(save.ruinsClears)||0)+1;}
save.gold+=earned;
save.best=Math.max(save.best,Math.floor(time));

if(save.gold>=1000)award(8);

store();

panel(`
<h2>${win?"ПОБЕДА":"ТЫ ПАЛ"}</h2>
<p>
Воскрешения: ${hero===2?p.rangerReviveUsed+"/"+p.rangerRevives:"—"}<br>
Время: ${clock(time)}<br>
Убийств: ${kills}<br>
Уровень: ${p.lv}
</p>
<p class="gold">+${earned} золота</p>
${win&&map===1&&level===2?`<p>Победа в Забытых руинах засчитана.</p>`:""}
${win?"":`<p style="color:#e77373">Потеряно ${lost} золота · кошель уменьшает потери</p>`}
${!win&&save.pendingSoul?`<p class="gold">Камень души сохранил ${save.pendingSoul.gold} золота. Начни забег, чтобы вернуться к месту гибели и забрать его.</p>`:""}
<button class="full start" onclick="start()">
ЕЩЁ РАЗ
</button>
<button class="full" onclick="main()">В МЕНЮ</button>
`);
}

function pause(){
if(state!=="play")return;
soundtrack.pause();
state="pause";
release();
pauseTab("game");
}

function pauseTab(tab){
if(state!=="pause")return;
if(tab==="map"){worldMap(true);return;}
const tabs=`
<div class="pause-head"><div class="eyebrow">ПАУЗА · ${clock(time)}</div><button onclick="resume()">▶ ПРОДОЛЖИТЬ</button></div>
<div class="pause-tabs">
<button class="${tab==="game"?"selected":""}" onclick="pauseTab('game')">ИГРА</button>
<button class="${tab==="build"?"selected":""}" onclick="pauseTab('build')">АРСЕНАЛ</button>
<button ${save.mapChart?"":"disabled"} onclick="pauseTab('map')">${save.mapChart?"КАРТА":"🔒 КАРТА"}</button>
<button class="${tab==="settings"?"selected":""}" onclick="pauseTab('settings')">НАСТРОЙКИ</button>
</div>`;
let content="";
if(tab==="build"){
const weapons=[
["Огненные сферы",p.fire,p.evoFire,"Автоматические огненные снаряды"],
["Молния",p.bolt,p.evoBolt,"Цепной разряд по врагам"],
["Вращающиеся клинки",p.blades,p.evoBlades,"Защита вокруг героя"],
["Мультивыстрел",p.multi,p.evoMulti,"Количество обычных снарядов"],
["Метательное копьё",p.spear,false,"Пробивает несколько целей"],
["Выплеск яда",p.poison,false,"Ядовитая область с периодическим уроном"],
["Ледяная глыба",p.ice,false,"Замораживает поражённых врагов"],
["Порыв воздуха",p.gust,false,"Отбрасывает врагов от героя"],
["Маленький дракон",p.dragon,false,"Спутник плюётся серыми сгустками"]
];
const passives=[
["Урон",Math.round(p.damage)],
["Скорость атаки",(1/p.rate).toFixed(2)+"×"],
["Скорость движения",Math.round(p.speed)],
["Максимальное здоровье",Math.round(p.max)],
["Регенерация",p.regen.toFixed(1)+" HP/с"],
["Броня",Math.round(p.armor*100)+"%"],
["Вампиризм",Math.round(p.leech*100)+"%"],
["Критический шанс",Math.round(p.crit*100)+"%"],["Воскрешения",p.rangerRevives||0],["Уклонение",Math.round((p.rangerDodge||0)*100)+"%"],["Отражение",Math.round((p.rangerReflect||0)*100)+"%"],
["Критический урон",p.critPower.toFixed(2)+"×"],
["Радиус сбора",Math.round(p.magnet)],
["Дальность атаки",Math.round(p.range)],
["Бонус опыта",Math.round(p.xpBonus*100)+"%"]
];
content=`
<h2>ТВОЙ АРСЕНАЛ</h2>
<div class="pause-build-section">ОРУЖИЕ</div>
<div class="pause-build-grid">${weapons.slice().sort((a,b)=>(b[1]>0)-(a[1]>0)).map(w=>`
<div class="pause-build-card ${w[1]>0?"active":"inactive"} ${w[2]?"evolved":""}"><b>${w[0]}</b><strong>${w[1]>0?w[1]+" ур.":"Не получено"}</strong><small>${w[2]?"★ ЭВОЛЮЦИЯ ОТКРЫТА":w[3]}</small></div>`).join("")}</div>
<div class="pause-build-section">ПАССИВНЫЕ ХАРАКТЕРИСТИКИ</div>
<div class="pause-passives">${passives.map(v=>`
<div><span>${v[0]}</span><b>${v[1]}</b></div>`).join("")}</div>`;
}else if(tab==="settings"){
const labels=[["music","Музыка"],["sfx","Звуковые эффекты"],["damageNumbers","Цифры урона"],["fog","Туман"],["lighting","Освещение"],["particles","Частицы"],["shake","Тряска"],["joystick","Джойстик"],["fps","Счётчик FPS"]];
content=`<div class="pause-settings"><h2>НАСТРОЙКИ</h2><div class="row">${[["low","Низкое"],["medium","Среднее"],["high","Высокое"]].map(([key,name])=>`<button class="${gameSettings.graphics===key?"selected":""}" onclick="pauseGraphics('${key}')">${name}</button>`).join("")}</div>
${labels.map(([key,label])=>`<button class="full" onclick="pauseSetting('${key}')">${label}: <span class="gold">${gameSettings[key]?"ВКЛ":"ВЫКЛ"}</span></button>`).join("")}</div>`;
}else if(tab==="exit"){
const loss=Math.round(Math.max(.05,.30-save.purse*.08)*100);
content=`<h2>ПОКИНУТЬ ЗАБЕГ?</h2><p>Бой будет завершён. Ты потеряешь ${loss}% добытого золота согласно уровню кошеля.</p><button class="full start" onclick="pauseTab('game')">ОСТАТЬСЯ</button><button class="full pause-exit" onclick="finish(false)">ПОКИНУТЬ ЗАБЕГ</button>`;
}else{
const loss=Math.round(Math.max(.05,.30-save.purse*.08)*100);
content=`<h2>ТРЕК ЗАБЕГА</h2><p>${heroes[hero][0]} · ${diff[level][0]}</p>
<div class="pause-overview"><div><b>${clock(time)}</b><span>ВРЕМЯ</span></div><div><b>${p.lv}</b><span>УРОВЕНЬ</span></div><div><b>${kills}</b><span>УБИЙСТВ</span></div><div><b>${Math.ceil(p.hp)}/${Math.ceil(p.max)}</b><span>ЗДОРОВЬЕ</span></div><div><b>${Math.floor(gold)}</b><span>ЗОЛОТО</span></div><div><b>${Math.max(0,Math.ceil(p.need-p.xp))}</b><span>ДО УРОВНЯ</span></div></div>
<button class="full start" onclick="resume()">ПРОДОЛЖИТЬ ЗАБЕГ</button>
<button class="full pause-exit" onclick="pauseTab('exit')">Покинуть забег (−${loss}%)</button>`;
}
panel(tabs+content);
}

function pauseSetting(key){
 if(state!=="pause"||!(key in gameSettings))return;
 gameSettings[key]=!gameSettings[key];saveGameSettings();
 if(key==="music")window.soundtrack?.setEnabled(gameSettings.music);
 if(key==="sfx")window.soundtrack?.setEffectsEnabled?.(gameSettings.sfx);
 pauseTab("settings");
}
function pauseGraphics(value){
 if(state!=="pause"||!["low","medium","high"].includes(value))return;
 gameSettings.graphics=value;saveGameSettings();pauseTab("settings");
}

function resume(){
Atlas.full=false;
soundtrack.resume();
state="play";
$("menu").classList.add("hidden");
}
