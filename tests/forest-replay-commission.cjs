// Actual TEST.144 index runtime, native Canvas, controlled encounter routes.
// Direct placement happens only at the long-distance start of a field/quest
// fixture. Every fork, station and secret interaction uses actual walking/E.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-forest-replay';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
// Only remove transient fixture-hit glyphs from static proof frames after
// scripted kills; all real geometry/progress, loot, native art and live
// enemy warnings remain. No runtime change or game-play reset.
const proof=(a,w,name)=>{if(fs.existsSync(path.join(out,`${w}-${name}.png`)))return;if(['old-stationary','two-complete','quest-complete'].includes(name))a.run('clearEffects()');a.run('render()');fs.writeFileSync(path.join(out,`${w}-${name}.png`),a.nativeGame.toBuffer('image/png'));return hash(a.nativeGame);};
const results=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 for(const z of [a,old])z.run('var events=[],trapReleases=0,trapHits=0;GameEvents.on("chapter:replay-field-complete",e=>events.push(e.outcome));GameEvents.on("forest:trap-released",()=>trapReleases++);GameEvents.on("forest:trap-hit",()=>trapHits++)');
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest,secret=sideSecret;var crossed=0;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel();const b=q.forest?.bridge;if(b&&p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h)crossed++};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};`;
 const finder=`var findWalk=(start,end)=>{
  const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
  const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
  while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
   if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
   for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
  }return null;
 };`;
 function begin(z=a){z.resetSeed();z.run('hero=0;map=0;level=0;start({cinematic:false});'+init+finder+';events=[];trapReleases=trapHits=0');}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function win(z=a,foreign=false){const beforeGold=z.run('save.gold');z.run('time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal",'+(foreign?'{ownerId:"foreign"}':'null')+');completeGuardianVictory()');assert(z.run('state==="over"&&CampaignProgress.isCleared(0)&&save.campaign.victories[0]>0'));return z.run('save.gold')-beforeGold;}
 function choose(){r('main();map=0;openCampaignMaps()');assert(r('ChapterReplayChoice.available(0)&&ChapterReplayChoice.select(true)'));assert(a.get('panel').innerHTML.includes('✓ ПЕРЕПРАВА'));r('main()');assert(a.get('panel').innerHTML.includes('переправа'));}
 function quest(z=a){
  z.run('var approach=findWalk(p,sq);if(!approach)throw Error("no legal quest approach");for(const v of approach.path)walk(v);update(dt);render()');use(z);assert(z.run('sq.phase==="offer"&&state==="sideQuest"&&resolveSideQuest(sq.id,true)'));z.run('step();killTargets(sq);step()');
  assert(z.run('sq.spawned&&sq.targets.length===3&&sq.phase==="done"&&sq.rewarded'));
 }
 function route(mode,z=a,complete=true,foreign=false){
  z.run('var path=findWalk(p,q.fork);if(!path)throw Error("no legal route walk");for(const v of path.path)walk(v);crossed=0');assert(z.run('q.phase==="choice"'));
  proof(z,w,(z===a?'new':'old')+'-'+mode+'-fork');
  z.run(`walk(q.${mode}[0])`);assert(z.run(`q.phase==="active"&&q.selected==="${mode}"`));
  if(!complete)return;
  if(mode==='risk'){
   assert(z.run('q.targets.length===3&&q.targets.every(e=>!e.dead)'));
   z.run('var savedStep=step;step=()=>{savedStep();updateEnemies(dt)};walk(q.forest.lever);idle(2.4)');assert(z.run('ForestWatch.canRelease()'));use(z);assert(z.run('trapReleases===1&&q.forest.triggeredAt!==null'));
   proof(z,w,(z===a?'new':'old')+'-trap');
   z.run('idle(2.0);step=savedStep');assert(z.run('q.forest.spent'));
   z.run(foreign?'for(const t of q.targets)if(!t.dead)hit(t,1e9,"normal",{ownerId:"foreign"});step()':'killTargets(q);step()');if(foreign){assert(z.run('q.phase==="failed"&&!q.rewarded'));return;}
   assert(z.run('q.targets.every(e=>e.dead&&e.routeKilled&&e.killOwnerId==="solo")'));
  }
  for(let i=1;i<(mode==='risk'?4:5);i++){z.run(`walk(q.${mode}[${i}])`);if(i===2)proof(z,w,(z===a?'new':'old')+'-'+mode+'-mid');}assert(z.run('q.phase==="done"&&q.rewarded'));
  assert(z.run(mode==='risk'?'crossed>0':'crossed===0&&!q.spawned&&q.targets.length===0&&!q.forest.triggeredAt'));
  proof(z,w,(z===a?'new':'old')+'-'+mode+'-end');
  const cv=require('@napi-rs/canvas').createCanvas(420,285),el=z.get('fullMap');el.width=cv.width;el.height=cv.height;el.getContext=()=>cv.getContext('2d');z.run('pause();worldMap();atlasZoom(false);drawAtlas("fullMap",1000,true)');assert(cv.getContext('2d').getImageData(0,0,1,1).data[3]>0);const file=path.join(out,w+'-'+(z===a?'new':'old')+'-'+mode+'-path.png');if(!fs.existsSync(file))fs.writeFileSync(file,cv.toBuffer('image/png'));z.run('resume()');
 }
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,time,state})');
 const clean=z=>z.run('var copy=JSON.parse(JSON.stringify(save));delete copy.story.forestBridgeReplay;JSON.stringify(copy)');
 // first-run map menu and exact default gameplay
 for(const z of [a,old])z.run('main();map=0;openCampaignMaps()');
 assert(!r('ChapterReplayChoice.available(0)||ChapterReplayChoice.select(true)'));assert.equal(a.get('panel').innerHTML,old.get('panel').innerHTML);
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 // Genuine first clear without Watcher quest; no old chapter reward yet.
 for(const z of [a,old])win(z);assert(!r('ChapterJourney.record(0)||Object.keys(ChapterJourney.forestReplayRecords()).length'));assert.equal(clean(a),clean(old));
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=1;update(dt);}mx=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 const defaultTarget=JSON.parse(old.run('JSON.stringify(ChapterJourney.target())'));assert.equal(defaultTarget.name,'Дозорный знак');proof(old,w,'old-default');
 choose();assert.equal(clean(a),clean(old));fs.writeFileSync(path.join(out,w+'-menu.html'),a.get('panel').innerHTML);
 begin();begin(old);assert(r('ChapterReplayChoice.activeFor(0)&&ChapterJourney.target().x===q.fork.x&&ChapterJourney.target().y===q.fork.y&&ChapterJourney.status().includes("переправу")'));assert.equal(trace(a),trace(old));
 // Actual current arrow and existing chart. No hidden cache marker.
 for(const z of [a,old]){
  z.run('save.mapChart=true;update(dt);render()');proof(z,w,z===a?'new-target':'old-target');
  const cv=require('@napi-rs/canvas').createCanvas(420,285),el=z.get('fullMap');el.width=cv.width;el.height=cv.height;el.getContext=()=>cv.getContext('2d');
  z.run('pause();worldMap();atlasZoom(true);drawAtlas("fullMap",1000,true)');assert(cv.getContext('2d').getImageData(0,0,1,1).data[3]>0);
  assert(z.run('atlasMarkers(true).some(v=>v.x===ChapterJourney.target(true).x&&v.y===ChapterJourney.target(true).y)&&!atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)'));
  fs.writeFileSync(path.join(out,w+'-'+(z===a?'new':'old')+'-atlas.png'),cv.toBuffer('image/png'));z.run('resume()');
 }
 const altTarget=JSON.parse(r('JSON.stringify(ChapterJourney.target())')),huds={old:old.get('boss').textContent,new:a.get('boss').textContent};assert(huds.old.includes('жетон')&&huds.new.includes('переправу'));
 // Red authentic ambush, log, crossing. Original payout exact; no lore
 // before genuine Forest Guardian victory, then first distinct record.
 for(const z of [a,old])route('risk',z);assert(r('events.length===1&&events[0]==="bridge"&&ChapterJourney.status().includes("ПЕРЕПРАВА ✓")&&!Object.keys(ChapterJourney.forestReplayRecords()).length&&!ChapterJourney.record(0)'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(clean(a),clean(old));
 const metrics={crossingFrames:r('crossed'),trapHits:r('trapHits'),trapReleases:r('trapReleases')};
 r('GameEvents.emit("route:complete",{ownerId:"solo",map:0,path:"risk"})');assert.equal(r('events.length'),1);
 assert.equal(win(a),win(old));assert(r('!!ChapterJourney.forestReplayRecords().bridge&&!ChapterJourney.forestReplayRecords().bank&&!ChapterJourney.record(0)&&!ChapterJourney.settle(true)'));assert.equal(clean(a),clean(old));
 // Green actual bank path + independent Last Watch first-reward proof.
 choose();begin();begin(old);for(const z of [a,old]){route('safe',z);quest(z);}assert(r('events.join(",")==="bank"&&!ChapterJourney.forestReplayRecords().bank'));
 assert.equal(win(a),win(old));assert(r('ChapterJourney.record(0).outcome==="watch"&&Object.keys(ChapterJourney.forestReplayRecords()).length===2'));assert.equal(clean(a),clean(old));
 r('StoryUI.openJournal()');assert(a.get('panel').innerHTML.includes('Засада на мосту уничтожена')&&a.get('panel').innerHTML.includes('Обход реки разведан'));fs.writeFileSync(path.join(out,w+'-journal.html'),a.get('panel').innerHTML);
 // Each path can repeat normally, never pays additional lore or old commission.
 const first=r('JSON.stringify(ChapterJourney.forestReplayRecords())');
 for(const mode of ['risk','safe']){choose();begin();begin(old);for(const z of [a,old]){route(mode,z);quest(z);}assert.equal(win(a),win(old));assert.equal(r('JSON.stringify(ChapterJourney.forestReplayRecords())'),first);assert.equal(clean(a),clean(old));}
 // Clear test lore only for negative run cases, never runtime mutation.
 r('delete save.story.forestBridgeReplay');choose();begin();route('safe');r('p.hp=0;finish(false)');assert(!r('Object.keys(ChapterJourney.forestReplayRecords()).length'));r('main();map=0;start()');assert(!r('ChapterReplayChoice.activeFor(0)')&&r('ChapterJourney.target()?.name==="Дозорный знак"'));
 choose();begin();route('safe',a,false);r('RouteChoices.cancel()');win();assert(!r('Object.keys(ChapterJourney.forestReplayRecords()).length'));
 choose();begin();route('safe',a,false);r('time=q.deadline+.01;RouteChoices.update(dt)');assert(r('q.phase==="failed"'));win();assert(!r('Object.keys(ChapterJourney.forestReplayRecords()).length'));
 choose();begin();route('risk',a,true,true);assert.equal(r('events.length'),0);win();assert(!r('Object.keys(ChapterJourney.forestReplayRecords()).length'));
 choose();begin();route('safe');win(a,true);assert(!r('Object.keys(ChapterJourney.forestReplayRecords()).length'));
 choose();begin();r('GameEvents.emit("route:complete",{ownerId:"solo",map:0,path:"safe"})');assert.equal(r('events.length'),0);win();assert(!r('Object.keys(ChapterJourney.forestReplayRecords()).length'));
 // Default unselected completion cannot record alternate; no leakage.
 begin();route('safe');win();assert(!r('Object.keys(ChapterJourney.forestReplayRecords()).length'));
 choose();r('start({expedition:true})');assert(r('Expedition.active()&&!ChapterReplayChoice.activeFor(0)&&!ChapterJourney.target()'));
 choose();r('save.challengeUnlocked=true;chosenChallenge="dash";start()');assert(!r('ChapterReplayChoice.activeFor(0)||ChapterJourney.target()'));
 r('main();chosenChallenge=null;map=0;start()');assert(r('ChapterJourney.target()?.name==="Дозорный знак"'));
 results.push({viewport:view,hz,firstAndDefaultExact:true,originalTarget:defaultTarget,alternateTarget:altTarget,huds,redMetrics:metrics,twoLoreNoExtraGold:true,firstWatchRewardPreserved:true,repeatNoGold:true,resetDeathAbortForeign:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
