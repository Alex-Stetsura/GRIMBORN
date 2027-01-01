// GRIMBORN | renderer
function drawMorbiusArena(){
 const x=X(morbiusPoint.x),y=Y(morbiusPoint.y),rx=morbiusArenaRadius,ry=rx*.72,phase=boss?.phase||1,col=MorbiusDuel.phases[phase-1].color;
 c.save();
 // Crypt pavement, circular stone boundary and eight raised gothic lanterns.
 c.fillStyle="#221d28";c.globalAlpha=.88;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
 c.globalAlpha=.68;c.strokeStyle="#49313c";c.lineWidth=1.5;
 for(let j=1;j<=4;j++){c.beginPath();c.ellipse(x,y,rx*j/5,ry*j/5,0,0,Math.PI*2);c.stroke();}
 for(let j=0;j<12;j++){const a=j*Math.PI/6;c.beginPath();c.moveTo(x+Math.cos(a)*rx*.18,y+Math.sin(a)*ry*.18);c.lineTo(x+Math.cos(a)*rx*.83,y+Math.sin(a)*ry*.83);c.stroke();}
 c.globalAlpha=.42;c.strokeStyle="#78545e";c.lineWidth=2;
 c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4;const tx=x+Math.cos(a)*rx*.54,ty=y+Math.sin(a)*ry*.54;if(j===0)c.moveTo(tx,ty);else c.lineTo(tx,ty);}c.closePath();c.stroke();
 c.globalAlpha=1;c.beginPath();c.ellipse(x,y,rx+7,ry+5,0,0,Math.PI*2);c.strokeStyle="#100f16";c.lineWidth=45;c.stroke();
 c.beginPath();c.ellipse(x,y-8,rx,ry,0,0,Math.PI*2);c.strokeStyle="#403643";c.lineWidth=31;c.stroke();
 c.beginPath();c.ellipse(x,y-12,rx,ry,0,0,Math.PI*2);c.strokeStyle="#80737a";c.lineWidth=5;c.stroke();
 c.beginPath();c.ellipse(x,y+5,rx-6,ry-4,0,0,Math.PI*2);c.strokeStyle="#1c171f";c.lineWidth=7;c.stroke();
 for(let i=0;i<36;i++){const a=i*Math.PI*2/36,px=x+Math.cos(a)*rx,py=y-8+Math.sin(a)*ry;if(px<-45||px>W+45||py<-60||py>H+55)continue;c.save();c.translate(px,py);c.rotate(a);c.strokeStyle="#29252d";c.lineWidth=3;c.beginPath();c.moveTo(0,-15);c.lineTo(0,15);c.stroke();c.restore();}
 for(let i=0;i<8;i++){const a=i*Math.PI/4,px=x+Math.cos(a)*rx,py=y+Math.sin(a)*ry;
  if(px<-55||px>W+55||py<-80||py>H+55)continue;
  c.fillStyle="#151119";c.fillRect(px-9,py-36,18,40);c.fillStyle="#54424d";c.fillRect(px-7,py-34,14,34);c.fillStyle="#30242e";c.fillRect(px-4,py-31,8,26);c.fillStyle="#9f7983";c.fillRect(px-11,py-38,22,4);c.fillStyle="#3b2b36";c.fillRect(px-9,py-42,18,4);
  // Flickering flame, detail stays bounded on mobile. Stone pillars are all
  // outside the playable footprint, not hidden obstacles.
  c.globalAlpha=.88+.08*Math.sin(anim*5+i);c.fillStyle=col;c.beginPath();c.moveTo(px,py-49-2*Math.sin(anim*7+i));c.lineTo(px+4,py-42);c.lineTo(px,py-39);c.lineTo(px-4,py-42);c.closePath();c.fill();c.globalAlpha=1;glow(px,py-40,25,col);
 }
 // Inner boundary corresponds to the player's center limit. Thin warm stone
 // edging is intentionally different from red active danger indicators.
 c.strokeStyle="#c7a6a0";c.globalAlpha=.56;c.lineWidth=1;c.setLineDash([6,7]);c.beginPath();c.ellipse(x,y,rx-28,(rx-28)*.72,0,0,Math.PI*2);c.stroke();c.setLineDash([]);
 c.restore();
}
function drawMorbiusScene(){
 const x=X(morbiusPoint.x),y=Y(morbiusPoint.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
 // The old blocky placeholder was unrelated to the authored playable
 // Morbius. Use the existing 160px menu/idle pose: it is always available
 // even on a fresh save where the full locked hero motion pack is not loaded.
 // No walk-cycle playback or change to the duel site/trigger coordinates.
 c.save();c.globalAlpha=.95;c.fillStyle="#120d15";c.beginPath();c.ellipse(x-9,y+8,17,5,-.15,0,Math.PI*2);c.fill();
 rect(x-22,y+4,25,5,"#33252b");rect(x-17,y+1,17,4,"#604044");
 c.globalAlpha=1;c.fillStyle="#09070d99";c.beginPath();c.ellipse(x+12,y,10,3.8,-.12,0,Math.PI*2);c.fill();
 const sprite=window.HeroMotion?.thumbnail(3);
 if(sprite){const size=42;c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
  c.drawImage(sprite,x+12-size/2,y-size+3,size,size);}
 c.restore();glow(x+12,y-27,34,"#a93c6b");
}
// Telegraphs use locked combat coordinates, flattened consistently with the game's camera.
function dangerColor(e){return e.specialColor||"#ff514d";}
// A stable two-tone edge keeps a telegraph legible over dark or bright floors.
// Draw the exact existing collision path: no extra hazard area. Future beats
// use broken outlines and a faint wash; active impacts use a solid bright edge.
function bossZoneSurface(col,alpha,progress,impact,active,fade,committed=false){
 c.fillStyle=col;
 c.globalAlpha=active?.48*fade:impact?.065:.095+progress*.105;
 c.fill();
 c.setLineDash(active||committed&&!impact?[]:impact?[3,5]:[6,3]);
 c.lineWidth=active?4.4:3.7;c.strokeStyle="#171219";
 c.globalAlpha=active?.88*fade:.80;c.stroke();
 c.lineWidth=active?2.8:1.9;c.strokeStyle=active?"#fff0d4":col;
 c.globalAlpha=active?.96*fade:impact?.58:.76+.20*clamp(alpha,0,1);
 c.stroke();c.setLineDash([]);
}
function drawRecurringPressureHint(e){
 if(!(e.warn>0)||!recurringPressureKind(e))return;
 const x=X(e.specialOX),y=Y(e.specialOY);if(x>=-22&&x<=W+22&&y>=-22&&y<=H+22)return;
 const dx=x-W/2,dy=y-H/2,ang=Math.atan2(dy,dx),f=Math.min((W/2-24)/Math.max(1,Math.abs(dx)),(H/2-65)/Math.max(1,Math.abs(dy)));
 const px=W/2+dx*f,py=H/2+dy*f;
 c.save();c.translate(px,py);c.rotate(ang);c.fillStyle="#211820";c.beginPath();c.moveTo(15,0);c.lineTo(-8,-9);c.lineTo(-8,9);c.closePath();c.fill();c.strokeStyle=e.specialColor;c.lineWidth=2;c.stroke();c.restore();
 c.save();c.font="bold 9px monospace";c.textAlign="center";c.fillStyle="#f3e8d8";c.fillText(e.specialKind==="gargoyleIntercept"?"ПИКЕ":e.specialKind==="acidColossusTrack"?"КИСЛОТА":e.specialKind==="emberFront"?"ПЕПЕЛ":e.specialKind==="boneMuster"?"СТРАЖА":(e.specialKind==="pursuitCharge"||e.specialKind==="cryptChariotIntercept")?"ТАРАН":e.specialKind==="abyssKnightIntercept"?"ШАГ":e.specialKind==="abyssEyeIntercept"?"ЛУЧ":e.specialKind==="interceptSigils"?"ПЕЧАТИ":e.specialKind==="spiritCrossing"||e.specialKind==="interceptSpirits"?"ДУШИ":"ЗАЛП",clamp(px,30,W-30),py+19);c.restore();
}
function bossSpecialShape(e,alpha,impact=false){
 const zones=e.specialZones||[],col=dangerColor(e),kind=e.specialKind;
 if(e.latePursuit){
  const q=e.latePursuit,progress=1-clamp(e.warn/(e.warnMax||1),0,1);c.save();c.translate(X(0),Y(0));c.scale(1,.72);
  function path(z,active,guide=false){c.save();c.translate(z.x,z.y);c.rotate(z.a);c.beginPath();c.moveTo(0,z.w);c.lineTo(z.len,z.w);c.arc(z.len,0,z.w,Math.PI/2,-Math.PI/2,true);c.lineTo(0,-z.w);c.arc(0,0,z.w,-Math.PI/2,Math.PI/2,true);c.closePath();if(guide){c.strokeStyle=col;c.lineWidth=1;c.globalAlpha=.35;c.setLineDash([5,6]);c.stroke();c.setLineDash([]);}else bossZoneSurface(col,alpha,progress,impact,active,1,q.locked);c.restore();}
  if(!impact||kind==="abyssEyeIntercept"){for(const z of zones)path(z,impact&&e.specialElapsed>=z.t);}
  else{for(const z of zones)if(e.specialElapsed<=z.t+z.d)path(z,false,true);const width=zones[0]?.w||18;for(const {a,b} of q.lastSegments||[]){path({x:a.x,y:a.y,a:Math.atan2(b.y-a.y,b.x-a.x),len:dist(a,b),w:width},true);}}
  c.restore();return;
 }

 if(kind==="gargoyleIntercept"&&e.gargoyleIntercept){
  const q=e.gargoyleIntercept,zone=zones[0],x=X(q.tx),y=Y(q.ty),active=impact&&e.specialElapsed>=zone.t;
  c.save();
  // Thin wing path is guidance only; the stone landing ring is the sole
  // damage footprint. Its color becomes solid on the immutable lock.
  if(!impact){c.strokeStyle="#c7dce0";c.lineWidth=1.5;c.globalAlpha=.72;c.setLineDash([6,6]);c.beginPath();c.moveTo(X(q.ox),Y(q.oy));c.quadraticCurveTo(X(q.cx),Y(q.cy),x,y);c.stroke();c.setLineDash([]);}
  c.globalAlpha=active?.60:.20;c.fillStyle=active?"#e6c6a0":"#b9d1db";c.beginPath();c.ellipse(x,y,zone.r,zone.r*.72,0,0,Math.PI*2);c.fill();
  c.globalAlpha=.95;c.strokeStyle=active?"#fff0c1":q.locked?"#f7ddb7":"#c7dee5";c.lineWidth=active?3:2;c.setLineDash(q.locked?[]:[4,4]);c.stroke();c.setLineDash([]);
  c.globalAlpha=.92;c.fillStyle="#f1dfbf";c.font="bold 9px monospace";c.textAlign="center";c.fillText("ПИКЕ",x,y-24);
  if(active){c.globalAlpha=.8;c.strokeStyle="#f1e4d3";c.lineWidth=2;for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(x+Math.cos(a)*10,y+Math.sin(a)*7);c.lineTo(x+Math.cos(a)*zone.r,y+Math.sin(a)*zone.r*.72);c.stroke();}}
  c.restore();return;
 }
 if(kind==="acidColossusTrack"){
  const t=e.specialElapsed||0,locked=e.acidTrack?.locked;
  for(const q of zones){if(impact&&q.fired)continue;
   const x=X(q.x),y=Y(q.y);c.save();c.globalAlpha=.25;c.fillStyle="#82be48";c.beginPath();c.ellipse(x,y,q.r,q.r*.72,0,0,Math.PI*2);c.fill();
   c.globalAlpha=locked?.95:.70;c.strokeStyle=locked?"#e0ffab":"#b9ec79";c.lineWidth=2;c.setLineDash(locked?[]:[4,4]);c.stroke();c.setLineDash([]);
   c.globalAlpha=.7;c.fillStyle="#d6fa9b";c.beginPath();c.ellipse(x,y-8-4*Math.sin(anim*4+q.acidBeat),4,6,0,0,Math.PI*2);c.fill();
   c.font="bold 9px monospace";c.textAlign="center";c.fillText(String(q.acidBeat+1),x,y+3);c.restore();
  }return;
 }
 if(kind==="guardianCaveFall"&&e.caveFall){
  const q=e.caveFall,elapsed=e.specialElapsed||0,progress=1-clamp(e.warn/(e.warnMax||1),0,1);
  c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
  for(const z of zones){
   const active=impact&&elapsed>=z.t&&elapsed<=z.t+z.d;
   if(impact&&!active&&elapsed>z.t+z.d)continue;
   c.beginPath();const co=Math.cos(z.a||0),si=Math.sin(z.a||0),nx=-si*(z.w||0),ny=co*(z.w||0);
   if(z.shape==="disc")c.arc(z.x,z.y,z.r,0,Math.PI*2);
   else{const tx=z.x+co*z.len,ty=z.y+si*z.len;c.moveTo(z.x+nx,z.y+ny);c.lineTo(tx+nx,ty+ny);c.lineTo(tx-nx,ty-ny);c.lineTo(z.x-nx,z.y-ny);c.closePath();}
   const f=active?clamp((elapsed-z.t)/z.d,0,1):0;
   bossZoneSurface("#b6c4a4",alpha,progress,impact,active,1-f*.4,q.locked);
   // Faceted stalactites move down towards the fixed landing marks.
   const count=z.shape==="disc"?3:Math.max(1,Math.ceil(z.len/24));
   for(let i=0;i<count;i++){
    const u=z.shape==="disc"?0:(i+.5)*z.len/count,x=z.x+co*u+(z.shape==="disc"?(i-1)*11:0),y=z.y+si*u;
    const h=active?Math.max(4,48*(1-f)):24+10*(1-progress);
    c.globalAlpha=active?.92:.65;
    c.strokeStyle="#b7c8b7";c.lineWidth=1.5;
    c.beginPath();c.moveTo(x,y-h-10);c.lineTo(x,y-h+5);c.stroke();
    c.fillStyle="#778477";c.beginPath();c.moveTo(x-7,y-h-1);c.lineTo(x+2,y-h-5);c.lineTo(x+7,y-h-1);c.lineTo(x+1,y-h+12);c.closePath();c.fill();
    c.fillStyle="#d6ddd1";c.beginPath();c.moveTo(x-7,y-h-1);c.lineTo(x+2,y-h-5);c.lineTo(x+1,y-h+12);c.closePath();c.fill();
   }
  }
  if(!impact&&q.locked&&q.safe){
   const at=q.safe;c.globalAlpha=.95;c.lineWidth=2;c.strokeStyle="#e0f2c8";
   c.beginPath();c.arc(at.x,at.y,8,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(at.x-4,at.y);c.lineTo(at.x-1,at.y+4);c.lineTo(at.x+6,at.y-6);c.stroke();
  }
  c.restore();return;
 }
 if(kind==="guardianVillageRift"&&e.villageRift){
  const r=e.villageRift,elapsed=e.specialElapsed||0,progress=1-clamp(e.warn/(e.warnMax||1),0,1);
  c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
  for(const q of zones){
   const active=impact&&elapsed>=q.t&&elapsed<=q.t+q.d;
   if(impact&&!active&&elapsed>q.t+q.d)continue;
   c.save();c.translate(q.x,q.y);c.rotate(q.a);
   c.beginPath();c.rect(0,-q.w,q.len,q.w*2);
   bossZoneSurface("#d16b68",alpha,progress,impact,active,.93,r.locked);
   c.clip();c.lineWidth=active?5:3;c.globalAlpha=active?.98:.75;c.strokeStyle="#29151a";c.beginPath();c.moveTo(0,0);
   const count=Math.max(2,Math.ceil(q.len/17));
   for(let j=1;j<=count;j++)c.lineTo(q.len*j/count,j===count?0:Math.sin(j*2.7+q.riftBeat)*q.w*.53);
   c.stroke();c.lineWidth=active?2:1;c.strokeStyle=active?"#ffc3a0":"#d98979";c.stroke();c.restore();
  }
  if(!impact&&r.locked&&r.safe){const a=r.safe;c.strokeStyle="#e1dfb2";c.lineWidth=2;c.globalAlpha=.84;c.beginPath();c.arc(a.x,a.y,9,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(a.x-4,a.y);c.lineTo(a.x,a.y+4);c.lineTo(a.x+6,a.y-5);c.stroke();}
  c.restore();return;
 }
 if(kind==="guardianFortressShutters"&&e.fortressShutters){
  const s=e.fortressShutters,elapsed=e.specialElapsed||0;
  c.save();c.translate(X(0),Y(0));c.scale(1,.72);
  for(const q of zones){
   const active=impact&&elapsed>=q.t&&elapsed<=q.t+q.d;if(impact&&elapsed>q.t+q.d)continue;
   c.save();c.translate(q.x,q.y);c.rotate(q.a);
   c.globalAlpha=active?.85:s.locked?.45:.24;c.fillStyle=active?"#ffc16b":"#b95d32";c.fillRect(0,-q.w,q.len,q.w*2);
   c.globalAlpha=.9;c.strokeStyle=active?"#fff1c8":"#e7a361";c.lineWidth=active?2:1.2;
   c.setLineDash(active?[]:s.locked?[8,3]:[3,5]);c.strokeRect(0,-q.w,q.len,q.w*2);c.setLineDash([]);
   c.beginPath();for(let x=6;x<q.len-3;x+=13){c.moveTo(x,-q.w+3);c.lineTo(x+3,0);c.lineTo(x,q.w-3);}c.stroke();c.restore();
  }
  if(!impact&&s.locked&&s.safe){const q=s.safe;c.globalAlpha=.9;c.strokeStyle="#f4d197";c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,9,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(q.x-4,q.y);c.lineTo(q.x-1,q.y+4);c.lineTo(q.x+5,q.y-4);c.stroke();}
  c.restore();return;
 }
 if(kind==="boneMuster"){
  for(const q of zones){if(impact&&q.fired)continue;const x=X(q.x),y=Y(q.y);c.save();c.globalAlpha=.7+.2*alpha;c.strokeStyle="#f1dcb0";c.fillStyle="#a690603b";c.lineWidth=2;c.setLineDash(e.warn>RecurringPressure.lock?[3,5]:[]);c.beginPath();c.ellipse(x,y,q.r,q.r*.72,0,0,Math.PI*2);c.fill();c.stroke();c.setLineDash([]);c.font="bold 9px monospace";c.textAlign="center";c.fillStyle="#f1dcb0";c.fillText("СТРАЖА",x,y-15);c.restore();}
  return;
 }
 if(kind==="guardianNecropolisMarch"&&e.royalMarch){
  const r=e.royalMarch,elapsed=e.specialElapsed||0,progress=1-clamp(e.warn/(e.warnMax||1),0,1);
  c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
  for(const q of zones){
   const active=impact&&elapsed>=q.t&&elapsed<=q.t+q.d;
   if(impact&&!active&&elapsed>q.t+q.d)continue;
   c.save();c.translate(q.x,q.y);c.rotate(q.a);
   c.beginPath();c.rect(0,-q.w,q.len,q.w*2);
   bossZoneSurface("#d6b77c",alpha,progress,impact,active,.93,r.locked);
   c.clip();const count=Math.max(2,Math.ceil(q.len/25));
   for(let j=0;j<count;j++){
    const x=q.len*j/count,len=q.len/count;c.globalAlpha=active?.88:.46;c.fillStyle=active?"#8b7770":"#4d4840";c.fillRect(x+1,-q.w+2,len-2,q.w*2-4);
    c.strokeStyle=active?"#f6dfb4":"#b9a17c";c.lineWidth=1.4;c.strokeRect(x+3,-q.w+4,len-6,q.w*2-8);
    c.beginPath();c.moveTo(x+len*.5,-q.w*.5);c.lineTo(x+len*.68,0);c.lineTo(x+len*.5,q.w*.5);c.lineTo(x+len*.32,0);c.closePath();c.stroke();
   }
   c.restore();
  }
  if(!impact&&r.locked&&r.safe){const a=r.safe;c.strokeStyle="#e1dfb2";c.lineWidth=2;c.globalAlpha=.84;c.beginPath();c.arc(a.x,a.y,9,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(a.x-4,a.y);c.lineTo(a.x,a.y+4);c.lineTo(a.x+6,a.y-5);c.stroke();}
  c.restore();return;
 }
 if(kind==="guardianNecropolisRitual"&&e.royalTombs){
  const f=impact?clamp(e.specialElapsed/e.specialDuration,0,1):0,open=impact?f:0;
  for(const tomb of e.royalTombs){
   const sealed=!!tomb.sealed,known=typeof NecropolisEpitaphs!=="undefined"&&NecropolisEpitaphs.ritualAvailable(e),opening=sealed?0:open;
   c.save();c.globalAlpha=.7+.3*(1-opening);const x=X(tomb.x),y=Y(tomb.y);
   c.beginPath();c.ellipse(x,y,29,21,0,0,Math.PI*2);c.fillStyle="#3c372b";c.fill();
   c.strokeStyle=sealed?"#a6c8a4":"#e9c57b";c.lineWidth=2;c.setLineDash(sealed?[]:[5,4]);c.stroke();c.setLineDash([]);
   LocationVisuals.draw({kind:"sarcophagus",map:6,variant:tomb.type-33,x:tomb.x-21-opening*18,y:tomb.y-14,w:42,h:28,solid:false});
   c.font="bold 9px monospace";c.textAlign="center";c.fillStyle=sealed?"#b7dfb0":"#f0dcc1";c.fillText(sealed?"ИМЯ ВСПОМНЕНО":known?tomb.type===33?"СТРАЖ · ИМЯ":"КОЛЕСНИЦА · ИМЯ":"САРКОФАГ",x,y+27);c.restore();
  }
  return;
 }
 if(kind==="guardianAbyssRift"&&e.abyssRift){
  const r=e.abyssRift,elapsed=e.specialElapsed||0,progress=1-clamp(e.warn/(e.warnMax||1),0,1);
  c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
  for(const z of zones){const active=impact&&elapsed>=z.t&&elapsed<=z.t+z.d;if(impact&&!active&&elapsed>z.t+z.d)continue;
   c.save();c.translate(z.x,z.y);c.rotate(z.a);c.beginPath();c.rect(0,-z.w,z.len,z.w*2);bossZoneSurface("#ac82df",alpha,progress,impact,active,.93,r.locked);
   c.clip();const spread=active?z.w*.88:r.locked?z.w*.55:z.w*.28;
   c.globalAlpha=active?.98:.78;c.fillStyle="#150c26";c.beginPath();c.moveTo(0,0);
   c.lineTo(z.len*.20,-spread*.54);c.lineTo(z.len*.36,-spread);c.lineTo(z.len*.55,-spread*.62);c.lineTo(z.len*.78,-spread*.83);c.lineTo(z.len,0);c.lineTo(z.len*.75,spread*.68);c.lineTo(z.len*.51,spread);c.lineTo(z.len*.28,spread*.58);c.closePath();c.fill();
   c.strokeStyle=active?"#f0cbff":"#a179de";c.lineWidth=active?3:1.6;c.stroke();c.strokeStyle="#d3b3ed";c.lineWidth=1;
   for(let j=1;j<=4;j++){let x=z.len*j/5;c.beginPath();c.moveTo(x-3,-spread*.80);c.lineTo(x+2,0);c.lineTo(x-2,spread*.75);c.stroke();}
   c.restore();
  }
  if(!impact&&r.locked&&r.safe){const a=r.safe;c.globalAlpha=.95;c.strokeStyle="#d9f3dc";c.lineWidth=2;c.beginPath();c.arc(a.x,a.y,8,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(a.x-4,a.y);c.lineTo(a.x-1,a.y+4);c.lineTo(a.x+6,a.y-6);c.stroke();}
  c.restore();return;
 }
 if(kind==="guardianAbyssJudgment"&&e.abyssJudgment){
  const j=e.abyssJudgment,elapsed=e.specialElapsed||0;
  c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
  for(const q of zones){
   const active=impact&&elapsed>=q.t&&elapsed<=q.t+q.d;
   if(impact&&!active&&elapsed>q.t+q.d)continue;
   const ux=Math.cos(q.a),uy=Math.sin(q.a),nx=-uy*q.w,ny=ux*q.w,tx=q.x+ux*q.len,ty=q.y+uy*q.len;
   c.beginPath();c.moveTo(q.x+nx,q.y+ny);c.lineTo(tx+nx,ty+ny);c.lineTo(tx-nx,ty-ny);c.lineTo(q.x-nx,q.y-ny);c.closePath();
   c.fillStyle=active?"#ead2ff":q.beat?"#9e80d7":"#c89af1";c.globalAlpha=active?.80:j.locked?.40:.22;c.fill();
   c.globalAlpha=active?.95:.85;c.strokeStyle=active?"#fff0ff":q.beat?"#b6a8e8":"#e4b7ff";c.lineWidth=active?1.8:1.2;
   if(!active)c.setLineDash(j.locked?[8,4]:[3,7]);
   c.beginPath();
   if(q.lane===0){c.moveTo(q.x-nx,q.y-ny);c.lineTo(tx-nx,ty-ny);}
   if(q.lane===5){c.moveTo(q.x+nx,q.y+ny);c.lineTo(tx+nx,ty+ny);}
   c.moveTo(tx-nx,ty-ny);c.lineTo(tx+nx,ty+ny);c.stroke();c.setLineDash([]);
  }
  c.globalAlpha=.95;c.strokeStyle=j.locked?"#f5d6ff":"#caa4ef";c.lineWidth=2;
  c.beginPath();c.ellipse(j.ox,j.oy,27,17,0,0,Math.PI*2);c.stroke();
  c.beginPath();c.ellipse(j.ox,j.oy,8,14,j.angle,0,Math.PI*2);c.stroke();c.restore();
  return;
 }
 if(!zones.length)return;
 const elapsed=e.specialElapsed||0,progress=1-clamp(e.warn/(e.warnMax||1),0,1);
 c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
 function shape(q){
  c.beginPath();
  if(q.shape==="disc")c.arc(q.x,q.y,q.r,0,Math.PI*2);
  else if(q.shape==="strip"){
   const co=Math.cos(q.a),si=Math.sin(q.a),nx=-si*q.w,ny=co*q.w,tx=q.x+co*q.len,ty=q.y+si*q.len;
   c.moveTo(q.x+nx,q.y+ny);c.lineTo(tx+nx,ty+ny);c.lineTo(tx-nx,ty-ny);c.lineTo(q.x-nx,q.y-ny);c.closePath();
  }else{
   const inner=Math.max(0,q.r-q.w);c.arc(q.x,q.y,q.r,q.a-q.arc,q.a+q.arc);
   if(inner)c.arc(q.x,q.y,inner,q.a+q.arc,q.a-q.arc,true);else c.lineTo(q.x,q.y);c.closePath();
  }
 }
 const forestSiege=kind==="guardianForestSiege"?e.forestSiege:null;
 const swampPressure=kind==="guardianSwampPressure"?e.swampPressure:null;
 if((forestSiege?.locked||swampPressure?.locked)&&!impact){
  const q=forestSiege||swampPressure,at=q.safe;
  if(at&&Math.hypot(at.x-p.x,at.y-p.y)>8){
   // A real reachable clear point in the final geometry, not an added HUD.
   c.save();c.strokeStyle="#d8e6ab";c.fillStyle="#d8e6ab";c.globalAlpha=.78;c.lineWidth=1.7;
   c.beginPath();c.arc(at.x,at.y,8,0,Math.PI*2);c.stroke();
   c.beginPath();c.moveTo(at.x-4,at.y);c.lineTo(at.x,at.y+4);c.lineTo(at.x+6,at.y-5);c.stroke();c.restore();
  }
 }
 const resonance=kind==="guardianCathedralResonance"?e.cathedralResonance:null;
 if(resonance){
  const {ox,oy,direction,gap,inner,outer,reverse}=resonance;
  c.save();c.lineWidth=2;c.strokeStyle="#b9e8dc";c.globalAlpha=.72;c.setLineDash([6,6]);
  for(const sign of [-1,1]){const a=direction+sign*gap;c.beginPath();c.moveTo(ox+Math.cos(a)*inner,oy+Math.sin(a)*inner);c.lineTo(ox+Math.cos(a)*outer,oy+Math.sin(a)*outer);c.stroke();}
  c.setLineDash([]);c.globalAlpha=.92;c.strokeStyle="#e1fff2";c.lineWidth=2.2;
  for(let i=0;i<3;i++){const r=inner+30+i*60,a=direction,x=ox+Math.cos(a)*r,y=oy+Math.sin(a)*r,b=a+(reverse?Math.PI:0);
   c.beginPath();c.moveTo(x-Math.cos(b-.6)*8,y-Math.sin(b-.6)*8);c.lineTo(x,y);c.lineTo(x-Math.cos(b+.6)*8,y-Math.sin(b+.6)*8);c.stroke();}
  c.restore();
 }
 for(const q of zones){
  const active=impact&&elapsed>=q.t&&elapsed<=q.t+q.d;
  if(impact&&!active&&elapsed>q.t+q.d)continue;
  const f=active?clamp((elapsed-q.t)/q.d,0,1):0,fade=active?1-f*.5:1;
  shape(q);bossZoneSurface(col,alpha,progress,impact,active,fade,!!(forestSiege?.locked||swampPressure?.locked||resonance?.far&&resonance.locked));
  if(kind==="guardianFortressGates"){
   // Overhead fire: numbered beats would clutter a phone. Nested rings and
   // short downward streaks show the fixed landing points and arrival order.
   c.save();c.globalAlpha=active?.92:.78-.12*q.gateBeat;c.strokeStyle=active?"#fff2c4":"#ffd394";c.lineWidth=active?2:1.2;
   if(!active){c.beginPath();c.arc(q.x,q.y,q.r*.42,0,Math.PI*2);c.stroke();}
   for(const dx of [-5,5]){const y=q.y-(active?4+q.r*(1-f):q.r*.58);c.beginPath();c.moveTo(q.x+dx,y-5);c.lineTo(q.x+dx,y+3);c.lineTo(q.x+dx-2,y);c.moveTo(q.x+dx,y+3);c.lineTo(q.x+dx+2,y);c.stroke();}
   c.restore();
  }
  if(!active)continue;
  c.globalAlpha=fade;c.strokeStyle="#fff0d4";c.lineWidth=1.5;
  if(resonance){c.globalAlpha=.85*fade;c.strokeStyle="#f1deff";c.lineWidth=2.7;c.beginPath();const r=resonance.reverse?q.r-q.w*f:q.r-q.w+q.w*f;c.arc(q.x,q.y,r,q.a-q.arc,q.a+q.arc);c.stroke();}
  else if(forestSiege){drawForestSiegeHazard(q,col,f);}
  else if(e.questBoss){drawSideQuestImpact(q,e,f);}
  else if(e.trialJudge){c.fillStyle="#e8d0ff";for(let j=0;j<5;j++){const a=j*Math.PI*2/5; c.fillRect(q.x+Math.cos(a)*10-2,q.y+Math.sin(a)*10-12*f,4,10+8*f);}}
  else if(typeof NightVisuals!=="undefined"&&NightVisuals.guardianBurst(q,e,col,f)){}
  else if(e.guardianProfile&&kind!=="guardianForest"){drawNewGuardianHazard(q,kind,col,f);}
  else if(e.finalGuardian){drawGuardianHazard(q,kind,col,f);}
  else if(kind==="bones"){
   // Ivory blades erupt from the ground, black roots remain inside the ring.
   for(let j=-1;j<=1;j++){const x=q.x+j*8,y=q.y+Math.abs(j)*4,h=(14+10*(1-Math.abs(j)))*Math.sin(Math.PI*(.17+.75*f));c.fillStyle="#3b2b21";c.beginPath();c.moveTo(x-6,y+5);c.lineTo(x+7,y+5);c.lineTo(x+2,y-h);c.closePath();c.fill();c.fillStyle="#e9dcc0";c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.lineTo(x+1,y-h);c.closePath();c.fill();}
  }else if(kind==="spirits"||kind==="spiritCrossing"||kind==="interceptSpirits"){
   const y=q.y-14-12*f;c.fillStyle="#d6ffff";c.beginPath();c.arc(q.x,y,8,Math.PI,0);c.lineTo(q.x+8,y+12);c.lineTo(q.x+2,y+7);c.lineTo(q.x-3,y+13);c.lineTo(q.x-8,y+8);c.closePath();c.fill();
   c.fillStyle="#14343c";c.fillRect(q.x-5,y-2,3,3);c.fillRect(q.x+2,y-2,3,3);
  }else if(kind==="flame"||kind==="emberFront"){
   for(let j=0;j<7;j++){const a=q.a-q.arc+(j+.5)*2*q.arc/7,r=q.r-q.w*.4,x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r,h=14+10*Math.sin(f*5+j*2);c.fillStyle="#ff9d42";c.beginPath();c.moveTo(x-6,y);c.lineTo(x+6,y);c.lineTo(x+3,y-h*.6);c.lineTo(x-2,y-h);c.closePath();c.fill();c.fillStyle="#ffe5a0";c.fillRect(x-2,y-6,4,6);}
  }else if(kind==="volley"||kind==="interceptVolley"){
   const x=q.x+Math.cos(q.a)*q.len*f,y=q.y+Math.sin(q.a)*q.len*f;
   c.save();c.translate(x,y);c.rotate(q.a);c.strokeStyle="#fff1b0";c.lineWidth=3;c.beginPath();c.moveTo(-20,0);c.lineTo(7,0);c.stroke();c.fillStyle="#ffbe54";c.beginPath();c.moveTo(12,0);c.lineTo(2,-5);c.lineTo(2,5);c.closePath();c.fill();c.restore();
  }else if(kind==="charge"||kind==="pursuitCharge"){
   c.save();c.translate(q.x+Math.cos(q.a)*q.len*f,q.y+Math.sin(q.a)*q.len*f);c.rotate(q.a);c.strokeStyle="#f1f5ff";c.lineWidth=3;for(let j=-1;j<=1;j++){c.beginPath();c.moveTo(-12,j*12-5);c.lineTo(1,j*12);c.lineTo(-12,j*12+5);c.stroke();}c.restore();
  }else if(kind==="roots"){
   c.save();c.translate(q.x,q.y);c.rotate(q.a);c.strokeStyle="#682c37";c.lineWidth=6;c.beginPath();c.moveTo(0,0);for(let j=1;j<=6;j++)c.lineTo(q.len*j/6,Math.sin(j*3)*6);c.stroke();c.strokeStyle="#ffd2b8";c.lineWidth=2;for(let j=1;j<=5;j++){const x=q.len*j/6;c.beginPath();c.moveTo(x-5,-8);c.lineTo(x,0);c.lineTo(x+5,8);c.stroke();}c.restore();
  }else{
   c.save();c.translate(q.x,q.y);c.rotate(anim*2);c.strokeStyle="#f3d9ff";c.beginPath();for(let j=0;j<=6;j++){const a=j*Math.PI/3,r=q.r*.82;if(j===0)c.moveTo(Math.cos(a)*r,Math.sin(a)*r);else c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.stroke();
   for(let j=0;j<3;j++){const a=j*Math.PI*2/3;c.beginPath();c.moveTo(Math.cos(a)*q.r*.8,Math.sin(a)*q.r*.8);c.lineTo(Math.cos(a+Math.PI*2/3)*q.r*.8,Math.sin(a+Math.PI*2/3)*q.r*.8);c.stroke();}c.restore();
  }
 }
 c.restore();
}
function vampireSpecialShape(e,alpha,impact=false){
 const zones=e.mZones||[],col=e.specialColor||"#ff526b",elapsed=e.mElapsed||0,progress=1-clamp(e.mWarn/(e.mWarnMax||1),0,1);
 if(!zones.length)return;
 c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
 function path(q){
  c.beginPath();
  if(q.shape==="disc")c.arc(q.x,q.y,q.r,0,Math.PI*2);
  else if(q.shape==="strip"){
   const co=Math.cos(q.a),si=Math.sin(q.a),nx=-si*q.w,ny=co*q.w,tx=q.x+co*q.len,ty=q.y+si*q.len;
   c.moveTo(q.x+nx,q.y+ny);c.lineTo(tx+nx,ty+ny);c.lineTo(tx-nx,ty-ny);c.lineTo(q.x-nx,q.y-ny);c.closePath();
  }else{
   const inner=Math.max(0,q.r-q.w);c.arc(q.x,q.y,q.r,q.a-q.arc,q.a+q.arc);
   if(inner)c.arc(q.x,q.y,inner,q.a+q.arc,q.a-q.arc,true);else c.lineTo(q.x,q.y);c.closePath();
  }
 }
 for(const q of zones){
  if(impact&&elapsed>q.t+q.d)continue;
  const active=impact&&elapsed>=q.t&&elapsed<=q.t+q.d,f=active?clamp((elapsed-q.t)/q.d,0,1):0,fade=1-f*.62;
  // The duel uses the same contrast treatment, retaining its own palette/art.
  path(q);bossZoneSurface(col,alpha,progress,impact,active,fade);
  if(!active)continue;
  c.globalAlpha=.88*fade;c.strokeStyle="#ffe5d7";c.fillStyle="#ffd6d5";c.lineWidth=1.7;
  if(q.shape==="disc"){
   // Blooming blood seal; no art outside the actual impact circle.
   const rr=q.r*(.28+f*.62);c.beginPath();c.arc(q.x,q.y,rr,0,Math.PI*2);c.stroke();
   for(let j=0;j<6;j++){const a=j*Math.PI/3;c.beginPath();c.moveTo(q.x+Math.cos(a)*rr*.3,q.y+Math.sin(a)*rr*.3);c.lineTo(q.x+Math.cos(a+.18)*rr,q.y+Math.sin(a+.18)*rr);c.stroke();}
  }else if(q.shape==="strip"){
   c.save();c.translate(q.x+Math.cos(q.a)*q.len*.5,q.y+Math.sin(q.a)*q.len*.5);c.rotate(q.a);
   if(e.mPattern===3&&window.drawMorbiusBat){
    // One readable authored bat per actual active segment, rather than
    // overlapping flat icons. Keep its elevated-view wings upright and
    // uncompressed while the authoritative ground lane stays flattened.
    c.save();c.rotate(-q.a);c.scale(.68,.68/.72);
    window.drawMorbiusBat(Math.floor(anim*16+q.t*7),true);c.restore();
   }else{
    for(let j=-1;j<=1;j++){c.beginPath();c.moveTo(-q.len*.42,j*q.w*.46);c.lineTo(q.len*.42,j*q.w*.18);c.stroke();}
   }c.restore();
  }else{
   const r=q.r-q.w*.45;c.beginPath();c.arc(q.x,q.y,r,q.a-q.arc,q.a+q.arc);c.stroke();
   for(let j=0;j<(q.arc===Math.PI?8:4);j++){const a=q.a-q.arc+(j+.5)*2*q.arc/(q.arc===Math.PI?8:4);c.beginPath();c.moveTo(q.x+Math.cos(a)*(q.r-q.w*.86),q.y+Math.sin(a)*(q.r-q.w*.86));c.lineTo(q.x+Math.cos(a)*q.r,q.y+Math.sin(a)*q.r);c.stroke();}
  }
 }
 c.restore();
}
function drawMorbiusBoss(e,x,y){
 const phase=e.phase||1,col=MorbiusDuel.phases[phase-1].color;
 if(e.mWarn>0)vampireSpecialShape(e,.85);
 else if(e.mActive>0)vampireSpecialShape(e,.85,true);
 if(e.mMove>0){c.save();c.translate(x,y-18);c.rotate(screenAngle(e.mDashAngle));
  c.globalAlpha=.38;c.strokeStyle=col;c.lineWidth=2.2;
  for(const sign of [-1,1]){c.beginPath();c.moveTo(-11,sign*8);c.quadraticCurveTo(-31,sign*10,-55,sign*2);c.stroke();}
  c.restore();}
 // Existing atlas model is genuinely distinct in the final, winged phase.
 // Phase II communicates transformation with circling decorative bats.
 if(phase===2&&window.drawMorbiusBat){c.save();c.globalAlpha=.78;for(let i=0;i<3;i++){const a=anim*2+i*Math.PI*2/3;c.save();c.translate(x+Math.cos(a)*34,y-40+Math.sin(a)*13);c.rotate(Math.sin(a)*.35);c.scale(.55,.55);window.drawMorbiusBat(Math.floor(anim*12+i),false);c.restore();}c.restore();}
 window.drawMorbiusBossSprite(e,x,y);
 glow(x,y-27,phase===3?54:34,phase===3?"#d52c59":"#9d3b70");
 if(e.mTransition>0){c.save();c.globalAlpha=.6*e.mTransition/1.2;c.strokeStyle="#f1dcd5";c.lineWidth=2;const r=18+(1-e.mTransition/1.2)*57;c.beginPath();c.ellipse(x,y,r,r*.72,0,0,Math.PI*2);c.stroke();c.restore();}
 const dy=Math.max(phase===3?105:90,typeof BossArtV2!=="undefined"?BossArtV2.labelHeight(e):0);
 for(let i=0;i<3;i++){const part=clamp(e.hp/e.max*3-i,0,1);rect(x-34+i*23,y-dy,21,4,"#24131d");rect(x-34+i*23,y-dy,21*part,4,col);}
 // Compact boss status is always readable on a phone. The warning fill
 // is elapsed cast time; recovery has its own subdued, non-danger color.
 if(e.mWarn>0||e.mRecovery>0||e.mTransition>0){
  const warning=e.mWarn>0,transition=!warning&&e.mTransition>0;
  const name=warning?e.specialName:transition?MorbiusDuel.phases[phase-1].name:"ОТКРЫТ ДЛЯ АТАКИ";
  const tip=warning?e.mTip:transition?"ФАЗА "+phase:"";
  c.save();c.textAlign="center";c.font="bold 9px monospace";
  const ww=Math.max(122,name.length*5.7+14,tip.length*5.1+14);
  c.fillStyle="#120d16";c.globalAlpha=.94;c.fillRect(x-ww/2,y-dy-29,ww,25);
  c.strokeStyle=warning?col:"#877c70";c.lineWidth=1;c.strokeRect(x-ww/2,y-dy-29,ww,25);
  c.globalAlpha=1;c.fillStyle=warning?"#fbe3d7":"#d6c9ac";c.fillText(name,x,y-dy-18);
  if(tip){c.font="8px monospace";c.fillStyle="#cab6ac";c.fillText(tip,x,y-dy-8);}
  if(warning){c.fillStyle=col;c.fillRect(x-ww/2,y-dy-5,ww*(1-e.mWarn/e.mWarnMax),2);}
  c.restore();
 }
}
function rect(x,y,w,h,color){
c.fillStyle=color;
c.fillRect(Math.round(x),Math.round(y),w,h);
}

function circle(x,y,r,color){
c.fillStyle=color;
c.beginPath();
c.arc(x,y,r,0,Math.PI*2);
c.fill();
}

function line(x,y,x2,y2,col,w=1){
c.strokeStyle=col;
c.lineWidth=w;
c.beginPath();
c.moveTo(x,y);
c.lineTo(x2,y2);
c.stroke();
}

const X=x=>Math.round(W/2+x-p.x);
const Y=y=>Math.round(H/2+(y-p.y)*.72);

function glow(x,y,r,color,additiveScale=1){

 if(window.gameSettings?.lighting===false)return;

 let quality=window.gameSettings?.graphics||"high";

 let maxLights=55;

 if(quality==="low"){
  maxLights=12;
 }

 if(quality==="medium"){
  maxLights=28;
 }

 if(x+r<0||x-r>W||y+r<0||y-r>H)return;

 if(lights.length<maxLights){
  LightAtlas.collect(lights,x,y,r,color,additiveScale);
 }

}

function drawBaseActor(x,y,type,color,scale=1){
c.save();
c.translate(Math.round(x),Math.round(y));
c.scale(scale,scale);

function r(a,b,w,h,col){
rect(a-16,b-29,w,h,col);
}

r(6,26,20,4,"#090b1288");
r(10,23,5,6,"#22212a");
r(17,23,5,6,"#22212a");
r(8,12,16,14,"#181722");
r(9,13,14,12,color);
r(11,14,10,6,"#747c85");
r(12,14,7,2,"#aeb6b6");
r(9,21,14,3,"#50382f");
r(14,21,4,3,"#cfaa61");
r(5,13,6,7,"#333746");
r(21,13,6,7,"#333746");
r(6,13,5,4,"#8c9297");
r(21,13,5,4,"#8c9297");
r(9,4,14,11,"#151622");
r(11,2,10,4,"#151622");

if(type===-1){
r(10,5,12,8,"#738494");
r(12,3,8,3,"#a9b4bc");
r(9,8,14,4,"#141827");
r(11,9,4,1,"#ffaf52");
r(17,9,4,1,"#ffaf52");
r(15,4,2,10,"#9caec4");
r(15,0,3,4,color);
r(17,0,5,2,color);

if(hero===0){
r(25,5,3,17,"#aebccd");
r(26,6,1,14,"#f7f1d8");
r(23,19,7,2,"#cfab62");
}else if(hero===1){
r(25,9,2,19,"#75503c");
r(23,5,6,6,"#9d5bdf");
r(24,6,3,3,"#edd0ff");
}else{
r(24,8,2,17,"#aa7947");
r(26,11,2,12,"#e4c98c");
}
}else{
r(10,5,12,9,color);
r(12,3,8,4,color);
r(11,8,4,4,"#241826");
r(17,8,4,4,"#241826");
r(12,9,2,2,"#ff3c51");
r(18,9,2,2,"#ff3c51");
r(14,13,4,2,"#423340");

if(type>=2){
r(6,3,4,7,"#bba47d");
r(22,3,4,7,"#bba47d");
r(5,1,3,4,"#eddbad");
r(24,1,3,4,"#eddbad");
}

if(type===4){
r(13,15,6,6,"#842638");
r(14,16,4,4,"#ff5b3c");
r(3,0,5,2,"#e3bd7c");
r(24,0,5,2,"#e3bd7c");
}
if(type===5){
r(10,4,12,9,"#6b4932");
r(12,2,8,3,"#d1a76d");
r(8,13,4,5,"#d59b57");
r(22,13,4,5,"#d59b57");
r(14,9,3,2,"#ffbf68");
r(19,9,3,2,"#ffbf68");
}
if(type===5){
 // Archer: hooded leather scout with a large, unmistakable curved bow.
 r(7,3,18,13,"#211b25");r(10,1,12,5,"#10121b");
 r(6,12,20,10,"#713b2c");r(9,15,14,9,"#4c2928");
 r(4,11,5,5,"#bd8751");r(23,11,5,5,"#bd8751");
 r(8,17,5,8,"#9c7047");r(20,17,5,8,"#9c7047");
 // Quiver and several visible arrow shafts on the back.
 r(4,5,3,15,"#5b3928");r(3,3,5,3,"#c69b58");
 r(5,1,1,4,"#ead9aa");r(7,2,1,4,"#ead9aa");r(9,3,1,4,"#ead9aa");
 // Curved bow is drawn as a long arc, not a straight sword-like bar.
 c.save();
 c.strokeStyle="#d8b36b";c.lineWidth=2.8;c.lineCap="round";
 c.beginPath();c.moveTo(27,-25);c.quadraticCurveTo(43,-14,27,-1);c.stroke();
 c.strokeStyle="#f1dfb6";c.lineWidth=1;
 c.beginPath();c.moveTo(27,-25);c.lineTo(27,-1);c.stroke();
 // Nocked arrow, with a distinct triangular arrowhead.
 c.strokeStyle="#ead9aa";c.lineWidth=1.8;
 c.beginPath();c.moveTo(15,-14);c.lineTo(40,-14);c.stroke();
 c.fillStyle="#ead9aa";c.beginPath();c.moveTo(40,-14);c.lineTo(35,-17);c.lineTo(35,-11);c.closePath();c.fill();
 c.restore();
 r(11,8,4,2,"#ffcf70");r(18,8,4,2,"#ffcf70");
}
if(type===6){
 // Ward mage: unmistakable long purple robe, hood, glowing runes and staff.
 r(6,12,20,16,"#30203f");r(8,17,16,11,"#6e4290");
 r(10,5,12,10,"#9271bd");r(11,1,10,6,"#2b1d3b");
 r(12,8,3,3,"#d5faff");r(18,8,3,3,"#d5faff");
 r(4,14,4,12,"#a27bd1");r(24,14,4,12,"#a27bd1");
 r(27,2,3,26,"#d4c4e7");r(25,0,7,5,"#8cecff");r(26,1,5,3,"#f4ffff");
 r(11,20,12,3,"#d5a8ff");r(14,24,6,2,"#e7d2ff");
 r(8,27,16,2,"#b88be7");
}
}

c.restore();
}

function actor(...args){ GraphicsPacks.actor(...args); }
function world(){
 let base=map?"#342d38":"#273a30";
 rect(0,0,W,H,base);

 window.drawTerrain?.();

 if(!window.terrainLoaded)for(let i=Math.floor((p.x-W/2)/32)-1;
 i<(p.x+W/2)/32+1;i++){

for(let j=Math.floor((p.y-H)/32);
j<(p.y+H)/32+1;j++){

let x=X(i*32),y=Y(j*32);
if(y<-30||y>H+30)continue;

const tile=worldTile(i,j);
let v=tile.v;

rect(x,y,32,24,v>.5?"#ffffff05":"#00000008");

for(let k=0;k<5;k++){
let a=x+tile.points[k][0];
let b=y+tile.points[k][1];

rect(a,b,3,1,map?"#544854":"#43533b");
rect(a+1,b-2,1,2,map?"#493947":"#3c4e39");
}

if(v>.91){
rect(x+9,y,7,19,"#463033");
rect(x+11,y-9,3,18,"#61443a");
rect(x+3,y+1,10,3,"#493136");
rect(x+3,y-5,3,8,"#593b39");
rect(x+14,y-4,8,3,"#4f3335");
rect(x+20,y-10,2,8,"#614436");
rect(x+6,y+17,14,3,"#35272e");
}

if(v>.83&&v<.88){
rect(x+10,y+6,11,15,"#4d4d59");
rect(x+12,y+3,7,5,"#66616b");
rect(x+14,y+8,2,9,"#292d39");
rect(x+12,y+10,6,2,"#292d39");
}

if(v<.035){
rect(x+10,y,3,16,"#79503a");
rect(x+8,y,7,3,"#aaa392");
rect(x+9,y-5,5,6,"#ff6c27");
rect(x+10,y-8,3,8,"#ffac46");
rect(x+11,y-4,1,4,"#fff8bc");

glow(x+11,y-3,
43+Math.sin(anim*8+i)*3,"#ff8c36");
}
}
}
 GraphicsPacks.world();
 LocationVisuals.world();
}

function lighting(){
d.globalCompositeOperation="source-over";
d.clearRect(0,0,W,H);
const sky=VisualPolish.ambient(WeatherState.ambient(time,map));
d.fillStyle="rgba("+sky.r+","+sky.g+","+sky.b+","+sky.a+")";
d.fillRect(0,0,W,H);

d.globalCompositeOperation="destination-out";
const dSmooth=d.imageSmoothingEnabled;d.imageSmoothingEnabled=true;
for(const l of lights)LightAtlas.draw(d,l,true);
d.imageSmoothingEnabled=dSmooth;

c.drawImage(dark,0,0);
c.globalCompositeOperation="lighter";
const cSmooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
for(const l of lights){
 const strength=l.additiveScale??1;
 if(strength===1)LightAtlas.draw(c,l,false);
 else if(strength>0){c.save();c.globalAlpha*=strength;LightAtlas.draw(c,l,false);c.restore();}
}
c.imageSmoothingEnabled=cSmooth;

c.globalCompositeOperation="source-over";
}

// Weapon visuals: pure drawing. Event positions are copied and no visual
// effect changes gameplay state or consumes the game RNG.
function weaponPolygon(ctx,color,...points){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 ctx.closePath();ctx.fill();
}
function weaponEllipse(x,y,rx,ry,col,width=1,fill=false){
 c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);
 if(fill){c.fillStyle=col;c.fill();}else{c.strokeStyle=col;c.lineWidth=width;c.stroke();}
}
function weaponVisible(x,y,margin=32){return x>=-margin&&x<=W+margin&&y>=-margin&&y<=H+margin;}
function screenAngle(a){return Math.atan2(Math.sin(a)*.72,Math.cos(a));}
const WeaponVisuals=(()=>{
 const events=[];
 let dragonBreath=-10,dragonAngle=0,primaryReleaseByShot=new WeakMap(),necromancerBodyCast=false,pendingNecromancerCast=false,witchBodyCast=false,pendingWitchCast=false,heraldShout=null,arachnidClaw=null;
 // Visual-only metadata: the real player projectile still starts at the
 // exact original simulation origin, travels and hits exactly as before.
 // Tie the first visible frame to the authored bow or casting hand and blend
 // into that same trajectory before the existing collision point.
 function recordPrimaryRelease(v){
  const kind=v?.hero===2?"arrow":v?.hero===1?"magic":v?.hero===6?"hex":null;
  // Hex splash is an independently emitted, target-centered effect, not
  // another primary release. Retain its complete radius/impact cue.
  if(v?.hero===6&&(v.baseKind!=="hex"||v.radius>0))return false;
  if(!kind||(v.kind!==kind&&v.baseKind!==kind)||!window.HeroMotion?.has(v.hero)||!v.origin||!Number.isFinite(v.angle))return false;
  const dx=Math.cos(v.angle),dy=Math.sin(v.angle),dir=Math.abs(dx)>=Math.abs(dy)?dx>=0?1:3:dy>=0?0:2;
  const hand=HeroMotion.castHand(v.hero,dir,0,!!AnimationState.dashVisual?.active);
  if(!hand)return false;
  const count=Math.max(1,p.multi|0),origin=v.origin;
  const launched=shots.slice(-count).filter(b=>b.kind===kind&&b.castKind===v.kind&&b.x===origin.x&&b.y===origin.y);
  if(!launched.length)return false;
  // A fixed short blend avoids visible backtracking even at point blank.
  const blend=24;
  for(const b of launched)primaryReleaseByShot.set(b,{kind,ox:origin.x,oy:origin.y,hx:hand.x,hy:hand.y,blend,vx:b.vx,vy:b.vy});
  if(v.hero===1)pendingNecromancerCast=true;
  if(v.hero===6)pendingWitchCast=true;
  return true;
 }
 function primaryShotOffset(b){
  const q=primaryReleaseByShot.get(b);if(!q||b.kind!==q.kind||b.vx!==q.vx||b.vy!==q.vy)return null;
  const d=Math.hypot(b.x-q.ox,b.y-q.oy);
  // A point-blank or wall impact can occur inside the blend. The real
  // impact position always owns its final frame, not the hand offset.
  if(d>=q.blend||b.life<=0||b.hitTargets?.length){primaryReleaseByShot.delete(b);return null;}
  const t=d/q.blend,k=1-t*t*(3-2*t);
  return {x:q.hx*k,y:(q.hy+12)*k};
 }
 const known=new Set(["melee","magic","arrow","bat","multishot","fire","lightning","blades","spear","poison","ice","gust","dragon","chakram","runeMine","hammer","vortex","boneShield","voidBeam","dawnWard","hex","ashasArc","leinadClaw","chapaEcho","leinadWeb","raven","graveChain","funeralLantern"]);
 function add(kind,x,y,angle,evo,stage,radius,halfArc,castHero){
  if(!known.has(kind)||!Number.isFinite(x)||!Number.isFinite(y))return;
  const max=window.gameSettings?.graphics==="low"?20:window.gameSettings?.graphics==="medium"?42:68;
  if(window.gameSettings?.particles===false&&kind!=="gust"&&kind!=="leinadWeb"&&kind!=="hammer"&&kind!=="funeralLantern"&&kind!=="vortex"&&stage!=="cast")return;
  const life=["gust","hammer","runeMine","vortex","boneShield","voidBeam","dawnWard","graveChain","funeralLantern"].includes(kind)?.50:kind==="poison"?.65:kind==="chapaEcho"?.44:kind==="leinadClaw"?.30:kind==="leinadWeb"?(stage==="cast"?.46:.38):kind==="ashasArc"?.28:kind==="hex"?.42:kind==="ice"?.48:stage==="cast"?.19:.29;
  if(events.length>=max)events.splice(0,events.length-max+1);
  events.push({kind,x,y,angle:Number.isFinite(angle)?angle:0,evo:!!evo,stage,radius:radius||0,halfArc,life,born:anim,...(kind==="melee"&&stage==="cast"&&Number.isInteger(castHero)?{castHero}:{} )});
 }
 GameEvents.on("run:beforeStart",()=>{events.length=0;heraldShout=arachnidClaw=null;dragonBreath=-10;dragonAngle=0;primaryReleaseByShot=new WeakMap();necromancerBodyCast=pendingNecromancerCast=witchBodyCast=pendingWitchCast=false;});
 // The native shoot event immediately follows an accepted primary cast. A
 // different cast/secondary animation must keep its own presentation.
 GameEvents.on("player:shoot",()=>{necromancerBodyCast=pendingNecromancerCast;pendingNecromancerCast=false;witchBodyCast=pendingWitchCast;pendingWitchCast=false;});
 // A chain remains a native instantaneous strike. Its visible lifetime
 // is shorter than the separate .42s echo, avoiding stale doubled links.
 GameEvents.on("weapon:chainVisual",v=>{
  if(!v?.origin||!v?.target||![v.origin.x,v.origin.y,v.target.x,v.target.y].every(Number.isFinite))return;
  const dx=v.target.x-v.origin.x,dy=v.target.y-v.origin.y;
  add("graveChain",v.origin.x,v.origin.y,Math.atan2(dy,dx),v.evolution,"cast",Math.hypot(dx,dy));
  const e=events[events.length-1];e.chainEcho=!!v.echo;e.life=v.echo?.20:.27;e.targetX=v.target.x;e.targetY=v.target.y;
 });
 // The actual timed lantern pulse is one readable ground light; placement
 // is represented by its real armed zone, not another fake wave.
 GameEvents.on("weapon:lanternVisual",v=>{
  if(!v||![v.x,v.y,v.radius].every(Number.isFinite)||v.radius<=0)return;
  add("funeralLantern",v.x,v.y,0,v.evolution,"pulse",v.radius);
  const e=events[events.length-1];e.life=.32;e.finalLantern=!!v.final;e.hitOffsets=Array.isArray(v.hitOffsets)?v.hitOffsets.filter(t=>Number.isFinite(t.x)&&Number.isFinite(t.y)).slice(0,4):[];
 });
 GameEvents.on("weapon:vortexVisual",v=>{
  if(!v||![v.x,v.y,v.radius].every(Number.isFinite)||v.radius<=0)return;
  add("vortex",v.x,v.y,0,v.evolution,"pulse",v.radius);
  const e=events[events.length-1];e.life=.30;e.vortexEcho=!!v.echo;
  e.vortexMoves=(Array.isArray(v.moves)?v.moves:[]).filter(m=>[m.fromX,m.fromY,m.toX,m.toY].every(Number.isFinite)).sort((a,b)=>Math.hypot(b.toX-b.fromX,b.toY-b.fromY)-Math.hypot(a.toX-a.fromX,a.toY-a.fromY)).slice(0,3);
 });
 // Native area events are emitted once at the real footprint, not once per victim.
 const areaSourceKinds=new Set(["gust","runeMine","boneShield"]);
 GameEvents.on("weapon:areaVisual",v=>{
  if(!v||!areaSourceKinds.has(v.kind)||![v.x,v.y,v.radius].every(Number.isFinite)||v.radius<=0)return;
  add(v.kind,v.x,v.y,0,v.evolution,"cast",v.radius);
  const event=events[events.length-1];event.areaSource=true;event.life=.35;
  event.moves=Array.isArray(v.moves)?v.moves.filter(m=>[m.x,m.y,m.dx,m.dy].every(Number.isFinite)).slice(0,6):[];
 });
 GameEvents.on("weapon:boneInterceptVisual",v=>{
  if(!v||![v.x,v.y].every(Number.isFinite))return;
  add("boneShield",v.x,v.y,0,v.evolution,"cast",0);
  const event=events[events.length-1];event.boneIntercept=true;event.life=.32;
  if(v.target&&[v.target.x,v.target.y].every(Number.isFinite)){event.targetX=v.target.x;event.targetY=v.target.y;}
 });
 // The actual impact owns the splash; direct-hit sparks remain separate.
 GameEvents.on("weapon:elementSplashVisual",v=>{
  if(!v||!(v.kind==="fire"||v.kind==="ice")||![v.x,v.y,v.radius].every(Number.isFinite)||v.radius<=0)return;
  add(v.kind,v.x,v.y,0,v.evolution,"cast",v.radius);
  const event=events[events.length-1];event.elementSplash=true;event.life=v.kind==="fire"?.36:.43;
 });
 // The local mouth/pose belongs only to the accepted primary shout.
 // The existing independent world ring below keeps its real origin/radius.
 function heraldPrimaryPose(){
  const q=heraldShout,age=q?anim-q.born:Infinity;
  return age>=0&&age<.35?{...q,progress:age/.35}:null;
 }
 function arachnidClawPose(){
  const q=arachnidClaw,age=q?anim-q.born:Infinity;
  return age>=0&&age<.21?{...q,progress:age/.21}:null;
 }
 GameEvents.on("weapon:cast",v=>{
  if(v?.hero===8&&v.kind==="leinadClaw"&&v.baseKind==="leinadClaw"&&Number.isFinite(v.angle)){
   const dx=Math.cos(v.angle),dy=Math.sin(v.angle),dir=Math.abs(dx)>=Math.abs(dy)?dx>=0?1:3:dy>=0?0:2;
   arachnidClaw={born:anim,angle:v.angle,dir};
  }
  if(v?.hero===9&&v.kind==="chapaEcho"&&v.baseKind==="chapaEcho"&&Number.isFinite(v.angle)){
   const dx=Math.cos(v.angle),dy=Math.sin(v.angle),dir=Math.abs(dx)>=Math.abs(dy)?dx>=0?1:3:dy>=0?0:2;
   heraldShout={born:anim,angle:v.angle,dir};
  }
  // The actual Morbius body/hand release plus projectile is sufficient.
  // Never lay a second fake flying bat or golden multi-arrow cast over it.
  if(v?.hero===3&&(v.kind==="bat"||v.baseKind==="bat"))return;
  if(v?.hero===7&&v.kind==="ashasArc"&&v.baseKind==="ashasArc")return; // true bind owns its accepted hand/thread cue
  if(recordPrimaryRelease(v))return; // one actual projectile, not a floating duplicate cast sprite
  if(!v||!known.has(v.kind)||v.kind==="graveChain"||v.kind==="funeralLantern"||v.kind==="vortex"||areaSourceKinds.has(v.kind)||(v.kind==="ice"&&v.radius>0))return;
  const orbit=time*1.8;
  const x=v.origin?.x??(v.kind==="dragon"?p.x+Math.cos(orbit)*35:p.x);
  const y=v.origin?.y??(v.kind==="dragon"?p.y+Math.sin(orbit)*25:p.y);
  const a=v.angle??Math.atan2(p.dy||0,p.dx||0);
  if(v.kind==="dragon"){dragonBreath=anim;dragonAngle=a;if(v.evolution&&typeof DragonCompanion!=="undefined")return;}
  // Orbit blades are continually drawn; their contact uses the impact cue.
  if(v.kind==="blades")return;
  // The pending hammer zone is the sole source of the falling model. A
  // strike is drawn only when the native damage event fires; the evolved
  // echo has no falling model of its own.
  if(v.kind==="hammer"){
   if(v.hammerPhase)add(v.kind,x,y,a,v.evolution,v.hammerPhase==="shock"?"shock":"impact",v.radius);
   return;
  }
  add(v.kind,x,y,a,v.evolution,"cast",v.radius??(v.kind==="gust"?72+(p.gust||0)*9:0),v.halfArc,v.hero);
  if(v.kind==="voidBeam"&&Number.isFinite(v.width)&&v.width>0)events[events.length-1].width=v.width;
 });
 GameEvents.on("weapon:impact",v=>{
  if(!v||v.kind==="hammer"||v.kind==="funeralLantern"||v.kind==="vortex"||(areaSourceKinds.has(v.kind)&&(!v.baseKind||v.baseKind===v.kind)))return; // one actual area cue; native HP/text still renders per hit
  if(v.kind==="dragon"&&v.evolution&&typeof DragonCompanion!=="undefined")return;
  const a=v.angle??(v.origin?Math.atan2(v.y-v.origin.y,v.x-v.origin.x):Math.atan2(p.dy||0,p.dx||0));
  add(v.baseKind==="bat"?"bat":v.baseKind==="arrow"?"arrow":v.kind,v.x,v.y,a,v.evolution,"impact",v.radius);
 });
 function draw(){
  let w=0;
  for(let i=0;i<events.length;i++){
   const e=events[i],age=anim-e.born;
   if(age>e.life||age<0)continue;
   events[w++]=e;
   if((e.kind==="hammer"||e.kind==="funeralLantern"||e.kind==="vortex")&&window.WeaponArtV2?.cue)continue; // ground layer before damage text
   const x=X(e.x),y=Y(e.y),t=age/e.life,fade=1-t;
   if(!weaponVisible(x,y,Math.max(45,e.radius||0,e.boneIntercept?100:0)))continue;
   c.save();c.globalAlpha=fade;
   if(window.WeaponArtV2?.cue(c,e,x,y,t)){c.restore();continue;}
   if(e.kind==="leinadWeb"&&e.stage==="cast"){
    if(hero===8&&!Archanit.allowWeb(p)){c.restore();continue;}
    // Spawn silk from the exact rear abdomen coordinates sent by combat.
    // The mesh expands only as far as the real projectiles have travelled;
    // light bridging threads are decorative, not a solid damage disk.
    const r=e.radius||160,rr=Math.min(r,age*210),sy=y-12,col="#dcd3dc";
    c.globalAlpha=fade*.40;c.strokeStyle=col;c.lineWidth=.9;
    if(rr>1){c.beginPath();for(let j=0;j<8;j++){
     const a=e.angle+j*Math.PI/4,b=a+Math.PI/4,px=x+Math.cos(a)*rr,py=sy+Math.sin(a)*rr*.72;
     c.moveTo(x,sy);c.lineTo(px,py);
     c.moveTo(x+Math.cos(a)*rr*.44,sy+Math.sin(a)*rr*.44*.72);c.quadraticCurveTo(x+Math.cos((a+b)/2)*rr*.37,sy+Math.sin((a+b)/2)*rr*.37*.72,x+Math.cos(b)*rr*.44,sy+Math.sin(b)*rr*.44*.72);
    }c.stroke();}
    c.globalAlpha=fade*.88;weaponEllipse(x,sy,3+3*t,2+2*t,"#eee3e1",1.3);
   }else if(e.kind==="graveChain"&&e.stage==="cast"){
    const r=e.radius||100;for(let i=0;i<Math.max(1,Math.floor(r/9));i++){const d=(i+.5)*9,xx=x+Math.cos(e.angle)*d,yy=y+Math.sin(e.angle)*d*.72-12;c.save();c.translate(xx,yy);c.rotate(screenAngle(e.angle));weaponEllipse(0,0,5,i%2?2:3,e.evo?"#ead2a2":"#a2a19a",1.7);c.restore();}
   }else if(e.kind==="funeralLantern"){
    const r=e.radius||24;for(let i=0;i<6;i++){const a=i*Math.PI/3,dx=Math.cos(a)*r,dy=Math.sin(a)*r*.72;line(x,y,x+dx*.42-7*Math.sin(a),y+dy*.42+5*Math.cos(a),e.evo?"#f0c77e":"#d68c4b",2);line(x+dx*.42-7*Math.sin(a),y+dy*.42+5*Math.cos(a),x+dx,y+dy,e.evo?"#f0c77e":"#d68c4b",1.4);}
   }else if(e.kind==="raven"){
    for(let j=0;j<4;j++){const a=e.angle+j*Math.PI/2+t,rr=5+16*t;weaponPolygon(c,"#a3a2ad",x+Math.cos(a)*rr,y+Math.sin(a)*rr*.72,x+Math.cos(a+.2)*(rr+7),y+Math.sin(a+.2)*(rr+7)*.72,x+Math.cos(a-.3)*(rr+4),y+Math.sin(a-.3)*(rr+4)*.72);}
   }else if(e.kind==="chapaEcho"&&e.stage==="cast"){
    // The shouted echo has an actual full-circle world radius, never a projectile.
    const r=e.radius||108;weaponEllipse(x,y,r,r*.72,"#93b7c8",1.3);
    for(let i=0;i<3;i++){const rr=r*Math.max(.08,Math.min(1,t*1.35-i*.19));weaponEllipse(x,y,rr,rr*.72,i===0?"#dbedf0":"#8fbac9",i===0?2.3:1.6);}
    if(window.gameSettings?.particles!==false)for(let i=0;i<6;i++){const a=i*Math.PI/3+t*.3,rr=r*t;line(x+Math.cos(a)*(rr-5),y+Math.sin(a)*(rr-5)*.72,x+Math.cos(a)*rr,y+Math.sin(a)*rr*.72,"#bfdbdf",1);}
   }else if(e.kind==="leinadClaw"&&e.stage==="cast"){
    // Exact 1.12-radian half cone in world coords, compressed by isometric Y.
    const r=e.radius||98;c.save();c.translate(x,y);c.scale(1,.72);c.rotate(e.angle);
    c.strokeStyle="#c1c9bb";c.lineWidth=1.4;c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-1.12,1.12);c.closePath();c.stroke();
    for(let j=0;j<3;j++){const a=(j-1)*.52,rr=r*(.45+.55*t);c.strokeStyle=j%2?"#a8b8b2":"#f2dfbf";c.lineWidth=2;c.beginPath();c.arc(0,0,rr,a-.18,a+.24);c.stroke();}
    c.restore();
   }else if(e.kind==="ashasArc"&&e.stage==="cast"){
    weaponEllipse(x,y-12,7+t*6,5+t*4,"#ffe1a3",1.3);
   }else if(e.kind==="gust"&&e.stage==="cast"){
    // The true gust is a circular world-space knockback, expanded into two
    // wind fronts at the actual radius (elliptical isometric projection).
    const r=(e.radius||72)*(.32+.68*t);
    c.strokeStyle="#cce9e9";c.lineWidth=2;
    weaponEllipse(x,y,r,r*.72,"#cce9e9",2);weaponEllipse(x,y,r*.79,r*.57,e.evo?"#b1f8dd":"#7da7b7");if(e.evo){weaponEllipse(x,y,r*.52,r*.37,"#82e8c8",3);weaponEllipse(x,y,r*.91,r*.66,"#efffed",2.5);}
    for(let k=0;k<6;k++){
     const a=e.angle+k*Math.PI/3+t*.5,rx=r*(.78+k%2*.12);
     c.beginPath();c.ellipse(x,y,rx,rx*.72,0,a,a+.26);c.strokeStyle=k%2?"#f1ffff":"#9cc8d8";c.lineWidth=k%2?3:1.5;c.stroke();
    }
   }else if(e.kind==="voidBeam"&&e.stage==="cast"){
    const r=e.radius||p.range+35,tx=X(e.x+Math.cos(e.angle)*r),ty=Y(e.y+Math.sin(e.angle)*r)-12;
    line(x,y-12,tx,ty,e.evo?"#a146c9":"#533572",e.evo?11:7);line(x,y-12,tx,ty,e.evo?"#f0aaff":"#ba86f2",e.evo?5:3);line(x,y-12,tx,ty,"#fff0ff",1.4);
    if(e.evo){const mx=(x+tx)/2,my=(y-12+ty)/2;weaponEllipse(mx,my,17+11*t,9+8*t,"#f6b8ff",1.5);}
   }else if(e.kind==="runeMine"||e.kind==="hammer"||e.kind==="vortex"||e.kind==="boneShield"||e.kind==="dawnWard"||(e.kind==="ice"&&e.evo&&e.radius>0)){
    const r=e.radius||24,rr=r*(.25+.75*t),ry=rr*.72,advanced=e.evo;
    if(e.kind==="runeMine"){
     const col=advanced?"#f4cb70":"#7ed1ab";weaponEllipse(x,y,rr,ry,col,2);weaponEllipse(x,y,rr*.6,ry*.6,col,1);
     for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;rect(x+Math.cos(a)*rr-2,y+Math.sin(a)*ry-2,4,4,col);}
     if(advanced)weaponEllipse(x,y,rr*.85,ry*.85,"#e5f5a1",1.5);
    }else if(e.kind==="hammer"){
     const col=advanced?"#ffe1a0":"#d59b57";weaponEllipse(x,y,rr,ry,col,2.4);
     line(x-rr,y,x+rr,y,col,1.3);line(x,y-ry,x,y+ry,col,1.3);rect(x-9,y-14-20*fade,18,8,col);rect(x-2,y-27-20*fade,4,14,"#72503c");
     if(advanced){weaponEllipse(x,y,rr*.86,ry*.86,"#fff5d5",2);for(let i=0;i<8;i++){const a=i*Math.PI/4;line(x,y,x+rr*Math.cos(a),y+ry*Math.sin(a),"#d9b872",1.1);}}
    }else if(e.kind==="vortex"){
     // If the optional art module is missing, one restrained contracting
     // outline preserves the pulse cue without bringing back opaque disks.
     const col=advanced?"#f4a1f6":"#ad79e1";
     for(let i=0;i<3;i++){const a=e.angle+i*Math.PI*2/3+t*3;const radius=r*(1-.46*t);c.beginPath();c.ellipse(x,y,radius,radius*.72,0,a,a+.65);c.strokeStyle=col;c.lineWidth=advanced?1.6:1.2;c.stroke();}
    }else if(e.kind==="boneShield"){
     const col=advanced?"#efc985":"#dfdfc7";weaponEllipse(x,y,rr,ry,col,2);
     for(let i=0;i<8;i++){const a=i*Math.PI/4,px=x+Math.cos(a)*rr,py=y+Math.sin(a)*ry;line(px,py-5,px,py+5,col,2);circle(px,py-5,2,col);circle(px,py+5,2,col);}
     if(advanced)weaponEllipse(x,y,rr*.78,ry*.76,"#f5e5bb",2);
    }else if(e.kind==="ice"){
     weaponEllipse(x,y,rr,ry,"#dcffff",3);for(let i=0;i<10;i++){let a=i*Math.PI/5;weaponPolygon(c,"#b1e9fa",x+rr*Math.cos(a),y+ry*Math.sin(a)-7,x+(rr-4)*Math.cos(a)-3,y+(ry-3)*Math.sin(a),x+(rr-4)*Math.cos(a)+3,y+(ry-3)*Math.sin(a));}
    }else{
     weaponEllipse(x,y-9,rr,ry,"#fff2b0",3);line(x,y-18,x,y+2,"#efe0a0",2);line(x-8,y-8,x+8,y-8,"#fff8dd",2);
    }
   }else if(e.kind==="chakram"){
    c.translate(x,y-9);c.rotate(t*12);for(let i=0;i<(e.evo?2:1);i++){c.beginPath();c.arc(0,0,(e.evo?10:7)+t*8+i*5,0,Math.PI*1.35);c.strokeStyle=e.evo?"#e7c98a":"#c4d6e6";c.lineWidth=2;c.stroke();c.rotate(Math.PI);}
   }else if(e.stage==="cast"){
    c.translate(x,y-12);c.rotate(screenAngle(e.angle));
    if(e.kind==="melee"){
     c.strokeStyle="#ecb65c";c.lineWidth=2;c.beginPath();c.arc(0,0,23+10*t,-1.05,1.05);c.stroke();
    }else if(e.kind==="hex"){
     const z=8+t*15;weaponEllipse(z,0,6+t*3,5+t*2,"#b6d59c",1.3);
     weaponPolygon(c,"#d4b8e4",z-2,-4,z+5,0,z-2,4,z-5,0);
     line(z-9,-3,z-3,0,"#a87fc1",1);line(z-9,3,z-3,0,"#a87fc1",1);
    }else if(e.kind==="lightning"){
     for(let k=0;k<4;k++){const a=k*Math.PI/2+t*1.7;line(7,0,7+Math.cos(a)*(8+t*4),Math.sin(a)*(8+t*4),"#a7edff",1.3);}
    }else if(e.kind==="multishot"){
     for(let i=-1;i<=1;i++)line(6,0,17+t*8,i*(4+7*t),e.evo?"#fff0c1":"#dfc894",i===0?2:1);
    }else if(e.kind==="dragon"){
     weaponPolygon(c,"#9b4931",5,-3,13,-4,20,0,13,4,5,3);
     weaponPolygon(c,"#ffe0a6",7,-1,15,-1,18,0,15,1,7,1);if(e.evo){line(4,0,24,-8,"#e66c9f",2.3);line(4,0,24,8,"#f1a4c6",2.3);}
    }else{
     const color=e.kind==="ice"?"#b6efff":e.kind==="poison"?"#bdd872":e.kind==="spear"?"#efe4c8":e.kind==="arrow"?"#eac56c":e.kind==="fire"?"#ff9855":e.kind==="bat"?"#cf6683":"#ba9bff";
     line(4,0,12+t*9,0,color,1.6);line(7,-3,13+t*6,-5,color);line(7,3,13+t*6,5,color);
    }
   }else if(e.kind==="poison"){
    // Splash followed by a low acid mist; actual persistent area drawn below.
    for(let i=0;i<5;i++){
     const a=i*Math.PI*2/5+e.born*.7,r=5+t*11;
     circle(x+Math.cos(a)*r,y-8+Math.sin(a)*r*.65,2.4+3*t,i%2?"#577d3b":"#a8cd65");
    }
   }else if(e.kind==="ice"){
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3+e.born*.82,r=4+18*t;
     const sx=x+Math.cos(a)*r,sy=y-10+Math.sin(a)*r*.72;
     weaponPolygon(c,i%2?"#97daee":"#e0faff",sx,sy-4,sx+3,sy+2,sx-2,sy+3);
    }
    weaponEllipse(x,y-5,5+18*t,3+12*t,"#b5efff",1.2);
   }else if(e.kind==="multishot"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle));
    for(let i=-2;i<=2;i++){const rr=6+t*13;line(0,0,rr,i*(2+3*t),e.evo?"#f8eaca":"#d4be95",i===0?1.8:1);}
   }else if(e.kind==="spear"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle||0));
    // Narrow puncture star with steel splinters aligned to its path.
    line(-5,0,15+17*t,0,e.evo?"#ffe299":"#f8eaca",2);if(e.evo){line(-7,-3,20+14*t,-3,"#daa65c",2);line(-7,3,20+14*t,3,"#fff2ad",2);}
    for(let i=-1;i<=1;i+=2)line(0,0,8+14*t,i*(3+7*t),"#c3d6d3",1.3);
    weaponPolygon(c,"#fff5cf",-2,-3,6,0,-2,3,0,0);
   }else if(e.kind==="arrow"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle||0));
    line(-5,0,9+t*8,0,e.evo?"#fff0c1":"#d4ad70",1.4);
    for(let i=-1;i<=1;i+=2){line(1,0,7+t*9,i*(3+5*t),"#e5c27b");rect(3+t*10,i*(4+5*t),1,1,"#e8dbc1");}
   }else if(e.kind==="blades"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle||0));c.lineWidth=e.evo?2.5:1.6;
    c.strokeStyle=e.evo?"#f4cbff":"#e1f3ee";c.beginPath();c.arc(-3,0,7+14*t,-1.2,1.3);c.stroke();
    if(e.evo){c.strokeStyle="#ac6eca";c.beginPath();c.arc(2,0,10+14*t,-1.3,.8);c.stroke();}
   }else if(e.kind==="melee"){
    c.translate(x,y-8);c.rotate(screenAngle(e.angle||0));
    c.lineWidth=3.4;c.strokeStyle="#dfbd79";c.beginPath();c.moveTo(-8,-5);c.quadraticCurveTo(7,-8,15+12*t,5);c.stroke();
    weaponPolygon(c,"#fff2c5",-2,-4,4,0,0,6,-3,1);
   }else if(e.kind==="dragon"){
    // Smouldering ember collapses into three drifting smoky plumes.
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3+e.born*.7,r=3+15*t;circle(x+Math.cos(a)*r,y-9+Math.sin(a)*r*.65-t*8,3+4*t,i===1?"#d18049":"#594039");}
    weaponPolygon(c,"#ffe0a6",x-3,y-9,x+1,y-14,x+5,y-9,x+1,y-5);
   }else if(e.kind==="fire"){
    const col=e.evo?"#e6bbff":"#ff8b47",r=5+23*t;
    weaponEllipse(x,y-9,r,r*.72,col,2);
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3+e.born*.6;
     rect(x+Math.cos(a)*r,y-9+Math.sin(a)*r*.72,2,2,i%2?col:"#fff3da");
    }
   }else if(e.kind==="lightning"){
    for(let i=0;i<5;i++){
     const a=i*Math.PI*2/5+t*.9,r=5+12*t;
     line(x,y-10,x+Math.cos(a)*r,y-10+Math.sin(a)*r*.65,e.evo?"#c6b5ff":"#b3f5ff",1.5);
    }
   }else if(e.kind==="gust"){
    weaponEllipse(x,y-6,9+t*12,5+t*8,"#d1e8e9");
   }else if(e.kind==="ashasArc"){
    for(const sign of [-1,1]){const a=e.angle+sign*.8,rr=5+t*9;weaponPolygon(c,sign<0?"#ffcd76":"#8cffe5",x+Math.cos(a)*rr-3,y-9+Math.sin(a)*rr*.72,x+Math.cos(a)*rr,y-12+Math.sin(a)*rr*.72,x+Math.cos(a)*rr+3,y-9+Math.sin(a)*rr*.72,x+Math.cos(a)*rr,y-6+Math.sin(a)*rr*.72);}
   }else if(e.kind==="leinadWeb"){
    // Confirmed collision only: a web net expands across the hit creature.
    drawLeinadWebMesh(x,y-9,5+8*t,fade*.9);
   }else if(e.kind==="leinadClaw"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle));for(let j=0;j<3;j++)line(-8,-7+j*5,7,1+j*5,"#ecd5b8",2);
   }else if(e.kind==="chapaEcho"){
    const rr=5+t*13;weaponEllipse(x,y-9,rr,rr*.72,"#d6eced",1.6);weaponEllipse(x,y-9,rr*.6,rr*.44,"#86b4c7",1.2);
   }else if(e.kind==="hex"){
    const rr=(e.radius||28)*(.35+.65*t);
    weaponEllipse(x,y,rr,rr*.72,"#96c09c",1.8);
    weaponEllipse(x,y,rr*.7,rr*.5,"#ad82c4",1.3);
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5+t*.8,xx=x+Math.cos(a)*rr*.74,yy=y+Math.sin(a)*rr*.52;weaponPolygon(c,"#d2dba1",xx-3,yy,xx,yy-3,xx+3,yy,xx,yy+3);}
   }else if(e.kind==="bat"){
    // Blood droplets arc down as the spectral bat dissolves.
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,r=4+9*t;circle(x+Math.cos(a)*r,y-9+Math.sin(a)*r*.8+t*t*8,2,"#b84c72");}
    weaponPolygon(c,"#f2a6b0",x-1,y-11,x+3,y-8,x-2,y-6);
   }else{
    // Arcane rune opens into a luminous diamond.
    c.strokeStyle=e.evo?"#e3ceff":"#bba0fa";c.lineWidth=1.4;
    const r=4+11*t;c.beginPath();c.moveTo(x,y-9-r);c.lineTo(x+r,y-9);c.lineTo(x,y-9+r);c.lineTo(x-r,y-9);c.closePath();c.stroke();
    rect(x-1,y-10,2,2,"#e9d8ff");
   }
   c.restore();
  }
  events.length=w;
 }
 function drawHammer(){
  if(!window.WeaponArtV2?.cue)return;
  for(const e of events){if(e.kind!=="hammer")continue;
   const age=anim-e.born;if(age<0||age>e.life)continue;
   const x=X(e.x),y=Y(e.y);if(!weaponVisible(x,y,Math.max(58,e.radius||0)))continue;
   const t=age/e.life;c.save();c.globalAlpha=1-t;window.WeaponArtV2.cue(c,e,x,y,t);c.restore();
  }
 }
 function drawLantern(){
  if(!window.WeaponArtV2?.cue)return;
  for(const e of events){if(e.kind!=="funeralLantern")continue;
   const age=anim-e.born;if(age<0||age>e.life)continue;
   const x=X(e.x),y=Y(e.y);if(!weaponVisible(x,y,Math.max(45,e.radius||0)))continue;
   c.save();window.WeaponArtV2.cue(c,e,x,y,age/e.life);c.restore();
  }
 }
 function drawVortex(){
  if(!window.WeaponArtV2?.cue)return;
  for(const e of events){if(e.kind!=="vortex")continue;
   const age=anim-e.born;if(age<0||age>e.life)continue;
   const x=X(e.x),y=Y(e.y);if(!weaponVisible(x,y,Math.max(45,e.radius||0)))continue;
   c.save();window.WeaponArtV2.cue(c,e,x,y,age/e.life);c.restore();
  }
 }
 return Object.freeze({draw,drawHammer,drawLantern,drawVortex,primaryShotOffset,bowShotOffset:primaryShotOffset,necromancerPrimaryPose:()=>necromancerBodyCast,witchPrimaryPose:()=>witchBodyCast,heraldPrimaryPose,arachnidClawPose,dragonAttacking:()=>anim-dragonBreath<.27,dragonAngle:()=>dragonAngle,get active(){return events.length;}});
})();

