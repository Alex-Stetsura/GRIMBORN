const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline,'exact published baseline required');const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests')),old=load(baseline,[844,390]),a=load(root,[844,390]);
const data=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(data(cv)).digest('hex');
function capture(app){const g=app.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),b=[];let capture=false;g.drawImage=function(s,...args){if(capture&&args.length===4&&s?.width===80&&s?.height===80&&s?.getContext)b.push({hash:hash(s),alpha:g.globalAlpha,dim:args[2]});return draw(s,...args);};return expr=>{capture=true;b.length=0;app.run(expr);capture=false;return b.slice();};}
const before=capture(old),after=capture(a);
for(const app of [old,a])app.run(`let qaE,qaLog=[];GameEvents.on("enemy:attack",e=>{if(e===qaE)qaLog.push({kind:e.attackKind,x:e.x,y:e.y,target:[e.attackTX,e.attackTY]})});function fresh(dx,dy,offset){main();hero=0;map=0;level=0;start();gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();p.need=1e9;p.x=p.y=0;p.cool=999;mx=my=0;keys={};spawnCD=nextBoss=9999;time=90;anim=90+offset;enemies=[];for(let i=0;i<100;i++){spawn(false);qaE=enemies.find(e=>e.type===5);if(qaE)break;enemies=[];}if(!qaE)throw Error("actual ordinary archer not spawned");enemies=[qaE];qaE.x=dx*195;qaE.y=dy*195;qaE.shootCD=.1;qaE.shootWarn=0;qaLog.length=0;enemyShots.length=0;if(LocationGeometry.projectileBlock(map,qaE.x,qaE.y,p.x-qaE.x,p.y-qaE.y,1))throw Error("blocked controlled line");}function tick(dt){time+=dt;anim+=dt;updateEnemies(dt);}function stateSnap(){return JSON.stringify({e:qaE,enemyShots,qaLog,time});}`);

let releases=0,recoveries=0,windups=0,frames=0,oldWrong=0;
function stateSame(){assert.equal(old.run('stateSnap()'),a.run('stateSnap()'));frames++;}
for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])for(const dt of [1/60,.045])for(let n=0;n<6;n++){
 for(const app of [old,a]){app.resetSeed();app.run(`fresh(${dx},${dy},${n*.10})`);}
 let warning=false;for(let i=0;i<100;i++){
  for(const app of [old,a])app.run('tick('+dt+')');stateSame();
  if(a.run('qaE.shootWarn>0')){warning=true;assert.deepEqual(before('MobArtV2.draw(qaE,X(qaE.x),Y(qaE.y))'),after('MobArtV2.draw(qaE,X(qaE.x),Y(qaE.y))'),'native warning unchanged');assert.equal(a.run('MobArtV2.deathSnapshot(qaE).action'),1);windups++;}
  if(a.run('enemyShots.length'))break;
 }
 assert(warning);assert(a.run('enemyShots.length===1&&qaE.attackKind==="ranged"&&qaE.attackAnim===.32&&qaLog.length===1'));
 const chosenAfter=after('MobArtV2.draw(qaE,X(qaE.x),Y(qaE.y))'),chosenBefore=before('MobArtV2.draw(qaE,X(qaE.x),Y(qaE.y))');
 const q=JSON.parse(a.run('JSON.stringify(MobArtV2.deathSnapshot(qaE))'));assert.equal(q.action,2);assert.equal(q.frame,0);
 const d=q.dir,release=hash(a.run('MobArtV2.sprite(5,'+d+',0,2)')),recover=hash(a.run('MobArtV2.sprite(5,'+d+',4,2)'));assert.notEqual(release,recover);
 assert(chosenAfter.length===1&&chosenAfter[0].hash===release&&chosenAfter[0].alpha===1);
 if(chosenBefore[0].hash===recover)oldWrong++;releases++;
 while(a.run('qaE.attackAnim>.16')){for(const app of [old,a])app.run('tick('+dt+')');stateSame();}
 assert(a.run('qaE.attackAnim>0&&qaLog.length===1'));const recovered=after('MobArtV2.draw(qaE,X(qaE.x),Y(qaE.y))');
 assert.equal(a.run('MobArtV2.deathSnapshot(qaE).frame'),4);assert(recovered.length===1&&recovered[0].hash===recover,'actual post-launch recovery');recoveries++;
 while(a.run('qaE.attackAnim>0')){for(const app of [old,a])app.run('tick('+dt+')');stateSame();}
 assert.equal(a.run('qaLog.length'),1);assert.deepEqual(before('MobArtV2.draw(qaE,X(qaE.x),Y(qaE.y))'),after('MobArtV2.draw(qaE,X(qaE.x),Y(qaE.y))'),'exact expired archer idle body');
}
assert.equal(releases,48);assert.equal(recoveries,48);assert.equal(oldWrong,16);
console.log('PASS',releases,'real release poses,',recoveries,'recovery poses, 16 baseline false recovery frames corrected;',windups,'exact warning bodies;',frames,'paired authoritative snapshots including arrow trajectory/damage/cooldown.');
let unrelated=0,walk=0;
for(const id of a.run('MobArtV2.ids'))for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])for(const action of [0,1,2]){
 if(id===5&&action!==0)continue;
 for(const app of [old,a])app.run(`qaE={x:10,y:10,type:${id},hp:100,max:100,attackAnim:${action===2?.32:0},shootWarn:${action===1?.4:0},attackKind:"contact",attackTX:10+${dx}*40,attackTY:10+${dy}*40};MobArtV2.draw(qaE,100,100);qaE.x+=${dx}*13;qaE.y+=${dy}*13;`);
 assert.deepEqual(before('MobArtV2.draw(qaE,100,100)'),after('MobArtV2.draw(qaE,100,100)'),'unrelated actual moving body '+[id,dx,dy,action]);if(id===5)walk++;else unrelated++;
}
assert.equal(walk,4);assert.equal(unrelated,38*4*3);console.log('PASS',walk,'actual non-attack archer walking states;',unrelated,'actual other regular-mob poses exact. Boss renderer unmodified.');
