// The Cathedral's voluntary service-chime trial rehearses its real final
// resonance cadence. RouteChoices owns the deadline, enemies and payout.
const CathedralChimes=(()=>{
 const color="#c6b5ec",d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),INTERACT=24;
 let cached=null;
 const qnow=()=>map===5&&!window.CampaignCoop?.active?RouteChoices.current:null;
 function layout(){
  if(!cached){
   const list=[];
   for(let cx=-3;cx<=3;cx++)for(let cy=-3;cy<=3;cy++){
    const cell=LocationGeometry.cell(5,cx,cy),aisle=cell.objects.find(o=>o.kind==="cathedralAisle"),pillars=cell.blocks.filter(o=>o.kind==="cathedralPillar");
    if(!aisle||pillars.length!==2)continue;
    const ox=aisle.x+aisle.w/2,oy=aisle.y+aisle.h+105,origin={x:ox,y:oy},fork={x:ox,y:oy+145},lectern={x:ox+74,y:oy+145};
    const stations=[{x:ox,y:oy+95},{x:ox-85,y:oy+75},{x:ox+85,y:oy+75}],risk=[...stations,fork],safe=[lectern,fork],distance=Math.hypot(fork.x,fork.y);
    const clear=path=>[fork,...path].every((v,i,ar)=>!LocationGeometry.blocked(5,v.x,v.y,15)&&(!i||!LocationGeometry.firstBlock(5,ar[i-1].x,ar[i-1].y,v.x-ar[i-1].x,v.y-ar[i-1].y,12)));
    if(distance<500||distance>2500||LocationGeometry.blocked(5,origin.x,origin.y,15)||!clear(risk)||!clear(safe))continue;
    list.push({fork,origin,stations,lectern,risk,safe,distance});
   }
   cached=list.sort((a,b)=>a.distance-b.distance||a.fork.x-b.fork.x)[0]||null;
  }
  if(!cached)return null;
  const {fork,risk,safe,origin,stations,lectern}=cached;
  return {fork:{...fork},risk:risk.map(v=>({...v})),safe:safe.map(v=>({...v})),cathedral:{origin:{...origin},stations:stations.map(v=>({...v})),lectern:{...lectern},next:0,read:false,cast:null,completed:false}};
 }
 function begin(q){q.index=0;}
 function cancel(q){if(q?.cathedral)q.cathedral.cast=null;}
 function nearby(q){
  if(!q?.cathedral||q.phase!=="active"||state!=="play"||p.hp<=0)return "";
  const s=q.cathedral;
  if(q.selected==="safe")return !s.read&&d(p,s.lectern)<INTERACT?"◇ ПРОЧИТАТЬ · E":"";
  return !s.cast&&s.next<3&&d(p,s.stations[s.next])<INTERACT?"♢ ЗАЗВОНИТЬ "+(s.next+1)+"/3 · E":"";
 }
 function prompt(){return nearby(qnow());}
 function interact(){
  const q=qnow();if(!nearby(q))return false;
  const s=q.cathedral;
  if(q.selected==="safe"){s.read=true;q.index=1;toast("ЛЕТОПИСЬ: ПОСЛЕДНИЙ ЗВОН ИДЁТ ОБРАТНО · К ЗНАКУ");GameEvents.emit("cathedral:lectern-read",{map:5});return true;}
  const phase=s.next+1,serial=phase===3?3:1,ordinary=GuardianRules.attack("guardianCathedral",phase,s.origin,p,serial),duration=Math.max(...ordinary.map(z=>z.t+z.d));
  const wave=cathedralWavePlan(s.origin.x,s.origin.y,phase,serial,duration,p,{...s.origin,radius:470});
  if(!wave){toast("НЕТ ПРОХОДА · ПОДОЙДИ К КАНАТУ");return false;}
  const warn=1.30-(phase-1)*.04,bp=balanceProfile(),base=EnemyTypes.get(q.def.types[0]).stats(time)[2];
  const damage=base*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35);
  s.cast={specialKind:"guardianCathedralResonance",specialColor:color,cathedralResonance:wave,specialZones:wave.zones,specialDuration:duration,specialElapsed:0,specialHit:false,warn,warnMax:warn,damage};
  soundtrack.playSfx("villageBell");toast(phase===3?"ОБРАТНЫЙ ЗВОН · В ТИХИЙ ЛУЧ":"ЗВОН "+phase+"/3 · В ТИХИЙ ЛУЧ");
  GameEvents.emit("cathedral:chime-start",{map:5,phase,reverse:wave.reverse,warning:warn,duration});return true;
 }
 function tick(q,dt){
  const s=q.cathedral,w=s.cast;
  if(w){
   let activeDt=dt;
   if(w.warn>0){const wait=Math.min(w.warn,dt);w.warn=Math.max(0,w.warn-wait);activeDt-=wait;if(w.warn>1e-8)return;}
   const from=w.specialElapsed,to=Math.min(w.specialDuration,from+activeDt);
   if(!w.specialHit&&w.specialZones.some(z=>z.t<=to&&z.t+z.d>=from&&insideBossZone(z,p.x,p.y))){
    w.specialHit=true;takeDamage(w.damage,{sourceTitle:"ЗВОН НЕФОВ",attackTitle:"Резонанс",kind:"night-cathedral-chime",reviewWarned:true,x:s.origin.x,y:s.origin.y});
    GameEvents.emit("cathedral:chime-hit",{phase:s.next+1,map:5});
   }
   w.specialElapsed=to;if(to<w.specialDuration-1e-8)return;
   GameEvents.emit("cathedral:chime-finished",{map:5,phase:s.next+1,hit:w.specialHit});s.cast=null;s.next++;q.index=s.next;
   if(s.next===3){s.completed=true;toast("ТРИ ЗВОНА · "+(q.targets.every(e=>e.routeKilled)?"ВЕРНИСЬ К ЗНАКУ":"ОДОЛЕЙ ЗАСАДУ"));}
   return;
  }
  if(q.selected==="safe"&&s.read&&d(p,q.fork)<18)q.index=q.safe.length;
  if(q.selected==="risk"&&s.completed&&q.targets.every(e=>e.routeKilled)&&d(p,q.fork)<18)q.index=q.risk.length;
 }
 function status(q){
  if(q.phase==="choice")return "↔ ЗВОН НЕФОВ: +"+Economy.format(Economy.amount(28))+" ◈\nЛЕТОПИСЬ: +"+Economy.format(Economy.amount(6))+" ◈";
  if(q.phase!=="active")return "";
  const s=q.cathedral,left=Math.ceil(Math.max(0,q.deadline-time))+" с";
  if(q.selected==="safe")return "◇ "+(s.read?"ВЕРНИСЬ К ЗНАКУ":"ПРОЧИТАЙ ЛЕТОПИСЬ")+" · "+left;
  const kills=q.targets.filter(e=>e.routeKilled).length;
  if(s.cast)return "♢ "+(s.cast.cathedralResonance.reverse?"ОБРАТНЫЙ ЗВОН":"ТИХИЙ ЛУЧ")+" · "+(s.next+1)+"/3 · ЗАСАДА "+kills+"/"+q.targets.length;
  if(s.completed&&kills===q.targets.length)return "♢ ТРИ ЗВОНА · ВЕРНИСЬ · "+left;
  return "♢ ЗВОН "+s.next+"/3 · ЗАСАДА "+kills+"/"+q.targets.length+" · "+left;
 }
 function markers(q){
  if(q.phase!=="active")return [];
  const s=q.cathedral;
  if(q.selected==="safe")return [{...(s.read?q.fork:s.lectern),color:"#a6ccaf",symbol:"◇",name:s.read?"Вернуться":"Летопись",track:true}];
  return [{...(s.next<3?s.stations[s.next]:q.fork),color,symbol:"♢",name:s.completed?"Вернуться":"Звон "+(s.next+1),track:true}];
 }
 function prop(pt,kind,used=false){
  const x=X(pt.x),y=Y(pt.y);if(x<-65||x>W+65||y<-65||y>H+65)return;
  c.save();c.globalAlpha=.25;c.fillStyle="#15131a";c.fillRect(x-13,y-2,26,4);c.globalAlpha=used?.68:1;CathedralChimeArt.draw(c,kind,x,y);c.restore();
 }
 function draw(q){
  const s=q.cathedral;
  if(s.cast)bossSpecialShape(s.cast,s.cast.warn>0?.68:.88,s.cast.warn<=0);
  prop(s.origin,"bell");s.stations.forEach((v,i)=>prop(v,"rope",i<s.next));prop(s.lectern,"lectern",s.read);
  if(q.phase!=="active")return;
  const marker=markers(q)[0];if(!marker)return;
  const x=X(marker.x),y=Y(marker.y);if(x<-50||x>W+50||y<-50||y>H+50)return;
  c.save();c.strokeStyle=marker.color;c.globalAlpha=.78;c.lineWidth=1.7;c.beginPath();c.ellipse(x,y,16,8,0,Math.PI*2);c.stroke();c.restore();
 }
 return Object.freeze({layout,begin,cancel,prompt,interact,tick,status,markers,draw});
})();
