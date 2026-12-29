/* Each distinct authored walk keyframe must be selected by actual movement/timing, not only exist in the source atlas. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),old=load(baseline,[844,390]),a=load(root,[844,390]);
const data=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(data(cv)).digest('hex');
const g=a.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),bodies=[];let capture=false;g.drawImage=function(s,...args){if(capture&&args.length===4&&s?.width===160&&s?.height===160&&s?.getContext)bodies.push({hash:hash(s),alpha:g.globalAlpha,dim:args[2]});return draw(s,...args);};
for(const app of [old,a])app.run(`function clean(id,form,dx,dy){main();hero=id;map=0;level=0;save.morbius=true;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();if(id===8)p.archanit.stage=form;p.x=p.y=0;p.need=1e9;p.cool=999;p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};spawnCD=nextBoss=9999;enemies=[];AnimationState.updateMovement();}function tick(dt){time+=dt;anim+=dt;updatePlayer(dt);AnimationState.updateMovement();}function snap(){return JSON.stringify({x:p.x,y:p.y,dx:p.dx,dy:p.dy,burst:p.burst,inv:p.inv,dash:p.dash,time,state});}`);
let routes=0,steps=0,frames=0;
for(let id=0;id<10;id++)for(let f=0;f<(id===8?4:1);f++)for(const [d,dx,dy] of [[0,0,1],[1,1,0],[2,0,-1],[3,-1,0]])for(const dt of [1/60,.045]){
 const artId=id===8?80+f:id,unique=new Set();
 for(const app of [old,a]){app.resetSeed();app.run(`clean(${id},${f},${dx},${dy})`);}
 const before=JSON.parse(a.run('snap()'));
 for(let i=0;i<Math.ceil((6/([9,7,11,8,11,6,8,8,13,8][id]))/dt)+2;i++){
  for(const app of [old,a])app.run('tick('+dt+')');assert.equal(a.run('snap()'),old.run('snap()'));steps++;
  if(!a.run('AnimationState.moving'))continue;
  const dir=a.run('AnimationState.direction'),frame=a.run('Math.floor(anim*([9,7,11,8,11,6,8,8,13,8][hero]||8)%6)');assert.equal(dir,d);
  const target=hash(a.run('HeroMotion.action('+artId+','+dir+','+frame+')'));bodies.length=0;capture=true;a.run('GraphicsPacks.actor(W/2,H/2,-1,heroes[hero][5])');capture=false;
  assert(bodies.some(v=>v.hash===target&&v.alpha===1),'actual walk body '+[id,f,dir,frame]);unique.add(frame);frames++;
 }
 const end=JSON.parse(a.run('snap()'));assert(Math.hypot(end.x-before.x,end.y-before.y)>5,'actual movement');
 assert(unique.size===6,'all six independent real walk frames '+JSON.stringify({id,f,d,dt,frames:[...unique]}));routes++;
}
console.log('PASS',routes,'actual walking routes: all 10 heroes, four Arachnid forms, four cardinal directions and 22/60Hz;',steps,'exact movement snapshots,',frames,'actual authored frame draws, all six frame indices reached per route.');
