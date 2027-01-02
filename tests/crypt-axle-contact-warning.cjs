/* Native controlled recurring chariot: a legally walked radial edge within
 * the actual curved body sweep, two viewports and native frequencies. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),before=process.argv[2]||null;
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const native=process.env.GB_AXLE_NATIVE==='1';
const h=native?raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,run,get,storage,"):raw;
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(dir,id,view,hz){
 const a=load(dir,view),r=a.run;
 r(`main();map=${id===38?7:6};hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});if(state==="intro")skipRunIntroduction();time=540;anim=7;p.need=p.cool=1e9;p.inv=p.burst=0;p.regen=0;mx=my=0;keys={};encounterPlan=sideQuest=sideSecret=null;enemies=[];spawnCD=nextBoss=999999;morbiusEncounterDone=true;bossSpawnCount=${id===33?0:1};spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 if(${id}!==38){
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50)for(let d=0;d<4&&!found;d++){
 const angle=d*Math.PI/2;Object.assign(p,{x,y});Object.assign(b,{x:x-Math.cos(angle)*104,y:y-Math.sin(angle)*104});
 if(LocationGeometry.blocked(map,p.x,p.y,12)||LocationGeometry.blocked(map,b.x,b.y,24))continue;
 const q=CryptRecurringTurns.preview(b);if(q)found={x:p.x,y:p.y,bx:b.x,by:b.y};
 }
 }else{
 const cols=LocationGeometry.query(map,-700,-700,700,700,true).filter(o=>o.kind==="abyssColumn"||o.kind==="voidObelisk");
 for(const o of cols){if(found)break;const cx=o.x+o.w/2,cy=o.y+o.h/2;for(let i=0;i<16&&!found;i++){const a=i*Math.PI/8;Object.assign(p,{x:cx+Math.cos(a)*110,y:cy+Math.sin(a)*110});if(LocationGeometry.blocked(map,p.x,p.y,12))continue;
 for(let j=0;j<16&&!found;j++){const v=j*Math.PI/8;Object.assign(b,{x:p.x+Math.cos(v)*105,y:p.y+Math.sin(v)*105});if(LocationGeometry.blocked(map,b.x,b.y,24))continue;const q=CryptRecurringTurns.preview(b);if(q)found={x:p.x,y:p.y,bx:b.x,by:b.y};}
 }}
 }
 if(!found)throw Error("no clear actual route "+${id});Object.assign(p,{x:found.x,y:found.y});Object.assign(b,{x:found.bx,y:found.by});
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();
 var starts=[],ends=[],live=[],locks=[],recover=[],hurts=[],trace=[],dt=1/${hz};GameEvents.on("boss:crypt-turn-start",v=>starts.push(v));GameEvents.on("boss:crypt-turn-end",v=>ends.push({kind:v.kind,result:v.result,hit:v.hit,contact:v.contact}));GameEvents.on("boss:crypt-turn-live",v=>live.push(v));GameEvents.on("boss:crypt-lens-lock",v=>locks.push(v));GameEvents.on("boss:crypt-turn-recover",v=>recover.push(v));GameEvents.on("player:hurt",v=>hurts.push({kind:v.kind,damage:v.appliedDamage,x:p.x,y:p.y,sourceType:v.sourceType,hp:p.hp,time}));
 var hp0=p.hp,save0=JSON.stringify(save),econ0=JSON.stringify({gold,kills,gems:gems.length});
 function step(at={x:p.x,y:p.y}){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy),from={x:p.x,y:p.y};mx=n>.001?dx/n*Math.min(1,n/(p.speed*dt)):0;my=n>.001?dy/n*Math.min(1,n/(p.speed*dt)):0;keys={};time+=dt;anim+=dt;updatePlayer(dt);updateEnemies(dt);if(LocationGeometry.blocked(map,p.x,p.y,12)||LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,12))throw Error("illegal walk");trace.push([time,p.x,p.y,b.x,b.y,p.hp,b.cryptTurnState,b.hp]);}
 function walk(at){for(let i=0;i<180&&dist(p,at)>.001;i++)step(at);if(dist(p,at)>.001)throw Error("walk fail");mx=my=0;}
 function trigger(){hit(b,b.max*.45);step();}
 function till(list){for(let i=0;i<500&&!list.length;i++)step();if(!list.length)throw Error("turn transition absent");}
 function stateShot(){return JSON.stringify({p,enemies,time,anim,map,save,gold,kills,gems,ends,hurts,trace,obstacles:CryptRecurringTurns.obstacles(),saveEqual:save0===JSON.stringify(save),economyEqual:econ0===JSON.stringify({gold,kills,gems:gems.length})});}
 `);return a;
}
const results=[];
for(const view of [[390,844],[844,390]])for(const hz of (native?[60]:[22,60])){
 const old=new Map();for(const [version,dir] of [...(before?[["baseline",before]]:[]),["candidate",root]])for(const [id,mode] of (native?[[34,"edge"]]:[[34,"center"],[34,"edge"],[34,"safe"],[34,"freeze"],[34,"phase"],[33,"other"],[38,"other"]])){
  const a=setup(dir,id,view,hz),r=a.run,neutral=native?pixel(a):null;r('trigger()');A(r('b.phase===2&&starts.length===1'));
  const commands=()=>JSON.parse(a.capture(()=>r('CryptRecurringTurns.draw(b,X(b.x),Y(b.y))')));
  const first=native?null:commands();
  if(id===34)r(`var q=starts[0],mode=${JSON.stringify(mode)},v={x:(p.x-q.anchor.x)/q.radius,y:(p.y-q.anchor.y)/q.radius},at=mode==="edge"?{x:p.x+v.x*20,y:p.y+v.y*20}:mode==="safe"?q.safe:{x:p.x,y:p.y};walk(at);var arc=Array.from({length:17},(_,i)=>({x:q.anchor.x+Math.cos(q.startAngle+q.delta*i/16)*q.radius,y:q.anchor.y+Math.sin(q.startAngle+q.delta*i/16)*q.radius})),projection={position:{x:p.x,y:p.y},oldPathDistance:Math.min(...arc.slice(1).map((w,i)=>cavePointSegment(p.x,p.y,arc[i].x,arc[i].y,w.x,w.y))),radial:Math.abs(dist(p,q.anchor)-q.radius),path:arc.map(w=>[X(w.x),Y(w.y)]),W,H,screen:[X(p.x),Y(p.y)],reach:CryptRecurringTurns.R.bodyReach};if(!CryptRecurringTurns.active()||live.length)throw Error("movement not before commit");`);
  if(id===38)r('till(locks)');
  const cmd=native?null:commands(),geometry=id===34?JSON.parse(r('JSON.stringify(projection)')):null;
  const lockState=r('stateShot()'),lock=native?pixel(a):null;if(native)saveFrame(a,view,version,"warn");
  if(mode==='freeze')r('b.frozen=2;step()');else if(mode==='phase')r('hit(b,b.max*.35);step()');else r('till(live);step()');
  const active=native?pixel(a):null,activeState=r('stateShot()'),activeCmd=native?null:commands();if(native)saveFrame(a,view,version,"active");
  if(!['phase','freeze'].includes(mode))r('till(ends)');
  const result=JSON.parse(r('stateShot()'));A(result.saveEqual&&result.economyEqual);const rng=r('Math.random()');
  if(id===34&&['center','edge','safe'].includes(mode)){A.equal(result.hurts.filter(v=>v.sourceType===34&&v.kind==='boss-special').length,mode==='safe'?0:1,JSON.stringify({mode,hurts:result.hurts,ends:result.ends,geometry}));if(mode==='edge')A(geometry.oldPathDistance>19&&geometry.oldPathDistance<21&&geometry.radial>19&&geometry.radial<21);if(mode==='safe')A(geometry.oldPathDistance>48);}
  if(natCheck(version,id,mode,native))checkCommands(cmd,first,version);
  const record={view,hz,id,mode,version,geometry,result,rng,lockState,activeState,first,cmd,activeCmd,neutral,lock,active};
  if(version==='baseline')old.set(id+mode,record);
  else if(before){const b=old.get(id+mode);A.deepEqual(result,b.result);A.equal(rng,b.rng);A.equal(lockState,b.lockState);A.equal(activeState,b.activeState);A.deepEqual(geometry,b.geometry);A.deepEqual(activeCmd,b.activeCmd);
   if(id!==34){A.deepEqual(first,b.first);A.deepEqual(cmd,b.cmd);}else if(!native){const newPath=cmd.findIndex(v=>v[0]==='set'&&v[1]==='lineWidth'&&v[2]===52);A(newPath>=0);const stroke=cmd.findIndex((v,i)=>i>newPath&&v[0]==='stroke');A(stroke>=0&&cmd[stroke+1][0]==='restore');const start=cmd.slice(0,newPath).findLastIndex(v=>v[0]==='save');A.deepEqual([...cmd.slice(0,start),...cmd.slice(stroke+2)],b.cmd);}
   if(native){A.deepEqual(neutral,b.neutral);A.deepEqual(active,b.active);let pixels=0,interior=0,max=0;const [w,h]=[a.nativeGame.width,a.nativeGame.height];const dd=(x,y)=>(geometry.path.slice(1).map((q,i)=>{const a=geometry.path[i],dx=q[0]-a[0],dy=(q[1]-a[1])/.72,px=x-a[0],py=(y-a[1])/.72,t=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy)));return Math.hypot(px-dx*t,py-dy*t)}).reduce((a,b)=>Math.min(a,b),Infinity));for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=(y*w+x)*4;if(lock[k]===b.lock[k]&&lock[k+1]===b.lock[k+1]&&lock[k+2]===b.lock[k+2]&&lock[k+3]===b.lock[k+3])continue;const d=dd((x+.5)*geometry.W/w,(y+.5)*geometry.H/h);max=Math.max(max,d);pixels++;if(d>4&&d<25)interior++;}A(pixels>0&&interior>0&&max<28.1,JSON.stringify({pixels,interior,max}));record.pixelProof={pixels,interior,max,neutralExact:true,activeExact:true};}
  }
  results.push({view,hz,id,mode,version,geometry,damage:result.hurts,ends:result.ends,hp:result.p.hp,rng,pixelProof:record.pixelProof});
 }
}
function natCheck(v,id,mode,n){return !n&&id===34;}
function checkCommands(cmd,first,v){const n=c=>c.filter(q=>q[0]==='set'&&q[1]==='lineWidth'&&q[2]===52).length;A.equal(n(cmd),v==='candidate'?1:0);A.equal(n(first),v==='candidate'?1:0);}
function pixel(a){a.run('render()');const cv=a.nativeGame,g=cv.getContext('2d');return Buffer.from(g.getImageData(0,0,cv.width,cv.height).data)}
function saveFrame(a,view,version,stage){if(!process.env.GB_AXLE_OUT)return;fs.mkdirSync(process.env.GB_AXLE_OUT,{recursive:true});fs.writeFileSync(path.join(process.env.GB_AXLE_OUT,`${view[0]}-${version}-${stage}.png`),a.nativeGame.toBuffer('image/png'));}
console.log(JSON.stringify({status:'PASS',nativeRenderer:native,physicalIPhone:false,rows:results.length,pairs:before?results.length/2:0,results},null,2));
