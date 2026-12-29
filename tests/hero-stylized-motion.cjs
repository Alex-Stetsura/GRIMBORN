/* Native 160px authored frames and actual renderer/physics parity. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline,'exact baseline needed');
const hctx=vm.createContext({window:{},document:{createElement:()=>createCanvas(160,160)},atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console,performance:{now:()=>0}});
vm.runInContext(fs.readFileSync(path.join(root,'src/hero-motion-art.js'),'utf8'),hctx);
hctx.HeroMotion=hctx.window.HeroMotion;vm.runInContext(fs.readFileSync(path.join(root,'src/hero-motion-data-malkar.js'),'utf8'),hctx);
const art=hctx.window.HeroMotion,N=160,digest=buf=>crypto.createHash('sha256').update(buf).digest('hex');
function pixel(cv){return cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data}
function alphaBox(d,n){let minx=n,miny=n,maxx=-1,maxy=-1,core=0,partial=0,nonzero=0;for(let i=0;i<d.length;i+=4){if(d[i+3]){nonzero++;if(d[i+3]===255)core++;else partial++;if(d[i+3]>=128){let x=(i/4)%n,y=Math.floor(i/4/n);minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y);}}}return {minx,miny,maxx,maxy,core,partial,nonzero};}
(async()=>{
let frames=0;for(const [id,n] of [[0,'barbarian'],[7,'malkar']]){
 const atlas=await loadImage(path.join(root,'art/source-raster',n+'-stylized-motion-160.png'));assert.equal(atlas.width,18*N);assert.equal(atlas.height,4*N);
 for(let d=0;d<4;d++){
 const hashes=new Set();for(let i=0;i<18;i++){
  const actual=art.action(id,d,i),a=pixel(actual),cv=createCanvas(N,N),ctx=cv.getContext('2d');ctx.drawImage(atlas,i*N,d*N,N,N,0,0,N,N);const b=pixel(cv);
  let edgeDiff=0;for(let k=0;k<a.length;k+=4){assert.equal(a[k+3],b[k+3]);if(a[k+3]===255)assert.deepEqual(a.slice(k,k+4),b.slice(k,k+4));else if(a[k+3]&&a[k+3]<255)for(let ch=0;ch<3;ch++)edgeDiff=Math.max(edgeDiff,Math.abs(a[k+ch]-b[k+ch]));}
  assert(edgeDiff<=1,'premultiplied edge equality');const q=alphaBox(a,N);assert(q.core>q.nonzero*.78&&q.partial>0,'solid body with natural edge');assert(q.minx>=0&&q.maxx<160&&q.miny>=0&&q.maxy<=150,'native bounds');
  if(i<10)assert(q.maxy>=146&&q.maxy<=150,'stable feet');assert(!hashes.has(digest(a)),n+' duplicate pose '+d+'/'+i);hashes.add(digest(a));frames++;
 }
 }
}
assert(art.cacheSize()<=84,'bounded decoded cache');console.log('PASS',frames,'original 160px source cells, exact alpha & full opaque colors, smooth matte, distinct walk/attack/dash/cast/ultimate/fall and bounded cache');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const old=load(baseline,[844,390]),a=load(root,[844,390]);
for(const app of [old,a])app.run(`function clean(id,dx,dy){main();hero=id;map=0;level=0;save.morbius=true;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();p.x=p.y=0;p.need=1e9;p.crit=0;p.damage=30;p.cool=0;p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};spawnCD=nextBoss=9999;enemies=[];let e={type:0,x:dx*70,y:dy*70,hp:10000,max:10000,speed:0,damage:0,dead:false,big:false,inv:0,hit:0,attackAnim:0};enemies.push(e);taken.length=0;}let taken=[];GameEvents.on("analytics:damage-dealt",e=>taken.push({damage:e.appliedDamage,x:e.enemy.x,y:e.enemy.y,at:time}));function tick(dt){time+=dt;anim+=dt;updatePlayer(dt);updateWeapons(dt);updateHeroUltimate(dt);AnimationState.updateMovement();}function snap(){return JSON.stringify({p,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y})),taken,time,state});}`);
const g=a.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),bodies=[];let capture=false;
g.drawImage=function(s,...args){if(capture&&args.length===4&&(args[2]===36||args[2]===38||args[2]===59||args[2]===ArSize())&&s?.getContext){bodies.push({w:s.width,dim:args[2],x:args[0],y:args[1],alpha:g.globalAlpha,hash:digest(pixel(s))});}return draw(s,...args);};
function ArSize(){return a.run('hero===8?Archanit.size(p):-1');}
function bodyRender(full=false){if(full)old.run('render()');bodies.length=0;capture=true;a.run(full?'render()':'GraphicsPacks.actor(W/2,H/2,-1,heroes[hero][5])');capture=false;return bodies.slice();}
let bodyStates=0,exact=0;for(let id=0;id<10;id++){
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${id},1,0)`);}
 const idle=bodyRender().find(x=>x.w>=48);assert(idle&&idle.alpha===1,'idle solid '+id);
 for(const app of [old,a])app.run('dash();tick(1/60)');assert.equal(a.run('snap()'),old.run('snap()'));
 const dash=bodyRender().find(x=>id===3?x.dim===59:x.w>=48);assert(dash&&dash.alpha===1,'active dash body solid '+id);bodyStates+=2;
 for(let f=0;f<28;f++){for(const app of [old,a])app.run('tick(1/60)');assert.equal(a.run('snap()'),old.run('snap()'));exact++;}
 for(const app of [old,a])assert.equal(app.run('p.inv>0'),false);
 for(const app of [old,a])app.run('takeDamage(8,enemies[0])');assert.equal(a.run('snap()'),old.run('snap()'));assert(a.run('p.inv>0'));
 const hit=bodyRender(true).find(x=>x.x<0&&x.y<0&&x.w>=48);assert(hit&&hit.alpha===1,'full renderer accepted hit body solid '+id);bodyStates++;
}
console.log('PASS',bodyStates,'native solid idle, active dash, and full-render actual hit body states across all ten classes;',exact,'exact actual movement/weapon/ultimate snapshots');
let phases=0;for(const id of [0,7])for(const [d,dx,dy] of [[0,0,1],[1,1,0],[2,0,-1],[3,-1,0]]){
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${id},${dx},${dy});p.cool=999;dash();tick(1/60)`);}assert.equal(a.run('snap()'),old.run('snap()'));
 let expected=digest(pixel(a.run(`HeroMotion.action(${id},${d},10)`)));assert(bodyRender().some(v=>v.hash===expected&&v.alpha===1),'actual unarmed dash pose');phases++;
 for(const app of [old,a])app.run('p.cool=0;tick(1/60)');assert.equal(a.run('snap()'),old.run('snap()'));assert(a.run('AnimationState.attackProgress>=0'));
 const dir=a.run('AnimationState.direction'),pr=a.run('AnimationState.attackProgress');expected=digest(pixel(a.run(`HeroMotion.dashCastPose(${id},${dir},${pr})`)));assert(bodyRender().some(v=>v.hash===expected&&v.alpha===1),'actual dash attack pose');phases++;
 // Keep the accepted burst semantics. The next recovery pose or ordinary
 // cast appears using real timer, without a translucent overlay.
 for(const app of [old,a])app.run('p.cool=999;for(let i=0;i<18;i++)tick(1/60)');assert.equal(a.run('snap()'),old.run('snap()'));
 assert(bodyRender(true).some(v=>v.x<0&&v.y<0&&v.w===160&&v.alpha===1));phases++;
 // Real ultimate activation, all pulse/timer/world state remains equal.
 for(const app of [old,a])app.run('p.ultimateReady=true;p.ultimateCharge=100;mx=my=0;ultimate();tick(1/60)');assert.equal(a.run('snap()'),old.run('snap()'));
 expected=digest(pixel(a.run(`HeroMotion.action(${id},${id===0?0:a.run('AnimationState.direction')},12)`)));assert(bodyRender().some(v=>v.hash===expected&&v.alpha===1),'actual ultimate pose');phases++;
 // Actual death outcome, animation advances on presentation clock only.
 let now=1000;a.ctx.performance.now=()=>now;
 for(const app of [old,a])app.run('p.hp=0;resolvePlayerLethal()');assert.equal(a.run('state'),'over');assert.equal(a.run('snap()'),old.run('snap()'));
 for(let stage=0;stage<3;stage++){now=1000+stage*181;const dd=a.run('AnimationState.direction');expected=digest(pixel(a.run(`HeroMotion.action(${id},${dd},${13+stage})`)));assert(bodyRender(true).some(v=>v.hash===expected&&v.alpha===1),'actual fall '+id+'/'+stage);phases++;}
}console.log('PASS',phases,'real four-direction burst, simultaneous attack, recovery, ultimate, and 3-stage death presentation; exact authoritative state');
let regions=0;
for(const land of [0,1,2,3,4,5,6,7])for(const id of [0,7]){
 a.resetSeed();a.run('clean('+id+',1,0);map='+land+';enemies=[];p.cool=999;{const f=LocationGeometry.free(map,0,0,20);p.x=f.x;p.y=f.y;}render()');
 a.run('time+=.04;anim+=.04;updatePlayer(.04);render()');assert(a.run('AnimationState.moving'),'actual movement recognized by renderer '+land);
 a.run('dash();mx=my=0;time+=.04;anim+=.04;updatePlayer(.04);render()');assert(a.run('AnimationState.dashVisual.active'));
 for(let i=0;i<8;i++)a.run('time+=.04;anim+=.04;updatePlayer(.04);render()');
 assert(a.run('AnimationState.dashVisual&&!AnimationState.dashVisual.active&&AnimationState.dashVisual.end>=0'),'dash ends on all terrain '+land);
 for(let i=0;i<15;i++)a.run('time+=.04;anim+=.04;updatePlayer(.04);render()');
 assert.equal(a.run('AnimationState.dashVisual'),null);regions++;
}console.log('PASS',regions,'actual rendered map/class routes: walking and dash recovery update on all 8 maps without manual visual hook');
})().catch(e=>{console.error(e);process.exit(1)});
