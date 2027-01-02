// Actual index/native Canvas, controlled event combat (scripted kills), native
// hero input + enemy updates + geometry. No real-device or organic prevalence claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-chapel-sortie170';fs.mkdirSync(out,{recursive:true});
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
  assert.equal(trace(a),trace(old),'state parity index '+i);assert.equal(hash(a.nativeGame),hash(old.nativeGame),'canvas parity index '+i);assert.equal(r('Math.random()'),old.run('Math.random()'));
 }
 // Full original defense with genuine normal local wave spawn and actual
 // hits; controlled kills isolate completion/settlement from balance.
 const nativeResult=z=>JSON.parse(z.run('JSON.stringify({result:e.result,count:e.count,deadline:e.deadline-e.start,waveLog,time:time-e.start,save,hp:e.hp})'));
 const defense=new Map(),types=q=>q.run('JSON.stringify(e.targets.reduce((n,m)=>(n[m.type]=(n[m.type]||0)+1,n),{}))');
 const regions=[0,1,2,5];
 for(const area of regions){const dep=[];
  for(const z of [a,old]){start(z,area);offer(z,3);accept(z);z.run('for(let i=0;i<Math.ceil(31/dt)&&e.phase===\"active\";i++)step();mx=my=0;render()');assert(z.run('e.phase===\"done\"&&e.rewarded'));dep.push(nativeResult(z));}
  assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));assert.deepEqual(dep[0],dep[1]);assert.equal(r('Math.random()'),old.run('Math.random()'));defense.set(area,{...dep[0],types:types(a)});
 }
 const layouts=[];
 for(const area of regions){
  start(a,area);offer(a,3);assert.match(a.get('panel').innerHTML,/ПРОРВАТЬ ОСАДУ/);assert.match(a.get('panel').innerHTML,/ОБОРОНЯТЬ ЧАСОВНЮ/);accept(a,'sortie');
  assert(r('e.sortie&&e.deadline-e.start===30&&e.count===24&&!finishRandomEncounter(true)'));
  const saveBefore=JSON.parse(r('JSON.stringify(save)'));const startGold=r('gold');
  r(`var retreat=null;for(let i=0;i<8&&!retreat;i++){const a=i*Math.PI/4,dx=Math.cos(a)*62,dy=Math.sin(a)*62;if(!LocationGeometry.blocked(map,e.x+dx,e.y+dy,12)&&!LocationGeometry.firstBlock(map,e.x,e.y,dx,dy,12))retreat={x:e.x+dx,y:e.y+dy}};if(!retreat)throw Error('no real retreat');killEnabled=false;travel(retreat);idle(.2);`);
  assert(r('e.targets.length>=3&&e.targets.every(m=>encounterMobGoal(m)===null)&&e.targets.some(m=>!m.dead&&m.encounterRaid)&&dist(p,e)>45&&!e.rewarded'));
  const beforeWave=r('e.spawned'),timeBefore=r('time');r('pause();updateRandomEncounter(1)');assert.equal(r('e.spawned'),beforeWave);assert.equal(r('time'),timeBefore);r('resume()');
  if(area===0||area===5)proof(a,w,`chapel-map${area}-sortie`);
  // Check no timer-only payoff or premature settlement, and returning matters.
  assert(!r('finishRandomEncounter(true)'));r('killEnabled=true;for(let i=0;i<Math.ceil(24/dt)&&e.defeated<e.count;i++)step();mx=my=0');
  assert(r('e.spawned===24&&e.defeated===24&&e.phase===\"active\"&&!e.rewarded&&dist(p,e)>=45&&!finishRandomEncounter(true)'));
  assert.equal(r('gold'),startGold);assert.match(r('encounterStatus()'),/ВЕРНИСЬ К ДВЕРЯМ/);r('travel(e);idle(.1)');
  assert(r('e.phase===\"done\"&&e.rewarded&&e.targets.every(m=>m.killOwnerId===\"solo\")&&!finishRandomEncounter(true)'));
  const got=nativeResult(a),oldResult=defense.get(area);assert.equal(got.result.amount,r('Economy.amount(60)'));assert.deepEqual(got.result,oldResult.result);assert.equal(types(a),oldResult.types);assert(got.waveLog.at(-1).at<oldResult.waveLog.at(-1).at);assert(got.time<oldResult.time);
  const expected=structuredClone(saveBefore);expected.kills+=24;for(const [id,n] of Object.entries(JSON.parse(types(a))))expected.bestiaryKills[id]=(expected.bestiaryKills[id]||0)+n;assert.deepEqual(got.save,expected);assert(r('store()'));const persisted=JSON.parse(a.storage.get('grimborn_3d_solo_save_v1'));for(const [k,v] of Object.entries(expected))assert.deepEqual(persisted[k],v,'persisted '+k);
  layouts.push({area,default:oldResult.time,sortie:got.time,result:got.result,defaultLastWave:oldResult.waveLog.at(-1).at,sortieLastWave:got.waveLog.at(-1).at,chapelHP:got.hp,killTypes:JSON.parse(types(a)),saveKills:got.save.kills-saveBefore.kills});
 }
 // Distinct goals: the authored default raiders target chapel, sortie all
 // follow the player. Test actual native walker and real displacement rather
 // than retargeting an abstract object.
 for(const z of [a,old]){start(z);offer(z,3);accept(z,z===a?'sortie':'accept');z.run('killEnabled=false;step();var m=e.targets.find(m=>m.encounterRaid&&m.type!==1);var heading=null;for(let i=0;i<8&&!heading;i++){const a=i*Math.PI/4,dx=Math.cos(a)*65,dy=Math.sin(a)*65;if(!LocationGeometry.blocked(map,e.x+dx,e.y+dy,12)&&!LocationGeometry.firstBlock(map,e.x,e.y,dx,dy,12))heading={x:e.x+dx,y:e.y+dy}};travel(heading)');}
 assert(r('m&&!m.dead&&encounterMobGoal(m)===null'));assert(old.run('m&&!m.dead&&encounterMobGoal(m)===e||e.targets.some(m=>!m.dead&&encounterMobGoal(m)===e)'));
 const goals=z=>JSON.parse(z.run('JSON.stringify({player:{x:p.x,y:p.y},chapel:{x:e.x,y:e.y},mobs:e.targets.filter(m=>!m.dead).map(m=>({type:m.type,raid:m.encounterRaid,x:m.x,y:m.y,chapelDistance:dist(m,e),playerDistance:dist(m,p),goal:encounterMobGoal(m)===e?"chapel":"player"}))})'));
 const nativeGoals={defense:goals(old),sortie:goals(a)};assert(nativeGoals.defense.mobs.some(m=>m.goal==='chapel')&&nativeGoals.sortie.mobs.every(m=>m.goal==='player'));
 proof(old,w,'chapel-defense-route');proof(a,w,'chapel-sortie-route');
 // Isolate only the inherited ellipse at the exact same real sortie frame.
 // The temporary visual flag is restored before any simulation. No world
 // or body/art restyling; differences are bounded to the old ellipse.
 const snapshot=trace(a),cv=a.nativeGame,pixels=()=>Buffer.from(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data),clean=pixels();
 const bounds=JSON.parse(r('JSON.stringify({x:X(e.x),y:Y(e.y),w:W,h:H})'));r('e.sortie=false');proof(a,w,'chapel-sortie-legacy-ellipse');const prior=pixels();r('e.sortie=true');proof(a,w,'chapel-sortie-no-ellipse');assert.equal(trace(a),snapshot);assert(clean.equals(pixels()));
 let changed=0,escaped=0;for(let i=0;i<clean.length;i+=4){if(clean.compare(prior,i,i+4,i,i+4)===0)continue;changed++;const x=(i/4%cv.width)*bounds.w/cv.width,y=Math.floor(i/4/cv.width)*bounds.h/cv.height;if(Math.abs(x-bounds.x)>88||Math.abs(y-bounds.y)>64)escaped++;}assert(changed>0&&escaped===0,`old ellipse difference ${changed}/${escaped}`);
 const ringRemoved={changed,escaped};
 // A legitimate native enemy near the chapel harms it even during a sortie:
 // no magically invulnerable doors to make the offensive choice trivial.
 start(a);offer(a,3);accept(a,'sortie');r('killEnabled=false;step();var target=e.targets.find(m=>!m.dead);target.x=e.x;target.y=e.y;var h=e.hp;updateRandomEncounter(dt)');assert(r('e.hp<h'));
 // Failure/no reward: timeout even next to doors, actual objective death,
 // foreign kill (controls), player death, exit, decline, leave area.
 for(const failure of ['timeout','objective','foreign','death','exit','decline','leave']){
  start(a);offer(a,3);const initial=r('gold');if(failure==='decline'){assert(r('resolveRandomEncounter(e.id,"decline")'));assert(r('e.phase===\"declined\"&&!e.rewarded'));continue;}
  accept(a,'sortie');assert(!r('finishRandomEncounter(true)'));
  if(failure==='timeout')r('time=e.deadline+.1;updateRandomEncounter(dt)');
  else if(failure==='objective')r('killEnabled=false;step();e.hp=.01;var m=e.targets.find(m=>!m.dead);m.x=e.x;m.y=e.y;updateRandomEncounter(dt)');
  else if(failure==='foreign'){r('foreign=true;idle(20)');assert(r('e.spawned===24&&e.defeated===0&&!finishRandomEncounter(true)'));r('time=e.deadline+.1;updateRandomEncounter(dt)');}
  else if(failure==='death')r('p.hp=0;updateRandomEncounter(dt)');
  else if(failure==='exit')r('pause();finish(false)');
  else r('var off=LocationGeometry.free(map,e.x+450,e.y,12);p.x=off.x;p.y=off.y;updateRandomEncounter(dt)');
  assert(r('e.phase===\"failed\"&&!e.rewarded'));assert(!r('finishRandomEncounter(true)'));if(failure!=='exit')assert.equal(r('gold'),initial);
 }
 // Native blocked geometry gates the alternative only; original acceptance valid.
 start(a);r('var obstacle=null;for(let y=-500;y<500&&!obstacle;y+=20)for(let x=-500;x<500&&!obstacle;x+=20)if(LocationGeometry.blocked(map,x,y,22))obstacle={x,y};forceRandomEncounter(3);e=randomEncounter;Object.assign(e,obstacle);encounterOffer(e)');assert(!r('chapelSortieAllowed(e)'));assert.doesNotMatch(a.get('panel').innerHTML,/ПРОРВАТЬ ОСАДУ/);assert(!r('resolveRandomEncounter(e.id,"sortie")'));accept(a);assert(r('!e.sortie&&e.mode===\"siege\"'));
 for(const mode of ['trial','expedition','coop']){
  for(const z of [a,old]){
   if(z===a){const copy=old.run('JSON.stringify(save)');a.run('Object.assign(save,'+copy+')');}start(z);
   if(mode==='trial')z.run('main();save.challengeUnlocked=true;openChallenges();trialBegin("dash",false);encounterPlan=null;var e=null;');
   else if(mode==='expedition')z.run('main();Expedition.open();Expedition.begin();encounterPlan=null;var e=null;');
   else z.run('window.CampaignCoop={active:true}');
   offer(z,3,false);assert.doesNotMatch(z.get('panel').innerHTML,/ПРОРВАТЬ ОСАДУ/);assert(!z.run('resolveRandomEncounter(e.id,"sortie")'));accept(z);
   if(mode==='coop')z.run('window.CampaignCoop=undefined');
  }
  const normalize=z=>{const q=JSON.parse(trace(z));delete q.e.id;return q;};assert.deepEqual(normalize(a),normalize(old));
 }
 const tiers=[];for(const tier of [1,2]){start(a,0,tier);offer(a,3);accept(a,'sortie');r('for(let i=0;i<Math.ceil(30/dt)&&e.phase===\"active\";i++)step()');assert(r('e.phase===\"done\"&&e.rewarded&&e.defeated===e.count&&e.count===Math.ceil(24*(1+level*.12))&&e.result.amount===Economy.amount(60)'));tiers.push({tier,count:r('e.count'),result:JSON.parse(r('JSON.stringify(e.result)'))});}
 rows.push({viewport:view,hz,all20Exact:true,fullChapelDefenseFourMapsExact:true,layouts,tiers,realGoalDifference:true,nativeGoals,ringRemoved,objectivePressure:true,failuresNoReward:true,blockedFallback:true,modesExact:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
