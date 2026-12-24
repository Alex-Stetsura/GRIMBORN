(function(){
"use strict";
const A=window.GrimbornCoopNative,V=window.GrimbornCoopVisuals,$=id=>document.getElementById(id);
const VERSION="room-2",CODE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;
let previousWorld=null,receivedAt=0,drawAt=0;
let hero=0,map=0,world=null,role=null,token=null,phase="waiting",busy=false,ready=false,epoch=0,timer=null,seq=0,failures=0,dashRequested=false,upgradeRequested=-1,stickInput={x:0,y:0},joystickPointer=null;
const keys=new Set(),keyMap={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
const maxHeroes=A.HEROES.length,local=()=>world&&(role==="guest"?world.guest:world.host);
const ended=()=>world&&["won","lost"].includes(world.phase);
const canMove=()=>!!token&&phase==="active"&&!ended()&&local()?.hp>0;
const setting=(el,t)=>{if(el.textContent!==String(t))el.textContent=String(t)};
function status(t){setting($("status"),t)}
function input(){
 let x=stickInput.x,y=stickInput.y;
 for(const k of keys){x+=keyMap[k][0];y+=keyMap[k][1];}
 return canMove()?{x:Math.sign(x),y:Math.sign(y),dash:dashRequested,upgrade:upgradeRequested}:{x:0,y:0,dash:false,upgrade:-1};
}
function resetInput(){keys.clear();stickInput={x:0,y:0};joystickPointer=null;dashRequested=false;upgradeRequested=-1;$("stick").style.transform="";}
function lock(v){busy=v;$("create").disabled=v||!ready||!!token;$("join").disabled=v||!ready||!!token;}
function selectHero(id){
 if(!Number.isInteger(id)||id<0||id>=maxHeroes||token||busy)return;
 hero=id;document.querySelectorAll(".hero-grid button").forEach(b=>b.classList.toggle("selected",+b.dataset.hero===hero));
 const h=A.HEROES[id];setting($("heroInfo"),h.name+" · ♥ "+h.hp+" · ⚔ "+h.damage+(h.kind?" · "+([0,4,5,8,9].includes(id)?"Ближний бой":"Дальний бой"):""));
}
for(const h of A.HEROES){
 const b=document.createElement("button"),cv=document.createElement("canvas"),t=document.createElement("span");b.type="button";b.dataset.hero=h.id;cv.width=cv.height=72;
 t.innerHTML="<b>"+h.name+"</b><small>♥ "+h.hp+" · ⚔ "+h.damage+"</small>";b.append(cv,t);$("heroGrid").append(b);
 if(V?.heroIcon)V.heroIcon(cv,h.id);b.addEventListener("click",()=>selectHero(h.id));
}
selectHero(0);
document.querySelectorAll(".map").forEach(b=>b.addEventListener("click",()=>{if(token||busy)return;map=+b.dataset.map;document.querySelectorAll(".map").forEach(e=>e.classList.toggle("selected",+e.dataset.map===map));}));
async function api(path,body,auth=null){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),7000);
 try{
  const headers={"Content-Type":"application/json"};if(auth)headers.Authorization="Bearer "+auth;
  const r=await fetch("/api/room/"+path,{method:"POST",headers,body:JSON.stringify({version:VERSION,...body}),cache:"no-store",signal:ctrl.signal});
  if(!(r.headers.get("content-type")||"").includes("application/json"))throw Object.assign(Error("Сервер GRIMBORN не отвечает."),{fatal:true});
  const data=await r.json();if(!r.ok)throw Object.assign(Error(data.error||"Ошибка сервера."),{fatal:r.status===401});return data;
 }finally{clearTimeout(timeout);}
}
function showBattle(){
 $("lobby").hidden=true;$("battle").hidden=false;
}
function accept(d){
 if(!A.worldOk(d.world)||!["waiting","ready","active"].includes(d.status))throw Error("Версия сервера несовместима.");
 previousWorld=world&&world.map===d.world.map&&d.world.tick>=world.tick?world:null;world=d.world;receivedAt=performance.now();phase=d.status;
 if(phase==="waiting"){$("waiting").hidden=false;setting($("waitingInfo"),"Ожидаем напарника. Код действует 15 минут.");}
 if(phase==="ready"||phase==="active"){showBattle();if(phase==="ready")setting($("notice"),"Напарник подключился · старт через "+Math.max(1,Math.ceil(d.startsInMs/1000))+" с");}
 renderHUD();
}
async function start(which,code){
 if(busy||token||!ready)return;lock(true);const e=++epoch;status(which==="host"?"Создаём комнату…":"Ищем комнату…");
 try{
 const d=await api(which==="host"?"create":"join",which==="host"?{map,hero,difficulty:+$("difficulty").value}:{code,hero});if(e!==epoch)return;
 if(!CODE.test(d.code)||d.role!==which||!(/^[A-Za-z0-9_-]{32}$/).test(d.token))throw Error("Некорректный ответ комнаты.");
 token=d.token;role=d.role;seq=0;failures=0;setting($("roomCode"),d.code);status("Комната: "+d.code);
 accept(d);lock(false);if(phase==="waiting")$("waiting").scrollIntoView?.({behavior:"smooth",block:"center"});sync(e);
 }catch(err){if(e===epoch){token=null;role=null;status(err.name==="AbortError"?"Сервер не ответил. Повторите попытку.":err.message);lock(false);}}
}
async function sync(e){
 if(e!==epoch||!token)return;
 const sent=input();
 try{
  const d=await api("sync",{seq:seq++,input:sent},token);if(e!==epoch)return;
  failures=0;if(sent.dash)dashRequested=false;if(sent.upgrade>=0)upgradeRequested=-1;accept(d);
 }catch(err){if(e!==epoch)return;resetInput();if(err.fatal||++failures>=5){exit(err.message,false);return;}setting($("notice"),"Восстановление связи…");status("Восстановление связи…");}
 if(e===epoch&&token)timer=setTimeout(()=>sync(e),phase==="waiting"?650:ended()?500:100);
}
function exit(message="Вы вышли из комнаты.",notify=true){
 const old=token;++epoch;clearTimeout(timer);token=null;role=null;world=null;previousWorld=null;phase="waiting";resetInput();$("battle").hidden=true;$("lobby").hidden=false;$("waiting").hidden=true;$("result").hidden=true;status(message);lock(false);
 if(old&&notify)api("leave",{},old).catch(()=>{});
}
function clock(seconds){return String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(Math.floor(seconds%60)).padStart(2,"0");}
function renderHUD(){
 if(!world)return;const me=local(),h=world.host,g=world.guest;
 setting($("nameH"),A.HEROES[h.hero].name+(role==="host"?" · ВЫ":""));setting($("nameG"),A.HEROES[g.hero].name+(role==="guest"?" · ВЫ":""));
 for(const [id,p] of [["H",h],["G",g]]){$("bar"+id).max=p.max;$("bar"+id).value=Math.max(0,p.hp);setting($("hp"+id),Math.ceil(Math.max(0,p.hp))+"/"+Math.ceil(p.max));}
 setting($("mapLabel"),A.MAPS[world.map].name);setting($("timerLabel"),clock(world.tick/A.TICK_HZ));setting($("waveLabel"),"Волна "+world.wave);setting($("killsLabel"),"☠ "+world.killed);
 $("xpBar").max=me.need||world.need||1;$("xpBar").value=me.xp||world.xp||0;setting($("levelLabel"),"Ур. "+(me.lv||1));
 const dist=Math.round(Math.hypot(h.x-g.x,h.y-g.y));setting($("distanceLabel"),dist>=A.TETHER*.88?"Связь натянута · "+dist+"/"+A.TETHER:"Напарник · "+dist+"/"+A.TETHER);
 $("dash").disabled=!canMove()||me.dash>0;setting($("dashTimer"),me.dash>0?me.dash.toFixed(1)+" c":"Готов");
 if(phase==="active"){
  if(ended()){setting($("notice"),"");$("result").hidden=false;setting($("resultTitle"),world.phase==="won"?"ПОБЕДА":"ПОРАЖЕНИЕ");setting($("resultStats"),A.MAPS[world.map].name+" · "+clock(world.tick/A.TICK_HZ)+" · "+world.killed+" убийств");}
  else if(h.hp<=0||g.hp<=0){const fallen=h.hp<=0?h:g;setting($("notice"),"Напарник пал! Подойдите для возрождения · "+Math.floor((fallen.revive||0)/2.5*100)+"%");}
  else if(world.phase==="rest")setting($("notice"),"Передышка перед следующей волной");
  else setting($("notice"),"");
 }
 $("upgradePanel").hidden=!me.pending||ended()||phase!=="active";
}
const upgrades=[["Острая сталь","+18% урона"],["Боевой ритм","−12% интервал атаки"],["Живучесть","+16 HP и лечение"]];
for(let i=0;i<upgrades.length;i++){const b=document.createElement("button");b.type="button";b.innerHTML="<b>"+upgrades[i][0]+"</b> · "+upgrades[i][1];b.addEventListener("click",()=>{if(local()?.pending&&!ended())upgradeRequested=i;});$("upgradeChoices").append(b);}
function interpolated(now){
 if(!previousWorld||!world||previousWorld.tick===world.tick)return world;
 const duration=Math.max(70,Math.min(220,(world.tick-previousWorld.tick)*1000/A.TICK_HZ));
 const t=Math.max(0,Math.min(1,(now-receivedAt)/duration));
 if(t>=1)return world;
 const lerp=(a,b)=>a+(b-a)*t,actor=(a,b)=>a?{...b,x:lerp(a.x,b.x),y:lerp(a.y,b.y)}:b;
 const list=(a,b)=>{const index=new Map(a.map(v=>[v.id,v]));return b.map(v=>actor(index.get(v.id),v));};
 return {...world,tick:lerp(previousWorld.tick,world.tick),host:actor(previousWorld.host,world.host),guest:actor(previousWorld.guest,world.guest),enemies:list(previousWorld.enemies,world.enemies),shots:list(previousWorld.shots,world.shots)};
}
function paint(now){if(world&&!$("battle").hidden&&V?.draw&&now-drawAt>=1000/30){drawAt=now;try{V.draw($("field"),interpolated(now),role,{tether:A.TETHER});}catch(e){if(!paint.error){paint.error=true;console.error("coop draw",e);}}}requestAnimationFrame(paint);}
$("create").addEventListener("click",()=>start("host"));$("joinForm").addEventListener("submit",e=>{e.preventDefault();const code=$("code").value.trim().toUpperCase();if(!CODE.test(code)){status("Введите все 6 символов кода.");return;}start("guest",code);});
$("leave").addEventListener("click",()=>exit());$("cancel").addEventListener("click",()=>exit());$("returnLobby").addEventListener("click",()=>exit());
$("dash").addEventListener("pointerdown",e=>{if(canMove()){e.preventDefault();dashRequested=true;}});
window.addEventListener("keydown",e=>{if(!canMove())return;if(keyMap[e.code]){e.preventDefault();keys.add(e.code);}if(e.code==="Space"){e.preventDefault();dashRequested=true;}});
window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",resetInput);document.addEventListener("visibilitychange",()=>{if(document.hidden)resetInput();});
const joy=$("joystick");
function moveJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,d=Math.hypot(dx,dy),max=r.width*.29,f=d>max?max/d:1;$("stick").style.transform="translate("+dx*f+"px,"+dy*f+"px)";if(d<8){stickInput={x:0,y:0};return;}stickInput={x:Math.abs(dx)<d*.38?0:Math.sign(dx),y:Math.abs(dy)<d*.38?0:Math.sign(dy)};}
joy.addEventListener("pointerdown",e=>{if(!canMove()||joystickPointer!==null)return;e.preventDefault();joystickPointer=e.pointerId;joy.setPointerCapture?.(e.pointerId);moveJoy(e);});
joy.addEventListener("pointermove",e=>{if(e.pointerId===joystickPointer)moveJoy(e);});
for(const event of ["pointerup","pointercancel","lostpointercapture"])joy.addEventListener(event,e=>{if(e.pointerId===joystickPointer){joystickPointer=null;stickInput={x:0,y:0};$("stick").style.transform="";}});
async function health(){
 ready=false;lock(true);$("retry").hidden=true;status("Проверяем сервер…");
 const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),5000);
 try{const r=await fetch("/api/room/health",{cache:"no-store",signal:ctrl.signal});const d=await r.json();if(!r.ok||!d.ok||d.version!==VERSION)throw Error();ready=true;status("Сервер готов. Выберите героя и создайте комнату или введите код.");}
 catch{status("Сервер пока недоступен. Повторите проверку.");$("retry").hidden=false;}
 finally{clearTimeout(t);lock(false);}
}
$("retry").addEventListener("click",health);health();requestAnimationFrame(paint);
})();
