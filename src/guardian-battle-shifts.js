// Once-per-final fight changes: real existing troops, and real spatial portals.
// This layer preserves ordinary attacks and awards; no new boss health pool.
const GuardianBattleShifts=(()=>{
 const replayCrossings=new WeakMap();
 const valid=e=>!!(state==='play'&&p.hp>0&&e===guardianRun.enemy&&e?.finalGuardian&&!e.dead&&e.guardianMap===map&&GuardianArena.active()&&!e.echoTrial&&!p.challenge&&!chosenChallenge&&!window.CampaignCoop?.active);
 const clear=(a,b,r=12)=>!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const legal=(pt,ar,r=12)=>dist(pt,ar)<ar.radius-r-6&&!LocationGeometry.blocked(map,pt.x,pt.y,r);
 const center=()=>GuardianArena.snapshot();
 function points(e,kind){
  const ar=center(),a=Math.atan2(p.y-e.y,p.x-e.x),out=[];
  for(const preferVisible of [true,false])for(const offset of [.72,1.08,1.55,2.1,2.4,2.7])for(const d of [112,90,145,72]){
   const pair=[-1,1].map(s=>({x:p.x+d*Math.cos(a+s*offset),y:p.y+d*Math.sin(a+s*offset)}));
   if(preferVisible&&pair.some(pt=>Math.abs(pt.x-p.x)>Math.max(20,W/2-38)||Math.abs((pt.y-p.y)*.72)>H/2-46)||dist(pair[0],pair[1])<92||pair.some(pt=>!legal(pt,ar,kind==='fold'?20:12)||!clear(p,pt,12)||dist(pt,e)<45))continue;
   if(kind==='fold'&&pair.some(pt=>!clear(pt,pt,1)))continue;
   return pair;
  }
  // At a curved arena edge a perfectly mirrored pair may be impossible.
  // Use two independently reachable points rather than silently skipping
  // the fight phase; retain separation and the ordinary path requirement.
  const candidates=[];
  for(const d of [90,112,72,145,55])for(let i=0;i<32;i++){
   const b=a+i*Math.PI/16,pt={x:p.x+d*Math.cos(b),y:p.y+d*Math.sin(b)};
   if(!legal(pt,ar,kind==='fold'?20:12)||!clear(p,pt,12)||dist(pt,e)<45)continue;
   candidates.push(pt);
  }
  for(const one of candidates)for(const two of candidates)if(dist(one,two)>=92)return [one,two];
  return null;
 }
 function marshalState(e){const q=e?.marshalCommand;return valid(e)&&q&&time<q.until?q:null;}
 function foldState(e,visual=false){const q=e?.abyssFold;return valid(e)&&q&&(time<q.until||visual&&e.abyssJudgment?.fold&&(e.warn>0||e.specialActive>0))?q:null;}
 function hit(e,old){
  if(e.battleShiftUsed||!valid(e)||!(e.hp>0)||old<=e.max*.67||e.hp>e.max*.67||!['fortress','abyss'].includes(e.guardianId))return;
  const kind=e.guardianId==='fortress'?'command':'fold',pair=points(e,kind);if(!pair)return;e.battleShiftUsed=true;
  if(kind==='command'){
   e.marshalCommand={points:pair,slots:[],ready:time+1.15,until:time+10};
   assign(e,e.marshalCommand);toast('МАРШАЛ ПОДНИМАЕТ ЗНАМЯ · ДВА КРЫЛА');
  }else{
   e.abyssFold={points:pair,ready:time+.85,until:time+17,readyDash:time+.85,casts:0};
   if(e.guardianAttackSerial%2===0)e.guardianAttackSerial++;
   toast('ПРОСТРАНСТВО РАСКОЛОТО · РЫВОК ЧЕРЕЗ ВРАТА');
  }
  GameEvents.emit('guardian:battleShift',{guardian:e,kind,points:pair.map(pt=>({...pt}))});
 }
 function assign(e,q){
  const active=q.slots.map(s=>s.mob);
  const opts=enemies.filter(o=>!o.dead&&!o.big&&!o.boneGuard&&!o.royalRetainer&&!o.questId&&!o.frozen&&[25,27].includes(o.type)&&dist(o,p)<420&&!active.includes(o));
  while(q.slots.length<8&&opts.length){
   const i=q.slots.length,j=i%2,pt=q.points[j],other=q.points[1-j],angle=Math.atan2(pt.y-other.y,pt.x-other.x),rank=Math.floor(i/2),offset=[-25,25,-49,49][rank]||0;
   const goal={x:pt.x-Math.sin(angle)*offset,y:pt.y+Math.cos(angle)*offset};
   if(!legal(goal,center(),11)||!clear(pt,goal,11))Object.assign(goal,pt);
   opts.sort((a,b)=>dist(a,goal)-dist(b,goal));
   const mob=opts.shift();q.slots.push({mob,goal,wing:j});
   GameEvents.emit('guardian:marshalOrder',{guardian:e,mob,wing:j,x:goal.x,y:goal.y});
  }
 }
 function advance(e){
  const m=marshalState(e);if(m){if(time>=m.ready&&m.slots.length<8)assign(e,m);}
  else if(e.marshalCommand){e.marshalCommand=null;if(valid(e))toast('СТРОЙ РАССЫПАЛСЯ');}
  if(e.abyssFold&&!foldState(e,true)){e.abyssFold=null;if(valid(e))toast('ВРАТА СОМКНУЛИСЬ');}
 }
 function marshalGoal(mob){
  const q=marshalState(guardianRun.enemy);if(!q||time<q.ready)return null;
  const slot=q.slots.find(s=>s.mob===mob);if(!slot||mob.dead||mob.frozen>0)return null;
  // The actual ordinary AI attacks remain in charge. A soldier close enough
  // to a hero may attack normally, otherwise reports to its physical lane.
  if(dist(mob,p)<38)return null;
  return slot.goal;
 }
 function foldOrigin(e){
  const q=foldState(e);if(!q||time<q.ready)return null;
  const pair=q.points.filter(pt=>dist(pt,p)>=75&&!LocationGeometry.projectileBlock(map,pt.x,pt.y,0,0,1));
  if(!pair.length)return null;
  const at=pair.sort((a,b)=>dist(b,p)-dist(a,p))[0];q.casts++;q.source=at;
  GameEvents.emit('guardian:foldCast',{guardian:e,x:at.x,y:at.y,index:q.casts});return at;
 }
 function safeLanding(pt,ar,e){
  if(!legal(pt,ar,12)||dist(pt,e)<38)return false;
  // Never teleport onto a live body or a currently committed damage zone.
  return !enemies.some(o=>!o.dead&&(dist(o,pt)<(o.big?35:18)||o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,pt.x,pt.y))));
 }
 function dashCross(ox,oy){
  const e=guardianRun.enemy,q=foldState(e);if(!q||time<q.ready||time<q.readyDash)return false;
  const ar=center(),dx=p.x-ox,dy=p.y-oy;
  if(Math.abs(dx)+Math.abs(dy)<.01)return false;
  const k=q.points.findIndex(pt=>shotCircleT(ox,oy,dx,dy,pt,18)<Infinity);if(k<0)return false;
  const start=q.points[k],end=q.points[1-k];if(dist({x:ox,y:oy},start)<14&&dist(p,start)>dist({x:ox,y:oy},start))return false;
  // Exit just beyond the partner, in unchanged dash direction; if that
  // landing is occupied, do not transport the player into invisible damage.
  const n=Math.hypot(dx,dy),exit={x:end.x+dx/n*22,y:end.y+dy/n*22};
  if(!safeLanding(exit,ar,e)||!clear(end,exit,12)){q.blocked=time+.6;return false;}
  const prev={x:p.x,y:p.y};p.x=exit.x;p.y=exit.y;q.readyDash=time+2.25;particle(start.x,start.y,'#ce98ed',12);particle(end.x,end.y,'#ce98ed',12);
  if(ChapterReplayChoice.activeFor(7))replayCrossings.set(e,p);
  GameEvents.emit('guardian:foldCross',{guardian:e,from:prev,to:{...exit},index:k});return true;
 }
 function status(){const e=guardianRun.enemy,m=marshalState(e),q=foldState(e);if(m)return 'СТРОЙ · '+m.slots.filter(s=>!s.mob.dead).length+' ВОИНОВ · '+Math.ceil(m.until-time)+'с';if(q)return 'ВРАТА · '+Math.ceil(q.until-time)+'с · '+(time<q.ready?'ОТКРЫТИЕ':time<q.readyDash?'ПЕРЕХОД':'РЫВОК');return '';}
 function draw(){
  const e=guardianRun.enemy,m=marshalState(e),q=foldState(e,true);if(!m&&!q)return;c.save();
  if(m)for(let k=0;k<2;k++){
   const pt=m.points[k],x=X(pt.x),y=Y(pt.y);if(x<-100||x>W+100||y<-100||y>H+100)continue;
   if(typeof ArenaStageArt!=='undefined')ArenaStageArt.draw(c,4,x,y,44,k===1);
   c.strokeStyle='#e7b77c';c.globalAlpha=.6;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,30,18,0,0,Math.PI*2);c.stroke();
   for(const s of m.slots)if(s.wing===k&&!s.mob.dead){c.strokeStyle='#bd967b';c.lineWidth=.9;c.setLineDash?.([3,5]);c.beginPath();c.moveTo(X(s.mob.x),Y(s.mob.y));c.lineTo(X(s.goal.x),Y(s.goal.y));c.stroke();c.setLineDash?.([]);}
  }
  if(q){for(let k=0;k<2;k++){
   const pt=q.points[k],x=X(pt.x),y=Y(pt.y);if(x<-90||x>W+90||y<-90||y>H+90)continue;
   if(typeof ArenaStageArt!=='undefined')ArenaStageArt.draw(c,7,x,y,57,k===1);
   c.globalAlpha=.95;c.strokeStyle='#dfb1ff';c.lineWidth=2;c.beginPath();c.ellipse(x,y,20,13,0,0,Math.PI*2);c.stroke();glow(x,y-8,28,'#ce98ed');
   if(pt===q.source&&e.abyssJudgment?.fold&&(e.warn>0||e.specialActive>0)){c.beginPath();c.strokeStyle='#f0c5ff';c.lineWidth=3;c.ellipse(x,y,25,17,0,0,Math.PI*2);c.stroke();}
  }}c.restore();
 }
 function labels(){const e=guardianRun.enemy,m=marshalState(e),q=foldState(e,true);if(!m&&!q)return;c.save();c.globalAlpha=1;c.font='bold 8px sans-serif';c.textAlign='center';c.textBaseline='middle';
  const tag=(pt,label,color)=>{const w=Math.min(W-8,(c.measureText(label)?.width??label.length*5)+8),x=Math.max(w/2+3,Math.min(W-w/2-3,X(pt.x))),y=Math.max(24,Math.min(H-32,Y(pt.y)-30));c.fillStyle='#14191de8';c.fillRect(x-w/2,y-6,w,12);c.strokeStyle=color;c.lineWidth=.6;c.strokeRect(x-w/2,y-6,w,12);c.fillStyle=color;c.fillText(label,x,y+.5);};
  if(m)for(let i=0;i<2;i++)tag(m.points[i],'КРЫЛО '+(i+1)+' · '+m.slots.filter(s=>s.wing===i&&!s.mob.dead).length,'#f1ce95');
  if(q)for(let i=0;i<2;i++)tag(q.points[i],q.points[i]===q.source&&e.abyssJudgment?.fold&&(e.warn>0||e.specialActive>0)?'ЛУЧ ИЗ ВРАТ':time<q.ready?'ВРАТА · СИГНАЛ':time<q.blocked?'ВРАТА · ЗАНЯТЫ':time<q.readyDash?'ВРАТА · ЖДИ':'ВРАТА · РЫВОК','#e5bcff');c.restore();
 }
 const replayCrossed=e=>!!(e&&e===guardianRun.enemy&&e.finalGuardian&&e.guardianMap===7&&e.guardianId==='abyss'&&replayCrossings.get(e)===p);
 return Object.freeze({hit,advance,marshalGoal,foldOrigin,dashCross,status,draw,labels,replayCrossed});
})();
