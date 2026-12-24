// Original GRIMBORN renderer adapted to a read-only authoritative room snapshot.
// Requires coop-native-render-globals, events, location geometry/visuals,
// map-enemy-visuals, guardian-visuals, renderer, graphics, terrain,
// light-atlas, weather, visual-polish (all original unchanged).
window.GrimbornCoopVisuals=(()=>{
 "use strict";
 const colors=["#a45b35","#884db2","#42845e","#9d3e62","#d56b35","#588b72","#9264bf","#518fc2","#688d59","#aa855c"];
 const names=["Варвар","Некромант","Охотница","Морбиус","Берсерк","Проклятый рыцарь","Ведьма","Заклинатель","Арахнид","Глашатай"];
 const SOFT=["#b8a484","#b9a2c6"],DANGER="#d46350";
 const visible=(x,y,r=72)=>x>-r&&y>-r&&x<W+r&&y<H+r;
 const num=(v,f=0)=>Number.isFinite(v)?v:f;
 const cap=(v,l,h)=>Math.max(l,Math.min(h,v));
 const direction=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);
 const vec=(x,y,fx=1,fy=0)=>{let r=Math.hypot(x,y);return r>.01?[x/r,y/r]:[fx,fy];};
 const caches=new WeakMap();
 function canvasState(canvas){
  let s=caches.get(canvas);
  if(!s){s={camera:null,poses:[{},{}],enemies:new Map(),corpses:[],lastTick:-1,map:-1,dark:document.createElement("canvas"),lastZoom:0};caches.set(canvas,s);}
  return s;
 }
 function snapshotEnemy(s,e,worldTick){
  const key=e.id??`${e.type}:${e.x}:${e.y}`;
  let old=s.enemies.get(key);
  if(!old){old={};s.enemies.set(key,old);}
  const seen=old._seen,prevX=old.x,prevY=old.y,prevHP=old.hp;
  Object.assign(old,e);
  old._seen=worldTick;
  if(seen!==worldTick){
   if(Number.isFinite(prevHP)&&prevHP>e.hp)old._hitAt=anim;
   if(Number.isFinite(prevX)&&Math.hypot(e.x-prevX,e.y-prevY)>.02){const [dx,dy]=vec(e.x-prevX,e.y-prevY);old.dir=direction(dx,dy);}
  }
  if(num(old._hitAt,-10)+.11>anim)old.hit=Math.max(.1,num(e.hit));
  old.attackAnim=num(e.attackAnim,num(e.attack));
  if(e.warn&&e.type===8&&!e.big){old.slamWarn=e.warn;old.slamX=num(e.aimX,e.x);old.slamY=num(e.aimY,e.y);}
  return old;
 }
 function heroPose(cache,h,i,tick){
  let q=cache.poses[i];
  const dx=num(h.dx),dy=num(h.dy);
  const move=vec(dx,dy,q.dx??1,q.dy??0);const ax=num(h.aimX,h.x)-h.x,ay=num(h.aimY,h.y)-h.y;
  const aim=vec(ax,ay,...move);
  if(q.tick!==tick){
   if(num(h.attack)>0&&(q.attackVal==null||num(h.attack)>q.attackVal+.01||q.attackVal<=0))q.attackAt=anim;
   q.moving=h.moving===undefined?(Number.isFinite(q.x)&&Math.hypot(h.x-q.x,h.y-q.y)>.03||Math.hypot(dx,dy)>.1):!!h.moving;
   if(num(h.dashTime,num(h.dashActive,num(h.burst)))>0){const points=(q.trail||[]).filter(v=>anim-v.born<.40);points.push({x:h.x,y:h.y,born:anim,direction:direction(...move),frame:Math.floor(anim*36)%6});q.trail=points.slice(-7);}
   else{if(q.dashing)q.dashEnd=anim;q.trail=(q.trail||[]).filter(v=>anim-v.born<.4);}q.dashing=num(h.dashTime,num(h.dashActive,num(h.burst)))>0;
   Object.assign(q,{tick,x:h.x,y:h.y,dx:move[0],dy:move[1],attackVal:num(h.attack)});
  }
  const attackProgress=num(h.attack)>0?cap(1-h.attack/.30,0,.99):-1;
  const dashVisual=q.trail?.length?{kind:h.hero,born:q.trail[0].born,end:q.dashing?-1:num(q.dashEnd,anim),active:q.dashing,dx:move[0],dy:move[1],direction:direction(...move),points:q.trail}:null;
  const facing=attackProgress>=0?aim:move;return {moving:q.moving,dx:facing[0],dy:facing[1],direction:direction(...facing),attackDX:aim[0],attackDY:aim[1],attackProgress,webVisual:-1,dashVisual};
 }
 function bar(x,y,hp,max,width,color){
  const f=cap(num(hp)/Math.max(1,num(max,1)),0,1);
  c.save();c.fillStyle="#16101a";c.fillRect(Math.round(x-width/2-1),Math.round(y-1),width+2,5);
  c.fillStyle="#392330";c.fillRect(Math.round(x-width/2),Math.round(y),width,3);
  c.fillStyle=color;c.fillRect(Math.round(x-width/2),Math.round(y),Math.round(width*f),3);c.restore();
 }
 function label(x,y,t,col="#e8dcc5",size=8){
  c.save();c.textAlign="center";c.font=`bold ${size}px system-ui, sans-serif`;c.lineWidth=2;c.strokeStyle="#15101c";c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);c.restore();
 }
 function circleWorld(hx,hy,r,col,alpha,w=1){
  const x=X(hx),y=Y(hy);if(!visible(x,y,r+32))return;
  c.save();c.fillStyle=col;c.strokeStyle=col;c.globalAlpha=alpha*.24;c.beginPath();c.ellipse(x,y,r,r*.72,0,0,Math.PI*2);c.fill();c.globalAlpha=alpha;c.lineWidth=w;c.setLineDash([4,3]);c.stroke();c.restore();
 }
 function hazard(h){
  if(!Number.isFinite(h.x)||!Number.isFinite(h.y))return;
  const col=h.color||h.col||(["acid","poison","spore","heal"].includes(h.kind)?"#a4d76d":h.kind==="beam"?"#96dcdd":h.kind==="web"?"#d4cadd":DANGER);
  const r=cap(num(h.r,num(h.radius,28)),3,280),warn=num(h.warn),alpha=warn>0?.68+.16*Math.sin(anim*18):.66;
  if(h.shape==="strip"||["beam","charge","aim"].includes(h.kind)&&Number.isFinite(h.tx)){
   const a=num(h.a,Math.atan2(num(h.ty,h.y)-h.y,num(h.tx,h.x)-h.x)),len=cap(num(h.len,Math.hypot(num(h.tx,h.x)-h.x,num(h.ty,h.y)-h.y)),1,600);
   c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.translate(h.x,h.y);c.rotate(a);c.fillStyle=col;c.strokeStyle=col;c.globalAlpha=.22;c.fillRect(0,-r,len,r*2);c.globalAlpha=alpha;c.setLineDash([5,3]);c.strokeRect(0,-r,len,r*2);c.restore();
  }else if(h.kind==="acid"||h.kind==="poison"){
   // Native acid trail paint, via exact renderer input fields.
   AcidTrails=[{x:h.x,y:h.y,radius:r,life:Math.max(.35,num(h.life,.5))}];drawMapHazards();AcidTrails=[];
  }else circleWorld(h.x,h.y,r,col,alpha,1.3);
 }
 function drawEnemy(cache,e,world,mapId){
  const x=X(e.x),y=Y(e.y);if(!visible(x,y,e.big?160:65))return;
  const native=snapshotEnemy(cache,e,world.tick);
  p={...world.host,x:cache.camera.x,y:cache.camera.y};
  const isFinal=!!(e.finalGuardian||e.guardianId);
  if(native.warn>0&&native.specialZones?.length)bossSpecialShape(native,.8);
  else if(native.specialActive>0&&native.specialZones?.length)bossSpecialShape(native,.85,true);
  // Translate server cast timers to exact native sprite action fields;
  // the actual server hazards above already draw authoritative geometry.
  if(native.type===5){native.shootWarn=native.warn;native.shootCD=native.attackAnim>0?3:0;native.shotTX=native.tx;native.shotTY=native.ty;}
  else if(native.type>=13&&native.type<=18){native.caveWarn=native.warn;native.caveAngle=Math.atan2(num(native.ty,native.y)-native.y,num(native.tx,native.x)-native.x);}
  if(native.type===20&&native.attackKind==="heal"&&native.warn>0){
   native.caveHealWarn=native.warn;native.caveHealWarnMax=1.15;
   native.caveHealTarget=(world.enemies||[]).find(q=>q.id!==native.id&&dist(q,{x:native.tx,y:native.ty})<18);
   drawCaveHealerChannel(native);
  }else if(native.type===20){native.caveHealWarn=0;native.caveHealTarget=null;}

  c.save();c.globalAlpha=native.ghostPhase>0?.22:native.hit>0?.65:e.type===1?.7:1;
  if(isFinal){
   const boss={...native,guardianId:mapId===0?"forest":"cave",finalGuardian:true,type:mapId===1?8:native.type};
   // Keep WeakMap key identity for native boss pose samples.
   Object.assign(native,boss);drawFinalGuardian(native,x,y);
  }else if((e.type>=13&&e.type<=18)||e.type===20)drawCaveCreature(native,x,y);
  else if(e.type>=8&&e.type<=12)drawMapCreature(native,x,y);
  else GraphicsPacks.actor(x,y,e.type,enemyColors[e.type]||"#9e453c",e.big?2.2:1,native);
  c.restore();
  if(e.big){glow(x,y-35,65,mapId===0?"#a9a16d":"#82c397");bar(x,y-(isFinal?113:68),e.hp,e.max,52,"#cf6759");label(x,y-(isFinal?120:75),e.bossTitle||e.name||"ХРАНИТЕЛЬ","#e6bd91",8);}
  else if(e.hp<e.max)bar(x,y-43,e.hp,e.max,22,"#cc6055");
 }
 function drawHero(cache,h,i,role,world){
  const x=X(h.x),y=Y(h.y);hero=cap(h.hero|0,0,9);
  const local=(role==="guest"?i===1:i===0);
  if(h.hp<=0){
   const sprite=GraphicsPacks.heroSprite(hero,0,0,-1);
   c.save();c.globalAlpha=.7;c.translate(x,y);c.rotate(-Math.PI/2);c.drawImage(sprite,-14,-13,28,28);c.restore();
   circleWorld(h.x,h.y,38,"#bca57b",.48);label(x,y-18,"ПАЛ · ПОМОГИ","#e5bd91",9);return;
  }
  const pose=heroPose(cache,h,i,world.tick);
  coopAnimPose=pose;p={...h,x:cache.camera.x,y:cache.camera.y,burst:num(h.dashTime,num(h.burst))};
  // Original hero draw includes the model, unique directional attack pose
  // and class-specific attack effect. Add only a discreet team indicator.
  c.save();c.globalAlpha=1;c.strokeStyle=local?"#f1d596":"#a0b7dc";c.globalAlpha=.9;c.lineWidth=1.5;
  c.beginPath();c.ellipse(x,y+3,17,7,0,0,Math.PI*2);c.stroke();c.restore();
  GraphicsPacks.actor(x,y,-1,colors[hero],1);
  glow(x,y-12,local?69:58,local?"#d4b77a":"#9dadd5");
  if(h.inv>0){c.save();c.strokeStyle="#d8cda8";c.globalAlpha=.65;c.beginPath();c.ellipse(x,y-8,20,16,0,0,Math.PI*2);c.stroke();c.restore();}
  bar(x,y-45,h.hp,h.max,30,local?"#bba46d":"#9fa9d8");
  label(x,y-50,local?"ВЫ":"СОЮЗНИК",local?"#ffe3a2":"#d7e3ff",9);
 }
 function drawTether(world,opts){
  const a=world.host,b=world.guest,max=num(opts.tether,num(world.tether,300)),delta=dist(a,b);
  if(delta<max*.75)return;
  c.save();c.strokeStyle="#d8bc87";c.lineWidth=1;c.globalAlpha=cap((delta/max-.72)*1.5,.15,.65);c.setLineDash([3,5]);c.beginPath();c.moveTo(X(a.x),Y(a.y)+5);c.lineTo(X(b.x),Y(b.y)+5);c.stroke();c.restore();
  label((X(a.x)+X(b.x))/2,(Y(a.y)+Y(b.y))/2+18,"ДЕРЖИТЕСЬ ВМЕСТЕ","#d8bc87",8);
 }
 function draw(canvas,w,role="host",opts={}){
  if(!canvas||!w?.host||!w?.guest)return false;
  const cache=canvasState(canvas),bounds=canvas.getBoundingClientRect?.(),cssW=Math.max(150,num(opts.width,bounds?.width||canvas.width||390)),cssH=Math.max(120,num(opts.height,bounds?.height||canvas.height||420));
  // Original game pixels are large at close range. At maximum co-op
  // spacing zoom out just enough to keep both heroes and their health visible.
  const dx=Math.abs(w.host.x-w.guest.x),dy=Math.abs(w.host.y-w.guest.y)*.72;
  const zoom=cap(Math.min(2,cssW/Math.max(200,dx+104),cssH/Math.max(160,dy+132)),.70,2);
  const logicalW=Math.max(160,Math.ceil(cssW/zoom)),logicalH=Math.max(130,Math.ceil(cssH/zoom));
  const renderKey=`${w.tick}:${w.map}:${role}:${logicalW}:${logicalH}:${opts.graphics||"medium"}`;
  if(cache.renderKey===renderKey)return true;cache.renderKey=renderKey;
  if(canvas.width!==logicalW||canvas.height!==logicalH){canvas.width=logicalW;canvas.height=logicalH;}
  W=logicalW;H=logicalH;c=canvas.getContext("2d");if(!c)return false;
  if(cache.dark.width!==W||cache.dark.height!==H){cache.dark.width=W;cache.dark.height=H;}
  dark=cache.dark;d=dark.getContext("2d");
  c.imageSmoothingEnabled=false;canvas.style&&(canvas.style.imageRendering="pixelated");
  map=w.map===1?1:0;time=num(w.tick)/30;
  // Animation time is synchronized with authoritative ticks (no timer or RNG).
  anim=time;state="play";lights.length=0;
  if(cache.map!==map||w.tick<cache.lastTick){cache.map=map;cache.enemies.clear();cache.poses=[{},{}];cache.corpses=[];cache.camera=null;WeatherState.reset(map,0x743ab1+map);}
  const mx=(w.host.x+w.guest.x)/2,my=(w.host.y+w.guest.y)/2;
  cache.camera={x:mx,y:my};p={x:mx,y:my,hp:1,max:1};
  window.gameSettings.graphics=opts.graphics||"medium";
  // Exact original terrain chunks and landmark footprints.
  world();VisualPolish.ground();
  for(const h of w.hazards||[])hazard(h);
  for(const g of w.gems||[]){if(!g.used)VisualPolish.gem(g,X(g.x),Y(g.y));}
  drawTether(w,opts);
  // Remember disappearance of dead enemies only when consecutive snapshots
  // arrive. No fake damage, XP or kill simulation client-side.
  const incomingEnemies=new Set();
  for(const e of w.enemies||[]){if(e.dead||e.hp<=0)continue;const key=e.id??`${e.type}:${e.x}:${e.y}`;incomingEnemies.add(key);snapshotEnemy(cache,e,w.tick);}
  if(w.tick!==cache.lastTick){
   for(const [key,e] of cache.enemies)if(!incomingEnemies.has(key)){if(visible(X(e.x),Y(e.y),60))cache.corpses.push({...e,born:anim});cache.enemies.delete(key);}
  }
  cache.corpses=cache.corpses.filter(e=>anim-e.born<.55).slice(-20);
  for(const e of cache.corpses){const x=X(e.x),y=Y(e.y),age=anim-e.born;if(!visible(x,y,50))continue;
   c.save();c.globalAlpha=cap(1-age/.55,0,.8);c.fillStyle="#542b32";c.beginPath();c.ellipse(x,y,10+age*7,4+age*2,0,0,Math.PI*2);c.fill();if(e.type<7){const sprite=GraphicsPacks.deathSprite(e.type,!!e.big,e.phase||1);if(sprite)c.drawImage(sprite,x-13,y-17,26,22);}else if((e.type>=13&&e.type<=18)||e.type===20){drawCaveCreature({...e,attackAnim:0},x,y+.6*age,cap(1-age/.55,0,.8),true);}else if(e.type===8||e.type===9){drawMapCreature({...e,attackAnim:0},x,y,false,cap(1-age/.55,0,.8),true);}c.restore();
  }
  const actors=[...(w.enemies||[]).filter(e=>!e.dead&&e.hp>0).map(e=>({e,y:e.y})),{h:w.host,i:0,y:w.host.y},{h:w.guest,i:1,y:w.guest.y}].sort((a,b)=>a.y-b.y);
  for(const a of actors){if(a.e)drawEnemy(cache,a.e,w,map);else drawHero(cache,a.h,a.i,role,w);}
  p={...w.host,x:mx,y:my};
  // Original projectile branches, including original bat/arrow/hex/dual
  // caster silhouettes and actual directions (the server supplies path).
  for(const b of w.shots||[]){if(!visible(X(b.x),Y(b.y),70))continue;
   if(b.owner===-1){
    const x=X(b.x),y=Y(b.y)-10;c.save();c.translate(x,y);c.rotate(Math.atan2(num(b.vy)*.72,num(b.vx,1)));
    if(b.kind==="enemy-arrow"){
     const col="#d99151";line(-16,0,8,0,"#68402c",2.5);line(-15,0,8,0,col,1.4);
     weaponPolygon(c,"#874337",-17,-3,-9,0,-17,3,-13,0);weaponPolygon(c,"#f9dfa6",11,0,5,-3,6,0,5,3);
     c.restore();glow(x,y,12,col);
    }else{
     // Angular stone projectile, distinct from magical bolts.
     c.rotate(anim*12);weaponPolygon(c,"#4d515b",-7,-3,-3,-7,4,-6,8,1,3,7,-5,5);
     weaponPolygon(c,"#9f9e9a",-6,-3,-2,-5,4,-4,5,0,-1,2,-5,1);
     c.restore();glow(x,y,9,"#747b84");
    }
   }else drawWeaponProjectile({...b,kind:b.kind||"magic",vx:num(b.vx,1),vy:num(b.vy)});
  }
  // Original light atlas, the same reusable textures as SOLO.
  if(d&&window.gameSettings.lighting!==false){glow(W/2,H/2,Math.max(W,H)*.38,map===0?"#746f54":"#546d78");lighting();}
  WeatherState.draw(time,map,"air");
  // HUD elements drawn over dim lighting for phone readability.
  cache.lastTick=w.tick;return true;
 }
 function heroIcon(canvas,id){if(!canvas||!Number.isInteger(id)||id<0||id>9)return false;const ctx=canvas.getContext("2d");if(!ctx)return false;const sprite=GraphicsPacks.heroSprite(id,0,0,-1),size=Math.round(Math.min(canvas.width,canvas.height)*.91);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,Math.round((canvas.width-size)/2),Math.round((canvas.height-size)/2),size,size);return true;}
 return Object.freeze({draw,heroIcon,reset(canvas){caches.delete(canvas);},heroNames:names,heroColors:colors});
})();