// Dark-fantasy drake atlas. Native-pixel stages; only the 6×6×2 requested
// wing/jaw poses enter the cache. No RNG and no gameplay state mutation.
const dragonFrames=new Map();
const dragonSizes=[12,15,19,24,29,44];
function dragonFrame(frame,attack,rank=1,evolved=false){
 const stage=evolved?6:Math.max(1,Math.min(5,Math.round(rank)||1));
 frame=((Math.floor(frame)%6)+6)%6;
 const key=(stage-1)*12+frame+(attack?6:0);
 if(dragonFrames.has(key))return dragonFrames.get(key);
 const cv=document.createElement("canvas"),size=dragonSizes[stage-1];cv.width=cv.height=size;
 const q=cv.getContext("2d");q.imageSmoothingEnabled=false;
 q.scale(size/48,size/48);q.translate(24,24);
 const s=(stage-1)/5,elder=stage===6;
 const P=elder?{ink:"#151017",dark:"#47232a",body:"#935244",lit:"#bd825c",shine:"#f8c58a",bone:"#dec4a3",wing:"#78363e",wingLit:"#a65b57"}
 :{ink:"#13171a",dark:stage<3?"#455044":"#343739",
 body:["#80917a","#758779","#718772","#667e80","#7d8161"][stage-1],
 lit:["#adb49b","#a9ae92","#a0b096","#9aafb0","#b1a67d"][stage-1],
 shine:"#d2c49c",bone:"#c5ae89",
 wing:["#655765","#655461","#635365","#4d5a6e","#68594a"][stage-1],
 wingLit:["#968084","#8f737e","#9c788c","#8090a1","#a28b68"][stage-1]};
 const poly=(col,...pts)=>weaponPolygon(q,col,...pts);
 const line=(col,width,...pts)=>{q.strokeStyle=col;q.lineWidth=width;q.beginPath();q.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)q.lineTo(pts[i],pts[i+1]);q.stroke();};
 const px=(col,x,y,w=1,h=1)=>{q.fillStyle=col;q.fillRect(x,y,w,h);};
 const wing=[21,16,10,7,13,19][frame]*(.8+.2*s),tail=[-2,-1,1,3,2,0][frame];
 // Long, serpentine tail with a hooked end; younger hatchlings have a compact curl.
 const t=-16-5*s;
 poly(P.ink,-7,-3,-12,-2,t,1,t-3,tail+4,t-1,tail+9,t+4,tail+8,t+3,tail+4,t+2,tail+6,t-1,tail+5,t+1,3,-8,3);
 line(P.body,2.4,-9,0,t+1,1,t-1,tail+4,t+1,tail+7,t+3,tail+6);
 if(stage>=3){for(let i=0;i<3;i++){const x=-10-i*3;poly(P.bone,x,-1,x-1,-4,x-2,0);}}
 // Two articulated bat wings: shoulder, elbow, raised thumb and three
 // scalloped finger membranes. A little asymmetry makes the flap three-dimensional.
 for(const side of [-1,1]){
  const h=wing*(side<0?.93:1),root=side*2,tip=side*h,elbow=side*h*.56,trailing=side*h*.74;
  poly(P.ink,-5,root,1,elbow,7,tip,8,tip-side*3,1,trailing,-6,side*h*.92,-7,side*h*.54,-16,side*h*.65,-12,side*h*.30,-14,side*3,-5,root);
  poly(P.wing,-4,root,2,elbow,6,tip-side*2,0,trailing,-6,side*h*.78,-7,side*h*.47,-14,side*h*.57,-10,side*h*.28);
  poly(P.wingLit,-3,root,2,elbow,6,tip-side*2,-1,trailing,-3,elbow);
  line(P.dark,1.3,-4,root,2,elbow,6,tip-side*2);
  line(P.bone,stage>=4?1.15:.8,-4,root,2,elbow,6,tip-side*2);
  line(P.dark,1.1,2,elbow,-6,side*h*.77);
  line(P.dark,1.1,2,elbow,-14,side*h*.57);
  if(stage>=4){poly(P.bone,6,tip-side*2,9,tip,8,tip-side*4);line(P.wingLit,.75,-8,side*h*.35,-5,side*h*.49);}
 }
 // Four folded legs; dark wrists and ivory talons.
 for(const side of [-1,1]){
  poly(P.ink,-9,side*2,-9,side*7,-5,side*10,-3,side*8,-5,side*5,-3,side*2);
  poly(P.body,-8,side*3,-8,side*6,-5,side*8,-4,side*6,-5,side*3);
  poly(P.ink,1,side*3,4,side*8,9,side*6,7,side*4,5,side*2);
  poly(P.lit,2,side*3,4,side*6,7,side*5,5,side*3);
  if(stage>=2){px(P.bone,-5,side*9-(side<0?1:0),2,1);px(P.bone,7,side*6-(side<0?1:0),2,1);}
 }
 // Broad chest and armoured tapered rump, ventral plates and dorsal ridges.
 const thick=stage===1?4:5+s*2;
 poly(P.ink,-11,-1,-8,-thick,0,-thick-1,6,-5,9,0,6,5,0,thick+1,-8,thick);
 poly(P.dark,-9,-1,-7,-thick+1,1,-thick,6,-3,7,1,4,4,-4,thick-1,-8,3);
 poly(P.body,-8,-2,-4,-thick+1,1,-thick+1,6,-3,4,1,-2,2,-7,1);
 poly(P.lit,-6,-2,-3,-thick+2,0,-thick+2,2,-2,-1,0);
 poly(P.lit,-5,3,-1,3,4,2,3,4,-2,thick-1);
 if(stage>=2){for(let i=0;i<3;i++){px(P.dark,-6+3*i,2,1,2);px(P.shine,-5+i*3,-3,1,1);}}
 if(stage>=3){for(let i=0;i<(elder?5:3);i++){const x=-8+i*3;poly(P.bone,x,-thick+2,x+1,-thick-2-(elder?1:0),x+2,-thick+1);}}
 // Distinct S-shaped neck, wedge-shaped scaled skull, separated muzzle.
 // The hatchling has a rounded head; old dragons have longer snouts, horns and cheek fins.
 const n=9+3*s,m=18+3*s;
 poly(P.ink,3,-4,6,-6,n,-6,n+3,-5,m-2,-4,m+1,-2,m+1,1,m-1,4,n+2,5,n-1,2,6,4,4,1);
 poly(P.body,5,-3,7,-5,n,-4,n+3,-3,m-2,-3,m,-1,m-1,2,n+2,3,n,1,7,1,5,0);
 poly(P.lit,8,-4,n+2,-3,m-2,-2,n+3,0,n,0,7,-1);
 // Cheek fin, brow horn, split jaws with bright internal embers.
 if(stage>=2)poly(P.ink,n-1,-4,n-5,-9,n-6,-6,n-3,-2);
 if(stage>=3){poly(P.bone,n-1,-4,n-5,-9,n-5,-6,n-3,-3);poly(P.bone,n-1,3,n-5,8,n-4,4);}
 if(elder){poly(P.ink,n+1,-4,n-2,-12,n-5,-13,n-2,-7,n-3,-4);poly(P.bone,n,-5,n-3,-11,n-5,-13,n-3,-7);poly(P.bone,n+1,4,n-2,10,n-2,5);px(P.shine,n+2,-2,2,1);}
 px("#e5b448",n+2,-2,2,1);px(P.ink,n+3,-2);
 px(P.dark,m-2,-1,1,1);
 if(attack){
  poly(P.ink,n+2,1,m,0,m+2,5,m,7,n+2,5,n+1,3);
  poly("#822e2e",n+3,1,m,1,m,4,n+3,4);
  px("#ef9e57",m-2,2,2,1);px("#fff1c8",m-1,2,1,1);
  poly(P.bone,m-1,1,m-2,3,m-3,1);
  poly(P.body,n+3,5,m,5,m-1,6,n+3,5);
 }else line(P.ink,1.3,n+3,2,m,1);
 dragonFrames.set(key,cv);return cv;
}
function drawDragonSprite(v,t){
 if(!v)return;
 const x=X(v.x),gy=Y(v.y),altitude=Number.isFinite(v.altitude)?v.altitude:12;
 const y=gy-altitude,attack=!!v.attack;
 const evolved=!!v.evolved,rank=Math.max(1,Math.min(5,v.rank||1));
 const angle=Number.isFinite(v.angle)?v.angle:0;
 const frame=Math.floor(t*(v.phase==="breath"?9:rank===1?16:12))%6;
 const art=window.WeaponArtV2,cv=art?art.dragonAsset(rank,evolved,frame,attack):dragonFrame(frame,attack,rank,evolved),size=dragonSizes[evolved?5:rank-1];
 const a=screenAngle(angle);
 if(evolved&&Number.isFinite(v.targetX)&&Number.isFinite(v.targetY)){
  const tx=X(v.targetX),ty=Y(v.targetY),r=Math.max(0,v.radius||0),p=clamp(v.progress||0,0,1);
  if(r>0&&(v.phase==="outbound"||v.phase==="breath")){
   // Exact impact footprint: the ring is an advance warning; later the
   // same disc fills with low coals and flame tongues as actual breath runs.
   c.save();c.globalAlpha=v.phase==="outbound"?.36:.74;
   weaponEllipse(tx,ty,r,r*.72,"#d28a55",1.3);
   c.globalAlpha=v.phase==="outbound"?.08:.18;
   weaponEllipse(tx,ty,r,r*.72,"#b35736",1,true);c.restore();
   if(v.phase==="breath"){
    c.save();
    const count=window.gameSettings?.graphics==="low"?8:16;
    for(let i=0;i<count;i++){
     const th=i*2.39996323,rr=r*.90*Math.sqrt((i+.5)/count);
     const fx=tx+Math.cos(th)*rr,fy=ty+Math.sin(th)*rr*.72;
     const born=(i%7)/12,life=clamp((p-born)*4,0,1),h=(4+12*Math.sin(Math.PI*life))*Math.sin(life*Math.PI*.85);
     if(life<=0)continue;
     c.globalAlpha=.72*(1-p*.4);
     weaponPolygon(c,"#a44730",fx-3,fy,fx+3,fy,fx+2,fy-h*.6,fx-1,fy-h,fx-2,fy-h*.45);
     weaponPolygon(c,"#ed9a50",fx-1,fy-1,fx+2,fy-1,fx,fy-h*.66);
     if(h>7)rect(fx,fy-h-2,1,1,"#eec8a0");
    }
    c.restore();
   }
  }
  if(v.phase==="breath"){
   // Direction and origin follow actual flight; sweeping jet fans out
   // toward the real locked impact center, never a cosmetic extra attack.
   const mx=x+Math.cos(a)*size*.38,my=y+Math.sin(a)*size*.38;
   const theta=Math.atan2(ty-my,tx-mx),spread=Math.min(19,r*.36);
   const length=Math.hypot(tx-mx,ty-my),edge=spread*(.7+.3*Math.sin(p*7));
   c.save();c.translate(mx,my);c.rotate(theta);
   c.globalAlpha=.78;
   // Ragged, overlapping tongues rather than a straight energy beam.
   // Widening and turbulence are deterministic and follow sweep progress.
   for(let j=0;j<7;j++){
    const u=j/7,z=length*u,end=length*Math.min(1.05,u+.36);
    const w=2+edge*(u*.75+.18),bend=Math.sin(p*15+j*2.7)*w*.45;
    weaponPolygon(c,"#753427",z,bend-w*.65,(z+end)*.5,bend-w,end,bend-w*.3,end+2,bend+w*.3,(z+end)*.5,bend+w,z,bend+w*.4);
    weaponPolygon(c,"#cb5831",z,bend-w*.35,(z+end)*.5,bend-w*.75,end,bend,end-4,bend+w*.5,(z+end)*.5,bend+w*.42);
    weaponPolygon(c,"#ffb05d",z+1,bend-w*.22,(z+end)*.5,bend-w*.47,end-3,bend,(z+end)*.5,bend+w*.30);
    if(j<4){weaponPolygon(c,"#ffdfa1",z+1,bend-.5,(z+end)*.5,bend-w*.21,end-7,bend,(z+end)*.5,bend+w*.18);}
   }
   c.restore();glow(tx,ty,Math.min(42,r*.7),"#bd6037");
  }
 }
 // The ground shadow stays at the simulated position while altitude rises.
 weaponEllipse(x,gy,Math.max(3,size*.29),Math.max(1.5,size*.105),"#0d0b12a6",1,true);
 c.save();c.imageSmoothingEnabled=!!art;
 c.translate(Math.round(x),Math.round(y+Math.sin(t*11)*.65));
 c.rotate(a);c.drawImage(cv,-size/2,-size/2,size,size);c.restore();
 if(attack&&!evolved)glow(x+Math.cos(a)*size*.36,y+Math.sin(a)*size*.36,Math.max(7,size*.53),"#b36a3c");
}

