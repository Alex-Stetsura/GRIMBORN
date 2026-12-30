// Final Necropolis only: two true sliding sarcophagi change firing cover and
// walkable passages. No HP modifier, no new mobs, no new reward transaction.
const NecropolisShift=(()=>{
 const speed=32,travel=56,warning=1.1,sep=91;
 const overlaps=(o,x,y,r)=>x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r;
 const rect=(o,dx,dy)=>({...o,x:o.x+dx,y:o.y+dy});
 const center=o=>({x:o.x+o.w/2,y:o.y+o.h/2});
 const touch=(a,b,pad=0)=>a.x<b.x+b.w+pad&&a.x+a.w>b.x-pad&&a.y<b.y+b.h+pad&&a.y+a.h>b.y-pad;
 const active=()=>{const q=typeof RegionalGuardianPhases==="undefined"?null:RegionalGuardianPhases.active();return q?.kind==="necropolis"&&q.crypt?q.crypt:null;};
 const obstacles=()=>active()?.blocks||[];
 const radius=e=>e===p?12:e.big?24:11;
 const ground=e=>!e.dead&&(e===p||!enemyFlies(e));
 const bodyClear=o=>!overlaps(o,p.x,p.y,14)&&!enemies.some(e=>ground(e)&&overlaps(o,e.x,e.y,radius(e)+2));
 const point=(at,axis,a,b)=>axis==="x"?{x:at.x+a,y:at.y+b}:{x:at.x+b,y:at.y+a};
 function clearLine(a,b,r=12){return !LocationGeometry.firstBlock(6,a.x,a.y,b.x-a.x,b.y-a.y,r);}
 function inArena(o,ar,pad=0){
  return [o.x-pad,o.x+o.w+pad].every(x=>[o.y-pad,o.y+o.h+pad].every(y=>Math.hypot(x-ar.x,y-ar.y)<ar.radius-6));
 }
 function swept(o,axis,shift){return axis==="x"?{...o,x:Math.min(o.x,o.x+shift),w:o.w+Math.abs(shift)}:{...o,y:Math.min(o.y,o.y+shift),h:o.h+Math.abs(shift)};}
 function terrainClear(o,pad){
  return !LocationGeometry.query(6,o.x-pad,o.y-pad,o.x+o.w+pad,o.y+o.h+pad).some(b=>touch(o,b,pad));
 }
 function corridor(at,axis,a,ar){
  const first=point(at,axis,a,-66),last=point(at,axis,a,66);
  return [first,last].every(pt=>Math.hypot(pt.x-ar.x,pt.y-ar.y)<ar.radius-20&&!LocationGeometry.blocked(6,pt.x,pt.y,12))&&clearLine(first,last)?{first,last}:null;
 }
 function plan(e){
  const ar=GuardianArena.snapshot(),dx=p.x-e.x,dy=p.y-e.y,base=Math.atan2(dy,dx);
  const preferred=Math.abs(dy)>=Math.abs(dx)?"x":"y";
  const middle={x:e.x+dx*.5,y:e.y+dy*.5},choices=[middle,{x:ar.x,y:ar.y}];
  for(const distance of [80,140,200,260])for(let i=0;i<16;i++){
   const a=base+i*Math.PI/8;choices.push({x:middle.x+Math.cos(a)*distance,y:middle.y+Math.sin(a)*distance});
  }
  for(const at of choices)for(const axis of [preferred,preferred==="x"?"y":"x"])for(const sign of [-1,1]){
   const w=66,h=36,shift=sign*travel;
   const blocks=[-sep,sep].map((distance,k)=>{const a=point(at,axis,distance,0);return {id:"royalSlide"+k,kind:"sarcophagus",map:6,solid:true,movingCrypt:true,variant:k,w,h,x:a.x-w/2,y:a.y-h/2,originX:a.x-w/2,originY:a.y-h/2};});
   if(!blocks.every(b=>bodyClear(b)&&terrainClear(swept(b,axis,shift),16)&&inArena(swept(b,axis,shift),ar,24)))continue;
   const corridors=[corridor(at,axis,0,ar),corridor(at,axis,shift,ar)];
   // Independent walls may halt before an occupied road. Even the worst
   // asymmetric position leaves a 60-unit central aperture (24-unit hero).
   // Check its entire swept central walking band and a real outer detour.
   const cross=[corridor(at,axis,shift/2,ar),corridor(at,axis,sign*(sep+33+travel+25),ar),corridor(at,axis,-sign*(sep+33+25),ar)];
   if(!corridors.every(Boolean)||!cross[0]||!cross.slice(1).some(Boolean))continue;
   return {at,axis,shift,blocks,corridors,cross,ready:time+warning,stage:"warning",returnAt:null,moved:0,turns:0};
  }
  return null; // No phasing through existing terrain just to force a spectacle.
 }
 function segmentHits(o,a,b,r){
  let lo=0,hi=1;
  for(const [v,d,min,max] of [[a.x,b.x-a.x,o.x-r,o.x+o.w+r],[a.y,b.y-a.y,o.y-r,o.y+o.h+r]]){
   if(Math.abs(d)<1e-8){if(v<=min||v>=max)return false;continue;}
   const l=(min-v)/d,h=(max-v)/d;lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));if(lo>=hi)return false;
  }
  return lo<1&&hi>0;
 }
 function moveBlock(q,b,dt,target){
  const coordinate=q.axis==="x"?"x":"y",origin=coordinate==="x"?b.originX:b.originY;
  const delta=target-(b[coordinate]-origin),step=Math.sign(delta)*Math.min(Math.abs(delta),speed*dt);
  if(Math.abs(step)<1e-6)return true;
  const dx=q.axis==="x"?step:0,dy=q.axis==="y"?step:0,next=rect(b,dx,dy);
  // A sarcophagus can never crush, move or teleport the player.
  if(overlaps(next,p.x,p.y,12.05)||enemies.some(e=>ground(e)&&e.big&&overlaps(next,e.x,e.y,24.05)))return false;
  const king=guardianRun.enemy,safe=king?.royalMarch?.locked&&king.royalMarch.safe;
  // A locked native safe route must not be closed under an already visible
  // attack warning. A promised ritual emergence likewise stays unobstructed.
  if((king.warn>0||king.specialActive>0)&&safe&&clearLine(p,safe,12)&&segmentHits(next,p,safe,12))return false;
  if(king.royalTombs?.some(t=>overlaps(next,t.x,t.y,14)))return false;
  const push=[];
  for(const mob of enemies)if(ground(mob)&&!mob.big&&overlaps(next,mob.x,mob.y,11.05)){
   // Normal bodies move the tiny actual swept distance out of the way, but
   // only through a free segment, never through an obstacle or another tomb.
   const r=11.15,mx=q.axis==="x"?(step>0?next.x+next.w+r:next.x-r):mob.x,my=q.axis==="y"?(step>0?next.y+next.h+r:next.y-r):mob.y;
   if(Math.hypot(mx-mob.x,my-mob.y)>Math.abs(step)+.35||LocationGeometry.blocked(6,mx,my,11)||LocationGeometry.firstBlock(6,mob.x,mob.y,mx-mob.x,my-mob.y,11))return false;
   push.push({mob,mx,my});
  }
  for(const v of push){v.mob.x=v.mx;v.mob.y=v.my;}
  b.x=next.x;b.y=next.y;q.moved+=Math.abs(step);
  return Math.abs(delta)<=speed*dt+1e-6;
 }
 function advance(q,dt){
  if(!q||!Number.isFinite(dt)||dt<=0)return;
  if(q.stage==="warning"){if(time>=q.ready)q.stage="slide";else return;}
  if(q.stage==="pause"){if(time<q.returnAt)return;q.stage="reverseWarning";q.ready=time+warning;return;}
  if(q.stage==="reverseWarning"){if(time<q.ready)return;q.stage="return";}
  if(q.stage!=="slide"&&q.stage!=="return")return;
  const outward=q.stage==="slide",target=outward?q.shift:0,finished=q.blocks.map(b=>moveBlock(q,b,dt,target)).every(Boolean);
  if(finished){q.turns++;if(outward){q.stage="pause";q.returnAt=time+1.6;}else q.stage="settled";}
 }
 function status(q,sec){
  if(!q)return "ГРОБНИЦЫ · ПУТЬ СВОБОДЕН";
  return "СДВИГ ГРОБНИЦ · "+({warning:"ПРЕДУПРЕЖДЕНИЕ",slide:"ДВИЖЕНИЕ",pause:"НОВЫЙ ПРОХОД",reverseWarning:"ОБРАТНЫЙ СДВИГ",return:"ДВИЖЕНИЕ",settled:"ПРОХОД ОТКРЫТ"}[q.stage]||"")+" · "+sec+"с";
 }
 function draw(q){
  if(!q)return;const reversing=q.stage==="return"||q.stage==="reverseWarning",warn=q.stage==="warning"||q.stage==="reverseWarning";
  for(const b of q.blocks){
   const initial={...b,x:b.originX,y:b.originY},rail=swept(initial,q.axis,q.shift),x=X(rail.x),y=Y(rail.y),w=rail.w,h=rail.h*.72;
   c.save();c.globalAlpha=.78;
   // Recessed stone tracks and brass runners, actual swept volume only.
   c.fillStyle="#2c2922aa";c.fillRect(x,y,w,h);c.lineWidth=1.4;c.strokeStyle="#665749";c.strokeRect(x+.6,y+.6,w-1.2,h-1.2);
   if(q.axis==="x"){for(const k of [.20,.80]){const yy=y+h*k;c.strokeStyle="#382f26";c.lineWidth=3.4;c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy);c.stroke();c.strokeStyle="#ad8e5e";c.lineWidth=.85;c.stroke();}}
   else for(const k of [.20,.80]){const xx=x+w*k;c.strokeStyle="#392f28";c.lineWidth=3.4;c.beginPath();c.moveTo(xx,y);c.lineTo(xx,y+h);c.stroke();c.strokeStyle="#ad8e5e";c.lineWidth=.85;c.stroke();}
   const end={...initial,x:initial.x+(q.axis==="x"&&!reversing?q.shift:0),y:initial.y+(q.axis==="y"&&!reversing?q.shift:0)};
   if(warn){c.globalAlpha=.55+.23*Math.sin(time*8);c.strokeStyle="#f1d49a";c.lineWidth=1.6;c.setLineDash?.([5,4]);c.strokeRect(X(end.x),Y(end.y),end.w,end.h*.72);c.setLineDash?.([]);}
   c.restore();
   // Use the existing authored 256px volumetric Necropolis atlas, with
   // just the sarcophagus (not the neighbouring obelisk). Ground footprint
   // matches the solid 66×36 native rectangle; the lid extends upward.
   const art=ArenaStageArt.sprite(6);
   if(art){const sx=Math.round(art.width*.29),sy=Math.round(art.height*.17),sw=art.width-sx,sh=art.height-sy,dw=b.w+10,dh=dw*sh/sw,base=Y(b.y+b.h)+3,left=X(b.x)-5;
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
    c.fillStyle="#15121782";c.beginPath();c.ellipse(X(b.x+b.w/2),base-3,dw*.48,8,0,0,Math.PI*2);c.fill();
    c.drawImage(art,sx,sy,sw,sh,left,base-dh,dw,dh);c.restore();
   }else LocationVisuals.draw(b);

  }
 }
 function label(q,tag){
  if(!q)return;
  const offset=q.blocks.reduce((sum,b)=>sum+(q.axis==="x"?b.x-b.originX:b.y-b.originY),0)/q.blocks.length;
  tag(point(q.at,q.axis,offset,0),"ПРОХОД","#e8d2a4",9);
 }
 return Object.freeze({plan,advance,draw,label,status,obstacles,active,speed,travel,warning});
})();
