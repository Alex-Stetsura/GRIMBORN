// Actual TEST.142 index runtime, native Canvas, controlled encounter routes.
// Direct placement happens only at the long-distance start of a field/quest
// fixture. Every fork, station and secret interaction uses actual walking/E.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2];assert(before,'exact reference checkout required');
const out=process.argv[3]||'/tmp/grimborn-cathedral-replay';fs.mkdirSync(out,{recursive:true});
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
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=RouteChoices.current,sq=sideQuest,secret=sideSecret;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,'normal')};var safeCast=()=>{const s=q.cathedral.cast,ww=s.cathedralResonance,rad=Math.hypot(p.x-ww.ox,p.y-ww.oy),target={x:ww.ox+Math.cos(ww.direction)*clamp(rad,66,210),y:ww.oy+Math.sin(ww.direction)*clamp(rad,66,210)};let loops=0;while(q.cathedral.cast&&loops++<500){const dd=dist(p,target);mx=dd>1.5?(target.x-p.x)/dd*Math.min(1,dd/(p.speed*dt)):0;my=dd>1.5?(target.y-p.y)/dd*Math.min(1,dd/(p.speed*dt)):0;step();}mx=my=0;if(q.cathedral.cast)throw Error('cast did not finish');};`;
 const finder=`var findWalk=(start,end)=>{
  const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
  const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
  while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
   if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
   for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
  }return null;
 };`;
 function begin(z=a){z.resetSeed();z.run('hero=0;map=5;level=0;save.campaign.unlocked[5]=true;start({cinematic:false});'+init+finder);}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function clear(z=a){z.run('time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9,"normal");completeGuardianVictory()');assert(z.run('state==="over"&&CampaignProgress.isCleared(5)&&save.campaign.victories[5]>0'));}
 function field(mode,z=a){
  z.run('save.mapChart=true;atlasTravel()');
  z.run('var approach=findWalk(p,q.fork);if(!approach)throw Error("no legal walk");for(const v of approach.path)walk(v);update(dt);render()');assert(z.run('q.phase==="choice"'));proof(z,w,(z===a?'east':'west')+'-'+mode+'-fork');
  // Native pause atlas, not a drawn substitute; preserve original game
  // canvas and expose a native Canvas to the actual atlas renderer.
  const cv=require('@napi-rs/canvas').createCanvas(420,285),el=z.get('fullMap');el.width=cv.width;el.height=cv.height;el.getContext=()=>cv.getContext('2d');
  z.run('pause();worldMap();atlasZoom(true);drawAtlas("fullMap",1000,true)');assert(cv.getContext('2d').getImageData(0,0,1,1).data[3]>0);
  assert(z.run('Atlas.active&&Atlas.trail.length>10&&atlasMarkers(true).some(v=>v.x===q.risk[0].x&&v.y===q.risk[0].y)&&!atlasMarkers(true).some(v=>v.x===secret.x&&v.y===secret.y)'));
  fs.writeFileSync(path.join(out,w+'-'+(z===a?'east':'west')+'-'+mode+'-atlas.png'),cv.toBuffer('image/png'));z.run('resume()');
  z.run(`walk(q.${mode}[0])`);assert(z.run(`q.phase==="active"&&q.selected==="${mode}"`));
  if(mode==='risk'){z.run('killTargets(q)');for(let i=0;i<3;i++){z.run(`walk(q.cathedral.stations[${i}])`);use(z);assert(z.run('!!q.cathedral.cast'));z.run('safeCast()');}}
  else {z.run('walk(q.cathedral.lectern)');use(z);assert(z.run('q.cathedral.read'));}
  z.run('walk(q.fork)');assert(z.run('q.phase==="done"&&q.rewarded'));
 }
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,time,state})');
 a.run('main();map=5;save.campaign.unlocked[5]=true;openCampaignMaps()');old.run('main();map=5;save.campaign.unlocked[5]=true;openCampaignMaps()');
 assert(!r('CathedralReplayRoad.available()||CathedralReplayRoad.select(true)'));assert.equal(a.get('panel').innerHTML,old.get('panel').innerHTML);
 begin();begin(old);
 // First-run/default exactly matches .142 source before any clear.
 for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 // Genuine Guardian clear, then select in actual campaign-map menu.
 for(const z of [a,old]){clear(z);z.run('main();map=5;openCampaignMaps()');}
 assert(r('CathedralReplayRoad.available()')&&a.get('panel').innerHTML.includes('ВОСТОЧНЫЙ НЕФ'));assert(!old.get('panel').innerHTML.includes('ВОСТОЧНЫЙ НЕФ'));
 const menu=a.get('panel').innerHTML;assert(!menu.includes('Тайная ризница'));fs.writeFileSync(path.join(out,w+'-menu.html'),menu);
 // A replay with no eastern choice remains the exact original simulation.
 begin();begin(old);
 for(const z of [a,old])z.run('for(let i=0;i<Math.ceil(5/dt);i++){mx=i<Math.ceil(1/dt)?1:0;my=i>=Math.ceil(1/dt)&&i<Math.ceil(2/dt)?1:0;update(dt);}mx=my=0;render()');
 assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 let rows={};
 for(const branch of ['risk','safe']){
  for(const z of [a,old])z.run('main();map=5;openCampaignMaps()');
  assert(r('CathedralReplayRoad.select(true)'));assert(a.get('panel').innerHTML.includes('✓ ВОСТОЧНЫЙ НЕФ'));
  // Choosing in menu does not mutate save data.
  assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
  a.run('main()');assert(a.get('panel').innerHTML.includes('восточный неф'));begin();begin(old);
  assert(r('q.fork.x>0&&q.fork.y>0'));assert(old.run('q.fork.x<0&&q.fork.y>0'));
  assert.equal(r('JSON.stringify({sq,secret})'),old.run('JSON.stringify({sq,secret})'));
  const loc=z=>z.run('JSON.stringify({fork:q.fork,origin:q.cathedral.origin,risk:q.risk,safe:q.safe,walk:findWalk(p,q.fork).distance})'),east=JSON.parse(loc(a)),west=JSON.parse(loc(old));
  assert(Math.abs(east.walk-west.walk)/west.walk<.05);
  for(const path of ['risk','safe']){
   const length=x=>[x.fork,...x[path]].reduce((sum,pt,i,pts)=>sum+(i?Math.hypot(pt.x-pts[i-1].x,pt.y-pts[i-1].y):0),0);
   assert.equal(length(east),length(west));
  }
  for(const z of [a,old])field(branch,z);
  assert.equal(r('q.targets.length'),old.run('q.targets.length'));assert.equal(r('p.xp'),old.run('p.xp'));assert.equal(r('gold'),old.run('gold'));
  assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
  assert(r(branch==='risk'?'sq.procession&&sq.procession.points.length===3&&q.cathedral.completed':'!sq.procession&&!secret.discovered&&!secret.rewarded&&RouteChoices.status().includes("РИЗНИЦА")'));
  if(branch==='risk'){
   for(const z of [a,old]){
    z.run('p.x=sq.x;p.y=sq.y;step()');use(z);assert(z.run('resolveSideQuest(sq.id,true)'));z.run('step();killTargets(sq);for(const v of sq.procession.points){walk(v);idle(4.1)}');assert(z.run('sq.phase==="done"&&sq.rewarded&&sq.hold===12'));
   }
  } else {
   for(const z of [a,old]){
    z.run('var outside=null;for(let i=0;i<32&&!outside;i++){const a=i*Math.PI/16,v={x:secret.x+Math.cos(a)*132,y:secret.y+Math.sin(a)*132};if(!LocationGeometry.blocked(5,v.x,v.y,12)&&!LocationGeometry.firstBlock(5,v.x,v.y,secret.x-v.x,secret.y-v.y,12))outside=v;}if(!outside)throw Error("no secret approach");Object.assign(p,outside);step();walk(secret);step()');use(z);assert(z.run('secret.phase==="offer"&&resolveSideQuest(secret.id,true)&&secret.rewarded'));
   }
  }
  assert.equal(r('gold'),old.run('gold'));assert.equal(r('p.xp'),old.run('p.xp'));
  // Payout difference is only the already-existing first commission; no new
  // currency and second road is not a new progression gate.
  for(const z of [a,old])clear(z);
  assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
  rows[branch]={east,west};
 }
 // An unused pending choice never transfers to challenge/expedition or the
 // next ordinary retry, and west remains exact default after prior clear.
 r('main();map=5;CathedralReplayRoad.select(true);main();start({expedition:true})');assert(r('Expedition.active()&&RouteChoices.current===null'));r('main();map=5;start()');assert(r('RouteChoices.current.fork.x<0'));
 r('main();map=5;CathedralReplayRoad.select(true);main();save.challengeUnlocked=true;chosenChallenge="dash";start()');assert(r('RouteChoices.current===null'));r('main();chosenChallenge=null;map=5;start()');assert(r('RouteChoices.current.fork.x<0'));
 r('main();map=5;CathedralReplayRoad.select(true);main();start()');assert(r('RouteChoices.current.fork.x>0'));r('p.hp=0;finish(false);main();map=5;start()');assert(r('RouteChoices.current.fork.x<0'));
 results.push({viewport:view,hz,firstExact:true,defaultReplayExact:true,genuineClearGate:true,rows,oneShot:true,noEconomy:true,linkedBothBranches:true});
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
