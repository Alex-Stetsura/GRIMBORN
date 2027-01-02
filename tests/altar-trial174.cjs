// Actual index/native Canvas, controlled event combat (scripted kills for legacy only), native
// hero input + enemy updates + geometry. No real-device or organic prevalence claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-altar-trial174';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const proof=(z,w,name)=>{z.run('render()');const f=path.join(out,`${w}-${name}.png`);fs.writeFileSync(f,z.nativeGame.toBuffer('image/png'));};
const rows=[];
for(const [w,hz] of [[390,22],[390,60],[844,22],[844,60]]){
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
 const layouts=[];
 // The new route has no spawned event mobs; controlled isolation is only
 // for proving committed warnings, physical movement and exact settlement.
 for(const [area,tier] of [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[3,1],[5,2]]){
  // Keep the paid original sacrifice exactly unchanged on all eight maps.
  for(const z of [a,old]){start(z,area,tier);offer(z,7);accept(z);}
  assert.equal(trace(a),trace(old));a.run('render()');old.run('render()');assert.equal(hash(a.nativeGame),hash(old.nativeGame));assert.equal(r('Math.random()'),old.run('Math.random()'));
  const paid=JSON.parse(old.run('JSON.stringify({result:e.result,buff:encounterBuffs[0],hp:p.hp,max:p.max})'));
  start(a,area,tier);offer(a,7);const allowed=r('!!altarTrialAllowed(e)');if(!allowed){assert.doesNotMatch(a.get('panel').innerHTML,/ИСПЫТАТЬ АЛТАРЬ/);assert(!r('resolveRandomEncounter(e.id,"altarTrial")'));layouts.push({area,tier,allowed:false});continue;}
  assert.match(a.get('panel').innerHTML,/ИСПЫТАТЬ АЛТАРЬ/);
  const gold=r('gold'),hp=r('p.hp'),xp=r('p.xp');accept(a,'altarTrial');
  assert(r('e.phase==="active"&&e.count===0&&e.altarTrial.issued===0&&!e.rewarded&&!finishRandomEncounter(true)'));
  assert.equal(r('gold'),gold);assert.equal(r('p.hp'),hp);assert.equal(r('p.xp'),xp);
  r('p.inv=0;killEnabled=false;var pathLength=0,positions=[];var safeSpot=h=>{for(let i=0;i<32;i++){const a=i*Math.PI/16,q={x:h.x+Math.cos(a)*57,y:h.y+Math.sin(a)*57};if(dist(q,e)>105||LocationGeometry.blocked(map,q.x,q.y,12)||LocationGeometry.firstBlock(map,p.x,p.y,q.x-p.x,q.y-p.y,12))continue;return q;}throw Error("no legal dodge")};');
  for(let i=0;i<3;i++){
   r('while(e.altarTrial.issued<'+(i+1)+'&&e.phase==="active")step();var h=e.hazards.find(q=>!q.hit);var origin={x:h.x,y:h.y};var q=safeSpot(h);');
   assert(r('h&&!h.hit&&dist(p,h)<.01&&e.altarTrial.resolved==='+i));
   if(area===0&&i===0)proof(a,w+'-'+hz,'warning');
   if(i===0){const t=r('time');r('pause();updateRandomEncounter(1)');assert.equal(r('time'),t);assert(r('!h.hit'));r('resume()');}
   r('var oldPos={x:p.x,y:p.y};walk(q);pathLength+=dist(p,oldPos);');
   assert(r('h.x===origin.x&&h.y===origin.y&&dist(p,h)>h.radius&&p.hp==='+hp));
   if(area===0&&i===0)proof(a,w+'-'+hz,'dodge');
   r('while(!h.hit&&e.phase==="active")step();positions.push({origin,actual:{x:p.x,y:p.y},distance:dist(p,h),time:time-e.start});');
   assert(r('h.hit&&e.altarTrial.resolved==='+ (i+1)+'&&p.hp==='+hp));
   // Return near the center between strikes, but not after the third until
   // final return is separately shown and tested.
   if(i<2)r('walk(e);');
  }
  assert(r('e.phase==="active"&&!e.rewarded&&e.altarTrial.resolved===3&&!finishRandomEncounter(true)'));
  assert.equal(r('gold'),gold);assert.match(r('encounterStatus()'),/ВЕРНИСЬ/);
  if(area===0)proof(a,w+'-'+hz,'return');
  r('travel(e);idle(.1)');assert(r('e.phase==="done"&&e.rewarded&&e.altarTrial.resolved===3&&e.targets.length===0&&!finishRandomEncounter(true)'));
  assert.equal(r('p.hp'),hp);assert.equal(r('p.xp'),xp);assert.equal(r('gold'),gold+paid.result.amount);
  assert.deepEqual(JSON.parse(r('JSON.stringify(e.result)')),paid.result);assert.equal(r('encounterBuffs[0].until-e.ended'),120);
  layouts.push({area,tier,allowed:true,paidHp:paid.hp,trialHp:r('p.hp'),result:JSON.parse(r('JSON.stringify(e.result)')),time:r('e.ended-e.start'),dodgeLength:r('pathLength'),positions:JSON.parse(r('JSON.stringify(positions)'))});
 }
 assert(layouts.filter(q=>q.allowed).length>=4);
 for(const failure of ['strike','ordinary','timeout','death','leave','decline','invalid']){
  start(a);offer(a,7);assert(r('altarTrialAllowed(e)'));const g=r('gold');
  if(failure==='decline'){assert(r('resolveRandomEncounter(e.id,"decline")'));assert(r('e.phase==="declined"&&!e.rewarded'));continue;}
  if(failure==='invalid'){assert(!r('resolveRandomEncounter(e.id,"made-up")'));continue;}
  accept(a,'altarTrial');r('p.inv=0;killEnabled=false');assert(!r('finishRandomEncounter(true)'));
  if(failure==='strike'){r('var oldHp=p.hp;idle(2.2)');assert(r('p.hp<oldHp&&e.altarTrial.hurt&&e.altarTrial.resolved===1'));}
  else if(failure==='ordinary'){r('var oldHp=p.hp;takeDamage(40,{kind:"ordinary-test",x:p.x,y:p.y});updateRandomEncounter(dt)');assert(r('p.hp<oldHp&&e.altarTrial.hurt'));}
  else if(failure==='timeout')r('time=e.deadline+.1;updateRandomEncounter(dt)');
  else if(failure==='death')r('p.hp=0;updateRandomEncounter(dt)');
  else r('var far=LocationGeometry.free(map,e.x+180,e.y,12);travel(far);idle(.1)');
  assert(r('e.phase==="failed"&&!e.rewarded&&!finishRandomEncounter(true)&&encounterBuffs.length===0'));assert.equal(r('gold'),g);assert.equal(r("e.altarTrial.reason"),failure==="strike"||failure==="ordinary"?"ПОЛУЧЕН УРОН":failure==="death"?"ГИБЕЛЬ":failure==="leave"?"ТЫ ПОКИНУЛ ПРЕДЕЛ":"ВРЕМЯ ВЫШЛО");
 }
 for(const mode of ['trial','expedition','coop','lowHp','blocked']){
  for(const z of [a,old]){
   if(z===a){const copy=old.run('JSON.stringify(save)');a.run('Object.assign(save,'+copy+')');}
   start(z);
   if(mode==='trial')z.run('main();save.challengeUnlocked=true;openChallenges();trialBegin("dash",false);encounterPlan=null;var e=null;');
   else if(mode==='expedition')z.run('main();Expedition.open();Expedition.begin();encounterPlan=null;var e=null;');
   else if(mode==='coop')z.run('window.CampaignCoop={active:true}');
   if(mode==='lowHp')z.run('p.hp=p.max*.20');
   if(mode==='blocked')z.run('var obstacle=null;for(let y=-500;y<500&&!obstacle;y+=20)for(let x=-500;x<500&&!obstacle;x+=20)if(LocationGeometry.blocked(map,x,y,12))obstacle={x,y};forceRandomEncounter(7);e=randomEncounter;Object.assign(e,obstacle);encounterOffer(e)');
   else offer(z,7,false);
   assert.doesNotMatch(z.get('panel').innerHTML,/ИСПЫТАТЬ АЛТАРЬ/);assert(!z.run('resolveRandomEncounter(e.id,"altarTrial")'));
   if(mode==='lowHp'){assert(!z.run('resolveRandomEncounter(e.id,"accept")'));assert(z.run('resolveRandomEncounter(e.id,"later")'));}
   else accept(z);
   if(mode==='coop')z.run('window.CampaignCoop=undefined');
  }
  const normalized=z=>{const q=JSON.parse(trace(z));delete q.e.id;return q;};assert.deepEqual(normalized(a),normalized(old));
 }
 // A shield defending all of the actual strike's damage is a valid no-HP
 // loss, and does not fabricate a damage receipt. Then ordinary dodges.
 start(a);offer(a,7);accept(a,'altarTrial');r('p.inv=0;p.wardRank=1;p.wardCD=0;var oldHp=p.hp;idle(2.2)');assert(r('e.phase==="active"&&e.altarTrial.resolved===1&&!e.altarTrial.hurt&&p.hp===oldHp&&p.wardCD>0'));
 rows.push({viewport:view,hz,all20Exact:true,paidAll8Exact:true,layouts,modesExact:true,failuresNoReward:true,defenseNoHpLoss:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