function drawPoisonPool(pool){
 const x=X(pool.x),y=Y(pool.y),r=pool.radius;
 if(!weaponVisible(x,y,r+12))return;
 if(window.WeaponArtV2){window.WeaponArtV2.pool(c,x,y,r,!!pool.evolution,anim,pool.life);return;}
 c.save();c.globalAlpha=Math.min(.56,pool.life*.22);
 weaponEllipse(x,y,r,r*.72,"#273b25",1,true);
 weaponEllipse(x,y,r*.82,r*.58,pool.evolution?"#415b7a":"#618b43",1,true);
 weaponEllipse(x,y,r,r*.72,pool.evolution?"#9f96f5":"#8cb65e",pool.evolution?2.3:1.4);if(pool.evolution)weaponEllipse(x,y,r*.72,r*.50,"#b6d59c",1.4);
 const bubbles=window.gameSettings?.graphics==="low"?3:6;
 for(let i=0;i<bubbles;i++){
  const a=i*Math.PI*2/bubbles+anim*.58,rr=r*(.35+.1*(i%3)),b=2+Math.sin(anim*4+i)*1.3;
  weaponEllipse(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.72,Math.max(1,b),Math.max(1,b*.76),i%2?"#b4d977":"#779b4f",1);
 }
 c.restore();glow(x,y,r,"#80b64b");
}
function drawFrozenArmor(e,x,y){
 const scale=e.big?1.8:1,thawing=!e.big&&e.frozen<=.32;
 c.save();c.globalAlpha=Math.min(.84,e.frozen*1.2+.22);
 weaponEllipse(x,y-1,13*scale,6*scale,"#a4e7f7",1.2);
 for(let i=0;i<3;i++){
  const sx=x+(i-1)*7*scale,sy=y-3-(i===1?4:0)*scale;
  weaponPolygon(c,"#72b9d1",sx-3*scale,sy,sx,sy-7*scale,sx+3*scale,sy,sx+1*scale,sy+3*scale);
  line(sx,sy-6*scale,sx-1*scale,sy+2*scale,"#d8fbff",1);
 }
 // Cracked bright outlines on ordinary bodies during the last .32s are
 // purely a truthful thaw cue; no invulnerability or extra grace period.
 if(thawing){
  c.globalAlpha=.92;c.strokeStyle="#d8fbff";c.lineWidth=1.3;
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;c.beginPath();c.ellipse(x,y-1,13*scale,6*scale,0,a+.16,a+1.52);c.stroke();}
  line(x-4*scale,y-7*scale,x-1*scale,y-3*scale,"#e8ffff",1.3);
  line(x-1*scale,y-3*scale,x+3*scale,y-5*scale,"#e8ffff",1.3);
 }
 c.restore();
}

