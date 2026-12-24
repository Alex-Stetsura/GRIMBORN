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
 function atlasPoints(){return save.mapChart&&active()?points:[];}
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
   if(window.ForestLandmarks?.trail(q,x,y))continue;
   const r=q.size,a=(q.i%5-2)*.34;
   // Old dried edges and dark red pools. The strokes align to the trail
   // coordinates, including when the same stains are visible on the atlas.
   c.globalAlpha=.87;c.fillStyle="#2a171c";c.beginPath();c.ellipse(x,y,r+3,r*.46+2,a,0,Math.PI*2);c.fill();
   c.fillStyle="#74404a";c.beginPath();c.ellipse(x,y,r,r*.44,a,0,Math.PI*2);c.fill();
   c.fillStyle="#aa5660";c.beginPath();c.ellipse(x-r*.22,y-1,r*.48,r*.18,a,0,Math.PI*2);c.fill();
   c.globalAlpha=.9;c.fillStyle="#76313d";
   for(let j=0;j<3;j++){const v=(j+1)*3.1+q.i*.61,rad=r+4+j*2;c.beginPath();c.ellipse(x+Math.cos(v)*rad,y+Math.sin(v)*rad*.61,1.8-j*.25,1.1,a,0,Math.PI*2);c.fill();}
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
