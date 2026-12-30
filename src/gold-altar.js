// GRIMBORN | Rare golden roadside shrine. Run-local; no save fields.
// A cartographer can follow a surveyed shrine, but other players only find
// its real world prop. The reward and collection radius remain unchanged.
const GoldAltar=(()=>{
 const firstMinute=5,interval=2,lastMinute=29,chance=.09,spawnRadius=[230,300];
 function eligible(minute){return minute>=firstMinute&&minute<=lastMinute&&(minute-firstMinute)%interval===0;}
 function tick(){
  if(Expedition.active())return;
  const minute=Math.floor((time+1e-8)/60);
  if(minute<=altarRollMinute)return;
  altarRollMinute=minute;
  if(minute<=0||altar)return;
  // Preserve the old clock's single random draw on each fresh unoccupied
  // minute. Only the spaced windows are now eligible to create a shrine.
  const roll=Math.random();
  if(!eligible(minute)||roll>=chance)return;
  const angle=rnd(0,Math.PI*2),radius=rnd(...spawnRadius),q=LocationGeometry.free(map,p.x+Math.cos(angle)*radius,p.y+Math.sin(angle)*radius,30);
  altar={x:q.x,y:q.y,used:false};
  if(save.mapChart)toast("НА КАРТЕ ОТМЕЧЕН ЗОЛОТОЙ АЛТАРЬ");
 }
 function marker(){
  return save.mapChart&&altar&&!altar.used?{x:altar.x,y:altar.y,color:"#efc46d",symbol:"✦",name:"Золотой алтарь",track:true}:null;
 }
 function position(){
  const m=marker();if(state!=="play"||!m)return null;
  const x=X(m.x),y=Y(m.y);
  // Don't cover the actual on-screen prop with guidance.
  if(x>=-25&&x<=W+25&&y>=-8&&y<=H+55)return null;
  const dx=x-W/2,dy=y-H/2,n=Math.hypot(dx,dy);if(!n)return null;
  const side=Math.min(24,W*.08),top=Math.min(90,H*.25),bottom=Math.min(112,H*.28);
  const k=Math.min(Math.max(1,W/2-side)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-(dy<0?top:bottom))/Math.max(1,Math.abs(dy)));
  return {x:Math.max(side,Math.min(W-side,W/2+dx*k)),y:Math.max(top,Math.min(H-bottom,H/2+dy*k)),angle:Math.atan2(dy,dx)};
 }
 function drawGuide(){
  const a=position();if(!a)return false;
  c.save();c.translate(a.x,a.y);
  c.fillStyle="#130f10d9";c.strokeStyle="#b19050";c.lineWidth=1.2;
  c.beginPath();c.arc(0,0,10,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle="#f1ca77";c.beginPath();c.moveTo(0,-6);c.lineTo(1.7,-1.7);c.lineTo(6,0);c.lineTo(1.7,1.7);c.lineTo(0,6);c.lineTo(-1.7,1.7);c.lineTo(-6,0);c.lineTo(-1.7,-1.7);c.closePath();c.fill();
  c.rotate(a.angle);c.fillStyle="#f1ca77";c.strokeStyle="#4a321d";c.lineWidth=.9;
  c.beginPath();c.moveTo(16,0);c.lineTo(9,-4);c.lineTo(9,4);c.closePath();c.fill();c.stroke();c.restore();
  return true;
 }
 function draw(){
  if(!altar||altar.used)return false;
  const x=X(altar.x),y=Y(altar.y);
  if(x<-26||x>W+26||y<-9||y>H+55)return false;
  // Rendering only: no collision/hitbox expansion, no locator without map.
  GoldAltarArt.draw(c,x,y);
  glow(x,y-26,33,"#d9aa50",.35);
  return true;
 }
 return Object.freeze({firstMinute,interval,lastMinute,chance,eligible,tick,marker,position,drawGuide,draw,spawnRadius:Object.freeze(spawnRadius)});
})();
