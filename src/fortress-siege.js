// Ash Fortress only: solid masonry is real cover for outgoing siege bolts,
// and the existing standard quest occupies an authored gate and banner.
const FortressSiege=(()=>{
 const physicalKind=k=>k==="siegeBolt"||k==="guardianFortress";
 function clip(kind,zones,origin,mapId=map){
  if(mapId!==4||!physicalKind(kind))return zones;
  // A segmented lane still has a single physical origin. Clip every strip
  // against the ray from that origin, not merely its own local start.
  return zones.flatMap(q=>{
   if(q.shape!=="strip")return [q]; // artillery/embers overhead remain real
   const ux=Math.cos(q.a),uy=Math.sin(q.a),offset=Math.max(0,(q.x-origin.x)*ux+(q.y-origin.y)*uy),reach=offset+q.len;
   const hit=LocationGeometry.projectileBlock(4,origin.x,origin.y,ux*reach,uy*reach,1);
   if(!hit)return [q];
   const available=reach*hit.t-offset-.02;
   return available>.02?[{...q,len:Math.min(q.len,available)}]:[];
  });
 }
 // The final Marshal alternates gun-line fire with two converging overhead
 // bombardment rows. Locations are fixed at warning time, not attached to
 // the player. A genuine reachable escape lane is required; otherwise the
 // original castle-wall-clipped fan remains the attack.
 function fireGates(e,target,serial,duration){
  if(map!==4||!e.finalGuardian||e.guardianId!=="fortress"||e.phase<2||serial%2!==1||!Number.isFinite(duration)||duration<1)return null;
  const a=Math.atan2(target.y-e.y,target.x-e.x),ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux,ar=GuardianArena.snapshot();
  if(!ar.active)return null;
  const zones=[],r=e.phase===3?19:18;
  const add=(along,side,t,d,beat,radius=r)=>{
   const x=target.x+ux*along+vx*side,y=target.y+uy*along+vy*side;
   if(Math.hypot(x-ar.x,y-ar.y)>ar.radius||LocationGeometry.blocked(4,x,y,0))return;
   zones.push({shape:"disc",x,y,r:radius,t,d,gateBeat:beat});
  };
  for(const side of [-72,72])for(const along of [-22,22])add(along,side,.10,.26,0);
  for(const side of [-38,38])for(const along of [-22,22])add(along,side,.42,.26,1);
  for(const along of [-30,0,30])add(along,0,.76,duration-.76,2,along===0?r+3:r);
  if(!zones.some(q=>q.gateBeat===2&&q.x===target.x&&q.y===target.y))return null;
  // Guarantee a legal walking exit before any shot lands. At cramped wall /
  // arena edges retain the old pattern, rather than inventing an unavoidable hit.
  const step=Math.min(108,Math.max(0,target.speed||0)*(1.30-(e.phase-1)*.04));
  const safe=(angle)=>{
   const x=target.x+Math.cos(angle)*step,y=target.y+Math.sin(angle)*step;
   return Math.hypot(x-ar.x,y-ar.y)<=ar.radius-13&&Math.hypot(x-e.x,y-e.y)>=43&&!LocationGeometry.blocked(4,x,y,12)&&!LocationGeometry.firstBlock(4,target.x,target.y,x-target.x,y-target.y,12)&&!zones.some(q=>Math.hypot(x-q.x,y-q.y)<q.r+8);
  };
  if(!Array.from({length:16},(_,i)=>a+i*Math.PI/8).some(safe))return null;
  return zones;
 }
 function layout(origin){
  const cellX=Math.floor(origin.x/800),cellY=Math.floor(origin.y/800),list=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const cell=LocationGeometry.cell(4,cellX+dx,cellY+dy),gate=cell.objects.find(o=>o.kind==="fortGate"),banner=cell.objects.find(o=>o.kind==="fortBanner"),walls=cell.blocks.filter(o=>o.kind==="fortWall").sort((a,b)=>a.x-b.x);
   if(!gate||!banner||walls.length!==2)continue;
   const center=gate.x+gate.w/2,y=gate.y,entry={x:center,y:y+gate.h+70},flag={x:banner.x+banner.w/2,y:banner.y+banner.h/2};
   const front=[entry,{x:center,y:y+19},{x:center,y:y-42},flag];
   const flank=[entry,{x:walls[0].x-35,y:entry.y},{x:walls[0].x-35,y:y-46},{x:center,y:y-46},flag];
   const defenders=[{x:center,y:y-42,type:25,role:"commander"},{x:gate.x-25,y:y-30,type:26,role:"arbalest"},{x:center+24,y:y-65,type:28,role:"banner"}];
   const clear=path=>path.every((q,i)=>!LocationGeometry.blocked(4,q.x,q.y,12)&&(!i||!LocationGeometry.firstBlock(4,path[i-1].x,path[i-1].y,q.x-path[i-1].x,q.y-path[i-1].y,12)));
   if(!clear(front)||!clear(flank)||defenders.some((d,i)=>LocationGeometry.blocked(4,d.x,d.y,i===0?24:11)))continue;
   list.push({...entry,gate,flag,front,flank,defenders,breached:false,breach:null,capture:0,cap:false,distance:Math.hypot(entry.x-origin.x,entry.y-origin.y)});
  }
  return list.sort((a,b)=>a.distance-b.distance)[0]||null;
 }
 function hold(e){
  const q=typeof sideQuest!=="undefined"?sideQuest:null;
  if(map!==4||q?.phase!=="active"||!q.fortress||q.fortress.breached||!e.fortSiegeRole||e.questId!==q.id)return false;
  return e.fortSiegeRole!=="commander"||dist(e,p)>78;
 }
 function update(q,dt){
  const s=q.fortress;if(!s||q.phase!=="active")return;
  if(!s.breached&&(p.y<s.gate.y-10||q.targets.some(e=>e.fortSiegeRole==="banner"&&e.dead))){
   s.breached=true;s.breach=p.y<s.gate.y-10?(p.x>=s.gate.x-10&&p.x<=s.gate.x+s.gate.w+10?"gate":"flank"):"banner";
   GameEvents.emit("fortress:breach",{path:s.breach,id:q.id});toast("ГАРНИЗОН · СТРОЙ НАРУШЕН");
  }
  if(!q.targets.length||!q.targets.every(e=>e.questKilled)){s.capture=0;return;}
  if(!s.ready){s.ready=true;toast("ГАРНИЗОН ПАЛ · ЗАБЕРИ ЗНАМЯ");GameEvents.emit("fortress:standard-ready",{id:q.id});}
  s.capture=dist(p,s.flag)<24?s.capture+dt:0;
  if(s.capture>=1.2&&!s.cap){s.cap=true;GameEvents.emit("fortress:standard-captured",{id:q.id});}
 }
 function status(q){const s=q.fortress,n=q.targets.filter(e=>e.questKilled).length;return s.ready?"ЗНАМЯ · "+Math.min(1.2,s.capture).toFixed(1)+"/1.2 с":"ГАРНИЗОН "+n+"/3 · "+(s.breached?"СТРОЙ НАРУШЕН":"ВОРОТА / ОБХОД");}
 function markers(q){
  if(q?.phase!=="active"||!q.fortress)return [];
  const s=q.fortress;
  if(s.ready)return [{...s.flag,color:"#efc17d",symbol:"⚑",name:"Забрать знамя",track:true}];
  if(s.breached)return [{...s.flag,color:"#efc17d",symbol:"⚑",name:"Гарнизон",track:true}];
  return [{...s.front[1],color:"#dd8d73",symbol:"!",name:"Открытые ворота",track:true},{...s.flank[2],color:"#99c3a2",symbol:"↪",name:"Обход за стеной",track:true}];
 }
 function draw(q){
  if(q?.phase!=="active"||!q.fortress)return;
  const s=q.fortress;
  function marker(pt,col,text){
   const x=X(pt.x),y=Y(pt.y);if(x<-100||x>W+100||y<-60||y>H+60)return;
   c.save();c.strokeStyle=col;c.lineWidth=1.5;c.globalAlpha=.78;c.beginPath();c.ellipse(x,y,17,7,0,0,Math.PI*2);c.stroke();
   c.fillStyle=col;c.font="bold 10px sans-serif";c.textAlign="center";c.fillText(text,x,y-18);c.restore();
  }
  if(!s.ready&&!s.breached){marker(s.front[1],"#dd8d73","ВОРОТА");marker(s.flank[2],"#99c3a2","ОБХОД");}
  if(s.ready){
   marker(s.flag,"#efc17d","ЗАБЕРИ ЗНАМЯ");
   const x=X(s.flag.x),y=Y(s.flag.y);c.save();c.strokeStyle="#ffe2ae";c.lineWidth=2.5;
   c.beginPath();c.ellipse(x,y,21,9,0,-Math.PI/2,-Math.PI/2+Math.min(1,s.capture/1.2)*Math.PI*2);c.stroke();c.restore();
  }
 }
 return Object.freeze({clip,physicalKind,fireGates,layout,hold,update,status,markers,draw});
})();
