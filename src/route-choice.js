// TEST3 — optional physical expeditions; run-local, solo-authoritative reward.
const RouteChoices=(()=>{
 const defs=Object.freeze([
  ["Старая застава","Кровавая просека","Тропа угольщиков","#c4ac80",[0,2,3]],
  ["Развилка штольни","Провал кристаллов","Забытая выработка","#a7d8d1",[8,13,17]],
  ["Двор могильщика","Чумной переулок","Тропа за оградой","#d3a08d",[10,10,11]],
  ["Затонувший знак","Топкая дамба","Каменная насыпь","#a6c38a",[21,22,23]],
  ["Сломанный штандарт","Двор легиона","Галерея дозорных","#dfb38b",[25,26,27]],
  ["Ветхий аналой","Аллея витражей","Боковой неф","#bfb2df",[29,30,31]],
  ["Поминальный камень","Проход саркофагов","Путь факельщиков","#cbbd91",[33,34,35]],
  ["Разбитая печать","Край разлома","Путь пустых рун","#cbabed",[37,38,39]]
 ].map(d=>Object.freeze({name:d[0],risk:d[1],safe:d[2],color:d[3],types:Object.freeze(d[4])})));
 let route=null;
 const radius=18, dist2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function layout(mapId){
  if(mapId===2&&!window.CampaignCoop?.active&&typeof VillageWitnesses!=="undefined"){const authored=VillageWitnesses.layout();if(authored)return authored;}
  if(mapId===3&&!window.CampaignCoop?.active&&typeof SwampCrossing!=="undefined"){const authored=SwampCrossing.layout();if(authored)return authored;}
  if(mapId===5&&!window.CampaignCoop?.active&&typeof CathedralChimes!=="undefined"){const authored=CathedralChimes.layout();if(authored)return authored;}
  if(mapId===7&&!window.CampaignCoop?.active&&typeof AbyssSeal!=="undefined"){const authored=AbyssSeal.layout();if(authored)return authored;}
  // Deterministically search a genuinely clear fork, both branches and landing.
  // Never create a wall or change an existing obstacle. Paths are optional.
  const shapes={risk:[[42,36],[152,42],[270,0]],safe:[[0,-50],[0,-148],[135,-172],[270,-112],[270,0]]};
  for(let ring=0;ring<7;ring++)for(let j=0;j<20;j++){
   const a=mapId*2.399963+j*Math.PI/10+.7;
   const o={x:Math.round(Math.cos(a)*(850+ring*220)),y:Math.round(Math.sin(a)*(850+ring*220))};
   const point=([x,y])=>({x:Math.round(o.x+x*Math.cos(a)-y*Math.sin(a)),y:Math.round(o.y+x*Math.sin(a)+y*Math.cos(a))});
   const risk=shapes.risk.map(point),safe=shapes.safe.map(point);
   const clear=path=>[o,...path].every((v,k,pts)=>!LocationGeometry.blocked(mapId,v.x,v.y,22)&&(!k||!LocationGeometry.firstBlock(mapId,pts[k-1].x,pts[k-1].y,v.x-pts[k-1].x,v.y-pts[k-1].y,15)));
   if(clear(risk)&&clear(safe))return {fork:o,risk,safe};
  }
  return null;
 }
 function reset(){
  const def=defs[map],paths=def&&layout(map);
  route=paths&&!chosenChallenge&&!Expedition.active()?{...paths,def,ownerId:"solo",map,phase:"waiting",selected:null,targets:[],index:0,rewarded:false}:null;
  if(route?.homes)VillageWitnesses.prepare(route);
 }
 function busy(){return !!(morbiusFight||encounterActive()||randomEncounter?.phase==="offer"||sideQuestActive()||guardianRun?.spawned||p.challenge||portalMode||time>=1730);}
 function cancel(){
  if(!route||!["choice","active"].includes(route.phase))return false;
  for(const e of route.targets)if(!e.dead)retireEnemy(e);
  route.phase="failed";if(route.village)VillageWitnesses.cancel(route);if(route.swamp)SwampCrossing.cancel(route);if(route.cathedral)CathedralChimes.cancel(route);if(route.abyss)AbyssSeal.cancel(route);return true;
 }
 function spawn(q,types=null,origin=null){
  if(enemies.length>126)return false;
  const center=origin||q.risk[1],base=types||q.def.types;
  for(let j=0;j<base.length;j++){
   const type=base[j],d=EnemyTypes.get(type);if(!d)continue;
   const a=j*2.094+.4,position=LocationGeometry.free(map,center.x+Math.cos(a)*70,center.y+Math.sin(a)*70,16),stats=d.stats(time);
   const hp=stats[0]*diff[level][1]*mapThreat()*(1+time/balanceProfile().hpClock)*1.6;
   const e={...position,routeMob:true,type,big:false,hp,max:hp,speed:enemyMovementSpeed(type,false,stats),damage:stats[2]*diff[level][2]*balanceProfile().damageStart*1.15,hit:0,bladeCD:0,dead:false,warn:0,attack:0,attackAnim:0,shootCD:1.6,shootWarn:0,immortalBy:null,shieldFlash:0,flankLane:j};
   d.init?.(e,{big:false,time,level,map});enemies.push(e);q.targets.push(e);GameEvents.emit("enemy:spawn",e);
  }
  q.spawned=true;return q.targets.length===base.length;
 }
 function finish(){
  const q=route;
  if(!q||q.phase!=="active"||q.rewarded||q.index!==q[q.selected].length)return false;
  if(dist2(p,q[q.selected].at(-1))>=radius)return false;
  if(q.selected==="risk"&&(!q.spawned||!q.targets.every(e=>e.routeKilled)||q.swamp&&!q.swamp.chainRecovered||q.cathedral&&!q.cathedral.completed||q.abyss&&!q.abyss.broken))return false;
  if(q.cathedral&&q.selected==="safe"&&!q.cathedral.read)return false;
  const rescued=q.village?VillageWitnesses.delivered(q):2;
  if(q.village&&(!VillageWitnesses.allResolved(q)||rescued<1))return false;
  q.rewarded=true;q.phase="done";
  const gain=Economy.grant((q.selected==="risk"?28:6)*rescued/2);p.xp+=(q.selected==="risk"?14:4)*rescued/2;
  if(q.village&&q.selected==="safe")for(const e of q.targets)if(!e.dead)retireEnemy(e);
  particle(q.risk.at(-1).x,q.risk.at(-1).y,q.def.color,15);
  toast((q.village?"СВИДЕТЕЛИ "+rescued+"/2":"ПУТЬ ПРОЙДЕН")+" · +"+Economy.format(gain)+" золота"+(q.map===1?(q.selected==="risk"?" · ЕЩЁ ОДИН КРИСТАЛЛ В ФИНАЛЕ":" · УКРЫТИЕ В ФИНАЛЕ"):""));
  GameEvents.emit("route:complete",{ownerId:q.ownerId,map:q.map,path:q.selected,gold:gain});return true;
 }
 function update(dt=0){
  const q=route;if(!q||state!=="play"||q.map!==map)return;
  if(!["waiting","choice","active"].includes(q.phase))return;
  if(q.phase==="waiting"){if(!busy()&&dist2(p,q.fork)<27){q.phase="choice";toast("РАЗВИЛКА · выбери тропу ногами");}return;}
  if(busy()||p.hp<=0){cancel();return;}
  if(q.phase==="choice"){
   if(dist2(p,q.fork)>125){q.phase="waiting";return;}
   const chosen=["risk","safe"].find(k=>dist2(p,q[k][0])<radius);
   if(chosen){
    q.selected=chosen;q.phase="active";q.index=1;q.deadline=time+75;
    if(q.village){
     const ok=chosen==="risk"?spawn(q):spawn(q,[10],q.safe[2]);
     if(!ok){cancel();toast("Развилка закрыта · слишком много врагов");return;}
     VillageWitnesses.begin(q);toast(chosen==="risk"?"ВЫВЕДИ СВИДЕТЕЛЕЙ · КОЛОКОЛ ОТВЛЕЧЁТ ЗАСАДУ":"ВЫВЕДИ СВИДЕТЕЛЕЙ ЗА ОГРАДОЙ · НЕ ОСТАВЛЯЙ ИХ");
    }else if(q.cathedral){
     CathedralChimes.begin(q);if(chosen==="risk"&&!spawn(q,null,q.cathedral.origin)){cancel();toast("Развилка закрыта · слишком много врагов");return;}
     toast(chosen==="risk"?"ЗВОН НЕФОВ · ТРИ КАНАТА И ЗАСАДА":"ЛЕТОПИСЬ · ПРОЧИТАЙ И ВЕРНИСЬ");
    }else if(q.abyss){
     if(chosen==="risk"&&!spawn(q,null,q.abyss.ambush)){cancel();toast("Развилка закрыта · слишком много врагов");return;}
     toast(chosen==="risk"?"МОСТ · ОДОЛЕЙ ЗАСАДУ И РАЗРУШЬ ПЕЧАТЬ":"ОБХОД ВДОЛЬ РАЗЛОМА");
    }else{toast(chosen==="risk"?(q.swamp?"ДАМБА · ОДОЛЕЙ ЗАСАДУ И ПОДНИМИ ЦЕПЬ":"ОПАСНЫЙ ПУТЬ · одолей засаду"):(q.swamp?"СУХАЯ НАСЫПЬ · ОБХОДИ БОГ":"ОБХОД · следуй за знаками"));if(chosen==="risk"&&!spawn(q,null,q.swamp?q.risk[2]:null)){cancel();toast("Развилка закрыта · слишком много врагов");}}
   }return;
  }
  if(time>q.deadline||dist2(p,q.fork)>515){cancel();toast("ПУТЬ ОСТАВЛЕН");return;}
  if(q.selected==="risk"&&q.targets.some(e=>e.dead&&!e.routeKilled)){cancel();toast("ПУТЬ ОСТАВЛЕН");return;}
  if(q.cathedral){CathedralChimes.tick(q,dt);if(p.hp<=0){cancel();return;}finish();return;}
  if(q.village){VillageWitnesses.tick(q,dt);if(VillageWitnesses.allResolved(q)&&!VillageWitnesses.delivered(q)){cancel();toast("СВИДЕТЕЛИ УТРАЧЕНЫ");return;}finish();return;}
  if(q.abyss){AbyssSeal.tick(q,dt);if(p.hp<=0){cancel();return;}}
  const path=q[q.selected];
  if(q.index<path.length&&dist2(p,path[q.index])<radius&&(!q.swamp||q.selected!=="risk"||q.index!==2||q.swamp.chainRecovered)&&(!q.abyss||q.selected!=="risk"||q.index!==3||q.abyss.broken)){q.index++;particle(p.x,p.y,q.def.color,5);}
  finish();
 }
 GameEvents.on("enemy:death",e=>{if(route?.targets.includes(e)&&e.killOwnerId===route.ownerId)e.routeKilled=true;});
 const status=()=>{
  const q=route;if(!q)return "";
  if(q.abyss)return AbyssSeal.status(q);
  if(q.swamp)return SwampCrossing.status(q);
  if(q.cathedral)return CathedralChimes.status(q);
  if(q.village&&q.phase==="choice")return "↔ ВЫВЕДИ ДВУХ СВИДЕТЕЛЕЙ\nКРАСНЫЙ · КОЛОКОЛ +"+Economy.format(Economy.amount(28))+" ◈ · ЗЕЛЁНЫЙ · ОБХОД +"+Economy.format(Economy.amount(6))+" ◈";
  if(q.phase==="choice")return "↔ КРАСНЫЙ: +"+Economy.format(Economy.amount(28))+" ◈"+(q.map===1?" · КРИСТАЛЛ В ФИНАЛЕ\n":" · ")+"ЗЕЛЁНЫЙ: +"+Economy.format(Economy.amount(6))+" ◈"+(q.map===1?" · УКРЫТИЕ В ФИНАЛЕ":"");
  if(q.phase!=="active")return "";
  if(q.village)return VillageWitnesses.stateText(q);
  return "↔ "+(q.selected==="risk"?q.def.risk+" · "+q.targets.filter(e=>e.routeKilled).length+"/"+q.targets.length:q.def.safe)+" · "+q.index+"/"+q[q.selected].length+" · "+Math.ceil(Math.max(0,q.deadline-time))+" с";
 };
 function markers(){
  const q=route;if(!q)return [];
  const extra=q.swamp?SwampCrossing.markers(q):[];
  if(q.cathedral&&q.phase==="active")return CathedralChimes.markers(q);
  if(!["waiting","choice","active"].includes(q.phase))return extra;
  if(q.phase==="waiting")return [{...q.fork,color:q.def.color,symbol:"↔",name:q.def.name,track:true}];
  if(q.phase==="choice")return ["risk","safe"].map(k=>({...q[k][0],color:k==="risk"?"#dc8b76":"#91c7ac",symbol:k==="risk"?"!":"↪",name:q.cathedral?(k==="risk"?"Звон нефов":"Летопись"):q.def[k],track:true}));
  if(q.swamp&&q.selected==="risk"&&q.index===2&&!q.swamp.chainRecovered)return extra;
  const n=q[q.selected][Math.min(q.index,q[q.selected].length-1)];
  return [{...n,color:q.selected==="risk"?"#dc8b76":"#91c7ac",symbol:"↔",name:q.abyss&&q.selected==="risk"&&q.index===3?"Расколотая печать":q.def[q.selected],track:true},...(q.village?VillageWitnesses.markers(q):[]),...extra];
 }
 function draw(){
  const q=route;if(!q)return;if(q.village)VillageWitnesses.draw(q);if(q.swamp)SwampCrossing.draw(q);if(q.abyss)AbyssSeal.draw(q);if(q.cathedral){CathedralChimes.draw(q);if(q.phase==="active")return;}if(!["waiting","choice","active"].includes(q.phase))return;
  const col=k=>k==="risk"?"#dc8b76":"#91c7ac";
  function mark(a,color,label){
   const x=X(a.x),y=Y(a.y);if(x<-100||x>W+100||y<-70||y>H+70)return;
   c.save();c.globalAlpha=.88;c.strokeStyle=color;c.lineWidth=2;
   c.beginPath();c.ellipse(x,y,16,8,0,0,Math.PI*2);c.stroke();
   rect(x-3,y-23,6,23,"#403937");rect(x-9,y-27,18,8,color);
   c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle="#eaded1";if((q.swamp||q.cathedral||q.abyss)&&q.phase==="choice"){const half=Math.max((c.measureText?.(label)?.width||0)/2,label.length*4.6)+6;c.fillText(label,Math.max(half,Math.min(W-half,x)),q.cathedral&&label==="ЗВОН"?y-30:y+15);}else c.fillText(label,x,y-33);c.restore();
  }
  if(q.phase==="waiting"){mark(q.fork,q.def.color,q.def.name+" · ↔");return;}
  for(const k of q.phase==="choice"?["risk","safe"]:[q.selected]){
   const path=[q.fork,...q[k]];
   for(let i=1;i<(q.cathedral?2:path.length);i++){
    const a=path[i-1],b=path[i],n=Math.ceil(dist2(a,b)/14);
    for(let j=0;j<n;j++){const h=j/n,x=X(a.x+(b.x-a.x)*h),y=Y(a.y+(b.y-a.y)*h);if(x>=0&&x<W&&y>=0&&y<H)rect(x-1,y-1,3,2,col(k));}
   }
   if(q.phase==="choice")mark(q[k][0],col(k),q.abyss?(k==="risk"?"МОСТ":"ОБХОД"):q.cathedral?(k==="risk"?"ЗВОН":"ЛЕТОПИСЬ"):q.swamp?(k==="risk"?"ДАМБА":"НАСЫПЬ"):q.def[k]+" · "+(k==="risk"?"ОПАСНО":"ОБХОД"));
   else{const i=Math.min(q.index,q[k].length-1);if(!(q.swamp&&k==="risk"&&i===2&&!q.swamp.chainRecovered))mark(q[k][i],col(k),i===q[k].length-1?"ВЫХОД":q.abyss&&k==="risk"&&i===3?"ПЕЧАТЬ":"ПУТЬ "+(i+1));}
  }
 }
 return Object.freeze({defs,layout,reset,update,cancel,active:()=>route?.phase==="active",status,markers,draw,get current(){return route;}});
})();
