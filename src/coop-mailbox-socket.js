/* Campaign fallback transport; no game clock, no authority. The HTTP mailbox
   uses the same sequences and persists the same messages if the socket fails. */
(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.CoopMailboxSocket=v;})(typeof globalThis==="object"?globalThis:this,function(){
 const PROTOCOL="grimborn-mailbox-v1";
 class Session{
  constructor({token,url,Socket=globalThis.WebSocket,interval=80,now=()=>performance.now(),onReady=()=>{},onPacket=()=>{},onFallback=()=>{}}){
   this.interval=Math.max(48,Math.min(150,interval));this.token=token;this.url=url;this.Socket=Socket;this.now=now;this.onReady=onReady;this.onPacket=onPacket;this.onFallback=onFallback;this.closed=false;this.ready=false;this.awaiting=new Map();this.lastAck=-1;this.next=0;
  }
  start(){
   this.began=this.lastMessage=this.now();
   if(!this.Socket||!/^wss?:\/\//.test(this.url)||!(/^[A-Za-z0-9_-]{32}$/.test(this.token))){this.fail();return;}
   try{
    const ws=this.ws=new this.Socket(this.url,[PROTOCOL,"auth."+this.token]);this.token=null;
    ws.addEventListener("message",e=>this.receive(e.data));
    ws.addEventListener("close",()=>this.fail());
    ws.addEventListener("error",()=>this.fail());
   }catch{this.fail();}
  }
  receive(raw){
   if(this.closed||typeof raw!=="string"||raw.length>240000)return;
   let d;try{d=JSON.parse(raw);}catch{return;}
   const now=this.now();
   if(d?.ready===true&&!this.ready){this.ready=true;this.lastMessage=now;this.onReady();return;}
   if(!this.ready||!Number.isSafeInteger(d?.ack)||d.ack<=this.lastAck||!this.awaiting.has(d.ack))return;
   const began=this.awaiting.get(d.ack);
   for(const seq of this.awaiting.keys())if(seq<=d.ack)this.awaiting.delete(seq);
   this.lastAck=d.ack;this.lastMessage=now;this.onPacket(d,Math.max(0,now-began));
  }
  pulse(now,makeBody){
   if(this.closed)return;
   if(now-this.lastMessage>2000){this.fail();return;}
   if(!this.ready||this.ws?.readyState!==1||now<this.next||this.awaiting.size>=2)return;
   // Backpressure: avoid materializing a new host snapshot when network already
   // holds a frame; two outstanding messages bound the worst-case backlog.
   if((this.ws.bufferedAmount||0)>24000)return;
   this.next=now+this.interval;
   try{const b=makeBody();if(!b)return;const raw=JSON.stringify(b);if(raw.length>239000){this.fail();return;}this.awaiting.set(b.seq,now);this.ws.send(raw);}catch{this.fail();}
  }
  fail(){if(this.closed)return;this.close();this.onFallback();}
  close(){if(this.closed)return;this.closed=true;this.awaiting.clear();this.token=null;try{this.ws?.close(1000,"fallback");}catch{}}
 }
 return Object.freeze({Session,PROTOCOL});
});
