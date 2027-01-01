// Expedition-only curse bound to real burial seals. Ordinary bodies, attacks,
// terrain and loot stay in the shared engine; only the marked oath can reject hits.
const NecropolisAshes=(()=>{
 const color="#d9c39c",radius=32;
 const clear=(a,b)=>!LocationGeometry.firstBlock(6,a.x,a.y,b.x-a.x,b.y-a.y,12);
 function layout(cx,cy){
  const cell=LocationGeometry.cell(6,cx,cy),seal=cell.objects.find(o=>o.kind==="graveSeal"),pass=cell.objects.find(o=>o.kind==="cryptPass");
  if(!seal||!pass)return null;
  const x=seal.x+seal.w/2,y=seal.y+seal.h/2,center={x,y};
  const source={x,y:y+118},bait={x:pass.x+pass.w/2,y:pass.y-45};
  const spawns=[{x:x-28,y:y+154},{x:x+28,y:y+154}];
  if([center,source,bait,...spawns].some(q=>LocationGeometry.blocked(6,q.x,q.y,15))||!clear(source,center)||!clear(center,bait)||spawns.some(q=>!clear(q,center)))return null;
  const candidates=[bait,source,{x:x-108,y},{x:x+108,y}].filter(q=>!LocationGeometry.blocked(6,q.x,q.y,15)&&clear(center,q));
  if(candidates.length<3)return null;
  return {x,y,source,bait,candidates,spawns,holders:[],started:false,done:false,label:""};
 }
 function createSites(west=false){
  // The original east route stays byte-for-byte identical. The western
  // repeat uses three specifically audited authored crypt cells, never
  // arbitrary/random positions or a near-cell fallback.
  const wanted=west?[[-2,-2],[-3,-1],[-3,-2]]:[[1,-1],[2,0],[2,1]],used=new Set(),out=[];
  for(const [i,[cx,cy]] of wanted.entries()){
   let s;
   for(const [a,b] of (west?[[cx,cy]]:[[cx,cy],[cx+1,cy],[cx,cy+1],[cx-1,cy],[cx,cy-1]])){const key=a+":"+b;if(used.has(key))continue;s=layout(a,b);if(s){used.add(key);break;}}
   if(!s)return null;
   s.label=["Склеп дозора","Гробница знаменосца","Усыпальница двойного обета"][i];s.need=i===2?2:1;out.push(s);
  }return out;
 }
 // Existing persisted living returns are the only route selector. A
 // failed or abandoned expedition cannot reroll the next corridor. Keep
 // the old layout if any western authored position becomes unavailable.
 function routePlan(){
  const clears=save.expeditionNecropolis?.clears;
  if(Number.isSafeInteger(clears)&&clears>0&&clears%2===1){
   const sites=createSites(true);if(sites)return {sites,west:true};
  }
  const sites=createSites();return sites?{sites,west:false}:null;
 }
 function bind(e,s,i,runId){e.expeditionId=runId;e.expeditionRole="ash-keeper";e.ashOath={index:i,runId,released:false};s.holders.push(e);}
 function current(e){return map===6&&e?.ashOath&&!e.dead&&Expedition.active()&&Expedition.snapshot()?.id===e.ashOath.runId&&Expedition.snapshot()?.phase==="lure";}
 function rejects(e){if(!current(e)||e.ashOath.released)return false;e.shieldFlash=.12;return true;}
 function lurePoint(s){
  const e=s.holders.find(o=>!o.dead&&!o.ashOath.released);
  if(!e)return s;
  const dx=e.x-s.x,dy=e.y-s.y,len=Math.hypot(dx,dy)||1;
  const alignment=q=>((q.x-s.x)*dx+(q.y-s.y)*dy)/(Math.hypot(q.x-s.x,q.y-s.y)*len||1);
  // If a real guard skirts the seal, the guide visibly moves to its opposite
  // side. This avoids soft-locks from flanking without steering the enemy.
  const prev=s.currentBait||s.bait;
  if(dist(e,s)>radius+12&&alignment(prev)>-.25)s.currentBait=s.candidates.slice().sort((a,b)=>alignment(a)-alignment(b)||dist(p,a)-dist(p,b))[0];
  return s.currentBait||s.bait;
 }
 function advance(s){
  for(const e of s.holders)if(current(e)&&!e.ashOath.released&&dist(e,s)<=radius&&!LocationGeometry.firstBlock(6,e.x,e.y,s.x-e.x,s.y-e.y,0)){
   e.ashOath.released=true;e.ashOath.releasedAt=time;particle(e.x,e.y,color,12);toast("ОБЕТ РАЗОМКНУТ · СТРАЖ УЯЗВИМ");GameEvents.emit("expedition:ash-oath-broken",{id:e.ashOath.runId,index:e.ashOath.index});
  }
  return s.started&&s.holders.length===s.need&&s.holders.every(e=>e.ashOath.released&&e.expeditionKilled&&e.dead);
 }
 function draw(s,active){
  // Original GRIMBORN carved grave marker designates the wake-up point,
  // always remains in the world before and after the oath.
  const sx=X(s.source.x),sy=Y(s.source.y);
  if(sx>-70&&sx<W+70&&sy>-70&&sy<H+70){EncounterPropArt.draw("grave",sx,sy+2,29,37);if(!s.started)glow(sx,sy-10,23,color,.08);}
  const x=X(s.x),y=Y(s.y);
  if(x>-100&&x<W+100&&y>-100&&y<H+100){
   c.save();c.globalAlpha=s.done?.36:active?.88:.50;c.strokeStyle=s.done?"#a8b99a":color;c.lineWidth=1.5;
   // Light follows the authored engraved seal, not a second collision zone.
   c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,b={x:x+Math.cos(a)*radius,y:y+Math.sin(a)*radius*.72};i?c.lineTo(b.x,b.y):c.moveTo(b.x,b.y);}c.closePath();c.stroke();c.restore();
   if(active&&!s.done)glow(x,y,38,color,.10+.035*Math.sin(time*5));
  }
  for(const e of s.holders){if(e.dead)continue;const ex=X(e.x),ey=Y(e.y);if(ex<-70||ex>W+70||ey<-70||ey>H+70)continue;const q=e.ashOath;
   c.save();c.translate(ex,ey);c.strokeStyle=q.released?"#b5c990":"#dfc393";c.lineWidth=1.5;c.globalAlpha=.91;
   // A narrow broken-chain crest over the real, opaque native enemy.
   for(const side of [-1,1]){c.beginPath();c.ellipse(side*(q.released?7:4),-46,5,3,side*.7,0,Math.PI*2);c.stroke();}
   if(!q.released){c.beginPath();c.moveTo(-2,-46);c.lineTo(2,-46);c.stroke();}
   c.restore();
  }
 }
 return Object.freeze({radius,color,layout,createSites,routePlan,bind,rejects,advance,draw,lurePoint});
})();
