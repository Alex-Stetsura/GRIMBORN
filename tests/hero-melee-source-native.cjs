const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidatePath=path.resolve(process.argv[3]||''),out=path.resolve(process.argv[4]||'.'),dir=path.join(root,'tests');
assert(process.argv[3],'Usage: node audit.cjs baseline-dir candidate-dir-or-weapon-art-v2.js [output-dir]');
const candidateFile=fs.statSync(candidatePath).isDirectory()?path.join(candidatePath,'src/weapon-art-v2.js'):candidatePath;
const raw=fs.readFileSync(path.join(dir,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const old=fs.readFileSync;let candidate=false;
fs.readFileSync=function(file,...args){return old.call(fs,candidate&&typeof file==='string'&&file.endsWith('/src/weapon-art-v2.js')?candidateFile:file,...args)};
const load=new Function('require','__dirname',h+';return load;')(require,dir);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const setup=`let casts=[],hits=[];GameEvents.on("weapon:cast",v=>casts.push(v));GameEvents.on("analytics:damage-dealt",v=>hits.push([v.appliedDamage,v.enemy.x,v.enemy.y]));
function clean(id,land,dx,dy){main();hero=id;map=land;level=0;save.challengeHeroes={4:true,5:true,6:true};start({cinematic:false});gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;spawnCD=nextBoss=9999; enemies=[];p.dx=dx;p.dy=dy;mx=my=0;keys={};let f=LocationGeometry.free(map,0,0,20);p.x=f.x;p.y=f.y;anim=time=0;AnimationState.updateMovement();AnimationState.updateMovement();casts=[];hits=[];}
function target(dx,dy){enemies=[{type:0,x:p.x+38*dx,y:p.y+38*dy,hp:10000,max:10000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}];p.cool=0;updateWeapons(0);AnimationState.updateMovement();}
function tick(dt){time+=dt;anim+=dt;updatePlayer(dt);updateWeapons(dt);updateHeroUltimate(dt);}
function snap(){return JSON.stringify({p,enemies,casts,hits,time,state,shots,gold,kills});}`;
let states=0,local=0,identical=0,casts=0,walk=0,dashCasts=0,dashRelease=0,repeatedCasts=0,repeatedRibbonFrames=0,lowFrames=0,movingDiagonalCasts=0,movingDiagonalRibbonFrames=0;
for(const view of [[390,844],[844,390]]){
 const a=load(root,view);candidate=true;const b=load(root,view);candidate=false;for(const z of [a,b])z.run(setup);
 const arcs=[[],[]],ribbonFrames=[];for(const [i,z] of [a,b].entries()){const c=z.nativeGame.getContext('2d'),arc=c.arc.bind(c),stroke=c.stroke.bind(c);if(i===1)c.stroke=function(...args){if((c.strokeStyle==="#ffe1a4"&&Math.abs(c.lineWidth-2.1)<.001)||(c.strokeStyle==="#ffc87a"&&Math.abs(c.lineWidth-1.7)<.001)||(c.strokeStyle==="#d9eee1"&&Math.abs(c.lineWidth-1.15)<.001))ribbonFrames.push([c.strokeStyle,c.lineWidth]);return stroke(...args)};c.arc=function(...args){if(args[2]>=99&&args[2]<=180)arcs[i].push(args);return arc(...args);};}
 const board=createCanvas(700,790),g=board.getContext('2d');g.fillStyle='#24252a';g.fillRect(0,0,1200,820);g.font='14px sans-serif';g.fillStyle='white';g.fillText('GRIMBORN TEST.156 · '+view.join('×')+' · actual engine frame · native scale',12,20);
 const times=[0,.05,.10,.15,.18],dirs=[[0,1],[1,0],[0,-1],[-1,0]];
 function pair(s){a.run(s);b.run(s);assert.equal(a.run('snap()'),b.run('snap()'));states++;}
 function render(){arcs[0]=[];arcs[1]=[];ribbonFrames.length=0;a.run('render()');b.run('render()');assert.equal(a.run('snap()'),b.run('snap()'));assert.deepEqual(arcs[0],arcs[1],'authoritative radius arcs identical');states++;}
 function crop(z,x,y){const cv=z.nativeGame,sz=cv.width/z.run('W'),sy=cv.height/z.run('H'),cx=z.run('W/2'),cy=z.run('H/2');g.drawImage(cv,(cx-56)*sz,(cy-50)*sy,112*sz,92*sy,x,y,112,92)}
 if(!process.env.QA_DIAGONAL_ONLY)for(const [j,id] of [0,4,5].entries())for(const [d,[dx,dy]] of dirs.entries())for(const land of [0,1]){
  if(process.env.QA_BOARD_ONLY&&(d!==1||land!==0))continue;
  for(const z of [a,b])z.resetSeed();
  pair('clean('+id+','+land+','+dx+','+dy+')');render();assert.equal(hash(a.nativeGame),hash(b.nativeGame));identical++;
  let distinct=new Set();for(let i=0;i<6;i++){pair('mx='+dx+';my='+dy+';tick(.055)');render();assert.equal(hash(a.nativeGame),hash(b.nativeGame));identical++;if(a.run('AnimationState.moving'))distinct.add(a.run('Math.floor(anim*([9,7,11,8,11,6][hero]))%6'));}
  if(distinct.size>1)walk++;else throw Error("No real locomotion "+view[0]+" "+id+" "+land+" "+d+" "+a.run("JSON.stringify({x:p.x,y:p.y,speed:p.speed,state,moving:AnimationState.moving,anim})"));
  pair('mx=my=0;target('+dx+','+dy+')');assert(a.run('casts.some(v=>v.kind==="melee")&&hits.length>0'),id+': real hit');
  casts++;let last=0;
  for(const [i,t] of times.entries()){if(t>last)pair('tick('+String(t-last)+')');last=t;render();let same=hash(a.nativeGame)===hash(b.nativeGame);if(!same)local++;if(d===1&&land===0){if(i===0){g.font='bold 15px sans-serif';g.fillText(({0:'Варвар',4:'Берсерк',5:'Проклятый рыцарь'})[id],12,35+j*244);g.font='12px sans-serif';g.fillText('ДО',12,86+j*244);g.fillText('ПОСЛЕ',12,181+j*244);}g.fillText(t.toFixed(2)+'s',75+i*122,49+j*244);crop(a,75+i*122,55+j*244);crop(b,75+i*122,149+j*244);}}
  // Untouched dash-only and ultimate body (no melee cue).
  pair('p.cool=999;for(let i=0;i<24;i++)tick(1/60);mx='+dx+';my='+dy+';dash();tick(1/60)');render();assert.equal(hash(a.nativeGame),hash(b.nativeGame));identical++;
  pair('for(let i=0;i<26;i++)tick(1/60);p.ultimateReady=true;p.ultimateCharge=100;mx=my=0;ultimate();tick(1/60)');render();assert.equal(hash(a.nativeGame),hash(b.nativeGame));identical++;
  for(const z of [a,b])z.resetSeed();
  pair('clean('+id+','+land+','+dx+','+dy+');mx='+dx+';my='+dy+';dash();target('+dx+','+dy+')');
  assert(a.run('p.burst>0&&casts.some(v=>v.kind==="melee")&&hits.length>0'),"actual dash+melee hit");dashCasts++;
  for(let k=0;k<12;k++){render();if(a.run('p.burst>0&&AnimationState.attackProgress>=.5&&AnimationState.attackProgress<1'))dashRelease++;pair('tick(1/60)');}
 }
 // Low quality and repeated real cooldown-driven attacks: active ribbon must
 // actually be drawn in each accepted cycle, not merely remove old art.
 if(!process.env.QA_DIAGONAL_ONLY&&!process.env.QA_BOARD_ONLY)for(const id of [0,4,5])for(const quality of ['high','low']){
  for(const z of [a,b])z.resetSeed();
  pair('clean('+id+',0,1,0);gameSettings.graphics="'+quality+'";resetArtDensity();target(1,0)');
  let lastCount=0,cycleDrawn=false,complete=0;
  for(let k=0;k<110;k++){
   render();const count=b.run('casts.filter(v=>v.kind==="melee").length');
   if(count!==lastCount){if(lastCount){assert(cycleDrawn,"missing actual local ribbon "+id+"/"+quality+"/"+lastCount);complete++;}lastCount=count;cycleDrawn=false;}
   if(ribbonFrames.length){cycleDrawn=true;repeatedRibbonFrames++;}if(quality==='low')lowFrames++;
   pair('tick(1/22)');
  }
  assert(complete>=2,"real repeated cooldown attacks "+id+"/"+quality);
  repeatedCasts+=complete;
 }
 // Actual diagonal aim while walking. Both coordinates are native and
 // the cast's exact direction may be diagonal although its raster is cardinal.
 if(!process.env.QA_BOARD_ONLY)for(const id of [0,4,5])for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]])for(const quality of ['high','low']){
  for(const z of [a,b])z.resetSeed();
  pair('clean('+id+',0,'+dx+','+dy+');gameSettings.graphics="'+quality+'";resetArtDensity();mx='+dx+';my='+dy+';target('+dx+','+dy+')');
  assert(a.run('casts.some(v=>v.kind==="melee")&&hits.length>0'),"accepted diagonal hit");
  let localMoving=0;
  for(let k=0;k<8;k++){pair('tick(1/60)');render();if(ribbonFrames.length&&a.run('AnimationState.moving'))localMoving++;}
  assert(localMoving>0,"real moving diagonal attack had no attached blade ribbon "+id+"/"+dx+"/"+dy+"/"+quality);
  movingDiagonalCasts++;movingDiagonalRibbonFrames+=localMoving;
 }
 if(!process.env.QA_DIAGONAL_ONLY)fs.writeFileSync(path.join(out,'proof-native-'+view[0]+'.png'),board.toBuffer('image/png'));
}
console.log({states,local,identical,casts,walk,dashCasts,dashRelease,repeatedCasts,repeatedRibbonFrames,lowFrames,movingDiagonalCasts,movingDiagonalRibbonFrames});
