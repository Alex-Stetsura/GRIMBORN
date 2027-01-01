// Forest watch: the old short route uses a genuine bridge and the longer
// route goes around the real stream. The woodsmen's single trap rolls only
// along a geometry-checked strip; its finite impact uses native terrain damage.
const ForestWatch=(()=>{
 const WARN=.72,ROLL=1.15,REACH=36,HALF=30;
 let cached=null;
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function layout(old){
  if(!cached){
   const choices=[];
   const clear=(f,path)=>[f,...path].every((v,i,ar)=>!LocationGeometry.blocked(0,v.x,v.y,22)&&(!i||!LocationGeometry.firstBlock(0,ar[i-1].x,ar[i-1].y,v.x-ar[i-1].x,v.y-ar[i-1].y,15)))&&path.every(v=>d(v,f)<510);
   for(let cy=-3;cy<=3;cy++)for(let cx=-3;cx<=3;cx++){
    const o=LocationGeometry.cell(0,cx,cy).objects,bridge=o.find(q=>q.kind==="bridge"),streams=o.filter(q=>q.kind==="stream");
    if(!bridge||streams.length!==2)continue;
    const left=bridge.x,right=bridge.x+bridge.w,middle=bridge.y+bridge.h/2,lower=Math.max(...streams.map(q=>q.y+q.h))+40;
    const trap={x:right+40,y0:bridge.y-20,y1:bridge.y+bridge.h+20};
    // The full 68-unit log footprint has genuine open ground throughout.
    if(LocationGeometry.blocked(0,trap.x,trap.y0,34)||LocationGeometry.blocked(0,trap.x,trap.y1,34)||LocationGeometry.firstBlock(0,trap.x,trap.y0,0,trap.y1-trap.y0,34))continue;
    const fork={x:right+120,y:middle+44},lever={x:right+95,y:middle+44},risk=[{x:right+65,y:middle+44},{x:right+40,y:middle},{x:left-40,y:middle},{x:left-120,y:middle}];
    const safe=[{x:right+120,y:middle+115},{x:right+120,y:lower},{x:left-65,y:lower},{x:left-65,y:middle+62},risk.at(-1)];
    // The three assigned ambushers guard the bridge itself; their natural advance
    // reaches the rolling lane as the player makes the risk/lever choice.
    const spawn=[{x:right-15,y:middle-38},{x:left+20,y:middle},{x:right-15,y:middle+38}];
    if(Math.hypot(fork.x,fork.y)<450||!clear(fork,risk)||!clear(fork,safe)||LocationGeometry.blocked(0,lever.x,lever.y,12)||spawn.some(v=>LocationGeometry.blocked(0,v.x,v.y,11)))continue;
    if(LocationGeometry.firstBlock(0,lever.x,lever.y,risk[0].x-lever.x,risk[0].y-lever.y,0))continue;
    choices.push({fork,lever,risk,safe,spawn,trap,bridge,distance:d(fork,old)});
   }
   cached=choices.sort((a,b)=>a.distance-b.distance||a.fork.x-b.fork.x||a.fork.y-b.fork.y)[0]||null;
  }
  if(!cached)return null;const a=cached;
  return {fork:{...a.fork},risk:a.risk.map(v=>({...v})),safe:a.safe.map(v=>({...v})),forest:{lever:{...a.lever},spawn:a.spawn.map(v=>({...v})),trap:{...a.trap},bridge:{...a.bridge},triggeredAt:null,lastY:a.trap.y0,spent:false,hits:new Set(),playerHit:false}};
 }
 const active=q=>!!(q?.forest&&q.phase==="active"&&q.selected==="risk"&&q.map===0&&map===0&&!window.CampaignCoop?.active&&state==="play"&&p.hp>0&&!morbiusFight&&!sideQuestActive()&&!encounterActive()&&!guardianRun.spawned&&!portalMode&&time<1730);
 function canRelease(q=RouteChoices.current){
  const f=q?.forest;
  return !!(active(q)&&q.spawned&&q.targets.some(e=>!e.dead)&&f.triggeredAt===null&&q.index<=2&&d(p,f.lever)<=REACH&&!LocationGeometry.firstBlock(0,p.x,p.y,f.lever.x-p.x,f.lever.y-p.y,0));
 }
 function prompt(){return canRelease()?"⚒ СПУСТИТЬ БРЕВНО · E":"";}
 function interact(){
  const q=RouteChoices.current;if(!canRelease(q))return false;
  q.forest.triggeredAt=time;toast("ЛОВУШКА · ОТОЙДИ ОТ ПОЛОСЫ");$( "sideQuestInteract").classList.add("hidden");
  GameEvents.emit("forest:trap-released",{map:0,x:q.forest.trap.x,y:q.forest.trap.y0,at:time});return true;
 }
 function tick(q){
  const f=q.forest;if(!active(q)||f.triggeredAt===null||f.spent)return;
  const elapsed=time-f.triggeredAt-WARN;if(elapsed<0)return;
  const t=f.trap,y=t.y0+(t.y1-t.y0)*Math.min(1,elapsed/ROLL),from=f.lastY;
  f.lastY=y;
  const inside=(o,r)=>Math.abs(o.x-t.x)<=HALF+r&&o.y>=Math.min(from,y)-12-r&&o.y<=Math.max(from,y)+12+r;
  // Only the three assigned ambushers; ordinary surrounding mobs, bosses,
  // summons and other event enemies are never affected. Real accepted damage
  // has no crit, lifesteal or player-stat bonus and cannot strike twice.
  for(const e of q.targets)if(!e.dead&&!f.hits.has(e)&&inside(e,10)){
   f.hits.add(e);const before=e.hp;
   hit(e,e.max*.42,"normal",{terrainDamage:true,analyticsKind:"forestLog",ownerId:q.ownerId});
   if(!e.dead&&e.hp<before)e.frozen=Math.max(e.frozen||0,.80);
   GameEvents.emit("forest:trap-hit",{map:0,type:e.type,damage:Math.max(0,before-e.hp),x:e.x,y:e.y});
  }
  if(!f.playerHit&&inside(p,12)){f.playerHit=true;takeDamage(18*diff[level][2],{kind:"forestLog",sourceTitle:"Лесная ловушка",attackTitle:"Катящееся бревно",reviewWarned:true,x:t.x,y,sourceX:t.x,sourceY:y});}
  if(elapsed>=ROLL){f.spent=true;toast("ЛОВУШКА · ЗАДЕТО "+f.hits.size+"/3");}
 }
 function extra(q){
  const f=q?.forest;if(!f||q.phase!=="active"||q.selected!=="risk"||f.triggeredAt!==null||q.index>2||!q.targets.some(e=>!e.dead))return [];
  return [{...f.lever,color:"#c4ac80",symbol:"⚒",name:"Спуск бревна",track:true}];
 }
 function status(q){
  const f=q.forest;
  if(q.phase==="choice")return "↔ МОСТ: ЗАСАДА · ЛОВУШКА · +"+Economy.format(Economy.amount(28))+" ◈\nОБХОД ВДОЛЬ РЕКИ · +"+Economy.format(Economy.amount(6))+" ◈";
  if(q.phase!=="active")return "";
  return "↔ "+(q.selected==="safe"?"ОБХОД РЕКИ":"ЗАСАДА "+q.targets.filter(e=>e.routeKilled).length+"/3 · "+(f.triggeredAt===null?"ЛОВУШКА У РЫЧАГА":f.spent?"ЛОВУШКА ИСПОЛЬЗОВАНА":"ОТОЙДИ ОТ ПОЛОСЫ"))+" · "+q.index+"/"+q[q.selected].length+" · "+Math.ceil(Math.max(0,q.deadline-time))+" с";
 }
 function draw(q){
  const f=q?.forest;if(!f||!(q.phase==="choice"||q.phase==="active"&&q.selected==="risk"))return;
  const t=f.trap,sx=X(t.x),y0=Y(t.y0),y1=Y(t.y1);
  if(sx<-100||sx>W+100||y0>H+70||y1<-70)return;
  if(!f.spent){
   c.save();c.fillStyle=f.triggeredAt!==null?"#9e563446":"#b9a37518";c.strokeStyle=f.triggeredAt!==null?"#edb573":"#ab9060";
   c.lineWidth=f.triggeredAt!==null?2:1;c.setLineDash([6,5]);c.fillRect(sx-HALF,y0-8,HALF*2,y1-y0+16);c.strokeRect(sx-HALF,y0-8,HALF*2,y1-y0+16);c.setLineDash([]);
   // Fixed direction arrows make the moving hazard distinguishable from ground clutter.
   for(let yy=y0+18;yy<y1;yy+=27){c.beginPath();c.moveTo(sx-5,yy-5);c.lineTo(sx,yy+1);c.lineTo(sx+5,yy-5);c.stroke();}
   c.restore();
  }
  const visualY=f.spent?t.y1:f.lastY;
  LocationVisuals.draw({id:"forest-watch-log",kind:"fallenLog",map:0,variant:1,x:t.x-34,y:visualY-12,w:68,h:24});
  const lx=X(f.lever.x),ly=Y(f.lever.y);
  c.save();
  // Rope and two timber supports convey why this log is different from the
  // ordinary fallen trees. Screen anchors remain outside its damage strip.
  for(const xx of [sx-36,sx+36]){
   c.fillStyle="#211b16";c.fillRect(xx-4,y0-16,8,19);c.fillStyle="#826545";c.fillRect(xx-3,y0-15,4,17);c.fillStyle="#bca174";c.fillRect(xx-3,y0-17,5,3);
  }
  if(f.triggeredAt===null){c.strokeStyle="#bd9b67";c.lineWidth=1.2;c.beginPath();c.moveTo(sx+33,y0-11);c.lineTo(lx-9,ly-25);c.stroke();}
  c.fillStyle="#211b16";c.beginPath();c.ellipse(lx,ly+2,11,5,0,0,Math.PI*2);c.fill();
  c.fillStyle="#483629";c.fillRect(lx-8,ly-3,16,5);c.fillStyle="#6a5138";c.fillRect(lx-5,ly-22,10,20);c.fillStyle="#aa8a52";c.fillRect(lx-5,ly-22,3,20);
  c.strokeStyle="#453026";c.lineWidth=5;c.beginPath();c.moveTo(lx,ly-20);c.lineTo(lx+(f.triggeredAt===null?-11:11),ly-31);c.stroke();
  c.strokeStyle=f.triggeredAt===null?"#d3b479":"#73674a";c.lineWidth=2;c.stroke();
  if(q.phase==="active"&&f.triggeredAt===null&&q.index<=2){c.fillStyle="#e0c495";c.font="bold 10px sans-serif";c.textAlign="center";c.fillText("РЫЧАГ · E",lx,ly-38);}c.restore();
 }
 return Object.freeze({layout,canRelease,prompt,interact,tick,extra,status,draw});
})();

