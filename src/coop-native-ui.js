(function(){
"use strict";
const A=window.GrimbornCoopNative,V=window.GrimbornCoopVisuals,$=id=>document.getElementById(id);
const VERSION="room-2",CODE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;
let lastHudAt=0,lastHudSig="",previousWorld=null,receivedAt=0,drawAt=0,transportMode="relay",rtcSession=null,connectionNoticeUntil=0;
let predicted=null,predAt=0,predDash=0,localDashLatch=false,lastNetworkAt=0,networkInterval=0,lastRtt=0,frameCount=0,frameStart=0,shownFPS=0,frameBase=0,visualTick=0,visualAt=0,renderFrame=0,renderTime=0,renderAt=0;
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
function resetInput(){keys.clear();stickInput={x:0,y:0};joystickPointer=null;dashRequested=false;localDashLatch=false;upgradeRequested=-1;$("stick").style.transform="";}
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
  const began=performance.now();const r=await fetch("/api/room/"+path,{method:"POST",headers,body:JSON.stringify({version:VERSION,...body}),cache:"no-store",signal:ctrl.signal});
  if(!(r.headers.get("content-type")||"").includes("application/json"))throw Object.assign(Error("Сервер GRIMBORN не отвечает."),{fatal:true});
  const data=await r.json();lastRtt=Math.round(performance.now()-began);if(!r.ok)throw Object.assign(Error(data.error||"Ошибка сервера."),{fatal:r.status===401});return data;
 }finally{clearTimeout(timeout);}
}
function showBattle(){
 $("lobby").hidden=true;$("battle").hidden=false;
}
function accept(d){
 if(!A.worldOk(d.world)||!["waiting","ready","active"].includes(d.status))throw Error("Версия сервера несовместима.");
 const now=performance.now();if(lastNetworkAt&&d.world.tick!==world?.tick)networkInterval=networkInterval*.8+(now-lastNetworkAt)*.2;
 if(d.world.tick!==world?.tick)lastNetworkAt=now;
 previousWorld=world&&world.map===d.world.map&&d.world.tick>=world.tick?world:null;
 if(!world||d.world.map!==world.map||d.world.tick<world.tick){predicted=null;predDash=0;visualTick=d.world.tick;visualAt=now;renderTime=d.world.tick/A.TICK_HZ;renderAt=now;renderFrame=0;}
 world=d.world;receivedAt=now;phase=d.status;if(d.transport)transportMode=d.transport;
 if(phase==="waiting"){$("waiting").hidden=false;setting($("waitingInfo"),transportMode==="negotiating"?"Ожидаем напарника. Готовим прямую связь.":"Ожидаем напарника. Код действует 15 минут.");}
 if(phase==="ready"||phase==="active"){showBattle();if(phase==="ready")setting($("notice"),transportMode==="negotiating"?"Проверяем прямую связь · "+Math.max(1,Math.ceil((d.deadlineInMs||1000)/1000))+" с":"Напарник подключился · старт через "+Math.max(1,Math.ceil(d.startsInMs/1000))+" с");}
 renderHUD();
}
async function start(which,code){
 if(busy||token||!ready)return;lock(true);const e=++epoch;status(which==="host"?"Создаём комнату…":"Ищем комнату…");
 try{
 const capable=!!window.GrimbornCoopRTC?.supported();const d=await api(which==="host"?"create":"join",which==="host"?{map,hero,difficulty:+$("difficulty").value,rtc:capable}:{code,hero,rtc:capable});if(e!==epoch)return;
 if(!CODE.test(d.code)||d.role!==which||!(/^[A-Za-z0-9_-]{32}$/).test(d.token))throw Error("Некорректный ответ комнаты.");
 token=d.token;role=d.role;seq=0;failures=0;setting($("roomCode"),d.code);status("Комната: "+d.code);
 accept(d);lock(false);if(phase==="waiting")$("waiting").scrollIntoView?.({behavior:"smooth",block:"center"});
 if(d.transport==="negotiating"&&capable){
  rtcSession=new window.GrimbornCoopRTC.Session({role,token,api,input,
   onState:v=>{if(e===epoch)accept(v);},
   onMode:(m,v)=>{if(e!==epoch)return;transportMode=m;if(m==="relay"){connectionNoticeUntil=performance.now()+7000;rtcSession=null;accept(v);sync(e);}else connectionNoticeUntil=performance.now()+3500;},
   onError:msg=>{if(e===epoch)exit(msg,true);},
   onSent:sent=>{if(sent.dash)dashRequested=false;if(sent.upgrade>=0)upgradeRequested=-1;}
  });rtcSession.start(d).catch(err=>{if(e===epoch)exit(err.message||"Не удалось подключиться.",true);});
 }else{transportMode="relay";connectionNoticeUntil=performance.now()+7000;sync(e);}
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
 const old=token;++epoch;clearTimeout(timer);token=null;role=null;world=null;previousWorld=null;lastHudAt=0;lastHudSig="";predicted=null;predAt=0;predDash=0;visualAt=0;renderAt=0;renderFrame=0;lastNetworkAt=0;networkInterval=0;frameStart=0;frameBase=0;frameCount=0;V.reset?.($("field"));phase="waiting";rtcSession?.close();rtcSession=null;transportMode="relay";connectionNoticeUntil=0;resetInput();$("battle").hidden=true;$("lobby").hidden=false;$("waiting").hidden=true;$("result").hidden=true;status(message);lock(false);
 if(old&&notify)api("leave",{},old).catch(()=>{});
}
function clock(seconds){return String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(Math.floor(seconds%60)).padStart(2,"0");}
function renderHUD(){
 if(!world)return;const me=local(),h=world.host,g=world.guest;
 const sig=phase+":"+world.phase+":"+world.wave+":"+!!me.pending+":"+(h.hp<=0)+":"+(g.hp<=0),now=performance.now();if(sig===lastHudSig&&now-lastHudAt<100)return;lastHudSig=sig;lastHudAt=now;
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
  else if(performance.now()<connectionNoticeUntil)setting($("notice"),transportMode==="direct"?"Прямая связь установлена":"Прямой канал недоступен · серверный режим");
  else setting($("notice"),"");
 }
 $("upgradePanel").hidden=!me.pending||ended()||phase!=="active";
}
const upgrades=[["Острая сталь","+18% урона"],["Боевой ритм","−12% интервал атаки"],["Живучесть","+16 HP и лечение"]];
for(let i=0;i<upgrades.length;i++){const b=document.createElement("button");b.type="button";b.innerHTML="<b>"+upgrades[i][0]+"</b> · "+upgrades[i][1];b.addEventListener("click",()=>{if(local()?.pending&&!ended())upgradeRequested=i;});$("upgradeChoices").append(b);}
// Predict presentation only. Damage, attacks, XP, collision authority and
// final coordinates remain server-owned; no predicted stat can leave the UI.
function predictedLocal(w,now){
 const ownKey=role==="guest"?"guest":"host",otherKey=role==="guest"?"host":"guest",actual=world[ownKey],mate=world[otherKey],me=w[ownKey];
 if(!predicted||predicted.hero!==actual.hero){predicted={x:actual.x,y:actual.y,hero:actual.hero,dx:actual.dx||0,dy:actual.dy||1};predAt=now;predDash=0;}
 const dt=Math.max(0,Math.min(.045,(now-predAt)/1000));predAt=now;
 const intent=input(),norm=Math.hypot(intent.x,intent.y)||1,dx=intent.x/norm,dy=intent.y/norm,moving=!!(intent.x||intent.y);
 if(!canMove()){predicted={x:actual.x,y:actual.y,hero:actual.hero,dx:actual.dx||0,dy:actual.dy||1};predDash=0;return w;}
 if(moving){predicted.dx=dx;predicted.dy=dy;}
 if(localDashLatch&&actual.dash<=.07){predDash=.22;localDashLatch=false;}
 predDash=Math.max(0,predDash-dt);
 const d=Math.hypot(predicted.x-actual.x,predicted.y-actual.y);
 if(d>Math.max(58,actual.speed*.65)||Math.hypot(predicted.x-mate.x,predicted.y-mate.y)>A.TETHER){predicted.x=actual.x;predicted.y=actual.y;predDash=0;}
 const move=(x,y)=>{const a={x:predicted.x,y:predicted.y};A.Geometry.move(w.map,a,x,y,12);a.x=Math.max(-A.BOUND+12,Math.min(A.BOUND-12,a.x));a.y=Math.max(-A.BOUND+12,Math.min(A.BOUND-12,a.y));
  // visual predicted movement cannot cross tether; binary clip of the same legal path
  if(Math.hypot(a.x-mate.x,a.y-mate.y)>A.TETHER){let lo=0,hi=1,best={x:predicted.x,y:predicted.y};for(let i=0;i<8;i++){const f=(lo+hi)/2,q={x:predicted.x,y:predicted.y};A.Geometry.move(w.map,q,x*f,y*f,12);if(Math.hypot(q.x-mate.x,q.y-mate.y)<=A.TETHER){best=q;lo=f;}else hi=f;}a.x=best.x;a.y=best.y;}
  predicted.x=a.x;predicted.y=a.y;
 };
 // Correct to authoritative position with small, continuous changes.
 // While moving, permit a small visual lead corresponding to the measured network.
 const speed=actual.speed*(actual.web>0?.70:1),lead=(moving?Math.min(.18,Math.max(.05,lastRtt/2000+(now-receivedAt)/1000)):0)*speed;
 const goalX=actual.x+dx*lead,goalY=actual.y+dy*lead;
 const correction=Math.min(1,dt*(moving?8:15));move((goalX-predicted.x)*correction,(goalY-predicted.y)*correction);
 if(moving||predDash>0){const f=predDash>0?3.5:1;move(predicted.dx*speed*dt*f,predicted.dy*speed*dt*f);}
 return {...w,[ownKey]:{...me,x:predicted.x,y:predicted.y,dx:predicted.dx,dy:predicted.dy,moving:moving||predDash>0,dashTime:Math.max(me.dashTime||0,predDash)}};
}
function interpolated(now){
 let result=world;
 if(previousWorld&&world&&previousWorld.tick!==world.tick){
  const duration=Math.max(55,Math.min(250,networkInterval||((world.tick-previousWorld.tick)*1000/A.TICK_HZ)));
  const t=Math.max(0,Math.min(1,(now-receivedAt)/duration));
  const lead=Math.max(0,Math.min(.14,(now-receivedAt-duration)/1000)),stepSeconds=Math.max(.033,(world.tick-previousWorld.tick)/A.TICK_HZ);
  const lerp=(a,b)=>a+(b-a)*t,actor=(a,b,maxLead=22)=>{if(!a)return b;let lx=lerp(a.x,b.x),ly=lerp(a.y,b.y);if(t>=1&&lead>0){const vx=(b.x-a.x)/stepSeconds,vy=(b.y-a.y)/stepSeconds;const f=Math.min(1,maxLead/(Math.hypot(vx,vy)*lead||1));lx=b.x+vx*lead*f;ly=b.y+vy*lead*f;}return {...b,x:lx,y:ly};};
  const list=(a,b,maxLead)=>{const index=new Map(a.map(v=>[v.id,v]));return b.map(v=>actor(index.get(v.id),v,maxLead));};
  result={...world,host:actor(previousWorld.host,world.host),guest:actor(previousWorld.guest,world.guest),enemies:list(previousWorld.enemies,world.enemies,12),shots:list(previousWorld.shots,world.shots,28)};
 }
 // Smooth animation clock, bounded headroom so animations never run minutes ahead.
 if(!visualAt)visualAt=now;const elapsed=Math.min(0.10,Math.max(0,(now-visualAt)/1000));visualAt=now;
 visualTick=Math.max(world.tick-3,Math.min(world.tick+8,visualTick+elapsed*A.TICK_HZ));
 // Render clock advances on the phone itself, independent of snapshots.
 if(!renderAt)renderAt=now;
 renderTime+=Math.min(.10,Math.max(0,(now-renderAt)/1000));renderAt=now;
 result={...result,tick:visualTick,renderFrame:++renderFrame,renderTime};
 return predictedLocal(result,now);
}
function paint(now){
 if(world&&!$("battle").hidden&&V?.draw){
  drawAt=now;try{V.draw($("field"),interpolated(now),role,{tether:A.TETHER,graphics:$("graphics").value||"medium",mobile:true});}catch(e){if(!paint.error){paint.error=true;console.error("coop draw",e);}}
  if(!frameStart){frameStart=now;frameBase=V.stats?.($("field"))?.frames||0;}frameCount++;if(now-frameStart>=1000){const count=V.stats?.($("field"))?.frames;shownFPS=Math.round((Number.isFinite(count)?count-frameBase:frameCount)*1000/(now-frameStart));frameBase=count||0;frameCount=0;frameStart=now;const mode=transportMode==="direct"?"Прямая связь":transportMode==="negotiating"?"Подключение":"Сервер";
   setting($("netInfo"),mode+" · "+shownFPS+" FPS"+(networkInterval>0?" · "+Math.round(1000/networkInterval)+" обн/с":"")+(transportMode==="relay"&&lastRtt?" · "+lastRtt+" мс":""));$("netInfo").classList.toggle("bad",shownFPS<18||transportMode==="relay"&&lastRtt>250);}
 }
 requestAnimationFrame(paint);
}
$("create").addEventListener("click",()=>start("host"));$("joinForm").addEventListener("submit",e=>{e.preventDefault();const code=$("code").value.trim().toUpperCase();if(!CODE.test(code)){status("Введите все 6 символов кода.");return;}start("guest",code);});
$("leave").addEventListener("click",()=>exit());$("cancel").addEventListener("click",()=>exit());$("returnLobby").addEventListener("click",()=>exit());
$("dash").addEventListener("pointerdown",e=>{if(canMove()){e.preventDefault();dashRequested=true;localDashLatch=true;}});
window.addEventListener("keydown",e=>{if(!canMove())return;if(keyMap[e.code]){e.preventDefault();keys.add(e.code);}if(e.code==="Space"){e.preventDefault();dashRequested=true;localDashLatch=true;}});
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