// Small transparent mesh, shared by actual impact and existing slowdown state.
function drawLeinadWebMesh(x,y,r,alpha=.72){
 c.save();c.globalAlpha*=alpha;c.strokeStyle="#e5d9d4";c.lineWidth=1;c.beginPath();
 for(let j=0;j<6;j++){const a=j*Math.PI/3,b=a+Math.PI/3;const ax=x+Math.cos(a)*r,ay=y+Math.sin(a)*r*.76;
  c.moveTo(x,y);c.lineTo(ax,ay);
  for(const z of [.48,1]){c.moveTo(x+Math.cos(a)*r*z,y+Math.sin(a)*r*z*.76);c.quadraticCurveTo(x+Math.cos((a+b)/2)*r*z*.80,y+Math.sin((a+b)/2)*r*z*.62,x+Math.cos(b)*r*z,y+Math.sin(b)*r*z*.76);}
 }c.stroke();c.restore();
}
function drawWeaponProjectile(b){
 let x=X(b.x),y=Y(b.y)-12;
 const kind=b.kind==="multishot"?(b.baseKind||"magic"):(b.kind||(b.fire?"fire":"magic"));
 if(kind==="arrow"||kind==="magic"||kind==="hex"){const at=WeaponVisuals.primaryShotOffset(b);if(at){x+=at.x;y+=at.y;}}
 if(!weaponVisible(x,y,kind==="leinadWeb"?190:32))return;
 if(kind==="spiderSpit"){ArsenalFX.spit(b,x,y);return;}
 if(kind==="leinadWeb"){
  // A real projectile trails a thin filament from its exact immutable
  // spinneret origin, while a compact moving knot makes the hit readable.
  const ox=Number.isFinite(b.originX)?X(b.originX):x,oy=Number.isFinite(b.originY)?Y(b.originY)-12:y;
  c.save();c.globalAlpha=.55;c.strokeStyle="#e5dbdf";c.lineWidth=1.1;c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo((ox+x)/2,(oy+y)/2+2*Math.sin(anim*9+(b.webIndex||0)),x,y);c.stroke();c.restore();
  drawLeinadWebMesh(x,y,4.5,.9);return;
 }
 const multi=b.castKind==="multishot"||b.kind==="multishot";
 const custom=weaponDefinitions.get(kind)?.drawProjectile;
 if(custom){custom(b,x,y);return;}
 const evo=!!(b.evolution??(kind==="fire"?p.evoFire:(kind==="arrow"||kind==="magic"||kind==="bat"||kind==="hex"||kind==="ashasArc")?p.evoMulti:false));
 if(window.WeaponArtV2?.projectile(c,b,x,y,kind,evo,multi,anim))return;
 let col="#a78be2",light=16;
 c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy*.72,b.vx));
 if(multi){line(-19,2,-7,0,evo?"#f8e4ae99":"#b9a17f80",1);line(-19,-2,-7,0,evo?"#f8e4ae99":"#b9a17f80",1);}
 if(kind==="spear"){
  col=evo?"#ffd58c":"#e5d6b1";light=evo?25:19;if(evo){line(-32,-2,-12,-2,"#f2c87e",2);line(-32,2,-12,2,"#e6c376",2);}
  line(-25,0,-12,0,"#b9b6a45e",1.4);line(-16,0,8,0,"#503f36",3.1);line(-16,0,8,0,"#cfbb8f",1.4);
  weaponPolygon(c,"#4f5c68",5,-3,16,0,5,3,7,0);
  weaponPolygon(c,"#edf3ed",7,-1,16,0,7,1);rect(-10,-2,3,4,"#d9b968");
 }else if(kind==="poison"){
  col=evo?"#b3b0f4":"#91c657";light=evo?29:23;if(evo)weaponEllipse(0,0,10,7,"#c4b8ff",1.5);
  for(let i=0;i<3;i++){circle(-10-i*5,Math.sin(anim*8+i)*3,1.4+i*.6,"#678b4488");}
  c.rotate(Math.sin(anim*9)*.35);
  weaponPolygon(c,"#283e2e",-7,-5,2,-6,5,-3,7,-3,7,3,5,3,2,6,-7,5,-9,0);
  weaponPolygon(c,"#91c887",-6,-4,2,-4,4,-2,4,2,2,4,-6,4,-7,0);
  rect(-5,0,8,3,"#567f33");rect(-5,-3,2,1,"#e3f5b5");rect(5,-3,3,6,"#c8ac75");
  circle(0,1.3,1,"#e7ee92");
 }else if(kind==="ice"){
  col=evo?"#eafcff":"#75d9ef";light=evo?32:26;if(evo){weaponEllipse(0,0,12,9,"#ccffff",2);line(-16,-4,-1,-4,"#eefcff",1.4);line(-16,4,-1,4,"#bbf8ff",1.4);}
  for(let i=0;i<3;i++)weaponPolygon(c,"#80cee288",-10-i*5,-2+i,-14-i*5,0,-10-i*5,3+i);
  weaponPolygon(c,"#407caa",-8,-4,1,-7,9,-3,11,1,3,7,-8,3);
  weaponPolygon(c,"#8be2f1",-7,-3,1,-6,9,-2,3,1,2,6,-5,3);
  weaponPolygon(c,"#e0fcff",1,-6,9,-2,3,1,-1,-2);line(3,1,2,6,"#d1f6ff");
 }else if(kind==="dragon"){
  col=evo?"#ef9355":"#c87946";light=evo?28:19;if(evo){line(-27,-3,0,-3,"#e67daa",2.3);line(-24,4,0,4,"#b45fcb",2.3);}
  for(let i=0;i<4;i++)circle(-6-i*5,Math.sin(anim*13+i)*2,2.1+i*.7,"#61476788");
  weaponPolygon(c,"#763f2b",-12,-3,1,-5,7,0,1,5,-10,3,-4,0);
  weaponPolygon(c,"#d48043",-8,-2,1,-4,6,0,1,4,-8,2,-2,0);
  weaponPolygon(c,"#fff0be",-2,-1,5,0,-2,1,0,0);
 }else if(kind==="raven"){
  col=evo?"#c2afc6":"#88828e";light=0;const flap=Math.sin(anim*20+b.x*.07)*5;
  weaponPolygon(c,"#25242e",9,0,2,-3,-9,-3-flap,-14,-8-flap,-10,0,-12,7+flap,-4,4+flap,2,3);
  weaponPolygon(c,col,-6,-2-flap,-10,-6-flap,-8,0,-10,5+flap,-4,3);
  weaponPolygon(c,"#af9c73",8,-1,12,0,8,2);circle(6,-1.5,1.1,evo?"#f5c485":"#be625a");
 }else if(kind==="chakram"){
  col=evo?"#ffe0a2":"#aac5e0";light=evo?24:16;c.rotate(anim*(b.returning?-16:16));
  c.strokeStyle=col;c.lineWidth=3.6;c.beginPath();c.arc(0,0,evo?9:7,0,Math.PI*1.65);c.stroke();
  c.strokeStyle="#eef5ff";c.lineWidth=1.2;c.beginPath();c.arc(0,0,evo?12:9,.12,Math.PI*1.6);c.stroke();
  if(evo){c.strokeStyle="#925be0";c.lineWidth=1.8;c.beginPath();c.arc(0,0,5,0,Math.PI*1.5);c.stroke();}
 }else if(kind==="fire"){
  col=evo?"#d797ff":"#ff8b47";light=evo?36:29;
  for(let i=0;i<3;i++)circle(-7-i*4,Math.sin(anim*15+i)*3,2+i*.55,evo?"#9955c48a":"#d266328f");
  circle(0,0,evo?8:6,evo?"#522a7c":"#933529");
  circle(0,0,evo?6:4.7,col);circle(2,-1,evo?3.5:2.8,evo?"#fff1ff":"#ffe6a3");
  if(evo){c.strokeStyle="#ecd2ff";c.lineWidth=1.2;c.beginPath();c.arc(0,0,11,anim*9,anim*9+2.7);c.stroke();}
  else{rect(-5,-4,2,2,"#ffc273");rect(-6,3,2,2,"#f6b15f");}
 }else if(kind==="arrow"){
  col=evo?"#ffedab":"#e3b759";light=evo?25:16;
  if(evo){line(-23,2,4,2,"#ecc68880",1.5);line(-23,-2,4,-2,"#fff3b280",1.5);}
  line(-12,0,9,0,"#705136",2.5);line(-12,0,9,0,"#e8c779",1.4);
  weaponPolygon(c,"#914c49",-14,-4,-7,-1,-10,0,-7,1,-14,4,-11,0);
  weaponPolygon(c,evo?"#fff4c0":"#f5e8ca",14,0,6,-3,7,0,6,3);
 }else if(kind==="ashasArc"){
  // Two cyan / violet hand-cast bolts with unique paired crystal silhouette.
  const violet=(b.hand??1)<0;col=violet?"#bba1f1":"#91c7fa";light=evo?26:18;
  line(-16,-2,-6,-2,violet?"#a38adb":"#7fa7da",1.4);line(-16,2,-6,2,violet?"#a38adb":"#7fa7da",1.4);
  weaponPolygon(c,"#37425f",-7,0,-2,-5,7,-2,11,0,7,2,-2,5);
  weaponPolygon(c,col,-5,0,-1,-3,6,-1,9,0,6,1,-1,3);
  weaponPolygon(c,"#eef5ff",-1,-2,6,0,-1,2);if(evo)weaponEllipse(1,0,11,7,col,1.2);
 }else if(kind==="hex"){
  // A green-violet rotating hex seal with a solid faceted moonstone core.
  col=evo?"#d3e6a3":"#9dcb9c";light=evo?27:21;
  for(let i=0;i<3;i++){const yy=Math.sin(anim*12+i*2)*4;line(-7-i*5,yy,-12-i*5,yy+2,"#9f78bf88",1.4);}
  c.strokeStyle="#b488c9";c.lineWidth=1.6;c.beginPath();c.arc(0,0,evo?10:8,anim*9,anim*9+Math.PI*1.7);c.stroke();
  weaponPolygon(c,"#273c38",-7,0,-3,-5,4,-6,8,0,3,6,-3,5);
  weaponPolygon(c,col,-5,0,-2,-4,4,-4,6,0,2,4,-2,3);
  weaponPolygon(c,"#e8f4c8",-1,-3,4,-2,3,2,-1,1);
  if(evo)weaponEllipse(0,0,12,8,"#e2bcf0",1.2);
 }else if(kind==="bat"){
  col=evo?"#c96d9d":"#a95678";light=21;
  // Cached six-frame hand-drawn bat (broad wings, two pointed ears, tiny torso).
  if(window.drawMorbiusBat){c.rotate(-Math.atan2(b.vy*.72,b.vx));window.drawMorbiusBat(Math.floor(anim*18),evo);}
  else weaponPolygon(c,"#552d4c",-3,0,-12,-12,-5,-7,-5,-2,7,-4,11,-2,12,0,11,2,7,4,-5,2,-5,7,-12,12);
 }else{
  col=evo?"#dbc0ff":"#a488e8";light=evo?24:17;
  line(-16,0,-5,0,"#9274d580",2);
  weaponPolygon(c,"#523679",-7,0,-1,-6,8,0,-1,6);
  weaponPolygon(c,col,-4,0,0,-4,6,0,0,4);circle(1,0,2,"#eee3ff");
  if(evo){line(-8,-5,8,-2,"#ebe1ff");line(-8,5,8,2,"#ebe1ff");}
 }
 c.restore();glow(x,y,light,col);
}

