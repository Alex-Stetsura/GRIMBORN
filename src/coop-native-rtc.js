/* Automatic direct room transport for the original GRIMBORN engine.
 * Signaling: authenticated six-character rooms; no external STUN/TURN,
 * no media. Worker CAS owns the one-time direct/relay decision.
 */
(function(root,factory){const api=factory(root);if(typeof module==="object"&&module.exports)module.exports=api;else root.GrimbornCoopRTC=api;})(typeof globalThis==="object"?globalThis:this,function(root){
 "use strict";
 const MAX_PACKET=56000,MAX_BUFFER=42000,LABEL="grimborn-native-room-2",HZ=30,INPUT_HZ=25,SNAPSHOT_EVERY=2;
 const supported=()=>typeof root.RTCPeerConnection==="function";
 const ZERO={x:0,y:0,dash:false,upgrade:-1};
 const roleValid=r=>r==="host"||r==="guest";
 const codeValid=s=>typeof s==="string"&&/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/.test(s);
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const exact=(v,ks)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
 const clock=()=>root.performance?.now?.()??Date.now();
 function usableSdp(sdp,allowStun=false){
  if(typeof sdp!=="string"||sdp.length>16000)return false;
  const lines=sdp.split(/\r?\n/),media=lines.filter(x=>x.startsWith("m="));
  return media.length===1&&/^m=application [1-9]\d{0,4} UDP\/DTLS\/SCTP webrtc-datachannel$/.test(media[0])&&lines.some(x=>/^a=candidate:\S+\s+1\s+(?:udp|tcp)\s+\d+\s+\S+\s+[1-9]\d*\s+typ (host|srflx)(?:\s|$)/i.test(x)&&(allowStun||/ typ host(?:\s|$)/i.test(x)));
 }
 async function gather(pc,ms=3400){
  if(pc.iceGatheringState==="complete")return;
  await new Promise(resolve=>{
   let done=false;
   const finish=()=>{if(done)return;done=true;clearTimeout(timer);pc.removeEventListener?.("icegatheringstatechange",change);pc.removeEventListener?.("icecandidate",candidate);resolve();};
   const change=()=>{if(pc.iceGatheringState==="complete")finish();};
   const candidate=e=>{if(!e.candidate)finish();};
   const timer=setTimeout(finish,ms);
   pc.addEventListener?.("icegatheringstatechange",change);pc.addEventListener?.("icecandidate",candidate);change();
  });
 }
 function decode(raw,session){
  if(typeof raw!=="string"||raw.length<10||raw.length>MAX_PACKET)return null;
  let p;try{p=JSON.parse(raw);}catch{return null;}
  if(!p||p.room!==session.code||!int(p.seq,1,0x7fffffff))return null;
  if(session.role==="host")return exact(p,["type","room","seq","input"])&&p.type==="input"&&session.A.moveOk(p.input)?p:null;
  return exact(p,["type","room","seq","world"])&&p.type==="snapshot"&&session.A.worldOk(p.world)?p:null;
 }
 class Session{
  constructor(o={}){
   if(!roleValid(o.role)||!o.token||typeof o.api!=="function")throw Error("Invalid RTC room options");
   this.role=o.role;this.token=o.token;this.api=o.api;this.input=o.input||(()=>ZERO);this.onState=o.onState||(()=>{});this.onMode=o.onMode||(()=>{});this.onError=o.onError||(()=>{});this.onSent=o.onSent||(()=>{});
   this.A=o.engine||root.GrimbornCoopNative;this.RTC=o.RTC||root.RTCPeerConnection;this.gatherMs=o.gatherMs||3400;this.allowStun=o.stun===true;this.allowDirectFallback=o.campaignFallback===true;this.channelConfig=this.allowDirectFallback?{ordered:false,maxRetransmits:1}:{ordered:true};this.fallbackBusy=false;this.fallbackFailures=0;
   if(!this.A)throw Error("GRIMBORN engine unavailable");
   this.pc=null;this.dc=null;this.closed=false;this.mode="negotiating";this.code=null;this.data=null;this.world=null;
   this.offerPosted=false;this.answerPosted=false;this.remoteAnswer=false;this.wantReady=false;this.readyPosted=false;this.failWanted=false;
   this.failures=0;this.heartbeatFailures=0;this.nextSeq=1;this.rxSeq=0;this.pendingSnap=null;this.remote=ZERO;this.remoteAt=-Infinity;this.pulses={dash:false,upgrade:-1};this.lastReceive=clock();
   this.negTimer=null;this.frameTimer=null;this.heartbeatTimer=null;this.monitorTimer=null;this.watchdogTimer=null;
  }
  async start(initial){
   if(!initial||!codeValid(initial.code)||!this.A.worldOk(initial.world))throw Error("Bad room");
   this.code=initial.code;this.data=initial;
   if(initial.transport!=="negotiating"){this.finishRelay(initial);return;}
   if(typeof this.RTC!=="function"){this.failWanted=true;this.loop();return;}
   try{
    const pc=this.pc=new this.RTC({iceServers:this.allowStun?[{urls:"stun:stun.cloudflare.com:3478"}]:[],iceTransportPolicy:"all",bundlePolicy:"max-bundle"});
    pc.onconnectionstatechange=pc.oniceconnectionstatechange=()=>{
     if(this.closed)return;
     if(["failed","closed"].includes(pc.connectionState)||["failed","closed"].includes(pc.iceConnectionState))this.connectionFailed();
    };
    pc.ondatachannel=e=>{
     if(this.closed||this.role!=="guest"||this.dc||e.channel.label!==LABEL){try{e.channel.close();}catch{}return;}
     this.bind(e.channel);
    };
    if(this.role==="host"){
     this.bind(pc.createDataChannel(LABEL,this.channelConfig));
     await pc.setLocalDescription(await pc.createOffer());if(this.closed)return;
     await gather(pc,this.gatherMs);if(this.closed)return;
     const sdp=pc.localDescription?.sdp;if(!usableSdp(sdp,this.allowStun))this.failWanted=true;
     else this.localOffer=sdp;
    }
   }catch{this.failWanted=true;}
   if(!this.closed)this.loop();
  }
  bind(dc){
   this.dc=dc;
   dc.onopen=()=>{if(!this.closed){this.wantReady=true;this.lastReceive=clock();}};
   dc.onclose=dc.onerror=()=>{if(!this.closed)this.connectionFailed();};
   dc.onmessage=e=>this.receive(e.data);
   if(dc.readyState==="open")dc.onopen();
  }
  async signal(action,sdp){
   return this.api("signal",sdp===undefined?{action}:{action,sdp},this.token);
  }
  async loop(){
   if(this.closed||this.mode!=="negotiating")return;
   try{
    let action="poll",sdp;
    if(this.failWanted)action="fail";
    else if(this.role==="host"&&this.localOffer&&!this.offerPosted){action="offer";sdp=this.localOffer;}
    else if(this.role==="guest"&&this.localAnswer&&!this.answerPosted){action="answer";sdp=this.localAnswer;}
    else if(this.wantReady&&!this.readyPosted&&((this.role==="guest"&&this.answerPosted)||(this.role==="host"&&this.remoteAnswer)))action="ready";
    const d=await this.signal(action,sdp);if(this.closed)return;this.failures=0;
    if(action==="offer")this.offerPosted=true;if(action==="answer")this.answerPosted=true;if(action==="ready")this.readyPosted=true;
    if(d.transport==="relay"){this.finishRelay(d);return;}
    if(d.transport==="direct"){this.commitDirect(d);return;}
    if(d.transport!=="negotiating"||!this.A.worldOk(d.world)||d.code!==this.code)throw Error("Несовместимая комната");
    this.data=d;this.onState(d);
    if(!this.failWanted&&this.role==="guest"&&d.offer&&!this.localAnswer){
     try{
      if(!usableSdp(d.offer,this.allowStun))throw Error("Invalid host candidate");
      await this.pc.setRemoteDescription({type:"offer",sdp:d.offer});if(this.closed)return;
      await this.pc.setLocalDescription(await this.pc.createAnswer());if(this.closed)return;
      await gather(this.pc,this.gatherMs);if(this.closed)return;
      if(!usableSdp(this.pc.localDescription?.sdp,this.allowStun))throw Error("No usable local candidate");
      this.localAnswer=this.pc.localDescription.sdp;
     }catch{this.failWanted=true;}
    }
    if(!this.failWanted&&this.role==="host"&&d.answer&&!this.remoteAnswer){
     try{if(!usableSdp(d.answer,this.allowStun))throw Error("Invalid answer");await this.pc.setRemoteDescription({type:"answer",sdp:d.answer});this.remoteAnswer=true;}catch{this.failWanted=true;}
    }
   }catch(err){
    if(this.closed)return;
    if(err?.fatal){this.failConnection(err.message||"Комната закрыта.");return;}
    if(++this.failures>=6){this.failConnection("Не удалось договориться о сетевом режиме. Создайте комнату снова.");return;}
    // An invalid SDP, unsupported peer or rejected network action never
    // starts HTTP locally; ask the server to commit the fallback first.
    if(this.failures>=2)this.failWanted=true;
   }
   if(!this.closed&&this.mode==="negotiating")this.negTimer=setTimeout(()=>this.loop(),this.data?.status==="waiting"?350:180);
  }
  connectionFailed(){
   if(this.closed)return;
   if(this.mode==="direct"){if(this.allowDirectFallback)this.directFallback();else this.failConnection("Прямое соединение потеряно. Создайте комнату снова.");return;}
   this.failWanted=true;
  }
  async directFallback(){
   if(this.closed||this.fallbackBusy||this.mode!=="direct")return;
   this.fallbackBusy=true;
   try{const d=await this.signal("fail");if(this.closed)return;if(d.transport==="relay")this.finishRelay(d);else this.failConnection("Не удалось восстановить связь.");}
   catch(err){if(!this.closed){if(err?.fatal||++this.fallbackFailures>=5)this.failConnection(err.message||"Не удалось восстановить связь.");else this.fallbackTimer=setTimeout(()=>this.directFallback(),500);}}
   finally{this.fallbackBusy=false;}
  }
  finishRelay(d){
   if(this.closed)return;
   this.mode="relay";this.close();this.onMode("relay",d);
  }
  commitDirect(d){
   if(this.closed)return;
   if(!this.dc||this.dc.readyState!=="open"||!this.A.worldOk(d.world)||d.code!==this.code){if(this.allowDirectFallback){this.mode="direct";this.directFallback();}else this.failConnection("Прямой канал не готов. Создайте комнату снова.");return;}
   this.mode="direct";this.data=d;this.world=d.world;this.startAt=clock()+Math.max(0,d.startsInMs||0);
   this.lastReceive=clock();this.onMode("direct",d);this.onState(d);
   if(this.pendingSnap&&this.role==="guest")this.useSnapshot(this.pendingSnap);
   this.frameTimer=setInterval(()=>this.role==="host"?this.hostFrame():this.guestFrame(),1000/(this.role==="host"?HZ:INPUT_HZ));
   this.heartbeatTimer=setInterval(()=>this.heartbeat(),this.allowDirectFallback?2000:4000);
   this.monitorTimer=setInterval(()=>{if(!this.closed&&clock()>this.startAt+8000&&clock()-this.lastReceive>8000){if(this.allowDirectFallback)this.directFallback();else this.failConnection("Напарник недоступен. Создайте комнату снова.");}},1000);
  }
  async heartbeat(){
   if(this.closed||this.mode!=="direct"||this.heartbeatBusy)return;
   this.heartbeatBusy=true;
   try{const d=await this.signal("poll");if(this.closed)return;if(d.transport==="relay"&&this.allowDirectFallback)this.finishRelay(d);else if(d.transport!=="direct")this.failConnection("Комната завершена.");else this.heartbeatFailures=0;}
   catch(err){if(!this.closed&&(err?.fatal||++this.heartbeatFailures>=4))this.failConnection(err.message||"Комната больше недоступна.");}
   finally{this.heartbeatBusy=false;}
  }
  send(payload){
   if(this.closed||this.dc?.readyState!=="open"||(this.dc.bufferedAmount||0)>MAX_BUFFER||this.nextSeq>0x7fffffff)return false;
   let raw;try{raw=JSON.stringify({...payload,room:this.code,seq:this.nextSeq});if(raw.length>MAX_PACKET)return false;this.dc.send(raw);this.nextSeq++;return true;}catch{return false;}
  }
  receive(raw){
   if(this.closed)return;
   const p=decode(raw,this);if(!p||p.seq<=this.rxSeq)return;
   this.rxSeq=p.seq;this.lastReceive=clock();
   if(this.role==="host"){
    this.remote={x:p.input.x,y:p.input.y,dash:false,upgrade:-1};this.remoteAt=clock();
    if(p.input.dash)this.pulses.dash=true;
    if(int(p.input.upgrade,0,2))this.pulses.upgrade=p.input.upgrade;
   }else if(this.mode==="direct")this.useSnapshot(p.world);else if(!this.pendingSnap||p.world.tick>=this.pendingSnap.tick)this.pendingSnap=p.world;
  }
  useSnapshot(w){
   if(this.closed||this.mode!=="direct"||!this.world||w.version!==this.world.version||w.map!==this.world.map||w.host.hero!==this.world.host.hero||w.guest.hero!==this.world.guest.hero||w.tick<this.world.tick)return;
   this.world=w;this.onState({...this.data,status:"active",startsInMs:0,world:w,transport:"direct"});
  }
  hostFrame(){
   if(this.closed||this.mode!=="direct")return;
   const now=clock();if(now<this.startAt)return;
   if(!this.nextTickAt)this.nextTickAt=this.startAt;
   const ended=["won","lost"].includes(this.world.phase);
   if(ended){
    if(!this.lastTerminalSent||now-this.lastTerminalSent>500){this.send({type:"snapshot",world:this.world});this.lastTerminalSent=now;}
    return;
   }
   const dt=1000/HZ,steps=Math.min(3,Math.max(0,Math.floor((now-this.nextTickAt)/dt)+1));
   if(!steps)return;
   for(let i=0;i<steps;i++){
    const local=this.input(),v=this.A.moveOk(local)?local:ZERO;
    const remote=now-this.remoteAt<350?{...this.remote,...this.pulses}:ZERO;
    this.world=this.A.stepWorld(this.world,v,remote);
    this.pulses={dash:false,upgrade:-1};this.onSent(v);
    this.nextTickAt+=dt;
   }
   if(now-this.nextTickAt>dt*3)this.nextTickAt=now+dt;
   this.onState({...this.data,status:"active",startsInMs:0,world:this.world,transport:"direct"});
   if(!this.lastSnapshotTick||this.world.tick-this.lastSnapshotTick>=SNAPSHOT_EVERY||["won","lost"].includes(this.world.phase)){
    if(this.send({type:"snapshot",world:this.world}))this.lastSnapshotTick=this.world.tick;
   }
  }
  guestFrame(){
   if(this.closed||this.mode!=="direct"||clock()<this.startAt)return;
   const input=this.input(),v=this.A.moveOk(input)?input:ZERO;
   if(this.send({type:"input",input:v}))this.onSent(v);
  }
  failConnection(message){
   if(this.closed)return;this.close();this.onError(message);
  }
  close(){
   if(this.closed)return;this.closed=true;
   clearTimeout(this.negTimer);clearInterval(this.frameTimer);clearInterval(this.heartbeatTimer);clearInterval(this.monitorTimer);clearTimeout(this.watchdogTimer);clearTimeout(this.fallbackTimer);
   const dc=this.dc,pc=this.pc;this.dc=this.pc=null;
   if(dc){dc.onopen=dc.onclose=dc.onerror=dc.onmessage=null;try{dc.close();}catch{}}
   if(pc){pc.onconnectionstatechange=pc.oniceconnectionstatechange=pc.ondatachannel=null;try{pc.close();}catch{}}
  }
 }
 return Object.freeze({Session,supported,usableSdp,decode});
});
