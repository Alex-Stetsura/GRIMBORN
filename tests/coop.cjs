const assert=require("node:assert/strict"),C=require("../src/coop-transport.js");
const sid="0123456789abcdef0123456789abcdef",other="1123456789abcdef0123456789abcdef";
const sdp=["v=0","o=- 12345 2 IN IP4 127.0.0.1","s=-","t=0 0","m=application 9 UDP/DTLS/SCTP webrtc-datachannel","c=IN IP4 0.0.0.0","a=ice-ufrag:Test","a=ice-pwd:1234567890123456789012","a=fingerprint:sha-256 "+Array(32).fill("12").join(":"),"a=sctp-port:5000","a=candidate:841107084 1 udp 2122260223 192.168.1.23 58744 typ host generation 0 network-cost 999",""].join("\r\n");
assert.deepEqual(C.decodeCode(C.encodeCode("offer",sid,sdp),"offer"),{version:1,type:"offer",session:sid,sdp});
const answer=C.encodeCode("answer",sid,sdp);
assert.equal(C.decodeCode(answer,"answer",sid).sdp,sdp);
assert.throws(()=>C.decodeCode(answer,"answer",other));
assert.throws(()=>C.decodeCode(answer,"offer"));
assert.throws(()=>C.decodeCode("GB1."+"X".repeat(24001),"offer"));
assert.throws(()=>C.encodeCode("offer",sid,sdp+"m=audio 9 UDP/TLS/RTP/SAVPF 0\r\n"));
assert.throws(()=>C.encodeCode("offer",sid,"fake"));
const noCandidate=sdp.replace(/^a=candidate:.*\r\n/m,"");
assert(C.hasUsableCandidate(sdp));
assert(!C.hasUsableCandidate(noCandidate));
assert(C.hasUsableCandidate(sdp.replace("192.168.1.23","385da6ab-57a9-4e8d-a3d3-0123456789ab.local")));
assert(C.hasUsableCandidate(sdp.replace("192.168.1.23","fe80::ace2")));
assert(!C.hasUsableCandidate(sdp.replace("192.168.1.23","0.0.0.0")));
assert(!C.hasUsableCandidate(sdp.replace("58744","0")));
assert(!C.hasUsableCandidate(sdp.replace("typ host","typ relay")));
assert.throws(()=>C.encodeCode("offer",sid,noCandidate),/локального сетевого кандидата ICE/);
function legacyCode(type,session,description){return "GB1."+Buffer.from(JSON.stringify({version:1,type,session,sdp:description}),"ascii").toString("base64url")}
assert.throws(()=>C.decodeCode(legacyCode("offer",sid,noCandidate),"offer"),/В полученном коде нет/);
assert.throws(()=>C.decodeCode(legacyCode("answer",sid,noCandidate),"answer",sid),/В полученном коде нет/);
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
 // A completed ICE gather can expose zero candidates: no unusable code must be presented.
 class EmptyRTC extends MockRTC{
  async createOffer(){return {type:"offer",sdp:noCandidate};}
  async createAnswer(){return {type:"answer",sdp:noCandidate};}
 }
 let error;
 const emptyHost=new C.Lobby({RTC:EmptyRTC,onStatus:s=>error=s});
 await assert.rejects(()=>emptyHost.host(),/локального сетевого кандидата ICE/);
 assert.equal(emptyHost.role,null);assert.match(error,/браузер не предоставил/i);
 const emptyGuest=new C.Lobby({RTC:EmptyRTC,onStatus:s=>error=s});
 await assert.rejects(()=>emptyGuest.join(C.encodeCode("offer",sid,sdp)),/локального сетевого кандидата ICE/);
 assert.equal(emptyGuest.role,null);assert.match(error,/браузер не предоставил/i);
 // A genuinely attempted connection with candidates still cannot wait indefinitely.
 class SilentRTC extends MockRTC{
  async setRemoteDescription(desc){this.remoteDescription=desc;this.signalingState="stable";}
 }
 let status;
 const waitingHost=new C.Lobby({RTC:SilentRTC,connectTimeoutMs:30,onStatus:s=>status=s});
 await waitingHost.host();
 await waitingHost.accept(C.encodeCode("answer",waitingHost.session,sdp));
 assert.equal(waitingHost.timeoutPhase,"connect");
 await new Promise(resolve=>setTimeout(resolve,70));
 assert.equal(waitingHost.role,null);assert.match(status,/Связь не установлена за 25 секунд/);
 // Guest reply waiting is distinct from transport negotiation/handshake.
 const waitingGuest=new C.Lobby({RTC:SilentRTC,replyTimeoutMs:30,onStatus:s=>status=s});
 await waitingGuest.join(C.encodeCode("offer",sid,sdp));
 assert.equal(waitingGuest.timeoutPhase,"reply");
 await new Promise(resolve=>setTimeout(resolve,70));
 assert.equal(waitingGuest.role,null);assert.match(status,/Ответ не подтвердился за 2 минуты/);
 // When the channel opens without hello/welcome, the short handshake timer applies.
 const hungGuest=new C.Lobby({RTC:SilentRTC,connectTimeoutMs:30,replyTimeoutMs:1000,onStatus:s=>status=s});
 await hungGuest.join(C.encodeCode("offer",sid,sdp));
 const open={label:"grimborn-coop-v1",readyState:"open",bufferedAmount:0,send(){},close(){}};
 hungGuest.bind(open,hungGuest.epoch);
 assert.equal(hungGuest.timeoutPhase,"connect");assert(!hungGuest.ready);
 await new Promise(resolve=>setTimeout(resolve,70));
 assert.equal(hungGuest.role,null);assert.match(status,/Связь не установлена за 25 секунд/);
 console.log("Coop ICE: host/mDNS/IPv6 candidates, no candidate rejects local/legacy remote code, separate reply/attempt/handshake timeout PASS");
})().catch(err=>{console.error(err);process.exitCode=1;});
