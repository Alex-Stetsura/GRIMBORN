/* Native real accepted ultimate pulse/body linkage, independent from gameplay. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),old=load(baseline,[844,390]),a=load(root,[844,390]);
const data=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(data(cv)).digest('hex');
function capture(app){const g=app.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),b=[];g.drawImage=function(s,...args){if(args.length===4&&s?.width===160&&s?.height===160&&s?.getContext&&args[2]===args[3]&&args[2]>=36&&args[2]<=57)b.push({hash:hash(s),alpha:g.globalAlpha,dim:args[2]});return draw(s,...args);};return ()=>{b.length=0;app.run('GraphicsPacks.actor(W/2,H/2,-1,heroes[hero][5])');return b.slice();};}
const before=capture(old),after=capture(a);for(const app of [old,a])app.run(`function clean(id,f,dx,dy){main();hero=id;map=0;level=0;save.morbius=true;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();p.need=1e9;if(id===8)p.archanit.stage=f;p.x=p.y=0;p.cool=999;p.dx=dx;p.dy=dy;mx=my=0;keys={};spawnCD=nextBoss=9999;enemies=[{type:0,x:dx*70,y:dy*70,hp:100000,max:100000,speed:0,damage:0,dead:false,big:false,inv:0,hit:0,attackAnim:0}];log.length=0;p.ultimateReady=true;p.ultimateCharge=100;AnimationState.updateMovement();}let log=[];GameEvents.on("player:ultimate-step",v=>log.push(v));function tick(dt){time+=dt;anim+=dt;updateHeroUltimate(dt);AnimationState.updateMovement();}function snap(){return JSON.stringify({p,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y})),shots,log,time,state});}`);
const baselineOnly=process.env.GB_ULTIMATE_BASELINE==='1';let events=0,poses=0,oldIdle=0,states=0;
for(const [id,f] of [[4,0],[5,0],[8,0],[8,1],[8,2],[8,3],[9,0]])for(const [d,dx,dy] of [[0,0,1],[1,1,0],[2,0,-1],[3,-1,0]])for(const dt of [1/60,.045]){
 const artId=id===8?80+f:id;for(const app of [old,a]){app.resetSeed();app.run(`clean(${id},${f},${dx},${dy});if(!ultimate())throw Error('real ultimate rejected');`);}
 let last=0;for(let i=0;i<Math.ceil((id===8?2.7:4.3)/dt);i++){
  for(const app of [old,a])app.run('tick('+dt+')');assert.equal(a.run('snap()'),old.run('snap()'));states++;
  const n=a.run('log.length');if(n===last)continue;assert.equal(n,last+1);last=n;events++;
  const pulse=a.run('p.ultimateState?.pulses.at(-1)'),dir=id===8?Math.abs(Math.cos(pulse.angle))>=Math.abs(Math.sin(pulse.angle))?(Math.cos(pulse.angle)>=0?1:3):(Math.sin(pulse.angle)>=0?0:2):a.run('AnimationState.direction');
  const expectedSlot=id===8?7:12,expected=hash(a.run('HeroMotion.action('+artId+','+dir+','+expectedSlot+')'));
  const idle=hash(old.run('HeroMotion.action('+artId+','+a.run('AnimationState.direction')+',0)'));const ob=before(),nb=after();
  if(n>1&&ob.some(v=>v.hash===idle&&v.alpha===1))oldIdle++;
  if(nb.some(v=>v.hash===expected&&v.alpha===1))poses++;
  if(!baselineOnly){
   assert(nb.some(v=>v.hash===expected&&v.alpha===1),'accepted pulse pose '+[id,f,d,n,dir]);
   if(n===1){for(const app of [old,a])app.run('tick(.13)');assert.equal(a.run('snap()'),old.run('snap()'));states++;
    const recover=hash(a.run('HeroMotion.action('+artId+','+dir+','+(id===5?12:8)+')'));assert(after().some(v=>v.hash===recover&&v.alpha===1),'real pulse recovery '+[id,f,d]);}
  }
 }
}
console.log('RESULT accepted real pulses',events,'candidate actual matched poses',poses,'old later idle pulse bodies',oldIdle,'paired exact snapshots',states);
if(baselineOnly)assert(oldIdle>0&&poses<events*.5,'confirmed old idle on real later pulse');else{
 assert.equal(poses,events);let concurrency=0,unrelated=0;
 for(const [id,f] of [[5,0],[8,0],[8,1],[8,2],[8,3],[9,0]])for(const [d,dx,dy] of [[0,0,1],[1,1,0],[2,0,-1],[3,-1,0]]){
  for(const app of [old,a]){app.resetSeed();app.run(`clean(${id},${f},${dx},${dy});p.cool=0;updateWeapons(.01);ultimate();tick(.02)`);}assert.equal(a.run('snap()'),old.run('snap()'));
  if(a.run('AnimationState.attackProgress>=0||ArsenalFX.pose()||AnimationState.webVisual>=0')){assert.deepEqual(before(),after(),'simultaneous ordinary body cue retained');concurrency++;}
 }
 for(const id of [0,1,2,3,6,7])for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
  for(const app of [old,a]){app.resetSeed();app.run(`clean(${id},0,${dx},${dy});ultimate();tick(.02)`);}assert.equal(a.run('snap()'),old.run('snap()'));assert.deepEqual(before(),after(),'unrelated ultimate body exact '+id);unrelated++;
 }
 assert(concurrency>=16);console.log('PASS',concurrency,'accepted simultaneous ordinary/spit/web poses exact;',unrelated,'unrelated ultimate body states exact.');
}