function drawRunWeaponZones(){
 for(const z of weaponZones){const x=X(z.x),y=Y(z.y),r=z.radius;if(!weaponVisible(x,y,r+18))continue;c.save();
  if(window.WeaponArtV2?.zone(c,x,y,z,anim)){c.restore();continue;}
  if(z.kind==="runeMine"){
   const col=z.evolution?"#f4ce81":"#82d9b1";c.globalAlpha=z.arm>0?.50:.82+.12*Math.sin(anim*6);
   weaponEllipse(x,y,r,r*.72,col,1.2);weaponEllipse(x,y,13,9,col,1.6);weaponPolygon(c,"#243a35",x,y-8,x+8,y,x,y+8,x-8,y);line(x-5,y,x+5,y,col,1.3);line(x,y-5,x,y+5,col,1.3);
   if(z.evolution)weaponEllipse(x,y,r*.78,r*.56,"#fff1c6",1.5);
  }else if(z.kind==="funeralLantern"){
   const col=z.evolution?"#d7ad68":"#9c9b8a",opened=5*(1-Math.min(1,z.arm/(z.pulses===(z.evolution?5:4)?.30:.64)));c.globalAlpha=.9;
   weaponPolygon(c,"#25221f",x-14,y-10,x+12,y-10,x+15,y-14,x+15,y-1,x+12,y+4,x-14,y+4);
   rect(x-12,y-8,24,10,col);rect(x-8,y-8,3,10,"#423629");rect(x+5,y-8,3,10,"#423629");
   weaponPolygon(c,"#b0a081",x-14,y-10-opened,x+12,y-10-opened,x+15,y-14,x-11,y-14);
  }else if(z.kind==="hammer"||z.kind==="hammerShock"){
   const col=z.evolution?"#f8db9b":"#bb8d63",progress=1-Math.min(1,z.arm/.42);c.globalAlpha=.6+.3*progress;
   weaponEllipse(x,y,r,r*.72,col,2.3);line(x-r,y,x+r,y,col,1);line(x,y-r*.72,x,y+r*.72,col,1);
   if(z.kind==="hammer"){const fall=35*(1-progress);rect(x-10,y-fall-9,20,10,col);rect(x-2,y-fall-24,4,16,"#8a6847");}
   if(z.evolution)weaponEllipse(x,y,r*.78,r*.56,"#ffeaaa",2.0);
  }else if(z.kind==="vortexEcho"){
   // Pending echo is not another hit or second visible disk. The actual
   // echo pulse owns its own presentation on the authoritative .36s tick.
  }c.restore();
 }
 if(p.boneWard>0&&p.boneCharges>0){const x=X(p.x),y=Y(p.y)-5,r=p.boneRadius,evo=isWeaponEvolved("boneShield"),col=evo?"#f4d18c":"#d8dcc7";
  c.save();c.globalAlpha=.74;weaponEllipse(x,y,r,r*.72,col,1.8);if(evo)weaponEllipse(x,y,r*.82,r*.59,"#eecda5",1.6);
  for(let i=0;i<p.boneCharges;i++){const a=i*Math.PI*2/p.boneCharges+anim*.3;circle(x+Math.cos(a)*r,y+Math.sin(a)*r*.72,3,col);}c.restore();
 }
 if(p.wardRank>0&&p.wardCD<=0){const x=X(p.x),y=Y(p.y)-12;c.save();c.globalAlpha=.5+.3*Math.sin(anim*3);weaponEllipse(x,y,18,22,"#f0dd9e",1.3);c.restore();}
}
function drawOrbitingBlades(){
 const count=p.blades||0;if(!count)return;
 const evo=!!p.evoBlades,r=evo?56:43,px=W/2,py=H/2;
 for(let i=0;i<count;i++){
  const a=time*3+i*Math.PI*2/count,x=px+Math.cos(a)*r,y=py+Math.sin(a)*r*.72;
  c.save();
  c.strokeStyle=evo?"#ccabc877":"#e0e9e45c";c.lineWidth=evo?2:1;
  c.beginPath();c.ellipse(px,py,r,r*.72,0,a-.36,a);c.stroke();
  c.translate(x,y-7);c.rotate(screenAngle(a+Math.PI/2));
  if(window.WeaponArtV2){window.WeaponArtV2.drawRelic(c,"dagger",0,0,evo?30:25,evo);c.restore();continue;}
  if(evo){
   weaponPolygon(c,"#3d263f",-8,-4,9,-5,13,0,9,3,1,4,4,0,-8,0);
   weaponPolygon(c,"#cf94d3",-6,-3,9,-4,12,0,8,2,3,2,6,-1,-6,-1);
   weaponPolygon(c,"#ebd1f3",-7,2,6,4,10,7,6,8,-6,5);
   rect(-6,-3,3,7,"#c9a96f");
  }else{
   weaponPolygon(c,"#4f5b61",-7,-3,8,-3,13,0,9,3,-5,3);
   weaponPolygon(c,"#d9e8ea",-7,-2,8,-2,12,0,8,2,-5,1);
   rect(-7,-3,3,6,"#c99e56");rect(-11,-1,5,2,"#5a4130");
  }
  c.restore();
  if(evo)glow(x,y-7,17,"#d19ccf");
 }
}
function drawLightningEffect(f){
 const x=X(f.x),y=Y(f.y)-10,x2=X(f.x2),y2=Y(f.y2)-10;
 const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 const segments=window.gameSettings?.graphics==="low"?4:7;
 const evo=!!(f.evolution??p.evoBolt);
 if(window.WeaponArtV2){window.WeaponArtV2.lightning(c,x,y,x2,y2,f,evo,anim);return;}
 let px=x,py=y;
 for(let i=1;i<=segments;i++){
  const t=i/segments,off=i===segments?0:Math.sin(i*17.73+f.x*.06+f.y*.04+Math.floor(anim*35))*Math.min(8,len*.12);
  const qx=x+dx*t+nx*off,qy=y+dy*t+ny*off;
  line(px,py,qx,qy,evo?"#9579ed88":"#3f9fcd88",evo?5:3.3);
  line(px,py,qx,qy,evo?"#e4d8ff":"#bff8ff",evo?2.2:1.5);
  if(evo&&i===Math.floor(segments/2)){line(qx,qy,qx+nx*11-dx*.09,qy+ny*11-dy*.09,"#b6a3ff",1.4);}
  px=qx;py=qy;
 }
 circle(x2,y2,evo?3:2,"#e5ffff");
}
const enemyColors=["#bbb59b","#75b9c4","#ad3942","#74798d","#9e453c","#b08a55","#7869a9"];
// Ordinary ghost pursuit: the warning corridor uses the locked world-space
// path and actual 16-unit swept contact radius, never a retargeted line.
function drawGhostPursuit(e){
 if(e.big||e.type!==1||(!(e.pursuitWarn>0)&&!(e.pursuitDash>0)))return;
 const {pursuitOX:ox,pursuitOY:oy,pursuitTX:tx,pursuitTY:ty}=e;
 if(![ox,oy,tx,ty].every(Number.isFinite))return;
 const dx=tx-ox,dy=ty-oy,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
 if(e.pursuitWarn>0){
  const t=1-clamp(e.pursuitWarn/(e.pursuitWarnMax||.68),0,1);
  c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.lineJoin="round";
  c.beginPath();c.moveTo(ox+nx*16,oy+ny*16);c.lineTo(tx+nx*16,ty+ny*16);c.arc(tx,ty,16,Math.atan2(ny,nx),Math.atan2(-ny,-nx),true);c.lineTo(ox-nx*16,oy-ny*16);c.arc(ox,oy,16,Math.atan2(-ny,-nx),Math.atan2(ny,nx),true);c.closePath();
  c.fillStyle="#70dce7";c.globalAlpha=.12+.14*t;c.fill();c.strokeStyle="#a2f2ef";c.globalAlpha=.68+.22*t;c.lineWidth=1.5;c.setLineDash([6,5]);c.stroke();c.setLineDash([]);
  c.strokeStyle="#dbffff";c.lineWidth=2;for(let i=1;i<=5;i++){const f=(i/6+t*.14)%1,x=ox+dx*f,y=oy+dy*f;c.globalAlpha=.45+.42*t;c.beginPath();c.moveTo(x-ux*8+nx*5,y-uy*8+ny*5);c.lineTo(x+ux*4,y+uy*4);c.lineTo(x-ux*8-nx*5,y-uy*8-ny*5);c.stroke();}
  c.restore();glow(X(ox),Y(oy)-12,24,"#6ce5ff");
 }else{
  const sprite=GraphicsPacks.deathSprite(1,false,1),progress=clamp((e.pursuitElapsed||0)/.52,0,1);
  const quality=window.gameSettings?.graphics||"high",count=window.gameSettings?.particles===false?1:quality==="low"?2:4;
  c.save();for(let i=count;i>=1;i--){const f=Math.max(0,progress-i*.075),x=X(ox+dx*f),y=Y(oy+dy*f);c.globalAlpha=.34*(1-i/(count+1));if(sprite)c.drawImage(sprite,x-19,y-32,38,34);else {c.fillStyle="#a2f2ef";c.beginPath();c.ellipse(x,y-10,12,8,0,0,Math.PI*2);c.fill();}}c.restore();
  c.save();c.globalAlpha=.62;c.strokeStyle="#baf8ff";c.lineWidth=2;c.beginPath();c.moveTo(X(e.x-ux*24),Y(e.y-uy*24)-12);c.lineTo(X(e.x),Y(e.y)-12);c.stroke();c.restore();
 }
}
function drawBossSoul(s){
 const x=X(s.x),y=Y(s.y);
 if(x<-45||x>W+45||y<-55||y>H+55)return;
 const t=anim*2.7+s.id*.71,bob=Math.sin(t)*3,cy=y-22+bob;
 c.save();
 // Ground seal aligns with the exact pickup position. The hovering core
 // and orbiting sparks are deliberately brighter than ordinary XP gems.
 c.globalAlpha=.72+.12*Math.sin(t*2);c.strokeStyle=s.color;c.lineWidth=1.5;
 c.beginPath();c.ellipse(x,y,18,8,0,0,Math.PI*2);c.stroke();
 c.globalAlpha=.26;c.fillStyle=s.color;c.beginPath();c.ellipse(x,y,16,6,0,0,Math.PI*2);c.fill();
 c.globalAlpha=.37;c.beginPath();c.moveTo(x-7,cy+4);c.lineTo(x-15,y-2);c.lineTo(x+15,y-2);c.lineTo(x+7,cy+4);c.closePath();c.fill();
 // Faceted flame, dark rim, translucent edge, bright center.
 c.globalAlpha=.93;c.fillStyle="#1d1424";c.beginPath();c.moveTo(x,cy-16);c.quadraticCurveTo(x+16,cy-5,x+9,cy+8);c.quadraticCurveTo(x,cy+16,x-9,cy+8);c.quadraticCurveTo(x-16,cy-4,x,cy-16);c.fill();
 c.fillStyle=s.color;c.beginPath();c.moveTo(x,cy-13);c.quadraticCurveTo(x+12,cy-4,x+7,cy+7);c.quadraticCurveTo(x,cy+12,x-7,cy+7);c.quadraticCurveTo(x-12,cy-4,x,cy-13);c.fill();
 c.fillStyle="#fff6de";c.beginPath();c.moveTo(x,cy-8);c.lineTo(x+4,cy-1);c.lineTo(x,cy+7);c.lineTo(x-4,cy-1);c.closePath();c.fill();
 c.globalAlpha=.8;c.font="bold 11px monospace";c.textAlign="center";c.fillStyle="#201325";c.fillText(BossGiftDefinitions[s.type].symbol,x,cy+3);
 for(let i=0;i<5;i++){const a=t+i*Math.PI*2/5,px=x+Math.cos(a)*15,py=cy+Math.sin(a)*8;rect(px-1,py-1,3,3,i%2?s.color:"#fff6de");}
 c.restore();glow(x,cy,34,s.color);
}
// A protected enemy's existing ring points at its actual offscreen
// guardian. This is purely a projected, local visual cue: no targeting,
// immunity, game state or random-number changes.
function drawShieldCasterHint(e,x,y){
 const caster=e.immortalBy;
 if(!caster||caster.dead||!Number.isFinite(caster.x)||!Number.isFinite(caster.y))return;
 const ox=x,oy=y-10,cx=X(caster.x),cy=Y(caster.y);
 if(ox<5||ox>W-5||oy<5||oy>H-5||(cx>=0&&cx<=W&&cy>=0&&cy<=H))return;
 // The ordinary guardian's existing body draws its full link while still
 // near the render margin. Don't duplicate that readable cue.
 if(!caster.big&&window.gameSettings?.particles!==false&&cx>=-90&&cx<=W+90&&cy>=-90&&cy<=H+65)return;
 const dx=cx-ox,dy=cy-12-oy,n=Math.hypot(dx,dy);if(n<1)return;
 const ux=dx/n,uy=dy/n,edge=Math.min(ux>0?(W-5-ox)/ux:ux<0?(5-ox)/ux:Infinity,uy>0?(H-5-oy)/uy:uy<0?(5-oy)/uy:Infinity);
 const tip=Math.min(44,edge);if(tip<12)return;
 const start=Math.min(22,tip-12),tx=ox+ux*tip,ty=oy+uy*tip;
 c.save();c.strokeStyle="#82dfff";c.globalAlpha=.88;c.lineWidth=2;c.lineCap="round";
 c.beginPath();c.moveTo(ox+ux*start,oy+uy*start);c.lineTo(tx,ty);
 c.moveTo(tx-ux*8-uy*5,ty-uy*8+ux*5);c.lineTo(tx,ty);c.lineTo(tx-ux*8+uy*5,ty-uy*8-ux*5);c.stroke();c.restore();
}
function render(){
lights.length=0;

glow(W/2,H/2-10,95,"#ffdda5");
world();
VisualPolish.ground();
ArchanitArt.ground();
WeatherState.draw(time,map,"ground");
const finalArena=GuardianArena.snapshot();FinalArenaVisuals.ground(finalArena);
if(typeof CaveSupports!=="undefined")CaveSupports.draw();
GuardianTransformations.draw();
RegionalGuardianPhases.draw();
drawFuneralCamp();
Expedition.draw();
drawRandomEncounter();
drawSideQuestSites();
RouteChoices.draw();
ArsenalFX.ground();
drawChallengeSite();

if(!morbiusEncounterDone&&!morbiusFight)drawMorbiusScene();
if(morbiusFight)drawMorbiusArena();
drawRelicVisuals();
drawMapHazards();
drawCaveHazards();
if(typeof NightVisuals!=="undefined")NightVisuals.hazards();
if(typeof LateSpecies!=="undefined")LateSpecies.drawDarkFields();
for(const s of bossSouls)drawBossSoul(s);
if(soulCache){let sx=X(soulCache.x),sy=Y(soulCache.y);
 if(sx<10||sx>W-10||sy<18||sy>H-25){const dx=sx-W/2,dy=sy-H/2,k=Math.min((W/2-13)/Math.max(1,Math.abs(dx)),(H/2-28)/Math.max(1,Math.abs(dy))),ax=W/2+dx*k,ay=H/2+dy*k;
  c.save();c.translate(ax,ay);c.rotate(Math.atan2(dy,dx));c.fillStyle="#c49aff";c.beginPath();c.moveTo(6,0);c.lineTo(-4,-4);c.lineTo(-1,0);c.lineTo(-4,4);c.closePath();c.fill();c.restore();
 }else{glow(sx,sy-10,32,"#b68bff");rect(sx-8,sy-5,16,10,"#5b3b76");rect(sx-5,sy-9,10,5,"#c49aff");rect(sx-2,sy-12,4,4,"#f0d8ff");}
}
if(portal){const px=X(portal.x),py=Y(portal.y);c.save();c.globalAlpha=.78+.18*Math.sin(anim*5);c.strokeStyle="#d49aff";c.lineWidth=5;c.beginPath();c.ellipse(px,py-12,19+Math.sin(anim*3)*2,31+Math.sin(anim*3)*3,0,0,Math.PI*2);c.stroke();c.strokeStyle="#7846a6";c.lineWidth=2;c.beginPath();c.ellipse(px,py-12,12,24,0,0,Math.PI*2);c.stroke();c.restore();glow(px,py-12,58,"#a34be8");}
if(portalMode){c.save();c.strokeStyle="#a44ad0";c.globalAlpha=.45;c.lineWidth=5;c.strokeRect(3,3,W-6,H-6);c.restore();}
GoldAltar.draw();
if(typeof VillageHunters!=="undefined")VillageHunters.drawWorld();
VillageCenser.drawWorld();

for(let g of gems){
if(g.used)continue;
let x=X(g.x),y=Y(g.y);

VisualPolish.gem(g,x,y);
}

EliteEnemies.drawLoot();
if(typeof StoryConsequences!=="undefined")StoryConsequences.draw();
for(let e of enemies){
if(e.dead)continue;

let x=X(e.x),y=Y(e.y);
EliteEnemies.drawWarning(e);
drawMapMobWarning(e);
if(typeof RecurringBossShifts!=="undefined")RecurringBossShifts.draw(e,x,y);
if(typeof RecurringBossPressures!=="undefined")RecurringBossPressures.draw(e,x,y);
if(typeof RecurringLateTurns!=="undefined")RecurringLateTurns.draw(e,x,y);
if(typeof RecurringSiegeShell!=="undefined")RecurringSiegeShell.draw(e,x,y);
if(typeof RecurringDistinctTurns!=="undefined")RecurringDistinctTurns.draw(e,x,y);
if(typeof CryptRecurringTurns!=="undefined")CryptRecurringTurns.draw(e,x,y);
if(typeof VillageSpecials!=="undefined")VillageSpecials.draw(e);
if(typeof VillageHunters!=="undefined")VillageHunters.draw(e);
VillageCenser.draw(e);
drawCaveWarning(e);
drawCaveHealerChannel(e);
if(typeof NightVisuals!=="undefined")NightVisuals.warnings(e);
if(typeof LateSpecies!=="undefined")LateSpecies.drawWarning(e);

if(typeof SwampPatriarch!=="undefined")SwampPatriarch.warning(e);
if(e.morbiusBoss){drawMorbiusBoss(e,x,y);}
else if(e.big&&e.warn>0){bossSpecialShape(e,.54+.27*Math.sin(anim*18));drawRecurringPressureHint(e);}
else if(e.big&&e.specialActive>0){bossSpecialShape(e,.85,true);}
if(e.type===1&&!e.big){drawGhostPursuit(e);if(e.ghostPhaseWarn>0||ghostPhased(e)){
 const t=ghostPhased(e)?1-(e.ghostPhase/.36):1-(e.ghostPhaseWarn/.24);
 c.save();c.globalAlpha=ghostPhased(e)?.38:.35+.4*t;c.strokeStyle="#b4f7f0";c.lineWidth=1.5;c.setLineDash([3,5]);c.beginPath();c.ellipse(x,y-11,13+t*6,7+t*3,0,0,Math.PI*2);c.stroke();c.setLineDash([]);c.restore();
}}
if(e.type===5&&e.shootWarn>0){
 c.save();c.globalAlpha=.7;c.strokeStyle="#ffb45c";c.lineWidth=2;c.setLineDash([5,4]);
 const dx=e.shotTX-e.x,dy=e.shotTY-e.y,q=LocationGeometry.projectileBlock(map,e.x,e.y,dx,dy,1),f=q?.t??1;
 c.beginPath();c.moveTo(x,y-8);c.lineTo(X(e.x+dx*f),Y(e.y+dy*f));c.stroke();c.restore();
}
if(e.immortalBy&&!e.immortalBy.dead){
 c.save();c.globalAlpha=.65+.2*Math.sin(anim*7);c.strokeStyle="#82dfff";c.lineWidth=2;
 c.beginPath();c.arc(x,y-10,18+Math.sin(anim*5)*2,0,Math.PI*2);c.stroke();
 c.restore();glow(x,y-10,25,"#54caff");drawShieldCasterHint(e,x,y);
}
// Tall guardian bodies and phase/health indicators can still enter from below.
if(x<-90||x>W+90||y<-90||y>H+(e.big?Math.max(100,BossArtV2.labelHeight(e)+24):65))continue;

// Preserve the genuine spectral ghost states, but do not erase solid enemy
// models and their contact shadows on every accepted damage event.
c.globalAlpha=ghostPhased(e)?.13:e.type===1?(e.hit>0?.35:.58):1;
if(e.boneGuard&&time<e.boneRiseUntil){const f=clamp(1-(e.boneRiseUntil-time)/BoneMuster.rise,0,1);c.save();c.lineWidth=2;c.strokeStyle="#f1dcb0";c.globalAlpha=1-f*.6;c.beginPath();c.ellipse(x,y,15+f*6,11+f*4,0,0,Math.PI*2);c.stroke();c.restore();c.globalAlpha=.45+.55*f;}


if(typeof SwampPatriarch!=="undefined"&&SwampPatriarch.drawBody(e,x,y)){}
else if(!e.morbiusBoss&&typeof BossArtV2!=="undefined"&&BossArtV2.draw(e,x,y)){}
else if(e.trialJudge)drawTrialJudge(e,x,y);
else if(typeof LateSpeciesArt!=="undefined"&&LateSpeciesArt.draw(e,x,y)){}
else if(typeof MobArtV2!=="undefined"&&MobArtV2.draw(e,x,y)){}
else if(typeof NightVisuals!=="undefined"&&NightVisuals.draw(e,x,y)){}
else if(e.finalGuardian)drawFinalGuardian(e,x,y);
else if((e.type>=13&&e.type<=18)||e.type===20)drawCaveCreature(e,x,y);
else if(e.type>=8&&e.type<=12)drawMapCreature(e,x,y);
else if(!e.morbiusBoss&&EnemyTypes.get(e.type)?.drawBoss&&e.big)EnemyTypes.get(e.type).drawBoss(e,x,y);
else if(!e.morbiusBoss)actor(x+(e.big&&e.lunge>0?Math.cos(e.specialAngle||0)*8:0),y-(e.big&&e.lunge>0?5:0),e.type,enemyColors[e.type]||"#9e453c",e.big?2.2:1,e);
c.globalAlpha=1;
RegionalGuardianPhases.body(e,x,y);
drawEncounterEnemy(e,x,y);
drawSideQuestBoss(e,x,y);
EliteEnemies.drawEnemy(e,x,y);
if(ThreatPrimaryFocus.target===e)ThreatPrimaryFocus.draw();
if(typeof RecurringTurningPoints!=="undefined")RecurringTurningPoints.draw(e,x,y);

FinalArenaVisuals.buffed(e,finalArena);
if(typeof NightVisuals!=="undefined")NightVisuals.statuses(e,x,y);
if(typeof LateSpecies!=="undefined")LateSpecies.drawCarried(e,x,y);
if(e.webSlowUntil>time&&!e.big&&!e.dead)drawLeinadWebMesh(x,y-10,10,.48);

if(e.type===1)glow(x,y-12,ghostPhased(e)?9:17,ghostPhased(e)?"#3d8990":"#6ce5ff");
if(e.type===5)glow(x,y-14,22,"#ff9b48");
if(e.type===6)glow(x,y-15,28,"#8c79e8");
if(e.big&&!e.morbiusBoss&&!e.finalGuardian)glow(x,y-30,55,"#ff3535");
if(e.frozen>0)drawFrozenArmor(e,x,y);
ElementReactions.drawStatus(e,x,y);
if(e.big&&!e.morbiusBoss){
 const phase=e.phase||1,col=dangerColor(e),labelLift=typeof BossArtV2!=="undefined"&&BossArtV2.pickKey(e)?Math.max(0,BossArtV2.labelHeight(e)-84):typeof NightVisuals!=="undefined"&&e.finalGuardian&&NightVisuals.guardianTypes[e.guardianId]?40:e.finalGuardian?20:0;
 if(e.warn>0){c.save();c.font="bold 8px monospace";c.textAlign="center";c.fillStyle="#1b1520";c.fillRect(x-48,y-104-labelLift,96,12);c.fillStyle=col;c.fillText(e.specialName||"УГРОЗА",x,y-95-labelLift);c.restore();}
 if(e.specialActive>0){const progress=clamp(e.specialElapsed/(e.specialDuration||1),0,1);c.save();c.globalAlpha=Math.min(.7,e.attackAnim*2);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(x,y-12,16+progress*27,6+progress*9,0,0,Math.PI*2);c.stroke();c.restore();}
 for(let j=0;j<3;j++){rect(x-24+j*17,y-89-labelLift,15,3,"#251b26");if(j<phase)rect(x-24+j*17,y-89-labelLift,15,3,col);}
}
if(e.hp<e.max&&!e.morbiusBoss){
const hpHeight=typeof BossArtV2!=="undefined"&&BossArtV2.pickKey(e)?BossArtV2.labelHeight(e):e.finalGuardian?104:e.big?84:(e.type>=13&&e.type<=18)||e.type===8||e.type===20||e.type>=21?60:34;
rect(x-10,y-hpHeight,20,2,"#361e29");
rect(x-10,y-hpHeight,
// The existing HP bar carries a short hit flash instead of fading the body.
20*e.hp/e.max,2,e.hit>0&&e.type!==1?"#ffcfaa":"#e9534e");
}
}

AnimationState.drawEnemyAttacks?.();
drawCaveHealEffects();
WeaponVisuals.drawVortex();WeaponVisuals.drawLantern();drawRunWeaponZones();WeaponVisuals.drawHammer();
for(const pool of poisonPools)drawPoisonPool(pool);
for(const b of shots)if(b.kind!=="spiderSpit")drawWeaponProjectile(b);
for(const b of enemyShots){
 const x=X(b.x),y=Y(b.y)-10;
 if(!weaponVisible(x,y))continue;
 c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy*.72,b.vx));
 if(b.sourceType===7){
  weaponPolygon(c,"#461f39",-11,-3,3,-6,8,0,3,6,-11,3,-4,0);
  weaponPolygon(c,"#cf3e66",-6,-2,2,-4,6,0,2,4,-6,2);circle(3,0,1.5,"#fbd0c4");
  c.restore();glow(x,y,21,"#dc4269");
 }else if(b.sourceType===59&&typeof RiftCarrierArt!=="undefined"){
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(RiftCarrierArt.prop(2),-13,-13,26,26);c.restore();
 }else if(b.sourceType===54){
  weaponPolygon(c,"#46334f",-9,-3,1,-6,8,0,1,6,-9,3,-4,0);circle(0,0,4,"#a68ac8");circle(2,0,2,"#e2cbf1");c.restore();glow(x,y,14,"#9d78c5");
 }else if(b.sourceType===49){
  weaponPolygon(c,"#455363",-9,-3,1,-5,9,0,1,5,-9,3,-4,0);weaponPolygon(c,"#c2d5ee",-6,-1,2,-3,6,0,2,3,-6,1);c.restore();glow(x,y,13,"#adbfdc");
 }else if(b.sourceType===5){
  const col=b.sourceBig?"#f49b5b":"#d99151";
  line(-16,0,8,0,"#68402c",2.5);line(-15,0,8,0,col,1.4);
  weaponPolygon(c,"#874337",-17,-3,-9,0,-17,3,-13,0);weaponPolygon(c,"#f9dfa6",11,0,5,-3,6,0,5,3);
  c.restore();glow(x,y,12,col);
 }else{
  circle(0,0,6,"#e17b43");circle(0,0,3,"#ffe0a0");c.restore();glow(x,y,19,"#ed8848");
 }
}
if(p.dragon&&typeof DragonCompanion!=="undefined"){
 const view=DragonCompanion.view();if(view)drawDragonSprite(view,time);
}
drawOrbitingBlades();
drawHeroUltimateVisuals();
Malkar.draw(true);ArchanitArt.actors();

