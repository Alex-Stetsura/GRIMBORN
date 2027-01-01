// GRIMBORN | Rare golden roadside shrine. Run-local; no save fields.
// A cartographer can follow a surveyed shrine, but other players only find
// its real world prop. The reward and collection radius remain unchanged.
const GoldAltar=(()=>{
 const firstMinute=5,interval=2,lastMinute=29,chance=.09,spawnRadius=[230,300];
 const activationDuration=1.1;
 let spent=null;
 const clamp=v=>Math.max(0,Math.min(1,v));
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 function reset(){spent=null;}
 function activate(site){spent={x:site.x,y:site.y,at:time};GameEvents.emit("altar:activated",{x:site.x,y:site.y});}
 function activation(){return spent?{...spent,age:Math.max(0,time-spent.at)}:null;}
 function eligible(minute){return minute>=firstMinute&&minute<=lastMinute&&(minute-firstMinute)%interval===0;}
 function tick(){
  if(spent&&time-spent.at>=activationDuration-1e-8)reset();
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
 function drawSpent(){
  const a=activation();if(!a||a.age>=activationDuration)return false;
  const x=X(a.x),y=Y(a.y),t=a.age;
  if(x<-60||x>W+60||y<-40||y>H+65)return false;
  // Light releases from the offering bowl, then the actual spent shrine
  // dissolves. This is purely visual and no longer a collectible/marker.
  const fade=1-smooth((t-.52)/(.57)),flare=smooth(t/.12)*(1-smooth((t-.28)/.46));
  c.save();c.globalAlpha=fade;GoldAltarArt.draw(c,x,y);c.restore();
  if(flare>0){
   const by=y-44,gr=c.createRadialGradient(x,by,1,x,by,25+8*flare);gr.addColorStop(0,"#fff1c7d9");gr.addColorStop(.28,"#e8c27380");gr.addColorStop(1,"#bd7f2600");
   c.save();c.globalAlpha=flare;c.fillStyle=gr;c.fillRect(x-35,by-35,70,70);
   c.fillStyle="#fff2bd";c.beginPath();c.ellipse(x,by,3+flare*5,2+flare*2,0,0,Math.PI*2);c.fill();c.restore();
   glow(x,by,32+flare*20,"#ffca6c",flare*.8);
  }
  if(t<.48){let u=t/.48;c.save();c.globalAlpha=(1-u)*.62;c.strokeStyle="#d1a15c";c.lineWidth=1.2;c.beginPath();c.ellipse(x,y-2,18+u*13,5+u*6,0,0,Math.PI*2);c.stroke();c.restore();}
  return true;
 }
 function motes(){
  const a=activation();if(!a||a.age>=activationDuration)return [];
  const points=[];
  for(let i=0;i<7;i++){
   const delay=.12+i*.045,u=clamp((a.age-delay)/.53);if(a.age<delay||u>=1)continue;
   const s=smooth(u),bend=Math.sin(u*Math.PI),angle=i*2.39996323;
   // Recalculate the destination from the real moving hero every render.
   const sx=X(a.x)+Math.cos(angle)*9,sy=Y(a.y)-43+Math.sin(angle)*3;
   points.push({x:sx+(W/2-sx)*s+Math.cos(angle)*bend*19,y:sy+(H/2-17-sy)*s-14*bend+Math.sin(angle)*bend*8,alpha:Math.min(1,u*7)*(1-smooth((u-.8)/.2)),r:i%3===0?2.8:1.9});
  }
  return points;
 }
 function drawActivationMotes(){
  const pts=motes();if(!pts.length)return false;
  c.save();
  for(const q of pts){c.globalAlpha=q.alpha;c.fillStyle="#b87b32";c.beginPath();c.arc(q.x,q.y,q.r+1.6,0,Math.PI*2);c.fill();c.fillStyle="#ffe5a0";c.beginPath();c.moveTo(q.x,q.y-q.r);c.lineTo(q.x+q.r*.75,q.y);c.lineTo(q.x,q.y+q.r);c.lineTo(q.x-q.r*.75,q.y);c.closePath();c.fill();}
  c.restore();return true;
 }
 function draw(){
  const spentDrawn=drawSpent();
  if(!altar||altar.used)return spentDrawn;
  const x=X(altar.x),y=Y(altar.y);
  if(x<-26||x>W+26||y<-9||y>H+55)return spentDrawn;
  // Rendering only: no collision/hitbox expansion, no locator without map.
  GoldAltarArt.draw(c,x,y);
  glow(x,y-26,33,"#d9aa50",.35);
  return true;
 }
 GameEvents.on("run:beforeStart",reset);
 return Object.freeze({firstMinute,interval,lastMinute,chance,eligible,tick,marker,position,drawGuide,draw,activate,activation,activationDuration,reset,motes,drawActivationMotes,spawnRadius:Object.freeze(spawnRadius)});
})();
