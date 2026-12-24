// One run-local familiar. Ground-space flight coordinates also drive its renderer.
// No extra casts, independent damage multiplier, RNG, projectiles or lingering zones.
const DragonCompanion=(()=>{
 const OUT=.34,HOLD=.55,BACK=.36,STRIKE=.13;
 let flight=null,flash=0,aim=0;
 const clamp01=n=>Math.max(0,Math.min(1,n));
 const lerp=(a,b,u)=>a+(b-a)*u;
 function orbit(){const a=time*1.8;return {x:p.x+Math.cos(a)*35,y:p.y+Math.sin(a)*25,angle:Math.atan2(Math.cos(a)*25,-Math.sin(a)*35)};}
 function reset(){flight=null;flash=0;aim=0;}
 function visible(a,b){return !LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,0);}
 function vulnerable(e){return !e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead);}
 function view(){
  if(!p?.dragon||state==="menu"||state==="over")return null;
  const rank=Math.min(5,p.dragon),evolved=isWeaponEvolved("dragon"),o=orbit();
  if(!flight)return {...o,angle:flash>0?aim:o.angle,rank,evolved,phase:"orbit",progress:0,targetX:o.x,targetY:o.y,radius:0,attack:clamp01(flash/.24),altitude:12};
  const f=flight,phase=f.t<OUT?"outbound":f.t<OUT+HOLD?"breath":"return";
  const progress=phase==="outbound"?clamp01(f.t/OUT):phase==="breath"?clamp01((f.t-OUT)/HOLD):clamp01((f.t-OUT-HOLD)/BACK);
  const x=phase==="outbound"?lerp(f.x,f.tx,progress):phase==="breath"?f.tx:lerp(f.tx,o.x,progress);
  const y=phase==="outbound"?lerp(f.y,f.ty,progress):phase==="breath"?f.ty:lerp(f.ty,o.y,progress);
  const angle=phase==="return"?Math.atan2(o.y-f.ty,o.x-f.tx):f.angle;
  const altitude=phase==="outbound"?12+Math.sin(Math.PI*progress)*19:phase==="breath"?12:12+Math.sin(Math.PI*progress)*19;
  return {x,y,angle,rank,evolved,phase,progress,targetX:f.tx,targetY:f.ty,radius:f.radius,attack:phase==="breath"?clamp01((HOLD-(f.t-OUT))/.18):0,altitude};
 }
 function strike(f){
  // Damage budget at rank 5: previously up to 2 × 2 × 1.3832 damage,
  // now a single locked ground explosion: 2.25 primary + ≤4 × .75 = 5.25.
  const center={x:f.tx,y:f.ty};
  const victims=enemies.filter(e=>vulnerable(e)&&Math.hypot(e.x-f.tx,e.y-f.ty)<=f.radius&&visible(center,e))
   .sort((a,b)=>Math.hypot(a.x-f.tx,a.y-f.ty)-Math.hypot(b.x-f.tx,b.y-f.ty)).slice(0,5);
  for(let i=0;i<victims.length;i++)hit(victims[i],f.damage*(i===0?2.25:.75),"dragon",{evolution:true});
 }
 function update(dt){
  if(!p.dragon){reset();return;}
  flash=Math.max(0,flash-dt);
  if(!flight)return;
  if(flight.map!==map||Math.hypot(p.x-flight.tx,p.y-flight.ty)>p.range+240){reset();return;}
  flight.t+=dt;
  if(!flight.struck&&flight.t>=OUT+STRIKE){flight.struck=true;strike(flight);}
  if(flight.t>=OUT+HOLD+BACK)flight=null;
 }
 function fire(){
  if(!p.dragon||flight)return false;
  const evo=isWeaponEvolved("dragon"),o=orbit(),origin={x:o.x,y:o.y};
  let target=autoTarget();
  if(evo){
   // Same autoattack range; don't dive through a wall or target an invulnerable ghost.
   let best=Infinity;target=null;
   for(const e of enemies){
    const dist=Math.hypot(e.x-p.x,e.y-p.y);
    if(dist>=p.range||dist>=best||!vulnerable(e)||LocationGeometry.blocked(map,e.x,e.y,0)||!visible(p,e))continue;
    target=e;best=dist;
   }
  }
  if(!target)return false;
  aim=aimAngle(target,origin);flash=.24;
  if(!evo){
   addShot({x:origin.x,y:origin.y,vx:Math.cos(aim)*210,vy:Math.sin(aim)*210,life:1.5,damage:p.damage*.65*(1+p.dragon*.18),pierce:1,hitTargets:[],kind:"dragon",evolution:false});
  }else{
   // Lock the ground point now; moving opponents can leave the burn area.
   flight={map,x:o.x,y:o.y,tx:target.x,ty:target.y,angle:aim,t:0,struck:false,radius:Math.min(100,weaponRadius(65)),damage:p.damage};
  }
  p.dragonCD=Math.max(.8,2.8-p.dragon*.22);
  castCue("dragon",target,false,{origin,angle:aim,evolution:evo,radius:flight?.radius});
  return true;
 }
 GameEvents.on("run:beforeStart",reset);
 return Object.freeze({view,update,fire,reset,exchange(next){const old={flight,flash,aim};flight=next?.flight||null;flash=next?.flash||0;aim=next?.aim||0;return old;}});
})();
