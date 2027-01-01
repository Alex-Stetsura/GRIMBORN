// GRIMBORN | actual, deterministic clue geometry shared by world and purchased atlas.
// The existing encounter lies on the clear east-west road of maps 0–2.
// No new saved fields, random state, loot, or combat behavior.
const MorbiusTrail=(()=>{
 const color="#eb7a88";
 const offsets=Object.freeze([
  [2480,18,4],[2338,-15,3],[2190,-42,5],[2032,-26,4],
  [1876,9,5],[1728,40,4],[1570,24,6],[1424,-11,5],
  [1288,-44,5],[1148,-32,7],[1010,7,5],[877,37,6],
  [735,52,5],[604,22,8],[482,-15,6],[368,-37,7],
  [263,-22,8],[168,8,7],[96,22,8],[46,12,8]
 ].map(Object.freeze));
 const points=Object.freeze(offsets.map(([dx,dy,size],i)=>Object.freeze({
  x:morbiusPoint.x+dx,y:morbiusPoint.y+dy,size,i
 })));
 function active(mapId=map){return mapId>=0&&mapId<=2&&!morbiusEncounterDone&&!morbiusFight&&!save.morbiusHero;}
 // Only the atlas indication closes at the actual duel admission cutoff.
 // Keep authored physical stains and all world/encounter logic unchanged.
 function atlasPoints(){return save.mapChart&&active()&&!guardianRun.spawned?points:[];}
 // The travel cue points to the closest genuine stain, then advances toward
 // the next stain while the player follows it. Never pins the boss itself.
 function lead(player,route=atlasPoints()){
  if(!route.length||!player)return null;
  let at=0,best=Infinity;
  for(let i=0;i<route.length;i++){
   const q=route[i],d=(q.x-player.x)**2+(q.y-player.y)**2;
   if(d<best){best=d;at=i;}
  }
  if(best<105**2&&at<route.length-1)at++;
  return route[at];
 }
 function drawWorld(){
  if(!active()||!p||Math.abs(p.y-morbiusPoint.y)>H/.72/2+130||
   p.x<morbiusPoint.x-W/2-70||p.x>points[0].x+W/2+70)return;
  c.save();
  for(const q of points){
   const x=X(q.x),y=Y(q.y);if(x<-24||x>W+24||y<-24||y>H+24)continue;
   const r=q.size,a=(q.i%5-2)*.34;
   // Separate absorbed droplets and a thin dragged streak, not a
   // raised shiny capsule. The old clue index fixes the irregular silhouette:
   // no RNG, moving highlight, shadow, hitbox, pickup or route change.
   c.save();c.translate(x,y);c.rotate(a);
   function drop(dx,dy,rr,k,color){
    c.fillStyle=color;c.beginPath();for(let j=0;j<8;j++){
     const v=j*Math.PI/4,f=1+.22*Math.sin(q.i*2.7+j*1.77+k),px=dx+Math.cos(v)*rr*f,py=dy+Math.sin(v)*rr*.68*f;
     if(!j)c.moveTo(px,py);else c.lineTo(px,py);
    }c.closePath();c.fill();
   }
   c.globalAlpha=.88;
   // One flat rubbed-in stroke with torn edges and a narrow dragged tail.
   c.fillStyle="#2a171c";c.beginPath();
   c.moveTo(-r*1.12,-r*.10);c.lineTo(-r*.62,-r*.19);c.lineTo(-r*.30,-r*.40);c.lineTo(r*.12,-r*.24);
   c.lineTo(r*.46,-r*.17);c.lineTo(r*.80,r*.07);c.lineTo(r*.32,r*.12);c.lineTo(-r*.04,r*.34);
   c.lineTo(-r*.28,r*.13);c.lineTo(-r*.71,r*.09);c.closePath();c.fill();
   c.fillStyle="#843841";c.beginPath();
   c.moveTo(-r*1.02,-r*.08);c.lineTo(-r*.55,-r*.10);c.lineTo(-r*.23,-r*.30);c.lineTo(r*.15,-r*.14);
   c.lineTo(r*.63,r*.02);c.lineTo(r*.24,r*.08);c.lineTo(-r*.06,r*.24);c.lineTo(-r*.38,r*.06);
   c.closePath();c.fill();
   // Disconnected matte crimson drops are the readable clue; no second rim
   // or bright centered oval that could be mistaken for a flying object.
   for(let j=0;j<5;j++){
    const v=j*2.399+q.i*.61,rad=r*(.67+j*.17),dx=Math.cos(v)*rad,dy=Math.sin(v)*rad*.58;
    drop(dx,dy,Math.max(1.0,r*(.27-(j%3)*.035)),j,j===0?"#9b4850":"#81343d");
   }
   c.restore();
  }
  c.restore();
 }
 function drawAtlas(ctx,route,toX,toY,visible,large){
  if(route.length<2)return;
  ctx.save();
  ctx.strokeStyle="#c84e626e";ctx.lineWidth=large?1.7:1.1;ctx.lineJoin="round";ctx.lineCap="round";
  ctx.setLineDash([2,4]);ctx.beginPath();
  ctx.moveTo(toX(route[0].x),toY(route[0].y));
  for(let i=1;i<route.length;i++)ctx.lineTo(toX(route[i].x),toY(route[i].y));
  ctx.stroke();ctx.setLineDash([]);
  let prevX=Infinity,prevY=Infinity;
  for(const q of route){
   const x=toX(q.x),y=toY(q.y);
   if(!visible(x,y,-5)||Math.hypot(x-prevX,y-prevY)<(large?4:3))continue;
   prevX=x;prevY=y;
   const r=large?2.45:1.7;
   ctx.fillStyle="#3e1723";ctx.beginPath();ctx.arc(x,y,r+1.1,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r-1);ctx.quadraticCurveTo(x+r*1.3,y,x+r,y+r*.25);ctx.arc(x,y+r*.25,r,0,Math.PI);ctx.quadraticCurveTo(x-r*1.3,y,x,y-r-1);ctx.fill();
  }
  ctx.restore();
 }
 return Object.freeze({color,points,active,atlasPoints,lead,drawWorld,drawAtlas});
})();
