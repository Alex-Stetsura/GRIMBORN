/* Actual automatic primary attacks, not synthetic renderer-only pose calls. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=path.resolve(process.argv[2]||'');assert(process.argv[2],'exact published baseline required');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(620,520);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const old=load(baseline,[620,520]),a=load(root,[620,520]);
const ids=new WeakMap();function hash(cv){if(!ids.has(cv)){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;ids.set(cv,crypto.createHash('sha256').update(d).digest('hex'));}return ids.get(cv)}
function install(app){
 const g=app.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),move=g.moveTo.bind(g),line=g.lineTo.bind(g);
 const calls=[];let active=false;
 g.drawImage=function(s,...args){if(active&&s&&args.length===4&&args[2]===36&&args[3]===36){let d=s.getContext('2d').getImageData(0,0,s.width,s.height).data,opaque=0,nonzero=0;for(let i=3;i<d.length;i+=4){if(d[i])nonzero++;if(d[i]===255)opaque++;}calls.push({kind:'body',hash:hash(s),alpha:g.globalAlpha,opaque,nonzero,args});}return draw(s,...args)};
 g.moveTo=function(x,y){if(active)calls.push({kind:'move',x,y});return move(x,y)};g.lineTo=function(x,y){if(active)calls.push({kind:'line',x,y});return line(x,y)};
 app.measure=()=>{calls.length=0;active=true;app.run('Malkar.draw()');active=false;return calls.slice()};
 app.run(`function fresh(dx,dy){main();hero=7;map=0;level=0;start();gameSettings.graphics="high";gameSettings.particles=false;spawnCD=nextBoss=9999;enemies=[];p.x=p.y=0;p.cool=0;p.range=220;p.need=1e9;p.crit=0;p.damage=30;p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};taken.length=0;dash();mx=my=0;}let taken=[];GameEvents.on("analytics:damage-dealt",e=>taken.push({label:e.enemy.label,damage:e.appliedDamage,at:time}));function tick(dt){time+=dt;anim+=dt;updatePlayer(dt);updateWeapons(dt);}function snapshot(){return JSON.stringify({p,enemies:enemies.map(e=>({label:e.label,hp:e.hp,x:e.x,y:e.y})),taken,time,state});}function addEnemy(dx,dy,label){const e={x:dx,y:dy,type:0,label,hp:10000,max:10000,speed:0,damage:0,dead:false,big:false,inv:0,hit:0,attackAnim:0};if(LocationGeometry.firstBlock(map,p.echo.x,p.echo.y,e.x-p.echo.x,e.y-p.echo.y,0))throw Error("blocked fixture");enemies.push(e);return e;}`);
}
for(const app of [old,a])install(app);
function same(){assert.equal(a.run('snapshot()'),old.run('snapshot()'),'all authoritative player/copy/target/cast state identical');}
const headings=[[0,1],[1,0],[0,-1],[-1,0]],hand=[[-10.5,-21],[10,-19.5],[-10.5,-22],[-10.5,-21]];
const summary=[];
for(let dir=0;dir<4;dir++){
 const [dx,dy]=headings[dir];for(const app of [old,a]){app.resetSeed();app.run(`fresh(${dx},${dy})`);}
 same();const oldIdle=old.measure().find(v=>v.kind==='body'),idle=a.measure().find(v=>v.kind==='body');if(process.argv.includes("--solid-baseline"))assert.equal(oldIdle.alpha,1);else assert.equal(oldIdle.alpha>=.67&&oldIdle.alpha<=.69,true);assert.equal(idle.alpha,1);assert(idle.opaque>idle.nonzero*.65);
 // The actual copy is initially idle and remains at its accepted fixed dash anchor.
 const anchor=JSON.parse(a.run('JSON.stringify(p.echo)'));for(const app of [old,a])app.run(`addEnemy(${dx*55},${dy*55},"echo");tick(.016)`);
 same();const cast=a.measure(),body=cast.find(v=>v.kind==='body');old.measure();same();assert.equal(body.alpha,1);assert.notEqual(body.hash,idle.hash);assert(a.run('taken.filter(x=>x.label==="echo").length')>=2,'primary and actual echo bind both damage');
 const [cx,cy]=JSON.parse(a.run('JSON.stringify([X(p.echo.x),Y(p.echo.y)])'));const [hx,hy]=hand[dir];
 assert(cast.some(v=>v.kind==='move'&&Math.abs(v.x-cx-hx)<.01&&Math.abs(v.y-cy-hy)<.01),'cast starts at actual visible hand in current facing');
 assert.equal(a.run('JSON.stringify(p.echo)'),JSON.stringify(anchor),'fixed authoritative anchor unchanged');
 for(const app of [old,a])app.run('p.cool=999;tick(.13)');const recovered=a.measure().find(v=>v.kind==='body');old.measure();same();assert.notEqual(recovered.hash,body.hash);assert.equal(recovered.alpha,1);
 for(const app of [old,a])app.run('tick(.12)');const calm=a.measure().find(v=>v.kind==='body');old.measure();same();assert.equal(calm.hash,idle.hash);
 // Actual second dash button recalls after burst, not another teleport or duplicate reward.
 for(const app of [old,a])app.run('dash()');same();assert.equal(a.run('p.echo'),null);assert(!a.measure().some(v=>v.kind==='body'));old.measure();same();
 summary.push({dir,opaque:body.opaque,nonzero:body.nonzero,hits:a.run('taken.length')});
}
// Actual repeat cadence: 22/60Hz automatic updates, no forced attack cooldowns.
for(const dt of [1/60,.045]){
 for(const app of [old,a]){app.resetSeed();app.run('fresh(1,0);addEnemy(85,0,"target");');}
 let attacks=0;for(let n=0;n<Math.ceil(1.7/dt);n++){for(const app of [old,a])app.run(`tick(${dt})`);same();const prior=a.run('taken.length');a.measure();old.measure();same();if(prior>attacks)attacks=prior;}
 assert(attacks>=4,'multiple actual attack/echo binds');assert(!a.measure().some(v=>v.kind==='body'),'echo disappears at native lifetime');old.measure();same();
}
// Real death, no lingering echo visual and same settlement.
for(const app of [old,a]){app.resetSeed();app.run('fresh(1,0);addEnemy(85,0,"target");tick(.016);p.hp=0;resolvePlayerLethal()');}
same();assert.equal(a.run('state'),'over');assert(!a.measure().some(v=>v.kind==='body'),'dead echo body no longer remains');
console.log('PASS 4 cardinal actual auto attack/dash/copy/return routes',JSON.stringify(summary));console.log('PASS real repeated attack cadence and 1.65s expiry at 22/60Hz; exact authoritative state; actual death removes lingering body');
