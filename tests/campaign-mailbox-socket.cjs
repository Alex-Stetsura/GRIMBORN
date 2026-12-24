const assert=require("node:assert/strict"),{Session,PROTOCOL}=require("../src/coop-mailbox-socket.js");
let t=0,seq=0,ready=0,failed=0,packets=[],sent=[];
class Mock{
 constructor(url,protocols){assert.equal(url,"wss://campaign.test/api/room/campaign-ws");assert.deepEqual(protocols,[PROTOCOL,"auth."+"a".repeat(32)]);this.readyState=1;this.handlers={};this.bufferedAmount=0;}
 addEventListener(k,f){this.handlers[k]=f}send(raw){sent.push(JSON.parse(raw))}close(){this.closed=true}
 emit(k,raw){this.handlers[k](raw===undefined?{}:{data:JSON.stringify(raw)});}
}
const make=()=>new Session({token:"a".repeat(32),url:"wss://campaign.test/api/room/campaign-ws",Socket:Mock,now:()=>t,onReady:()=>ready++,onFallback:()=>failed++,onPacket:(d,latency)=>packets.push([d,latency])});
const body=()=>({seq:++seq,input:null,frame:{},after:-1});
let s=make();s.start();s.pulse(t,body);assert.equal(sent.length,0);
s.ws.emit("message",{ready:true});assert.equal(ready,1);s.pulse(t,body);t+=81;s.pulse(t,body);t+=81;s.pulse(t,body);assert.equal(sent.length,2);
s.ws.emit("message",{ack:2,frame:{id:5}});assert.equal(s.awaiting.size,0);assert.equal(packets[0][1],81);
s.ws.emit("message",{ack:1,frame:{id:1}});assert.equal(packets.length,1);
s.ws.bufferedAmount=30000;s.pulse(t,body);assert.equal(sent.length,2);
s.ws.bufferedAmount=0;s.pulse(t,body);assert.equal(sent.length,3);assert.equal(sent.at(-1).seq,3);
s.ws.emit("close");assert.equal(failed,1);s.ws.emit("error");assert.equal(failed,1);
s=make();s.start();t+=2100;s.pulse(t,body);assert.equal(failed,2);
s=make();s.start();s.ws.emit("message",{ready:true});s.close();s.ws.emit("close");assert.equal(failed,2);
console.log("PASS persistent mailbox client auth header, bounded in-flight/backpressure, no stale ACK, one fallback, watchdog and intentional close");
