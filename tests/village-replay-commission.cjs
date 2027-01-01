// Actual TEST.145 index runtime, native Canvas, controlled encounter routes.
// Direct placement happens only at the long-distance start of a field/quest
// fixture. Every fork, station and secret interaction uses actual walking/E.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-village-replay';fs.mkdirSync(out,{recursive:true});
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
 for(const z of [a,old])z.run('var events=[],fills=0,spills=0,pours=0,questWarnings=0;GameEvents.on("chapter:replay-field-complete",e=>events.push(e.outcome));GameEvents.on("village:water-filled",()=>fills++);GameEvents.on("village:water-spilled",()=>spills++);GameEvents.on("village:cart-cleansed",()=>pours++);GameEvents.on("boss:warn",e=>{if(e===sideQuest?.boss)questWarnings++});');
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest,secret=sideSecret;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};`;
 const finder=`var findWalk=(start,end)=>{
  const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
  const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
  while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
   if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
   for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
  }return null;
 };`;
 function begin(z=a){z.resetSeed();z.run('hero=0;map=2;level=0;save.campaign.unlocked[2]=true;start({cinematic:false});'+init+finder+';events=[];fills=spills=pours=questWarnings=0');}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function win(z=a,foreign=''){const beforeGold=z.run('save.gold');z.run('time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal",'+(foreign==='main'?'{ownerId:"foreign"}':'null')+')');assert(z.run('guardianRun.arm&&!guardianRun.arm.dead&&!guardianRun.defeated&&!completeGuardianVictory()'));if(z===a&&r('ChapterReplayChoice.activeFor(2)'))assert(!r('ChapterJourney.villageReplayRecord()')||r('ChapterJourney.replayProgress(2).done===1'));
  z.run('hit(guardianRun.arm,1e9,"normal",'+(foreign==='arm'?'{ownerId:"foreign"}':'null')+');completeGuardianVictory()');assert(z.run('state==="over"&&CampaignProgress.isCleared(2)&&save.campaign.victories[2]>0'));return z.run('save.gold')-beforeGold;}
 function choose(){r('main();map=2;openCampaignMaps()');assert(r('ChapterReplayChoice.available(2)&&ChapterReplayChoice.select(true)'));assert(a.get('panel').innerHTML.includes('✓ ДОЛГ МОГИЛЬЩИКА'));r('main()');assert(a.get('panel').innerHTML.includes('Долг могильщика'));}
 function quest(z=a,complete=true,foreign=false){
  z.run('var approach=findWalk(p,sq);if(!approach)throw Error("no legal quest approach");for(const v of approach.path)walk(v);update(dt);render()');use(z);assert(z.run('sq.phase==="offer"&&state==="sideQuest"&&resolveSideQuest(sq.id,true)'));z.run('step()');
  assert(z.run('sq.spawned&&sq.targets.length===3&&sq.cart&&sq.cart.water===0'));
  if(!complete)return;
  // Actual live boss warning before the controlled water-damage sequence.
  z.run('var savedStep=step;step=()=>{savedStep();updateEnemies(dt)};idle(2.2);step=savedStep');assert(z.run('questWarnings>0'));
  const route=hz===22?'short':'long';
  z.run(`for(const v of sq.cart.${route})walk(v);step()`);use(z);assert(z.run('sq.cart.water===2&&fills===1&&!sq.rewarded'));proof(z,w,(z===a?'new':'old')+'-filled');
  // Accepted native damage (controlled contact fixture). At 22Hz both
  // halves spill; refill physically at the well. At 60Hz one half survives.
  z.run('p.inv=0;takeDamage(8,{kind:"contact"});');assert(z.run('sq.cart.water===1&&spills===1'));
  if(hz===22){z.run('p.inv=0;takeDamage(8,{kind:"contact"});');assert(z.run('sq.cart.water===0&&spills===2&&!sq.rewarded'));use(z);assert(z.run('sq.cart.water===2&&fills===2'));}
  z.run(`for(const v of sq.cart.${route}.slice().reverse())walk(v);step()`);proof(z,w,(z===a?'new':'old')+'-carry');use(z);assert(z.run('sq.cart.cleansed&&sq.cart.water===0&&pours===1&&!sq.rewarded&&sq.targets.every(e=>!e.dead)'));
  proof(z,w,(z===a?'new':'old')+'-cleansed');
  z.run(foreign?'for(const t of sq.targets)hit(t,1e9,"normal",{ownerId:"foreign"});step()':'killTargets(sq);step()');assert(z.run('sq.phase==="done"&&sq.rewarded&&!sideQuestGrant(sq)'));
 }
 function route(z=a){
  z.run('var path=findWalk(p,q.fork);if(!path)throw Error("no legal route walk");for(const v of path.path)walk(v);walk(q.safe[0]);killTargets(q);walk(q.fork);idle(4.5);var ws=q.village.witnesses;var escort=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400&&q.phase==="active"){const dd=dist(p,v),lag=ws.some(w=>w.phase==="following"&&dist(w,p)>130);mx=lag?0:(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=lag?0:(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();}mx=my=0;if(loops>=2400)throw Error("escort stalled");};for(const v of q.safe.slice(1))escort(v);for(let i=0;i<Math.ceil(25/dt)&&q.phase==="active";i++)step()');
  assert(z.run('q.phase==="done"&&q.rewarded&&VillageWitnesses.delivered(q)===2'));
 }
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,time,state})');
 const clean=z=>z.run('var copy=JSON.parse(JSON.stringify(save));delete copy.story.villageDebtReplay;JSON.stringify(copy)');
 // first-run map menu and exact default gameplay
 for(const z of [a,old])z.run('main();map=2;save.campaign.unlocked[2]=true;openCampaignMaps()');
 assert(!r('ChapterReplayChoice.available(2)||ChapterReplayChoice.select(true)||ChapterJourney.replayProgress(2)'));assert.equal(a.get('panel').innerHTML,old.get('panel').innerHTML);
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 // Genuine first clear without witness route, no old commission yet.
 for(const z of [a,old])win(z);assert(!r('ChapterJourney.record(2)||ChapterJourney.villageReplayRecord()'));assert.equal(clean(a),clean(old));
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=1;update(dt);}mx=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 const defaultTarget=JSON.parse(old.run('JSON.stringify(ChapterJourney.target())'));assert.equal(defaultTarget.name,'Двор могильщика');proof(old,w,'old-default');
 choose();assert.equal(clean(a),clean(old));r('openCampaignMaps()');assert(a.get('panel').innerHTML.includes('Записи повторных поручений: 0/1'));fs.writeFileSync(path.join(out,w+'-menu-zero.html'),a.get('panel').innerHTML);r('main()');
 begin();begin(old);assert(r('ChapterReplayChoice.activeFor(2)&&ChapterJourney.target().x===sq.x&&ChapterJourney.target().y===sq.y&&ChapterJourney.status().includes("повозку")'));assert.equal(trace(a),trace(old));
 // Actual current arrow and existing chart. No hidden cache marker.
 for(const z of [a,old]){
  z.run('save.mapChart=true;update(dt);render()');proof(z,w,z===a?'new-target':'old-target');
  const cv=require('@napi-rs/canvas').createCanvas(420,285),el=z.get('fullMap');el.width=cv.width;el.height=cv.height;el.getContext=()=>cv.getContext('2d');
  z.run('pause();worldMap();atlasZoom(true);drawAtlas("fullMap",1000,true)');assert(cv.getContext('2d').getImageData(0,0,1,1).data[3]>0);
  assert(z.run('atlasMarkers(true).some(v=>v.x===ChapterJourney.target(true).x&&v.y===ChapterJourney.target(true).y)&&!atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)'));
  fs.writeFileSync(path.join(out,w+'-'+(z===a?'new':'old')+'-atlas.png'),cv.toBuffer('image/png'));z.run('resume()');
 }
 const altTarget=JSON.parse(r('JSON.stringify(ChapterJourney.target())')),huds={old:old.get('boss').textContent,new:a.get('boss').textContent};assert(huds.old.includes('свидетелей')&&huds.new.includes('повозку'));
 // Existing physical water carry and original payout; no field-only lore.
 for(const z of [a,old])quest(z);assert(r('events.length===1&&events[0]==="cart"&&ChapterJourney.status().includes("ДОЛГ МОГИЛЬЩИКА ✓")&&!ChapterJourney.villageReplayRecord()&&!ChapterJourney.record(2)'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(clean(a),clean(old));
 const metrics={fills:r('fills'),spills:r('spills'),pours:r('pours'),questWarnings:r('questWarnings')};
 r('GameEvents.emit("sidequest:complete",{ownerId:"solo",map:2,id:"bloodDebt",secret:false})');assert.equal(r('events.length'),1);
 assert.equal(win(a),win(old));assert(r('ChapterJourney.villageReplayRecord()&&!ChapterJourney.record(2)&&!ChapterJourney.settle(true)'));assert.equal(clean(a),clean(old));r('StoryUI.openJournal()');assert(a.get('panel').innerHTML.includes('Вода из деревенского колодца очистила'));fs.writeFileSync(path.join(out,w+'-journal.html'),a.get('panel').innerHTML);
 r('main();map=2;openCampaignMaps()');assert(a.get('panel').innerHTML.includes('Записи повторных поручений: 1/1'));fs.writeFileSync(path.join(out,w+'-menu-one.html'),a.get('panel').innerHTML);
 // Old witness commission first reward remains independent in same run.
 choose();begin();begin(old);for(const z of [a,old]){route(z);quest(z);}assert.equal(win(a),win(old));assert(r('ChapterJourney.record(2).outcome==="both"&&ChapterJourney.villageReplayRecord().outcome==="cart"'));assert.equal(clean(a),clean(old));
 const first=r('JSON.stringify(ChapterJourney.villageReplayRecord())');choose();begin();begin(old);for(const z of [a,old]){route(z);quest(z);}assert.equal(win(a),win(old));assert.equal(r('JSON.stringify(ChapterJourney.villageReplayRecord())'),first);assert.equal(clean(a),clean(old));
 // Clear fixture record only to test negative cases.
 r('delete save.story.villageDebtReplay');choose();begin();quest();r('p.hp=0;finish(false)');assert(!r('ChapterJourney.villageReplayRecord()'));r('main();map=2;start()');assert(!r('ChapterReplayChoice.activeFor(2)')&&r('ChapterJourney.target()?.name==="Двор могильщика"'));
 choose();begin();quest(a,false);r('sideQuestCancel()');win();assert(!r('ChapterJourney.villageReplayRecord()'));
 choose();begin();quest(a,false);r('time=sq.deadline+.01;sideQuestUpdate(dt)');assert(r('sq.phase==="failed"'));win();assert(!r('ChapterJourney.villageReplayRecord()'));
 choose();begin();quest(a,true,true);assert.equal(r('events.length'),0);win();assert(!r('ChapterJourney.villageReplayRecord()'));
 for(const owner of ['main','arm']){choose();begin();quest();win(a,owner);assert(!r('ChapterJourney.villageReplayRecord()'));}
 choose();begin();r('GameEvents.emit("village:water-filled",{id:sq.id});GameEvents.emit("village:cart-cleansed",{id:sq.id});GameEvents.emit("sidequest:complete",{ownerId:"solo",map:2,id:"bloodDebt",secret:false})');assert.equal(r('events.length'),0);win();assert(!r('ChapterJourney.villageReplayRecord()'));
 begin();quest();win();assert(!r('ChapterJourney.villageReplayRecord()'));
 choose();r('start({expedition:true})');assert(r('Expedition.active()&&!ChapterReplayChoice.activeFor(2)&&!ChapterJourney.target()'));
 choose();r('save.challengeUnlocked=true;chosenChallenge="dash";start()');assert(!r('ChapterReplayChoice.activeFor(2)||ChapterJourney.target()'));
 r('main();chosenChallenge=null;map=2;start()');assert(r('ChapterJourney.target()?.name==="Двор могильщика"'));
 // Coherent progress reads earned record format, not a currency/achievement
 // system; these are explicit save validation fixtures, not earned records.
 r('save.campaign.cleared[0]=save.campaign.cleared[1]=save.campaign.cleared[5]=true;save.story.forestBridgeReplay={version:1,entries:{bridge:{hero:0,tier:0},bank:{hero:0,tier:99}}};save.story.caveEchoReplay={version:1,outcome:"echo",hero:0,tier:0};');
 assert(r('ChapterJourney.replayProgress(0).done===1&&ChapterJourney.replayProgress(0).total===2&&ChapterJourney.replayProgress(1).done===1&&ChapterJourney.replayProgress(1).total===1&&!ChapterJourney.replayProgress(5)'));
 for(const [id,count] of [[0,'1/2'],[1,'1/1']]){r('main();map='+id+';openCampaignMaps()');assert(a.get('panel').innerHTML.includes('Записи повторных поручений: '+count));}
 results.push({viewport:view,hz,firstAndDefaultExact:true,originalTarget:defaultTarget,alternateTarget:altTarget,huds,waterMetrics:metrics,loreNoExtraGold:true,firstWitnessRewardPreserved:true,repeatNoGold:true,resetDeathAbortForeign:true,progressCountsValidated:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
