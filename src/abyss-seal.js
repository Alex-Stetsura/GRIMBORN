// Final region's authored fork: genuine bridge, bank, runic seal and obelisk.
// RouteChoices owns all progression, authentic defenders, deadline and reward.
const AbyssSeal=(()=>{
 const color="#ce98ed",R=24,lockTime=1.16,impactTime=.42,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let cached;
 const clear=(a,b,r=12)=>!LocationGeometry.firstBlock(7,a.x,a.y,b.x-a.x,b.y-a.y,r);
 function layout(){
  if(cached===undefined){
   const list=[];
   for(let cy=-3;cy<=3;cy++)for(let cx=-3;cx<=3;cx++){
    const cell=LocationGeometry.cell(7,cx,cy),bridge=cell.objects.find(o=>o.kind==="abyssBridge"),rune=cell.objects.find(o=>o.kind==="voidRune"),obelisk=cell.blocks.find(o=>o.kind==="voidObelisk");
    if(!bridge||!rune||!obelisk)continue;
    const x=bridge.x+bridge.w/2,y=bridge.y, fork={x,y:y-85},seal={x:rune.x+rune.w/2,y:rune.y+rune.h/2},exit={x,y:y+112};
    const risk=[{x,y:y-36},{x,y:y+bridge.h/2},{x,y:y+bridge.h+32},seal,exit];
    const west=bridge.x-155-30,safe=[{x:x-80,y:y-85},{x:west,y:y-85},{x:west,y:y+bridge.h+42},exit];
    const origin={x:obelisk.x-14,y:obelisk.y+obelisk.h/2},ambush={x,y:y+bridge.h+80};
    const paths=[risk,safe].every(path=>[fork,...path].every((v,i,ar)=>!LocationGeometry.blocked(7,v.x,v.y,16)&&(!i||clear(ar[i-1],v,15))&&d(v,fork)<=480));
    const distance=Math.hypot(fork.x,fork.y);
    if(!paths||distance<500||distance>2500||LocationGeometry.blocked(7,origin.x,origin.y,4)||!clear(origin,seal,4)||d(origin,seal)>160||LocationGeometry.blocked(7,ambush.x,ambush.y,14))continue;
    list.push({fork,risk,safe,bridge,rune,obelisk,origin,seal,ambush,distance});
   }
   cached=list.sort((a,b)=>a.distance-b.distance||a.fork.x-b.fork.x||a.fork.y-b.fork.y)[0]||null;
  }
  if(!cached)return null;
  const {fork,risk,safe,bridge,rune,obelisk,origin,seal,ambush}=cached;
  return {fork:{...fork},risk:risk.map(v=>({...v})),safe:safe.map(v=>({...v})),abyss:{bridge:{...bridge},rune:{...rune},obelisk:{...obelisk},origin:{...origin},seal:{...seal},ambush:{...ambush},cast:null,broken:false}};
 }
 function rays(origin,a){
  const zones=[],ux=Math.cos(a),uy=Math.sin(a);
  for(let i=0;i<6;i++){
   const off=-15+6*i,x=origin.x-uy*off,y=origin.y+ux*off,len=245;
   if(LocationGeometry.projectileBlock(7,x,y,0,0,3.05))continue;
   const hit=LocationGeometry.projectileBlock(7,x,y,ux*len,uy*len,3.05),end=hit?len*hit.t-.02:len;
   if(end>12)zones.push({shape:"strip",x:x+ux*12,y:y+uy*12,a,len:end-12,w:3.05,t:0,d:impactTime,beat:0,lane:i});
  }
  return zones;
 }
 function onRune(p,s){const o=s.rune;return d(p,s.seal)<R||(p.x>=o.x&&p.x<=o.x+o.w&&p.y>=o.y&&p.y<=o.y+o.h);}
 function eligible(q){
  return !!(q?.abyss&&q.phase==="active"&&q.selected==="risk"&&q.index===3&&q.spawned&&q.targets.length===3&&q.targets.every(e=>e.routeKilled)&&!q.abyss.cast&&!q.abyss.broken&&state==="play"&&p.hp>0&&time<=q.deadline&&onRune(p,q.abyss)&&clear(p,q.abyss.seal,0));
 }
 function prompt(){return map===7&&!window.CampaignCoop?.active&&eligible(RouteChoices.current)?"◇ РАЗРУШИТЬ ПЕЧАТЬ · E":"";}
 function interact(){
  const q=RouteChoices.current;if(!eligible(q))return false;
  const s=q.abyss,a=Math.atan2(p.y-s.origin.y,p.x-s.origin.x),zones=rays(s.origin,a);
  // A pulse is never invisible or guaranteed to hit. Validate an ordinary
  // sidestep at the slowest current hero's real movement speed.
  if(!zones.length)return false;
  const distance=Math.max(0,p.speed||0)*lockTime*.8;
  const safe=!zones.some(z=>insideBossZone(z,p.x,p.y))||Array.from({length:16},(_,i)=>i*Math.PI/8).some(b=>{
   const t={x:p.x+Math.cos(b)*distance,y:p.y+Math.sin(b)*distance};
   return d(t,q.fork)<515&&clear(p,t)&&!LocationGeometry.blocked(7,t.x,t.y,12)&&!zones.some(z=>insideBossZone(z,t.x,t.y));
  });
  if(!safe){toast("ПЕЧАТЬ · ПОДОЙДИ С ДРУГОЙ СТОРОНЫ");return false;}
  const base=EnemyTypes.get(q.def.types[0]).stats(time)[2],bp=balanceProfile();
  const damage=base*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35);
  s.cast={specialKind:"guardianAbyssJudgment",specialColor:color,abyssJudgment:{ox:s.origin.x,oy:s.origin.y,angle:a,locked:true},specialZones:zones,specialDuration:impactTime,specialElapsed:0,specialHit:false,warn:lockTime,warnMax:lockTime,damage};
  toast("ПЕЧАТЬ · ЛУЧ ЗАФИКСИРОВАН · УКЛОНИСЬ");
  GameEvents.emit("abyss:seal-warn",{map:7,x:s.origin.x,y:s.origin.y,angle:a,warning:lockTime});return true;
 }
 function tick(q,dt){
  const s=q.abyss,w=s.cast;
  if(!w)return;
  let activeDt=dt;
  if(w.warn>0){const wait=Math.min(dt,w.warn);w.warn=Math.max(0,w.warn-wait);activeDt-=wait;if(w.warn>1e-8)return;}
  const from=w.specialElapsed,to=Math.min(impactTime,from+activeDt);
  if(!w.specialHit&&w.specialZones.some(z=>z.t<=to&&z.t+z.d>=from&&insideBossZone(z,p.x,p.y))){
   w.specialHit=true;takeDamage(w.damage,{sourceTitle:"РАСКОЛОТЫЙ ОБЕЛИСК",attackTitle:"Луч печати",kind:"night-abyss-seal",reviewWarned:true,x:s.origin.x,y:s.origin.y});
   if(p.hp<=0||q.phase!=="active")return;
  }
  w.specialElapsed=to;if(to<impactTime-1e-8)return;
  s.cast=null;s.broken=true;q.index=4;particle(s.seal.x,s.seal.y,color,15);toast("ПЕЧАТЬ РАЗРУШЕНА · К ВЫХОДУ");
  GameEvents.emit("abyss:seal-broken",{map:7,hit:w.specialHit});
 }
 function cancel(q){if(q?.abyss){q.abyss.cast=null;q.abyss.broken=false;}}
 function status(q){
  if(q.phase==="choice")return "↔ МОСТ · РАЗРУШЬ ПЕЧАТЬ +"+Economy.format(Economy.amount(28))+" ◈\nОБХОД ВДОЛЬ РАЗЛОМА +"+Economy.format(Economy.amount(6))+" ◈";
  if(q.phase!=="active")return "";
  const left=" · "+Math.ceil(Math.max(0,q.deadline-time))+" с",s=q.abyss;
  if(q.selected==="safe")return "↔ ОБХОД · "+q.index+"/"+q.safe.length+left;
  if(s.cast)return "◇ ЛУЧ ЗАФИКСИРОВАН · УКЛОНИСЬ"+left;
  if(s.broken)return "◇ ПЕЧАТЬ РАЗРУШЕНА · К ВЫХОДУ"+left;
  return "◇ "+(q.index<3?"ПЕРЕЙДИ МОСТ":q.targets.every(e=>e.routeKilled)?"РАЗРУШЬ ПЕЧАТЬ · E":"ОДОЛЕЙ ЗАСАДУ")+" · "+q.targets.filter(e=>e.routeKilled).length+"/3"+left;
 }
 function draw(q){
  const s=q.abyss;if(s.cast)bossSpecialShape(s.cast,s.cast.warn>0?.68:.88,s.cast.warn<=0);
  if(q.phase!=="active"&&q.phase!=="done"||q.selected!=="risk")return;
  const x=X(s.seal.x),y=Y(s.seal.y);if(x<-60||x>W+60||y<-60||y>H+60)return;
  c.save();c.strokeStyle=s.broken?"#8e879d":color;c.globalAlpha=s.broken?.45:.9;c.lineWidth=2;c.beginPath();c.ellipse(x,y,25,15,0,0,Math.PI*2);c.stroke();c.restore();
 }
 return Object.freeze({layout,prompt,interact,tick,cancel,status,draw,rays});
})();
