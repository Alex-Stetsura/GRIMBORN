/* Three recurring phase turns with real moving objects and body paths.
   No bonus mobs, persistent reward or changes to native boss baselines. */
const RecurringBossPressures=(()=>{
 const A=Object.freeze({warn:1.24,travel:1.12,width:12});
 const C=Object.freeze({warn:1.16,speed:122,radius:16,pool:20,life:2.7});
 const E=Object.freeze({warn:1.24,speed:164,pivot:.46,radius:42,arc:.72});
 let turn=null;
 const open=()=>p.hp>0&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 function kind(e){
  if(!open()||!e||!e.big||e.dead||e.finalGuardian||e.miniBoss||e.trialJudge||e.morbiusBoss)return null;
  if(map===0&&e.type===1&&e.bossKind==="martyr")return "abbot";
  if(map===1&&e.type===9&&e.bossKind==="mapRecurring")return "acid";
  if(map===2&&e.type===10&&e.bossKind==="mapRecurring")return "executioner";
  return null;
 }
 const valid=()=>!!turn&&kind(turn.boss)===turn.kind&&enemies.includes(turn.boss)&&turn.boss.hp/turn.boss.max>=.34;
 const visible=(o,margin)=>Math.abs(o.x-p.x)<W/2-margin&&Math.abs((o.y-p.y)*.72)<H/2-margin;
 const clear=(a,b,r)=>!LocationGeometry.blocked(map,b.x,b.y,r)&&!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const hazard=(e,o)=>enemies.some(b=>b!==e&&!b.dead&&b.big&&(b.warn>0||b.specialActive>0)&&(b.specialZones||[]).some(z=>insideBossZone(z,o.x,o.y)));
 const segment=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,t=d?clamp(((x-a.x)*dx+(y-a.y)*dy)/d,0,1):0;return Math.hypot(x-a.x-dx*t,y-a.y-dy*t);};
 function safeAt(e,ux,uy,test,d=46){
  const reach=p.speed*(map===1?caveSlowFactor():1)*.92;
  if(reach<d+2)return null;
  for(const sign of [-1,1]){
   const q={x:p.x-uy*d*sign,y:p.y+ux*d*sign};
   if(!visible(q,14)||!clear(p,q,12)||hazard(e,q)||!test(q))continue;
   if(map===1&&AcidTrails.some(a=>segment(a.x,a.y,p,q)<a.radius+9))continue;
   return q;
  }
  return null;
 }
 function bezier(q,t){const u=1-t;return {x:u*u*q.origin.x+2*u*t*q.control.x+t*t*q.end.x,y:u*u*q.origin.y+2*u*t*q.control.y+t*t*q.end.y};}
 function abbotPlan(e){
  const n=dist(e,p);if(n<70||n>145||!visible(e,26)||LocationGeometry.blocked(map,e.x,e.y,8))return null;
  const ux=(p.x-e.x)/n,uy=(p.y-e.y)/n,origin={x:e.x,y:e.y};
  for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
   const control={x:e.x+ux*(n*.57)-uy*60*sign,y:e.y+uy*(n*.57)+ux*60*sign},end={x:p.x+ux*48,y:p.y+uy*48},plan={origin,control,end};
   if(!visible(end,20)||LocationGeometry.blocked(map,end.x,end.y,24)||!pressureAllowed(e,Math.atan2(uy,ux)))continue;
   let samples=[];for(let i=0;i<=12;i++)samples.push(bezier(plan,i/12));
   if(samples.some(q=>!visible(q,18)))continue;
   // The entire opposite path is genuinely outside the swept tether sector.
   const safe=safeAt(e,ux,uy,q=>samples.every(v=>segment(q.x,q.y,origin,v)>A.width+15&&dist(q,v)>30));
   if(!safe||hazard(e,end))continue;
   return {...plan,safe};
  }
  return null;
 }
 function acidPlan(e){
  const n=dist(e,p);if(n<70||n>140||!visible(e,28)||!AcidColossus.eligible(e))return null;
  if(AcidTrails.some(q=>q.colossus))return null;
  const origin={x:e.x,y:e.y},ux=(p.x-e.x)/n,uy=(p.y-e.y)/n,length=n+35,end={x:e.x+ux*length,y:e.y+uy*length};
  if(!visible(end,16)||!clear(origin,end,C.radius)||LocationGeometry.blocked(map,end.x,end.y,C.pool)||!pressureAllowed(e,Math.atan2(uy,ux)))return null;
  const safe=safeAt(e,ux,uy,q=>segment(q.x,q.y,origin,end)>C.radius+15&&dist(q,end)>C.pool+17);
  if(!safe)return null;
  return {origin,end,ux,uy,length,safe};
 }
 function pivotPoint(q,t){const a=q.startAngle+q.sign*E.arc*t;return {x:q.anchor.x+Math.cos(a)*E.radius,y:q.anchor.y+Math.sin(a)*E.radius};}
 function executionerPlan(e){
  const n=dist(e,p);if(n<56||n>145||!visible(e,28))return null;
  const base=Math.atan2(p.y-e.y,p.x-e.x),origin={x:e.x,y:e.y};
  for(const offset of [0,.16,-.16,.33,-.33]){
   const a=base+offset,ux=Math.cos(a),uy=Math.sin(a),limit=190;
   const hit=LocationGeometry.projectileBlock(map,e.x,e.y,ux*limit,uy*limit,2);
   if(!hit||!["plagueHouse","villageFence","brokenCart","villageWell"].includes(hit.o.kind))continue;
   const ad=hit.t*limit,anchor={x:e.x+ux*ad,y:e.y+uy*ad};
   const length=ad-E.radius;if(length<46||length<n-24||length>145)continue;
   const end={x:e.x+ux*length,y:e.y+uy*length};
   if(!visible(anchor,12)||!visible(end,20)||!clear(origin,end,24)||segment(p.x,p.y,origin,end)>29||!pressureAllowed(e,a))continue;
   for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
    const q={origin,end,anchor,ux,uy,length,wall:hit.o,startAngle:a+Math.PI,sign};
    let samples=[end];for(let i=1;i<=8;i++)samples.push(pivotPoint(q,i/8));
    if(samples.some((v,i)=>!visible(v,18)||LocationGeometry.blocked(map,v.x,v.y,24)||i&&!clear(samples[i-1],v,24)))continue;
    const safe=safeAt(e,ux,uy,v=>segment(v.x,v.y,origin,end)>38&&samples.every(z=>dist(v,z)>34));
    if(!safe||hazard(e,samples.at(-1)))continue;
    return {...q,safe,pivotEnd:samples.at(-1)};
   }
  }
  return null;
 }
 function finish(result){
  if(!turn)return;const q=turn,e=q.boss;turn=null;e.recurringPressureState=null;e.recurringPressureForm=null;e.attackAnim=0;
  if(!e.dead)e.attack=Math.max(e.attack||0,.65);
  GameEvents.emit("boss:pressure-turn-end",{boss:e,kind:q.kind,result,hit:!!q.hit,point:q.end});
 }
 function reset(){finish("cancelled");}
 function begin(e){
  if(RecurringTurnBusy())return;
  const id=kind(e);if(turn||!id||e.recurringPressureUsed||e.phase!==2||e.hp/e.max<.34||e.warn>0||e.specialActive>0||e.frozen>0||e.attack<.58)return;
  if(RecurringBossShifts.active()||enemies.some(o=>o!==e&&RecurringTurningPoints.hold(o)))return;
  const plan=id==="abbot"?abbotPlan(e):id==="acid"?acidPlan(e):executionerPlan(e);
  if(!plan)return;
  turn={...plan,boss:e,kind:id,stage:"warn",left:id==="abbot"?A.warn:id==="acid"?C.warn:E.warn,hit:false};
  e.recurringPressureUsed=true;e.recurringPressureState="warn";e.attackAnim=0;
  e.specialAngle=Math.atan2(plan.end.y-e.y,plan.end.x-e.x);
  if(id==="abbot"){e.recurringPressureForm="abbot";toast("ПРИЗРАЧНЫЙ АББАТ · ЦЕПЬ ПАНИХИДЫ");}
  if(id==="acid")toast("КИСЛОТНЫЙ КОЛОСС · ОТКАЛЫВАЕТСЯ ОБОЛОЧКА");
  if(id==="executioner"){e.recurringPressureForm="executioner";toast("ПАЛАЧ · КРЮК К ОПОРЕ");}
  GameEvents.emit("boss:pressure-turn-start",{boss:e,kind:id,...plan});
 }
 function hold(e){return !!turn&&turn.boss===e&&valid()&&!(turn.kind==="acid"&&turn.stage==="split");}
 function damage(q,x,y,amount){
  if(q.hit)return;q.hit=true;
  const e=q.boss;takeDamage(amount,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x,y,kind:"boss-special",attackTitle:q.kind==="abbot"?"Цепь панихиды":q.kind==="acid"?"Катящаяся кислотная оболочка":"Подтягивание к крюку",reviewWarned:true,sourceBoss:e});
 }
 function abbotDamage(e){return recurringProfile(e).damage*diff[level][2]*(1+Math.min(.2,(e.wave-1)*.02));}
 function tetherEnd(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,hit=LocationGeometry.projectileBlock(map,a.x,a.y,dx,dy,1),t=hit?.t??1;
  return {x:a.x+dx*t,y:a.y+dy*t};
 }
 function updateAbbot(e,dt){
  const q=turn;q.elapsed=Math.min(A.travel,(q.elapsed||0)+dt);
  const to=bezier(q,q.elapsed/A.travel),v=tetherEnd(q.origin,to);
  // A real swept spectral segment stops at cover. No ghost contact or damage
  // outside this visibly drawn line. Only one accepted hit per procession.
  if(segment(p.x,p.y,q.origin,v)<=A.width&&!LocationGeometry.projectileBlock(map,q.origin.x,q.origin.y,p.x-q.origin.x,p.y-q.origin.y,1))damage(q,v.x,v.y,abbotDamage(e));
  if(!turn)return true;
  e.x=to.x;e.y=to.y;e.specialAngle=Math.atan2(to.y-q.origin.y,to.x-q.origin.x);
  if(q.elapsed>=A.travel-.0001){finish("procession-complete");}
  return true;
 }
 function releaseAcid(e,q){
  q.stage="split";q.travel=0;q.fragment={x:q.origin.x,y:q.origin.y};e.recurringPressureState="split";e.recurringPressureForm="acid";
  // Let the same main boss physically pursue, including its native trails
  // and body contact; don't start a second major warned cast while the
  // detached shell is in flight.
  e.attack=Math.max(e.attack||0,q.length/C.speed+.5);
  GameEvents.emit("boss:acid-shell-released",{boss:e,origin:q.origin,point:q.end});
 }
 function landShell(q){
  const a=q.fragment,e=q.boss;
  if(AcidTrails.filter(z=>z.colossus).length<3&&!LocationGeometry.blocked(map,a.x,a.y,C.pool)){
   while(AcidTrails.length>=36){const i=AcidTrails.findIndex(z=>!z.colossus);if(i<0)break;AcidTrails.splice(i,1);}
   if(AcidTrails.length<36)AcidTrails.push({x:a.x,y:a.y,radius:C.pool,life:C.life,maxLife:C.life,damage:7*diff[level][2],colossus:e});
  }
  particle(a.x,a.y,e.guardianProfile.color,9);GameEvents.emit("boss:acid-shell-landed",{boss:e,point:{...a},hit:q.hit});finish("shell-landed");
 }
 function advanceAcid(dt){
  const q=turn,e=q.boss,a=q.fragment,step=Math.min(C.speed*dt,q.length-q.travel),dx=q.ux*step,dy=q.uy*step;
  const block=LocationGeometry.firstBlock(map,a.x,a.y,dx,dy,C.radius),f=block?.t??1,to={x:a.x+dx*f,y:a.y+dy*f};
  if(segment(p.x,p.y,a,to)<=C.radius&&!LocationGeometry.firstBlock(map,a.x,a.y,p.x-a.x,p.y-a.y,0))damage(q,a.x,a.y,e.guardianProfile.damage);
  if(!turn)return;
  a.x=to.x;a.y=to.y;q.travel+=step*f;
  if(block||q.travel>=q.length-.01)landShell(q);
 }
 function moveExecutioner(e,q,to){
  const from={x:e.x,y:e.y},hit=LocationGeometry.firstBlock(map,from.x,from.y,to.x-from.x,to.y-from.y,24);
  if(hit){finish("blocked");return false;}
  if(segment(p.x,p.y,from,to)<=26&&!LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,0))damage(q,from.x,from.y,e.guardianProfile.damage);
  if(!turn)return false;
  e.x=to.x;e.y=to.y;e.specialAngle=Math.atan2(q.anchor.y-to.y,q.anchor.x-to.x);e.attackAnim=.12;return true;
 }
 function updateExecutioner(e,dt){
  const q=turn;
  if(q.stage==="reel"){
   const step=Math.min(E.speed*dt,q.length-q.travel),d=q.travel+step,to={x:q.origin.x+q.ux*d,y:q.origin.y+q.uy*d};
   if(!moveExecutioner(e,q,to))return true;q.travel=d;
   if(q.travel>=q.length-.01){q.stage="pivot";q.elapsed=0;GameEvents.emit("boss:executioner-pivot",{boss:e,anchor:q.anchor,point:q.pivotEnd});}
   return true;
  }
  q.elapsed=Math.min(E.pivot,q.elapsed+dt);
  if(!moveExecutioner(e,q,pivotPoint(q,q.elapsed/E.pivot)))return true;
  if(q.elapsed>=E.pivot-.0001)finish("hook-released");
  return true;
 }
 function update(e,dt){
  if(!turn||turn.boss!==e)return false;
  if(!valid()||e.frozen>0){finish("cancelled");return false;}
  const q=turn;
  if(q.stage==="warn"){
   if(hazard(e,q.safe)){finish("cancelled");return true;}
   if(dist(e,q.origin)>1.5){finish("cancelled");return true;}
   q.left-=dt;if(q.left<=0){
    if(q.kind==="abbot"){q.stage="procession";q.elapsed=0;e.recurringPressureState="procession";}
    else if(q.kind==="acid")releaseAcid(e,q);
    else{q.stage="reel";q.travel=0;e.recurringPressureState="reel";}
    GameEvents.emit("boss:pressure-turn-commit",{boss:e,kind:q.kind,safe:q.safe,point:q.end});
   }
   return true;
  }
  if(q.kind==="abbot")return updateAbbot(e,dt);
  if(q.kind==="acid")return false;
  return updateExecutioner(e,dt);
 }
 function sweep(dt){
  if(!turn)return;
  if(!valid()||turn.boss.frozen>0){finish("cancelled");return;}
  if(turn.kind==="acid"&&turn.stage==="split")advanceAcid(dt);
 }
 function label(x,y,t,col){
  const w=Math.min(W-4,Math.max(42,t.length*6+10));x=clamp(x,w/2+2,W-w/2-2);
  c.fillStyle="#211b1a";c.fillRect(x-w/2,y-14,w,12);c.fillStyle=col;c.font="bold 9px monospace";c.textAlign="center";c.fillText(t,x,y-5);
 }
 function censer(x,y){
  c.save();c.translate(x,y);c.fillStyle="#162a29";c.beginPath();c.ellipse(0,4,8,3,0,0,Math.PI*2);c.fill();
  // The actual painted lantern from the source Abbot's hand is now at his
  // anchor; no generic square marker substitutes for the equipment.
  if(typeof BossArtV2!=="undefined"){const v=BossArtV2.sprite("1",2,0,0,0,false);if(v){c.drawImage(v,70,70,17,20,-8.5,-18,17,20);c.restore();return;}}
  const g=c.createLinearGradient(-7,-12,7,3);g.addColorStop(0,"#a4ddd9");g.addColorStop(.4,"#446c6d");g.addColorStop(1,"#203b3d");c.fillStyle=g;c.strokeStyle="#c1dfd4";c.lineWidth=1.2;c.fillRect(-6,-11,12,11);c.strokeRect(-6,-11,12,11);c.restore();
 }
 function shell(q){
  const a=q.fragment||q.origin,x=X(a.x),y=Y(a.y);c.save();c.translate(x,y);const spin=(q.travel||0)*.09;c.rotate(spin);
  c.fillStyle="#263b16";c.beginPath();c.ellipse(0,6,13,5,0,0,Math.PI*2);c.fill();const g=c.createLinearGradient(-13,-12,12,9);g.addColorStop(0,"#d1e977");g.addColorStop(.42,"#7da936");g.addColorStop(1,"#354f1b");c.fillStyle=g;c.beginPath();c.moveTo(-13,2);c.quadraticCurveTo(-15,-8,-4,-10);c.quadraticCurveTo(8,-13,13,-4);c.quadraticCurveTo(17,5,5,9);c.quadraticCurveTo(-8,12,-13,2);c.fill();
  // This is the crown/crust of the existing authored Colossus body, drawn
  // separately on the rolling gel rather than creating another kill target.
  if(typeof BossArtV2!=="undefined"){const v=BossArtV2.sprite("9",2,0,0,0,false);if(v)c.drawImage(v,25,34,65,34,-13,-13,26,13);}
  c.restore();
 }
 function cleaver(q,f=1){
  const x=X(q.origin.x+(q.anchor.x-q.origin.x)*f),y=Y(q.origin.y+(q.anchor.y-q.origin.y)*f)-7-Math.sin(f*Math.PI)*9;
  c.save();c.translate(x,y);c.rotate(Math.atan2(q.uy*.72,q.ux));c.strokeStyle="#554434";c.lineWidth=4;c.lineCap="round";c.beginPath();c.moveTo(-15,0);c.lineTo(1,0);c.stroke();if(typeof BossArtV2!=="undefined"){const v=BossArtV2.sprite("10",2,0,0,0,false);if(v){c.drawImage(v,84,19,23,27,-4,-11,20,23);c.restore();return;}}const g=c.createLinearGradient(-3,-9,10,7);g.addColorStop(0,"#c4bcb0");g.addColorStop(.45,"#9b8b7b");g.addColorStop(1,"#605049");c.fillStyle=g;c.strokeStyle="#3f322b";c.lineWidth=1.4;c.beginPath();c.moveTo(-4,-7);c.lineTo(9,-9);c.lineTo(12,5);c.lineTo(6,9);c.lineTo(-4,5);c.closePath();c.fill();c.stroke();c.restore();
 }
 function draw(e,x,y){
  if(!valid()||e!==turn.boss)return;const q=turn;c.save();
  if(q.kind==="abbot"){
   const ax=X(q.origin.x),ay=Y(q.origin.y);censer(ax,ay);
   if(q.stage==="warn"){
    c.fillStyle="#a5ddd420";c.beginPath();c.moveTo(ax,ay);for(let i=1;i<=12;i++){const v=bezier(q,i/12);c.lineTo(X(v.x),Y(v.y));}c.closePath();c.fill();
    c.strokeStyle="#a5ddd4";c.lineWidth=1.5;c.setLineDash([5,4]);c.beginPath();c.moveTo(ax,ay);for(let i=1;i<=12;i++){const v=bezier(q,i/12);c.lineTo(X(v.x),Y(v.y));}c.stroke();c.setLineDash([]);label(ax,ay+21,"ЦЕПЬ ПАНИХИДЫ","#c6f4e3");}
   else{const v=tetherEnd(q.origin,e);c.strokeStyle="#a5ddd438";c.lineWidth=A.width*1.6;c.lineCap="round";c.beginPath();c.moveTo(ax,ay);c.lineTo(X(v.x),Y(v.y));c.stroke();
    c.strokeStyle="#c8f5e4";c.lineWidth=2.5;c.beginPath();c.moveTo(ax,ay-5);c.lineTo(X(v.x),Y(v.y)-5);c.stroke();c.strokeStyle="#659e9a";c.lineWidth=1;c.setLineDash([4,3]);c.stroke();c.setLineDash([]);}
  }else if(q.kind==="acid"){
   if(q.stage==="warn"){c.strokeStyle="#b9d96324";c.lineWidth=C.radius*1.6;c.lineCap="round";c.beginPath();c.moveTo(X(q.origin.x),Y(q.origin.y));c.lineTo(X(q.end.x),Y(q.end.y));c.stroke();c.strokeStyle="#c4e16b";c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.moveTo(X(q.origin.x),Y(q.origin.y));c.lineTo(X(q.end.x),Y(q.end.y));c.stroke();c.setLineDash([]);label(X(q.end.x),Y(q.end.y)-10,"ОБОЛОЧКА · ОТОЙДИ","#e1efa8");}
   else shell(q);
  }else{
   const f=q.stage==="warn"?clamp((E.warn-q.left)/.42,0,1):1,ax=X(q.origin.x+(q.anchor.x-q.origin.x)*f),ay=Y(q.origin.y+(q.anchor.y-q.origin.y)*f);
   cleaver(q,f);
   c.strokeStyle="#b9a395";c.lineWidth=q.stage==="warn"?1.5:2.4;c.setLineDash(q.stage==="warn"?[5,4]:[7,2]);c.beginPath();c.moveTo(x,y-8);c.lineTo(ax,ay-7);c.stroke();c.setLineDash([]);
   if(q.stage==="warn"){c.strokeStyle="#dd9c80";c.lineWidth=1.5;c.setLineDash([4,4]);c.beginPath();c.moveTo(X(q.end.x),Y(q.end.y));for(let i=1;i<=8;i++){const v=pivotPoint(q,i/8);c.lineTo(X(v.x),Y(v.y));}c.stroke();c.setLineDash([]);label(X(q.anchor.x),Y(q.anchor.y)-18,"КРЮК · ОБОЙДИ","#f2c4aa");}
  }
  c.restore();
 }
 GameEvents.on("enemy:death",e=>{if(turn?.boss===e)reset();});
 GameEvents.on("player:hurt",ev=>{if(ev.hpAfter<=0)reset();});
 GameEvents.on("run:beforeStart",reset);GameEvents.on("guardian:arena",reset);
 return {A,C,E,begin,hold,update,sweep,draw,reset,active:()=>!!turn&&valid()};
})();