// Necropolis route: the short funeral procession takes the genuine crypt
// opening and carries a borrowed ember from the grave seal to the obelisk.
// A longer route around masonry avoids the timed rite entirely. RouteChoices
// still owns enemy spawns, authentic defeat, deadline and existing rewards.
const NecropolisPassage=(()=>{
 const REACH=24,LIFE=5.0,color="#e2bd81",d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let cached;
 function layout(){
  if(cached===undefined){
   const options=[],other=SideQuestRules.positions(6).quest;
   const clear=path=>path.every((q,i)=>!LocationGeometry.blocked(6,q.x,q.y,22)&&(!i||!LocationGeometry.firstBlock(6,path[i-1].x,path[i-1].y,q.x-path[i-1].x,q.y-path[i-1].y,15)));
   for(let cy=-2;cy<=2;cy++)for(let cx=-2;cx<=2;cx++){
    const cell=LocationGeometry.cell(6,cx,cy),pass=cell.objects.find(o=>o.kind==="cryptPass"),seal=cell.objects.find(o=>o.kind==="graveSeal"),obelisk=cell.blocks.find(o=>o.kind==="burialObelisk"),tombs=cell.blocks.filter(o=>o.kind==="sarcophagus");
    const walls=cell.blocks.filter(o=>o.kind==="cryptWall").sort((a,b)=>a.x-b.x);
    if(!pass||!seal||!obelisk||tombs.length!==2||walls.length!==2)continue;
    const x=pass.x+pass.w/2,y=pass.y,west=walls[0].x-34,fork={x,y:y-75};
    const light={x:seal.x+seal.w/2,y:seal.y+seal.h/2},offering={x:obelisk.x+obelisk.w/2,y:obelisk.y-29};
    const risk=[{x,y:y-25},{x,y:y+pass.h+27},light,offering];
    const safe=[{x:x-52,y:fork.y},{x:west,y:fork.y},{x:west,y:offering.y},{x:x-91,y:offering.y},offering];
    if(Math.hypot(fork.x,fork.y)<520||d(fork,other)<840||[...risk,...safe].some(a=>d(a,fork)>480)||!clear([fork,...risk])||!clear([fork,...safe])||d(light,offering)>220||d(light,offering)<100)continue;
    if(!LocationGeometry.firstBlock(6,risk[1].x-150,risk[1].y-90,0,120,12))continue; // actual crypt masonry
    const distance=Math.hypot(fork.x,fork.y);options.push({fork,risk,safe,pass,seal,obelisk,light,offering,distance});
   }
   cached=options.sort((a,b)=>a.distance-b.distance||a.fork.x-b.fork.x||a.fork.y-b.fork.y)[0]||null;
  }
  if(!cached)return null;const a=cached;
  return {fork:{...a.fork},risk:a.risk.map(v=>({...v})),safe:a.safe.map(v=>({...v})),necropolisPass:{pass:a.pass,seal:a.seal,obelisk:a.obelisk,light:{...a.light},offering:{...a.offering},until:null,offered:false}};
 }
 function active(q=RouteChoices.current){return !!(map===6&&!window.CampaignCoop?.active&&state==="play"&&p.hp>0&&q?.necropolisPass&&q.phase==="active"&&q.selected==="risk"&&!q.necropolisPass.offered&&!sideQuestActive()&&!sideQuestBusy()&&time<=q.deadline&&d(p,q.fork)<=515);}
 const lit=s=>s.until!==null&&time<s.until;
 function near(q=RouteChoices.current){
  if(!active(q)||q.index<2)return null;const s=q.necropolisPass,a=lit(s)?s.offering:s.light;
  return d(p,a)<REACH&&!LocationGeometry.firstBlock(6,p.x,p.y,a.x-p.x,a.y-p.y,0)?a:null;
 }
 function prompt(){const a=near();return a?(lit(RouteChoices.current.necropolisPass)?"ПЕРЕНЕСТИ ОГОНЬ · E":"ЗАЖЕЧЬ ПОГРЕБАЛЬНЫЙ ОГОНЬ · E"):"";}
 function interact(){
  const q=RouteChoices.current,a=near(q);if(!a)return false;const s=q.necropolisPass;
  if(lit(s)){s.offered=true;s.until=null;particle(a.x,a.y,color,14);toast("ОГОНЬ ДОСТАВЛЕН · ОДОЛЕЙ ЗАСАДУ");GameEvents.emit("necropolis:ember-offered",{map:6});}
  else{s.until=time+LIFE;q.index=3;particle(a.x,a.y,color,7);toast("ПЛАМЯ ЖИВЁТ 5 С · ПЕРЕНЕСИ К ОБЕЛИСКУ");GameEvents.emit("necropolis:ember-lit",{map:6,until:s.until});}
  $("sideQuestInteract").classList.add("hidden");return true;
 }
 function tick(q){const s=q.necropolisPass;if(q.selected==="risk"&&!s.offered&&s.until!==null&&time>=s.until){s.until=null;q.index=2;toast("ОГОНЬ ПОГАС · ЗАЖГИ СНОВА");GameEvents.emit("necropolis:ember-expired",{map:6});}}
 function cancel(q){q.necropolisPass.until=null;q.necropolisPass.offered=false;}
 function status(q){
  if(q.phase==="choice")return "↔ СКЛЕП · ПЛАМЯ 5 С +"+Economy.format(Economy.amount(28))+" ◈\nОБХОД ВДОЛЬ СТЕНЫ +"+Economy.format(Economy.amount(6))+" ◈";
  if(q.phase!=="active")return "";const s=q.necropolisPass,tail=" · "+Math.ceil(Math.max(0,q.deadline-time))+" с";
  if(q.selected==="safe")return "↔ ПУТЬ ФАКЕЛЬЩИКОВ · "+q.index+"/"+q.safe.length+tail;
  const part=s.offered?"ОГОНЬ ДОСТАВЛЕН":lit(s)?"НЕСИ ОГОНЬ · "+Math.max(0,s.until-time).toFixed(1)+" с":q.index<2?"ВОЙДИ В СКЛЕП":"ЗАЖГИ ОГОНЬ · E";
  return "✧ "+part+" · СТРАЖИ "+q.targets.filter(e=>e.routeKilled).length+"/3"+tail;
 }
 function prop(a,flame){const x=X(a.x),y=Y(a.y);if(x<-60||x>W+60||y<-60||y>H+60)return;c.save();c.translate(x,y);
  c.globalAlpha=.72;c.fillStyle="#19171c";c.beginPath();c.ellipse(0,3,14,5,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
  c.fillStyle="#453b32";c.fillRect(-3,-16,6,18);c.fillStyle="#9e8866";c.fillRect(-2,-15,2,15);c.fillStyle="#6f5946";c.beginPath();c.moveTo(-9,-17);c.lineTo(9,-17);c.lineTo(4,-11);c.lineTo(-4,-11);c.closePath();c.fill();c.strokeStyle="#d1b78c";c.lineWidth=1;c.stroke();
  if(flame){c.fillStyle="#ed934a";c.beginPath();c.moveTo(-5,-17);c.quadraticCurveTo(-8,-24,0,-33-Math.sin(anim*6)*2);c.quadraticCurveTo(8,-24,5,-17);c.fill();c.fillStyle="#ffdeb0";c.beginPath();c.moveTo(-2,-17);c.quadraticCurveTo(-3,-22,1,-26);c.quadraticCurveTo(4,-21,2,-17);c.fill();}c.restore();}
 function draw(q){if(q.selected!=="risk"||!["active","done"].includes(q.phase))return;const s=q.necropolisPass;prop(s.light,!lit(s)&&!s.offered);prop(s.offering,s.offered);if(q.phase!=="active"||s.offered)return;const a=lit(s)?s.offering:s.light,x=X(a.x),y=Y(a.y);if(x>-40&&x<W+40&&y>-40&&y<H+40){c.save();c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,18,8,0,0,Math.PI*2);c.stroke();c.restore();}}
 function drawCarry(q){if(q?.phase!=="active"||q.selected!=="risk"||!q.necropolisPass||!lit(q.necropolisPass))return;c.save();c.translate(X(p.x)+13,Y(p.y)-17);c.strokeStyle="#aa8860";c.lineWidth=2;c.beginPath();c.moveTo(-2,8);c.lineTo(1,-5);c.stroke();c.fillStyle="#ec994f";c.beginPath();c.moveTo(-3,-5);c.quadraticCurveTo(-5,-10,2,-17-Math.sin(anim*7)*2);c.quadraticCurveTo(6,-10,4,-5);c.fill();c.fillStyle="#ffe2a6";c.beginPath();c.moveTo(0,-5);c.quadraticCurveTo(-1,-9,2,-12);c.quadraticCurveTo(4,-8,2,-5);c.fill();c.restore();}
 return Object.freeze({layout,prompt,interact,tick,cancel,status,draw,drawCarry,LIFE,lit});
})();

