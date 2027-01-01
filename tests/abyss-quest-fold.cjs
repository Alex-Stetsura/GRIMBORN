// Actual TEST.141 index runtime, native Canvas, controlled encounter routes.
// Direct placement happens only at the long-distance start of a field/quest
// fixture. Every fork, station and secret interaction uses actual walking/E.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-abyss-quest-fold';fs.mkdirSync(out,{recursive:true});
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
 r('var linked=0,crossed=0,rewards=0,warnings=0;GameEvents.on("abyss:quest-fold-linked",()=>linked++);GameEvents.on("abyss:quest-fold-cross",()=>crossed++);GameEvents.on("sidequest:complete",()=>rewards++);GameEvents.on("boss:warn",e=>{if(e===sideQuest?.boss)warnings++});');
 const init=`main();map=7;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest,secret=sideSecret;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt)};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};`;
 function fresh(z=a){z.resetSeed();z.run(init);if(z===a)r('linked=crossed=rewards=warnings=0');}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function fork(z=a){z.run('p.x=q.fork.x;p.y=q.fork.y;update(dt);render()');assert(z.run('q.phase==="choice"'));}
 function field(mode,z=a){fork(z);z.run(`walk(q.${mode}[0])`);assert(z.run(`q.phase==="active"&&q.selected==="${mode}"`));if(mode==='risk'){z.run('walk(q.risk[1]);walk(q.risk[2]);killTargets(q);walk(q.risk[3])');use(z);assert(z.run('q.abyss.cast'));z.run('var angle=q.abyss.cast.abyssJudgment.angle;walk({x:p.x-Math.sin(angle)*50,y:p.y+Math.cos(angle)*50});while(q.abyss.cast)step();walk(q.risk[4])');}else z.run('for(const v of q.safe.slice(1))walk(v)');assert(z.run('q.phase==="done"&&q.rewarded'));}
 function offer(z=a){z.run('p.x=sq.x;p.y=sq.y;step()');use(z);assert(z.run('sq.phase==="offer"&&state==="sideQuest"'));}
 function accept(z=a){assert(z.run('resolveSideQuest(sq.id,true)'));z.run('step()');assert(z.run('sq.phase==="active"&&sq.spawned&&sq.targets.length===3'));}
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,clock:time,state})');
 fresh();fresh(old);
 for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 fresh();fresh(old);for(const z of [a,old]){field('safe',z);offer(z);accept(z);z.run('render()');}
 assert(!r('sq.voidFold')&&r('linked===0'));assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 for(const z of [a,old])z.run('killTargets(sq);step()');assert.equal(trace(a),trace(old));
 // Actual red fork and its old payout. Existing quest remains waiting.
 fresh();fresh(old);for(const z of [a,old])fork(z);
 assert(r('RouteChoices.status().includes("ВРАТА В ОБЕТЕ")'));const forkHud=a.get("boss").textContent,oldForkHud=old.get("boss").textContent;assert(forkHud.includes("ВРАТА В ОБЕТЕ")&&!oldForkHud.includes("ВРАТА В ОБЕТЕ"));proof(a,w,'new-fork');proof(old,w,'old-fork');
 fresh();fresh(old);for(const z of [a,old])field('risk',z);
 assert(r('sq.voidFold&&sq.phase==="waiting"&&!sq.rewarded&&linked===1&&!secret.discovered&&!secret.rewarded'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 r('GameEvents.emit("route:complete",{ownerId:"solo",map:7,path:"risk"})');assert.equal(r('linked'),1);
 for(const z of [a,old]){offer(z);if(z===a)assert.match(a.get("panel").innerHTML,/один короткий переход/);accept(z);}
 assert(r('sq.deadline-sq.start===75'));assert.equal(r('JSON.stringify(sq.targets)'),old.run('JSON.stringify(sq.targets)'));
 r('var g=sq.voidFold.geometry,at=g.points[' + (w===390?0:1) + '],partner=g.points[' + (w===390?1:0) + '],dest=partner.landing;step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);sideQuestUpdate(dt);RouteChoices.update(dt)};for(const v of g.way[g.points.indexOf(partner)])walk(v);for(const v of g.way[g.points.indexOf(partner)].slice(0,-1).reverse())walk(v);walk(sq);for(const v of g.way[g.points.indexOf(at)])walk(v);');
 assert(r('sq.phase==="active"&&dist(p,at)<2&&sq.targets.every(e=>!e.dead)&&warnings>0'));
 assert(r('g.points.every(v=>dist(sq,v)<330&&dist(sq,v.landing)<330&&!LocationGeometry.blocked(7,v.landing.x,v.landing.y,12))&&LocationGeometry.firstBlock(7,at.x,at.y,partner.x-at.x,0,12).o.id===g.obelisk.id'));
 // Contact hazard / real active warning / dash / clone / pause; none consumes.
 r('var guard=sq.targets[1],prev={x:guard.x,y:guard.y};Object.assign(guard,dest)');use();assert(r('!sq.voidFold.spent&&crossed===0&&dist(p,at)<2'));r('Object.assign(guard,prev);var b=sq.boss,oldWarn=b.warn,oldZones=b.specialZones,oldActive=b.specialActive;b.warn=1;b.specialZones=[{shape:"disc",x:dest.x,y:dest.y,r:28,t:0,d:1}]');use();assert(r('!sq.voidFold.spent'));r('b.warn=0;b.specialActive=0;b.specialZones=[];addEnemyShot({x:dest.x,y:dest.y,life:1,damage:5,vx:0,vy:0})');use();assert(r('!sq.voidFold.spent'));r('clearEnemyShots();var originalAltar=altar;altar={...dest,used:false}');use();assert(r('!sq.voidFold.spent'));r('altar=originalAltar;var originalCache=soulCache;soulCache={...dest}');use();assert(r('!sq.voidFold.spent'));r('soulCache=originalCache;var far=guard,oldFar={x:far.x,y:far.y};Object.assign(far,{x:p.x+Math.sign(at.x-partner.x)*(Math.hypot(W,H)*1.25+55),y:p.y})');use();assert(r('!sq.voidFold.spent'));r('Object.assign(far,oldFar);p.burst=.1');use();assert(r('!sq.voidFold.spent'));r('p.burst=0;hero=7;p.echo={end:time+5}');use();assert(r('!sq.voidFold.spent'));r('hero=0;p.echo=null;pause()');use();assert(r('!sq.voidFold.spent'));r('resume()');
 // Controlled proof fixture: move any body still blocking the landing to its
 // previous legal place, clear the fixture warning; no target is removed.
 r('var crowd=[];for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),v=LocationGeometry.free(7,sq.x+Math.cos(i*.1745)*120,sq.y+Math.sin(i*.1745)*120,11);Object.assign(e,v);crowd.push(e);}var snapshot=()=>JSON.stringify({health:p.hp,inv:p.inv,burst:p.burst,targets:[...sq.targets,...crowd].map(e=>({hp:e.hp,x:e.x,y:e.y,dead:e.dead})),xp:p.xp,gold,deadline:sq.deadline});render()');
 assert(r('AbyssQuestFold.prompt().includes("ПРОЙТИ")'));r('update(dt);var s0=snapshot();render()');const gateHud=a.get("boss").textContent,button=a.get("sideQuestInteract").textContent;assert(button.includes("ПРОЙТИ")&&gateHud.includes("Последний обет")&&gateHud.includes("1 ПЕРЕХОД"));proof(a,w,'before-cross');use();
 assert(r('sq.voidFold.spent&&crossed===1&&dist(p,dest)<.001&&snapshot()===s0&&sq.targets.every(e=>!e.dead)&&crowd.length===36&&crowd.every(e=>!e.dead)'));
 proof(a,w,'after-cross');r('update(dt);var crowdAliveAfter=crowd.filter(e=>!e.dead).length');assert.equal(r("crowdAliveAfter"),36);use();assert(r('crossed===1'));
 for(const z of [a,old])z.run('var preRewardGold=gold,preRewardXP=p.xp');r('killTargets(sq);step()');old.run('killTargets(sq);step()');
 assert(r('sq.phase==="done"&&sq.rewarded&&rewards===1&&!sideQuestFinish(true)&&!AbyssQuestFold.interact()'));
 assert.equal(r('gold-preRewardGold'),old.run('gold-preRewardGold'));assert.equal(r('p.xp-preRewardXP'),old.run('p.xp-preRewardXP'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 // The optional gates are never needed for the identical old quest and secret.
 fresh();fresh(old);for(const z of [a,old]){field('risk',z);offer(z);accept(z);z.run('killTargets(sq);step()');}
 assert(r('sq.phase==="done"&&sq.rewarded&&!sq.voidFold.spent&&crossed===0&&rewards===1'));
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));
 for(const z of [a,old]){z.run('save.mapChart='+String(w===844)+';var outside=null;for(let i=0;i<32&&!outside;i++){const aa=i*Math.PI/16,v={x:secret.x+Math.cos(aa)*132,y:secret.y+Math.sin(aa)*132};if(!LocationGeometry.blocked(7,v.x,v.y,12)&&!LocationGeometry.firstBlock(7,v.x,v.y,secret.x-v.x,secret.y-v.y,12))outside=v;}if(!outside)throw Error("no secret approach");Object.assign(p,outside);step();');assert(z.run('!secret.discovered&&!secret.rewarded'));z.run('walk(secret);step()');use(z);assert(z.run('secret.phase==="offer"&&resolveSideQuest(secret.id,true)&&secret.rewarded'));}
 assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 // Abort/death, earlier completed quest, and new run cannot reissue the crossing.
 fresh();offer();accept();r('killTargets(sq);step()');field('risk');assert(r('!sq.voidFold&&linked===0&&rewards===1'));
 fresh();offer();accept();r('var origin={x:p.x,y:p.y};Object.assign(p,q.fork);RouteChoices.update(dt)');assert(r('q.phase==="waiting"&&sq.phase==="active"&&!sq.voidFold'));r('Object.assign(p,origin);sideQuestCancel()');field('risk');assert(r('!sq.voidFold&&linked===0'));
 fresh();field('risk');offer();accept();r('sideQuestCancel()');assert(r('sq.phase==="failed"&&!AbyssQuestFold.prompt()&&!AbyssQuestFold.interact()'));
 fresh();field('risk');offer();accept();r('p.hp=0;sideQuestUpdate(dt)');assert(r('sq.phase==="failed"&&!AbyssQuestFold.interact()'));
 fresh();assert(r('!sq.voidFold&&linked===0&&crossed===0'));
 results.push({viewport:view,hz,exactNoRoute:true,exactGreen:true,oneCross:true,crowdAliveAfter:36,oldPayout:true,bodyWarningProjectileDashClonePause:true,abortDeathFresh:true,noUseFallback:true,oldSecret:true,forkHud,oldForkHud,gateHud,button});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(results);
