// Actual TEST.140 index runtime, native Canvas, controlled encounter routes.
// Direct placement happens only at the long-distance start of a field/quest
// fixture. Every fork, station and secret interaction uses actual walking/E.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-cathedral-linked';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
// Only remove transient fixture-hit glyphs from static proof frames after
// scripted kills; all real geometry/progress, loot, native art and live
// enemy warnings remain. No runtime change or game-play reset.
const proof=(a,w,name)=>{if(['old-stationary','two-complete','quest-complete'].includes(name))a.run('clearEffects()');a.run('render()');fs.writeFileSync(path.join(out,`${w}-${name}.png`),a.nativeGame.toBuffer('image/png'));return hash(a.nativeGame);};
let results=[],readability=[],questHud=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 r('var linkedEvents=0,stationEvents=[],rewards=0,questWarnings=0;GameEvents.on("boss:warn",e=>{if(e===sideQuest?.boss)questWarnings++});GameEvents.on("cathedral:journey-linked",()=>linkedEvents++);GameEvents.on("cathedral:procession-station",e=>stationEvents.push(e));GameEvents.on("sidequest:complete",e=>{if(e.map===5)rewards++});');
 const init=`main();map=5;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest,secret=sideSecret;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt)};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};var safeCast=()=>{const s=q.cathedral.cast,ww=s.cathedralResonance,rad=Math.hypot(p.x-ww.ox,p.y-ww.oy),target={x:ww.ox+Math.cos(ww.direction)*clamp(rad,66,210),y:ww.oy+Math.sin(ww.direction)*clamp(rad,66,210)};let loops=0;while(q.cathedral.cast&&loops++<500){const dd=dist(p,target);mx=dd>1.5?(target.x-p.x)/dd*Math.min(1,dd/(p.speed*dt)):0;my=dd>1.5?(target.y-p.y)/dd*Math.min(1,dd/(p.speed*dt)):0;step();}mx=my=0;if(q.cathedral.cast)throw Error('cast did not finish');};`;
 function fresh(z=a){z.resetSeed();z.run(init);if(z===a)r('linkedEvents=0;stationEvents=[];rewards=0;questWarnings=0;');}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function fork(z=a){z.run('p.x=q.fork.x;p.y=q.fork.y;update(dt);render()');assert(z.run('q.phase==="choice"'));}
 function choose(mode,z=a){z.run(`walk(q.${mode}[0])`);assert(z.run(`q.phase==='active'&&q.selected==='${mode}'`));}
 function field(mode,z=a){fork(z);choose(mode,z);if(mode==='risk'){z.run('killTargets(q)');for(let i=0;i<3;i++){z.run(`walk(q.cathedral.stations[${i}])`);use(z);assert(z.run('!!q.cathedral.cast'));z.run('safeCast()');}}else{z.run('walk(q.cathedral.lectern)');use(z);assert(z.run('q.cathedral.read'));}z.run('walk(q.fork)');assert(z.run('q.phase==="done"&&q.rewarded'));}
 function offer(z=a){z.run('p.x=sq.x;p.y=sq.y;step()');use(z);assert(z.run('sq.phase==="offer"&&state==="sideQuest"'));}
 function accept(z=a){assert(z.run('resolveSideQuest(sq.id,true)'));z.run('step()');assert(z.run('sq.phase==="active"&&sq.spawned&&sq.targets.length===3'));}
 function oldQuest(z=a){offer(z);accept(z);z.run('killTargets(sq);idle(12.1)');assert(z.run('sq.phase==="done"&&sq.rewarded'));}
 function holdAt(i,z=a){z.run(`walk(sq.procession.points[${i}]);while(sq.phase==='active'&&!sq.procession.points[${i}].done)step()`);}
 const trace=z=>z.run(`JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,clock:time,state})`);
 fresh();fresh(old);
 // No route selected: exact original runtime state and full native frame.
 for(const z of [a,old])z.run(`for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()`);
 assert.equal(trace(a),trace(old),`no-route 5s engine trace ${w}`);assert.equal(hash(a.nativeGame),hash(old.nativeGame),`no-route native frame ${w}`);
 // A normal Last Chime without the red route remains the same 12s stationary
 // quest, same accepted targets, same original art and payout.
 for(const z of [a,old]){offer(z);accept(z);z.run('killTargets(sq);idle(4);render()');}
 assert(!r('sq.procession'));assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));proof(old,w,'old-stationary');
 for(const z of [a,old])z.run('idle(8.1)');assert(r('sq.phase==="done"&&sq.rewarded'));assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 // Exact previous route behavior/rewards, with a meaningful new consequence.
 fresh();fresh(old);for(const z of [a,old])fork(z);
 assert(r('RouteChoices.status().includes("ТРИ НЕФА ЗАДАНИЯ")&&RouteChoices.status().includes("ПОДСКАЗКА К РИЗНИЦЕ")'));
 const oldHud=old.get('boss').textContent,newHud=a.get('boss').textContent;
 assert(!oldHud.includes('ТРИ НЕФА ЗАДАНИЯ')&&newHud.includes('ТРИ НЕФА ЗАДАНИЯ')&&newHud.includes('ПОДСКАЗКА К РИЗНИЦЕ'));
 proof(old,w,'old-fork');proof(a,w,'new-fork');readability.push({viewport:view,oldHud,newHud});
 fresh();fresh(old);for(const z of [a,old])field('risk',z);
 assert(r('sq.procession&&sq.phase==="waiting"&&!sq.rewarded&&linkedEvents===1&&sq.procession.points.length===3&&sq.procession.points.every(pt=>!pt.done&&pt.hold===0)'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 assert(r('RouteChoices.status().includes("ПОСЛЕДНИЙ ЗВОН")&&RouteChoices.status().includes("ТРИ НЕФА")'));
 r('GameEvents.emit("route:complete",{ownerId:"solo",map:5,path:"risk"})');assert.equal(r('linkedEvents'),1);
 assert(r('sq.procession.points.every(pt=>!LocationGeometry.blocked(5,pt.x,pt.y,CathedralRouteJourney.R.radius+12)&&!LocationGeometry.firstBlock(5,sq.x,sq.y,pt.x-sq.x,pt.y-sq.y,12)&&sq.procession.points.every(other=>other===pt||dist(pt,other)>2*CathedralRouteJourney.R.radius&&!LocationGeometry.firstBlock(5,pt.x,pt.y,other.x-pt.x,other.y-pt.y,12)))'));
 const points=r('JSON.stringify(sq.procession.points.map(({id,x,y})=>({id,x,y})))');
 offer();assert.match(a.get('panel').innerHTML,/по 4 секунды у трёх канатов/);accept();r('update(dt);render()');assert(a.get('boss').textContent.includes('НЕФЫ 0/3'));questHud.push({viewport:view,stage:'quest-start',text:a.get('boss').textContent});proof(a,w,'new-quest-start');r('step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);sideQuestUpdate(dt);RouteChoices.update(dt)}');
 const goldBefore=r('gold'),xpBefore=r('p.xp');
 // Actual center no longer counts. All three station circles are disjoint.
 r('idle(4.2)');assert(r('sq.hold===0&&!sq.rewarded&&questWarnings>0&&p.hp<p.max'));
 // Capture the first incomplete station then move to another (free order).
 // Walking contributes only while actually inside a ring.
 r('walk(sq.procession.points[2]);idle(1.1);var remembered=sq.procession.points[2].hold;');assert(r('remembered>0&&remembered<4&&!sq.procession.points[2].done'));
 proof(a,w,'third-partial');
 r('pause();update(8)');assert(r('sq.procession.points[2].hold===remembered'));r('resume()');
 holdAt(0);assert(r('sq.procession.points[0].done&&sq.procession.points[2].hold>=remembered&&sq.procession.points[2].hold<4&&stationEvents.length===1'));
 r('killTargets(sq)');holdAt(2);assert(r('sq.procession.points[2].done&&stationEvents.length===2&&sq.phase==="active"&&!sq.rewarded')); // not enough with two naves
 assert.equal(r('gold'),goldBefore);assert.equal(r('p.xp'),xpBefore);
 proof(a,w,'two-complete');holdAt(1);
 assert(r('sq.phase==="done"&&sq.rewarded&&sq.hold===12&&stationEvents.length===3&&stationEvents.map(e=>e.id).join(",")==="1,3,2"&&stationEvents.every(e=>e.seconds===4)&&rewards===1'));
 assert(r('!CathedralRouteJourney.complete(sq)&&!sideQuestFinish(true)&&!sideQuestInteraction()'));
 offer(old);accept(old);old.run('update(dt);killTargets(sq);idle(12.1)');assert(old.run('sq.phase===\"done\"&&sq.rewarded'));assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 proof(a,w,'quest-complete');
 results.push({viewport:view,hz,branch:'risk',points:JSON.parse(points),actualHold:r('sq.hold'),fieldAndQuestEconomyExact:true,oneReward:true,freeOrder:[1,3,2],liveBossWarnings:r("questWarnings")});
 // Green only directs toward the existing still-hidden object. It does not
 // mark/discover/open it, add to save, or alter the Last Chime quest.
 fresh();fresh(old);for(const z of [a,old]){z.run("save.mapChart="+(w===844));field("safe",z);}
 assert(r('linkedEvents===1&&!sq.procession&&!secret.discovered&&!secret.rewarded&&secret.phase==="waiting"&&RouteChoices.status().includes("РИЗНИЦА · ")'));
 assert(!r('sideQuestMarkers().some(v=>v.x===secret.x&&v.y===secret.y)||RouteChoices.markers().some(v=>v.x===secret.x&&v.y===secret.y)'));
 assert(!r('atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)'));
 r('pause()');assert.equal(a.get('panel').innerHTML.includes('🔒 КАРТА'),w!==844);r('resume()');assert(r('RouteChoices.status().includes("РИЗНИЦА · ")'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 old.run('update(dt)');r('update(dt);var initialGuide=RouteChoices.status();render()');const clueHud=r('RouteChoices.status()');assert(a.get('boss').textContent.includes(clueHud));questHud.push({viewport:view,stage:'safe-clue',text:a.get('boss').textContent});proof(a,w,'safe-clue');
 // Approach from a real legal point just outside the original discovery
 // radius, then walk into it. No testing-only discover flag is set.
 function approach(z){z.run(`var outside=null;for(let i=0;i<32&&!outside;i++){const a=i*Math.PI/16,v={x:secret.x+Math.cos(a)*132,y:secret.y+Math.sin(a)*132};if(!LocationGeometry.blocked(5,v.x,v.y,12)&&!LocationGeometry.firstBlock(5,v.x,v.y,secret.x-v.x,secret.y-v.y,12))outside=v;}if(!outside)throw Error('no real approach');Object.assign(p,outside);step();`);}
 for(const z of [a,old])approach(z);
 assert(r('!secret.discovered&&RouteChoices.status().includes("РИЗНИЦА")&&RouteChoices.status()!==initialGuide'));
 for(const z of [a,old])z.run('walk(secret);step()');
 assert(r('secret.discovered&&!secret.rewarded&&secret.phase==="waiting"&&RouteChoices.status()===""&&sideQuestMarkers().some(v=>v.x===secret.x&&v.y===secret.y)'));if(w===844)assert(r('atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)'));
 proof(a,w,'secret-found');const beforeSecretGold=r('gold'),beforeSecretXP=r('p.xp');
 for(const z of [a,old]){use(z);assert(z.run('secret.phase==="offer"&&state==="sideQuest"'));assert(z.run('resolveSideQuest(secret.id,true)'));}
 assert(r('secret.phase==="done"&&secret.rewarded&&rewards===1&&!resolveSideQuest(secret.id,true)&&!sideQuestInteraction()&&gold>0'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 results.push({viewport:view,hz,branch:'safe',mapChart:w===844,initialClue:clueHud,physicalDiscoveryOnly:true,oldSecretReward:r('gold')-beforeSecretGold,oldSecretXP:r('p.xp')-beforeSecretXP,oneReward:true});
 // Cannot retrofit a completed quest nor reissue a reward. Abort, foreign
 // kills, and fresh run don't carry either field consequence over.
 fresh();oldQuest();r('var questGold=gold;');field('risk');assert(r('sq.phase==="done"&&sq.rewarded&&!sq.procession&&linkedEvents===0&&rewards===1'));
 // An already accepted original quest blocks the fork. Leaving that quest
 // cannot create a new procession or reset its prior reward state.
 fresh();offer();accept();r('var originalPos={x:p.x,y:p.y};Object.assign(p,q.fork);RouteChoices.update(dt);');assert(r('q.phase==="waiting"&&sq.phase==="active"&&!sq.procession'));
 r('Object.assign(p,originalPos);sideQuestCancel()');field('risk');assert(r('sq.phase==="failed"&&!sq.procession&&!sq.rewarded&&linkedEvents===0&&rewards===0'));
 // A previously discovered sacristy receives no new clue or payout.
 fresh();r('p.x=secret.x;p.y=secret.y;step()');use();assert(r('resolveSideQuest(secret.id,true)&&secret.rewarded'));field('safe');assert(r('secret.phase==="done"&&secret.rewarded&&linkedEvents===0&&rewards===1&&RouteChoices.status()===""'));
 fresh();fork();choose('risk');r('RouteChoices.cancel();GameEvents.emit("route:complete",{ownerId:"solo",map:5,path:"risk"});');assert(r('!sq.procession&&linkedEvents===0&&q.phase==="failed"'));
 fresh();field('risk');offer();accept();r('walk(sq.procession.points[0]);idle(1.2);var frozen=sq.hold,oldGold=gold;sideQuestCancel();idle(20)');assert(r('sq.phase==="failed"&&!sq.rewarded&&sq.hold===frozen&&gold===oldGold&&rewards===0&&sq.targets.every(e=>e.dead)'));
 // Real station radius and overall old quest radius: waiting just outside
 // the marked ring gives zero progress; walking outside the 330-unit area
 // fails the quest without touching its old reward.
 fresh();field('risk');offer();accept();r('var station=sq.procession.points[0],v=null;for(let i=0;i<32&&!v;i++){const a=i*Math.PI/16,t={x:station.x+Math.cos(a)*(CathedralRouteJourney.R.radius+1),y:station.y+Math.sin(a)*(CathedralRouteJourney.R.radius+1)};if(!LocationGeometry.blocked(5,t.x,t.y,12)&&sq.procession.points.every(pt=>dist(pt,t)>CathedralRouteJourney.R.radius))v=t;}if(!v)throw Error("no ring-boundary fixture");Object.assign(p,v);var h=sq.hold;idle(1.5)');assert(r('sq.hold===h&&h===0'));
 r('var outside=LocationGeometry.free(5,sq.x+345,sq.y,12);if(dist(outside,sq)<=330)outside=LocationGeometry.free(5,sq.x-420,sq.y,12);if(dist(outside,sq)<=330)throw Error("no boundary fixture");Object.assign(p,outside);step()');assert(r('sq.phase==="failed"&&!sq.rewarded&&sq.hold===0'));
 fresh();field('risk');offer();accept();r('walk(sq.procession.points[0]);idle(1.2);var oldGold=gold;p.hp=0;update(dt)');assert(r('state==="over"&&!sq.rewarded&&rewards===0&&!CathedralRouteJourney.complete(sq)'));
 fresh();field('risk');offer();accept();r('for(const t of sq.targets)hit(t,1e9,"normal",{ownerId:"foreign"})');for(let i=0;i<3;i++)holdAt(i);
 assert(r('sq.hold===12&&sq.phase==="active"&&!sq.rewarded&&sq.targets.every(e=>e.dead&&e.questKilled&&e.killOwnerId==="foreign")&&rewards===0'));r('time=sq.deadline+.01;sideQuestUpdate(dt)');assert(r('sq.phase==="failed"&&!sq.rewarded'));
 fresh();assert(r('!sq.procession&&!secret.discovered&&RouteChoices.status()===""'));
 r('main();map=5;start({expedition:true,cinematic:false})');assert(r('!sideQuest&&!sideSecret&&!RouteChoices.current&&CathedralRouteJourney.choiceSuffix("risk")===""'));
}
const report={results,readability,questHud,noRouteFullEngineNativeParity:true,oldStationaryQuestParity:true,verifiedPhysicalProgression:true,abortResetAndNoRetrofit:true,acceptedQuestExclusionAndRadius:true,alreadyOpenedSecretNoClue:true,deathAndForeignKillsNeverAward:true,controlledFixture:true};fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
