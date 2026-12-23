const assert=require("node:assert/strict"),C=require("../src/coop-transport.js");
const sid="0123456789abcdef0123456789abcdef",other="1123456789abcdef0123456789abcdef";
const sdp=["v=0","o=- 12345 2 IN IP4 127.0.0.1","s=-","t=0 0","m=application 9 UDP/DTLS/SCTP webrtc-datachannel","c=IN IP4 0.0.0.0","a=ice-ufrag:Test","a=ice-pwd:1234567890123456789012","a=fingerprint:sha-256 "+Array(32).fill("12").join(":"),"a=sctp-port:5000",""].join("\r\n");
assert.deepEqual(C.decodeCode(C.encodeCode("offer",sid,sdp),"offer"),{version:1,type:"offer",session:sid,sdp});
const answer=C.encodeCode("answer",sid,sdp);
assert.equal(C.decodeCode(answer,"answer",sid).sdp,sdp);
assert.throws(()=>C.decodeCode(answer,"answer",other));
assert.throws(()=>C.decodeCode(answer,"offer"));
assert.throws(()=>C.decodeCode("GB1."+"X".repeat(24001),"offer"));
assert.throws(()=>C.encodeCode("offer",sid,sdp+"m=audio 9 UDP/TLS/RTP/SAVPF 0\r\n"));
assert.throws(()=>C.encodeCode("offer",sid,"fake"));
const p=(type,extra={})=>({version:1,session:sid,type,seq:1,...extra});
const packet=(obj,role)=>C.decodePacket(JSON.stringify(obj),role,sid);
assert(packet(p("hello"),"host"));assert(packet(p("welcome"),"guest"));
assert(!packet(p("welcome"),"host"));assert(!packet(p("hello"),"guest"));
assert(packet(p("input",{move:{x:-1,y:1}}),"host"));
assert(!packet(p("input",{move:{x:6,y:1}}),"host"));assert(!packet(p("input",{move:{x:-1,y:1},gold:999999}),"host"));
assert(!packet(p("input",{move:{x:-1,y:1}}),"guest"));
const w=C.makeWorld(),snap=p("snapshot",{...w});
assert(packet(snap,"guest"));assert(!packet(snap,"host"));
assert(!packet({...snap,host:{x:9999,y:200}},"guest"));
assert(!packet({...snap,session:other},"guest"));
assert(!packet({...snap,version:2},"guest"));
assert(!C.decodePacket("X".repeat(900),"host",sid));assert(!C.decodePacket({},"host",sid));
let a=new C.Authority(),b=new C.Authority();
const input={x:1,y:1},r={x:-1,y:-1};
a.receive(r);b.receive(r);
for(let i=0;i<200;i++)assert.deepEqual(a.step(input),b.step(input),"deterministic fixed step");
assert.equal(a.world.host.x,C.SIZE.width-C.SIZE.radius);assert.equal(a.world.host.y,C.SIZE.height-C.SIZE.radius);
assert.equal(a.world.guest.x,420-18*4);assert.equal(a.world.guest.y,200-18*4); // no stale movement
assert.throws(()=>C.stepWorld(w,{x:99,y:0},{x:0,y:0}));
console.log("Coop protocol: code round trips, validation, no media sections, role/session spoof rejection, bounded inputs, deterministic state, deadman stop PASS");

// Exercise the actual Lobby state machine with a paired, ordered RTC transport double.
// Timed simulation and role contracts run unchanged. Browser smoke test is separate.
function pairChannels(host){
 const guest={label:"grimborn-coop-v1",readyState:"connecting",bufferedAmount:0,close(){this.readyState="closed";host.readyState="closed";host.onclose?.();},send(msg){queueMicrotask(()=>host.onmessage?.({data:msg}));}};
 host.send=msg=>queueMicrotask(()=>guest.onmessage?.({data:msg}));
 return guest;
}
const peers=[];
class MockRTC{
 constructor(options){assert.deepEqual(options.iceServers,[]);this.signalingState="stable";this.iceGatheringState="complete";this.connectionState="new";peers.push(this);}
 createDataChannel(label){assert.equal(label,"grimborn-coop-v1");return this.channel={label,readyState:"connecting",bufferedAmount:0,close(){this.readyState="closed";if(peers[1]?.channel){peers[1].channel.readyState="closed";peers[1].channel.onclose?.();}}};}
 async createOffer(){return {type:"offer",sdp};}
 async createAnswer(){return {type:"answer",sdp};}
 async setLocalDescription(desc){this.localDescription=desc;this.signalingState=desc.type==="offer"?"have-local-offer":"stable";}
 async setRemoteDescription(desc){this.remoteDescription=desc;if(desc.type==="answer"){
  this.signalingState="stable";
  const guest=peers[1],guestChannel=guest.channel=pairChannels(this.channel);
  guest.ondatachannel({channel:guestChannel});
  this.channel.readyState=guestChannel.readyState="open";
  this.channel.onopen?.();guestChannel.onopen?.();
 }}
 close(){this.connectionState="closed";}
}
(async()=>{
 let hs,gs;const h=new C.Lobby({RTC:MockRTC,onSnapshot:w=>hs=w}),g=new C.Lobby({RTC:MockRTC,onSnapshot:w=>gs=w});
 try{
  const offer=await h.host(),reply=await g.join(offer);
  assert(!h.ready&&!g.ready);
  await h.accept(reply);
  await new Promise(resolve=>setTimeout(resolve,200));
  assert(h.ready&&g.ready);assert(hs&&gs);
  const x=gs.guest.x;
  g.setInput(1,0);await new Promise(resolve=>setTimeout(resolve,420));g.setInput(0,0);
  await new Promise(resolve=>setTimeout(resolve,200));
  assert(hs.guest.x>x);assert.equal(gs.guest.x,hs.guest.x);
  const x2=hs.host.x;h.setInput(-1,0);await new Promise(resolve=>setTimeout(resolve,200));h.setInput(0,0);
  await new Promise(resolve=>setTimeout(resolve,200));
  assert(hs.host.x<x2);assert.equal(hs.host.x,gs.host.x);
  h.close();assert(!g.ready&&!h.ready);
  console.log("Coop paired transport double: invite/answer + actual Lobby handshake, client intents, host snapshots and disconnect PASS");
 }finally{h.close();g.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
