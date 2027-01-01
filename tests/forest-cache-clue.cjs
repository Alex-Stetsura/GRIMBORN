// Actual TEST.149 index runtime, native Canvas, controlled encounter routes.
// Actual walking from spawn to the bridge, tree-root cache and E; only
// final Guardian kills and collision-negative cases are controlled fixtures.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-forest-cache';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
// Integrated TEST.150 also intentionally replaces the original cache vessel art.
// At the old first-run cache retain exact gameplay and require every changed pixel
// to be within the same old local secret envelope; all other frame checks stay exact.
function sameSceneExceptCache(a,old){const [x,y,W,H]=old.run('[X(sideSecret.x),Y(sideSecret.y),W,H]'),cv=old.nativeGame,nv=a.nativeGame;assert.equal(nv.width,cv.width);assert.equal(nv.height,cv.height);const sx=cv.width/W,sy=cv.height/H,pa=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,pb=nv.getContext('2d').getImageData(0,0,nv.width,nv.height).data;let changed=0;for(let i=0;i<pa.length;i+=4){if(pa[i]===pb[i]&&pa[i+1]===pb[i+1]&&pa[i+2]===pb[i+2]&&pa[i+3]===pb[i+3])continue;changed++;const o=i>>2,px=(o%cv.width)/sx,py=Math.floor(o/cv.width)/sy;assert(px>=x-27&&px<=x+27&&py>=y-30&&py<=y+11,'unexpected change outside old cache envelope '+px+','+py);}assert(changed>10,'expected intentional cache art change');return changed;}
const proof=(z,w,name)=>{z.run('render()');fs.writeFileSync(path.join(out,`${w}-${name}.png`),z.nativeGame.toBuffer('image/png'));};
const results=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var secret=sideSecret;var walking=0;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v),old={x:p.x,y:p.y};mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();walking+=dist(old,p);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');if(state!=="play")throw Error('unexpected state '+state);if(dist(old,p)<1e-8)throw Error('walk stalled at '+JSON.stringify(old));}mx=my=0;if(loops>=2400)throw Error('walk stalled');};`;
 const finder=`var findWalk=(start,end)=>{
  const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
  const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
  while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
   if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
   for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
  }return null;
 };`;
 function begin(z=a,map=0){z.resetSeed();z.run(`main();hero=0;map=${map};level=0;save.campaign.unlocked[map]=true;start({cinematic:false});`+init+finderTravel());}
 function finderTravel(){return finder+';var travel=v=>{const route=findWalk(p,v);if(!route)throw Error("no legal path");for(const pt of route.path)walk(pt)};';}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function win(z=a){z.run('time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal");completeGuardianVictory()');assert(z.run('state==="over"&&guardianRun.enemy.dead&&guardianRun.enemy.killOwnerId==="solo"&&CampaignProgress.isCleared(0)'));}
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,time,state})');
 const campaign=z=>z.run('JSON.stringify(save.campaign)');
 function hidden(z=a){assert(z.run('!secret.discovered&&!secret.rewarded&&secret.phase==="waiting"&&!sideQuestMarkers().some(v=>v.x===secret.x&&v.y===secret.y)&&!atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)&&(!secret.clue||!atlasMarkers(true).some(v=>v.x===secret.clue.x&&v.y===secret.clue.y))'));}
 function openCache(z=a){const g=z.run('gold'),xp=z.run('p.xp');assert(z.run('secret.discovered&&!secret.rewarded&&state==="play"'));use(z);assert(z.run('secret.phase==="offer"&&state==="sideQuest"'));assert(z.run('resolveSideQuest(secret.id,true)'));assert(z.run('secret.phase==="done"&&secret.rewarded'));assert.equal(z.run('gold')-g,z.run('Economy.amount(SIDE_QUEST_REWARD.secretGold)'));assert.equal(z.run('p.xp')-xp,8);assert(!z.run('resolveSideQuest(secret.id,true)||sideQuestGrant(secret)'));return {gold:z.run('gold')-g,xp:z.run('p.xp')-xp};}
 // First run all eight maps exact, including original Forest cache coordinates.
 for(let m=0;m<8;m++){
  for(const z of [a,old]){begin(z,m);z.run('for(let i=0;i<Math.ceil(3/dt);i++){mx=1;update(dt);}mx=0;render()');}
  assert.equal(trace(a),trace(old),'first state map '+m);assert.equal(hash(a.nativeGame),hash(old.nativeGame),'first Canvas map '+m);
 }
 for(const z of [a,old]){begin(z);hidden(z);z.run('travel(secret);step()');proof(z,w,z===a?'first-cache':'old-first-cache');}
 assert.equal(trace(a),trace(old));const firstCacheChangedPixels=sameSceneExceptCache(a,old);const oldReward=openCache(old),firstReward=openCache(a);assert.deepEqual(firstReward,oldReward);
 for(const z of [a,old])win(z);assert.equal(campaign(a),campaign(old));assert.equal(r('save.campaign.victories[0]'),1);
 const routes=[];
 for(const side of ['west','east']){
  begin();begin(old);hidden();hidden(old);
  assert(r('secret.clue&&secret.clue.left==='+String(side==='west')+'&&dist(secret,secret.clue)>250&&!LocationGeometry.blocked(0,secret.x,secret.y,42)'));
  const pos=r('JSON.stringify({x:secret.x,y:secret.y,clue:secret.clue})');
  const prior=r('JSON.stringify(save)');assert(!r('ForestCacheClue.inspect()'));assert(!r('ForestCacheClue.prompt()'));
  // Ordinary run baseline exact apart from the one intentionally relocated cache.
  const other=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,route:RouteChoices.current,time,state})');assert.equal(other(a),other(old));
  for(const z of [a,old]){z.run('render()');}assert.equal(hash(a.nativeGame),hash(old.nativeGame));
  const g=r('gold'),xp=r('p.xp');
  if(side==='west'){
   r('var direct=findWalk(p,secret),via=findWalk(p,secret.clue);if(!direct||!via)throw Error("no legal global approach");var occluded={x:secret.clue.x-40,y:secret.clue.y-100};travel(occluded);step();render()');hidden();assert(r('dist(p,secret.clue)<110&&LocationGeometry.firstBlock(0,p.x,p.y,secret.clue.x-p.x,secret.clue.y-p.y,0)&&!ForestCacheClue.inspect()'));const occludedFrame=hash(a.nativeGame);r('ForestCacheClue.draw()');assert.equal(hash(a.nativeGame),occludedFrame);
   r('travel({x:secret.clue.x+23,y:secret.clue.y});step()');
   assert(r('ForestCacheClue.near()&&dist(p,secret)>115'));assert.equal(a.get('sideQuestInteract').textContent,'ЗАРУБКА ДОЗОРНОГО · E');hidden();proof(a,w,'west-mark');
   r('save.mapChart=false');hidden();use(a);assert(r('secret.clue.read&&!secret.discovered&&state==="play"'));assert.match(a.get('toast').textContent,/ЗАПАДНЫЙ БЕРЕГ/);assert.equal(r('gold'),g);assert.equal(r('p.xp'),xp);
   r('save.mapChart=true;pause()');hidden();assert(!r('ForestCacheClue.inspect()'));r('resume()');assert(!r('secret.discovered'));assert.equal(r('JSON.stringify(save)'),prior);
   // Actual authored bank route rather than a straight obstructed arrow.
   r('for(const v of secret.clue.path)walk(v);step()');
  }else{
   r('var direct=findWalk(p,secret),via=findWalk(p,secret.clue);if(!direct||!via)throw Error("no legal global approach");travel({x:secret.clue.x+23,y:secret.clue.y});step()');
   assert(r('ForestCacheClue.near()'));hidden();proof(a,w,'east-mark');use(a);assert.match(a.get('toast').textContent,/ВОСТОЧНЫЙ БЕРЕГ/);hidden();
   r('for(const v of secret.clue.path)walk(v);step()');
  }
  assert(r('secret.discovered&&!secret.rewarded&&!ForestCacheClue.prompt()&&sideQuestMarkers().some(v=>v.x===secret.x&&v.y===secret.y)'));proof(a,w,side+'-cache');
  assert.deepEqual(openCache(),oldReward);const metrics=JSON.parse(r('JSON.stringify({walking,direct:direct.distance,via:via.distance,x:secret.x,y:secret.y,root:secret.clue.root})'));routes.push({side,...metrics});
  // Baseline old secret: exact same reward and settlement including true Guardian.
  old.run('travel(secret);step()');assert.deepEqual(openCache(old),oldReward);win(a);win(old);assert.equal(campaign(a),campaign(old));assert.equal(r('save.gold'),old.run('save.gold'));
 }
 assert.equal(r('save.campaign.victories[0]'),3);
 for(let m=1;m<8;m++){for(const z of [a,old]){begin(z,m);z.run('for(let i=0;i<Math.ceil(2/dt);i++)update(dt);render()');}assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));}
 // No map pin even with purchased map; a direct route (without reading) works.
 begin();const west=r('JSON.stringify({x:secret.x,y:secret.y})');assert(r('secret.clue.left&&!secret.clue.read'));hidden();r('travel(secret);step()');assert(r('secret.discovered&&!secret.clue.read'));assert.deepEqual(openCache(),oldReward);
 // Quit/death don't reroll. Preserve actual prior victory count.
 r('pause();finish(false)');assert.equal(r('save.campaign.victories[0]'),3);begin();assert.equal(r('JSON.stringify({x:secret.x,y:secret.y})'),west);r('p.hp=0;finish(false)');assert.equal(r('save.campaign.victories[0]'),3);begin();assert.equal(r('JSON.stringify({x:secret.x,y:secret.y})'),west);
 // Read-only invalid old save cannot activate this path, after restore normal.
 const oldCount=r('save.campaign.victories[0]');r('save.campaign.victories[0]=1.5');assert(!r('ForestCacheClue.layout()'));r(`save.campaign.victories[0]=${oldCount}`);
 // Both roots comparable, no more than 6% route difference from actual spawn.
 assert(Math.abs(routes[0].direct-routes[1].direct)/Math.max(routes[0].direct,routes[1].direct)<.06);
 results.push({viewport:view,hz,allEightOriginalExact:true,firstCacheChangedPixels,routes,reward:oldReward,noMapPin:true,directFind:true,noReroll:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
