/* Native ordinary Fortress pendulum: actual locked contacts and visible
 * warning width along the existing sampled arc. Controlled native fixture,
 * gameplay/renderer command parity; not a physical phone test. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||null;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const modes=[['center',0,0],['outside-edge',0,12],['inside-edge',0,-12],['outside-clear',0,20],['inside-clear',0,-20],['vertical-edge',Math.PI/2,12],['vertical-clear',Math.PI/2,20],['freeze',0,0],['wall',0,0]];
const rows=[];
const pathPoints=d=>d.filter(v=>v[0]==='moveTo'||v[0]==='lineTo');
const nStroke=d=>d.filter(v=>v[0]==='stroke').length;
function distanceTo(a,b,q){const dx=b[1]-a[1],dy=b[2]-a[2],t=Math.max(0,Math.min(1,((q[0]-a[1])*dx+(q[1]-a[2])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(q[0]-a[1]-dx*t,q[1]-a[2]-dy*t);}
function pathDistance(points,q){return Math.min(...points.slice(1).map((b,i)=>distanceTo(points[i],b,q)));}
function install(a){a.run(`var qaE,qaMode,qaDt,qaHurt=[],qaCasts=[],qaPath=[];
 GameEvents.on('player:hurt',ev=>{qaHurt.push({damage:ev.appliedDamage,x:ev.x,y:ev.y,kind:ev.kind,hp:ev.hpAfter,from:[ev.sourceX,ev.sourceY],time});});
 GameEvents.on('enemy:telegraph',o=>{if(o===qaE)qaCasts.push([time,o.attackKind]);});GameEvents.on('enemy:attack',o=>{if(o===qaE)qaCasts.push([time,o.attackKind]);});
 function qaFrame(){time+=qaDt;updatePlayer(qaDt);updateEnemies(qaDt);qaPath.push([time,p.x,p.y,qaE.x,qaE.y,qaE.forgeWarn,qaE.forgeSwing?.x??null,qaE.forgeSwing?.y??null,p.hp]);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player entered terrain');}
 function qaWalk(q){let i=0;while(dist(p,q)>.001&&i++<100){const dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy),frac=Math.min(1,n/(p.speed*qaDt)),from={x:p.x,y:p.y};mx=dx/n*frac;my=dy/n*frac;qaFrame();if(LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,12))throw Error('illegal walk');}mx=my=0;if(dist(p,q)>.001)throw Error('walk failed');}
 `);}
function normalizedPath(d,version){return pathPoints(d).map(([k,x,y])=>[k,x,version==='baseline'?y:y*.72]);}
function assertPathExact(got,want,label){A.equal(got.length,want.length,label+' path length');for(let i=0;i<got.length;i++){A.equal(got[i][0],want[i][0]);A(Math.abs(got[i][1]-want[i][1])<1e-8&&Math.abs(got[i][2]-want[i][2])<1e-8,label+' same existing projected point');}}
for(const viewport of [[390,844],[844,390]])for(const hz of [22,60]){
 const old=new Map();for(const [version,dir] of [...(before?[['baseline',before]]:[]),['candidate',root]]){
  const a=load(dir,viewport),r=a.run;A.equal(r('ForgePendulum.R.hitRadius'),R());install(a);
  for(const [mode,angle,offset] of modes){a.resetSeed();
   r(`qaMode=${JSON.stringify(mode)};qaDt=1/${hz};main();map=4;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=360;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;spawn(false,56);qaE=enemies[0];Object.assign(qaE,{x:-90*Math.cos(${angle}),y:-90*Math.sin(${angle}),forgeCD:0,frozen:0,flankLane:0});p.x=p.y=0;qaHurt=[];qaCasts=[];qaPath=[];
    if(qaMode==='wall'){const o=LocationGeometry.cell(4,1,1).blocks.find(q=>q.kind==='fortWall');qaE.x=p.x=o.x+o.w/2;qaE.y=o.y-38;p.y=o.y+o.h+38;}
    var qaSave=JSON.stringify(save),qaEconomy=JSON.stringify({gold,kills,gems:gems.length}),qaHp0=p.hp;qaFrame();
   `);
   const first=JSON.parse(a.capture(()=>r('ForgePendulum.warning(qaE)')));
   let committed=[],mark=[],active=[],resolved=[],projection=null;
   if(mode==='wall'){A(!r('qaE.forgePlan'));r('qaFrame()');A(!r('qaE.forgePlan'));}
   else {
    A(r('qaE.forgeWarn>0&&!!qaE.forgePlan'),'real native cast');r('while(qaE.forgeWarn>.48)qaFrame();var qaLock=qaE.forgePlan,qaLockBytes=JSON.stringify(qaLock);');committed=JSON.parse(a.capture(()=>r('ForgePendulum.warning(qaE)')));
    r(`qaWalk({x:${offset}*Math.cos(${angle}),y:${offset}*Math.sin(${angle})});if(!qaE.forgeWarn||JSON.stringify(qaE.forgePlan)!==qaLockBytes)throw Error('committed path moved');
     var qaProjection={points:qaLock.points.map((q,i)=>[i?'lineTo':'moveTo',X(q.x),Y(q.y)]),player:[X(p.x),Y(p.y)],d:Math.min(...qaLock.points.slice(1).map((q,i)=>cavePointSegment(p.x,p.y,qaLock.points[i].x,qaLock.points[i].y,q.x,q.y))),terminal:dist(p,qaLock.points.at(-1)),remaining:qaE.forgeWarn};
    `);projection=JSON.parse(r('JSON.stringify(qaProjection)'));mark=JSON.parse(a.capture(()=>r('ForgePendulum.warning(qaE)')));assertPathExact(normalizedPath(mark,version),projection.points,mode+' projected native mark');
    if(mode==='freeze')r('qaE.frozen=2;qaFrame()');else{r('while(qaE.forgeWarn>0)qaFrame();');A(r('!!qaE.forgeSwing'),'native moving weight launched');active=JSON.parse(a.capture(()=>r('ForgePendulum.warning(qaE)')));A.deepEqual(active,[],'no stale warning during active swing');r('while(qaE.forgeSwing)qaFrame()');}
   }
   resolved=JSON.parse(a.capture(()=>r('ForgePendulum.warning(qaE)')));A.deepEqual(resolved,[]);
   const result=JSON.parse(r('JSON.stringify({p,enemies,time,anim,map,qaPath,qaHurt,qaCasts,hp0:qaHp0,saveEqual:qaSave===JSON.stringify(save),economyEqual:qaEconomy===JSON.stringify({gold,kills,gems:gems.length}),rng:Math.random()})'));
   A(result.saveEqual&&result.economyEqual);const expected=['center','outside-edge','inside-edge','vertical-edge'].includes(mode);A.equal(result.qaHurt.filter(v=>v.kind==='forge-pendulum').length,expected?1:0,mode+' real accepted hit or safe exit');
   if(projection){const dist=pathDistance(projection.points,projection.player);if(mode.endsWith('edge')){A(dist>6&&projection.d>10&&projection.d<14&&projection.terminal>80,mode+' outside old 1.6px centreline and terminal circle, inside actual swept radius');}if(mode.endsWith('clear'))A(projection.d>R());
    for(const [stage,draw] of [['first',first],['committed',committed],['moved',mark]]){
     A.equal(nStroke(draw),version==='baseline'?2:3,stage+' one additional stroke only');
     if(version==='candidate'){const w=draw.findIndex(v=>v[0]==='set'&&v[1]==='lineWidth'&&v[2]===R()*2),bandStroke=draw.findIndex((v,i)=>i>w&&v[0]==='stroke');A(w>=0&&bandStroke>w&&draw.some(v=>v[0]==='scale'&&v[1]===1&&v[2]===.72));A(draw.slice(0,w).some(v=>v[0]==='set'&&v[1]==='lineCap'&&v[2]==='round'));A(draw.slice(w,bandStroke).some(v=>v[0]==='set'&&v[1]==='globalAlpha'&&v[2]===(stage==='first'?.10:.16)));}
    }
   }else A.deepEqual(first,[]);
   const row={mode,angle,offset,viewport,hz,version,projection,first,committed,mark,active,resolved,result};
   if(version==='baseline')old.set(mode,row);else if(before){const b=old.get(mode);A.deepEqual(result,b.result,mode+' complete gameplay/path/accepted hit/RNG/save parity');A.deepEqual(projection,b.projection);A.deepEqual(active,b.active);A.deepEqual(resolved,b.resolved);if(projection){for(const key of ['first','committed','mark']){assertPathExact(normalizedPath(row[key],version),normalizedPath(b[key],'baseline'),key);A.deepEqual(row[key].filter(v=>v[0]==='ellipse'),b[key].filter(v=>v[0]==='ellipse'),'same existing terminal circle');}}else A.deepEqual(first,b.first);}
   rows.push(row);
  }
 }
}
function R(){return 14;}
const summary=rows.map(({mode,viewport,hz,version,projection,result})=>({mode,viewport,hz,version,worldDistance:projection?.d??null,terminalDistance:projection?.terminal??null,screenDistance:projection?pathDistance(projection.points,projection.player):null,remaining:projection?.remaining??null,damage:result.qaHurt[0]?.damage??0,health:result.p.hp}));
console.log(JSON.stringify({status:'PASS',rows:rows.length,pairs:before?rows.length/2:0,edgePairs:before?12:0,physicalIPhone:false,summary},null,2));
if(process.env.GB_FORGE_WARNING_PROOF)fs.writeFileSync(process.env.GB_FORGE_WARNING_PROOF,JSON.stringify(rows));
