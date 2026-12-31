// Final encounters: real once-per-fight state changes, not alternate AoEs.
// Active only on a native solo campaign Guardian crossing its first health threshold.
const GuardianTransformations=(()=>{
 const rootReach=38,relayLimit=14,relaySpeed=108;
 const valid=e=>!!(state==="play"&&p.hp>0&&e===guardianRun.enemy&&e?.finalGuardian&&!e.dead&&e.guardianMap===map&&GuardianArena.active()&&!e.echoTrial&&!p.challenge&&!chosenChallenge&&!window.CampaignCoop?.active);
 const clear=(a,b,r)=>!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const visible=(pt,margin)=>Math.abs(pt.x-p.x)<=Math.max(20,W/2-margin)&&Math.abs((pt.y-p.y)*.72)<=H/2-margin-12;
 const inside=(a,ar,r)=>dist(a,ar)<ar.radius-r-5&&!LocationGeometry.blocked(map,a.x,a.y,r);
 function rootObject(e,pt,id){const hp=Math.max(24,Math.min(e.max*.025,p.damage*2.7));return {...pt,cut:false,dead:false,rootHeart:true,type:-1,big:false,id,hp,max:hp};}
 // Last-resort geometry search: keep the original objective and HP even
 // if a changed arena invalidates its location. Never release the barrier
 // merely because time elapsed, the player is distant, or mobs are nearby.
 function rescueRoot(e,others=[]){
  const ar=GuardianArena.snapshot(),base=Math.atan2(p.y-e.y,p.x-e.x);
  for(const separation of [68,38,12,0])for(const length of [90,70,112,55,38,22,12,0])for(let i=0;i<32;i++){
   const a=base+i*Math.PI/16,pt={x:p.x+Math.cos(a)*length,y:p.y+Math.sin(a)*length};
   if(!inside(pt,ar,12)||!clear(p,pt,12)||others.some(o=>dist(o,pt)<separation))continue;
   return pt;
  }
  // P is itself a legal walking location in a normal arena. A point within
  // interaction reach is enough if cramped geometry has no room for a prop.
  if(dist(p,ar)<ar.radius-10&&!LocationGeometry.blocked(map,p.x,p.y,12))return {x:p.x,y:p.y};
  return null;
 }
 function rootPoints(e){
  const ar=GuardianArena.snapshot(),base=Math.atan2(p.y-e.y,p.x-e.x),out=[];
  for(const side of [-1,1]){
   let choice=null;
   // Direct walking access from the current real player position; no
   // generated pickup behind masonry or outside the final boundary.
   search: for(const preferVisible of [true,false])for(const length of [90,112,70,145])for(const offset of [.55,.9,1.12,1.48,1.88,2.4]){
    const a=base+side*offset,pt={x:p.x+Math.cos(a)*length,y:p.y+Math.sin(a)*length};
    if(preferVisible&&!visible(pt,36)||!inside(pt,ar,18)||dist(pt,e)<48||dist(pt,e)>Math.min(660,ar.radius*1.6)||!clear(p,pt,12)||!clear(e,pt,1)||out.some(x=>dist(x,pt)<68))continue;
    choice=rootObject(e,pt,out.length+1);break search;
   }
   if(!choice){
    // Arena edge/obstacle can rule out a mirror pair: search independent
    // reachable positions, still keeping the two roots visibly separate.
    rescue: for(const length of [70,90,112,145,55])for(let i=0;i<32;i++){
     const a=base+i*Math.PI/16,pt={x:p.x+Math.cos(a)*length,y:p.y+Math.sin(a)*length};
     if(!inside(pt,ar,18)||dist(pt,e)<48||dist(pt,e)>Math.min(660,ar.radius*1.6)||!clear(p,pt,12)||!clear(e,pt,1)||out.some(x=>dist(x,pt)<68))continue;
     choice=rootObject(e,pt,out.length+1);break rescue;
    }
   }
   if(!choice){const pt=rescueRoot(e,out);if(pt)choice=rootObject(e,pt,out.length+1);}
   if(!choice)return null;
   out.push(choice);
  }
  return out;
 }
 function choirPoints(e){
  const ar=GuardianArena.snapshot(),base=Math.atan2(p.y-e.y,p.x-e.x)+Math.PI/2;
  for(const preferVisible of [true,false])for(const offset of [0,.45,-.45,.9,-.9,1.4,-1.4,Math.PI/2]){
   for(const radius of [108,132,88,68]){
    const a=base+offset,one={x:e.x+Math.cos(a)*radius,y:e.y+Math.sin(a)*radius},two={x:e.x-Math.cos(a)*radius,y:e.y-Math.sin(a)*radius};
    if(preferVisible&&(!visible(one,40)||!visible(two,40))||!inside(one,ar,25)||!inside(two,ar,25)||dist(one,p)<48||dist(two,p)<48||!clear(e,one,24)||!clear(one,two,24))continue;
    return [one,two];
   }
  }
  return null;
 }
 function startRoots(e){
  const points=rootPoints(e);if(!points){e.rootPending=true;return false;}
  e.transformUsed=true;e.rootPending=false;e.frozen=0;e.rootHearts={points,checkAt:time+2.5};
  toast("ЩИТ ДРЕВА · УНИЧТОЖЬ ОБА КОРНЯ");
  GameEvents.emit("guardian:transformation",{guardian:e,kind:"forestRoots",x:e.x,y:e.y});return true;
 }
 function limitHit(e,damage){
  if(!valid(e)||e.guardianId!=="forest"||e.transformUsed||e.rootPending||e.hp<=e.max*.67||!(damage>0))return damage;
  // A single lethal/large hit cannot bypass this mandatory state. The small
  // epsilon commits the actual existing phase-2 threshold, not a third phase.
  return Math.min(damage,e.hp-(e.max*.67-.000001));
 }
 function hit(e,oldHp){
  GuardianBattleShifts.hit(e,oldHp);
  if(e.transformUsed||!valid(e)||!(e.hp>0)||oldHp<=e.max*.67||e.hp>e.max*.67||!["forest","cathedral"].includes(e.guardianId))return;
  if(e.guardianId==="forest"){startRoots(e);}
  else{
   e.transformUsed=true;
   const points=choirPoints(e);if(!points)return;
   e.choirRelay={points,index:0,stage:"signal",remaining:.95,until:time+relayLimit,castAttempted:false};
   toast("АРХИЕПИСКОП ПОКИДАЕТ НЕФ · ДВА АЛТАРЯ ЗВОНА");
   GameEvents.emit("guardian:transformation",{guardian:e,kind:"cathedralRelay",x:e.x,y:e.y});
  }
 }
 function rootState(e){const q=e?.rootHearts;return valid(e)&&q&&q.points.some(pt=>!pt.cut)?q:null;}
 function relayState(e){const q=e?.choirRelay;return valid(e)&&q&&time<q.until&&q.index<q.points.length?q:null;}
 function protectedRoot(e){return !!(rootState(e)||valid(e)&&e.rootPending);}
 function reject(e,damage){
  if(!protectedRoot(e)||!(damage>0))return false;
  e.rootShieldFlash=time+.3;
  if(time>=(e.rootShieldCueAt||0)){e.rootShieldCueAt=time+.65;particle(e.x,e.y-15,"#c5d19b",6);addEffect({x:e.x,y:e.y-38,text:"НЕУЯЗВИМ",color:"#c6e4a6",vx:0,vy:-19,life:.45});}
  return true;
 }
 function factor(e){return protectedRoot(e)?0:1;}
 function hold(e){return !!(protectedRoot(e)||relayState(e));}
 // Real navigation check: do not confuse a single obstructed straight line
 // with an unreachable heart. The existing walking collision and circle
 // constrain every sampled segment. A finer pass avoids narrow-gap false
 // negatives, and relocation keeps objective HP unchanged.
 function reachable(pt,ar){
  if(dist(pt,ar)>=ar.radius-12||LocationGeometry.blocked(map,pt.x,pt.y,12))return false;
  if(dist(p,pt)<=rootReach&&clear(p,pt,0)||clear(p,pt,12))return true;
  const search=step=>{const queue=[{x:p.x,y:p.y,ix:0,iy:0}],seen=new Set(["0:0"]);for(let n=0;n<queue.length&&queue.length<4000;n++){
   const a=queue[n];if(dist(a,pt)<=rootReach&&clear(a,pt,0))return true;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ix=a.ix+dx,iy=a.iy+dy,key=ix+":"+iy;if(seen.has(key))continue;const b={x:p.x+ix*step,y:p.y+iy*step,ix,iy};if(!inside(b,ar,12)||!clear(a,b,12))continue;seen.add(key);queue.push(b);}
  }return false;};return search(28)||search(16);
 }
 function maintainRoots(e,q){
  if(time<q.checkAt)return;q.checkAt=time+2.5;const ar=GuardianArena.snapshot();
  for(const pt of q.points){if(pt.cut)continue;
   if(reachable(pt,ar)){pt.invalidChecks=0;continue;}
   // Invalid placement must be confirmed twice unless the actual root is
   // outside the arena or physically blocked. Do not repair normal distance.
   pt.invalidChecks=(pt.invalidChecks||0)+1;
   if(pt.invalidChecks<2&&inside(pt,ar,12))continue;
   const alternative=rescueRoot(e,q.points.filter(o=>o!==pt&&!o.cut));if(!alternative)continue;
   Object.assign(pt,alternative,{invalidChecks:0});toast("КОРЕНЬ ПРОРОС НА ДОСТУПНОМ УЧАСТКЕ");GameEvents.emit("guardian:rootRelocated",{guardian:e,id:pt.id,x:pt.x,y:pt.y,hp:pt.hp});
  }
 }
 function noContact(e){const q=relayState(e);return !!q&&(q.stage==="signal"||q.stage==="travel");}
 function nearest(){
  const q=rootState(guardianRun.enemy);
  return q?.points.filter(pt=>!pt.cut&&dist(pt,p)<=rootReach&&clear(p,pt,0)).sort((a,b)=>dist(p,a)-dist(p,b))[0]||null;
 }
 function prompt(){return nearest()?"РАЗОРВАТЬ КОРЕНЬ · E":"";}
 function targets(){const q=rootState(guardianRun.enemy);return q?q.points.filter(pt=>!pt.cut):[];}
 // Only the ordinary ranged primary opts in. Secondary auto-selection stays
 // unchanged. Guardian focus avoids the shielded body during the mandatory
 // root stage, then returns to its normal implementation.
 function rangedTarget(fallback){
  const shielded=!!(fallback?.finalGuardian&&protectedRoot(fallback));
  if(isMeleeHero(hero))return fallback;
  const reach=basicAttackReach(),limit=Math.min(reach,fallback&&!shielded?dist(p,fallback):Infinity);
  return targets().filter(pt=>dist(p,pt)<limit&&visible(pt,12)&&clear(p,pt,0)&&!LocationGeometry.projectileBlock(map,p.x,p.y,pt.x-p.x,pt.y-p.y,1)).sort((a,b)=>dist(p,a)-dist(p,b))[0]||fallback;
 }
 function hitRoot(pt,damage){
  if(!targets().includes(pt)||!Number.isFinite(damage)||damage<=0)return false;
  pt.hp=Math.max(0,pt.hp-damage);particle(pt.x,pt.y,"#a8edb7",3);
  if(pt.hp===0)cut(pt,"range");return true;
 }
 function cut(pt,method){
  const e=guardianRun.enemy;
  pt.cut=pt.dead=true;pt.hp=0;pt.cutAt=time;particle(pt.x,pt.y,"#a8edb7",14);
  GameEvents.emit("guardian:rootCut",{guardian:e,id:pt.id,x:pt.x,y:pt.y,method});
  if(!rootState(e)){toast("СВЯЗЬ РАЗОРВАНА · ДРЕВО ОГОЛЕНО");e.rootHearts=null;e.rootPending=false;for(const f of fx)if(f.text==="НЕУЯЗВИМ")f.life=0;}
  else toast("КОРЕНЬ РАЗОРВАН · ОСТАЛСЯ ОДИН");
  $("sideQuestInteract").classList.add("hidden");return true;
 }
 function interact(){const pt=nearest();return pt?cut(pt,"interact"):false;}
 function next(e,q){
  q.index++;q.castAttempted=false;q.stage="signal";q.remaining=.95;
  if(q.index>=q.points.length){e.choirRelay=null;toast("ХОР УМОЛК · АРХИЕПИСКОП ВОЗВРАЩАЕТСЯ");}
  else {toast("ОБРАТНЫЙ ХОР · ДРУГОЙ АЛТАРЬ");GameEvents.emit("guardian:choirSignal",{guardian:e,index:q.index,x:q.points[q.index].x,y:q.points[q.index].y});}
 }
 // Called after the real phase transition cancellation, before native warning.
 // A conducted cast is still the ordinary genuine guardian cast at its real
 // body location. Existing lock, damage, field notes, wall and escape checks
 // remain authoritative. There is no travel contact damage.
 function advance(e,dt){
  GuardianBattleShifts.advance(e);
  if(e.rootPending&&valid(e)&&time>=(e.rootRetryAt||0)){e.rootRetryAt=time+.5;startRoots(e);}
  const roots=rootState(e);if(roots)maintainRoots(e,roots);
  else if(e.rootHearts&&!valid(e))e.rootHearts=null;
  const q=relayState(e);
  if(!q){if(e.choirRelay)e.choirRelay=null;return false;}
  const at=q.points[q.index];
  if(q.stage==="signal"){
   e.warn=0;e.specialActive=0;e.attackAnim=0;e.specialZones=[];
   q.remaining-=dt;
   if(q.remaining<=0){q.stage="travel";q.remaining=dist(e,at)/relaySpeed+.45;}
   return true;
  }
  if(q.stage==="travel"){
   const d=dist(e,at);
   if(d<=3){q.stage="conduct";q.remaining=0;return true;}
   q.remaining-=dt;
   if(q.remaining<=0||!clear(e,at,24)){next(e,q);return true;}
   const step=Math.min(d,relaySpeed*dt);
   e.x+=(at.x-e.x)/d*step;e.y+=(at.y-e.y)/d*step;return true;
  }
  if(q.stage==="conduct"){
   // Existing attacks update normally until their actual active window ends.
   if(e.warn>0||e.specialActive>0)return false;
   if(!q.castAttempted){
    q.castAttempted=true;
    if(e.guardianAttackSerial%2===0)e.guardianAttackSerial++;
    beginGuardianWarning(e);
    GameEvents.emit("guardian:choirConduct",{guardian:e,index:q.index,x:e.x,y:e.y,actual:e.warn>0});
    return true;
   }
   // A blocked/invalid cast can naturally cancel; never strand the encounter.
   next(e,q);return true;
  }
  return false;
 }
 function status(){
  const e=guardianRun.enemy,q=rootState(e),rel=relayState(e);
  if(q){
   const live=q.points.filter(pt=>!pt.cut),distance=Math.ceil(Math.min(...live.map(pt=>dist(p,pt)))/10)*10;
   // Mandatory objectives already have a world-space bearing. Put actionable
   // distance or the actual existing interaction in the short mobile HUD.
   return "НЕУЯЗВИМ · КОРНИ "+live.length+"/2 · "+(nearest()?"РАЗОРВИ · E":"ДО КОРНЯ "+distance+" м");
  }
  if(protectedRoot(e))return "ЩИТ ДРЕВА · КОРНИ ПРОРАСТАЮТ";
  if(rel)return "ХОР "+(rel.index+1)+"/2 · "+(rel.stage==="conduct"?"ЗВОН":rel.stage==="signal"?"СИГНАЛ":"ПЕРЕХОД");
  return GuardianBattleShifts.status();
 }
 const circle=(x,y,r,color,fill=false)=>{c.beginPath();c.ellipse(x,y,r,r*.72,0,0,Math.PI*2);if(fill){c.fillStyle=color;c.fill();}else{c.strokeStyle=color;c.stroke();}};
 function draw(){
  GuardianBattleShifts.draw();
  const e=guardianRun.enemy,q=rootState(e),rel=relayState(e);if(!q&&!rel&&!protectedRoot(e))return;
  c.save();
  if(protectedRoot(e)){const x=X(e.x),y=Y(e.y);c.save();c.globalAlpha=.74+(time<(e.rootShieldFlash||0)?.22:0);c.lineWidth=time<(e.rootShieldFlash||0)?3:1.6;c.strokeStyle="#d1dea0";circle(x,y,46,"#d1dea0");c.restore();}
  if(q)for(const pt of q.points){
   const x=X(pt.x),y=Y(pt.y),gx=X(e.x),gy=Y(e.y);
   // The live tether conveys the same guardian/object link; its bark is
   // solid, with a thin muted sap seam rather than a neon rope.
   if(!pt.cut){
    const dx=x-gx,dy=y-gy,n=Math.max(1,Math.hypot(dx,dy)),bend=Math.min(9,n*.08)*(pt.id===2?1:-1),bx=-dy/n*bend,by=dx/n*bend;
    c.globalAlpha=.82;c.lineCap="round";c.strokeStyle="#241913";c.lineWidth=7;c.beginPath();c.moveTo(gx,gy);c.bezierCurveTo(gx+dx*.33+bx,gy+dy*.33+by,gx+dx*.67-bx,gy+dy*.67-by,x,y);c.stroke();
    c.strokeStyle="#62513b";c.lineWidth=4;c.stroke();c.strokeStyle="#9eae68";c.lineWidth=1.1;c.stroke();c.lineCap="butt";
   }
   if(x<-85||y<-85||x>W+85||y>H+85)continue;
   c.globalAlpha=1;
   GuardianObjectiveArt.draw(c,pt.cut?1:0,x,y,pt.id===2);
   if(!pt.cut){
    const pulse=.5+.5*Math.sin(time*5+pt.id);glow(x,y-27,24,"#b9bd6c",.18+pulse*.10);
    // Exact existing interaction reach, low-key and dashed, not a damage zone.
    c.globalAlpha=.70;c.lineWidth=1.2;c.setLineDash?.([4,5]);circle(x,y,rootReach,"#b6c58d");c.setLineDash?.([]);
   }
  }
  if(rel)for(let i=0;i<rel.points.length;i++){
   const pt=rel.points[i],x=X(pt.x),y=Y(pt.y),active=i===rel.index;
   if(active&&rel.stage!=="conduct"){
    c.globalAlpha=.50;c.strokeStyle="#c5b6dd";c.lineWidth=1.5;c.setLineDash?.([7,6]);c.beginPath();c.moveTo(X(e.x),Y(e.y));c.lineTo(x,y);c.stroke();c.setLineDash?.([]);
   }
   if(x<-90||y<-90||x>W+90||y>H+90)continue;
   // Inactive is a full solid unlit sculpture, not a transparent ghost.
   c.globalAlpha=1;GuardianObjectiveArt.draw(c,active?2:3,x,y,i===1);
   c.globalAlpha=active?.55:.24;c.lineWidth=active?1.2:.7;c.setLineDash?.([4,5]);circle(x,y,25,active?"#d7c7ed":"#92859d");c.setLineDash?.([]);
   if(active){const pulse=.5+.5*Math.sin(time*6);glow(x,y-31,28,"#c6b5ec",.20+pulse*.13);}
  }
  c.restore();
 }
 // Small labels above the crowd, after lighting. If an objective is just off
 // screen the label stays at its real bearing instead of vanishing.
 function labels(){
  GuardianBattleShifts.labels();
  const e=guardianRun.enemy,q=rootState(e),rel=relayState(e);if(!q&&!rel&&!protectedRoot(e))return;
  c.save();c.globalAlpha=1;c.font="bold 8px sans-serif";c.textAlign="center";c.textBaseline="middle";
  const tag=(pt,label,color,height)=>{
   const width=Math.min(W-12,(c.measureText(label)?.width??label.length*5)+8),margin=Math.max(28,width/2+3);
   const sx=X(pt.x),sy=Y(pt.y)-height,x=Math.max(margin,Math.min(W-margin,sx)),y=Math.max(32,Math.min(H-38,sy));
   const off=Math.abs(x-sx)>2||Math.abs(y-sy)>2;
   if(off){const a=Math.atan2(sy-y,sx-x);c.fillStyle=color;c.beginPath();c.moveTo(x+Math.cos(a)*13,y+Math.sin(a)*13);c.lineTo(x+Math.cos(a+.50)*7,y+Math.sin(a+.50)*7);c.lineTo(x+Math.cos(a-.50)*7,y+Math.sin(a-.50)*7);c.fill();}
   c.fillStyle="#111b20de";c.fillRect(x-width/2,y-6,width,12);
   c.strokeStyle=color;c.lineWidth=.6;c.strokeRect(x-width/2,y-6,width,12);c.fillStyle=color;c.fillText(label,x,y+.5);
  };
  if(protectedRoot(e))tag(e,"НЕУЯЗВИМ · ЩИТ КОРНЕЙ","#e4f3b2",83);
  if(q)for(const pt of q.points)if(!pt.cut){tag(pt,"КОРЕНЬ "+pt.id,"#d0edb6",65);const x=X(pt.x),y=Y(pt.y)-56;if(visible(pt,8)){c.fillStyle="#141e1b";c.fillRect(x-13,y,26,3);c.fillStyle="#a8d58d";c.fillRect(x-13,y,26*pt.hp/pt.max,3);}}
  if(rel)for(let i=0;i<rel.points.length;i++){const active=i===rel.index;if(i<rel.index)continue;tag(rel.points[i],"ХОР "+(i+1)+(active?rel.stage==="conduct"?" · ЗВОН":" · ПУТЬ":""),active?"#f0dfff":"#b3a5cc",67);}
  c.restore();
 }
 return Object.freeze({hit,limitHit,reject,factor,hold,noContact,advance,prompt,interact,status,draw,labels,targets,rangedTarget,hitRoot,rootReach,relayLimit});
})();
