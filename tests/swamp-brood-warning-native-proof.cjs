/* Actual native high full canvas, not concept art. Both orientations,
 * existing routes and only actual warning width changes. */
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
for(const view of [[390,844],[844,390]])for(const mode of ['edge','second-edge']){
 const hz=60,frames=[];
 for(const [name,dir] of [['baseline',before],['candidate',root]]){
  const a=load(dir,view),r=a.run;a.resetSeed();
  r(`var e,hurt=[],cast=[];GameEvents.on('player:hurt',ev=>{hurt.push({damage:ev.appliedDamage,x:ev.x,y:ev.y,kind:ev.kind,hp:ev.hpAfter,time});});
    GameEvents.on('enemy:telegraph',o=>{if(o===e)cast.push([time,o.attackKind]);});GameEvents.on('enemy:attack',o=>{if(o===e)cast.push([time,o.attackKind]);});`);
   r(`main();map=3;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();time=360;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;p.regen=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;spawn(false,55);var e=enemies[0],found=false,ux=W<H?0:1,uy=W<H?1:0;Object.assign(e,{speed:0,broodCD:0,frozen:0,flankLane:0});
    var mode=${JSON.stringify(mode)};
    var dx0=-uy,dy0=ux;
    for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
     p.x=x;p.y=y;e.x=x-90*ux;e.y=y-90*uy;if(LocationGeometry.blocked(map,x,y,12)||LocationGeometry.blocked(map,e.x,e.y,12))continue;
     if(LocationGeometry.firstBlock(map,e.x,e.y,140*ux,140*uy,15)||LocationGeometry.firstBlock(map,p.x,p.y,-55*uy,55*ux,12)||LocationGeometry.firstBlock(map,p.x,p.y,55*uy,-55*ux,12))continue;
     var q0=SwampBrood.plan(e);if(!q0||q0.paths.some(q=>q.length<110))continue;
     const dst=(q,t,k)=>{const dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,n=Math.hypot(dx,dy);return {x:q.a.x+t*dx-dy/n*k,y:q.a.y+t*dy+dx/n*k};};
     var near=(q,a)=>cavePointSegment(a.x,a.y,q.a.x,q.a.y,q.b.x,q.b.y);
     var plans={};
     for(const [name,index,k] of [['edge',0,10],['clear',0,18],['second-edge',1,10],['second-clear',1,18]]){
      const q=q0.paths[index],alt=q0.paths[1-index],candidates=[.52,.60,.65,.70,.72,.75,.80,.85,.9].flatMap(t=>[dst(q,t,k),dst(q,t,-k)]).sort((a,b)=>dist(p,a)-dist(p,b));
      plans[name]=candidates.find(v=>near(alt,v)>16&&dist(p,v)<35&&dist(v,q.b)>14&&!LocationGeometry.firstBlock(map,p.x,p.y,v.x-p.x,v.y-p.y,12)&&!LocationGeometry.blocked(map,v.x,v.y,12));
     }
     if(Object.values(plans).some(v=>!v))continue;
     found=true;
    }
    if(!found)throw Error('no real legal lane and exits');
    if(mode==='wall'){const o=LocationGeometry.cell(3,1,1).blocks.find(q=>q.w>10&&q.h>10);if(!o)throw Error('no wall');e.x=p.x=o.x+o.w/2;e.y=o.y-30;p.y=o.y+o.h+30;}
    var dt=1/${hz},hurt=[],trace=[],cast=[],hp0=p.hp;
    function step(){time+=dt;anim+=dt;updatePlayer(dt);updateEnemies(dt);trace.push([time,p.x,p.y,e.x,e.y,e.broodWarn,e.broodLarvae?.map(q=>[q.x,q.y,q.done,q.hit])??null,p.hp]);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('terrain');}
    function walk(v){let i=0;while(dist(p,v)>.001&&i++<100){let dx=v.x-p.x,dy=v.y-p.y,n=Math.hypot(dx,dy),f=Math.min(1,n/(p.speed*dt)),from={x:p.x,y:p.y};mx=dx/n*f;my=dy/n*f;step();if(LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,12))throw Error('illegal walk');}mx=my=0;if(dist(p,v)>.001)throw Error('walk failed');}
    var save0=JSON.stringify(save),econ0=JSON.stringify({gold,kills,gems:gems.length});
   `);

  const neutral=pixel(a),neutralState=r('JSON.stringify({p,enemies,time,anim,save,gold,kills,gems:gems.length})');
  r('step();while(e.broodWarn>.48)step();var locked=JSON.stringify(e.broodPlan),paths=e.broodPlan.paths;walk(plans[mode]);if(!e.broodWarn||JSON.stringify(e.broodPlan)!==locked)throw Error("lock");');
  const lockState=r('JSON.stringify({p,enemies,time,anim,save,gold,kills,gems:gems.length})'),geom=JSON.parse(r('JSON.stringify({W,H,paths:paths.map(q=>[[X(q.a.x),Y(q.a.y)],[X(q.b.x),Y(q.b.y)]]),player:[X(p.x),Y(p.y)],R:SwampBrood.R.radius})'));
  const lock=pixel(a);if(out)fs.writeFileSync(path.join(out,view[0]+'-'+mode+'-'+name+'-lock.png'),a.nativeGame.toBuffer('image/png'));
  r('while(e.broodWarn>0)step();while(!hurt.length&&e.broodLarvae)step();');
  A(r('hurt.length===1&&hurt[0].kind==="mire-brood"'));
  const hitState=r('JSON.stringify({p,enemies,time,anim,save,gold,kills,gems:gems.length})'),active=pixel(a);if(out)fs.writeFileSync(path.join(out,view[0]+'-'+mode+'-'+name+'-hit.png'),a.nativeGame.toBuffer('image/png'));
  frames.push({name,neutral,lock,active,neutralState,lockState,hitState,geom,hit:JSON.parse(r('JSON.stringify(hurt[0])')),w:a.nativeGame.width,h:a.nativeGame.height});
 }
 const [a,b]=frames;A.deepEqual(a.geom,b.geom);A.equal(a.neutralState,b.neutralState);A.equal(a.lockState,b.lockState);A.equal(a.hitState,b.hitState);A.deepEqual(a.neutral,b.neutral);A.deepEqual(a.active,b.active);A.deepEqual(a.hit,b.hit);
 const d=a.geom,sx=a.w/d.W,sy=a.h/d.H;let changed=0,interior=0,maxDist=0;
 function dist(x,y,seg){const [aa,bb]=seg,dx=bb[0]-aa[0],dy=(bb[1]-aa[1])/.72,n=dx*dx+dy*dy,px=x-aa[0],py=(y-aa[1])/.72,t=Math.max(0,Math.min(1,(px*dx+py*dy)/n));return Math.hypot(px-dx*t,py-dy*t);}
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){let k=(y*a.w+x)*4;if(a.lock[k]===b.lock[k]&&a.lock[k+1]===b.lock[k+1]&&a.lock[k+2]===b.lock[k+2]&&a.lock[k+3]===b.lock[k+3])continue;
  const dd=Math.min(...d.paths.map(q=>dist((x+.5)/sx,(y+.5)/sy,q)));maxDist=Math.max(maxDist,dd);changed++;if(dd>3&&dd<11)interior++;
 }
 A(changed>0&&interior>0&&maxDist<=d.R+2,JSON.stringify({changed,interior,maxDist}));
 results.push({view,mode,canvas:[a.w,a.h],changed,interior,maxDist,neutralExact:true,activeExact:true,hit:a.hit,geom:d,oldSHA:sha(a.lock),newSHA:sha(b.lock),physicalIPhone:false});
}
console.log(JSON.stringify({status:'PASS',results},null,2));