// TEST3 — optional physical expeditions; run-local, solo-authoritative reward.
// The Fortress fork now changes how a player can fight the final Marshal,
// not only its existing gold/XP. Scout only one cache per run: the dangerous
// yard supplies a demolition charge; the detour supplies a disposable shield.
// Both are finite, optional, and use native damage and the original chest art.
const FortressRouteAid=(()=>{
 const R=Object.freeze({reach:27,blast:66,delay:1.55,guard:12,damage:.025});
 let aid=null;
 const clear=()=>{aid=null;};
 const active=()=>!!(aid&&map===4&&GuardianArena.active()&&aid.guardian===guardianRun.enemy&&!aid.guardian.dead&&p.hp>0);
 const free=(a,b,r=12)=>!LocationGeometry.firstBlock(4,a.x,a.y,b.x-a.x,b.y-a.y,r);
 function earned(q){
  if(q?.map!==4||q.phase!=="done"||!q.rewarded||q.ownerId!=="solo"||!["risk","safe"].includes(q.selected)||q.index!==q[q.selected].length)return false;
  return q.selected==="safe"?q.targets.length===0:q.spawned&&q.targets.length===3&&q.targets.every(e=>e.dead&&e.routeKilled&&e.killOwnerId==="solo");
 }
 function site(ar,g,kind){
  const heading=Math.atan2(g.y-p.y,g.x-p.x);
  for(const d of [112,95,84,135,70])for(const offset of [.66,-.66,1.05,-1.05,1.57,-1.57,2.1,-2.1,Math.PI,0]){
   const a=heading+offset,pt={x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)};
   if(dist(g,pt)<70||dist(pt,ar)>ar.radius-R.blast-16||LocationGeometry.blocked(4,pt.x,pt.y,18)||!free(p,pt))continue;
   // A charge is never offered without a walkable escape from its fuse.
   if(kind==="charge"&&!Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return {x:pt.x+Math.cos(a)*(R.blast+17),y:pt.y+Math.sin(a)*(R.blast+17)};}).some(v=>dist(v,ar)<ar.radius-13&&!LocationGeometry.blocked(4,v.x,v.y,12)&&free(pt,v)))continue;
   return pt;
  }
  return null;
 }
 function begin(ev){
  clear();const g=guardianRun.enemy,q=RouteChoices.current;
  if(ev.map!==4||!g?.finalGuardian||g.guardianId!=="fortress"||g.echoTrial||p.challenge||chosenChallenge||Expedition.active()||GuardianEcho.active()||window.CampaignCoop?.active||!earned(q))return;
  const kind=q.selected==="risk"?"charge":"shield",pt=site(ev,g,kind);if(!pt)return;
  aid={...pt,guardian:g,kind,phase:"ready",until:0,spentAt:0};
  GameEvents.emit("fortress:route-cache",{kind,x:pt.x,y:pt.y,path:q.selected});
 }
 function near(){return active()&&state==="play"&&aid.phase==="ready"&&dist(aid,p)<=R.reach&&free(p,aid,0);}
 function prompt(){return near()?(aid.kind==="charge"?"ЗАЖЕЧЬ ЗАРЯД · E":"ВЗЯТЬ ЩИТ · E"):"";}
 function interact(){
  if(!near())return false;const a=aid;a.phase=a.kind==="charge"?"fuse":"guard";a.until=time+(a.kind==="charge"?R.delay:R.guard);
  particle(a.x,a.y,"#e9b579",12);soundtrack.playSfx("dawnWard",false);
  toast(a.kind==="charge"?"ЗАРЯД · ВЫЙДИ ИЗ КРУГА, ЗАМАНИ МАРШАЛА":"ЩИТ · ОДИН ВЫСТРЕЛ МАРШАЛА, 12 С · НЕ ОГОНЬ");
  $("sideQuestInteract").classList.add("hidden");
  GameEvents.emit("fortress:route-aid-used",{kind:a.kind,x:a.x,y:a.y});return true;
 }
 function spend(a){a.phase="spent";a.spentAt=time;}
 const inBlast=(a,v)=>dist(a,v)<R.blast&&free(a,v,0);
 function tick(){
  if(!active()||state!=="play"||time<aid.until)return;
  const a=aid,g=a.guardian;
  if(a.phase==="guard"){spend(a);toast("ДОЗОРНЫЙ ЩИТ · ВРЕМЯ ИСТЕКЛО");return;}
  if(a.phase!=="fuse")return;
  spend(a);particle(a.x,a.y,"#edaa68",27);soundtrack.playSfx("fire",false);
  const playerIn=inBlast(a,p),before=p.hp;
  if(playerIn){takeDamage(24*diff[level][2],{sourceType:-1,sourceTitle:"Осадный заряд",attackTitle:"Взрыв тайника",kind:"fortress-cache",reviewWarned:true,x:a.x,y:a.y});}
  // Lethal player impact settles first, as in the actual cave collapses;
  // a simultaneous death cannot buy the Guardian seal.
  const old=g.hp;
  if(p.hp>0&&inBlast(a,g))hit(g,g.max*R.damage,"normal",{terrainDamage:true,analyticsKind:"fortressCache",ownerId:"solo"});
  const damage=Math.max(0,old-Math.max(0,g.hp));
  // Read-only replay evidence: only actual positive damage, never a miss.
  if(p.hp>0&&damage>0)a.resolved="charge";
  if(p.hp>0)toast(damage>0?"ЗАРЯД · МАРШАЛ ЗАДЕТ":"ЗАРЯД · МАРШАЛ ВНЕ КРУГА");
  GameEvents.emit("fortress:route-blast",{x:a.x,y:a.y,guardianDamage:damage,playerDamage:Math.max(0,before-p.hp)});
 }
 // Interception is called by the same native Guardian special-zone contact
 // as the Grotto shelter. Only a physical Marshal volley counts: furnace
 // seams, bombardment, other bosses, contact and ordinary arrows do not.
 function protect(e,q){
  if(!active()||state!=="play"||e!==aid.guardian||aid.phase!=="guard"||time>=aid.until||p.inv>0||e.specialKind!=="guardianFortress"||q.shape!=="strip"||!insideBossZone(q,p.x,p.y))return false;
  spend(aid);aid.resolved="shield";particle(p.x,p.y,"#d2d6d1",18);toast("ЩИТ ПРИНЯЛ ВЫСТРЕЛ · РАЗБИТ");
  window.DeathReview?.defended("fortressShield",{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:e.specialOX,y:e.specialOY,kind:"boss-special",sourceBoss:e},e.specialDamage);
  GameEvents.emit("player:defended",{ownerId:"solo",hero,kind:"fortressShield"});GameEvents.emit("fortress:route-shield",{guardian:e});return true;
 }
 function status(){if(!active())return "";const a=aid;if(a.phase==="ready")return a.kind==="charge"?"⚑ ОСАДНЫЙ ЗАРЯД · У ТАЙНИКА":"⚑ ДОЗОРНЫЙ ЩИТ · У ТАЙНИКА";
  if(a.phase==="fuse")return "⚑ ЗАРЯД · "+Math.max(0,a.until-time).toFixed(1)+" с";
  if(a.phase==="guard")return "⚑ ЩИТ · "+Math.ceil(Math.max(0,a.until-time))+" с · ВЫСТРЕЛ";return "";}
 function markers(){return active()&&aid.phase==="ready"?[{x:aid.x,y:aid.y,color:aid.kind==="charge"?"#e1aa75":"#c4cbd0",symbol:"⚑",name:aid.kind==="charge"?"Осадный заряд":"Дозорный щит",track:true}]:[];}
 function draw(){
  if(!active())return;const a=aid,x=X(a.x),y=Y(a.y);
  // Old original armoury chest and its existing open raster retain the
  // native perspective, opacity and materials. No new foreign art/model.
  if(x>-110&&x<W+110&&y>-110&&y<H+110){
   if(a.phase==="fuse"){
    const progress=clamp(1-(a.until-time)/R.delay,0,1);c.save();c.fillStyle="#cf8542";c.globalAlpha=.16+.08*Math.sin(anim*12);c.beginPath();c.ellipse(x,y,R.blast,R.blast*.72,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.92;c.strokeStyle="#efb57e";c.lineWidth=2;c.stroke();c.lineWidth=4;c.beginPath();c.ellipse(x,y,R.blast,R.blast*.72,0,-Math.PI/2,-Math.PI/2+progress*Math.PI*2);c.stroke();c.restore();
   }
   FortressArsenalArt.draw(c,a.phase==="ready"?"locked":"open",x,y,58);
   if(a.phase==="ready"||a.phase==="fuse"){
    c.save();c.fillStyle=a.kind==="charge"?"#efd2a1":"#d5e0dc";c.font="bold 10px sans-serif";c.textAlign="center";
    c.fillText(a.phase==="fuse"?"ВЗРЫВ · "+Math.max(0,a.until-time).toFixed(1)+"с":a.kind==="charge"?"ЗАРЯД · E":"ЩИТ · E",Math.max(45,Math.min(W-45,x)),y-45);c.restore();
   }
   if(a.phase==="spent"&&a.kind==="charge"&&time-a.spentAt<.4){glow(x,y-8,56*(1-(time-a.spentAt)/.4),"#f0b076");}
  }
  if(a.phase==="guard"&&time<a.until){const x=X(p.x),y=Y(p.y);c.save();c.strokeStyle="#c3d1d1";c.globalAlpha=.78;c.lineWidth=2;c.beginPath();c.ellipse(x,y,18,11,0,0,Math.PI*2);c.stroke();c.restore();}
 }
 GameEvents.on("run:beforeStart",clear);GameEvents.on("guardian:arena",begin);
 return Object.freeze({R,prompt,interact,tick,protect,status,markers,draw,snapshot:()=>aid&&{...aid}});
})();

