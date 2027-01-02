/* Native full-canvas proof of the actual Censer warning, not concept art.
 * Run with exact predecessor path and optional output directory.
 * All earlier/active/unrelated state and full pixels compare. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2];A(before,'exact predecessor root required');
const out=process.argv[3]||null;if(out)fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);")
 .replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
 .replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
 .replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el(t)")
 .replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const sha=d=>crypto.createHash('sha256').update(d).digest('hex');
function pixel(a){a.run('render()');let g=a.nativeGame.getContext('2d');return Buffer.from(g.getImageData(0,0,a.nativeGame.width,a.nativeGame.height).data);}
const results=[];
for(const view of [[390,844],[844,390]]){
 const frames=[];
 for(const [name,dir] of [['baseline',before],['candidate',root]]){
  const a=load(dir,view),r=a.run;a.resetSeed();
  r(`main();map=2;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();time=700;anim=.18;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;p.regen=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;spawn(false,60);var e=enemies[0],found=false,ux=W<H?0:1,uy=W<H?1:0;Object.assign(e,{speed:0,censerCD:0});
    for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
     p.x=x;p.y=y;e.x=x-65*ux;e.y=y-65*uy;if(LocationGeometry.blocked(map,x,y,12)||LocationGeometry.blocked(map,e.x,e.y,12))continue;
     if(LocationGeometry.firstBlock(map,e.x,e.y,177*ux,177*uy,15)||LocationGeometry.firstBlock(map,p.x,p.y,-30*uy,30*ux,12)||LocationGeometry.blocked(map,x+112*ux,y+112*uy,12))continue;found=true;
    }
    if(!found)throw Error('no native lane');var dt=1/60;var step=()=>{time+=dt;anim+=dt;updatePlayer(dt);updateEnemies(dt);AnimationState.updateMovement();};var snap=()=>JSON.stringify({p,enemies,time,anim,save,gold,kills,gems: gems.length});var hurt=[];GameEvents.on('player:hurt',ev=>{hurt.push({kind:ev.kind,damage:ev.appliedDamage,x:ev.x,y:ev.y,time});});`);
  const neutral=pixel(a),neutralState=r('snap()');
  r('step();while(VillageCenser.current()?.left>.48)step();var q=VillageCenser.current(),cap={x:q.end.x+14*q.ux,y:q.end.y+14*q.uy};');
  A(r('!!q&&q.left>0&&q.length===140'));
  const lockState=r('snap()'),geom=JSON.parse(r('JSON.stringify({W,H,a:[X(q.origin.x),Y(q.origin.y)],b:[X(q.end.x),Y(q.end.y)],cap:[X(cap.x),Y(cap.y)],width:VillageCenser.R.radius})'));
  const lock=pixel(a);if(out)fs.writeFileSync(path.join(out,view[0]+'-'+name+'-lock.png'),a.nativeGame.toBuffer('image/png'));
  // Walk past the terminal flat mark using actual player update, no dash.
  r(`let i=0;while(dist(p,cap)>.001&&i++<240){let dx=cap.x-p.x,dy=cap.y-p.y,n=Math.hypot(dx,dy),f=Math.min(1,n/(p.speed*dt));mx=dx/n*f;my=dy/n*f;step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('wall');}mx=my=0;if(!VillageCenser.active()||dist(p,cap)>.001)throw Error('walk/cast failed');while(!hurt.length&&VillageCenser.active())step();`);
  A(r('hurt.length===1&&hurt[0].kind==="village-miasma"'));
  const hitState=r('snap()'),active=pixel(a);if(out)fs.writeFileSync(path.join(out,view[0]+'-'+name+'-hit.png'),a.nativeGame.toBuffer('image/png'));
  frames.push({name,neutral,lock,active,neutralState,lockState,hitState,geom,hit:JSON.parse(r('JSON.stringify(hurt[0])')),w:a.nativeGame.width,h:a.nativeGame.height});
 }
 const [a,b]=frames;A.deepEqual(a.geom,b.geom);A.equal(a.neutralState,b.neutralState);A.equal(a.lockState,b.lockState);A.equal(a.hitState,b.hitState);A.deepEqual(a.neutral,b.neutral);A.deepEqual(a.active,b.active);A.deepEqual(a.hit,b.hit);
 const d=a.geom,sx=a.w/d.W,sy=a.h/d.H,dx=d.b[0]-d.a[0],dy=(d.b[1]-d.a[1])/.72,n=dx*dx+dy*dy;let changed=0,capChanged=0,maxDist=0;
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){let k=(y*a.w+x)*4;if(a.lock[k]===b.lock[k]&&a.lock[k+1]===b.lock[k+1]&&a.lock[k+2]===b.lock[k+2]&&a.lock[k+3]===b.lock[k+3])continue;
  const px=(x+.5)/sx-d.a[0],py=((y+.5)/sy-d.a[1])/.72,v=(px*dx+py*dy)/n,t=Math.max(0,Math.min(1,v)),dist=Math.hypot(px-dx*t,py-dy*t);maxDist=Math.max(maxDist,dist);changed++;if(v>1&&dist<19)capChanged++;
 }
 A(changed>0&&capChanged>0&&maxDist<=d.width+2,JSON.stringify({changed,capChanged,maxDist}));
 results.push({view,canvas:[a.w,a.h],changed,capChanged,maxDist,neutralExact:true,activeExact:true,capHit:a.hit,geom:d,oldSHA:sha(a.lock),newSHA:sha(b.lock),physicalIPhone:false});
}
console.log(JSON.stringify({status:'PASS',results},null,2));
