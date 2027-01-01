// Actual index/native Canvas, controlled event combat (scripted kills), native
// hero input + enemy updates + geometry. No real-device or organic prevalence claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-refugee-evacuation';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const proof=(z,w,name)=>{z.run('render()');const f=path.join(out,`${w}-${name}.png`);fs.writeFileSync(f,z.nativeGame.toBuffer('image/png'));};
const rows=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 const init=`encounterPlan=null;randomEncounter=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;p.inv=1000;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();gold=30;var dt=1/${hz};var e=null;var waveLog=[],prevSpawn=0,killEnabled=true,foreign=false;var step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);updateRandomEncounter(dt);if(e&&e.spawned!==prevSpawn){waveLog.push({n:e.spawned,at:time-e.start});prevSpawn=e.spawned;}if(killEnabled&&e?.phase==='active')for(const m of e.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9,'normal',foreign?{ownerId:'foreign'}:null);}};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v),old={x:p.x,y:p.y};mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');if(state!=='play'&&state!=='encounter')throw Error('unexpected state '+state);if(state==='encounter')break;if(dist(old,p)<1e-8)throw Error('walk stalled at '+JSON.stringify(old));}mx=my=0;if(loops>=2400)throw Error('walk stalled');};`;
 const finder=`var findWalk=(start,end)=>{const size=35,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const pts=[end];for(let q=s;q;q=q.prev)pts.push(xy(q.i,q.j));return pts.reverse();}for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>100||Math.abs(jj)>100||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}}return null;};var travel=v=>{const route=findWalk(p,v);if(!route)throw Error('no legal path');for(const pt of route){walk(pt);if(state==='encounter')break;}};`;
 function start(z=a,map=0){z.resetSeed();z.run(`main();hero=0;map=${map};level=0;save.campaign.unlocked[map]=true;start();`+init+finder);}
 function offer(z=a,index=0,actual=true){z.run(`forceRandomEncounter(${index});e=randomEncounter;`);if(actual)z.run('travel(e);if(state!=="encounter")idle(.1)');else z.run('p.x=e.x;p.y=e.y;updateRandomEncounter(.01)');assert.equal(z.run('state'),'encounter');}
 function accept(z=a,ans='accept'){assert(z.run(`resolveRandomEncounter(e.id,${JSON.stringify(ans)})`));assert.equal(z.run('state'),'play');}
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,e,time,state,status:encounterStatus(),mark:encounterEventMarker(),waveLog})');
 // All 19 original event paths plus original defense have exact runtime
 // state/render parity after offer/accept. Full original suite runs separately.
 for(let i=0;i<20;i++){
  for(const z of [a,old]){start(z);offer(z,i,false);if(i===16)z.run('p.ritualRank=2');accept(z,i===5?'free':i===16?'well:ritualRank':'accept');z.run('if(e.phase==="active")idle(2);render()');}
  assert.equal(trace(a),trace(old),'state parity index '+i);assert.equal(hash(a.nativeGame),hash(old.nativeGame),'canvas parity index '+i);
 }
 // Genuine complete original defense, same waves and payout. Native proof.
 for(const z of [a,old]){start(z);offer(z);accept(z);z.run('killEnabled=false;idle(.6)');}
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));proof(a,w,'defense');
 for(const z of [a,old])z.run('killEnabled=true;for(let i=0;i<Math.ceil(52/dt)&&e.phase==="active";i++)step()');
 assert.equal(trace(a),trace(old));assert(r('e.phase==="done"&&e.rewarded'));const baseline=r('JSON.stringify({waveLog,result:e.result,count:e.count,deadline:e.deadline-e.start})');
 const layouts=[];
 for(const area of [0,3]){
  start(a,area);offer(a);assert.match(a.get('panel').innerHTML,/ВЫВЕСТИ БЕЖЕНЦЕВ/);assert.match(a.get('panel').innerHTML,/ОБОРОНЯТЬ ЛАГЕРЬ/);accept(a,'evacuate');
  assert(r('e.evacuation&&e.count===20&&e.maxHp===145&&e.deadline-e.start===52&&!LocationGeometry.firstBlock(map,e.origin.x,e.origin.y,e.evacuation.shelter.x-e.origin.x,e.evacuation.shelter.y-e.origin.y,34)'));
  assert(!r('finishRandomEncounter(true)'));assert(!r('resolveRandomEncounter(e.id,"accept")'));
  r('var origin={...e.origin},lane=e.evacuation,initialGold=gold;killEnabled=false;idle(.6)');
  // Native frames before controlled kill: actual civilians, original tents,
  // and a valid new shelter, no fixture damage glyphs.
  proof(a,w,`evacuation-map${area}-moving`);
  r('killEnabled=true;var retreat=null;for(let i=0;i<16&&!retreat;i++){const a=i*Math.PI/8,t={x:origin.x+Math.cos(a)*125,y:origin.y+Math.sin(a)*125};if(dist(t,lane.shelter)<dist(origin,lane.shelter)||LocationGeometry.blocked(map,t.x,t.y,12)||!findWalk(p,t))continue;retreat=t;}if(!retreat)throw Error("no legal retreat");travel(retreat);idle(.2);');
  assert(r('dist(p,e)>=76&&e.phase==="active"&&!e.visualMoving'));const pausePos=r('JSON.stringify({x:e.x,y:e.y})');r('idle(1)');assert.equal(r('JSON.stringify({x:e.x,y:e.y})'),pausePos);
  // Defeat waves with actual ownership before marching the rest of the route.
  // This cannot complete or claim a reward while the people are left behind.
  r('for(let i=0;i<Math.ceil(23/dt)&&e.defeated<e.count;i++)step()');assert(r('e.spawned===e.count&&e.defeated===e.count&&e.phase==="active"&&!e.rewarded&&dist(e,lane.shelter)>1'));assert(!r('finishRandomEncounter(true)'));
  assert.equal(r('gold-initialGold'),0); // event enemy kills pay ordinary XP gems, no event gold yet
  r('travel(e);idle(.1);var paused={x:e.x,y:e.y};pause();');const pausedPos=r('JSON.stringify({x:e.x,y:e.y})');r('updateRandomEncounter(3)');assert.equal(r('JSON.stringify({x:e.x,y:e.y})'),pausedPos);r('resume()');
  r('var guards=0;while(e.phase==="active"&&guards++<Math.ceil(20/dt)){const t=e.evacuation.shelter,d=dist(p,t);mx=d>1?(t.x-p.x)/d*Math.min(1,d/(p.speed*dt)):0;my=d>1?(t.y-p.y)/d*Math.min(1,d/(p.speed*dt)):0;if(dist(p,e)>57){const n=dist(p,e);mx=(e.x-p.x)/n;my=(e.y-p.y)/n;}step();if(LocationGeometry.blocked(map,p.x,p.y,12)||LocationGeometry.blocked(map,e.x,e.y,34))throw Error("terrain crossed");}mx=my=0');
  assert(r('e.phase==="done"&&e.rewarded&&e.defeated===20&&e.targets.every(m=>m.killOwnerId==="solo")&&dist(e,lane.shelter)<=1'));assert(!r('finishRandomEncounter(true)'));const got=JSON.parse(r('JSON.stringify({waveLog,result:e.result,count:e.count,deadline:e.deadline-e.start,area:map,time:time-e.start,distance:dist(origin,lane.shelter)})'));const oldMetrics=JSON.parse(baseline);
  assert.equal(got.count,oldMetrics.count);assert.equal(got.deadline,oldMetrics.deadline);assert.equal(got.result.extraXP,oldMetrics.result.extraXP);assert.equal(got.result.amount,r('Economy.amount(45)'));assert.deepEqual(got.waveLog,oldMetrics.waveLog);layouts.push(got);
 }
 // Objective pressure and fail exits (native enemy pursuit while abandoned).
 start(a);offer(a);accept(a,'evacuate');r('killEnabled=false;idle(.8);var retreat={x:e.x-e.evacuation.ux*135,y:e.y-e.evacuation.uy*135};if(LocationGeometry.blocked(map,retreat.x,retreat.y,12))retreat=LocationGeometry.free(map,retreat.x,retreat.y,12);travel(retreat);var hp=e.hp;idle(6)');assert(r('e.hp<hp||e.phase==="failed"'));assert(!r('e.rewarded'));
 for(const failure of ['death','exit','timeout','foreign','decline']){
  start(a);offer(a);if(failure==='decline'){assert(r('resolveRandomEncounter(e.id,"decline")'));assert(r('e.phase==="declined"&&!e.rewarded'));continue;}accept(a,'evacuate');
  if(failure==='death')r('p.hp=0;updateRandomEncounter(dt)');
  else if(failure==='exit')r('pause();finish(false)');
  else if(failure==='timeout')r('time=e.deadline+.1;updateRandomEncounter(dt)');
  else{r('foreign=true;idle(22);');assert(r('e.defeated===0&&!e.rewarded&&!finishRandomEncounter(true)'));r('time=e.deadline+.1;updateRandomEncounter(dt)');}
  assert(r('e.phase==="failed"&&!e.rewarded'));start(a);assert(r('randomEncounter===null'));
 }
 // Controlled geometry-negative fixture, not a naturally counted event:
 // actual solid tree/rock position must not offer an impossible evacuation.
 start(a);r('var obstacle=null;for(let y=-500;y<500&&!obstacle;y+=20)for(let x=-500;x<500&&!obstacle;x+=20)if(LocationGeometry.blocked(map,x,y,34))obstacle={x,y};forceRandomEncounter(0);e=randomEncounter;Object.assign(e,obstacle);encounterOffer(e)');assert(!r('refugeeShelter(e)'));assert.doesNotMatch(a.get('panel').innerHTML,/ВЫВЕСТИ БЕЖЕНЦЕВ/);assert(!r('resolveRandomEncounter(e.id,"evacuate")'));accept(a);
 assert(r('!e.evacuation&&e.mode==="defend"'));
 // Separate native mid-route proof, before any controlled kill. The hero
 // walks alongside; enemies are genuinely active. Do not modify the paired
 // completion sequence just to obtain a cleaner image.
 for(const area of [0,3]){
  start(a,area);offer(a);accept(a,'evacuate');r('killEnabled=false;var vis=e.evacuation.shelter;for(let i=0;i<Math.ceil(4/dt)&&e.phase==="active";i++){const d=dist(p,vis);if(dist(p,e)<45&&d>1){mx=(vis.x-p.x)/d;my=(vis.y-p.y)/d;}else mx=my=0;step()}mx=my=0');
  assert(r('e.phase==="active"&&dist(e,e.origin)>85&&e.visualMoving&&e.targets.some(m=>!m.dead)&&!e.rewarded'));proof(a,w,`evacuation-map${area}-midroute`);
 }
 rows.push({viewport:view,hz,all20Exact:true,defaultFullExact:true,layouts,failuresNoReward:true,blockedFallback:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
