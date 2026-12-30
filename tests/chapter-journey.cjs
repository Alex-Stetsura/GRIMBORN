const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
let rows=[];
for(const hz of [22,60]){
 const app=load(root,hz===22?[390,844]:[844,390]),r=app.run;
 r(`var fields=0;GameEvents.on('chapter:field-complete',()=>fields++);`);
 function init(m){r(`main();hero=0;map=${m};level=0;save.campaign.unlocked.fill(true);start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest;var frame=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);};var go=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){let dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));frame();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+map+' '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)frame()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};fields=0;`);assert(r('ChapterJourney.target()&&ChapterJourney.status().includes(ChapterJourney.definition(map).goal)'));assert(r('ChapterJourney.target().x===(ChapterJourney.definition(map).source==="quest"?sq.x:q.fork.x)'));const arrow=app.capture(()=>r('ChapterJourney.draw()'));assert(arrow.includes('lineTo'));}
 function offer(){r('p.x=sq.x;p.y=sq.y;frame();if(!sideQuestInteraction()||!resolveSideQuest(sq.id,true))throw Error("offer");frame()');assert(r('sq.spawned&&sq.targets.length===3&&ChapterJourney.target()===null'));}
 function choose(mode){r(`p.x=q.fork.x;p.y=q.fork.y;frame();go(q.${mode}[0]);`);assert(r(`q.phase==='active'&&q.selected==='${mode}'&&ChapterJourney.target()===null`));}
 function field(m,alt=false){
  if(m===0){offer();r('killTargets(sq);frame()');}
  if(m===1){const mode=alt?'risk':'safe';choose(mode);r(`if(q.selected==='risk')killTargets(q);for(const v of q.${mode}.slice(1))go(v)`);}
  if(m===2){choose(alt?'risk':'safe');r(`killTargets(q);go(q.fork);idle(4.5);var ws=q.village.witnesses;var escort=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400&&q.phase==='active'){const dd=dist(p,v),lag=ws.some(w=>w.phase==='following'&&dist(w,p)>130);mx=lag?0:(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=lag?0:(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));frame();}mx=my=0;if(loops>=2400)throw Error('escort stalled');};for(const v of q[q.selected].slice(1))escort(v);for(let i=0;i<Math.ceil(25/dt)&&q.phase==='active';i++)frame();`)}
  if(m===3){choose('risk');r('killTargets(q);go(q.risk[1]);go(q.swamp.winch);frame();if(!sideQuestInteraction())throw Error("winch");go(q.risk.at(-1));');}
  if(m===4){offer();r('killTargets(sq);for(const v of sq.fortress.front.slice(1))go(v);idle(1.3);');}
  if(m===5){choose(alt?'risk':'safe');if(alt)r(`killTargets(q);for(const v of q.cathedral.stations){go(v);if(!sideQuestInteraction())throw Error('chime');idle(4);}go(q.fork);`);else r('go(q.cathedral.lectern);if(!sideQuestInteraction())throw Error("lectern");go(q.fork);');}
  if(m===6){offer();r(`killTargets(sq);go(sq.necropolis.junction);for(const a of sq.points){if(a.kind==="burialObelisk"){go(sq.necropolis.junction);go(sq.necropolis.bend);go(sq.necropolis.foot);}go(a);frame();if(!sideQuestInteraction())throw Error('read');if(a.kind!=="burialObelisk")go(sq.necropolis.junction);}frame();`);}
  if(m===7){choose('risk');r('killTargets(q);for(const v of q.risk.slice(1,4))go(v);frame();if(!sideQuestInteraction())throw Error("seal");idle(2);go(q.risk[4]);');}
  assert(r('fields===1&&ChapterJourney.status().includes("ПОРУЧЕНИЕ ✓")'),`field map ${m}: ${r('JSON.stringify({f:fields,status:ChapterJourney.status(),route:RouteChoices.current?.phase,side:sideQuest?.phase,idx:q?.index,p:[p.x,p.y]})')}`);
 }
 function win(m){r('var beforeGold=save.gold,live=gold,commission=ChapterJourney.amount(map),was=!!ChapterJourney.record(map);time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal");');if(m===2){assert(r('guardianRun.arm&&!guardianRun.defeated&&!guardianRun.arm.dead'));r('hit(guardianRun.arm,1e9,"normal")');}r('completeGuardianVictory()');assert(r('state==="over"&&guardianRun.defeated&&CampaignProgress.isCleared(map)'));const delta=r('save.gold-beforeGold');const expected=r('Math.floor(live+Economy.amount(Economy.guardian[level],map,save.midas,false)+(was?0:commission)+1e-8)');assert.equal(delta,expected,'settlement '+m);assert(r('!!ChapterJourney.record(map)'));assert(!r('ChapterJourney.settle(true)'));return delta;}
 for(let m=0;m<8;m++){
  init(m);if(hz===22){r('pause();save.mapChart=true;');assert(r('atlasMarkers(true).some(a=>a.x===ChapterJourney.target(true).x&&a.y===ChapterJourney.target(true).y)'));r('resume();');}
  field(m,hz===60);assert(!r('ChapterJourney.record(map)'));
  const expected=['watch',hz===22?'cover':'crystal','both','chain','banner',hz===22?'chronicle':'chimes','epitaphs','seal'][m];
  const delta=win(m);assert.equal(r('ChapterJourney.record(map).outcome'),expected);rows.push({map:m,hz,outcome:expected,commission:r('commission'),settlement:delta});
  const stored=JSON.parse(app.storage.get('grimborn_3d_solo_save_v1'));assert.equal(stored.story.chapterJourney.entries[m].outcome,expected);
 }
 // Replaying the same field and genuine final battle pays no commission.
 init(0);field(0);assert(r('!!ChapterJourney.record(map)'));win(0);
 // No commission for a partial, aborted or dead run; an already unlocked
 // chapter still clears normally by killing the Guardian without doing it.
 r('delete save.story.chapterJourney;');init(0);field(0);r('p.hp=0;finish(false)');assert(!r('ChapterJourney.record(0)'));
 init(0);offer();r('time=sq.deadline+.01;sideQuestUpdate(dt);');assert(r('sq.phase==="failed"&&fields===0&&!ChapterJourney.record(0)'));
 r('var old=save.gold,pre=gold;time=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal");completeGuardianVictory();');assert(!r('ChapterJourney.record(0)'));assert(r('save.gold-old===Math.floor(pre+Economy.amount(Economy.guardian[level],map,save.midas,false))&&CampaignProgress.isCleared(0)'));
 init(3);choose('safe');r('for(const v of q.safe.slice(1))go(v)');assert(r('q.phase==="done"&&fields===0&&!ChapterJourney.record(3)&&ChapterJourney.status().includes("НЕ ЗАСЧИТАНО")'));
 // The optional commission is not a new progression gate. The field only
 // cannot open the next land; the same authentic Guardian rule does.
 init(0);r('save.campaign.unlocked[1]=false;save.forest=false;save.campaign.cleared[0]=false;');field(0);assert(!r('CampaignProgress.isUnlocked(1)||ChapterJourney.record(0)'));win(0);assert(r('CampaignProgress.isUnlocked(1)'));
 // A genuinely killed guardian owned by another origin is not evidence for
 // this solo commission, even if the legacy victory handler permits a clear.
 r('delete save.story.chapterJourney');init(0);field(0);r('time=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal",{ownerId:"foreign"});completeGuardianVictory()');assert(!r('ChapterJourney.record(0)'));
 r('main();map=0;save.challengeUnlocked=true;chosenChallenge="dash";start();');assert(!r('ChapterJourney.target()||ChapterJourney.status()'));
 r('main();map=0;start({expedition:true});');assert(!r('ChapterJourney.target()||ChapterJourney.status()'));
}
console.log(JSON.stringify({chapterRuns:rows,distinctMissions:8,oneTimeReplay:true,death:true,timeout:true,ordinaryGuardianUnlock:true,fieldDoesNotUnlock:true,foreignGuardianNoCommission:true,wrongRouteNoProof:true,challengeAndExpeditionExcluded:true,realNativeFieldAndGuardian:true},null,2));
