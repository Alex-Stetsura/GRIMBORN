/* True four-stage mutation visuals using original unaltered combat timeline. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),old=load(baseline,[844,390]),a=load(root,[844,390]);
const data=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(data(cv)).digest('hex');
const g=a.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),bodies=[];let capture=false;
g.drawImage=function(s,...args){if(capture&&args.length===4&&s?.width===160&&s?.height===160&&s?.getContext)bodies.push({hash:hash(s),alpha:g.globalAlpha,dim:args[2]});return draw(s,...args);};
function body(form,dir,slot,full=false){const want=hash(a.run('HeroMotion.action('+ (80+form)+','+dir+','+slot+')'));bodies.length=0;capture=true;a.run(full?'render()':'GraphicsPacks.actor(W/2,H/2,-1,heroes[hero][5])');capture=false;assert(bodies.some(v=>v.hash===want&&v.alpha===1&&v.dim===a.run('Archanit.size(p)')),JSON.stringify({form,dir,slot,bodies}));}
(async()=>{
let frames=0,oldPixels=0;
for(let f=0;f<4;f++){
 const count=f>=2?22:20,atlas=await loadImage(path.join(root,'art/source-raster/arachnid-'+f+'-motion-160.png'));assert.equal(atlas.width,count*160);assert.equal(atlas.height,640);
 for(let d=0;d<4;d++){const unique=new Set();for(let i=0;i<count;i++){
  const cv=createCanvas(160,160),ctx=cv.getContext('2d');ctx.drawImage(atlas,i*160,d*160,160,160,0,0,160,160);
  const x=data(cv),y=data(a.run('HeroMotion.action('+(80+f)+','+d+','+i+')'));let core=0,nonzero=0,foot=0;
  for(let k=0;k<x.length;k+=4){assert.equal(x[k+3],y[k+3]);if(x[k+3]===255){assert.deepEqual(x.slice(k,k+4),y.slice(k,k+4));core++;}if(x[k+3])nonzero++;if(x[k+3]>=128)foot=Math.max(foot,Math.floor(k/640));}
  assert(core>nonzero*.7&&foot<=150&&foot>=140,'solid anchored arachnid');const h=hash(cv);assert(!unique.has(h),'independent source cells');unique.add(h);frames++;
 }
 for(let step=0;step<6;step++)for(let st=-1;st<=4;st++){let code='ArchanitArt.sprite('+f+','+d+','+step+','+st+')';assert.equal(hash(a.run(code)),hash(old.run(code)),'original immutable fallback atlas');oldPixels++;}
 }
}
console.log('PASS',frames,'individual native source frames; ',oldPixels,'exact old Arachnid fallback cells, opacity/anchor bounds');
for(const app of [old,a])app.run(`function clean(f,dx,dy,r){main();hero=8;map=0;level=0;start();gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();p.archanit.stage=f;p.x=p.y=0;p.need=1e9;p.crit=0;p.damage=30;p.cool=0;p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};spawnCD=nextBoss=9999;enemies=[{type:0,x:dx*r,y:dy*r,hp:10000,max:10000,speed:0,damage:0,dead:false,big:false,inv:0,hit:0,attackAnim:0}];log.length=0;AnimationState.updateMovement();}let log=[];GameEvents.on("weapon:cast",v=>log.push(v));function tick(dt){time+=dt;anim+=dt;updatePlayer(dt);updateWeapons(dt);updatePlayerShots(dt);updateHeroUltimate(dt);AnimationState.updateMovement();}function snap(){return JSON.stringify({p,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y})),shots,log,time,state});}`);
let pairs=0,states=0;const same=()=>{assert.equal(a.run('snap()'),old.run('snap()'));pairs++;};
for(let f=0;f<4;f++)for(const [d,dx,dy] of [[0,0,1],[1,1,0],[2,0,-1],[3,-1,0]])for(const dt of [1/60,.045]){
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${f},${dx},${dy},50);p.cool=999;dash();tick(${dt})`);}same();body(f,d,10);states++;
 for(const app of [old,a])app.run(`p.cool=0;tick(${dt})`);same();
 if(a.run('AnimationState.attackProgress>=0')){let dd=a.run('AnimationState.direction'),pr=a.run('AnimationState.attackProgress');body(f,dd,pr<.5?16:17);states++;}
 // Far projectile is really accepted: ready and release source must be different from claw.
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${f},${dx},${dy},150);p.cool=999;arachnidSpit(.01)`);}same();assert(a.run('!!ArsenalFX.pose()'));body(f,d,18);states++;
 for(const app of [old,a])app.run('time+=.15;anim+=.15;arachnidSpit(.15)');same();assert(a.run('log.some(e=>e.kind==="spiderSpit")&&shots.some(b=>b.kind==="spiderSpit")'));body(f,d,19);states++;
 if(f>=2){
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${f},${dx},${dy},110);shootLeinadWeb()`);}same();assert(a.run('log.some(e=>e.kind==="leinadWeb")'));body(f,d,20);states++;
 for(const app of [old,a])app.run('anim+=.085');same();body(f,d,21);states++;
 }
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${f},${dx},${dy},70);p.cool=999;p.hp=0;resolvePlayerLethal()`);}same();
 let now=1000;a.ctx.performance.now=()=>now;for(let i=0;i<3;i++){now=1000+i*181;body(f,a.run('AnimationState.direction'),13+i,true);states++;}
}
console.log('PASS',pairs,'paired authoritative snapshots; ',states,'actual animation/body states across four stages, 8 directions/timestep routes each; actual spit and web preserved.');
})().catch(e=>{console.error(e);process.exit(1)});
