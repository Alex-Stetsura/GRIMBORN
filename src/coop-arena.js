/* Deterministic, bounded, host-authoritative combat scene. No campaign/save dependency. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.GrimbornCoopArena=api;})(typeof globalThis==="object"?globalThis:this,function(){
 "use strict";
 const SIZE=Object.freeze({width:640,height:400,radius:14});
 const TICK_HZ=30,MAX_TICKS=18000,MAX_ENEMIES=12;
 const WAVE_TOTALS=Object.freeze([10,26,48]),TOTAL=WAVE_TOTALS[2],MAX_HP=100,REVIVE_TICKS=75;
 const OBSTACLES=Object.freeze([{x:172,y:110,r:25},{x:468,y:110,r:25},{x:172,y:298,r:25},{x:468,y:298,r:25}].map(Object.freeze));
 const SPAWNS=Object.freeze([{x:36,y:44},{x:320,y:32},{x:604,y:44},{x:604,y:200},{x:604,y:356},{x:320,y:368},{x:36,y:356},{x:36,y:200}].map(Object.freeze));
 const KINDS=Object.freeze([
  Object.freeze({name:"Упырь",hp:30,r:10,speed:2,dmg:8,cool:24}),
  Object.freeze({name:"Тень",hp:22,r:9,speed:3,dmg:6,cool:21}),
  Object.freeze({name:"Древний страж",hp:58,r:15,speed:2,dmg:14,cool:30})
 ]);
 const WEAPONS=Object.freeze([Object.freeze({range:65,damage:20,cool:18}),Object.freeze({range:104,damage:16,cool:20})]);
 const DIRS=Object.freeze([[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]);
 const PHASES=Object.freeze(["fight","rest","won","lost"]);
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const exact=(value,keys)=>value!==null&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(value,k));
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
 const noInput=()=>({x:0,y:0});
 const moveOk=v=>exact(v,["x","y"])&&int(v.x,-1,1)&&int(v.y,-1,1);
 const alive=p=>p.hp>0;
 const pointOk=(p,r)=>int(p.x,r,SIZE.width-r)&&int(p.y,r,SIZE.height-r);
 function player(x,y){return {x,y,hp:MAX_HP,cool:0,attack:0,aimX:x,aimY:y,inv:0,revive:0};}
 function makeWorld(){return {tick:0,wave:1,phase:"fight",waveTick:0,spawned:0,killed:0,host:player(275,200),guest:player(365,200),enemies:[]};}
 const playerOk=p=>exact(p,["x","y","hp","cool","attack","aimX","aimY","inv","revive"])&&pointOk(p,SIZE.radius)&&int(p.hp,0,MAX_HP)&&int(p.cool,0,20)&&int(p.attack,0,7)&&int(p.aimX,0,SIZE.width)&&int(p.aimY,0,SIZE.height)&&int(p.inv,0,60)&&int(p.revive,0,REVIVE_TICKS);
 function enemyOk(e){return exact(e,["id","kind","x","y","hp","cool","hit"])&&int(e.id,1,TOTAL)&&int(e.kind,0,KINDS.length-1)&&pointOk(e,KINDS[e.kind].r)&&int(e.hp,1,KINDS[e.kind].hp)&&int(e.cool,0,KINDS[e.kind].cool)&&int(e.hit,0,5);}
 function worldOk(w){
  if(!exact(w,["tick","wave","phase","waveTick","spawned","killed","host","guest","enemies"])||!int(w.tick,0,MAX_TICKS)||!int(w.wave,1,3)||!PHASES.includes(w.phase)||!int(w.waveTick,0,w.tick)||!int(w.spawned,0,WAVE_TOTALS[w.wave-1])||!int(w.killed,0,w.spawned)||!playerOk(w.host)||!playerOk(w.guest)||!Array.isArray(w.enemies)||w.enemies.length>MAX_ENEMIES||w.enemies.length!==w.spawned-w.killed)return false;
  if(w.wave>1&&w.killed<WAVE_TOTALS[w.wave-2])return false;
  if(w.phase==="won"&&(w.killed!==TOTAL||w.wave!==3))return false;
  if(w.phase==="rest"&&(w.wave===3||w.killed!==WAVE_TOTALS[w.wave-1]))return false;
  if(w.phase==="lost"&&w.tick<MAX_TICKS&&(alive(w.host)||alive(w.guest)))return false;
  const ids=new Set();
  for(const e of w.enemies){if(!enemyOk(e)||ids.has(e.id)||e.id>w.spawned)return false;ids.add(e.id);}
  return true;
 }
 function blocked(x,y,r){return OBSTACLES.some(o=>(o.x-x)**2+(o.y-y)**2<(o.r+r)**2);}
 function clearPath(a,b,r=0){const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
  return !OBSTACLES.some(o=>{const t=len?clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/len,0,1):0;return (a.x+dx*t-o.x)**2+(a.y+dy*t-o.y)**2<(o.r+r)**2;});}
 function moved(p,input,speed,r){
  const step=input.x&&input.y?Math.max(1,Math.floor(speed*0.72)):speed;
  const x=clamp(p.x+input.x*step,r,SIZE.width-r),y=clamp(p.y+input.y*step,r,SIZE.height-r);
  let nx=p.x,ny=p.y;
  if(!blocked(x,ny,r))nx=x;
  if(!blocked(nx,y,r))ny=y;
  return {x:nx,y:ny};
 }
 const navCache=new Map();
 function navGraph(r){
  if(navCache.has(r))return navCache.get(r);
  const points=[];
  for(const o of OBSTACLES)for(let k=0;k<8;k++){
   const a=k*Math.PI/4,d=o.r+r+9,q={x:Math.round(o.x+Math.cos(a)*d),y:Math.round(o.y+Math.sin(a)*d)};
   if(pointOk(q,r)&&!blocked(q.x,q.y,r))points.push(q);
  }
  const graph=points.map((a,i)=>points.map((b,j)=>i!==j&&clearPath(a,b,r)?Math.sqrt(dist2(a,b)):Infinity));
  const result={points,graph};navCache.set(r,result);return result;
 }
 function routeTarget(p,target,r){
  // A larger monster may pursue a hero whose centre is legal only for the smaller hero radius.
  for(const o of OBSTACLES){const dx=target.x-o.x,dy=target.y-o.y,d=Math.sqrt(dx*dx+dy*dy),safe=o.r+r+1;
   if(d<safe){target={x:Math.round(o.x+(dx||1)*safe/Math.max(1,d)),y:Math.round(o.y+dy*safe/Math.max(1,d))};}
  }
  if(clearPath(p,target,r))return target;
  // A tiny static visibility graph around the columns prevents local-minimum stalls.
  const {points,graph}=navGraph(r),n=points.length,dist=Array(n).fill(Infinity),first=Array(n).fill(-1),seen=new Set();
  for(let i=0;i<n;i++)if(clearPath(p,points[i],r)){dist[i]=Math.sqrt(dist2(p,points[i]));first[i]=i;}
  let best=-1,bestCost=Infinity;
  for(let round=0;round<n;round++){
   let i=-1;for(let j=0;j<n;j++)if(!seen.has(j)&&(i<0||dist[j]<dist[i]))i=j;
   if(i<0||!Number.isFinite(dist[i])||dist[i]>=bestCost)break;
   seen.add(i);
   if(clearPath(points[i],target,r)){
    const c=dist[i]+Math.sqrt(dist2(points[i],target));if(c<bestCost){bestCost=c;best=first[i];}
   }
   for(let j=0;j<n;j++)if(!seen.has(j)){const c=dist[i]+graph[i][j];if(c<dist[j]){dist[j]=c;first[j]=first[i];}}
  }
  return best<0?target:points[best];
 }
 function steer(p,target,speed,r,others=[],identity=0){
  // Deterministic local steering: favour progress, avoid blocked columns and enemy crowding.
  target=routeTarget(p,target,r);
  let best={x:p.x,y:p.y},score=Infinity;
  for(let n=0;n<DIRS.length;n++){
   const [x,y]=DIRS[(n+identity)%DIRS.length],q=moved(p,{x,y},speed,r);
   if(q.x===p.x&&q.y===p.y)continue;
   let cost=dist2(q,target);
   for(const e of others){if(e.id!==identity){const sep=r+KINDS[e.kind].r-3,d=dist2(q,e);if(d<sep*sep)cost+=(sep*sep-d)*8;}}
   if(cost<score){score=cost;best=q;}
  }
  return best;
 }
 function nearestEnemy(p,enemies,range){
  let found=null,d=range*range;
  for(const e of enemies){const nd=dist2(p,e);if(nd<=d&&clearPath(p,e)){if(nd<d||!found||e.id<found.id){found=e;d=nd;}}}
  return found;
 }
 function autoAttack(p,index,enemies){
  if(!alive(p)||p.cool>0)return;
  const w=WEAPONS[index],e=nearestEnemy(p,enemies,w.range+SIZE.radius/2);
  if(!e)return;
  e.hp-=w.damage;e.hit=5;p.cool=w.cool;p.attack=7;p.aimX=e.x;p.aimY=e.y;
 }
 function spawnAt(id,wave,players,enemies){
  // Try fixed points in seeded order. Do not spawn on a hero or another monster.
  for(let k=0;k<SPAWNS.length;k++){
   const s=SPAWNS[(id*3+k)%SPAWNS.length];
   if(players.some(p=>alive(p)&&dist2(s,p)<88**2)||enemies.some(e=>dist2(s,e)<34**2))continue;
   const kind=wave>=2&&id%5===0?2:(id+wave)%3===0?1:0;
   return {id,kind,x:s.x,y:s.y,hp:KINDS[kind].hp,cool:0,hit:0};
  }
  return null;
 }
 function revive(downed,helper){
  if(alive(downed))return;
  if(!alive(helper)||dist2(downed,helper)>48**2){downed.revive=0;return;}
  if(++downed.revive>=REVIVE_TICKS){downed.hp=45;downed.inv=60;downed.revive=0;}
 }
 function stepWorld(w,hostInput,guestInput){
  if(!moveOk(hostInput)||!moveOk(guestInput))throw Error("Invalid input.");
  if(w.phase==="won"||w.phase==="lost")return w;
  const host={...w.host},guest={...w.guest},players=[host,guest],inputs=[hostInput,guestInput];
  const out={...w,tick:w.tick+1,waveTick:w.waveTick+1,host,guest,enemies:w.enemies.map(e=>({...e}))};
  for(let i=0;i<2;i++){
   const p=players[i];p.cool=Math.max(0,p.cool-1);p.attack=Math.max(0,p.attack-1);p.inv=Math.max(0,p.inv-1);
   if(alive(p))Object.assign(p,moved(p,inputs[i],i===0?4:5,SIZE.radius));
  }
  let enemies=out.enemies;
  for(const e of enemies){e.cool=Math.max(0,e.cool-1);e.hit=Math.max(0,e.hit-1);}
  if(out.phase==="fight"){
   const goal=WAVE_TOTALS[out.wave-1];
   if(out.spawned<goal&&enemies.length<MAX_ENEMIES&&(out.waveTick===24||out.waveTick%(16-out.wave*2)===0)){
    const e=spawnAt(out.spawned+1,out.wave,players,enemies);
    if(e){enemies.push(e);out.spawned++;}
   }
   for(let i=0;i<2;i++)autoAttack(players[i],i,enemies.filter(e=>e.hp>0));
   enemies=out.enemies=enemies.filter(e=>e.hp>0);
   out.killed=out.spawned-enemies.length;
   for(const e of enemies){
    const live=players.filter(alive).sort((a,b)=>dist2(e,a)-dist2(e,b));
    if(!live.length)break;
    const target=live[0],spec=KINDS[e.kind],touch=spec.r+SIZE.radius+3;
    if(dist2(e,target)>touch*touch)Object.assign(e,steer(e,target,spec.speed,spec.r,enemies,e.id));
    if(e.cool===0&&dist2(e,target)<=touch*touch&&clearPath(e,target)){
     e.cool=spec.cool;
     if(!target.inv){target.hp=Math.max(0,target.hp-spec.dmg);target.inv=12;if(!alive(target)){target.revive=0;target.attack=0;}}
    }
   }
   if(out.killed===goal){out.phase=out.wave===3?"won":"rest";out.waveTick=0;}
  }else if(out.phase==="rest"&&out.waveTick>=90){
   out.wave++;out.phase="fight";out.waveTick=0;
   for(const p of players)if(alive(p))p.hp=Math.min(MAX_HP,p.hp+15);
  }
  revive(host,guest);revive(guest,host);
  if(!alive(host)&&!alive(guest)||out.tick>=MAX_TICKS&&out.phase!=="won")out.phase="lost";
  return out;
 }
 function practiceIntent(world){
  const p=world.guest,h=world.host;
  if(!alive(p))return noInput();
  // Practice companion uses the identical movement/auto-attack rules, not a second authority.
  const target=!alive(h)?h:dist2(p,h)>78**2?h:null;
  if(target){
   if(!alive(h)&&dist2(p,h)<=38**2)return noInput();
   const q=steer(p,target,5,SIZE.radius,[],0);
   return {x:Math.sign(q.x-p.x),y:Math.sign(q.y-p.y)};
  }
  const threat=nearestEnemy(p,world.enemies,47);
  if(threat)return {x:Math.sign(p.x-threat.x),y:Math.sign(p.y-threat.y)};
  return noInput();
 }
 class Authority{
  constructor(){this.world=makeWorld();this.remote=noInput();this.lastRemote=-Infinity;}
  receive(input){if(!moveOk(input))return false;this.remote={x:input.x,y:input.y};this.lastRemote=this.world.tick;return true;}
  step(local){const remote=this.world.tick-this.lastRemote<18?this.remote:noInput();this.world=stepWorld(this.world,local,remote);return this.world;}
 }
 return Object.freeze({SIZE,TICK_HZ,MAX_TICKS,MAX_ENEMIES,MAX_HP,REVIVE_TICKS,OBSTACLES,SPAWNS,KINDS,WEAPONS,WAVE_TOTALS,TOTAL,makeWorld,moveOk,worldOk,stepWorld,practiceIntent,Authority});
});
