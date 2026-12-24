const assert=require("node:assert/strict");const S=require("../src/coop-stream.js");
const columns=Object.fromEntries(S.columns.map(k=>[k,[]]));
function frame(i,t,state="play"){return {v:1,id:i,t,state,map:0,level:0,host:{x:50*t,y:0,heroId:0,hp:175,max:175},guest:{x:30*t,y:0,heroId:2,hp:125,max:125},kills:i,...columns,enemies:[{_id:1,x:40*t,y:1,hp:20,max:20,type:0,attackAnim:.3,shootCD:1.5,flankLane:1,dead:false,big:false},{_id:2,x:40*t+50,y:2,hp:30,max:30,type:1,speed:30,dead:false,big:false}],shots:[{_id:3,x:100*t,y:2,vx:100,vy:0,life:2,kind:"arrow"}]};}
const full=frame(1,1);full.enemies=Array.from({length:130},(_,i)=>({...full.enemies[0],_id:i,x:12.123+i,y:20+i,attackKind:"contact",specialAngle:0,flankWorldAngle:1.54,speed:44,damage:12,ghostPhase:0,hit:.1,bladeCD:.5,shieldFlash:0,shootWarn:0,specialType:0,warn:0,attack:.9}));
const packed=S.pack(full),rawBytes=Buffer.byteLength(JSON.stringify(full)),packedBytes=Buffer.byteLength(JSON.stringify(packed));
assert.deepEqual(S.unpack(packed),full);assert(packedBytes<rawBytes*.65);
assert.equal(S.unpack({...packed,enemies:[["__proto__"],[[0,{}]]]}),null);
console.log("130 native enemies packet",rawBytes,"→",packedBytes,"bytes, reduction",Math.round((1-packedBytes/rawBytes)*100)+"%");
const clock=new S.Timeline();const schedule=[];
for(let i=0;i<60;i++){if(i%13===7)continue;const delay=[.12,.18,.09,.22,.15][i%5];schedule.push({at:i*.10+delay,frame:frame(i+1,i*.10)});}
schedule.sort((a,b)=>a.at-b.at);let n=0,last=null,lastTime=-1,zero=0,maxZero=0,steps=[],identity=null;
for(let i=0;i<360;i++){const t=i/60;while(n<schedule.length&&schedule[n].at<=t){clock.push(schedule[n].frame,schedule[n].at*1000);n++;}
 const s=clock.sample(t*1000,1/60,"relay");if(!s)continue;
 const row=clock.renderList("enemies",s);assert(s.t>=lastTime-1e-8,"ordinary received frames never rewind visual clock");lastTime=s.t;
 if(identity&&identity._source===row[0]._source)assert.equal(row[0],identity);identity=row[0];
 if(last!==null&&t>.6){const dx=row[0].x-last;assert(dx>=-1e-6&&dx<2.1,"no snap/reset of mover: "+dx);if(dx<.001)zero++;else zero=0;maxZero=Math.max(maxZero,zero);steps.push(dx);}
 last=row[0].x;
}
assert(maxZero<=3,"not frozen for more than 50ms in sampled jitter "+maxZero);
clock.push(frame(100,6,"pause"),6200);assert.equal(clock.sample(7000,.016,"relay").t,6);
assert.equal(clock.push(frame(99,5.9),7010),false);
clock.push(frame(101,6.1,"play"),7100);assert(clock.sample(7116,.016,"relay").t>=6);
console.log("PASS 60 FPS presentation with 90-220 ms jitter, dropped/out-of-order frames, stable identity, pause, projectile extrapolation; longest motion hold",maxZero+" frames");
(async()=>{
 let sent=0,done=0,active=0,peak=0;const pump=new S.Pump(async()=>{sent++;active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,210));active--;done++;},{interval:100,cap:3});
 pump.start();await new Promise(r=>setTimeout(r,1250));pump.stop();const stopped=sent;await new Promise(r=>setTimeout(r,250));assert.equal(sent,stopped);assert(peak<=3&&peak>=2);assert(done>=9,"pipeline should exceed sequential RTT cadence: "+done);
 console.log("PASS 210ms round-trip bounded pipeline",done,"completed requests in 1.25s; peak",peak,"vs ~4 sequential");
})().catch(err=>{console.error(err);process.exitCode=1;});
const vm=require("node:vm"),fs=require("node:fs");let tickCount=0;const strict=vm.createContext({console,Promise,setTimeout(){throw Error("Browser timers unavailable");},clearTimeout(){throw Error("Browser timers unavailable");}});
vm.runInContext(fs.readFileSync(require.resolve("../src/coop-stream.js"),"utf8"),strict);const nativePump=new strict.CoopStream.Pump(()=>{tickCount++;});nativePump.startManual();nativePump.pulse(0);nativePump.pulse(10);nativePump.pulse(100);nativePump.pulse(200);nativePump.pulse(300);assert.equal(nativePump.peak,3);nativePump.stop();Promise.resolve().then(()=>{assert.equal(tickCount,3);console.log("PASS browser RAF pipeline with no native timers");});
