// Actual index/native Canvas, controlled event combat (scripted kills), native
// hero input + enemy updates + geometry. No real-device or organic prevalence claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-wagon-cargo173';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const proof=(z,w,name)=>{z.run('render()');const f=path.join(out,`${w}-${name}.png`);fs.writeFileSync(f,z.nativeGame.toBuffer('image/png'));};
const rows=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 const init=`encounterPlan=null;randomEncounter=null;encounterSerial=0;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;p.inv=1000;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();gold=30;var dt=1/${hz};var e=null;var waveLog=[],prevSpawn=0,killEnabled=true,foreign=false;var step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);updateRandomEncounter(dt);if(e&&e.spawned!==prevSpawn){waveLog.push({n:e.spawned,at:time-e.start});prevSpawn=e.spawned;}if(killEnabled&&e?.phase==='active')for(const m of e.targets)if(!m.dead){m.ghostPhase=0;hit(m,1e9,'normal',foreign?{ownerId:'foreign'}:null);}};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v),old={x:p.x,y:p.y};mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');if(state!=='play'&&state!=='encounter')throw Error('unexpected state '+state);if(state==='encounter')break;if(dist(old,p)<1e-8)throw Error('walk stalled at '+JSON.stringify(old));}mx=my=0;if(loops>=2400)throw Error('walk stalled');};`;
 const finder=`var findWalk=(start,end)=>{const size=35,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const pts=[end];for(let q=s;q;q=q.prev)pts.push(xy(q.i,q.j));return pts.reverse();}for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>100||Math.abs(jj)>100||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}}return null;};var travel=v=>{const route=findWalk(p,v);if(!route)throw Error('no legal path');for(const pt of route){walk(pt);if(state==='encounter')break;}};`;
 function start(z=a,map=0,tier=0){z.resetSeed();z.run(`main();hero=0;map=${map};level=${tier};save.campaign.unlocked[map]=true;start();`+init+finder);}
 function offer(z=a,index=0,actual=true){z.run(`forceRandomEncounter(${index});e=randomEncounter;`);if(actual)z.run('travel(e);if(state!=="encounter")idle(.1)');else z.run('p.x=e.x;p.y=e.y;updateRandomEncounter(.01)');assert.equal(z.run('state'),'encounter');}
 function accept(z=a,ans='accept'){assert(z.run(`resolveRandomEncounter(e.id,${JSON.stringify(ans)})`));assert.equal(z.run('state'),'play');}
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,e,time,state,status:encounterStatus(),mark:encounterEventMarker(),waveLog})');
 // All twenty original event paths have exact runtime
 // state/render parity after offer/accept. Full original suite runs separately.
 for(let i=0;i<20;i++){
  for(const z of [a,old]){start(z);offer(z,i,false);if(i===16)z.run('p.ritualRank=2');accept(z,i===5?'free':i===16?'well:ritualRank':'accept');z.run('if(e.phase==="active")idle(2);render()');}
  assert.equal(trace(a),trace(old),'state parity index '+i);assert.equal(hash(a.nativeGame),hash(old.nativeGame),'canvas parity index '+i);assert.equal(r('Math.random()'),old.run('Math.random()'));
 }
 const regions=[0,1,2,4];const layouts=[];
 for(const area of regions){
  a.run("Object.assign(save,"+old.run("JSON.stringify(save)")+")");
  for(const z of [a,old]){start(z,area);offer(z,6);accept(z);z.run('for(const q of e.points){travel(q);idle(1.4);}render()');assert(z.run('e.phase==="done"&&e.rewarded'));}
  assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));assert.equal(r('Math.random()'),old.run('Math.random()'));
  const oldResult=JSON.parse(old.run('JSON.stringify(e.result)'));const oldTime=old.run('time-e.start');
  start(a,area);offer(a,6);const allowed=r('!!wagonShelter(e)');if(!allowed){assert.doesNotMatch(a.get('panel').innerHTML,/ВЫНЕСТИ ЯЩИКИ/);assert(!r('resolveRandomEncounter(e.id,"carry")'));layouts.push({area,allowed:false});continue;}
  assert.match(a.get('panel').innerHTML,/ВЫНЕСТИ ЯЩИКИ/);accept(a,'carry');assert(r('e.cargo&&e.points.length===3&&e.deadline-e.start===30&&!finishRandomEncounter(true)'));
  assert.equal(r('JSON.stringify(e.points)'),old.run('JSON.stringify(e.points.map(q=>({...q,done:false,hold:0})))'));
  const g=r('gold'),beforeMax=r('p.max');
  r('killEnabled=false;travel(e.points[0]);idle(.1)');assert(r('e.cargo.carried===e.points[0]&&e.points.every(q=>!q.done)&&!finishRandomEncounter(true)'));
  assert.match(r('encounterStatus()'),/В УКРЫТИЕ/);assert.equal(r('encounterEventMarker().name'),'Укрытие для припасов');
  if(area===0)proof(a,w,'carry');
  // Real HP loss invokes the registered game event; no direct event injection.
  r('var oldHp=p.hp;var coord={x:p.x,y:p.y};p.inv=0;takeDamage(40,{kind:"wagon-carry-test",x:p.x,y:p.y});p.inv=1000');assert(r('p.hp<oldHp&&!e.cargo.carried&&e.points[0].x===coord.x&&e.points[0].y===coord.y&&e.points[0].pickupAt>time'));
  assert.match(r('encounterStatus()'),/ПОДБЕРИ ЯЩИК/);assert.equal(r('encounterEventMarker().name'),'Ящик припасов');r('idle(.4)');assert(!r('e.cargo.carried'));if(area===0)proof(a,w,'dropped');r('idle(.4)');assert(r('e.cargo.carried===e.points[0]'));
  r('pause();updateRandomEncounter(1)');assert(r('e.cargo.carried===e.points[0]&&!e.points[0].done'));r('resume();travel(e.cargo.stash);idle(.1)');assert(r('e.points[0].done&&!e.cargo.carried&&!e.rewarded&&!finishRandomEncounter(true)'));assert.equal(r('gold'),g);
  if(area===0)proof(a,w,'one-delivered');
  r('killEnabled=true;for(const q of e.points.slice(1)){travel(q);idle(.1);if(e.cargo.carried!==q)throw Error("wrong object");travel(e.cargo.stash);idle(.1);}');assert(r('e.phase==="done"&&e.points.every(q=>q.done)&&!e.cargo.carried&&e.rewarded&&!finishRandomEncounter(true)'));
  assert.deepEqual(JSON.parse(r('JSON.stringify(e.result)')),oldResult);assert.equal(r('p.max'),beforeMax+25);assert.equal(r('gold'),g+oldResult.amount);
  layouts.push({area,allowed:true,defaultTime:oldTime,carryTime:r('time-e.start'),result:JSON.parse(r('JSON.stringify(e.result)')),enemyCount:r('e.count'),dropped:true,stash:JSON.parse(r('JSON.stringify(e.cargo.stash)'))});
 }
 assert(layouts.some(q=>q.allowed));
 // The old method's genuine hold does NOT reset from damage. This is the
 // distinct tradeoff: it is stationary but progress tolerates incoming hits.
 start(old);offer(old,6);accept(old);old.run('killEnabled=false;travel(e.points[0]);idle(.45)');assert(old.run('e.points[0].hold>0&&e.points[0].hold<1.3'));old.run('var held=e.points[0].hold;var oldHp=p.hp;p.inv=0;takeDamage(40,{kind:"wagon-carry-test",x:p.x,y:p.y});p.inv=1000');assert(old.run('p.hp<oldHp&&e.points[0].hold===held'));proof(old,w,'original-hold');old.run('idle(1.3)');assert(old.run('e.points[0].done'));

 // A carried/dropped object must stay visible even when the burning wagon
 // itself leaves the render cull rectangle. Use real movement and accepted hit.
 start(a);offer(a,6);accept(a,'carry');r('var q=e.points[1];travel(q);idle(.1)');assert(r('e.cargo.carried===q'));
 r(`var far=null;for(let i=0;i<16&&!far;i++){const a=i*Math.PI/8,pt={x:e.x+Math.cos(a)*390,y:e.y+Math.sin(a)*390};if(LocationGeometry.blocked(map,pt.x,pt.y,12)||!findWalk(p,pt))continue;if(!weaponVisible(W/2-(pt.x-e.x),H/2-(pt.y-e.y)*.72,180))far=pt;}if(far){travel(far);idle(.1);render();}`);
 const farCulled=r('!!far&&!weaponVisible(X(e.x),Y(e.y),180)');if(farCulled){assert(r('e.phase==="active"&&e.cargo.carried===q'));r('p.inv=0;takeDamage(40,{kind:"wagon-carry-test",x:p.x,y:p.y});p.inv=1000;render()');assert(r('!e.cargo.carried&&dist(p,q)<1'));const withCrate=hash(a.nativeGame);r('q.done=true;render()');assert.notEqual(hash(a.nativeGame),withCrate,'visible dropped crate beyond wagon cull');r('q.done=false;render()');assert.equal(hash(a.nativeGame),withCrate);}

 start(a);r('var obstacle=null;for(let y=-500;y<500&&!obstacle;y+=20)for(let x=-500;x<500&&!obstacle;x+=20)if(LocationGeometry.blocked(map,x,y,12))obstacle={x,y};forceRandomEncounter(6);e=randomEncounter;Object.assign(e,obstacle);encounterOffer(e)');assert(!r('wagonShelter(e)'));assert.doesNotMatch(a.get('panel').innerHTML,/ВЫНЕСТИ ЯЩИКИ/);assert(!r('resolveRandomEncounter(e.id,"carry")'));accept(a);assert(r('!e.cargo&&e.points.length===3'));

 // Eligibility and negative completion. No changes in trial, expedition, coop.
 for(const mode of ['trial','expedition','coop']){for(const z of [a,old]){if(z===a){const copy=old.run('JSON.stringify(save)');a.run('Object.assign(save,'+copy+')');}start(z);if(mode==='trial')z.run('main();save.challengeUnlocked=true;openChallenges();trialBegin("dash",false);encounterPlan=null;var e=null;');else if(mode==='expedition')z.run('main();Expedition.open();Expedition.begin();encounterPlan=null;var e=null;');else z.run('window.CampaignCoop={active:true}');offer(z,6,false);assert.doesNotMatch(z.get('panel').innerHTML,/ВЫНЕСТИ ЯЩИКИ/);assert(!z.run('resolveRandomEncounter(e.id,"carry")'));accept(z);if(mode==='coop')z.run('window.CampaignCoop=undefined');}const normalized=z=>{const q=JSON.parse(trace(z));delete q.e.id;return q;};assert.deepEqual(normalized(a),normalized(old));}
 for(const failure of ['timeout','death','leave','decline','invalid']){start(a);offer(a,6);if(!r('wagonShelter(e)'))throw Error('forest fixture no shelter');const g=r('gold');if(failure==='decline'){assert(r('resolveRandomEncounter(e.id,"decline")'));assert(r('e.phase==="declined"&&!e.rewarded'));continue;}if(failure==='invalid'){assert(!r('resolveRandomEncounter(e.id,"made-up")'));continue;}accept(a,'carry');assert(!r('finishRandomEncounter(true)'));if(failure==='timeout')r('time=e.deadline+.1;updateRandomEncounter(dt)');else if(failure==='death')r('p.hp=0;updateRandomEncounter(dt)');else r('var off=LocationGeometry.free(map,e.x+450,e.y,12);p.x=off.x;p.y=off.y;updateRandomEncounter(dt)');assert(r('e.phase==="failed"&&!e.rewarded&&!finishRandomEncounter(true)'));assert.equal(r('gold'),g);}
 rows.push({viewport:view,hz,all20Exact:true,originalWagonExact:true,layouts,modesExact:true,failuresNoReward:true,blockedFallback:true,farCulled,defaultHoldSurvivesDamage:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
