(function(){
 "use strict";
 const $=id=>document.getElementById(id),A=GrimbornCoopArena;
 const controls=Array.from(document.querySelectorAll(".dpad button")),keys=new Set(),pointers=new Map();
 let world=A.makeWorld(),activeRole=null,token=null,seq=0,phase="waiting",serverReady=false,countdown=0,busy=false,epoch=0,timer=null,failures=0;
 const canvas=$("field"),g=canvas.getContext("2d");
 const terminal=()=>world.phase==="won"||world.phase==="lost";
 const localHero=()=>activeRole==="guest"?world.guest:world.host;
 const canControl=()=>!!activeRole&&phase==="active"&&!terminal()&&localHero().hp>0;
 const VERSION="room-1",CODE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;
 function showStatus(s){setText($("status"),s);}
 function currentInput(){let x=0,y=0;for(const m of [...keys,...pointers.values()]){x+=m.x;y+=m.y;}return canControl()?{x:Math.sign(x),y:Math.sign(y)}:{x:0,y:0};}
 function resetInput(){keys.clear();pointers.clear();}
 async function api(route,body,auth=null){
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),5000);
  try{
   const headers={"Content-Type":"application/json"};if(auth)headers.Authorization="Bearer "+auth;
   const res=await fetch("/api/room/"+route,{method:"POST",headers,body:JSON.stringify({version:VERSION,...body}),cache:"no-store",signal:ctrl.signal});
   const content=res.headers.get("content-type")||"";
   if(!content.includes("application/json"))throw Object.assign(Error("На этом адресе нет сервера комнат. Запустите игровой сервер и откройте его страницу."),{fatal:true});
   const data=await res.json();if(!res.ok)throw Object.assign(Error(data.error||"Ошибка сервера."),{fatal:res.status===401});return data;
  }finally{clearTimeout(timeout);}
 }
 function statusFor(data){
  if(data.status==="waiting")showStatus("Ожидаем второго игрока…");
  else if(data.status==="ready")showStatus("Напарник подключился! Начало через "+Math.max(1,Math.ceil(data.startsInMs/1000))+" с");
  else showStatus(terminal()?"Бой окончен.":"Вместе в бою · 2/2");
 }
 function accept(data){if(!A.worldOk(data.world)||!["waiting","ready","active"].includes(data.status))throw Error("Несовместимый ответ сервера.");
  const previous=phase;world=data.world;phase=data.status;countdown=Math.max(0,Math.ceil((data.startsInMs||0)/1000));statusFor(data);render();
  if(phase==="ready"&&previous!=="ready")$("arena").scrollIntoView?.({behavior:"auto",block:"start"});
 }
 async function sync(e){
  if(e!==epoch||!token)return;
  try{const data=await api("sync",{seq:seq++,input:currentInput()},token);if(e!==epoch)return;failures=0;accept(data);}
  catch(err){if(e!==epoch)return;resetInput();if(err.fatal||++failures>=5){exit(err.message,false);return;}showStatus("Восстановление связи…");}
  if(e===epoch&&token)timer=setTimeout(()=>sync(e),phase==="waiting"?650:100);
 }
 function lock(v){busy=v;$("host").disabled=v||!serverReady;$("join").disabled=v||!serverReady;}
 async function start(role,code){
  if(busy||token||!serverReady)return;lock(true);const e=++epoch;
  showStatus(role==="host"?"Создаём комнату…":"Ищем комнату…");
  try{
   const data=await api(role==="host"?"create":"join",role==="host"?{}:{code});if(e!==epoch)return;
   if(!CODE.test(data.code)||data.role!==role||!(/^[A-Za-z0-9_-]{32}$/).test(data.token))throw Error("Некорректная комната сервера.");
   accept(data);token=data.token;activeRole=role;seq=0;failures=0;
   $("options").hidden=true;$("roster").hidden=false;$("leave").hidden=false;$("roomCode").textContent=data.code;
   $("roomRole").textContent=role==="host"?"Вы — Страж (ближний бой)":"Вы — Заклинатель (дальний бой)";
   $("arenaInfo").textContent="Атаки автоматические. Двигайтесь и выживайте вместе.";
   render();sync(e);
  }catch(err){if(e===epoch)showStatus(err.name==="AbortError"?"Сервер не ответил. Проверьте адрес и сеть.":err.message);}
  finally{if(e===epoch)lock(false);}
 }
 function exit(message="Вы вышли из комнаты.",notify=true){
  const old=token;++epoch;clearTimeout(timer);token=null;activeRole=null;phase="waiting";world=A.makeWorld();resetInput();
  $("options").hidden=false;$("roster").hidden=true;$("leave").hidden=true;$("arenaInfo").textContent="Ожидание напарника.";showStatus(message);lock(false);render();
  if(old&&notify)api("leave",{},old).catch(()=>{});
 }
 $("host").addEventListener("click",()=>start("host"));
 $("joinForm").addEventListener("submit",e=>{e.preventDefault();const code=$("code").value.trim().toUpperCase();if(!CODE.test(code)){showStatus("Введите все 6 символов кода.");return;}return start("guest",code);});
 $("leave").addEventListener("click",()=>exit());
 async function checkServer(){
  serverReady=false;lock(true);$("retry").hidden=true;showStatus("Проверяем сервер комнат…");
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),5000);
  try{
   const res=await fetch("/api/room/health",{cache:"no-store",signal:ctrl.signal});
   if(!res.ok||!(res.headers.get("content-type")||"").includes("application/json"))throw Error();
   const h=await res.json();if(h.ok!==true||h.version!==VERSION)throw Error();
   serverReady=true;showStatus("Сервер готов. Создайте комнату или введите код.");
  }catch{showStatus("На этом адресе не запущен сервер комнат. Для игры по коду откройте страницу запущенного сервера GRIMBORN; инструкция ниже.");$("retry").hidden=false;}
  finally{clearTimeout(timeout);lock(false);}
 }
 $("retry").addEventListener("click",checkServer);
 const mapping={ArrowUp:{x:0,y:-1},KeyW:{x:0,y:-1},ArrowDown:{x:0,y:1},KeyS:{x:0,y:1},ArrowLeft:{x:-1,y:0},KeyA:{x:-1,y:0},ArrowRight:{x:1,y:0},KeyD:{x:1,y:0}};
 window.addEventListener("keydown",e=>{if(!canControl()||!mapping[e.code])return;e.preventDefault();keys.add(mapping[e.code]);});
 window.addEventListener("keyup",e=>keys.delete(mapping[e.code]));
 window.addEventListener("blur",resetInput);document.addEventListener("visibilitychange",()=>{if(document.hidden)resetInput();});
 controls.forEach(b=>{b.addEventListener("pointerdown",e=>{if(!canControl())return;e.preventDefault();b.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,{x:Number(b.dataset.x),y:Number(b.dataset.y)});});
  for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,e=>pointers.delete(e.pointerId));});
 function setText(el,text){if(el.textContent!==text)el.textContent=text;}
 function render(){
  const {width:w,height:h}=A.SIZE;
  // Floor tiles, cracked stones, tomb columns and cold light: a distinct shared test arena.
  g.fillStyle="#101017";g.fillRect(0,0,w,h);
  const bg=g.createRadialGradient(w/2,h/2,20,w/2,h/2,w/2);bg.addColorStop(0,"#343039");bg.addColorStop(1,"#111018");g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.strokeStyle="#63584430";g.lineWidth=1;
  for(let y=16;y<h;y+=32){g.beginPath();g.moveTo(12,y);g.lineTo(w-12,y);g.stroke();for(let x=16+(y%64?0:16);x<w;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,Math.min(h-12,y+32));g.stroke();}}
  g.strokeStyle="#917344";g.strokeRect(12,12,w-24,h-24);g.strokeStyle="#756049";g.strokeRect(16,16,w-32,h-32);
  g.strokeStyle="#5c4f40";g.beginPath();g.arc(w/2,h/2,56,0,Math.PI*2);g.stroke();g.beginPath();g.arc(w/2,h/2,48,0,Math.PI*2);g.stroke();
  g.strokeStyle="#635846";g.beginPath();g.moveTo(w/2-24,h/2);g.lineTo(w/2,h/2-24);g.lineTo(w/2+24,h/2);g.lineTo(w/2,h/2+24);g.closePath();g.stroke();
  for(const o of A.OBSTACLES){
   g.save();g.translate(o.x,o.y);g.fillStyle="#05050a99";g.beginPath();g.ellipse(4,8,o.r+4,o.r-2,0,0,Math.PI*2);g.fill();
   g.fillStyle="#413d45";g.beginPath();g.arc(0,0,o.r,0,Math.PI*2);g.fill();g.strokeStyle="#81726b";g.stroke();
   g.fillStyle="#262733";g.beginPath();g.arc(0,-2,o.r-5,0,Math.PI*2);g.fill();g.strokeStyle="#a58d67";g.lineWidth=2;g.beginPath();g.moveTo(-10,-6);g.lineTo(0,-14);g.lineTo(10,-6);g.lineTo(0,4);g.closePath();g.stroke();g.restore();
  }
  for(const s of A.SPAWNS){g.fillStyle="#772f3044";g.beginPath();g.arc(s.x,s.y,13,0,Math.PI*2);g.fill();g.strokeStyle="#8e4a4b70";g.stroke();}
  for(const e of world.enemies){
   const spec=A.KINDS[e.kind],r=spec.r,flash=e.hit>0;
   g.save();g.translate(e.x,e.y);g.fillStyle="#08070aaa";g.beginPath();g.ellipse(1,r*.6,r*1.04,r*.54,0,0,Math.PI*2);g.fill();
   if(e.kind===0){
    g.fillStyle=flash?"#f5c2a8":"#8f5e56";g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.strokeStyle="#39252a";g.lineWidth=3;g.beginPath();g.moveTo(-6,4);g.lineTo(-2,8);g.lineTo(5,2);g.stroke();
    g.fillStyle="#e1ae64";g.fillRect(-6,-4,4,3);g.fillRect(2,-4,4,3);
   }else if(e.kind===1){
    g.fillStyle=flash?"#fff1c9":"#64528c";g.beginPath();g.moveTo(0,-r-4);g.lineTo(r,5);g.lineTo(2,r+4);g.lineTo(-2,5);g.lineTo(-r,8);g.closePath();g.fill();g.fillStyle="#d8b8ff";g.fillRect(-4,-2,2,2);g.fillRect(2,-2,2,2);
   }else{
    g.fillStyle=flash?"#e8c1a8":"#665f58";g.fillRect(-r,-r,r*2,r*2);g.strokeStyle="#ada08d";g.lineWidth=2;g.strokeRect(-r+3,-r+3,r*2-6,r*2-6);g.fillStyle="#b95545";g.fillRect(-7,-3,14,4);
   }
   g.fillStyle="#251a20";g.fillRect(-r,-r-6,r*2,3);g.fillStyle="#b7544d";g.fillRect(-r,-r-6,r*2*e.hp/spec.hp,3);g.restore();
  }
  function hero(p,color,name,index){
   const local=activeRole===(index===0?"host":"guest");
   g.save();g.translate(p.x,p.y);
   if(p.hp===0){
    g.fillStyle="#382c37";g.beginPath();g.ellipse(0,0,16,8,0,0,Math.PI*2);g.fill();g.strokeStyle=color;g.beginPath();g.moveTo(-7,-7);g.lineTo(7,7);g.moveTo(7,-7);g.lineTo(-7,7);g.stroke();
    g.strokeStyle="#c9afe0";g.lineWidth=2;g.beginPath();g.arc(0,0,19,-Math.PI/2,-Math.PI/2+Math.PI*2*p.revive/A.REVIVE_TICKS);g.stroke();
   }else{
    g.fillStyle="#05050aaa";g.beginPath();g.ellipse(0,9,16,7,0,0,Math.PI*2);g.fill();
    g.fillStyle=color;g.beginPath();g.moveTo(0,-14);g.lineTo(11,7);g.lineTo(7,12);g.lineTo(-7,12);g.lineTo(-11,7);g.closePath();g.fill();
    g.fillStyle=index===0?"#472e2c":"#2e2345";g.fillRect(-4,-8,8,6);
    if(p.inv>0){g.strokeStyle="#f1dfae99";g.beginPath();g.arc(0,0,19,0,Math.PI*2);g.stroke();}
    if(local){g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.stroke();}
    if(p.attack>0){
     g.strokeStyle=color;g.lineWidth=index===0?4:3;g.globalAlpha=p.attack/7;
     const a=Math.atan2(p.aimY-p.y,p.aimX-p.x);
     if(index===0){g.beginPath();g.arc(0,0,36,a-.65,a+.65);g.stroke();}else{g.beginPath();g.moveTo(0,0);g.lineTo(p.aimX-p.x,p.aimY-p.y);g.stroke();}g.globalAlpha=1;
    }
   }
   g.font="bold 11px system-ui";g.textAlign="center";g.fillStyle="#efe1c9";g.fillText(p.hp?name+(local?" · ВЫ":""):"ПАЛ",0,28);g.restore();
  }
  hero(world.host,"#e8bd70","СТРАЖ",0);hero(world.guest,"#bca2ff","МАГ",1);
  $("hostBar").value=world.host.hp;$("guestBar").value=world.guest.hp;setText($("hostHP"),world.host.hp+"/100");setText($("guestHP"),world.guest.hp+"/100");
  setText($("waveState"),"Волна "+world.wave+"/3");setText($("goal"),"Убито "+world.killed+"/"+A.TOTAL);
  setText($("tick"),activeRole?"Кадр "+world.tick:"Ожидание");
  let notice="Уничтожьте три волны и держитесь вместе.",klass="";
  if(phase==="ready"){notice="Готовьтесь! Начало через "+Math.max(1,countdown)+" с";klass="win";}
  else if(activeRole&&phase==="waiting")notice="Бой начнётся после подключения напарника.";
  else if(world.phase==="won"){notice="ПОБЕДА · все 48 врагов уничтожены. Выйдите из комнаты для новой игры.";klass="win";}
  else if(world.phase==="lost"){notice="ПОРАЖЕНИЕ · раунд завершён. Выйдите из комнаты для новой попытки.";klass="fail";}
  else if(world.host.hp===0||world.guest.hp===0){const fallen=world.host.hp===0?world.host:world.guest;notice="Напарник пал! Стойте рядом для возрождения · "+Math.floor(fallen.revive/A.REVIVE_TICKS*100)+"%";klass="revive";}
  else if(world.phase==="rest")notice="Волна отбита. Перед следующей волной живым восстановится 15 здоровья.";
  const n=$("combatNotice");setText(n,notice);n.className="combat-notice"+(klass?" "+klass:"");
  const disabled=!canControl();controls.forEach(b=>b.disabled=disabled);if(disabled&&(keys.size||pointers.size))resetInput();
 }

 render();checkServer();
})();
