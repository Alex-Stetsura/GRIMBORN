(function(){
 "use strict";
 const $=id=>document.getElementById(id);
 const controls=Array.from(document.querySelectorAll(".dpad button")),keys=new Set(),pointers=new Map();
 let world=GrimbornCoop.makeWorld(),busy=false,activeRole=null,uiEpoch=0;
 const host=$("host"),join=$("join"),accept=$("accept"),incoming=$("incoming"),outgoing=$("outgoing");
 const canvas=$("field"),g=canvas.getContext("2d");
 function render(){
  const {width:w,height:h}=GrimbornCoop.SIZE;
  g.fillStyle="#101017";g.fillRect(0,0,w,h);
  const bg=g.createRadialGradient(w/2,h/2,25,w/2,h/2,w/2);bg.addColorStop(0,"#2c2931");bg.addColorStop(1,"#111018");g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.strokeStyle="#63584438";g.lineWidth=1;
  for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
  for(let y=0;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  g.strokeStyle="#917344";g.strokeRect(12,12,w-24,h-24);g.strokeStyle="#5c4f40";g.beginPath();g.arc(w/2,h/2,75,0,Math.PI*2);g.stroke();
  function marker(p,color,name,isLocal){
   g.save();g.translate(p.x,p.y);g.shadowColor=color;g.shadowBlur=18;g.fillStyle=color;g.beginPath();g.moveTo(0,-12);g.lineTo(9,0);g.lineTo(0,12);g.lineTo(-9,0);g.closePath();g.fill();g.shadowBlur=0;g.strokeStyle=color;g.beginPath();g.arc(0,0,15,0,Math.PI*2);g.stroke();g.font="bold 12px system-ui";g.textAlign="center";g.fillStyle="#efe1c9";g.fillText(name+(isLocal?" · ВЫ":""),0,29);g.restore();
  }
  marker(world.host,"#ffcb6e","ХОСТ",activeRole==="host");
  marker(world.guest,"#bca2ff","ГОСТЬ",activeRole==="guest");
  $("tick").textContent=client.ready?"Кадр "+world.tick:"Ожидание";
 }
 const client=new GrimbornCoop.Lobby({
  onStatus:message=>{$("status").textContent=message;if(!client.role){$("leave").disabled=true;host.disabled=false;join.disabled=false;$("step").hidden=true;$("output").hidden=true;activeRole=null;busy=false;render();}},
  onReady:ready=>{
   controls.forEach(b=>b.disabled=!ready);
   if(!ready){keys.clear();pointers.clear();world=GrimbornCoop.makeWorld();}
   else{$("step").hidden=true;$("arenaInfo").textContent="Связь установлена. Вы управляете "+(activeRole==="host"?"золотым":"фиолетовым")+" маяком.";}
   if(!ready)$("arenaInfo").textContent="Соединитесь, чтобы управлять маяком в общей комнате.";
   render();
  },
  onSnapshot:snapshot=>{world=snapshot;render();}
 });
 function setBusy(v){busy=v;host.disabled=v||!!activeRole;join.disabled=v||!!activeRole;accept.disabled=v||!incoming.value.trim();}
 function resetForm(){
  uiEpoch++;activeRole=null;busy=false;client.close();incoming.value=outgoing.value="";$("copyInfo").textContent="";
  $("step").hidden=$("output").hidden=true;$("leave").disabled=true;setBusy(false);render();
 }
 function showOutput(code,label){$("outgoingLabel").textContent=label;outgoing.value=code;$("output").hidden=false;}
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
  }catch(error){if(epoch===uiEpoch){activeRole=null;$("status").textContent=error.message||"Не удалось создать комнату.";}}
  finally{if(epoch===uiEpoch)setBusy(false);}
 }
 function startJoin(){
  if(busy||activeRole)return;
  activeRole="guest";uiEpoch++;$("step").hidden=false;$("leave").disabled=false;
  $("incomingLabel").textContent="1. Вставьте приглашение хоста";accept.textContent="Создать ответ";
  $("status").textContent="Вставьте приглашение от хоста.";setBusy(false);
 }
 async function submit(){
  if(busy||!incoming.value.trim()||!activeRole)return;
  const epoch=uiEpoch,role=activeRole,value=incoming.value;
  setBusy(true);
  try{
   if(role==="host"){await client.accept(value);if(epoch===uiEpoch)$("step").hidden=true;}
   else{
    const code=await client.join(value);if(epoch===uiEpoch){activeRole="guest";$("leave").disabled=false;showOutput(code,"2. Отправьте ответ хосту");$("step").hidden=true;}
   }
  }catch(error){if(epoch===uiEpoch){$("status").textContent=error.message||"Ошибка подключения.";}}
  finally{if(epoch===uiEpoch)setBusy(false);}
 }
 host.addEventListener("click",startHost);join.addEventListener("click",startJoin);accept.addEventListener("click",submit);incoming.addEventListener("input",()=>setBusy(busy));$("leave").addEventListener("click",resetForm);
 $("copy").addEventListener("click",async()=>{
  let copied=false;
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(outgoing.value);copied=true;}}catch{}
  if(!copied){outgoing.focus();outgoing.select();outgoing.setSelectionRange(0,outgoing.value.length);try{copied=document.execCommand("copy");}catch{}}
  $("copyInfo").textContent=copied?"Код скопирован.":"Код выделен. Скопируйте его вручную.";
 });
 const mapping={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
 function updateInput(){
  let x=0,y=0;
  for(const key of keys){const a=mapping[key];if(a){x+=a[0];y+=a[1];}}
  for(const v of pointers.values()){x+=v.x;y+=v.y;}
  client.setInput(Math.sign(x),Math.sign(y));
  controls.forEach(b=>b.classList.toggle("hold",Array.from(pointers.values()).some(v=>v.button===b)));
 }
 window.addEventListener("keydown",event=>{
  if(!client.ready||!mapping[event.code]||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||""))return;
  event.preventDefault();keys.add(event.code);updateInput();
 });
 window.addEventListener("keyup",event=>{keys.delete(event.code);updateInput();});
 for(const b of controls){
  b.addEventListener("pointerdown",event=>{
   if(!client.ready||event.button!==0)return;event.preventDefault();b.setPointerCapture(event.pointerId);
   pointers.set(event.pointerId,{x:Number(b.dataset.x),y:Number(b.dataset.y),button:b});updateInput();
  });
  const end=event=>{pointers.delete(event.pointerId);updateInput();};
  b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);b.addEventListener("lostpointercapture",end);
 }
 function resetInput(){keys.clear();pointers.clear();updateInput();}
 window.addEventListener("blur",resetInput);document.addEventListener("visibilitychange",()=>{if(document.hidden)resetInput();});
 window.addEventListener("pagehide",()=>client.close());
 render();
})();
