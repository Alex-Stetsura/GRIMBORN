// Three independent solo turning points. They do not replace native warnings,
// damage areas, phase transitions, terrain encounters or reward transactions.
const RegionalGuardianPhases=(()=>{
 const duration=14,windup=.9;
 const valid=e=>!!(state==="play"&&p.hp>0&&e===guardianRun.enemy&&e?.finalGuardian&&!e.dead&&e.guardianMap===map&&GuardianArena.active()&&!e.echoTrial&&!p.challenge&&!chosenChallenge&&!window.CampaignCoop?.active);
 const clear=(a,b,r)=>!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,r);
 const inside=(a,ar,r)=>dist(a,ar)<ar.radius-r-6&&!LocationGeometry.blocked(map,a.x,a.y,r);
 const active=(e=guardianRun.enemy)=>valid(e)&&e.regionalPhase&&time<e.regionalPhase.until?e.regionalPhase:null;
 const now=q=>time>=q.ready;
 const pos=(o,a,r)=>({x:o.x+Math.cos(a)*r,y:o.y+Math.sin(a)*r});
 const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const angleWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const isDry=(q,at)=>q.islands.some(pt=>dist(pt,at)<=pt.radius);
 const usableMob=e=>!e.dead&&!e.big&&!e.boneGuard&&(!e.royalRetainer||e.regionalEscort)&&!e.encounterId&&!e.questBoss&&!e.immortalBy&&!e.nightDash&&!e.caveDash&&!e.pursuitDash;
 function wetLand(e){
  const ar=GuardianArena.snapshot(),base=angle(p,e),islands=[];
  // Windup leaves movement unchanged. Raised dry rocks are selected from
  // actual walkable routes; all are within the native arena boundary.
  for(const a of [base+Math.PI*.56,base-Math.PI*.56,base+Math.PI]){
   let choice=null;
   for(const radius of [108,138,84,170,65])for(const offset of [0,.28,-.28,.55,-.55,1.1,-1.1]){
    const pt=pos(p,a+offset,radius);if(!inside(pt,ar,46)||dist(pt,e)<52||!clear(p,pt,12)||islands.some(i=>dist(i,pt)<84))continue;
    choice={...pt,radius:36};break;
   }
   if(choice)islands.push(choice);
  }
  if(!islands.length){
   // Even a player pinned beside existing cover can reach one dry refuge.
   // Find a legal segment, not a shallow patch inside solid world geometry.
   outer:for(const length of [60,45,32,20])for(let i=0;i<32;i++){const pt=pos(p,i*Math.PI/16,length);if(inside(pt,ar,22)&&clear(p,pt,12)){islands.push({...pt,radius:22});break outer;}}
  }
  return islands;
 }
 function formation(e){
  const ar=GuardianArena.snapshot(),a=angle(e,p),candidates=enemies.filter(o=>o!==e&&usableMob(o)&&dist(o,e)<350&&inside(o,ar,11)).sort((a,b)=>dist(a,e)-dist(b,e));
  // A fixed forward direction with distinct real soldier positions; never
  // magically teleport or select a special encounter body.
  const forward=Math.min(100,Math.max(58,dist(p,e)*.42)),origin=pos(e,a,forward),slots=[];
  for(const offset of [-66,-22,22,66]){
   const to=pos(origin,a+Math.PI/2,offset);if(!inside(to,ar,18)||dist(to,p)<34||!clear(e,to,11))continue;
   const mob=candidates.filter(m=>!slots.some(s=>s.mob===m)&&clear(m,to,11)).sort((a,b)=>dist(a,to)-dist(b,to))[0];
   if(mob)slots.push({mob,to,offset});
   else if(candidates.length<2&&slots.length<2){
    // Sparse arenas still see a genuine edict. Two temporary honor guards
    // use existing no-reward retainer lifecycle, not the native ritual/tombs.
    const from=pos(to,a+Math.PI,45);if(!inside(from,ar,15)||!clear(from,to,11))continue;
    const type=33,bp=balanceProfile(),v=EnemyTypes.get(type).stats(time),hp=v[0]*diff[level][1]*(1+time/bp.hpClock)*mapThreat();
    const escort={...from,type,hp,max:hp,speed:enemyMovementSpeed(type,false,v),damage:.5*v[2]*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35),dead:false,big:false,royalRetainer:true,regionalEscort:true,royalUntil:time+windup+duration,frozen:windup,hit:0,bladeCD:0,shootCD:1.8,nightCD:2.4,warn:0,attackAnim:0,shieldFlash:0};
    EnemyTypes.get(type).init?.(escort,{big:false,time,level,map});enemies.push(escort);GameEvents.emit("enemy:spawn",escort);slots.push({mob:escort,to,offset});
   }
  }
  return {a,slots,origin};
 }
 function caveWeak(e){
  const ar=GuardianArena.snapshot(),base=angle(e,p);
  for(const d of [Math.PI*.60,-Math.PI*.60,Math.PI*.85,-Math.PI*.85,Math.PI]){
   const a=base+d;
   for(const r of [Math.min(190,Math.max(100,dist(p,e))),100,75]){const to=pos(e,a,r);if(inside(to,ar,16)&&clear(p,to,12)&&clear(to,e,1))return a;}
  }
  // Edge and obstacle cases still allow the current firing side.
  return base;
 }
 function hit(e,oldHp){
  if(e.regionalUsed||!valid(e)||!(e.hp>0)||oldHp<=e.max*.67||e.hp>e.max*.67||!["cave","swamp","necropolis"].includes(e.guardianId))return;
  e.regionalUsed=true;
  const q={kind:e.guardianId,ready:time+windup,until:time+windup+duration};
  if(q.kind==="cave"){q.a=caveWeak(e);toast("ПАНЦИРЬ ТРЕСНУЛ · СВЕТЯЩИЙСЯ БОК УЯЗВИМ");}
  if(q.kind==="swamp"){q.islands=wetLand(e);toast("ПОДЪЁМ ВОДЫ · СУХИЕ КАМНИ СОХРАНЯЮТ СКОРОСТЬ");}
  if(q.kind==="necropolis"){Object.assign(q,formation(e));toast("ЦАРСКИЙ УКАЗ · ВОИНЫ СТЯГИВАЮТСЯ В СТРОЙ");}
  e.regionalPhase=q;
  particle(e.x,e.y,e.specialColor,22);
  GameEvents.emit("guardian:regionalPhase",{guardian:e,kind:q.kind});
 }
 function factor(e){
  const q=active(e);if(!q||q.kind!=="cave"||!now(q))return 1;
  // Position determines weak side, not a fictional projectile origin. Damage
  // is never blocked fully, and environmental collapses bypass this modifier.
  return Math.abs(angleWrap(angle(e,p)-q.a))<=Math.PI*.40?1.12:.72;
 }
 function movement(){
  const q=active();if(q?.kind!=="swamp"||!now(q)||!q.islands.length||isDry(q,p))return 1;
  // Do not stack with the native swamp mud. Its existing .76 minimum is
  // used by all native dive/chain/zoning safe-walk budgets.
  return Math.min(1,.86/Math.max(.01,nightSlowFactor()));

 }
 function goal(mob){
  const q=active();if(!q||q.kind!=="necropolis"||!now(q))return null;
  const s=q.slots.find(s=>s.mob===mob);if(!s||!usableMob(mob))return null;
  const elapsed=time-q.ready;
  // Advance as a line after gathering, over actual terrain; stop at a safe
  // blocked slot instead of dragging a soldier through masonry or arena rim.
  const reach=Math.min(112,Math.max(0,elapsed-2.2)*16),ar=GuardianArena.snapshot(),target=pos(s.to,q.a,reach);
  return inside(target,ar,15)&&clear(s.to,target,11)?target:s.to;
 }
 function status(){
  const q=active();if(!q)return "";
  const sec=Math.ceil(q.until-time);
  if(q.kind==="cave")return "ПАНЦИРЬ · "+(!now(q)?"ТРЕСК":factor(guardianRun.enemy)>1?"СЛАБОЕ МЕСТО":"КРЕПКИЙ БОК")+" · "+sec+"с";
  if(q.kind==="swamp")return "ПАВОДОК · "+(!now(q)?"ВОДА ПОДНИМАЕТСЯ":isDry(q,p)?"СУША":"ВОДА −14%")+" · "+sec+"с";
  return "ЦАРСКИЙ СТРОЙ · "+q.slots.filter(s=>usableMob(s.mob)).length+" · "+sec+"с";
 }
 function advance(e){
  if(e.regionalPhase&&!active(e))e.regionalPhase=null;
 }
 GameEvents.on("enemy:death",e=>{if(e===guardianRun.enemy&&e.regionalPhase)e.regionalPhase=null;});
 function tag(pt,label,color,height=0){
  const sx=X(pt.x),sy=Y(pt.y)-height,w=Math.min(W-16,(c.measureText(label)?.width||label.length*5)+10),x=Math.max(w/2+5,Math.min(W-w/2-5,sx)),y=Math.max(40,Math.min(H-38,sy));
  c.fillStyle="#10171dde";c.fillRect(x-w/2,y-7,w,14);c.strokeStyle=color;c.lineWidth=.8;c.strokeRect(x-w/2,y-7,w,14);c.fillStyle=color;c.fillText(label,x,y);
  if(Math.abs(x-sx)>3||Math.abs(y-sy)>3){const a=Math.atan2(sy-y,sx-x);c.beginPath();c.moveTo(x+Math.cos(a)*16,y+Math.sin(a)*16);c.lineTo(x+Math.cos(a+.48)*9,y+Math.sin(a+.48)*9);c.lineTo(x+Math.cos(a-.48)*9,y+Math.sin(a-.48)*9);c.fill();}
 }
 function ellipse(pt,r,color,stroke=false){c.beginPath();c.ellipse(X(pt.x),Y(pt.y),r,r*.72,0,0,Math.PI*2);if(stroke){c.strokeStyle=color;c.stroke();}else{c.fillStyle=color;c.fill();}}
 function draw(){
  const e=guardianRun.enemy,q=active(e);if(!q)return;
  c.save();
  if(q.kind==="cave"){
   // Crystal fractures and angular gold seam align exactly to weak-side logic.
   const span=Math.PI*.40,x=X(e.x),y=Y(e.y);
   c.globalAlpha=now(q)?.8:.38;c.beginPath();c.moveTo(x,y);
   for(let i=0;i<=20;i++){const a=q.a-span+2*span*i/20;const pt=pos(e,a,58);c.lineTo(X(pt.x),Y(pt.y));}
   c.closePath();c.fillStyle="#ffc96b19";c.fill();c.strokeStyle="#f6c875";c.lineWidth=1.5;c.stroke();
   for(let i=0;i<5;i++){const a=q.a+(i-2)*.24,pt=pos(e,a,32+i%2*13),xx=X(pt.x),yy=Y(pt.y),s=7+i%3*3;c.beginPath();c.moveTo(xx-s,yy);c.lineTo(xx-s*.45,yy-s*.72);c.lineTo(xx+s*.5,yy-s*1.1);c.lineTo(xx+s,yy);c.lineTo(xx+s*.3,yy+s*.38);c.closePath();c.fillStyle="#555b50";c.fill();c.strokeStyle="#958c65";c.lineWidth=1;c.stroke();c.beginPath();c.moveTo(xx-s*.45,yy-s*.72);c.lineTo(xx+s*.3,yy+s*.38);c.strokeStyle="#f4cb85";c.stroke();}
   for(let i=-1;i<=1;i++){const a=q.a+i*.49,pt=pos(e,a,35),tip=pos(e,a+.10,51);
    c.beginPath();c.moveTo(X(pt.x),Y(pt.y));c.lineTo(X(tip.x),Y(tip.y));c.lineTo(X(pt.x)+7,Y(pt.y)+3);c.closePath();c.fillStyle="#ffe6aa";c.fill();c.strokeStyle="#72532e";c.lineWidth=1;c.stroke();}
  }
  if(q.kind==="swamp"){
   const ar=GuardianArena.snapshot();c.globalAlpha=now(q)?.69:.34;
   // Water is a ground layer, not a flashing damage circle. Paint entire arena,
   // then real raised slabs on top with a legible light/dark material edge.
   c.beginPath();c.ellipse(X(ar.x),Y(ar.y),ar.radius,ar.radius*.72,0,0,Math.PI*2);c.clip();
   ellipse(ar,ar.radius,"#285b536c");
   for(let i=-15;i<=15;i++){const y=Y(ar.y)+i*21+(time*7)%21;c.strokeStyle=i%2?"#84bcb42e":"#203f3c58";c.lineWidth=i%2?1:2;c.beginPath();for(let x=0;x<=W;x+=12){const yy=y+Math.sin(x*.035+i)*2.5;if(x===0)c.moveTo(x,yy);else c.lineTo(x,yy);}c.stroke();}
   c.globalAlpha=.95;
   for(const [index,pt] of q.islands.entries()){
    const x=X(pt.x),y=Y(pt.y),r=pt.radius;
    const edge=(down=0)=>{c.beginPath();for(let i=0;i<=24;i++){const a=i*Math.PI/12,k=r+2.6*Math.sin(i*2.7+index*3);const xx=x+Math.cos(a)*k,yy=y+Math.sin(a)*k*.72+down;i?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.closePath();};
    // Dark raised cliff, irregular moss-covered silt shelf, layered stone
    // surfaces. Safe walk radius remains the visible light contour.
    edge(5);c.fillStyle="#182c28";c.fill();edge();const earth=c.createLinearGradient(x,y-r*.7,x,y+r*.7);earth.addColorStop(0,"#a3aa86");earth.addColorStop(.28,"#687665");earth.addColorStop(1,"#485447");c.fillStyle=earth;c.fill();c.strokeStyle="#c5bd98";c.lineWidth=1.1;c.stroke();
    c.save();edge();c.clip();
    for(let i=0;i<14;i++){const a=i*2.4+index,rad=(i%3)*8+7,xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad*.72,s=3.5+i%4*1.6;const pts=[[xx-s,yy],[xx-s*.6,yy-s*.6],[xx+s*.35,yy-s*.91],[xx+s,yy-s*.2],[xx+s*.6,yy+s*.43],[xx-s*.3,yy+s*.53]];c.beginPath();pts.forEach(([a,b],n)=>n?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle=i%3===0?"#8b9074":i%3===1?"#657367":"#747f63";c.fill();c.strokeStyle="#424f42";c.lineWidth=.55;c.stroke();c.beginPath();c.moveTo(...pts[1]);c.lineTo(...pts[2]);c.lineTo(...pts[3]);c.strokeStyle="#b9bb9a";c.lineWidth=.65;c.stroke();}
    for(let i=0;i<18;i++){const a=i*2.399+index,rad=r*.83+(i%2)*2,xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad*.72;c.strokeStyle=i%2?"#7f9665":"#a8b47e";c.lineWidth=.7;c.beginPath();c.moveTo(xx-1.6,yy+1);c.lineTo(xx-1,yy-3);c.moveTo(xx,yy+1);c.lineTo(xx+1.6,yy-4.8);c.moveTo(xx+1,yy+1);c.lineTo(xx+3.1,yy-2.6);c.stroke();}
    c.restore();
   }
  }
  if(q.kind==="necropolis"){
   const living=q.slots.filter(s=>usableMob(s.mob));
   c.globalAlpha=now(q)?.70:.36;
   for(const s of living){const to=goal(s.mob)||s.to;c.lineWidth=1.5;c.strokeStyle="#c1a477";c.setLineDash?.([5,6]);c.beginPath();c.moveTo(X(s.mob.x),Y(s.mob.y));c.lineTo(X(to.x),Y(to.y));c.stroke();c.setLineDash?.([]);
    ellipse(to,17,"#bfa36b31");ellipse(to,17,"#d4ba87",true);
    const x=X(to.x),y=Y(to.y);c.beginPath();c.moveTo(x-6,y-2);c.lineTo(x,y-8);c.lineTo(x+6,y-2);c.lineTo(x,y+5);c.closePath();c.fillStyle="#d6b98b";c.fill();
   }
   if(living.length>1){c.beginPath();for(let i=0;i<living.length;i++){const pt=goal(living[i].mob)||living[i].to;if(i===0)c.moveTo(X(pt.x),Y(pt.y));else c.lineTo(X(pt.x),Y(pt.y));}c.strokeStyle="#6c5434";c.lineWidth=5;c.stroke();c.strokeStyle="#d7bb83";c.lineWidth=1.7;c.stroke();}
  }
  c.restore();
 }
 // Body fracture uses the live pose's native raster alpha as a mask. It
 // overlays no arbitrary glowing circle on the creature; the actual seam is
 // constrained to stone, with render-only fragments below beside the feet.
 const fractureCache=new WeakMap();
 function body(e,x,y){
  const q0=active();
  if(q0?.kind==="necropolis"&&usableMob(e)&&q0.slots.some(s=>s.mob===e)){
   // Attached heraldic pennant, moving with the real soldier rather than a
   // row of repeated floating labels. No imitation placeholder enemies.
   c.save();const ay=y-31;c.lineWidth=1;c.fillStyle="#413329";c.strokeStyle="#ddc088";c.beginPath();c.moveTo(x-6,ay-6);c.lineTo(x+6,ay-6);c.lineTo(x+6,ay+3);c.lineTo(x,ay+7);c.lineTo(x-6,ay+3);c.closePath();c.fill();c.stroke();c.strokeStyle="#f1d39a";c.beginPath();c.moveTo(x-3.5,ay-2);c.lineTo(x-2,ay+1);c.lineTo(x,ay-3);c.lineTo(x+2,ay+1);c.lineTo(x+3.5,ay-2);c.moveTo(x-3,ay+2.5);c.lineTo(x+3,ay+2.5);c.stroke();c.restore();return;
  }
  const q=active(e);if(!q||q.kind!=="cave"||!now(q))return;
  const shot=BossArtV2.deathSnapshot(e),source=shot&&BossArtV2.spriteForSnapshot(shot);
  if(!source)return;
  const flank=Math.cos(q.a)>.22?1:Math.cos(q.a)<-.22?-1:0;
  let cache=fractureCache.get(source);if(!cache){cache=new Map();fractureCache.set(source,cache);}
  let overlay=cache.get(flank);
  if(!overlay){
   overlay=document.createElement("canvas");overlay.width=source.width;overlay.height=source.height;
   const g=overlay.getContext("2d"),scale=overlay.width/112;g.scale(scale,scale);
   const cx=56+flank*16;const lines=[[[cx-7,30],[cx+1,36],[cx-4,46],[cx+5,53],[cx+1,66],[cx+9,75]],[[cx-4,46],[cx-12,44],[cx-15,52]],[[cx+5,53],[cx+14,52],[cx+19,61]]];
   for(const [width,col] of [[5,"#56452dc9"],[2.7,"#ffab506e"],[1.2,"#f8e3a9"]]){
    g.strokeStyle=col;g.lineWidth=width;g.lineCap="round";g.lineJoin="round";
    for(const line of lines){g.beginPath();line.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke();}
   }
   g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="destination-in";g.drawImage(source,0,0);cache.set(flank,overlay);
  }
  c.save();c.globalAlpha=.88+.10*Math.sin(time*5);c.drawImage(overlay,Math.round(x-shot.size*.5),Math.round(y-shot.size*106/112-shot.bob),shot.size,shot.size);c.restore();
 }
 function labels(){
  const e=guardianRun.enemy,q=active(e);if(!q)return;
  c.save();c.font="bold 7.5px sans-serif";c.textAlign="center";c.textBaseline="middle";
  if(q.kind==="cave")tag(pos(e,q.a,55),"ТРЕЩИНА","#ffe0a4",24);
  if(q.kind==="swamp")for(const pt of q.islands)tag(pt,"СУША","#dce6b6",19);
  if(q.kind==="necropolis"){const live=q.slots.filter(s=>usableMob(s.mob));if(live.length){const pt={x:live.reduce((sum,s)=>sum+s.mob.x,0)/live.length,y:live.reduce((sum,s)=>sum+s.mob.y,0)/live.length};tag(pt,"ЦАРСКИЙ СТРОЙ","#e7cda0",46);}}
  c.restore();
 }
 return Object.freeze({hit,factor,movement,goal,status,advance,draw,body,labels,active,duration,windup});
})();
