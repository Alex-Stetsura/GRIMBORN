const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const root=path.resolve(__dirname,"..");
function setup(id,crowd=true,viewport=[390,844]){const a=load(root,viewport),r=a.run;
 r(`main();map=${id<37?6:7};hero=2;level=0;start({cinematic:false});time=900;anim=0;enemies=[];bossSpawnCount=${id%2===0?1:0};spawn(true);var b=boss;if(b.type!==${id})throw Error('wrong boss '+b.type);b.hp=b.max*.9;b.phase=1;b.attack=.82;p.speed=70;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;
 var spot=null,heading=null;
 for(let x=-1400;x<=1400&&!spot;x+=55)for(let y=-1400;y<=1400&&!spot;y+=55)for(let sign of [1,-1]){Object.assign(p,{x,y});Object.assign(b,{x,y:y-200*sign});if(LocationGeometry.blocked(map,x,y,12)||LocationGeometry.blocked(map,b.x,b.y,24)||LocationGeometry.firstBlock(map,b.x,b.y,0,(200+255)*sign,24))continue;var q=LateRecurringPursuit.plan(b,{x:0,y:70*sign,n:200},1.22);if(!q)continue;spot={x,y};heading=sign;break;}
 if(!spot)throw Error('No genuine straight retreat corridor '+b.type);Object.assign(p,spot);Object.assign(b,{x:p.x,y:p.y-200*heading});
 if(${crowd})for(let i=0;i<36;i++){const n=enemies.length;spawn();if(enemies.length===n)spawn(false,map===6?33:37);const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],locks=[],hits=[],origin={x:b.x,y:b.y},initialStats=[b.hp,b.max,b.speed,b.damage],gold0=gold,kills0=kills;GameEvents.on('boss:warn',e=>{if(e===b&&e.latePursuit)starts.push({at:time,kind:e.specialKind,origin:{x:e.x,y:e.y}})});GameEvents.on('boss:late-pursuit-lock',v=>{if(v.boss===b)locks.push(v)});GameEvents.on('player:hurt',v=>{if(v.sourceType===${id}&&v.big)hits.push(v)});
 function step(d,mx0=0,my0=heading){time+=d;anim+=d;mx=mx0;my=my0;keys={};updatePlayer(d);updateEnemies(d);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player inside terrain');}
 function runToLock(d){for(let i=0;i<200&&!locks.length;i++)step(d);}
 `);return a;}
const dir=process.argv[2]||'/tmp/gb97-pursuit-proof';fs.mkdirSync(dir,{recursive:true});
for(const w of [390,844])for(const id of [34,37,38]){const a=setup(id,true,[w,w===390?844:390]),r=a.run;
 const save=tag=>{r('render()');fs.writeFileSync(path.join(dir,`${id}-${w}-${tag}.png`),a.nativeGame.toBuffer('image/png'));};
 r('for(let i=0;i<200&&!starts.length;i++)step(1/60)');save('warning');r('runToLock(1/60)');save('locked');r('for(let i=0;i<200&&b.warn>0;i++)step(1/60)');r('for(let i=0;i<'+(id===38?12:65)+'&&LateRecurringPursuit.active();i++)step(1/60)');save('active');console.log('Native',w,id,r('JSON.stringify({kind:b.specialKind,active:b.specialActive,lock:locks.length})'));
}
