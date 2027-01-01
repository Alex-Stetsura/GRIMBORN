// Actual index.html runtime, real walking, native Canvas proof. The final
// clock is deliberately advanced after the complete field route (controlled
// encounter test, not a 30-minute organic balance run).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-fortress-route-aid';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const native=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',native+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const proof=(a,w,name)=>{a.run('render()');fs.writeFileSync(path.join(out,`${w}-${name}.png`),a.nativeGame.toBuffer('image/png'));return hash(a.nativeGame);};
let results=[],readability=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root,view),old=load(before,view),r=a.run;
 r('var used=0,blasts=[],shields=0;GameEvents.on("fortress:route-aid-used",()=>used++);GameEvents.on("fortress:route-blast",e=>blasts.push(e));GameEvents.on("fortress:route-shield",()=>shields++);');
 const init=`main();map=4;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current;var step=()=>{time+=dt;updatePlayer(dt);RouteChoices.update(dt)};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var field=mode=>{p.x=q.fork.x;p.y=q.fork.y;step();if(q.phase!=='choice')throw Error('no real fork');walk(q[mode][0]);if(q.phase!=='active'||q.selected!==mode)throw Error('no choice');if(mode==='risk'){p.crit=0;for(const e of q.targets)hit(e,1e9,'normal');}for(const v of q[mode].slice(1))walk(v);if(q.phase!=='done'||!q.rewarded)throw Error('no real completion');};var final=()=>{p.x=p.y=0;enemies=[];time=1800;nextBoss=1800;var z=spawnFinalGuardian();if(!z)throw Error('no guardian');z.attack=9999;return z;};`;
 function fresh(z=a){z.resetSeed();z.run(init);}
 function use(){a.events.keydown({code:'KeyE',preventDefault(){}});a.events.keyup({code:'KeyE'});}
 fresh();fresh(old);
 // No field completion: exact old player, guardian, and actual native frame.
 for(const z of [a,old])z.run('var g=final();render()');
 assert.equal(hash(a.nativeGame),hash(old.nativeGame),`no-route actual world ${w}`);
 const trace=z=>z.run(`JSON.stringify({p,enemies,gold,save,relics:save.relics,clock:time})`);
 assert.equal(trace(a),trace(old),`no-route state ${w}`);assert(!r('FortressRouteAid.snapshot()'));
 for(const z of [a,old])z.run(`g.attack=0;p.inv=0;for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()`);
 assert.equal(trace(a),trace(old),`no-route full engine trace ${w}`);assert.equal(hash(a.nativeGame),hash(old.nativeGame),`no-route full engine native pixel parity ${w}`);
 // Completed branches have exactly their old field gold/XP, no new ledger.
 for(const mode of ['risk','safe']){
  fresh();fresh(old);
  for(const z of [a,old])z.run(`p.x=q.fork.x;p.y=q.fork.y;update(dt);render();`);
  assert(r('q.phase==="choice"&&RouteChoices.status().includes("ЗАРЯД В ФИНАЛЕ")&&RouteChoices.status().includes("ЩИТ В ФИНАЛЕ")'));
  if(mode==='risk'){
   const oldHud=old.get('boss').textContent,newHud=a.get('boss').textContent;
   assert(!oldHud.includes('ЗАРЯД В ФИНАЛЕ')&&newHud.includes('ЗАРЯД В ФИНАЛЕ')&&newHud.includes('ЩИТ В ФИНАЛЕ'));
   proof(old,w,'old-fork');proof(a,w,'new-fork');readability.push({viewport:view,oldHud,newHud});
  }
  for(const z of [a,old])z.run(`field('${mode}')`);
  assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));
  assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
  r('var oldGold=gold,oldXP=p.xp,g=final();var cache=FortressRouteAid.snapshot();used=0;blasts=[];shields=0;');
  old.run('var g=final()');proof(old,w,mode+'-old-arena');
  assert(r(`cache&&cache.kind==="${mode==='risk'?'charge':'shield'}"&&cache.phase==='ready'&&RouteChoices.markers().some(v=>v.x===cache.x&&v.y===cache.y)&&!LocationGeometry.blocked(4,cache.x,cache.y,18)`));
  assert(!r('FortressRouteAid.interact()')); // must be at the actual cache
  proof(a,w,mode+'-ready');
  r('walk(cache);sideQuestUpdate(dt);');
  assert(r('FortressRouteAid.prompt()&&$("sideQuestInteract").classList.contains("hidden")===false'));
  use();use();assert.equal(r('used'),1);assert(!r('FortressRouteAid.prompt()'));
  if(mode==='risk'){
   assert(r('FortressRouteAid.snapshot().phase==="fuse"&&g.hp===g.max&&blasts.length===0'));
   proof(a,w,'risk-fuse');
   r('var until=FortressRouteAid.snapshot().until;pause();update(5)');assert(r('state==="pause"&&FortressRouteAid.snapshot().until===until&&g.hp===g.max&&blasts.length===0'));r('resume()');
   // Position the actual live Guardian near the cache in a clear line. Its
   // native AI will move as the player makes the legal retreat, not by
   // setting the victim at impact or using a simulated damage function.
   r(`var ar=GuardianArena.snapshot(),exit=null,nearG=null;for(let i=0;i<32&&!exit;i++){const a=i*Math.PI/16,u={x:cache.x+Math.cos(a)*84,y:cache.y+Math.sin(a)*84},v={x:cache.x-Math.cos(a)*43,y:cache.y-Math.sin(a)*43};if(dist(u,ar)<ar.radius-13&&dist(v,ar)<ar.radius-24&&!LocationGeometry.blocked(4,u.x,u.y,12)&&!LocationGeometry.blocked(4,v.x,v.y,24)&&!LocationGeometry.firstBlock(4,cache.x,cache.y,u.x-cache.x,u.y-cache.y,12)&&!LocationGeometry.firstBlock(4,cache.x,cache.y,v.x-cache.x,v.y-cache.y,0)){exit=u;nearG=v;}}if(!exit)throw Error('no escape fixture');Object.assign(g,nearG);var gBefore=g.hp,hpBefore=p.hp;step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);RouteChoices.update(dt);};walk(exit);var first=FortressRouteAid.snapshot().phase;while(time<until+.03){step();}var blast=blasts[0];`);
   console.log('risk',w,r('JSON.stringify({first,used,blast,phase:FortressRouteAid.snapshot().phase,player:p.hp,old:hpBefore,ghp:g.hp,gBefore,cache:{x:cache.x,y:cache.y},pos:{x:p.x,y:p.y},g:{x:g.x,y:g.y},delta:gBefore-g.hp})'));
   assert(r('blasts.length===1&&FortressRouteAid.snapshot().phase==="spent"&&blast.guardianDamage>0&&Math.abs(blast.guardianDamage-g.max*FortressRouteAid.R.damage)<1e-5&&p.hp===hpBefore'));
   assert(r('!FortressRouteAid.interact()&&gold===oldGold&&p.xp===oldXP'));
   proof(a,w,'risk-spent');
   r('var rep=RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold,duration:time,hp:p.hp,maxHp:p.max,outcome:"exit",player:p})');
   assert(r('rep.players[0].byWeapon.some(v=>v.id==="fortressCache"&&v.name==="Осадный заряд"&&v.damage===blast.guardianDamage&&v.hits===1)'));
  }else{
   assert(r('FortressRouteAid.snapshot().phase==="guard"&&shields===0&&g.hp===g.max'));
   proof(a,w,'safe-shield');
   // Generate the real phase-I fan from a clear legal origin, while standing
   // within its middle physical strip. It is the native boss impact handler,
   // not a fabricated call to protect(). Test its exact one-contact contract.
   r(`var org=null;for(let i=0;i<32&&!org;i++){const a=i*Math.PI/16,v={x:p.x+Math.cos(a)*95,y:p.y+Math.sin(a)*95};if(dist(v,GuardianArena.snapshot())<440&&!LocationGeometry.blocked(4,v.x,v.y,24)&&!LocationGeometry.firstBlock(4,v.x,v.y,p.x-v.x,p.y-v.y,1))org=v;}if(!org)throw Error('no clear fan');Object.assign(g,org);g.attack=0;g.guardianAttackSerial=0;p.inv=0;beginGuardianWarning(g);var damage=g.specialDamage,oldHp=p.hp;`);
   assert(r('g.specialKind==="guardianFortress"&&g.warn>0&&g.specialZones.some(v=>v.shape==="strip"&&insideBossZone(v,p.x,p.y))'));
   r('while(g.warn>0||g.specialActive>0){time+=dt;updateEnemies(dt);RouteChoices.update(dt);}');
   console.log('shield',w,r('JSON.stringify({shields,used,phase:FortressRouteAid.snapshot().phase,hp:p.hp,oldHp,damage})'));
   assert(r('shields===1&&used===1&&p.hp===oldHp&&FortressRouteAid.snapshot().phase==="spent"&&gold===oldGold&&p.xp===oldXP'));
   r('Object.assign(g,org);g.attack=0;g.guardianAttackSerial=0;p.inv=0;beginGuardianWarning(g);while(g.warn>0||g.specialActive>0){time+=dt;updateEnemies(dt);RouteChoices.update(dt);}');
   assert(r('shields===1&&p.hp<oldHp'),`one actual protection ${w}`);
   proof(a,w,'safe-spent');
   r('var rep=RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold,duration:time,hp:p.hp,maxHp:p.max,outcome:"exit",player:p})');
   assert(r('rep.players[0].defenses.some(v=>v.id==="fortressShield"&&v.name.includes("дозорным щитом")&&v.count===1)'));
  }
  results.push({viewport:view,hz,branch:mode,fieldEconomyExact:true,nativeEffectVerified:true});
 }
 // An aborted dangerous route may never deliver supplies.
 fresh();r('p.x=q.fork.x;p.y=q.fork.y;step();walk(q.risk[0]);RouteChoices.cancel();var g=final();');assert(!r('FortressRouteAid.snapshot()'));
 // New run clears old state; expedition and other maps never see it.
 r('main();map=4;start({expedition:true,cinematic:false});');assert(!r('FortressRouteAid.snapshot()'));
 fresh();r('field("safe");var g=final();var a=FortressRouteAid.snapshot();walk(a);sideQuestInteraction();time+=13;RouteChoices.update(dt);');assert(r('FortressRouteAid.snapshot().phase==="spent"&&!FortressRouteAid.prompt()'));
 // Missed blast: standing at the chest takes the real damage; an untouched
 // distant Guardian gets nothing. No new gold, XP, or second activation.
 fresh();r('field("risk");g=final();cache=FortressRouteAid.snapshot();walk(cache);p.inv=0;var distant=LocationGeometry.free(4,cache.x-160,cache.y,24);Object.assign(g,distant);if(dist(g,cache)<=FortressRouteAid.R.blast)throw Error("bad miss fixture");used=0;blasts=[];sideQuestInteraction();var hpBefore=p.hp,ghpBefore=g.hp,oldGold=gold;time+=FortressRouteAid.R.delay+.01;RouteChoices.update(dt);RouteChoices.update(dt);');
 assert(r('used===1&&blasts.length===1&&blasts[0].guardianDamage===0&&blasts[0].playerDamage>0&&p.hp<hpBefore&&g.hp===ghpBefore&&gold===oldGold&&!FortressRouteAid.interact()'));
 // A lethal simultaneous blast may not settle a victory for a dead hero.
 fresh();r('field("risk");g=final();cache=FortressRouteAid.snapshot();walk(cache);Object.assign(g,LocationGeometry.free(4,cache.x,cache.y,24));p.inv=0;p.armor=0;p.hp=1;g.hp=1;sideQuestInteraction();time+=FortressRouteAid.R.delay+.01;RouteChoices.update(dt);');
 assert(r('p.hp<=0&&g.hp===1&&!guardianRun.defeated'));r('resolvePlayerLethal()');assert(r('state==="over"&&!guardianRun.defeated&&DeathReview.getReport()?.fatal>=0&&DeathReview.getReport().events[DeathReview.getReport().fatal].kind==="fortress-cache"&&DeathReview.getReport().events[DeathReview.getReport().fatal].title==="Осадный заряд"'));
 // Active shield cannot be consumed by ordinary contact or a hit already
 // avoided by native dash invulnerability. A real next physical volley can.
 fresh();r('field("safe");g=final();cache=FortressRouteAid.snapshot();walk(cache);sideQuestInteraction();p.inv=0;var hpBefore=p.hp;takeDamage(8,{sourceType:25,sourceTitle:"Легионер",kind:"contact"});');
 assert(r('p.hp<hpBefore&&FortressRouteAid.snapshot().phase==="guard"'));
 r('var org=null;for(let i=0;i<32&&!org;i++){const a=i*Math.PI/16,v={x:p.x+Math.cos(a)*95,y:p.y+Math.sin(a)*95};if(dist(v,GuardianArena.snapshot())<440&&!LocationGeometry.blocked(4,v.x,v.y,24)&&!LocationGeometry.firstBlock(4,v.x,v.y,p.x-v.x,p.y-v.y,1))org=v;}if(!org)throw Error("no clear fan");Object.assign(g,org);g.attack=0;g.guardianAttackSerial=0;p.inv=10;beginGuardianWarning(g);while(g.warn>0||g.specialActive>0){time+=dt;updateEnemies(dt);RouteChoices.update(dt);}');
 assert(r('g.specialHit&&FortressRouteAid.snapshot().phase==="guard"'));
 // Same shield has no effect against a real phase-II overhead formation.
 r('Object.assign(g,org);g.hp=g.max*.5;g.phase=2;g.guardianAttackSerial=1;g.attack=0;p.inv=0;hpBefore=p.hp;beginGuardianWarning(g);');
 assert(r('g.specialKind==="guardianFortressGates"&&g.specialZones.some(v=>v.shape==="disc"&&insideBossZone(v,p.x,p.y))'));
 r('while(g.warn>0||g.specialActive>0){time+=dt;updateEnemies(dt);RouteChoices.update(dt);}');assert(r('p.hp<hpBefore&&FortressRouteAid.snapshot().phase==="guard"'));
}
const report={results,controlledFinalClock:true,noRouteNativePixelsAndStateExact:true,abortedAndNewRunClean:true,expiry:true,missedAndLethalBlast:true,nonPhysicalAndInvulnerableNotConsumed:true,actualAnalyticsAndDeathSource:true,readability};fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
