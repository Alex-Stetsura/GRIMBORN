const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),old=load(baseline,[844,390]),a=load(root,[844,390]);
const data=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(data(cv)).digest('hex');
const g=a.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),bodies=[];let capture=false;g.drawImage=function(s,...args){if(capture&&args.length===4&&s?.width===160&&s?.height===160&&s?.getContext)bodies.push({hash:hash(s),alpha:g.globalAlpha,dim:args[2]});return draw(s,...args);};
(async()=>{const atlas=await loadImage(path.join(root,'art/source-raster/morbius-bat-motion-160.png'));const unique=new Set();
for(let i=0;i<6;i++){const cv=createCanvas(160,160),ctx=cv.getContext('2d');ctx.drawImage(atlas,i*160,0,160,160,0,0,160,160);const px=data(cv),py=data(a.run('HeroMotion.dashBat('+i+')'));let solid=0,nonzero=0;for(let k=0;k<px.length;k+=4){assert.equal(px[k+3],py[k+3]);if(px[k+3]===255){assert.deepEqual(px.slice(k,k+4),py.slice(k,k+4));solid++;}if(px[k+3])nonzero++;}assert(solid>nonzero*.7);unique.add(hash(cv));}assert.equal(unique.size,6);
for(const app of [old,a])app.run(`function clean(dx,dy){main();hero=3;map=0;level=0;save.morbius=true;save.morbiusHero=true;start();gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();p.x=p.y=0;p.need=1e9;p.cool=999;p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};spawnCD=nextBoss=9999;enemies=[];AnimationState.updateMovement();}function tick(dt){time+=dt;anim+=dt;updatePlayer(dt);updateWeapons(dt);updateHeroUltimate(dt);AnimationState.updateMovement();}function snap(){return JSON.stringify({p,shots,time,state});}`);
let renders=0,pairs=0;const actual=new Set();
for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]])for(const dt of [1/60,.045]){
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${dx},${dy});dash()`);}
 while(a.run('p.burst>0')){assert.equal(a.run('snap()'),old.run('snap()'));pairs++;
 const f=a.run('Math.floor(Math.max(0,anim-AnimationState.dashVisual.born)*36)%6'),wanted=hash(a.run('HeroMotion.dashBat('+f+')'));bodies.length=0;capture=true;a.run('GraphicsPacks.actor(W/2,H/2,-1,heroes[hero][5])');capture=false;assert(bodies.some(v=>v.hash===wanted&&v.alpha===1&&v.dim===59),'real canonical solid 59px bat');actual.add(f);renders++;for(const app of [old,a])app.run('tick('+dt+')');
 }
 for(let k=0;k<12;k++)for(const app of [old,a])app.run('tick('+dt+')');
 assert.equal(a.run('snap()'),old.run('snap()'));pairs++;bodies.length=0;capture=true;a.run('GraphicsPacks.actor(W/2,H/2,-1,heroes[hero][5])');capture=false;assert(bodies.some(v=>v.dim===36&&v.alpha===1),'solid canonical human recovery');
}
assert.equal(actual.size,6);console.log('PASS six independently authored flight cells,',renders,'actual bat renders,',pairs,'paired authoritative snapshots; actual alpha/size, source frame timing, return unchanged');
})().catch(e=>{console.error(e);process.exit(1)});
