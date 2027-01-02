// Actual index/native Canvas, controlled event combat (scripted kills), native
// hero input + enemy updates + geometry. No real-device or organic prevalence claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-caravan-intercept169';fs.mkdirSync(out,{recursive:true});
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
 function start(z=a,map=0,tier=0){z.resetSeed();z.run(`main();hero=0;map=${map};level=${tier};save.campaign.unlocked[map]=true;start();`+init+finder);}
 function offer(z=a,index=0,actual=true){z.run(`forceRandomEncounter(${index});e=randomEncounter;`);if(actual)z.run('travel(e);if(state!=="encounter")idle(.1)');else z.run('p.x=e.x;p.y=e.y;updateRandomEncounter(.01)');assert.equal(z.run('state'),'encounter');}
 function accept(z=a,ans='accept'){assert(z.run(`resolveRandomEncounter(e.id,${JSON.stringify(ans)})`));assert.equal(z.run('state'),'play');}
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,e,time,state,status:encounterStatus(),mark:encounterEventMarker(),waveLog})');
 // All twenty original event paths have exact runtime
 // state/render parity after offer/accept. Full original suite runs separately.
 for(let i=0;i<20;i++){
  for(const z of [a,old]){start(z);offer(z,i,false);if(i===16)z.run('p.ritualRank=2');accept(z,i===5?'free':i===16?'well:ritualRank':'accept');z.run('if(e.phase==="active")idle(2);render()');}
  assert.equal(trace(a),trace(old),'state parity index '+i);assert.equal(hash(a.nativeGame),hash(old.nativeGame),'canvas parity index '+i);
 }
 // Actual ordinary chase: both candidates run movement and all seven waves;
 // no direct event success or gold mutation. Track native movement and payoff.
 const follow=`var follow=(max=1)=>{const a=Math.atan2(e.destination.y-e.origin.y,e.destination.x-e.origin.x),v={x:e.x+Math.cos(a)*8,y:e.y+Math.sin(a)*8},d=dist(p,v);mx=d>.3?(v.x-p.x)/d*Math.min(max,d/(p.speed*dt)):0;my=d>.3?(v.y-p.y)/d*Math.min(max,d/(p.speed*dt)):0;step();if(LocationGeometry.blocked(map,p.x,p.y,12)||LocationGeometry.blocked(map,e.x,e.y,16))throw Error('terrain overlap');};`;
 const nativeResult=z=>JSON.parse(z.run('JSON.stringify({result:e.result,count:e.count,deadline:e.deadline-e.start,waveLog,travel:dist(e,e.origin),time:time-e.start,save})'));
 const chase=new Map(),types=q=>q.run('JSON.stringify(e.targets.reduce((n,m)=>(n[m.type]=(n[m.type]||0)+1,n),{}))');
 for(const area of [0,1,2,4,6]){
  const dep=[];
  for(const z of [a,old]){start(z,area);offer(z,18);accept(z);z.run(follow+';for(let i=0;i<Math.ceil(52/dt)&&e.phase===\"active\";i++)follow();mx=my=0;render()');assert(z.run('e.phase===\"done\"&&e.rewarded'));dep.push(nativeResult(z));}
  assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));assert.deepEqual(dep[0],dep[1]);chase.set(area,{...dep[0],types:types(a)});
 }
 // Genuine alternate route in each native eligible land. Controlled invulnerability
 // during the route separates event behavior from organic difficulty; active
 // guards are left alive until the caravan stops, then actual hit()/death events.
 const layouts=[];
 for(const area of [0,1,2,4,6]){
  start(a,area);offer(a,18);assert.match(a.get('panel').innerHTML,/ОСТАНОВИТЬ ОБОЗ/);assert.match(a.get('panel').innerHTML,/ПРЕСЛЕДОВАТЬ ОБОЗ/);accept(a,'intercept');
  assert(r('e.intercept&&!e.intercept.stopped&&e.count===14&&e.deadline-e.start===52&&!LocationGeometry.firstBlock(map,e.origin.x,e.origin.y,e.destination.x-e.origin.x,e.destination.y-e.origin.y,32)'));assert(!r('finishRandomEncounter(true)'));
  const saveBefore=JSON.parse(r('JSON.stringify(save)'));
  r(follow+';killEnabled=false;var initialGold=gold;for(let i=0;i<Math.ceil(7/dt)&&e.intercept.hold<.8;i++)follow();mx=my=0');
  assert(r('e.phase===\"active\"&&e.intercept.hold>=.8&&!e.intercept.stopped&&e.visualMoving&&e.targets.filter(m=>!m.dead).length>=4'));
  if(area===0||area===4)proof(a,w,`caravan-map${area}-moving`);
  const held=r('e.intercept.hold');const pos=r('JSON.stringify({x:e.x,y:e.y,travel:e.visualTravel})');r('pause();updateRandomEncounter(1)');assert.equal(r('e.intercept.hold'),held);assert.equal(r('JSON.stringify({x:e.x,y:e.y,travel:e.visualTravel})'),pos);r('resume()');
  r('for(let i=0;i<Math.ceil(3/dt)&&!e.intercept.stopped&&e.phase===\"active\";i++)follow();mx=my=0');assert(r('e.intercept.stopped&&e.phase===\"active\"&&!e.visualMoving&&dist(e,e.destination)>3&&e.targets.some(m=>!m.dead)&&!e.rewarded'));
  const stop=JSON.parse(r('JSON.stringify({x:e.x,y:e.y,travel:e.visualTravel,remaining:dist(e,e.destination),at:time-e.start,active:e.targets.filter(m=>!m.dead).length})'));
  if(area===0||area===4)proof(a,w,`caravan-map${area}-stopped`);
  assert(!r('finishRandomEncounter(true)'));
  r('killEnabled=true;idle(.4)');assert.equal(r('JSON.stringify({x:e.x,y:e.y,travel:e.visualTravel})'),JSON.stringify({x:stop.x,y:stop.y,travel:stop.travel}));
  // Continue all original waves, but do not grant reward without actual near cart.
  r('var off={x:e.x-85,y:e.y};if(LocationGeometry.blocked(map,off.x,off.y,12))off=LocationGeometry.free(map,off.x,off.y,12);travel(off);for(let i=0;i<Math.ceil(22/dt)&&e.defeated<e.count;i++)step();mx=my=0');assert(r('e.spawned===14&&e.defeated===14&&e.phase===\"active\"&&!e.rewarded&&dist(p,e)>=35'));
  assert(!r('finishRandomEncounter(true)'));assert.equal(r('gold-initialGold'),0);r('travel(e);idle(.1)');
  assert(r('e.phase===\"done\"&&e.rewarded&&e.targets.every(m=>m.killOwnerId===\"solo\")'));assert(!r('finishRandomEncounter(true)'));assert(!r('resolveRandomEncounter(e.id,"intercept")'));
  const got=nativeResult(a),oldResult=got.result;assert.equal(oldResult.amount,r('Economy.amount(60)'));assert.equal(oldResult.extraXP,30);assert.equal(r('gold-initialGold'),oldResult.amount);assert.deepEqual(got.result,chase.get(area).result);assert.deepEqual(got.waveLog,chase.get(area).waveLog);assert.equal(types(a),chase.get(area).types);
  const expected=structuredClone(saveBefore);expected.kills+=14;for(const [id,n] of Object.entries(JSON.parse(types(a))))expected.bestiaryKills[id]=(expected.bestiaryKills[id]||0)+n;assert.deepEqual(got.save,expected);assert(r('store()'));const persisted=JSON.parse(a.storage.get('grimborn_3d_solo_save_v1'));for(const [k,v] of Object.entries(expected))assert.deepEqual(persisted[k],v,'persisted '+k);layouts.push({area,stop,result:oldResult,count:got.count,deadline:got.deadline,waveLog:got.waveLog,killTypes:JSON.parse(types(a)),saveKills:got.save.kills-saveBefore.kills});
 }
 // Leaving proximity resets continuous hold, and a real accepted hit resets it.
 // Force a real native guard into contact to isolate the accepted-damage rule.
 start(a);offer(a,18);accept(a,'intercept');r(follow+';killEnabled=false;for(let i=0;i<Math.ceil(7/dt)&&e.intercept.hold<.8;i++)follow();mx=my=0');assert(r('e.intercept.hold>=.8'));
 r('p.inv=0;var guard=e.targets.find(m=>!m.dead&&m.type!==1);if(!guard)throw Error("no contact guard");guard.x=p.x;guard.y=p.y;var hpBefore=p.hp;updateEnemies(dt)');assert(r('p.hp<hpBefore&&e.intercept.hold===0'),'accepted native enemy contact resets hold');const contact=r('hpBefore-p.hp');
 r('p.inv=1000;for(let i=0;i<Math.ceil(1/dt)&&e.intercept.hold<.5;i++)follow();mx=my=0');assert(r('e.intercept.hold>=.5'));r('var away={x:e.x-65,y:e.y};travel(away);idle(.1)');assert(r('dist(p,e)>=29&&e.intercept.hold===0&&!e.intercept.stopped'));
 r('idle(15)');assert(r('e.phase===\"failed\"&&!e.rewarded'));assert(!r('finishRandomEncounter(true)'));
 // Invalid, early, foreign, timeout, death, exit and refuse cannot pay.
 for(const failure of ['miss','foreign','timeout','death','exit','decline']){
  start(a);offer(a,18);if(failure==='decline'){assert(r('resolveRandomEncounter(e.id,"decline")'));assert(r('e.phase===\"declined\"&&!e.rewarded'));continue;}
  accept(a,'intercept');if(failure==='miss'){r('killEnabled=true;idle(12)');assert(r('e.phase===\"failed\"&&!e.rewarded'));}
  else if(failure==='foreign'){r(follow+';killEnabled=false;for(let i=0;i<Math.ceil(7/dt)&&!e.intercept.stopped;i++)follow();mx=my=0');assert(r('e.intercept.stopped'));r('foreign=true;killEnabled=true;idle(20)');assert(r('e.spawned===14&&e.defeated===0&&!finishRandomEncounter(true)'));r('time=e.deadline+.1;updateRandomEncounter(dt)');}
  else if(failure==='timeout')r('time=e.deadline+.1;updateRandomEncounter(dt)');
  else if(failure==='death')r('p.hp=0;updateRandomEncounter(dt)');
  else r('pause();finish(false)');
  assert(r('e.phase===\"failed\"&&!e.rewarded'));start(a);assert(r('randomEncounter===null'));
 }
 // Native geometry negative (actual authored obstacle) and blocked modes.
 start(a);r('var obstacle=null;for(let y=-500;y<500&&!obstacle;y+=20)for(let x=-500;x<500&&!obstacle;x+=20)if(LocationGeometry.blocked(map,x,y,32))obstacle={x,y};forceRandomEncounter(18);e=randomEncounter;Object.assign(e,obstacle);encounterOffer(e)');assert(!r('caravanInterceptLane(e)'));assert.doesNotMatch(a.get('panel').innerHTML,/ОСТАНОВИТЬ ОБОЗ/);assert(!r('resolveRandomEncounter(e.id,"intercept")'));accept(a);
 assert(r('!e.intercept&&e.mode===\"caravan\"'));
 for(const mode of ['trial','expedition','coop']){
  for(const z of [a,old]){
   if(z===a){const copy=old.run('JSON.stringify(save)');a.run('Object.assign(save,'+copy+')');}
   start(z);
   if(mode==='trial')z.run('main();save.challengeUnlocked=true;openChallenges();trialBegin("dash",false);encounterPlan=null;var e=null;');
   else if(mode==='expedition')z.run('main();Expedition.open();Expedition.begin();encounterPlan=null;var e=null;');
   else z.run('window.CampaignCoop={active:true}');
   offer(z,18,false);assert.doesNotMatch(z.get('panel').innerHTML,/ОСТАНОВИТЬ ОБОЗ/);assert(!z.run('resolveRandomEncounter(e.id,"intercept")'));accept(z);
   if(mode==='coop')z.run('window.CampaignCoop=undefined');
  }
  const normalize=z=>{const q=JSON.parse(trace(z));delete q.e.id;return q;};assert.deepEqual(normalize(a),normalize(old));
 }
 const tiers=[];
 for(const tier of [1,2]){
  start(a,0,tier);offer(a,18);accept(a,'intercept');r(follow+';killEnabled=false;for(let i=0;i<Math.ceil(7/dt)&&!e.intercept.stopped;i++)follow();mx=my=0');assert(r('e.intercept.stopped&&e.profile.difficulty===level&&e.count===Math.ceil(14*(1+level*.12))'));r('killEnabled=true;for(let i=0;i<Math.ceil(52/dt)&&e.phase===\"active\";i++)follow();mx=my=0');assert(r('e.phase===\"done\"&&e.rewarded&&e.defeated===e.count&&e.result.amount===Economy.amount(60)&&e.result.extraXP===30'));tiers.push({tier,count:r('e.count'),result:JSON.parse(r('JSON.stringify(e.result)'))});
 }
 rows.push({viewport:view,hz,all20Exact:true,fullChaseFiveMapsExact:true,layouts,tiers,realContactDamage:contact,holdReset:true,failuresNoReward:true,blockedFallback:true,modesExact:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
