/* Campaign wire and presentation helpers. Pure functions; no gameplay or
   authority here. Relay is a bounded latest-wins pipeline, never a queue. */
(function(root,factory){const v=factory();if(typeof module==="object"&&module.exports)module.exports=v;else root.CoopStream=v;})(typeof globalThis==="object"?globalThis:this,function(){
 "use strict";
 const columns=["enemies","shots","enemyShots","gems","fx","poison","zones","acid","cave","night","souls"];
 const safeKey=k=>typeof k==="string"&&k.length<80&&k!=="__proto__"&&k!=="constructor"&&k!=="prototype";
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function pack(frame){
  if(!frame||frame.packed===1)return frame;
  const p={...frame,packed:1};
  for(const key of columns){
   if(!Array.isArray(frame[key]))continue;
   const dict=[],idx=new Map(),data=[];
   for(const obj of frame[key]){
    const row=[];for(const k of Object.keys(obj)){if(!safeKey(k)||obj[k]===undefined)continue;let i=idx.get(k);if(i===undefined){i=dict.length;dict.push(k);idx.set(k,i);}row.push(i,obj[k]);}data.push(row);
   }
   p[key]=[dict,data];
  }
  return p;
 }
 function unpack(frame){
  if(!frame||frame.packed!==1)return frame;
  const f={...frame};delete f.packed;
  for(const key of columns){
   const q=frame[key];if(!Array.isArray(q)||q.length!==2||!Array.isArray(q[0])||!Array.isArray(q[1])||q[0].length>256||q[1].length>350||!q[0].every(safeKey)||new Set(q[0]).size!==q[0].length)return null;
   const [dict,data]=q,out=[];
   for(const row of data){if(!Array.isArray(row)||row.length%2||row.length>512)return null;const obj={};for(let i=0;i<row.length;i+=2){const n=row[i];if(!Number.isInteger(n)||n<0||n>=dict.length)return null;obj[dict[n]]=row[i+1];}out.push(obj);}
   f[key]=out;
  }
  return f;
 }
 class Timeline{
  constructor(){this.reset();}
  reset(){this.items=[];this.clock=null;this.lastAt=0;this.mean=.12;this.jitter=.025;this.pace=1;this.paceStart=-Infinity;this.latest=null;this.cache=new Map();}
  push(frame,arrival){
   if(!frame||this.latest&&frame.id<=this.latest.frame.id)return false;
   const prev=this.latest;if(prev&&frame.t+1e-4<prev.frame.t)this.reset();
   if(prev&&frame.t>prev.frame.t&&frame.state==="play"&&prev.frame.state==="play"){
    const d=clamp(frame.t-prev.frame.t,.015,1),gap=clamp((arrival-prev.arrival)/1000,.015,1.5);
    this.mean=.88*this.mean+.12*d;this.jitter=.85*this.jitter+.15*Math.abs(gap-d);
   }
   // Estimate sustained host simulation pace across a broad window, not
   // individual arrival gaps (which contain jitter and mailbox batching).
   if(frame.state==="play"&&prev?.frame.state==="play"){
    const anchor=this.items.find(q=>q.frame.state==="play"&&q.arrival>=this.paceStart&&arrival-q.arrival>=550&&arrival-q.arrival<=1400);
    if(anchor){const ratio=(frame.t-anchor.frame.t)*1000/(arrival-anchor.arrival);
     this.pace=.86*this.pace+.14*clamp(ratio,.35,1.10);}
   }else{this.pace=1;this.paceStart=arrival;}
   const indexes={};for(const k of columns)indexes[k]=new Map((frame[k]||[]).map(o=>[o._id,o]));
   const item={frame,arrival,indexes};if(this.items.length&&Math.abs(this.items.at(-1).frame.t-frame.t)<.0001)this.items.pop();
   this.items.push(item);while(this.items.length>24)this.items.shift();this.latest=item;if(this.clock===null)this.clock=frame.t;
   this.lastAt=arrival;return true;
  }
  delay(mode){return mode==="direct"?clamp(this.mean*.8+this.jitter*.8,.045,.12):clamp(this.mean*1.1+this.jitter*1.5,.075,.22);}
  sample(now,dt,mode){
   if(!this.latest)return null;
   const f=this.latest.frame;
   if(f.state!=="play"||this.items.length===1){this.clock=f.t;return {a:this.latest,b:this.latest,u:1,extra:0,t:f.t};}
   const age=clamp((now-this.latest.arrival)/1000,0,.7),target=f.t+age*this.pace-this.delay(mode);
   const max=f.t+.55;
   // The clock NEVER rewinds on an ordinary late packet. Catch up gradually.
   if(this.clock===null)this.clock=f.t;
   let rate=clamp(1+(target-this.clock)*3,.72,1.22);
   this.clock=Math.max(this.clock,Math.min(max,this.clock+Math.max(0,dt)*rate*this.pace));
   if(this.clock>max)this.clock=max; // only an explicit reset/pause can move time backwards
   let b=this.items.find(s=>s.frame.t>=this.clock),a;
   if(b){const i=this.items.indexOf(b);a=this.items[Math.max(0,i-1)];}
   else{b=this.latest;a=this.items[Math.max(0,this.items.length-2)];}
   const d=b.frame.t-a.frame.t,u=d>0?clamp((this.clock-a.frame.t)/d,0,1):1,extra=clamp(this.clock-b.frame.t,0,.55);
   return {a,b,u,extra,t:this.clock};
  }
  actor(a,b,s,project=false){
   if(!b)return a;
   const dt=Math.max(.025,s.b.frame.t-s.a.frame.t);
   let vx=project?Number(b.vx)||0:a?(b.x-a.x)/dt:0,vy=project?Number(b.vy)||0:a?(b.y-a.y)/dt:0;
   if(!project&&Math.hypot(vx,vy)>500){vx=vy=0;a=null;}
   const lead=project?s.extra:Math.min(s.extra,44/(Math.hypot(vx,vy)||1));
   const x=(a?a.x+(b.x-a.x)*s.u:b.x)+vx*lead,y=(a?a.y+(b.y-a.y)*s.u:b.y)+vy*lead;
   return {x,y};
  }
  renderList(key,s,project=false){
   const row=s.b.frame[key]||[],index=s.a.indexes[key],objects=this.cache.get(key)||new Map();this.cache.set(key,objects);
   const out=[],keep=new Set();
   for(const v of row){
    if(project&&v.life<=s.extra)continue;
    const a=index.get(v._id),pos=this.actor(a,v,s,project);let o=objects.get(v._id);
    if(!o||o._source!==v){o={...v,_source:v};objects.set(v._id,o);}
    o.x=pos.x;o.y=pos.y;if(project)o.life=Math.max(0,v.life-s.extra);
    out.push(o);keep.add(v._id);
   }
   for(const k of objects.keys())if(!keep.has(k))objects.delete(k);
   return out;
  }
 }
 // Motion history is sampled in the local render clock. A host ACK includes
 // the exact used input sequence and elapsed host simulation time since that
 // input was applied. No clock synchronization or guessed per-packet RTT
 // alignment is required. Track corrections separately to avoid charging an
 // already-spent error again when the next packet samples older history.
 class MotionHistory{
  constructor(){this.reset();}
  reset(){this.items=[];this.sends=new Map();this.cx=0;this.cy=0;}
  record(at,p){
   const q={at,x:p.x,y:p.y,cx:this.cx,cy:this.cy},prev=this.items.at(-1);
   if(prev&&at<=prev.at){if(at===prev.at)this.items[this.items.length-1]=q;return;}
   this.items.push(q);while(this.items.length>160||this.items[0].at<at-2400)this.items.shift();
  }
  corrected(x,y){this.cx+=x;this.cy+=y;}
  sent(channel,seq,at){
   if(!Number.isSafeInteger(seq)||seq<0)return;
   this.sends.set(channel+":"+seq,at);
   while(this.sends.size>100||this.sends.values().next().value<at-2500)this.sends.delete(this.sends.keys().next().value);
  }
  at(at){
   if(!this.items.length||at<this.items[0].at-20)return null;
   let a=this.items[0],b=null;
   for(const q of this.items){if(q.at>=at){b=q;break;}a=q;}
   if(!b||b===a)return a;
   const f=clamp((at-a.at)/(b.at-a.at),0,1),v=k=>a[k]+(b[k]-a[k])*f;
   return {at,x:v("x"),y:v("y"),cx:v("cx"),cy:v("cy")};
  }
  error(frame,now,legacyLag,pace){
   // Legacy peers lack a motion ACK. Retain the safe interpolation fallback
   // (deduct already-spent correction there too).
   const ack=frame.moveAck;
   let at=now-legacyLag,precise=false;
   if(Array.isArray(ack)&&["direct","relay"].includes(ack[0])&&Number.isSafeInteger(ack[1])&&Number.isFinite(ack[2])&&ack[2]>=0&&ack[2]<=.85){
    const sent=this.sends.get(ack[0]+":"+ack[1]);
    if(sent!==undefined){at=Math.min(now,sent+ack[2]*1000/clamp(pace,.35,1.1));precise=true;}
   }
   const q=this.at(at);if(!q)return null;
   return {x:frame.guest.x-q.x-(this.cx-q.cx),y:frame.guest.y-q.y-(this.cy-q.cy),precise,at};
  }
 }
 // Bounded concurrent HTTP flights: a slow response cannot delay subsequent
 // input or snapshot publication. The server and consumer reject stale seq.
 class Pump{
  constructor(send,{interval=90,cap=3,sleep=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id)}={}){this.send=send;this.interval=interval;this.cap=cap;this.sleep=sleep;this.cancel=cancel;this.running=false;this.inflight=0;this.peak=0;this.generation=0;this.next=0;this.manual=false;}
  startManual(){if(this.running)return;this.running=true;this.manual=true;++this.generation;this.next=-Infinity;}
  pulse(now){if(!this.running||now<this.next||this.inflight>=this.cap)return;this.next=now+this.interval;const g=this.generation;this.inflight++;this.peak=Math.max(this.peak,this.inflight);Promise.resolve().then(()=>this.send()).catch(()=>{}).finally(()=>{if(g===this.generation)this.inflight--;});}
  // Timer-backed harness for Node; actual game pumps from its existing RAF so
  // Safari/Chrome native timers are never invoked through a foreign receiver.
  start(){if(this.running)return;this.running=true;this.manual=false;const g=++this.generation;this.next=-Infinity;const tick=()=>{if(!this.running||g!==this.generation)return;this.pulse(Date.now());this.timer=this.sleep(tick,this.interval);};tick();}
  stop(){this.running=false;++this.generation;if(!this.manual)this.cancel(this.timer);this.inflight=0;}
 }
 return Object.freeze({pack,unpack,Timeline,MotionHistory,Pump,columns});
});
