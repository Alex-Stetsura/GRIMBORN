// The existing Royal Names quest now visits actual monuments in one crypt.
// The quest adapter remains responsible for its ordinary time limit and reward.
const NecropolisEpitaphs=(()=>{
 const defs=Object.freeze([
  Object.freeze({id:"roven",name:"Ровен",title:"Ровен · первый летописец",text:"Ровен велел записывать имена погибших воинов рядом с именами победителей. Ни одна победа не стоит забвения."}),
  Object.freeze({id:"elira",name:"Элира",title:"Элира · хранительница долга",text:"Элира отказалась от царского венца на время голода. В казне оставили зерно для живых, а не золото для гробниц."}),
  Object.freeze({id:"alren",name:"Альрен",title:"Альрен · мёртвый венец",text:"Альрен пожелал вернуть свою дочь. Здесь нет её имени: последнюю строку выскоблили, когда чужие жизни стали ценой возвращения."})
 ]);
 const replayReceipts=new WeakMap();
 const radius=24,color="#dfcf9e",d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function layout(origin){
  const cx=Math.floor(origin.x/800),cy=Math.floor(origin.y/800),options=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const cell=LocationGeometry.cell(6,cx+dx,cy+dy),seal=cell.objects.find(o=>o.kind==="graveSeal"),pass=cell.objects.find(o=>o.kind==="cryptPass"),tombs=cell.blocks.filter(o=>o.kind==="sarcophagus").sort((a,b)=>a.x-b.x),obelisk=cell.blocks.find(o=>o.kind==="burialObelisk");
   if(!seal||!pass||tombs.length!==2||!obelisk)continue;
   const site={x:seal.x+seal.w/2,y:seal.y+seal.h/2},approach={x:pass.x+pass.w/2,y:pass.y-45};
   const points=[...tombs,obelisk].map((o,i)=>({x:o.x+o.w/2,y:o.y+o.h+18,id:defs[i].id,monument:o.id,kind:o.kind,done:false,hold:0}));
   const defenders=[{x:site.x,y:site.y+58,type:33},{x:site.x-83,y:site.y+33,type:34},{x:site.x+79,y:site.y+23,type:36}];
   const clear=(a,b)=>!LocationGeometry.firstBlock(6,a.x,a.y,b.x-a.x,b.y-a.y,12);
   const junction={x:site.x,y:Math.max(...tombs.map(o=>o.y+o.h))+36},bend={x:obelisk.x+obelisk.w+30,y:obelisk.y-24},foot={x:bend.x,y:points[2].y};
   if(LocationGeometry.blocked(6,site.x,site.y,24)||!clear(approach,site)||!clear(site,junction)||points.some(p=>d(p,site)>310||LocationGeometry.blocked(6,p.x,p.y,15)||(p.kind!=="burialObelisk"&&!clear(junction,p)))||!clear(junction,bend)||!clear(bend,foot)||!clear(foot,points[2])||defenders.some((p,i)=>LocationGeometry.blocked(6,p.x,p.y,i===0?24:11)))continue;
   options.push({...site,approach,junction,bend,foot,points,defenders,distance:d(site,origin)});
  }
  return options.sort((a,b)=>a.distance-b.distance||a.x-b.x||a.y-b.y)[0]||null;
 }
 function prepare(q){
  q.points=q.necropolis.points.map(p=>({...p}));q.necropolis.sealUsed=false;
 }
 function near(q=sideQuest){
  if(map!==6||window.CampaignCoop?.active||state!=="play"||q?.phase!=="active"||!q.necropolis||!q.spawned||p.hp<=0||sideQuestBusy()||time>q.deadline||d(p,q)>330)return null;
  return q.points.filter(a=>!a.done&&d(a,p)<radius&&!LocationGeometry.firstBlock(6,p.x,p.y,a.x-p.x,a.y-p.y,0)).sort((a,b)=>d(a,p)-d(b,p))[0]||null;
 }
 // The names are learned in this specific live run, not by an old journal
 // unlock. One optional physical seal only during the king's genuine ritual.
 const RITUAL_REACH=42;
 function earned(q=sideQuest){
  return map===6&&!window.CampaignCoop?.active&&state==="play"&&p.hp>0&&q?.phase==="done"&&q.rewarded&&q.necropolis&&q.spawned&&q.points.length===3&&defs.every(v=>q.points.some(a=>a.id===v.id&&a.done))&&q.targets.length===3&&q.targets.every(e=>e.questKilled&&e.killOwnerId==="solo")&&!q.necropolis.sealUsed;
 }
 function ritualAvailable(g=guardianRun.enemy){return !!(earned()&&GuardianArena.active()&&g===guardianRun.enemy&&g?.finalGuardian&&g.guardianId==="necropolis"&&!g.dead&&!g.royalRitualUsed&&g.specialKind==="guardianNecropolisRitual"&&g.royalTombs?.length===2&&!g.royalTombs.some(t=>t.sealed)&&(g.warn>0||g.specialActive>0));}
 function ritualNear(){
  const g=guardianRun.enemy;if(!ritualAvailable(g))return null;
  return g.royalTombs.filter(t=>d(t,p)<RITUAL_REACH&&!LocationGeometry.firstBlock(6,p.x,p.y,t.x-p.x,t.y-p.y,0)).sort((a,b)=>d(a,p)-d(b,p))[0]||null;
 }
 // Selection is not consumed until the genuine ritual resolves. A phase
 // transition or cancelled warning discards its temporary tomb state.
 function sealRitual(t){
  if(!t||ritualNear()!==t)return false;t.sealed=true;
  toast("ИМЯ ВСПОМНЕНО · САРКОФАГ ЗАПЕЧАТАН");
  GameEvents.emit("necropolis:ritual-sealed",{map:6,type:t.type,x:t.x,y:t.y});return true;
 }
 function consumeRitual(g){
  if(!earned()||g!==guardianRun.enemy||!g?.finalGuardian||g.guardianId!=="necropolis"||g.dead||g.royalTombs?.length!==2)return null;
  const t=g.royalTombs.find(t=>t.sealed);if(!t)return null;
  sideQuest.necropolis.sealUsed=true;GameEvents.emit("necropolis:ritual-seal-resolved",{map:6,type:t.type,x:t.x,y:t.y});return t;
 }
 // The replay receipt comes only from the actual completed native release,
 // never the initial E selection or a synthetic event. It is not saved and
 // does not change the ordinary quest/ritual state.
 function recordReplay(g,sealed,retainer){
  const q=sideQuest;
  if(map!==6||!ChapterReplayChoice.activeFor(6)||state!=="play"||p.hp<=0||g!==guardianRun.enemy||!g?.finalGuardian||g.guardianId!=="necropolis"||g.guardianMap!==6||!g.royalRitualUsed||g.royalTombs!==null||!q?.necropolis?.sealUsed||q.phase!=="done"||!q.rewarded||!sealed?.sealed||![33,34].includes(sealed.type)||!retainer?.royalRetainer||retainer.type!==(sealed.type===33?34:33)||!enemies.includes(retainer)||replayReceipts.has(g))return false;
  const code=sealed.type===33?"guard":"chariot";
  replayReceipts.set(g,{q,player:p,code});
  GameEvents.emit("necropolis:replay-ritual-complete",{ownerId:"solo",map:6,outcome:code});return true;
 }
 function replayResult(g=guardianRun.enemy,q=sideQuest){
  const receipt=g&&replayReceipts.get(g);
  return map===6&&ChapterReplayChoice.activeFor(6)&&g===guardianRun.enemy&&g?.royalRitualUsed&&g.royalTombs===null&&q===sideQuest&&q?.necropolis?.sealUsed&&receipt?.q===q&&receipt.player===p?receipt.code:null;
 }
 function prompt(){const a=near();return a?"◇ ПРОЧИТАТЬ · E":ritualNear()?"◇ НАЗВАТЬ ИМЯ · E":"";}
 function interact(){
  const q=sideQuest,a=near(q);if(!a)return sealRitual(ritualNear());
  const def=defs.find(v=>v.id===a.id);if(!def)return false;
  a.done=true;a.hold=1.2;
  particle(a.x,a.y,color,8);
  toast(def.name+" · "+(["ИМЕНА НЕ ДОЛЖНЫ ИСЧЕЗНУТЬ","КАЗНА ПРИНАДЛЕЖИТ ЖИВЫМ","ЦЕНА ВОЗВРАЩЕНИЯ"][defs.indexOf(def)]));
  GameEvents.emit("necropolis:epitaph-read",{map:6,id:a.id,questId:q.id});
  return true;
 }
 function saved(){
  const raw=save.story?.royalEpitaphs;
  return raw?.version===1&&Array.isArray(raw.ids)&&raw.ids.length===defs.length&&defs.every(v=>raw.ids.includes(v.id))?defs:[];
 }
 function settle(q){
  if(map!==6||window.CampaignCoop?.active||!q?.necropolis||q.phase!=="done"||!q.rewarded||p.hp<=0||!q.spawned||q.points.length!==3||!defs.every(v=>q.points.some(a=>a.id===v.id&&a.done))||q.targets.length!==3||!q.targets.every(e=>e.questKilled&&e.killOwnerId==="solo")||saved().length)return false;
  save.story??={};save.story.royalEpitaphs={version:1,ids:defs.map(v=>v.id)};store();
  GameEvents.emit("necropolis:epitaphs-recorded",{map:6,questId:q.id});return true;
 }
 function markers(q){
  if(q?.phase!=="active")return [];
  const unread=q.points.filter(a=>!a.done);
  if(unread.length)return unread.map(a=>({...a,color,symbol:"◇",name:"Надпись · "+defs.find(v=>v.id===a.id).name,track:true}));
  const e=q.targets.filter(e=>!e.dead).sort((a,b)=>d(a,p)-d(b,p))[0];
  return e?[{x:e.x,y:e.y,color:"#dc8b76",symbol:"!",name:"Оставшийся хранитель",track:true}]:[];
 }
 function status(q){return "НАДПИСИ "+q.points.filter(a=>a.done).length+"/3 · СТРАЖИ "+q.targets.filter(e=>e.questKilled).length+"/3"+(d(p,q)>285?" · НЕ ПОКИДАЙ СКЛЕП":"");}
 // Small carved bronze tablets at the actual south feet of the monuments,
 // not freestanding phantom quest objectives. No temporary ground collision.
 function tablet(a,done){
  const x=X(a.x),y=Y(a.y);if(x<-45||x>W+45||y<-50||y>H+50)return;
  c.save();c.translate(x,y);
  c.fillStyle="#1d1922";c.globalAlpha=.45;c.beginPath();c.ellipse(1,1,13,5,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
  const poly=(ps,fill,stroke=null)=>{c.fillStyle=fill;c.beginPath();c.moveTo(...ps[0]);for(const pt of ps.slice(1))c.lineTo(...pt);c.closePath();c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.85;c.stroke();}};
  poly([[-12,-5],[-8,-17],[9,-17],[13,-6],[10,0],[-10,0]],"#3b352e","#211d1b");
  poly([[-11,-6],[-7,-16],[9,-16],[11,-6]],"#85745c","#ad9270");
  poly([[-7,-7],[-5,-14],[7,-14],[9,-7]],"#4c4031");
  c.strokeStyle=done?"#7f8468":"#dfc99a";c.lineWidth=.75;
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(-5+i*4,-12);c.lineTo(-4+i*4,-9);c.lineTo(-2+i*4,-10);c.stroke();}
  c.restore();
 }
 function draw(q){
  if(!q?.necropolis)return;
  for(const a of q.necropolis.points){const pt=q.points.find(v=>v.id===a.id),done=!!pt?.done;tablet(a,done);}
  if(q.phase!=="active")return;
  for(const a of q.points){if(a.done)continue;const x=X(a.x),y=Y(a.y);if(x<-45||x>W+45||y<-45||y>H+45)continue;c.save();c.strokeStyle=color;c.globalAlpha=.74;c.lineWidth=1.4;c.beginPath();c.ellipse(x,y,16,7,0,0,Math.PI*2);c.stroke();c.restore();}
 }
 return Object.freeze({defs,layout,prepare,prompt,interact,settle,saved,markers,status,draw,ritualAvailable,consumeRitual,recordReplay,replayResult,RITUAL_REACH});
})();
