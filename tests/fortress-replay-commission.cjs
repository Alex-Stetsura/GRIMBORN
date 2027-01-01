// Actual TEST.146 index runtime, native Canvas, controlled encounter routes.
// Direct placement happens only at the long-distance start of a field/quest
// fixture. Every fork, station and secret interaction uses actual walking/E.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-fortress-replay';fs.mkdirSync(out,{recursive:true});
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
 for(const z of [a,old])z.run('var events=[],used=0,blasts=[],shields=0;GameEvents.on("chapter:replay-field-complete",e=>events.push(e.outcome));GameEvents.on("fortress:route-aid-used",()=>used++);GameEvents.on("fortress:route-blast",e=>blasts.push(e));GameEvents.on("fortress:route-shield",()=>shields++)');
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest,secret=sideSecret;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};`;
 const finder=`var findWalk=(start,end)=>{
  const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
  const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
  while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
   if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
   for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
  }return null;
 };`;
 function begin(z=a){z.resetSeed();z.run('hero=0;map=4;level=0;save.campaign.unlocked[4]=true;start({cinematic:false});'+init+finder+';events=[];used=shields=0;blasts=[]');}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function final(z=a){z.run('p.x=p.y=0;enemies=[];time=1800;nextBoss=1800;var g=spawnFinalGuardian();if(!g)throw Error("no guardian");g.attack=9999;var cache=FortressRouteAid.snapshot();');}
 function win(z=a,foreign=false){const beforeGold=z.run('save.gold');if(!z.run('!!guardianRun.enemy'))final(z);z.run('fixtureFinalHit(guardianRun.enemy,1e9,"normal",'+(foreign?'{ownerId:"foreign"}':'null')+');completeGuardianVictory()');assert(z.run('state==="over"&&CampaignProgress.isCleared(4)&&save.campaign.victories[4]>0'));return z.run('save.gold')-beforeGold;}
 function choose(){r('main();map=4;openCampaignMaps()');assert(r('ChapterReplayChoice.available(4)&&ChapterReplayChoice.select(true)'));assert(a.get('panel').innerHTML.includes('✓ ОСАДНЫЙ ТАЙНИК'));r('main()');assert(a.get('panel').innerHTML.includes('осадный тайник'));}
 function quest(z=a){
  z.run('var approach=findWalk(p,sq);if(!approach)throw Error("no legal quest approach");for(const v of approach.path)walk(v);update(dt);render()');use(z);assert(z.run('sq.phase==="offer"&&state==="sideQuest"&&resolveSideQuest(sq.id,true)'));z.run('step();killTargets(sq);for(const v of sq.fortress.front.slice(1))walk(v);idle(1.3)');
  assert(z.run('sq.phase==="done"&&sq.rewarded&&sq.fortress.cap&&sq.targets.length===3'));
 }
 function route(mode,z=a,complete=true,foreign=false){
  z.run('var path=findWalk(p,q.fork);if(!path)throw Error("no legal route walk");for(const v of path.path)walk(v)');assert(z.run('q.phase==="choice"'));
  z.run(`walk(q.${mode}[0])`);assert(z.run(`q.phase==="active"&&q.selected==="${mode}"`));if(!complete)return;
  if(mode==='risk'){z.run(foreign?'for(const t of q.targets)hit(t,1e9,"normal",{ownerId:"foreign"});step()':'killTargets(q);step()');if(foreign){assert(z.run('q.phase==="failed"&&!q.rewarded'));return;}assert(z.run('q.targets.every(e=>e.dead&&e.routeKilled&&e.killOwnerId==="solo")'));}
  z.run(`for(const v of q.${mode}.slice(1))walk(v)`);assert(z.run('q.phase==="done"&&q.rewarded'));if(mode==='safe')assert(z.run('!q.spawned&&q.targets.length===0'));
 }
 function effect(mode,z=a,kind='success'){
  final(z);assert(z.run(`cache&&cache.kind==="${mode==='risk'?'charge':'shield'}"&&cache.phase==="ready"&&cache.guardian===g`));
  if(kind==='unused')return;
  z.run('walk(cache);sideQuestUpdate(dt)');assert(z.run('FortressRouteAid.prompt()'));use(z);assert(z.run('used===1&&!FortressRouteAid.prompt()'));
  proof(z,w,(z===a?'new':'old')+'-'+mode+'-aid');
  if(mode==='risk'){
   if(kind==='miss'||kind==='lethal'){
    z.run(kind==='miss'?'var distant=LocationGeometry.free(4,cache.x-160,cache.y,24);Object.assign(g,distant);if(dist(g,cache)<=FortressRouteAid.R.blast)throw Error("bad miss fixture");p.inv=0;time+=FortressRouteAid.R.delay+.01;RouteChoices.update(dt)':'Object.assign(g,LocationGeometry.free(4,cache.x,cache.y,24));p.inv=0;p.armor=0;p.hp=1;g.hp=1;time+=FortressRouteAid.R.delay+.01;RouteChoices.update(dt)');
    assert(z.run(kind==='miss'?'blasts.length===1&&blasts[0].guardianDamage===0&&blasts[0].playerDamage>0':'p.hp<=0&&g.hp===1&&!guardianRun.defeated'));return;
   }
   z.run(`var ar=GuardianArena.snapshot(),exit=null,nearG=null;for(let i=0;i<32&&!exit;i++){const a=i*Math.PI/16,u={x:cache.x+Math.cos(a)*84,y:cache.y+Math.sin(a)*84},v={x:cache.x-Math.cos(a)*43,y:cache.y-Math.sin(a)*43};if(dist(u,ar)<ar.radius-13&&dist(v,ar)<ar.radius-24&&!LocationGeometry.blocked(4,u.x,u.y,12)&&!LocationGeometry.blocked(4,v.x,v.y,24)&&!LocationGeometry.firstBlock(4,cache.x,cache.y,u.x-cache.x,u.y-cache.y,12)&&!LocationGeometry.firstBlock(4,cache.x,cache.y,v.x-cache.x,v.y-cache.y,0)){exit=u;nearG=v;}}if(!exit)throw Error('no escape fixture');Object.assign(g,nearG);var gBefore=g.hp,hpBefore=p.hp,until=FortressRouteAid.snapshot().until;step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);RouteChoices.update(dt);};walk(exit);while(time<until+.03)step();`);
   assert(z.run('blasts.length===1&&blasts[0].guardianDamage>0&&Math.abs(blasts[0].guardianDamage-g.max*FortressRouteAid.R.damage)<1e-5&&p.hp===hpBefore'));
  }else{
   if(kind==='expired'){z.run('time+=13;RouteChoices.update(dt)');assert(z.run('FortressRouteAid.snapshot().phase==="spent"&&shields===0'));return;}
   z.run(`var org=null;for(let i=0;i<32&&!org;i++){const a=i*Math.PI/16,v={x:p.x+Math.cos(a)*95,y:p.y+Math.sin(a)*95};if(dist(v,GuardianArena.snapshot())<440&&!LocationGeometry.blocked(4,v.x,v.y,24)&&!LocationGeometry.firstBlock(4,v.x,v.y,p.x-v.x,p.y-v.y,1))org=v;}if(!org)throw Error('no clear fan');Object.assign(g,org);g.attack=0;g.guardianAttackSerial=0;p.inv=${kind==='invulnerable'?10:0};beginGuardianWarning(g);var damage=g.specialDamage,oldHp=p.hp;`);
   assert(z.run('g.specialKind==="guardianFortress"&&g.warn>0&&g.specialZones.some(v=>v.shape==="strip"&&insideBossZone(v,p.x,p.y))'));
   if(kind==='success')proof(z,w,(z===a?'new':'old')+'-shield-warning');
   if(kind==='nonphysical'){z.run('g.warn=0;g.specialActive=0;g.hp=g.max*.5;g.phase=2;g.guardianAttackSerial=1;g.attack=0;p.inv=0;beginGuardianWarning(g)');assert(z.run('g.specialKind==="guardianFortressGates"'));}
   z.run('while(g.warn>0||g.specialActive>0){time+=dt;updateEnemies(dt);RouteChoices.update(dt);}');
   if(kind==='invulnerable'||kind==='nonphysical'){assert(z.run('shields===0&&FortressRouteAid.snapshot().phase==="guard"'));return;}
   assert(z.run('shields===1&&used===1&&p.hp===oldHp&&FortressRouteAid.snapshot().phase==="spent"'));
  }
  assert(z.run('FortressRouteAid.snapshot().phase==="spent"&&!FortressRouteAid.interact()'));proof(z,w,(z===a?'new':'old')+'-'+mode+'-resolved');
 }
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,time,state})');
 const clean=z=>z.run('var copy=JSON.parse(JSON.stringify(save));delete copy.story.fortressCacheReplay;JSON.stringify(copy)');
 // first-run map menu and exact default gameplay
 for(const z of [a,old])z.run('main();map=4;save.campaign.unlocked[4]=true;openCampaignMaps()');
 assert(!r('ChapterReplayChoice.available(4)||ChapterReplayChoice.select(true)||ChapterJourney.replayProgress(4)'));assert.equal(a.get('panel').innerHTML,old.get('panel').innerHTML);
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 // Genuine first clear without banner or route.
 for(const z of [a,old]){final(z);assert(!z.run('FortressRouteAid.snapshot()'));z.run('g.attack=0;p.inv=0;for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');}
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));for(const z of [a,old])win(z);assert(!r('ChapterJourney.record(4)||Object.keys(ChapterJourney.fortressReplayRecords()).length'));assert.equal(clean(a),clean(old));
 begin();begin(old);for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=1;update(dt);}mx=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 const defaultTarget=JSON.parse(old.run('JSON.stringify(ChapterJourney.target())'));assert.equal(defaultTarget.name,'Обугленный штандарт');proof(old,w,'old-default');
 choose();assert.equal(clean(a),clean(old));r('openCampaignMaps()');assert(a.get('panel').innerHTML.includes('Записи повторных поручений: 0/2'));fs.writeFileSync(path.join(out,w+'-menu-zero.html'),a.get('panel').innerHTML);r('main()');
 begin();begin(old);assert(r('ChapterReplayChoice.activeFor(4)&&ChapterJourney.target().x===q.fork.x&&ChapterJourney.target().y===q.fork.y&&ChapterJourney.status().includes("тайник")'));assert.equal(trace(a),trace(old));
 // Actual current arrow and existing chart. No hidden cache marker.
 for(const z of [a,old]){
  z.run('save.mapChart=true;update(dt);render()');proof(z,w,z===a?'new-target':'old-target');
  const cv=require('@napi-rs/canvas').createCanvas(420,285),el=z.get('fullMap');el.width=cv.width;el.height=cv.height;el.getContext=()=>cv.getContext('2d');
  z.run('pause();worldMap();atlasZoom(true);drawAtlas("fullMap",1000,true)');assert(cv.getContext('2d').getImageData(0,0,1,1).data[3]>0);
  assert(z.run('atlasMarkers(true).some(v=>v.x===ChapterJourney.target(true).x&&v.y===ChapterJourney.target(true).y)&&!atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)'));
  fs.writeFileSync(path.join(out,w+'-'+(z===a?'new':'old')+'-atlas.png'),cv.toBuffer('image/png'));z.run('resume()');
 }
 const altTarget=JSON.parse(r('JSON.stringify(ChapterJourney.target())')),huds={old:old.get('boss').textContent,new:a.get('boss').textContent};assert(huds.old.includes('знамя')&&huds.new.includes('тайник'));
 const metrics={};
 for(const mode of ['risk','safe']){
  if(mode==='safe'){choose();begin();begin(old);}
  for(const z of [a,old]){route(mode,z);if(mode==='safe')quest(z);}
  assert(r('events.length===0&&ChapterJourney.status().includes("ТАЙНИК РАЗВЕДАН")'));
  const code=mode==='risk'?'charge':'shield';
  assert(!r(`ChapterJourney.fortressReplayRecords().${code}`));
  assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(clean(a),clean(old));
  for(const z of [a,old])effect(mode,z);
  assert(r(`events.join(",")==="${code}"&&FortressRouteAid.snapshot().resolved==="${code}"&&!ChapterJourney.fortressReplayRecords().${code}`));
  assert.equal(r('p.hp'),old.run('p.hp'));assert.equal(r('g.hp'),old.run('g.hp'));assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));
  metrics[mode]=JSON.parse(r('JSON.stringify({used,blasts,shields,guardHp:g.hp,playerHp:p.hp})'));
  assert.equal(win(a),win(old));assert(r(`!!ChapterJourney.fortressReplayRecords().${code}`));assert.equal(clean(a),clean(old));
  r('main();map=4;openCampaignMaps()');assert(a.get('panel').innerHTML.includes('Записи повторных поручений: '+(mode==='risk'?'1/2':'2/2')));fs.writeFileSync(path.join(out,w+'-menu-'+mode+'.html'),a.get('panel').innerHTML);
 }
 assert(r('ChapterJourney.record(4).outcome==="banner"&&Object.keys(ChapterJourney.fortressReplayRecords()).length===2'));
 r('StoryUI.openJournal()');assert(a.get('panel').innerHTML.includes('Маршал поражён осадным зарядом')&&a.get('panel').innerHTML.includes('Дозорный щит принял выстрел'));fs.writeFileSync(path.join(out,w+'-journal.html'),a.get('panel').innerHTML);
 const first=r('JSON.stringify(ChapterJourney.fortressReplayRecords())');
 for(const mode of ['risk','safe']){choose();begin();begin(old);for(const z of [a,old]){route(mode,z);quest(z);effect(mode,z);}assert.equal(win(a),win(old));assert.equal(r('JSON.stringify(ChapterJourney.fortressReplayRecords())'),first);assert.equal(clean(a),clean(old));}
 // Clear test lore only for negative run cases; an expired or missed aid is
 // not a success even if a duplicate/fabricated event is emitted afterwards.
 r('delete save.story.fortressCacheReplay');
 for(const [mode,kind] of [['risk','miss'],['safe','expired'],['safe','invulnerable'],['safe','nonphysical'],['risk','unused']]){
  choose();begin();route(mode);effect(mode,a,kind);r('GameEvents.emit("fortress:route-blast",{guardianDamage:1});GameEvents.emit("fortress:route-shield",{guardian:g})');assert(r('events.length===0&&!FortressRouteAid.snapshot().resolved'));win();assert(!r('Object.keys(ChapterJourney.fortressReplayRecords()).length'));
 }
 choose();begin();route('risk');effect('risk',a,'lethal');r('resolvePlayerLethal()');assert(r('state==="over"&&!guardianRun.defeated&&!Object.keys(ChapterJourney.fortressReplayRecords()).length'));
 choose();begin();route('safe');effect('safe');r('p.hp=0;finish(false)');assert(!r('Object.keys(ChapterJourney.fortressReplayRecords()).length'));
 choose();begin();route('safe');effect('safe');win(a,true);assert(!r('Object.keys(ChapterJourney.fortressReplayRecords()).length'));
 choose();begin();route('risk',a,false);r('RouteChoices.cancel()');final();assert(!r('FortressRouteAid.snapshot()'));win();assert(!r('Object.keys(ChapterJourney.fortressReplayRecords()).length'));
 choose();begin();route('risk',a,true,true);final();assert(!r('FortressRouteAid.snapshot()'));win();assert(!r('Object.keys(ChapterJourney.fortressReplayRecords()).length'));
 begin();route('safe');effect('safe');win();assert(!r('Object.keys(ChapterJourney.fortressReplayRecords()).length'));
 choose();r('start({expedition:true})');assert(r('Expedition.active()&&!ChapterReplayChoice.activeFor(4)&&!ChapterJourney.target()'));
 choose();r('save.challengeUnlocked=true;chosenChallenge="dash";start()');assert(!r('ChapterReplayChoice.activeFor(4)||ChapterJourney.target()'));
 r('main();chosenChallenge=null;map=4;start()');assert(r('ChapterJourney.target()?.name==="Обугленный штандарт"'));
 results.push({viewport:view,hz,firstAndDefaultExact:true,noRouteFinalExact:true,originalTarget:defaultTarget,alternateTarget:altTarget,huds,metrics,twoLoreNoExtraGold:true,firstBannerRewardPreserved:true,repeatNoGold:true,missExpiryWrongDamageDeathForeign:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
