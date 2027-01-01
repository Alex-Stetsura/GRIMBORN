// Actual TEST.143 index runtime, native Canvas, controlled encounter routes.
// Direct placement happens only at the long-distance start of a field/quest
// fixture. Every fork, station and secret interaction uses actual walking/E.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-cave-replay';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
// Only remove transient fixture-hit glyphs from static proof frames after
// scripted kills; all real geometry/progress, loot, native art and live
// enemy warnings remain. No runtime change or game-play reset.
const proof=(a,w,name)=>{if(['old-stationary','two-complete','quest-complete'].includes(name))a.run('clearEffects()');a.run('render()');fs.writeFileSync(path.join(out,`${w}-${name}.png`),a.nativeGame.toBuffer('image/png'));return hash(a.nativeGame);};
const results=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 r('var alternatives=0,questWarnings=0;GameEvents.on("boss:warn",e=>{if(e===sideQuest?.boss)questWarnings++});GameEvents.on("chapter:replay-field-complete",()=>alternatives++)');
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest,secret=sideSecret;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};`;
 const finder=`var findWalk=(start,end)=>{
  const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
  const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
  while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
   if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
   for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
  }return null;
 };`;
 function begin(z=a){z.resetSeed();z.run('hero=0;map=1;save.campaign.unlocked[1]=true;start({cinematic:false});'+init+finder);if(z===a)r('alternatives=questWarnings=0');}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function win(z=a){const beforeGold=z.run('save.gold');z.run('time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal");completeGuardianVictory()');assert(z.run('state==="over"&&CampaignProgress.isCleared(1)&&save.campaign.victories[1]>0'));return z.run('save.gold')-beforeGold;}
 function choose(){r('main();map=1;openCampaignMaps()');assert(r('ChapterReplayChoice.available(1)&&ChapterReplayChoice.select(true)'));assert(a.get('panel').innerHTML.includes('✓ ЭХО ПОД КАМНЕМ'));r('main()');assert(a.get('panel').innerHTML.includes('Эхо под камнем'));}
 function quest(z=a,complete=true,foreign=false){
  z.run('var approach=findWalk(p,sq);if(!approach)throw Error("no legal quest approach");for(const v of approach.path)walk(v);update(dt);render()');use(z);assert(z.run('sq.phase==="offer"&&state==="sideQuest"&&resolveSideQuest(sq.id,true)'));z.run('step()');
  assert(z.run('sq.spawned&&sq.targets.length===3&&sq.points.length===3'));
  if(!complete)return;
  // Native recurring boss AI remains live while the hero collects. A
  // scripted lethal hit finishes the deterministic fixture after the real
  // movement/hold, not before.
  z.run('var priorWarnings='+ (z===a?'questWarnings':'0') +';step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};idle(2.2)');
  // Actual movement and hold around the original three shards. No auto grant.
  z.run('var prior=JSON.stringify(sq.points);for(const v of sq.points){var path=findWalk(p,v);if(!path)throw Error("no shard path");for(const a of path.path)walk(a);idle(1.3)}');
  assert(z.run('sq.points.every(v=>v.done)&&sq.phase==="active"&&!sq.rewarded'));
  if(z===a){assert(r('questWarnings>priorWarnings&&sq.targets.every(e=>!e.dead)'));proof(a,w,'shards-collected');}
  z.run(foreign?'for(const t of sq.targets)hit(t,1e9,"normal",{ownerId:"foreign"});step()':'killTargets(sq);step()');
  assert(z.run('sq.phase==="done"&&sq.rewarded'));z.run('step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()}');
 }
 function route(z=a){
  z.run('var path=findWalk(p,q.fork);if(!path)throw Error("no legal route walk");for(const v of path.path)walk(v);walk(q.safe[0]);for(const v of q.safe.slice(1))walk(v)');assert(z.run('q.phase==="done"&&q.rewarded'));
 }
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,time,state})');
 const clean=z=>z.run('var copy=JSON.parse(JSON.stringify(save));delete copy.story.caveEchoReplay;JSON.stringify(copy)');
 // first-run map menu and exact default gameplay
 for(const z of [a,old])z.run('main();map=1;save.campaign.unlocked[1]=true;openCampaignMaps()');
 assert(!r('ChapterReplayChoice.available(1)||ChapterReplayChoice.select(true)'));assert.equal(a.get('panel').innerHTML,old.get('panel').innerHTML);
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 // Genuine original clear without route; old commission remains unpaid.
 for(const z of [a,old])win(z);assert(!r('ChapterJourney.record(1)||ChapterJourney.replayRecord()'));assert.equal(clean(a),clean(old));
 // Exact default replay after clear and untouched original arrow.
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=1;update(dt);}mx=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 const defaultTarget=JSON.parse(old.run('JSON.stringify(ChapterJourney.target())'));assert.equal(defaultTarget.name,'Развилка штольни');proof(old,w,'old-default');
 choose();assert.equal(clean(a),clean(old));fs.writeFileSync(path.join(out,w+'-menu.html'),a.get('panel').innerHTML);
 begin();begin(old);assert(r('ChapterReplayChoice.caveActive()&&ChapterJourney.target().x===sq.x&&ChapterJourney.target().y===sq.y&&ChapterJourney.status().includes("три осколка")'));assert.equal(trace(a),trace(old));
 // Native pointer and north-up atlas differ by choice, no cache disclosure.
 for(const z of [a,old]){
  z.run('save.mapChart=true;update(dt);render()');proof(z,w,z===a?'new-target':'old-target');
  const cv=require('@napi-rs/canvas').createCanvas(420,285),el=z.get('fullMap');el.width=cv.width;el.height=cv.height;el.getContext=()=>cv.getContext('2d');
  z.run('pause();worldMap();atlasZoom(true);drawAtlas("fullMap",1000,true)');assert(cv.getContext('2d').getImageData(0,0,1,1).data[3]>0);
  assert(z.run('atlasMarkers(true).some(v=>v.x===ChapterJourney.target(true).x&&v.y===ChapterJourney.target(true).y)&&!atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)'));
  fs.writeFileSync(path.join(out,w+'-'+(z===a?'new':'old')+'-atlas.png'),cv.toBuffer('image/png'));z.run('resume()');
 }
 const altTarget=JSON.parse(r('JSON.stringify(ChapterJourney.target())'));assert.notEqual(altTarget.x,defaultTarget.x);const huds={old:old.get('boss').textContent,new:a.get('boss').textContent};assert(huds.old.includes('Разведать путь')&&huds.new.includes('три осколка'));
 // Honest alternative: do actual quest; identical old payout at its site,
 // no original commission or lore until the actual final Guardian.
 for(const z of [a,old])quest(z);assert(r('alternatives===1&&ChapterJourney.status().includes("ЭХО ПОД КАМНЕМ ✓")&&!ChapterJourney.replayRecord()&&!ChapterJourney.record(1)'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(clean(a),clean(old));
 r('GameEvents.emit("sidequest:complete",{ownerId:"solo",map:1,id:"crystalEcho",secret:false})');assert.equal(r('alternatives'),1);
 assert.equal(win(a),win(old));assert(r('ChapterJourney.replayRecord()&&!ChapterJourney.record(1)&&!ChapterJourney.settle(true)'));assert.equal(clean(a),clean(old));r('StoryUI.openJournal()');assert(a.get('panel').innerHTML.includes('Свидетельство о шахте пережило победу'));fs.writeFileSync(path.join(out,w+'-journal.html'),a.get('panel').innerHTML);
 // Replay original physical route alongside alternate quest, preserving
 // the old first route commission (even if alternative was selected).
 choose();begin();begin(old);assert(r('ChapterReplayChoice.caveActive()'));
 for(const z of [a,old]){route(z);quest(z);}assert.equal(win(a),win(old));assert(r('ChapterJourney.record(1).outcome==="cover"&&ChapterJourney.replayRecord().outcome==="echo"'));assert.equal(clean(a),clean(old));
 // Old commission and lore do not pay twice on another dual-completion.
 const first=JSON.parse(r('JSON.stringify(ChapterJourney.replayRecord())'));choose();begin();begin(old);for(const z of [a,old]){route(z);quest(z);}assert.equal(win(a),win(old));assert.deepEqual(JSON.parse(r('JSON.stringify(ChapterJourney.replayRecord())')),first);assert.equal(clean(a),clean(old));
 // Fresh alternate record tests: death after genuine quest, abort/decline,
 // fake event or foreign owner never write a new lore entry.
 r('delete save.story.caveEchoReplay');choose();begin();quest();r('p.hp=0;finish(false)');assert(!r('ChapterJourney.replayRecord()'));r('main();map=1;start()');assert(!r('ChapterReplayChoice.caveActive()')&&r('ChapterJourney.target()?.name==="Развилка штольни"'));
 choose();begin();quest(a,false);r('sideQuestCancel()');assert(!r('ChapterJourney.replayRecord()'));win();assert(!r('ChapterJourney.replayRecord()'));
 choose();begin();quest(a,false);r('time=sq.deadline+.01;sideQuestUpdate(dt)');assert(r('sq.phase==="failed"&&!ChapterJourney.replayRecord()'));win();assert(!r('ChapterJourney.replayRecord()'));
 choose();begin();quest();r('time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal",{ownerId:"foreign"});completeGuardianVictory()');assert(!r('ChapterJourney.replayRecord()'));
 choose();begin();r('GameEvents.emit("sidequest:complete",{ownerId:"solo",map:1,id:"crystalEcho",secret:false})');assert.equal(r('alternatives'),0);quest(a,true,true);assert.equal(r('alternatives'),0);win();assert(!r('ChapterJourney.replayRecord()'));
 // No alternative selection leaks to expedition or challenge.
 choose();r('start({expedition:true})');assert(r('Expedition.active()&&!ChapterReplayChoice.caveActive()&&!ChapterJourney.target()'));
 choose();r('save.challengeUnlocked=true;chosenChallenge="dash";start()');assert(!r('ChapterReplayChoice.caveActive()||ChapterJourney.target()'));
 r('main();chosenChallenge=null;map=1;start()');assert(r('ChapterJourney.target()?.name==="Развилка штольни"'));
 results.push({viewport:view,hz,firstAndDefaultExact:true,originalTarget:defaultTarget,alternateTarget:altTarget,huds,oneLoreNoExtraGold:true,firstRouteRewardPreserved:true,repeatNoGold:true,resetDeathAbortForeign:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