// Do not make the entire character translucent while protected. A small
// independent ground outline indicates protection after the burst itself.
c.globalAlpha=1;
if(!drawIntroductionHero())actor(W/2,H/2,
-1,heroes[hero][5]);
if(state==="play"&&p.inv>0&&p.burst<=0){c.save();c.globalAlpha=.62;c.strokeStyle="#d6c498";c.lineWidth=.8;c.beginPath();c.ellipse(W/2,H/2+1,13,5,0,0,Math.PI*2);c.stroke();c.restore();}
// Preserve local shadow relief, but the secondary vampire light must not
// paint a second pink additive veil over the opaque body.
if(hero===3)glow(W/2,H/2-25,27,"#b64c72",0);

c.globalAlpha=1;
window.ClassTraits?.draw(p,c,W/2,H/2,time);
GoldAltar.drawActivationMotes();
if(map===2)VillageCart.drawCarry(sideQuest);
if(map===6)NecropolisPassage.drawCarry(RouteChoices.current);
ChapterJourney.draw();
// The actual safe point is drawn after bodies so the floor cue remains
// readable when the hero and the surrounding crowd overlap the gap.
for(const e of enemies){
 const q=e.cathedralResonance;
 if(e.dead||e.warn<=0||!q?.far||!q.locked||!q.safe)continue;
 const x=X(q.safe.x),y=Y(q.safe.y);
 c.save();c.globalAlpha=.94;c.lineWidth=2;c.strokeStyle="#d8fff0";c.fillStyle="#183a35";
 c.beginPath();c.ellipse(x,y,10,7,0,0,Math.PI*2);c.fill();c.stroke();
 c.beginPath();c.moveTo(x-4,y);c.lineTo(x-1,y+3);c.lineTo(x+5,y-3);c.stroke();c.restore();
}
FinalArenaVisuals.overlay(finalArena);

