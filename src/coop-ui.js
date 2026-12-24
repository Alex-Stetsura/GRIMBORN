(function(){
 "use strict";
 const $=id=>document.getElementById(id);
 const controls=Array.from(document.querySelectorAll(".dpad button")),keys=new Set(),pointers=new Map();
 const A=GrimbornCoopArena;
 let world=A.makeWorld(),busy=false,activeRole=null,uiEpoch=0,practiceTimer=null,practiceInput={x:0,y:0};
 const host=$("host"),join=$("join"),practice=$("practice"),accept=$("accept"),incoming=$("incoming"),outgoing=$("outgoing");
 const canvas=$("field"),g=canvas.getContext("2d");
 const terminal=()=>world.phase==="won"||world.phase==="lost";
 const localHero=()=>activeRole==="guest"?world.guest:world.host;
 const liveRound=()=>!!activeRole&&(activeRole==="practice"||client.ready)&&!terminal();
 const canControl=()=>liveRound()&&localHero().hp>0;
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
   const local=activeRole==="practice"?index===0:activeRole===(index===0?"host":"guest");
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
  hero(world.host,"#e8bd70","СТРАЖ",0);hero(world.guest,"#bca2ff",activeRole==="practice"?"ИИ":"МАГ",1);
  $("hostBar").value=world.host.hp;$("guestBar").value=world.guest.hp;setText($("hostHP"),world.host.hp+"/100");setText($("guestHP"),world.guest.hp+"/100");
  setText($("waveState"),"Волна "+world.wave+"/3");setText($("goal"),"Убито "+world.killed+"/"+A.TOTAL);
  setText($("tick"),activeRole?"Кадр "+world.tick:"Ожидание");
  let notice="Уничтожьте три волны и держитесь вместе.",klass="";
  if(world.phase==="won"){notice="ПОБЕДА · все 48 врагов уничтожены. Сбросьте комнату для новой игры.";klass="win";}
  else if(world.phase==="lost"){notice="ПОРАЖЕНИЕ · раунд завершён. Сбросьте комнату для новой попытки.";klass="fail";}
  else if(world.host.hp===0||world.guest.hp===0){const fallen=world.host.hp===0?world.host:world.guest;notice="Напарник пал! Стойте рядом для возрождения · "+Math.floor(fallen.revive/A.REVIVE_TICKS*100)+"%";klass="revive";}
  else if(world.phase==="rest")notice="Волна отбита. Перед следующей волной живым восстановится 15 здоровья.";
  const n=$("combatNotice");setText(n,notice);n.className="combat-notice"+(klass?" "+klass:"");
  const disabled=!canControl();controls.forEach(b=>b.disabled=disabled);if(disabled&&(keys.size||pointers.size))resetInput();
 }
 const client=new GrimbornCoop.Lobby({
  onStatus:message=>{$("status").textContent=message;if(!client.role){$("leave").disabled=true;host.disabled=false;join.disabled=false;practice.disabled=false;$("step").hidden=true;$("output").hidden=true;activeRole=null;busy=false;render();}},
  onReady:ready=>{
   controls.forEach(b=>b.disabled=!ready);
   if(!ready){keys.clear();pointers.clear();world=A.makeWorld();}
   else{$("step").hidden=true;$("output").hidden=true;$("arenaInfo").textContent="Сеть подключена. Вы управляете "+(activeRole==="host"?"Стражем (ближний бой).":"Заклинателем (дальний бой).");}
   if(!ready)$("arenaInfo").textContent="Соединитесь с напарником или начните локальную тренировку.";
   render();
  },
  onSnapshot:snapshot=>{world=snapshot;render();}
 });
 function setBusy(v){busy=v;$("paste").disabled=v;host.disabled=v||!!activeRole;join.disabled=v||!!activeRole;practice.disabled=v||!!activeRole;accept.disabled=v||!incoming.value.trim();}
 function resetForm(){
  uiEpoch++;activeRole=null;busy=false;clearInterval(practiceTimer);practiceTimer=null;practiceInput={x:0,y:0};client.close();incoming.value=outgoing.value="";$("copyInfo").textContent="";
  $("step").hidden=$("output").hidden=true;$("leave").disabled=true;setBusy(false);render();
 }
 function inviteLink(code){
  const u=new URL(window.location.href);u.hash="join="+encodeURIComponent(code);return u.href;
 }
 function showOutput(code,label){
  $("outgoingLabel").textContent=label;outgoing.value=code;$("output").hidden=false;
  $("copy").textContent=activeRole==="host"?"Скопировать ссылку":"Скопировать ответ";
  $("share").textContent=activeRole==="host"?"Отправить приглашение":"Отправить ответ";
  $("copyInfo").textContent=activeRole==="host"?"Отправьте ссылку другу. Он сможет открыть комнату без ручного ввода приглашения.":"Скопируйте или отправьте ответ хосту. У вас 15 минут; не закрывайте страницу.";
 }
 function codeFromInput(value){
  const raw=value.trim();
  if(raw.startsWith("GV1."))return raw;
  try{
   const u=new URL(raw);
   const v=new URLSearchParams(u.hash.slice(1)).get("join");
   if(v&&v.startsWith("GV1.")&&v.length<=GrimbornCoop.MAX_CODE)return v;
  }catch{}
  return raw;
 }
 function importInvite(){
  const raw=new URLSearchParams(window.location.hash.slice(1)).get("join");
  if(!raw||!raw.startsWith("GV1.")||raw.length>GrimbornCoop.MAX_CODE)return;
  // Do not store or navigate with the code: strip the local fragment after reading it.
  try{window.history.replaceState(null,"",window.location.pathname+window.location.search);}catch{}
  startJoin();incoming.value=raw;setBusy(false);
  $("status").textContent="Приглашение получено. Нажмите «Создать ответ» и отправьте его хосту.";
  $("step")?.scrollIntoView?.({behavior:"auto",block:"center"});
 }
 async function startHost(){
  if(busy||activeRole)return;
  const epoch=++uiEpoch;activeRole="host";
  setBusy(true);$("leave").disabled=false;
  try{
   const code=await client.host();
   if(epoch!==uiEpoch)return;
   activeRole="host";$("leave").disabled=false;
   showOutput(code,"1. Отправьте приглашение гостю");
   $("step").hidden=false;$("incomingLabel").textContent="2. Вставьте ответ гостя";accept.textContent="Подключить гостя";
   $("output")?.scrollIntoView?.({behavior:"auto",block:"nearest"});
  }catch(error){if(epoch===uiEpoch){activeRole=null;$("status").textContent=error.message||"Не удалось создать комнату.";}}
  finally{if(epoch===uiEpoch)setBusy(false);}
 }
 function startJoin(){
  if(busy||activeRole)return;
  activeRole="guest";uiEpoch++;$("step").hidden=false;$("leave").disabled=false;
  $("incomingLabel").textContent="1. Вставьте приглашение хоста";accept.textContent="Создать ответ";
  $("status").textContent="Вставьте код или ссылку-приглашение от хоста.";setBusy(false);
 }
 async function submit(){
  if(busy||!incoming.value.trim()||!activeRole)return;
  const epoch=uiEpoch,role=activeRole,value=codeFromInput(incoming.value);
  setBusy(true);
  try{
   if(role==="host"){await client.accept(value);if(epoch===uiEpoch)$("step").hidden=true;}
   else{
    const code=await client.join(value);if(epoch===uiEpoch){activeRole="guest";$("leave").disabled=false;showOutput(code,"2. Отправьте ответ хосту");$("step").hidden=true;}
   }
  }catch(error){if(epoch===uiEpoch){$("status").textContent=error.message||"Ошибка подключения.";}}
  finally{if(epoch===uiEpoch)setBusy(false);}
 }
 function startPractice(){
  if(busy||activeRole)return;
  uiEpoch++;client.close();activeRole="practice";world=A.makeWorld();practiceInput={x:0,y:0};$("leave").disabled=false;
  $("status").textContent="Локальная тренировка · сети нет";$("arenaInfo").textContent="Вы управляете Стражем. Заклинатель управляется ИИ. Сеть не используется.";
  setBusy(false);render();
  practiceTimer=setInterval(()=>{
   if(activeRole!=="practice")return;
   world=A.stepWorld(world,practiceInput,A.practiceIntent(world));render();
   if(terminal()){clearInterval(practiceTimer);practiceTimer=null;}
  },1000/A.TICK_HZ);
 }
 host.addEventListener("click",startHost);join.addEventListener("click",startJoin);practice.addEventListener("click",startPractice);accept.addEventListener("click",submit);incoming.addEventListener("input",()=>setBusy(busy));$("leave").addEventListener("click",resetForm);
 function outgoingText(){return activeRole==="host"?inviteLink(codeFromInput(outgoing.value)):outgoing.value;}
 async function copyOutgoing(){
  if(!outgoing.value)return false;
  const value=outgoingText();let copied=false;
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);copied=true;}}catch{}
  if(!copied){
   // Keep the text visible for long-press copy even if the browser blocks clipboard access.
   outgoing.value=value;outgoing.focus();outgoing.select();outgoing.setSelectionRange(0,outgoing.value.length);
   try{copied=document.execCommand("copy");}catch{}
  }
  $("copyInfo").textContent=copied?(activeRole==="host"?"Ссылка скопирована. Отправьте её другу.":"Ответ скопирован. Передайте его хосту."):"Текст выделен. Скопируйте его вручную.";
  return copied;
 }
 $("copy").addEventListener("click",copyOutgoing);
 $("share").addEventListener("click",async()=>{
  if(!outgoing.value)return;
  try{
   if(navigator.share){
    const value=outgoingText();
    await navigator.share(activeRole==="host"?{title:"GRIMVEIL · Приглашение",url:value}:{title:"GRIMVEIL · Ответ",text:value});
    $("copyInfo").textContent="Передайте код только своему напарнику.";return;
   }
  }catch(e){if(e?.name==="AbortError")return;}
  await copyOutgoing();
 });
 $("paste").addEventListener("click",async()=>{
  if(busy)return;
  try{
   if(!navigator.clipboard?.readText)throw Error();
   const value=await navigator.clipboard.readText();if(!value.trim())throw Error();
   incoming.value=codeFromInput(value).slice(0,GrimbornCoop.MAX_CODE+100);setBusy(false);
  }catch{
   incoming.focus();$("status").textContent="Нажмите и удерживайте поле, затем выберите «Вставить».";
  }
 });
 const mapping={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
 function updateInput(){
  let x=0,y=0;
  for(const key of keys){const a=mapping[key];if(a){x+=a[0];y+=a[1];}}
  for(const v of pointers.values()){x+=v.x;y+=v.y;}
  if(activeRole==="practice")practiceInput={x:Math.sign(x),y:Math.sign(y)};else client.setInput(Math.sign(x),Math.sign(y));
  controls.forEach(b=>b.classList.toggle("hold",Array.from(pointers.values()).some(v=>v.button===b)));
 }
 window.addEventListener("keydown",event=>{
  if(!canControl()||!mapping[event.code]||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||""))return;
  event.preventDefault();keys.add(event.code);updateInput();
 });
 window.addEventListener("keyup",event=>{keys.delete(event.code);updateInput();});
 for(const b of controls){
  b.addEventListener("pointerdown",event=>{
   if(!canControl()||event.button!==0)return;event.preventDefault();b.setPointerCapture(event.pointerId);
   pointers.set(event.pointerId,{x:Number(b.dataset.x),y:Number(b.dataset.y),button:b});updateInput();
  });
  const end=event=>{pointers.delete(event.pointerId);updateInput();};
  b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);b.addEventListener("lostpointercapture",end);
 }
 function resetInput(){keys.clear();pointers.clear();updateInput();}
 window.addEventListener("blur",resetInput);document.addEventListener("visibilitychange",()=>{if(document.hidden)resetInput();});
 window.addEventListener("pagehide",()=>{clearInterval(practiceTimer);practiceTimer=null;client.close();});
 render();
 importInvite();
})();
