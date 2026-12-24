/*
 * GRIMBORN experimental, serverless two-player transport.
 * Plain WebRTC data channel; no microphone, camera, tracking, cookies, or storage.
 * This module is deliberately decoupled from the campaign save and simulation.
 */
(function(root,factory){
 const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.GrimbornCoop=api;
})(typeof globalThis==="object"?globalThis:this,function(){
 "use strict";
 const VERSION=1, PREFIX="GB1.", MAX_CODE=24000, MAX_SDP=15000, MAX_PACKET=768;
 const SIZE=Object.freeze({width:640,height:400,radius:14});
 const TICK_HZ=30, INPUT_HZ=10, SNAP_HZ=10;
 const CONNECT_TIMEOUT_MS=25000, REPLY_TIMEOUT_MS=120000;
 const NO_LOCAL_CANDIDATE="Браузер не предоставил ни одного доступного локального сетевого кандидата ICE. Откройте игру в Safari или Chrome на двух устройствах в одной Wi-Fi сети, проверьте доступ к локальной сети и создайте новую комнату. Прямое соединение может быть недоступно.";
 const NO_REMOTE_CANDIDATE="В полученном коде нет ни одного доступного локального сетевого кандидата ICE. Попросите другого игрока обновить страницу и создать новый код в той же Wi-Fi сети.";
 const SESSION=/^[0-9a-f]{32}$/;
 const validSession=s=>typeof s==="string"&&SESSION.test(s);
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const exact=(value,keys)=>value!==null&&typeof value==="object"&&!Array.isArray(value)&&
  Object.keys(value).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(value,k));
 const read64=s=>atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"="));
 const write64=s=>btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
 function validSDP(s){
  if(typeof s!=="string"||s.length<20||s.length>MAX_SDP||!/^[\t\x20-\x7e\r\n]+$/.test(s)||!s.startsWith("v=0"))return false;
  const lines=s.split(/\r?\n/);const media=lines.filter(x=>x.startsWith("m="));
  // One application-only section; offers/answers cannot request video/audio.
  return media.length===1&&/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/.test(media[0])&&
   lines.some(x=>/^a=fingerprint:sha-256 ([0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}$/.test(x))&&
   lines.some(x=>/^a=ice-ufrag:[!-~]{4,256}$/.test(x))&&
   lines.some(x=>/^a=ice-pwd:[!-~]{22,256}$/.test(x));
 }
 // Host candidates are the only candidates expected in this serverless LAN-only prototype.
 // This detects their absence or obviously unusable address/port; actual reachability is left to ICE.
 function hasUsableCandidate(sdp){
  if(typeof sdp!=="string")return false;
  return sdp.split(/\r?\n/).some(line=>{
   const m=/^a=candidate:\S+\s+1\s+(udp|tcp)\s+(\d+)\s+(\S+)\s+(\d+)\s+typ\s+host(?:\s|$)/i.exec(line);
   if(!m||!int(Number(m[2]),1,0xffffffff)||!int(Number(m[4]),1,65535))return false;
   const addr=m[3].toLowerCase();
   // IPv4/IPv6 or mDNS host names are all valid ICE candidate addresses.
   if(addr==="0.0.0.0"||addr==="::"||addr==="0:0:0:0:0:0:0:0")return false;
   return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(addr)&&addr.split(".").every(n=>int(Number(n),0,255))||
     /^[0-9a-f:.]+$/.test(addr)&&addr.includes(":")||
     /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.local\.?$/.test(addr);
  });
 }
 function encodeCode(type,session,sdp){
  if(!["offer","answer"].includes(type)||!validSession(session)||!validSDP(sdp))throw Error("Некорректное приглашение.");
  if(!hasUsableCandidate(sdp))throw Error(NO_LOCAL_CANDIDATE);
  const code=PREFIX+write64(JSON.stringify({version:VERSION,type,session,sdp}));
  if(code.length>MAX_CODE)throw Error("Код слишком длинный.");
  return code;
 }
 function decodeCode(raw,expected,session){
  if(typeof raw!=="string"||raw.length>MAX_CODE+100)throw Error("Код слишком длинный.");
  const code=raw.trim();if(code.length>MAX_CODE||!code.startsWith(PREFIX)||!/^[A-Za-z0-9_-]+$/.test(code.slice(PREFIX.length)))throw Error("Это не код GRIMBORN.");
  let data;try{data=JSON.parse(read64(code.slice(PREFIX.length)));}catch(e){throw Error("Повреждён код приглашения.");}
  if(!exact(data,["version","type","session","sdp"])||data.version!==VERSION||data.type!==expected||!validSession(data.session)||!validSDP(data.sdp))throw Error("Код другого типа или версии игры.");
  if(session!==undefined&&data.session!==session)throw Error("Этот ответ относится к другой комнате.");
  if(!hasUsableCandidate(data.sdp))throw Error(NO_REMOTE_CANDIDATE);
  return {version:VERSION,type:data.type,session:data.session,sdp:data.sdp};
 }
 function newSession(){
  if(!globalThis.crypto?.getRandomValues)throw Error("Нужен современный браузер с безопасным подключением (HTTPS).");
  const bytes=new Uint8Array(16);globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
 }
 const seqOk=n=>int(n,1,0x7fffffff),tickOk=n=>int(n,0,0x7fffffff);
 const pointOk=p=>exact(p,["x","y"])&&int(p.x,SIZE.radius,SIZE.width-SIZE.radius)&&int(p.y,SIZE.radius,SIZE.height-SIZE.radius);
 const moveOk=v=>exact(v,["x","y"])&&int(v.x,-1,1)&&int(v.y,-1,1);
 function validPacket(p,role,session){
  // Local host only accepts guest intentions; local guest only accepts host snapshots.
  if(!p||typeof p!=="object"||p.version!==VERSION||p.session!==session||!validSession(session)||!seqOk(p.seq))return false;
  const common=["version","session","type","seq"];
  if(role==="host"){
   if(p.type==="hello")return exact(p,common);
   return p.type==="input"&&exact(p,[...common,"move"])&&moveOk(p.move);
  }
  if(role==="guest"){
   if(p.type==="welcome")return exact(p,common);
   return p.type==="snapshot"&&exact(p,[...common,"tick","host","guest"])&&tickOk(p.tick)&&pointOk(p.host)&&pointOk(p.guest);
  }
  return false;
 }
 function decodePacket(raw,role,session){
  if(typeof raw!=="string"||raw.length>MAX_PACKET||raw.length<10)return null;
  let p;try{p=JSON.parse(raw);}catch(e){return null;}
  return validPacket(p,role,session)?p:null;
 }
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function move(point,input){
  const step=input.x&&input.y?4:6;
  return {x:clamp(point.x+input.x*step,SIZE.radius,SIZE.width-SIZE.radius),
   y:clamp(point.y+input.y*step,SIZE.radius,SIZE.height-SIZE.radius)};
 }
 function makeWorld(){return {tick:0,host:{x:220,y:200},guest:{x:420,y:200}};}
 function stepWorld(world,host,guest){
  if(!moveOk(host)||!moveOk(guest))throw Error("Invalid input.");
  return {tick:world.tick+1,host:move(world.host,host),guest:move(world.guest,guest)};
 }
 const noInput=()=>({x:0,y:0});
 class Authority {
  constructor(){this.world=makeWorld();this.remote=noInput();this.lastRemote=-Infinity;}
  receive(input){if(!moveOk(input))return false;this.remote={x:input.x,y:input.y};this.lastRemote=this.world.tick;return true;}
  step(local){const remote=this.world.tick-this.lastRemote<18?this.remote:noInput();this.world=stepWorld(this.world,local,remote);return this.world;}
 }
 // Manual signaling: both candidates collected before sharing, no signaling service or STUN/TURN.
 function gather(pc,ms=12000){
  if(pc.iceGatheringState==="complete")return Promise.resolve(true);
  return new Promise(resolve=>{
   let done=false;
   const finish=ok=>{if(done)return;done=true;clearTimeout(timer);pc.removeEventListener("icegatheringstatechange",check);pc.removeEventListener("icecandidate",candidate);resolve(ok);};
   const check=()=>{if(pc.iceGatheringState==="complete")finish(true);};
   const candidate=e=>{if(!e.candidate)finish(true);};
   const timer=setTimeout(()=>finish(false),ms);
   pc.addEventListener("icegatheringstatechange",check);pc.addEventListener("icecandidate",candidate);check();
  });
 }
 class Lobby {
  constructor(options={}){
   this.RTC=options.RTC||globalThis.RTCPeerConnection;
   // Defaults are production bounds; injectable smaller limits permit fast deterministic unit tests.
   this.connectTimeoutMs=int(options.connectTimeoutMs,10,CONNECT_TIMEOUT_MS)?options.connectTimeoutMs:CONNECT_TIMEOUT_MS;
   this.replyTimeoutMs=int(options.replyTimeoutMs,10,REPLY_TIMEOUT_MS)?options.replyTimeoutMs:REPLY_TIMEOUT_MS;
   this.onStatus=options.onStatus||(()=>{});this.onReady=options.onReady||(()=>{});this.onSnapshot=options.onSnapshot||(()=>{});
   this.pc=null;this.channel=null;this.session=null;this.role=null;this.ready=false;
   this.sendSeq=0;this.recvSeq=0;this.lastSnapshot=-1;this.lastError=0;this.lastInputAt=0;this.lastInputSeq=0;
   this.authority=null;this.stopped=true;this.closeReason=null;this.helloSent=false;this.epoch=0;this.timeout=null;this.timeoutPhase=null;this.local=noInput();this.timer=null;
  }
  status(text){this.onStatus(text);}
  close(message="Разъединено."){
   this.epoch++;this.stopped=true;this.closeReason=message;this.ready=false;this.local=noInput();
   clearTimeout(this.timeout);clearInterval(this.timer);this.timer=this.timeout=null;this.timeoutPhase=null;
   const dc=this.channel,pc=this.pc;this.channel=this.pc=null;
   if(dc){dc.onopen=dc.onmessage=dc.onclose=dc.onerror=null;try{dc.close();}catch{}}
   if(pc){pc.onconnectionstatechange=pc.oniceconnectionstatechange=pc.ondatachannel=null;try{pc.close();}catch{}}
   this.role=this.session=null;this.authority=null;this.sendSeq=this.recvSeq=0;this.lastSnapshot=-1;
   this.onReady(false);if(message!==null)this.status(message);
  }
  create(role,session){
   this.close(null);
   if(typeof this.RTC!=="function")throw Error("WebRTC не поддерживается этим браузером.");
   this.role=role;this.session=session;this.helloSent=false;this.sendSeq=this.recvSeq=0;this.bad=0;this.lastInputAt=0;this.stopped=false;
   this.status("Подготовка комнаты…");
   const pc=this.pc=new this.RTC({iceServers:[],iceTransportPolicy:"all",bundlePolicy:"max-bundle"});
   const epoch=this.epoch;
   const watch=()=>{
    if(this.epoch!==epoch||this.stopped)return;
    const state=pc.connectionState,ice=pc.iceConnectionState;
    if(state==="failed"||ice==="failed"||state==="closed")this.close("Соединение не установлено. Проверьте Wi‑Fi и создайте новую комнату.");
    else if(state==="disconnected"||ice==="disconnected"){this.local=noInput();this.status("Связь прервана. Ожидание восстановления…");}
    else if(state==="connected"||ice==="connected"||ice==="completed"){
     if(this.ready)this.status("Связь установлена · "+(role==="host"?"Хост":"Гость"));
     else this.armTimeout(epoch,"connect");
    }
   };
   pc.onconnectionstatechange=watch;pc.oniceconnectionstatechange=watch;
   pc.ondatachannel=e=>{
    if(this.epoch!==epoch)return;
    if(role!=="guest"||this.channel||e.channel.label!=="grimborn-coop-v1"){e.channel.close();return;}
    this.bind(e.channel,epoch);
   };
   if(role==="host"){this.authority=new Authority();this.bind(pc.createDataChannel("grimborn-coop-v1",{ordered:true}),epoch);}
   return epoch;
  }
  async host(){
   const session=newSession(),epoch=this.create("host",session),pc=this.pc;
   try{
    await pc.setLocalDescription(await pc.createOffer());if(this.epoch!==epoch)throw Error(this.closeReason||"Комната закрыта.");
    await gather(pc);if(this.epoch!==epoch)throw Error(this.closeReason||"Комната закрыта.");
    const code=encodeCode("offer",session,pc.localDescription.sdp);
    this.status("Приглашение готово. Отправьте его гостю и вставьте полученный ответ.");return code;
   }catch(e){if(this.epoch===epoch)this.close(e.message||"Не удалось создать приглашение.");throw e;}
  }
  async join(raw){
   const code=decodeCode(raw,"offer"),epoch=this.create("guest",code.session),pc=this.pc;
   try{
    await pc.setRemoteDescription({type:"offer",sdp:code.sdp});await pc.setLocalDescription(await pc.createAnswer());
    if(this.epoch!==epoch)throw Error(this.closeReason||"Комната закрыта.");
    await gather(pc);if(this.epoch!==epoch)throw Error(this.closeReason||"Комната закрыта.");
    const answer=encodeCode("answer",code.session,pc.localDescription.sdp);
    if(!this.ready)this.status("Ответ готов. Передайте его хосту.");this.armTimeout(epoch,"reply");return answer;
   }catch(e){if(this.epoch===epoch)this.close(e.message||"Не удалось принять приглашение.");throw e;}
  }
  async accept(raw){
   if(this.role!=="host"||!this.pc||this.stopped||this.pc.signalingState!=="have-local-offer")throw Error("Сначала создайте новую комнату.");
   const code=decodeCode(raw,"answer",this.session),epoch=this.epoch;
   this.armTimeout(epoch,"connect");
   try{
    await this.pc.setRemoteDescription({type:"answer",sdp:code.sdp});
    if(this.epoch!==epoch)throw Error(this.closeReason||"Комната закрыта.");
    if(!this.ready)this.status("Ожидание подключения · до 25 секунд…");
   }catch(e){if(this.epoch===epoch)this.close(e.message||"Не удалось принять ответ.");throw e;}
  }
  armTimeout(epoch,phase){
   if(this.ready||this.epoch!==epoch)return;
   // An open/attempted connection cannot extend the already running handshake deadline.
   if(this.timeout!==null&&(this.timeoutPhase==="connect"||this.timeoutPhase===phase))return;
   clearTimeout(this.timeout);this.timeoutPhase=phase;
   const connecting=phase==="connect";
   this.timeout=setTimeout(()=>{
    if(this.epoch!==epoch||this.ready)return;
    this.close(connecting?"Связь не установлена за 25 секунд. Проверьте, что оба устройства в одной Wi-Fi сети, откройте игру в Safari или Chrome и создайте новые коды. Прямое соединение может быть недоступно.":"Ответ не подтвердился за 2 минуты. Передайте новый код хосту и повторите попытку.");
   },connecting?this.connectTimeoutMs:this.replyTimeoutMs);
  }
  bind(channel,epoch){
   this.channel=channel;
   channel.onopen=()=>{
    if(this.epoch!==epoch||this.stopped)return;
    this.armTimeout(epoch,"connect");
    if(this.role==="guest"&&!this.helloSent)this.helloSent=this.send("hello");
   };
   channel.onmessage=e=>{if(this.epoch===epoch&&!this.stopped)this.receive(e.data);};
   channel.onerror=()=>{if(this.epoch===epoch)this.close("Ошибка канала связи. Попробуйте новую комнату.");};
   channel.onclose=()=>{if(this.epoch===epoch)this.close("Другой игрок отключился.");};
   if(channel.readyState==="open")channel.onopen();
  }
  send(type,extra={}){
   const ch=this.channel;
   if(!ch||ch.readyState!=="open"||ch.bufferedAmount>16384||this.sendSeq>=0x7ffffffe)return false;
   const packet=JSON.stringify({version:VERSION,session:this.session,type,seq:this.sendSeq+1,...extra});
   if(packet.length>MAX_PACKET)return false;
   try{ch.send(packet);this.sendSeq++;return true;}catch{return false;}
  }
  receive(raw){
   const p=decodePacket(raw,this.role,this.session);
   if(!p||p.seq<=this.recvSeq){if(++this.bad>=10)this.close("Отключено: несовместимый протокол.");return;}
   if(this.role==="host"){
    if(p.type==="hello"){
     if(this.ready){if(++this.bad>=10)this.close("Отключено: повтор приветствия.");return;}
     this.recvSeq=p.seq;
     if(!this.send("welcome"))return this.close("Не удалось завершить подключение.");
     this.setReady();return;
    }
    if(!this.ready)return;
    // 40 input updates per second maximum; bounded simulation is still host-driven.
    const now=performance.now();
    if(now-this.lastInputAt<25){return;}
    this.lastInputAt=now;this.recvSeq=p.seq;this.authority.receive(p.move);return;
   }
   if(p.type==="welcome"){
    if(this.ready)return;
    this.recvSeq=p.seq;this.setReady();return;
   }
   if(!this.ready||p.tick<=this.lastSnapshot)return;
   this.recvSeq=p.seq;this.lastSnapshot=p.tick;this.onSnapshot({tick:p.tick,host:p.host,guest:p.guest});
  }
  setReady(){
   if(this.ready)return;this.ready=true;clearTimeout(this.timeout);this.timeout=null;this.timeoutPhase=null;
   this.status("Связь установлена · "+(this.role==="host"?"Хост":"Гость"));this.onReady(true);
   const epoch=this.epoch;
   if(this.role==="host"){
    const publish=()=>{const {tick,host,guest}=this.authority.world;this.send("snapshot",{tick,host,guest});this.onSnapshot({tick,host,guest});};
    publish();
    // Fixed step only. Wall clock stalls do not create an unbounded replay backlog.
    this.timer=setInterval(()=>{
     if(this.epoch!==epoch||!this.ready)return;
     const w=this.authority.step(this.local);
     if(w.tick%Math.round(TICK_HZ/SNAP_HZ)===0)publish();
     else this.onSnapshot(w);
    },1000/TICK_HZ);
   }else{
    this.timer=setInterval(()=>{
      if(this.epoch===epoch&&this.ready)this.send("input",{move:this.local});
    },1000/INPUT_HZ);
   }
  }
  setInput(x,y){
   const input={x,y};if(moveOk(input))this.local=input;
  }
 }
 return Object.freeze({VERSION,MAX_CODE,MAX_PACKET,SIZE,TICK_HZ,INPUT_HZ,SNAP_HZ,CONNECT_TIMEOUT_MS,REPLY_TIMEOUT_MS,hasUsableCandidate,encodeCode,decodeCode,decodePacket,validPacket,makeWorld,stepWorld,Authority,Lobby});
});