if(window.gameSettings?.lighting!==false){
 lighting();
}
WeatherState.draw(time,map,"air");
GuardianTransformations.labels();
RegionalGuardianPhases.labels();

for(let f of fx){
let x=X(f.x),y=Y(f.y);
c.globalAlpha=Math.min(1,f.life*5);

if(f.bolt){
drawLightningEffect(f);
}else if(f.text){
 VisualPolish.damageText(f,x,y);
}else{
VisualPolish.spark(f,x,y);
}
}

c.globalAlpha=1;
WeaponVisuals.draw();ArsenalFX.draw();for(const b of shots)if(b.kind==="spiderSpit")drawWeaponProjectile(b);HeroBuilds.draw();ElementReactions.draw();
if(typeof NightVisuals!=="undefined")NightVisuals.playerMark(W/2,H/2);

// The cave keeps its original underground ambience. Outdoor fog now follows
// the run schedule and is drawn under combat effects.
if(map===1&&window.gameSettings?.fog!==false)
for(let i=0;i<5;i++){
let x=(i*87+anim*5)%(W+160)-80;
let y=(i*71+Math.cos(anim*.25+i)*14)%H;

let g=c.createRadialGradient(x,y,0,x,y,80);
g.addColorStop(0,"#acbccc13");
g.addColorStop(1,"#acbccc00");

c.fillStyle=g;
c.fillRect(x-80,y-80,160,160);
}

GoldAltar.drawGuide();

if(stick && window.gameSettings?.joystick!==false&&!window.MobileControls?.usesDom()){
let x=stick.x*W/innerWidth;
let y=stick.y*H/innerHeight;

circle(x,y,25,"#ffffff20");
circle(x+mx*19,y+my*19,10,"#bed7d982");
}
}
