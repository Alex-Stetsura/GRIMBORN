// Actual TEST.147 index runtime, native Canvas, controlled encounter routes.
// Every crypt, oath, route-choice and return uses native walking/E, with
// deterministic A* paths, no direct placement. Guard kills are controlled.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-necropolis-variation';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
// Static native proof before each controlled guard kill.
const proof=(a,w,name)=>{if(fs.existsSync(path.join(out,`${w}-${name}.png`)))return;a.run('render()');fs.writeFileSync(path.join(out,`${w}-${name}.png`),a.nativeGame.toBuffer('image/png'));return hash(a.nativeGame);};
const results=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 for(const z of [a,old])z.run('var broken=[],recovered=[];GameEvents.on("expedition:ash-oath-broken",e=>broken.push(e));GameEvents.on("expedition:ash-recovered",e=>recovered.push(e))');
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=Expedition.snapshot();var walking=0;var step=()=>{time+=dt;updatePlayer(dt);Expedition.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v),old={x:p.x,y:p.y};mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();walking+=dist(old,p);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');if(state!=="play")throw Error("unexpected state "+state);if(dist(old,p)<1e-8)throw Error('walk stalled at '+JSON.stringify(old));}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};`;
 const finder=`var findWalk=(start,end)=>{
  const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
  const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
  while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
   if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
   for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
  }return null;
 };var travel=v=>{const route=findWalk(p,v);if(!route)throw Error("no legal path to "+JSON.stringify(v));for(const pt of route.path)walk(pt)};`;
 function begin(z=a){z.resetSeed();z.run('main();hero=0;map=6;level=0;save.campaign.unlocked[6]=true;Expedition.open();if(!Expedition.begin())throw Error("expedition refused");'+init+finder+';broken=[];recovered=[]');}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function land(z=a,which='east'){assert(z.run(`q.sites.length===3&&q.sites.every((s,i)=>s.need===(i===2?2:1)&&s.x${which==='west'?'<':'>'}0&&s.spawns.every(v=>!LocationGeometry.blocked(6,v.x,v.y,15)&&!LocationGeometry.firstBlock(6,v.x,v.y,s.x-v.x,s.y-v.y,12)))`));}
 function seek(i,z=a,complete=true,foreign=false){
  z.run(`var s=q.sites[${i}];travel(s.source);step()`);use(z);assert(z.run('q.phase==="lure"&&s.started&&s.holders.length===s.need'));
  if(!complete)return;
  // Bound enemies must reject a strike before actual seal contact.
  z.run('for(const e of s.holders){const hp=e.hp,kk=kills,gg=gems.length;hit(e,1e9);if(e.hp!==hp||e.dead||kills!==kk||gems.length!==gg)throw Error("outside damage credit");}');
  // Actual input, not a placed hero; bound guards keep moving natively.
  z.run('p.inv=1000;var normalStep=step;step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);Expedition.update(dt);atlasTravel()};walk(s);walk(s.bait);');
  z.run('var loops=0;while(s.holders.some(e=>!e.ashOath.released)&&loops++<12){const bait=NecropolisAshes.lurePoint(s);if(dist(p,bait)>2)travel(bait);idle(3);}');
  assert(z.run('s.holders.every(e=>e.ashOath.released&&!e.dead)'));
  if(i===2)proof(z,w,(z===a?'new':'old')+'-'+(z.run('q.westernCrypts')?'west':'east')+'-double');
  z.run(foreign?'for(const e of s.holders)hit(e,1e9,"normal",{ownerId:"foreign"});step()':'for(const e of s.holders)hit(e,1e9,"normal");step()');
  if(foreign){assert(z.run('q.phase==="lure"&&!s.done&&s.holders.every(e=>!e.expeditionKilled)'));return;}
  assert(z.run('q.phase==="claim"&&s.holders.every(e=>e.dead&&e.expeditionKilled&&e.killOwnerId==="solo")'));
  z.run('step=normalStep;travel(s);step()');use(z);assert(z.run(`s.done&&q.recovered===${i+1}`));assert(!z.run('q.phase==="claim"'));
 }
 function mission(mode,z=a){
  for(let i=0;i<2;i++)seek(i,z);
  assert(z.run('q.phase==="choice"&&q.recovered===2&&!Expedition.settle(true)'));use(z);assert(z.run('state==="expedition-choice"'));assert(z.run(`Expedition.choose("${mode}")`));assert(!z.run('Expedition.choose("risk")'));
  if(mode==='risk')seek(2,z);
  const gold=z.run('save.gold');assert(z.run('q.phase==="return"&&!Expedition.settle(true)'));
  z.run('travel(q.camp);step()');use(z);assert(z.run('state==="over"&&q.settled&&!Expedition.settle(true)'));
  return {gold:z.run('save.gold')-gold,walking:z.run('walking'),time:z.run('time'),oaths:z.run('broken.length'),records:z.run('recovered.length')};
 }
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,exp:Expedition.snapshot(),time,state})');
 // Ordinary map remains exact even before any expedition.
 for(const z of [a,old]){z.resetSeed();z.run('main();hero=0;map=6;level=0;save.campaign.unlocked[6]=true;start();gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();for(let i=0;i<'+Math.ceil(5*hz)+';i++)update(1/'+hz+');render()');}
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 const gates=r('JSON.stringify(save.campaign)'),relics=r('JSON.stringify(save.relics)');
 // First expedition exact old east, both runtime state and native Canvas.
 begin();begin(old);land();land(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=1;update(dt);}mx=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 const rows=[];
 for(const [i,mode] of ['safe','risk','risk','safe'].entries()){
  if(i){begin();begin(old);}
  const which=i%2?'west':'east';land(a,which);land(old);
  assert.equal(!!r('q.westernCrypts'),which==='west');
  if(i<2){
   proof(a,w,which+'-start');const cv=require('@napi-rs/canvas').createCanvas(420,285),el=a.get('fullMap');el.width=cv.width;el.height=cv.height;el.getContext=()=>cv.getContext('2d');
   r('pause();worldMap();atlasZoom(true);drawAtlas("fullMap",1000,true)');assert(cv.getContext('2d').getImageData(0,0,1,1).data[3]>0);fs.writeFileSync(path.join(out,w+'-'+which+'-atlas.png'),cv.toBuffer('image/png'));r('resume()');
  }
  const metrics=mission(mode,a),reference=mission(mode,old);assert.equal(metrics.gold,reference.gold);assert.equal(metrics.oaths,mode==='risk'?4:2);assert.equal(metrics.records,mode==='risk'?3:2);assert.equal(r('JSON.stringify(save.expeditionNecropolis)'),old.run('JSON.stringify(save.expeditionNecropolis)'));
  assert.equal(r('JSON.stringify(save.campaign)'),gates);assert.equal(r('JSON.stringify(save.relics)'),relics);assert(!r('save.pendingSoul'));
  assert.equal(r('save.expeditionNecropolis.clears'),i+1);rows.push({which,mode,metrics,reference});
 }
 // Failures and foreign ownership never advance parity or pay (now east).
 const beforeSave=r('JSON.stringify(save.expeditionNecropolis)'),beforeGold=r('save.gold');
 for(const end of ['death','exit','timeout','foreign']){
  begin();land();assert(!r('q.westernCrypts'));seek(0,a,end==='foreign',end==='foreign');
  if(end==='death')r('p.hp=0;update(.04)');
  else if(end==='timeout')r('time=720;Expedition.update(.04)');
  else r('pause();finish(false)');
  assert(r('state==="over"'));assert.equal(r('save.gold'),beforeGold);assert.equal(r('JSON.stringify(save.expeditionNecropolis)'),beforeSave);
 }
 // Complete one genuine safe return, then an abandoned west attempt must
 // retry identical coordinates (no manual reroll).
 begin();land();mission('safe');assert(r('save.expeditionNecropolis.clears===5'));begin();land(a,'west');const western=r('JSON.stringify(q.sites.map(s=>s.source))');r('pause();finish(false)');begin();assert.equal(r('JSON.stringify(q.sites.map(s=>s.source))'),western);
 // Save-transfer continues using its original ledger fields only.
 r('main();level=0');assert(r('JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionNecropolis)===JSON.stringify(save.expeditionNecropolis)'));
 // Ordinary play after an odd count is still ordinary; malformed count
 // cannot select a western route. Both tests are read-only plan checks.
 r('main();map=6;start();');assert(r('!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.current'));
 r('var oldClears=save.expeditionNecropolis.clears;save.expeditionNecropolis.clears=1.5;');assert(!r('NecropolisAshes.routePlan().west'));r('save.expeditionNecropolis.clears=oldClears');
 results.push({viewport:view,hz,ordinaryExact:true,firstEastExact:true,rows,failuresNoReroll:true,saveTransferExact:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