const RouteChoices=(()=>{
 const defs=Object.freeze([
  ["Старая застава","Кровавая просека","Тропа угольщиков","#c4ac80",[0,2,3]],
  ["Развилка штольни","Провал кристаллов","Забытая выработка","#a7d8d1",[8,13,17]],
  ["Двор могильщика","Чумной переулок","Тропа за оградой","#d3a08d",[10,10,11]],
  ["Затонувший знак","Топкая дамба","Каменная насыпь","#a6c38a",[21,22,23]],
  ["Сломанный штандарт","Двор легиона","Галерея дозорных","#dfb38b",[25,26,27]],
  ["Ветхий аналой","Аллея витражей","Боковой неф","#bfb2df",[29,30,31]],
  ["Поминальный камень","Проход саркофагов","Путь факельщиков","#cbbd91",[33,34,35]],
  ["Разбитая печать","Край разлома","Путь пустых рун","#cbabed",[37,38,39]]
 ].map(d=>Object.freeze({name:d[0],risk:d[1],safe:d[2],color:d[3],types:Object.freeze(d[4])})));
 let route=null;
 const radius=18, dist2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function layout(mapId,cathedralAlternate=false){
  if(mapId===2&&!window.CampaignCoop?.active&&typeof VillageWitnesses!=="undefined"){const authored=VillageWitnesses.layout();if(authored)return authored;}
  if(mapId===3&&!window.CampaignCoop?.active&&typeof SwampCrossing!=="undefined"){const authored=SwampCrossing.layout();if(authored)return authored;}
  if(mapId===5&&!window.CampaignCoop?.active&&typeof CathedralChimes!=="undefined"){const authored=CathedralChimes.layout(cathedralAlternate);if(authored)return authored;if(cathedralAlternate)return CathedralChimes.layout();}
  if(mapId===6&&!window.CampaignCoop?.active){const authored=NecropolisPassage.layout();if(authored)return authored;}
  if(mapId===7&&!window.CampaignCoop?.active&&typeof AbyssSeal!=="undefined"){const authored=AbyssSeal.layout();if(authored)return authored;}
  // Deterministically search a genuinely clear fork, both branches and landing.
  // Never create a wall or change an existing obstacle. Paths are optional.
  const shapes={risk:[[42,36],[152,42],[270,0]],safe:[[0,-50],[0,-148],[135,-172],[270,-112],[270,0]]};
  for(let ring=0;ring<7;ring++)for(let j=0;j<20;j++){
   const a=mapId*2.399963+j*Math.PI/10+.7;
   const o={x:Math.round(Math.cos(a)*(850+ring*220)),y:Math.round(Math.sin(a)*(850+ring*220))};
   const point=([x,y])=>({x:Math.round(o.x+x*Math.cos(a)-y*Math.sin(a)),y:Math.round(o.y+x*Math.sin(a)+y*Math.cos(a))});
   const risk=shapes.risk.map(point),safe=shapes.safe.map(point);
   const clear=path=>[o,...path].every((v,k,pts)=>!LocationGeometry.blocked(mapId,v.x,v.y,22)&&(!k||!LocationGeometry.firstBlock(mapId,pts[k-1].x,pts[k-1].y,v.x-pts[k-1].x,v.y-pts[k-1].y,15)));
   if(clear(risk)&&clear(safe))return {fork:o,risk,safe};
  }
  return null;
 }
 function reset(){
  const cathedralAlternate=ChapterReplayChoice.consume(),def=defs[map],original=def&&layout(map,cathedralAlternate),paths=map===0&&original&&!chosenChallenge&&!Expedition.active()&&!window.CampaignCoop?.active?ForestWatch.layout(original.fork)||original:original;
  route=paths&&!chosenChallenge&&!Expedition.active()?{...paths,def,ownerId:"solo",map,phase:"waiting",selected:null,targets:[],index:0,rewarded:false}:null;
  if(route?.homes)VillageWitnesses.prepare(route);
 }
 function busy(){return !!(morbiusFight||encounterActive()||randomEncounter?.phase==="offer"||sideQuestActive()||guardianRun?.spawned||p.challenge||portalMode||time>=1730);}
 function cancel(){
  if(!route||!["choice","active"].includes(route.phase))return false;
  for(const e of route.targets)if(!e.dead)retireEnemy(e);
  route.phase="failed";if(route.village)VillageWitnesses.cancel(route);if(route.swamp)SwampCrossing.cancel(route);if(route.cathedral)CathedralChimes.cancel(route);if(route.abyss)AbyssSeal.cancel(route);if(route.necropolisPass)NecropolisPassage.cancel(route);return true;
 }
 function spawn(q,types=null,origin=null){
  if(enemies.length>126)return false;
  const center=origin||q.risk[1],base=types||q.def.types;
  for(let j=0;j<base.length;j++){
   const type=base[j],d=EnemyTypes.get(type);if(!d)continue;
   const a=j*2.094+.4,position=q.forest?.spawn[j]||LocationGeometry.free(map,center.x+Math.cos(a)*70,center.y+Math.sin(a)*70,16),stats=d.stats(time);
   const hp=stats[0]*diff[level][1]*mapThreat()*(1+time/balanceProfile().hpClock)*1.6;
   const e={...position,routeMob:true,type,big:false,hp,max:hp,speed:enemyMovementSpeed(type,false,stats),damage:stats[2]*diff[level][2]*balanceProfile().damageStart*1.15,hit:0,bladeCD:0,dead:false,warn:0,attack:0,attackAnim:0,shootCD:1.6,shootWarn:0,immortalBy:null,shieldFlash:0,flankLane:j};
   d.init?.(e,{big:false,time,level,map});enemies.push(e);q.targets.push(e);GameEvents.emit("enemy:spawn",e);
  }
  q.spawned=true;return q.targets.length===base.length;
 }
 function finish(){
  const q=route;
  if(!q||q.phase!=="active"||q.rewarded||q.index!==q[q.selected].length)return false;
  if(dist2(p,q[q.selected].at(-1))>=radius)return false;
  if(q.selected==="risk"&&(!q.spawned||!q.targets.every(e=>e.routeKilled)||q.swamp&&!q.swamp.chainRecovered||q.cathedral&&!q.cathedral.completed||q.abyss&&!q.abyss.broken||q.necropolisPass&&!q.necropolisPass.offered))return false;
  if(q.cathedral&&q.selected==="safe"&&!q.cathedral.read)return false;
  const rescued=q.village?VillageWitnesses.delivered(q):2;
  if(q.village&&(!VillageWitnesses.allResolved(q)||rescued<1))return false;
  q.rewarded=true;q.phase="done";
  const gain=Economy.grant((q.selected==="risk"?28:6)*rescued/2);p.xp+=(q.selected==="risk"?14:4)*rescued/2;
  if(q.village&&q.selected==="safe")for(const e of q.targets)if(!e.dead)retireEnemy(e);
  particle(q.risk.at(-1).x,q.risk.at(-1).y,q.def.color,15);
  toast((q.village?"СВИДЕТЕЛИ "+rescued+"/2":"ПУТЬ ПРОЙДЕН")+" · +"+Economy.format(gain)+" золота"+(q.map===1?(q.selected==="risk"?" · ЕЩЁ ОДИН КРИСТАЛЛ В ФИНАЛЕ":" · УКРЫТИЕ В ФИНАЛЕ"):q.map===4?(q.selected==="risk"?" · ЗАРЯД В ФИНАЛЕ":" · ЩИТ В ФИНАЛЕ"):q.map===5?CathedralRouteJourney.rewardSuffix(q):q.map===7?AbyssQuestFold.rewardSuffix(q):""));
  GameEvents.emit("route:complete",{ownerId:q.ownerId,map:q.map,path:q.selected,gold:gain});return true;
 }
 function update(dt=0){
  const q=route;if(!q||state!=="play"||q.map!==map)return;
  if(q.map===4&&q.phase==="done")FortressRouteAid.tick();
  if(!["waiting","choice","active"].includes(q.phase))return;
  if(q.phase==="waiting"){if(!busy()&&dist2(p,q.fork)<27){q.phase="choice";toast("РАЗВИЛКА · выбери тропу ногами");}return;}
  if(busy()||p.hp<=0){cancel();return;}
  if(q.phase==="choice"){
   if(dist2(p,q.fork)>125){q.phase="waiting";return;}
   const chosen=["risk","safe"].find(k=>dist2(p,q[k][0])<radius);
   if(chosen){
    q.selected=chosen;q.phase="active";q.index=1;q.deadline=time+75;
    if(q.village){
     const ok=chosen==="risk"?spawn(q):spawn(q,[10],q.safe[2]);
     if(!ok){cancel();toast("Развилка закрыта · слишком много врагов");return;}
     VillageWitnesses.begin(q);toast(chosen==="risk"?"ВЫВЕДИ СВИДЕТЕЛЕЙ · КОЛОКОЛ ОТВЛЕЧЁТ ЗАСАДУ":"ВЫВЕДИ СВИДЕТЕЛЕЙ ЗА ОГРАДОЙ · НЕ ОСТАВЛЯЙ ИХ");
    }else if(q.cathedral){
     CathedralChimes.begin(q);if(chosen==="risk"&&!spawn(q,null,q.cathedral.origin)){cancel();toast("Развилка закрыта · слишком много врагов");return;}
     toast(chosen==="risk"?"ЗВОН НЕФОВ · ТРИ КАНАТА И ЗАСАДА":"ЛЕТОПИСЬ · ПРОЧИТАЙ И ВЕРНИСЬ");
    }else if(q.necropolisPass){
     if(chosen==="risk"&&!spawn(q,null,q.risk[2])){cancel();toast("Развилка закрыта · слишком много врагов");return;}
     toast(chosen==="risk"?"СКЛЕП · ПЕРЕНЕСИ ОГОНЬ К ОБЕЛИСКУ И ОДОЛЕЙ ЗАСАДУ":"ОБХОД ВДОЛЬ СТЕНЫ");
    }else if(q.abyss){
     if(chosen==="risk"&&!spawn(q,null,q.abyss.ambush)){cancel();toast("Развилка закрыта · слишком много врагов");return;}
     toast(chosen==="risk"?"МОСТ · ОДОЛЕЙ ЗАСАДУ И РАЗРУШЬ ПЕЧАТЬ":"ОБХОД ВДОЛЬ РАЗЛОМА");
    }else{toast(chosen==="risk"?(q.forest?"МОСТ · ЗАМАНИ ЗАСАДУ К ЛОВУШКЕ":q.swamp?"ДАМБА · ОДОЛЕЙ ЗАСАДУ И ПОДНИМИ ЦЕПЬ":"ОПАСНЫЙ ПУТЬ · одолей засаду"):(q.forest?"ОБХОД РЕКИ · СЛЕДУЙ ПО БЕРЕГУ":q.swamp?"СУХАЯ НАСЫПЬ · ОБХОДИ БОГ":"ОБХОД · следуй за знаками"));if(chosen==="risk"&&!spawn(q,null,q.swamp?q.risk[2]:null)){cancel();toast("Развилка закрыта · слишком много врагов");}}
   }return;
  }
  if(time>q.deadline||dist2(p,q.fork)>515){cancel();toast("ПУТЬ ОСТАВЛЕН");return;}
  if(q.selected==="risk"&&q.targets.some(e=>e.dead&&!e.routeKilled)){cancel();toast("ПУТЬ ОСТАВЛЕН");return;}
  if(q.cathedral){CathedralChimes.tick(q,dt);if(p.hp<=0){cancel();return;}finish();return;}
  if(q.village){VillageWitnesses.tick(q,dt);if(VillageWitnesses.allResolved(q)&&!VillageWitnesses.delivered(q)){cancel();toast("СВИДЕТЕЛИ УТРАЧЕНЫ");return;}finish();return;}
  if(q.necropolisPass)NecropolisPassage.tick(q);
  if(q.abyss){AbyssSeal.tick(q,dt);if(p.hp<=0){cancel();return;}}
  if(q.forest){ForestWatch.tick(q);if(p.hp<=0){cancel();return;}}
  const path=q[q.selected];
  if(q.index<path.length&&dist2(p,path[q.index])<radius&&(!q.swamp||q.selected!=="risk"||q.index!==2||q.swamp.chainRecovered)&&(!q.abyss||q.selected!=="risk"||q.index!==3||q.abyss.broken)&&(!q.necropolisPass||q.selected!=="risk"||q.index!==2||NecropolisPassage.lit(q.necropolisPass)||q.necropolisPass.offered)){q.index++;particle(p.x,p.y,q.def.color,5);}
  finish();
 }
 GameEvents.on("enemy:death",e=>{if(route?.targets.includes(e)&&e.killOwnerId===route.ownerId)e.routeKilled=true;});
 const status=()=>{
  const q=route;if(!q)return "";
  if(q.map===4&&q.phase==="done")return FortressRouteAid.status();
  if(q.necropolisPass)return NecropolisPassage.status(q);
  if(q.forest)return ForestWatch.status(q);
  if(q.abyss)return AbyssSeal.status(q);
  if(q.swamp)return SwampCrossing.status(q);
  if(q.cathedral)return CathedralChimes.status(q);
  if(q.village&&q.phase==="choice")return "↔ ВЫВЕДИ ДВУХ СВИДЕТЕЛЕЙ\nКРАСНЫЙ · КОЛОКОЛ +"+Economy.format(Economy.amount(28))+" ◈ · ЗЕЛЁНЫЙ · ОБХОД +"+Economy.format(Economy.amount(6))+" ◈";
  if(q.phase==="choice")return "↔ КРАСНЫЙ: +"+Economy.format(Economy.amount(28))+" ◈"+(q.map===1?" · КРИСТАЛЛ В ФИНАЛЕ\n":q.map===4?" · ЗАРЯД В ФИНАЛЕ\n":" · ")+"ЗЕЛЁНЫЙ: +"+Economy.format(Economy.amount(6))+" ◈"+(q.map===1?" · УКРЫТИЕ В ФИНАЛЕ":q.map===4?" · ЩИТ В ФИНАЛЕ":"");
  if(q.phase!=="active")return "";
  if(q.village)return VillageWitnesses.stateText(q);
  return "↔ "+(q.selected==="risk"?q.def.risk+" · "+q.targets.filter(e=>e.routeKilled).length+"/"+q.targets.length:q.def.safe)+" · "+q.index+"/"+q[q.selected].length+" · "+Math.ceil(Math.max(0,q.deadline-time))+" с";
 };
 function markers(){
  const q=route;if(!q)return [];
  if(q.map===4&&q.phase==="done")return FortressRouteAid.markers();
  const extra=q.forest?ForestWatch.extra(q):q.swamp?SwampCrossing.markers(q):[];
  // While the log is visibly moving, do not point the player into its lane.
  if(q.forest&&q.phase==="active"&&q.selected==="risk"&&q.forest.triggeredAt!==null&&!q.forest.spent)return extra;
  if(q.cathedral&&q.phase==="active")return CathedralChimes.markers(q);
  if(!["waiting","choice","active"].includes(q.phase))return extra;
  if(q.phase==="waiting")return [{...q.fork,color:q.def.color,symbol:"↔",name:q.def.name,track:true}];
  if(q.phase==="choice")return ["risk","safe"].map(k=>({...q[k][0],color:k==="risk"?"#dc8b76":"#91c7ac",symbol:k==="risk"?"!":"↪",name:q.cathedral?(k==="risk"?(CathedralRouteJourney.choiceSuffix(k)?"Звон · три нефа":"Звон нефов"):(CathedralRouteJourney.choiceSuffix(k)?"Летопись · ризница":"Летопись")):q.map===4?(k==="risk"?"Двор · заряд":"Галерея · щит"):q.abyss&&k==="risk"&&AbyssQuestFold.choiceSuffix()?"Печать · врата в обете":q.def[k],track:true}));
  if(q.swamp&&q.selected==="risk"&&q.index===2&&!q.swamp.chainRecovered)return extra;
  const n=q[q.selected][Math.min(q.index,q[q.selected].length-1)];
  return [{...n,color:q.selected==="risk"?"#dc8b76":"#91c7ac",symbol:"↔",name:q.necropolisPass&&q.selected==="risk"&&q.index>=2?(q.necropolisPass.offered?"Обелиск":NecropolisPassage.lit(q.necropolisPass)?"Отнести огонь":"Зажечь огонь"):q.abyss&&q.selected==="risk"&&q.index===3?"Расколотая печать":q.def[q.selected],track:true},...(q.village?VillageWitnesses.markers(q):[]),...extra];
 }
 function draw(){
  const q=route;if(!q)return;if(q.map===4&&q.phase==="done")FortressRouteAid.draw();if(q.village)VillageWitnesses.draw(q);if(q.forest){ForestWatch.draw(q);if(q.phase==="active"&&q.selected==="risk"&&q.forest.triggeredAt!==null&&!q.forest.spent)return;}if(q.swamp)SwampCrossing.draw(q);if(q.abyss)AbyssSeal.draw(q);if(q.necropolisPass)NecropolisPassage.draw(q);if(q.cathedral){CathedralChimes.draw(q);if(q.phase==="active")return;}if(!["waiting","choice","active"].includes(q.phase))return;
  const col=k=>k==="risk"?"#dc8b76":"#91c7ac";
  function mark(a,color,label){
   const x=X(a.x),y=Y(a.y);if(x<-100||x>W+100||y<-70||y>H+70)return;
   c.save();c.globalAlpha=.88;c.strokeStyle=color;c.lineWidth=2;
   c.beginPath();c.ellipse(x,y,16,8,0,0,Math.PI*2);c.stroke();
   rect(x-3,y-23,6,23,"#403937");rect(x-9,y-27,18,8,color);
   c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle="#eaded1";if(q.map===4&&q.phase==="choice"){const shield=label.startsWith("ГАЛЕРЕЯ"),half=Math.max((c.measureText?.(label)?.width||0)/2,label.length*4.6)+6;c.fillStyle=shield?"#c4e1cf":"#f2c99e";c.fillText(label,Math.max(half,Math.min(W-half,x)),shield?y+18:y-33);}else if((q.swamp||q.cathedral||q.abyss||q.necropolisPass)&&q.phase==="choice"){const half=Math.max((c.measureText?.(label)?.width||0)/2,label.length*4.6)+6;c.fillText(label,Math.max(half,Math.min(W-half,x)),q.cathedral&&label.startsWith("ЗВОН")?y-30:y+15);}else c.fillText(label,x,y-33);c.restore();
  }
  if(q.phase==="waiting"){mark(q.fork,q.def.color,q.def.name+" · ↔");return;}
  for(const k of q.phase==="choice"?["risk","safe"]:[q.selected]){
   const path=[q.fork,...q[k]];
   for(let i=1;i<(q.cathedral?2:path.length);i++){
    const a=path[i-1],b=path[i],n=Math.ceil(dist2(a,b)/14);
    for(let j=0;j<n;j++){const h=j/n,x=X(a.x+(b.x-a.x)*h),y=Y(a.y+(b.y-a.y)*h);if(x>=0&&x<W&&y>=0&&y<H)rect(x-1,y-1,3,2,col(k));}
   }
   if(q.phase==="choice")mark(q[k][0],col(k),(q.abyss||q.forest)?(k==="risk"?"МОСТ":"ОБХОД"):q.cathedral?(k==="risk"?(CathedralRouteJourney.choiceSuffix(k)?"ЗВОН · НЕФЫ":"ЗВОН"):(CathedralRouteJourney.choiceSuffix(k)?"ЛЕТОПИСЬ · РИЗНИЦА":"ЛЕТОПИСЬ")):q.swamp?(k==="risk"?"ДАМБА":"НАСЫПЬ"):q.necropolisPass?(k==="risk"?"СКЛЕП":"ОБХОД"):q.map===4?(k==="risk"?"ДВОР · ЗАРЯД":"ГАЛЕРЕЯ · ЩИТ"):q.def[k]+" · "+(k==="risk"?"ОПАСНО":"ОБХОД"));
   else{const i=Math.min(q.index,q[k].length-1);if(!(q.swamp&&k==="risk"&&i===2&&!q.swamp.chainRecovered))mark(q[k][i],col(k),q.necropolisPass&&k==="risk"&&i===2?"ОГОНЬ":q.necropolisPass&&k==="risk"&&i===3&&!q.necropolisPass.offered?"ОБЕЛИСК":i===q[k].length-1?"ВЫХОД":q.abyss&&k==="risk"&&i===3?"ПЕЧАТЬ":"ПУТЬ "+(i+1));}
  }
 }
 return Object.freeze({defs,layout,reset,update,cancel,active:()=>route?.phase==="active",status,markers,draw,get current(){return route;}});
})();
