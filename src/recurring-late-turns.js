/* One-off recurring-only turns: physical pavise, living procession, broken orbiting armor.
   No new mobs, currency, permanent stats, or special attack stacking. */
const RecurringLateTurns=(()=>{
 const R=Object.freeze({warn:1.55,charge:170,recovery:1.25,procession:2.6,armor:3.3,orbit:49});
 let turn=null;
 const kind=e=>!e||e.dead||!e.big||e.bossKind!=="mapRecurring"||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss?null:
 map===4&&e.type===25?"pavise":map===5&&e.type===29?"procession":map===7&&e.type===37?"armor":null;
 const open=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const valid=()=>turn&&open()&&kind(turn.boss)===turn.kind&&enemies.includes(turn.boss)&&turn.phase===(turn.boss.hp/turn.boss.max<.34?3:2);
 const visible=(q,m=22)=>Math.abs(q.x-p.x)<W/2-m&&Math.abs((q.y-p.y)*.72)<H/2-m;
 const clear=(a,b,r=12)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const hazard=(e,q)=>enemies.some(b=>b!==e&&!b.dead&&b.big&&(b.warn>0||b.specialActive>0)&&(b.specialZones||[]).some(z=>insideBossZone(z,q.x,q.y)));
 const point=(x,y)=>({x,y});
 const near=(q,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,t=d?clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/d,0,1):0;return Math.hypot(q.x-a.x-t*dx,q.y-a.y-t*dy);};
 function safe(e,ux,uy,d=52){for(const s of [-1,1]){const q=point(p.x-uy*d*s,p.y+ux*d*s);if(d>p.speed*nightSlowFactor()*CursedVows.movement()*R.warn*.9)continue;if(visible(q,14)&&clear(p,q)&&!hazard(e,q))return q;}return null;}
 function ordinary(o){return !o.dead&&!o.big&&!o.elite&&!o.encounterId&&!o.storyConsequence&&o.witnessIndex==null&&!o.boneGuard&&!o.royalRetainer&&!o.immortalBy&&!(o.frozen>0)&&!NightRules.defs[o.type]?.support;}
 function plan(e,id){
  const n=dist(e,p);if(n<64||n>145||!visible(e,30))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n,side=safe(e,ux,uy);
  if(!side||!pressureAllowed(e,Math.atan2(uy,ux)))return null;
  if(id==="pavise"){
   // An upright shield lands beyond the player; a committed charge is
   // physically stopped by that same shield. A lateral detour or shelter
   // beyond the shield are both legal; no invisible damage beyond it.
   const at=point(p.x+ux*56,p.y+uy*56),behind=point(at.x+ux*29,at.y+uy*29),origin=point(e.x,e.y);
   if(!visible(at,18)||!clear(e,at,24)||!clear(p,behind)||hazard(e,at))return null;
   return {at,origin,ux,uy,safe:side,behind};
  }
  if(id==="procession"){
   // A real living bearer carries the bell; its pulses travel from the
   // recorded release location, never through terrain. Killing the bearer
   // interrupts the procession immediately.
   const candidates=enemies.filter(o=>ordinary(o)&&!(o.nightDash>0||o.nightWarn>0)&&!NightRules.defs[o.type]?.fly&&visible(o,22)&&dist(o,p)>=52&&dist(o,p)<=112&&dist(o,e)<=175&&clear(e,o,1)&&clear(o,p,1)).sort((a,b)=>dist(a,p)-dist(b,p));
   for(const a of candidates){const n=dist(a,p),dx=(p.x-a.x)/n,dy=(p.y-a.y)/n,exit=safe(e,dx,dy,58);if(exit)return {a,safe:exit,pulseOrigin:point(a.x,a.y),pulseAngle:Math.atan2(dy,dx)};}
   return null;
  }
  // Opposite physical pieces visibly separate from the knight. Two
  // broad open flanks remain and each plate has only two intercepts.
  return {origin:point(e.x,e.y),safe:side,angle:Math.atan2(uy,ux),plates:[{hits:2},{hits:2}]};

 }
 function finish(result){
  if(!turn)return;const q=turn,e=q.boss;turn=null;e.lateTurnState=null;e.attackAnim=0;
  if(q.kind==="armor"&&result==="stripped")e.lateArmorStripped=true;
  if(!e.dead)e.attack=Math.max(e.attack||0,result==="shattered"||result==="stripped"||result==="silenced"?1.5:.85);
  GameEvents.emit("boss:late-end",{boss:e,kind:q.kind,result,hit:!!q.hit});
 }
 function reset(){finish("cancelled");}
 function begin(e){
  if(RecurringTurnBusy())return;
  const id=kind(e);if(turn||!id||!open()||e.lateTurnUsed||e.phase<2||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.58)return;
  if(enemies.some(o=>o!==e&&(RecurringBossShifts.hold(o)||RecurringTurningPoints.hold(o))))return;
  const q=plan(e,id);if(!q)return;
  turn={...q,boss:e,kind:id,phase:e.phase,stage:"warn",left:R.warn,hit:false,prev:point(p.x,p.y)};
  e.lateTurnUsed=true;e.lateTurnState="warn";e.attackAnim=0;e.specialAngle=Math.atan2(p.y-e.y,p.x-e.x);
  toast(id==="pavise"?"ЛЕГИОНЕР · ЩИТ-ЗАСЛОН":id==="procession"?"МОНАХ · ПРЕРВИ ПРОЦЕССИЮ":"РЫЦАРЬ · РАСКОЛ ДОСПЕХА");
  GameEvents.emit("boss:late-start",{boss:e,kind:id,...q});
 }
 const hold=e=>!!valid()&&(turn.boss===e||turn.kind==="procession"&&turn.stage==="warn"&&turn.a===e);
 function hurt(q,from){
  if(q.hit)return;
  q.hit=true;takeDamage(q.boss.guardianProfile.damage,{sourceType:q.boss.type,sourceTitle:q.boss.bossTitle,sourceBig:true,x:from.x,y:from.y,kind:"boss-special",attackTitle:q.kind==="pavise"?"Рывок к щиту":q.kind==="procession"?"Звон процессии":"Осколок доспеха",reviewWarned:true,sourceBoss:q.boss});
 }
 function update(e,dt){
  if(!turn||turn.boss!==e)return false;
  if(!valid()||e.frozen>0){reset();return false;}
  const q=turn;
  if(q.kind==="procession"&&(!ordinary(q.a)||!enemies.includes(q.a))){finish("silenced");return true;}
  if(q.stage==="warn"){
   q.left-=dt;if(q.left<=0){
    q.stage="live";q.left=q.kind==="procession"?R.procession:q.kind==="armor"?R.armor:3;e.lateTurnState="live";
    if(q.kind==="procession"){if(dist(q.a,q.pulseOrigin)>2){finish("silenced");return true;}q.elapsed=0;}
    GameEvents.emit("boss:late-live",{boss:e,kind:q.kind});
   }return true;
  }
  if(q.stage==="recover"){q.left-=dt;e.attackAnim=Math.max(.04,q.left);if(q.left<=0)finish(q.kind==="pavise"?"shattered":"stripped");return true;}
  q.left-=dt;
  if(q.kind==="pavise"){
   const n=dist(e,q.at);if(n<26){q.stage="recover";q.left=R.recovery;e.lateTurnState="recover";particle(q.at.x,q.at.y,"#a98a6e",18);GameEvents.emit("boss:pavise-shatter",{boss:e,point:q.at});return true;}
   if(q.left<=0||!clear(e,q.at,24)){finish("cancelled");return true;}
   const step=Math.min(n-25,R.charge*dt),a=point(e.x,e.y),b=point(e.x+(q.at.x-e.x)/n*step,e.y+(q.at.y-e.y)/n*step);
   if(near(p,a,b)<=25&&clear(a,p,0))hurt(q,a);if(!turn)return true;
   e.x=b.x;e.y=b.y;e.attackAnim=.18;return true;
  }
  if(q.kind==="procession"){
   if(q.left<=0){finish("completed");return true;}
   // Three moving sound fronts with a permanent open side. The bell
   // stays on the real bearer, and each front originates from its actual
   // recorded release. Only the leading visible front can hurt.
   const from=q.elapsed;q.elapsed+=dt;
   for(const t of [0,.62,1.24])for(const offset of [-.22,0,.22]){
    const a=q.pulseAngle+offset,prev=(from-t)*145,next=(q.elapsed-t)*145;
    if(next<0||prev>170)continue;
    const r0=Math.max(0,prev),r1=Math.min(170,next),origin=q.pulseOrigin,
      start=point(origin.x+Math.cos(a)*r0,origin.y+Math.sin(a)*r0),end=point(origin.x+Math.cos(a)*r1,origin.y+Math.sin(a)*r1);
    if(near(p,start,end)<=12&&clear(origin,p,1))hurt(q,origin);if(!turn)return true;
   }
   return true;
  }
  if(q.left<=0){finish("completed");return true;}
  const n=dist(e,p),step=Math.min(e.speed*dt,Math.max(0,n-26)),b=point(e.x+(p.x-e.x)/(n||1)*step,e.y+(p.y-e.y)/(n||1)*step);
  if(clear(e,b,24)){e.x=b.x;e.y=b.y;}
  q.angle+=dt*.95;
  for(let i=0;i<q.plates.length;i++){const plate=q.plates[i];if(!plate.hits)continue;const at=plateAt(q,i);if(!clear(e,at,1))continue;if(dist(p,at)<=13&&clear(at,p,0))hurt(q,at);if(!turn)return true;}
  if(q.plates.every(v=>!v.hits)){e.lateArmorStripped=true;q.stage="recover";q.left=R.recovery;e.lateTurnState="recover";}
  return true;

 }
 function plateAt(q,i){const a=q.angle+Math.PI*i;return point(q.boss.x+Math.cos(a)*R.orbit,q.boss.y+Math.sin(a)*R.orbit);}
 function projectileBarrier(x,y,dx,dy,stop){
  if(!valid()||turn.kind!=="armor"||turn.stage!=="live")return null;
  let best=null;for(let i=0;i<turn.plates.length;i++){const plate=turn.plates[i],at=plateAt(turn,i);if(!plate.hits||!clear(turn.boss,at,1))continue;const t=shotCircleT(x,y,dx,dy,at,13);if(t<=stop&&(!best||t<best.t))best={t,plate,at,turn};}return best;
 }
 function hitBarrier(barrier,b,x,y,dx,dy){
  if(!barrier||barrier.turn!==turn||!barrier.plate.hits||!valid())return false;
  barrier.plate.hits--;b.x=x+dx*barrier.t;b.y=y+dy*barrier.t;b.life=0;b.pierce=0;
  particle(barrier.at.x,barrier.at.y,"#b7a5d6",8);
  GameEvents.emit("boss:armor-intercept",{boss:turn.boss,left:barrier.plate.hits,at:barrier.at});return true;
 }
 function sweep(){if(turn&&(!valid()||turn.boss.frozen>0))reset();}
 function label(x,y,t,col){const w=Math.min(W-4,t.length*6+10);x=clamp(x,w/2+2,W-w/2-2);c.fillStyle="#211b21";c.fillRect(x-w/2,y-14,w,12);c.font="bold 9px monospace";c.textAlign="center";c.fillStyle=col;c.fillText(t,x,y-5);}
 function link(a,b,color,live){c.strokeStyle=color;c.lineWidth=live?3:1.5;c.setLineDash(live?[]:[5,5]);c.beginPath();c.moveTo(X(a.x),Y(a.y));c.lineTo(X(b.x),Y(b.y));c.stroke();c.setLineDash([]);}
 function prop(q,sword,broken){const x=X(q.at.x),y=Y(q.at.y);c.save();c.translate(x,y);
  c.fillStyle="#191820";c.beginPath();c.ellipse(0,4,12,4,0,0,Math.PI*2);c.fill();
  const g=c.createLinearGradient(-9,-27,9,3);g.addColorStop(0,sword?"#cec0e8":"#e0c49d");g.addColorStop(.5,sword?"#796699":"#92724f");g.addColorStop(1,"#302a36");c.fillStyle=g;c.strokeStyle="#342c37";c.lineWidth=1.5;c.beginPath();
  if(sword){c.moveTo(-2,1);c.lineTo(-5,-19);c.lineTo(1,-29);c.lineTo(5,-19);c.lineTo(2,1);c.closePath();}
  else{c.moveTo(-10,-23);c.lineTo(0,-29);c.lineTo(10,-23);c.lineTo(10,-8);c.lineTo(0,1);c.lineTo(-10,-8);c.closePath();}
  c.fill();c.stroke();c.strokeStyle=sword?"#c3ace7":"#e3b777";c.beginPath();c.moveTo(-7,-17);c.lineTo(7,-17);c.stroke();if(broken){c.strokeStyle="#342636";c.lineWidth=2;c.beginPath();c.moveTo(-5,-23);c.lineTo(3,-15);c.lineTo(-3,-8);c.stroke();}c.restore();
 }
 // The two visible projectiles are cropped from the actual authored
 // Abyss Knight pauldrons. During the turn the independently authored body
 // has no outer shoulder plates; if both pieces break it stays stripped.
 const plateCache=[];
 function plateSprite(side,phase=2){phase=phase===3?3:2;const key=(phase-2)*2+side;if(plateCache[key])return plateCache[key];const front=side===0,src=typeof BossArtV2!=="undefined"?BossArtV2.sprite("37",phase,front?0:2,0,0):null;if(!src||src.width!==192)return null;
  const pts=front?(phase===3?[[20,72],[28,57],[42,47],[51,51],[58,49],[68,64],[74,79],[64,91],[39,88],[22,92]]:[[17,69],[23,57],[34,49],[34,38],[47,43],[64,56],[75,72],[64,84],[48,79],[26,94],[21,91]]):(phase===3?[[113,72],[118,53],[128,47],[147,47],[150,57],[162,66],[162,82],[143,81],[127,88]]:[[110,69],[117,52],[139,44],[157,41],[153,55],[161,66],[169,78],[165,86],[142,80],[124,90]]);
  const minX=Math.min(...pts.map(q=>q[0]))-2,maxX=Math.max(...pts.map(q=>q[0]))+2,minY=Math.min(...pts.map(q=>q[1]))-2,maxY=Math.max(...pts.map(q=>q[1]))+2,cv=document.createElement("canvas");cv.width=maxX-minX;cv.height=maxY-minY;const g=cv.getContext("2d");g.beginPath();for(let i=0;i<pts.length;i++){const [x,y]=pts[i];if(i)g.lineTo(x-minX,y-minY);else g.moveTo(x-minX,y-minY);}g.closePath();g.clip();g.drawImage(src,-minX,-minY);plateCache[key]=cv;return cv;
 }
 function armorVisual(e){return !!e&&!e.dead&&kind(e)==="armor"&&e.phase>=2&&(!!e.lateArmorStripped||!!(valid()&&turn.boss===e&&turn.kind==="armor"&&turn.stage!=="warn"));}
 function armorArt(at,cracked,side,live,phase){
  const art=plateSprite(side,phase),x=X(at.x),y=Y(at.y);c.save();c.translate(x,y);c.fillStyle="#211a29";c.beginPath();c.ellipse(0,4,10,3,0,0,Math.PI*2);c.fill();
  if(art){const a=c.globalAlpha;c.globalAlpha=a*(live?1:.62);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";const w=24,h=w*art.height/art.width;c.drawImage(art,-w/2,-h, w,h);c.globalAlpha=a;if(cracked){c.strokeStyle="#d2bddf";c.lineWidth=1.2;c.beginPath();c.moveTo(-2,-h+3);c.lineTo(3,-h*.55);c.lineTo(-4,-h*.27);c.stroke();}c.restore();return;}
  // The legacy fallback is used only by direct tests that have not loaded HD;
  // a real selected region requires the exact new native plate source.
  const g=c.createLinearGradient(-10,-20,9,0);g.addColorStop(0,"#c6b7e5");g.addColorStop(.4,"#75678c");g.addColorStop(1,"#302a43");c.fillStyle=g;c.strokeStyle="#2e2839";c.lineWidth=1.5;c.beginPath();c.moveTo(-11,-15);c.lineTo(-2,-24);c.lineTo(9,-19);c.lineTo(11,-9);c.lineTo(4,-3);c.lineTo(-2,-7);c.lineTo(-9,-1);c.closePath();c.fill();c.stroke();if(cracked){c.strokeStyle="#2f263a";c.lineWidth=2;c.beginPath();c.moveTo(-2,-21);c.lineTo(3,-14);c.lineTo(-4,-8);c.stroke();}c.restore();
 }
 function draw(e,x,y){
  if(!valid()||turn.boss!==e)return;const q=turn,live=q.stage==="live",broken=q.stage==="recover";c.save();
  if(q.kind==="procession"){
   if(!ordinary(q.a))return c.restore();
   const ax=X(q.a.x),ay=Y(q.a.y);c.fillStyle="#a18b70";c.strokeStyle="#493d42";c.lineWidth=1.5;c.beginPath();c.moveTo(ax-6,ay-16);c.quadraticCurveTo(ax-5,ay-27,ax,ay-27);c.quadraticCurveTo(ax+5,ay-27,ax+6,ay-16);c.closePath();c.fill();c.stroke();
   label(ax,ay-34,"ПОСЛАННИК","#f0d7f0");
   const origin=live?q.pulseOrigin:q.a,a=q.pulseAngle;
   for(const offset of [-.22,0,.22]){const angle=a+offset;
    if(!live){const dx=Math.cos(angle)*170,dy=Math.sin(angle)*170,wall=LocationGeometry.firstBlock(map,origin.x,origin.y,dx,dy,1),t=wall?.t??1,end=point(origin.x+dx*t,origin.y+dy*t);c.save();c.globalAlpha=.16;c.strokeStyle="#d4b8db";c.lineWidth=20;c.beginPath();c.moveTo(X(origin.x),Y(origin.y));c.lineTo(X(end.x),Y(end.y));c.stroke();c.restore();link(origin,end,"#d4b8db",false);continue;}
    for(const t of [0,.62,1.24]){const r=(q.elapsed-t)*145;if(r<0||r>170)continue;const at=point(origin.x+Math.cos(angle)*r,origin.y+Math.sin(angle)*r);if(clear(origin,at,1))link(point(at.x+Math.sin(angle)*9,at.y-Math.cos(angle)*9),point(at.x-Math.sin(angle)*9,at.y+Math.cos(angle)*9),"#e7c7ed",true);}
   }
  }else if(q.kind==="pavise"){prop(q,false,broken);if(!broken){c.save();c.globalAlpha=.14;c.lineWidth=40;c.strokeStyle="#e3a771";c.beginPath();c.moveTo(x,y);c.lineTo(X(q.at.x),Y(q.at.y));c.stroke();c.restore();link(e,q.at,"#e3a771",live);}label(X(q.at.x),Y(q.at.y)-33,broken?"ЩИТ РАЗБИТ":"ЩИТ-ЗАСЛОН","#f2d3a2");}
  else {for(let i=0;i<q.plates.length;i++){const plate=q.plates[i],at=plateAt(q,i);if(!plate.hits||!clear(e,at,1))continue;armorArt(at,plate.hits===1,i,live,q.phase);}label(x,y+21,broken?"ДОСПЕХ СНЯТ":"ОСКОЛКИ ДОСПЕХА","#e6d4ff");}

  c.restore();
 }
 GameEvents.on("enemy:death",e=>{if(turn?.boss===e)reset();else if(turn?.kind==="procession"&&turn.a===e)finish("silenced");});
 GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});
 GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 return Object.freeze({R,begin,hold,update,sweep,draw,reset,projectileBarrier,hitBarrier,armorVisual,plateSprite,active:()=>!!turn&&valid()});
})();
