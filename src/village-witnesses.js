// Named witnesses through real village streets. Only the existing route
// ambushers hear the one-use alarm; ordinary waves and rare encounters do not.
const VillageWitnesses=(()=>{
 const defs=Object.freeze([{id:"marta",name:"Марта",speed:45,color:"#c59a79"},{id:"savva",name:"Савва",speed:42,color:"#b5c5a5"}].map(Object.freeze));
 const FOLLOW=165,CONTACT=25,MAX_HP=64,BELL_DURATION=9;
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function layout(){
  for(const [cx,cy] of [[0,1],[1,1],[1,0],[-1,1]]){
   const cell=LocationGeometry.cell(2,cx,cy),houses=cell.objects.filter(o=>o.kind==="plagueHouse").sort((a,b)=>a.x-b.x);
   if(houses.length!==2||!cell.objects.some(o=>o.kind==="villageFence"))continue;
   const pt=(a,b)=>({x:cx*800+a,y:cy*800+b}),fork=pt(390,442),exit=pt(390,120),bell=pt(450,290);
   const homes=houses.map(h=>({x:h.x+h.w*.48,y:h.y+h.h+19}));
   const risk=[pt(390,399),pt(390,290),pt(390,210),exit],safe=[pt(360,492),pt(365,598),pt(135,598),pt(135,180),exit];
   const clear=path=>[fork,...path].every((v,k,a)=>!LocationGeometry.blocked(2,v.x,v.y,22)&&(!k||!LocationGeometry.firstBlock(2,a[k-1].x,a[k-1].y,v.x-a[k-1].x,v.y-a[k-1].y,15)));
   if(clear(risk)&&clear(safe)&&!LocationGeometry.blocked(2,bell.x,bell.y,19)&&homes.every(h=>!LocationGeometry.blocked(2,h.x,h.y,9)&&!LocationGeometry.firstBlock(2,h.x,h.y,fork.x-h.x,fork.y-h.y,9)))return {fork,risk,safe,homes,bell,memorial:exit};
  }return null;
 }
 function prepare(q){
  if(q?.map!==2||!q.homes)return;
  q.village={witnesses:defs.map((w,i)=>({...w,...q.homes[i],hp:MAX_HP,max:MAX_HP,index:-1,phase:"waiting",stride:0,dx:0,dy:1,walking:false})),bellUsed:false,bellUntil:0,delivered:[]};
 }
 const live=q=>q.village.witnesses.filter(w=>w.phase!=="lost"&&w.phase!=="arrived"&&w.phase!=="withdrawn");
 function begin(q){
  q.village.witnesses.forEach(w=>{w.phase="following";w.index=-1;});
  q.targets.forEach((e,i)=>{e.witnessIndex=i%q.village.witnesses.length;e.witnessAttackAt=time+.5;});q.index=0;
 }
 function assigned(q,e){
  if(!q.village||!q.targets.includes(e)||e.dead)return null;
  const w=q.village.witnesses[e.witnessIndex];return w&&w.phase==="following"?w:live(q)[0]||null;
 }
 const bellActive=q=>q.village.bellUsed&&time<q.village.bellUntil;
 function goal(e){
  const q=RouteChoices.current;
  if(q?.map!==2||q.phase!=="active"||!q.village||!q.targets.includes(e)||e.dead||d(e,p)<28)return null;
  return bellActive(q)?q.bell:assigned(q,e);
 }
 function move(q,w,dt){
  const path=q[q.selected],final=w.index===path.length-1,raw=w.index<0?q.fork:path[Math.min(w.index,path.length-1)],target=final?{x:raw.x+(w.id==="marta"?-25:25),y:raw.y+11}:raw;
  const dx=target.x-w.x,dy=target.y-w.y,len=Math.hypot(dx,dy);w.walking=false;
  // Wait when the hero explores or rings the bell. A brief detour never
  // automatically kills either witness; genuine contact can.
  if(d(p,w)>FOLLOW)return;
  if(len<=6){w.index++;if(w.index>=path.length){w.phase="arrived";particle(w.x,w.y,"#d4c18a",8);GameEvents.emit("village:witness-arrived",{id:w.id});}return;}
  const slow=q.targets.some(e=>!e.dead&&d(e,w)<26)&&!bellActive(q)?.62:1,step=Math.min(len,w.speed*dt*slow),before={x:w.x,y:w.y};
  LocationGeometry.move(2,w,dx/len*step,dy/len*step,9);const moved=d(w,before);
  if(moved>1e-5){w.dx=dx/len;w.dy=dy/len;w.walking=true;w.stride+=moved*.22;}
 }
 function tick(q,dt){
  if(!q.village||q.phase!=="active"||!(dt>0))return;const v=q.village;
  if(q.selected==="risk"&&!v.bellUsed&&d(p,q.bell)<25){
   v.bellUsed=true;v.bellUntil=time+BELL_DURATION;toast("КОЛОКОЛ · ЗАСАДА ОТВЛЕЧЕНА НА 9 С");soundtrack.playSfx("villageBell",false);particle(q.bell.x,q.bell.y,"#e8c17d",14);
   GameEvents.emit("village:bell",{id:q.ownerId,x:q.bell.x,y:q.bell.y,until:v.bellUntil});
  }
  if(!bellActive(q))for(const e of q.targets){
   if(e.dead||e.frozen>0||d(e,p)<28||time<(e.witnessAttackAt||0))continue;
   const w=assigned(q,e);if(!w||d(e,w)>CONTACT||LocationGeometry.firstBlock(2,e.x,e.y,w.x-e.x,w.y-e.y,0))continue;
   e.witnessAttackAt=time+1.05;e.attackAnim=.28;e.attackKind="contact";e.attackTX=w.x;e.attackTY=w.y;GameEvents.emit("enemy:attack",e);
   w.hp=Math.max(0,w.hp-e.damage*.9);particle(w.x,w.y,"#c0937f",3);GameEvents.emit("village:witness-hurt",{id:w.id,source:e.type,hp:w.hp});
   if(w.hp<=0){w.phase="lost";w.walking=false;toast(w.name.toUpperCase()+" · СВЕТ ПОГАС");GameEvents.emit("village:witness-lost",{id:w.id});}
  }
  for(const w of live(q))move(q,w,dt);
  const remaining=live(q);q.index=remaining.length?Math.max(0,Math.min(...remaining.map(w=>w.index))):q[q.selected].length;
  v.delivered=v.witnesses.filter(w=>w.phase==="arrived").map(w=>w.id);
 }
 const delivered=q=>q.village?.delivered?.length||0,allResolved=q=>!!q.village&&live(q).length===0;
 function cancel(q){if(!q?.village)return;q.village.delivered=[];for(const w of q.village.witnesses)if(w.phase!=="lost"){w.phase="withdrawn";w.walking=false;}}
 function stateText(q){
  const v=q.village,parts=v.witnesses.map(w=>w.name+" "+(w.phase==="lost"?"—":w.phase==="arrived"?"✓":Math.ceil(w.hp)+(d(p,w)>FOLLOW?" ждёт":"")));
  if(q.selected==="risk"&&!v.bellUsed)parts.push("КОЛОКОЛ: ПОДОЙДИ");
  else if(bellActive(q))parts.push("ЗВОН "+Math.ceil(v.bellUntil-time)+" с");
  if(q.selected==="risk"&&allResolved(q)&&q.targets.some(e=>!e.routeKilled))parts.push("ОДОЛЕЙ ЗАСАДУ");
  return "✦ "+parts.join(" · ")+" · "+Math.ceil(Math.max(0,q.deadline-time))+" с";
 }
 function markers(q){
  if(q?.phase!=="active"||!q.village)return [];const out=[];
  if(q.selected==="risk"&&!q.village.bellUsed)out.push({...q.bell,color:"#edc582",symbol:"♢",name:"Колокол · подход",track:true});
  for(const w of live(q))if(d(w,p)>FOLLOW*.75)out.push({x:w.x,y:w.y,color:w.color,symbol:"●",name:w.name+" ждёт",track:true});
  if(q.selected==="risk"&&allResolved(q)){const e=q.targets.filter(e=>!e.dead).sort((a,b)=>d(a,p)-d(b,p))[0];if(e)out.push({x:e.x,y:e.y,color:"#dc8b76",symbol:"!",name:"Оставшаяся засада",track:true});}
  return out;
 }
 function saved(){
  const raw=save.villageWitnesses;if(!raw||raw.version!==1||!Array.isArray(raw.remembered))return [];
  return defs.filter(v=>raw.remembered.includes(v.id)).map(v=>v.id);
 }
 if(Object.hasOwn(save,"villageWitnesses"))save.villageWitnesses={version:1,remembered:saved()};
 function settle(win,q=RouteChoices.current){
  const g=guardianRun.enemy,arm=guardianRun.arm;
  if(!win||map!==2||time<1800||p.hp<=0||p.challenge||chosenChallenge||Expedition.active()||window.CampaignCoop?.active||
   !q?.village||q.phase!=="done"||!q.rewarded||!guardianRun.defeated||!g?.finalGuardian||g.guardianId!=="village"||g.guardianMap!==2||!g.dead||g.killOwnerId!=="solo"||!arm?.dead||arm.killOwnerId!=="solo")return [];
  const old=saved(),actual=q.village.witnesses.filter(w=>w.phase==="arrived"&&q.village.delivered.includes(w.id)).map(w=>w.id),added=defs.filter(v=>actual.includes(v.id)&&!old.includes(v.id)).map(v=>v.id);
  if(added.length)save.villageWitnesses={version:1,remembered:defs.filter(v=>old.includes(v.id)||added.includes(v.id)).map(v=>v.id)};
  return added;
 }
 const label=(ids=saved())=>defs.filter(v=>ids.includes(v.id)).map(v=>v.name).join(" и ");
 // Original volumetric directional silhouettes. Adult baker's hood/apron
 // and miller's jacket/satchel; gait advances only on actual movement.
 function poly(pts,color,edge=null){c.fillStyle=color;c.beginPath();c.moveTo(...pts[0]);for(const pt of pts.slice(1))c.lineTo(...pt);c.closePath();c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=.85;c.stroke();}}
 function stroke(pts,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(...pts[0]);for(const pt of pts.slice(1))c.lineTo(...pt);c.stroke();}
 function person(w){
  const x=X(w.x),y=Y(w.y);if(x<-60||x>W+60||y<-60||y>H+60)return;
  const lost=w.phase==="lost";
  c.save();c.translate(x,y);
  c.fillStyle="#151217";c.globalAlpha=.68;c.beginPath();c.ellipse(0,1,lost?12:9,4,0,0,Math.PI*2);c.fill();
  c.globalAlpha=lost?.68:1;
  if(lost){c.translate(-8,-5);c.rotate(-Math.PI/2);c.translate(0,8);}
  VillageWitnessArt.draw(c,w);
  c.restore();
  if(!lost){c.save();c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle=w.color;c.fillText(w.name+(w.phase==="arrived"?" ✓":""),x,y-44);if(w.phase==="following"){c.fillStyle="#362829";c.fillRect(x-15,y-40,30,3);c.fillStyle=w.hp>w.max*.4?"#a8c68b":"#d9756b";c.fillRect(x-15,y-40,30*clamp(w.hp/w.max,0,1),3);}c.restore();}
 }
 function memorial(q){
  const x=X(q.memorial.x),y=Y(q.memorial.y);if(x<-80||x>W+80||y<-80||y>H+80)return;
  const lit=new Set([...saved(),...(q.village.delivered||[])]);c.save();c.translate(x,y);
  c.fillStyle="#21191b";c.beginPath();c.ellipse(0,5,26,10,0,0,Math.PI*2);c.fill();
  poly([[-24,0],[24,0],[19,-8],[-19,-8]],"#6d5a56","#30262b");poly([[-18,-9],[18,-9],[14,-30],[-14,-30]],"#574b4a","#32282a");poly([[-16,-30],[16,-30],[11,-36],[-11,-36]],"#918077","#403639");
  stroke([[-12,-27],[-7,-25],[-2,-28]],"#9c8b7b",1);stroke([[3,-28],[7,-25],[12,-27]],"#9c8b7b",1);
  for(let i=0;i<defs.length;i++){const a=i===0?-10:10;poly([[a-3,-13],[a+3,-13],[a+3,-21],[a-3,-21]],"#aea28b","#64554a");if(lit.has(defs[i].id)){c.fillStyle="#ffcc82";c.beginPath();c.moveTo(a-3,-22);c.quadraticCurveTo(a-2,-27,a,-31-Math.sin(anim*6+i)*2);c.quadraticCurveTo(a+5,-25,a+3,-22);c.fill();glow(x+a,y-25,24,"#e9ad67");}}
  c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle="#ddc9ae";c.fillText("ПАМЯТЬ ДЕРЕВНИ · "+lit.size+"/2",0,-44);c.restore();
 }
 function drawBell(q){
  const x=X(q.bell.x),y=Y(q.bell.y);if(x<-80||x>W+80||y<-80||y>H+80)return;
  c.save();c.translate(x,y);const lit=bellActive(q),spent=q.village.bellUsed;
  c.fillStyle="#161217";c.beginPath();c.ellipse(0,4,18,6,0,0,Math.PI*2);c.fill();
  for(const s of [-1,1]){poly([[s*13,1],[s*9,1],[s*8,-37],[s*13,-37]],"#554039","#2b2427");stroke([[s*11,-35],[s*11,-2]],"#927467",1.4);}poly([[-16,-37],[16,-37],[12,-42],[-12,-42]],"#816557","#30262a");
  c.save();c.translate(0,-35);c.rotate(lit?Math.sin(anim*12)*.17:0);stroke([[0,-2],[0,6]],"#8c7761",2);poly([[-5,5],[5,5],[9,17],[12,21],[-12,21],[-9,17]],spent?"#70604b":"#aa8151","#493727");poly([[-5,7],[-1,7],[-3,18],[-9,19]],"#d0a16b");stroke([[-10,19],[10,19]],"#74583d",2);c.fillStyle="#3f352e";c.fillRect(-2,20,4,5);c.restore();
  if(lit){c.strokeStyle="#e9b86c";c.lineWidth=1.6;for(let i=0;i<2;i++){c.globalAlpha=.7*(1-((anim*.8+i*.5)%1));const r=18+((anim*.8+i*.5)%1)*42;c.beginPath();c.ellipse(0,0,r,r*.72,0,0,Math.PI*2);c.stroke();}c.globalAlpha=1;}
  c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle=spent?"#ad9c84":"#f0c687";c.fillText(lit?"ЗВОН · "+Math.ceil(q.village.bellUntil-time)+" с":spent?"КОЛОКОЛ МОЛЧИТ":"КОЛОКОЛ · ПОДОЙДИ",0,-49);c.restore();
 }
 function draw(q){if(!q?.village||map!==2)return;memorial(q);if(q.phase==="choice"||q.phase==="active"&&q.selected==="risk"||q.village.bellUsed)drawBell(q);for(const w of q.village.witnesses)if(w.phase!=="withdrawn")person(w);
  if(q.phase==="active")for(const e of q.targets){if(e.dead)continue;const x=X(e.x),y=Y(e.y);if(x<-20||x>W+20||y<-20||y>H+20)continue;c.save();c.fillStyle="#e1a27d";c.font="bold 12px sans-serif";c.textAlign="center";c.fillText("!",x,y-42);c.restore();}
 }
 return Object.freeze({layout,prepare,begin,tick,goal,delivered,allResolved,cancel,stateText,markers,settle,label,saved,draw,FOLLOW,BELL_DURATION});
})();
