/* Native dual crawler routes: committed physical contact width, movement,
 * exact gameplay and non-warning renderer parity. Not physical iPhone. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||null;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const modes=['center','edge','clear','second-edge','second-clear','freeze','wall'];
const rows=[];
for(const view of [[390,844],[844,390]])for(const hz of [22,60]){
 const old=new Map();for(const [version,dir] of [...(before?[['baseline',before]]:[]),['candidate',root]]){
  const a=load(dir,view),r=a.run;
  r(`var e,hurt=[],cast=[];GameEvents.on('player:hurt',ev=>{hurt.push({damage:ev.appliedDamage,x:ev.x,y:ev.y,kind:ev.kind,hp:ev.hpAfter,time});});
    GameEvents.on('enemy:telegraph',o=>{if(o===e)cast.push([time,o.attackKind]);});GameEvents.on('enemy:attack',o=>{if(o===e)cast.push([time,o.attackKind]);});`);
  for(const mode of modes){a.resetSeed();
   r(`main();map=3;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=360;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;p.regen=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;spawn(false,55);var e=enemies[0],found=false,ux=W<H?0:1,uy=W<H?1:0;Object.assign(e,{speed:0,broodCD:0,frozen:0,flankLane:0});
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
    var save0=JSON.stringify(save),econ0=JSON.stringify({gold,kills,gems:gems.length});step();
   `);
   const first=JSON.parse(a.capture(()=>r('SwampBrood.draw(e)')));
   let committed=[],moved=[],active=[],resolved=[],projection=null;
   if(mode==='wall'){A(!r('e.broodWarn'));A.deepEqual(first,[]);}
   else{
    A(r('e.broodWarn>0'));r('while(e.broodWarn>.48)step();var locked=JSON.stringify(e.broodPlan),paths=e.broodPlan.paths;');
    committed=JSON.parse(a.capture(()=>r('SwampBrood.draw(e)')));
    r(`if(plans[mode])walk(plans[mode]);if(!e.broodWarn||JSON.stringify(e.broodPlan)!==locked)throw Error('committed route moved '+mode+' '+e.broodWarn+' speed '+p.speed+' '+JSON.stringify(plans[mode]));var geom={paths:paths.map(q=>[[X(q.a.x),Y(q.a.y)],[X(q.b.x),Y(q.b.y)]]),distances:paths.map(q=>cavePointSegment(p.x,p.y,q.a.x,q.a.y,q.b.x,q.b.y)),terminal:paths.map(q=>dist(p,q.b)),player:[X(p.x),Y(p.y)],remaining:e.broodWarn};`);
    projection=JSON.parse(r('JSON.stringify(geom)'));moved=JSON.parse(a.capture(()=>r('SwampBrood.draw(e)')));
    if(mode==='freeze')r('e.frozen=2;step()');else{r('while(e.broodWarn>0)step()');A(r('e.broodLarvae.length===2'));active=JSON.parse(a.capture(()=>r('SwampBrood.draw(e)')));r('while(e.broodLarvae)step()');}
    resolved=JSON.parse(a.capture(()=>r('SwampBrood.draw(e)')));
    A.deepEqual(resolved,[]);
    const check=(commands,stage)=>{const strokes=commands.filter(v=>v[0]==='stroke');A.equal(strokes.length,version==='baseline'?4:5);if(version==='candidate'){
     const k=commands.findIndex(v=>v[0]==='set'&&v[1]==='lineWidth'&&v[2]===24);A(k>=0);A(commands.slice(0,k).some(v=>v[0]==='scale'&&v[1]===1&&v[2]===.72));A(commands.slice(k).some(v=>v[0]==='set'&&v[1]==='globalAlpha'&&v[2]===(stage==='first'?.10:.16)));
    }};
    for(const [stage,d] of [['first',first],['committed',committed],['moved',moved]])check(d,stage);
    if(mode.endsWith('edge')){A(Math.min(...projection.distances)>9&&Math.min(...projection.distances)<11);A(Math.min(...projection.terminal)>12);}if(mode.endsWith('clear'))A(Math.min(...projection.distances)>12);
   }
   const result=JSON.parse(r('JSON.stringify({p,enemies,time,anim,map,trace,hurt,cast,hp0,saveEqual:save0===JSON.stringify(save),econEqual:econ0===JSON.stringify({gold,kills,gems:gems.length}),rng:Math.random()})'));
   A(result.saveEqual&&result.econEqual);const expected=['center','edge','second-edge'].includes(mode);A.equal(result.hurt.filter(v=>v.kind==='mire-brood').length,expected?1:0,mode+' '+JSON.stringify(projection));
   const row={mode,view,hz,version,projection,first,committed,moved,active,resolved,result};
   if(version==='baseline')old.set(mode,row);else if(before){const b=old.get(mode);A.deepEqual(result,b.result,mode+' complete physics/hit/trace/RNG/save parity');A.deepEqual(projection,b.projection);A.deepEqual(active,b.active);A.deepEqual(resolved,b.resolved);if(projection)for(const k of ['first','committed','moved']){A.deepEqual(row[k].filter(v=>v[0]==='ellipse'),b[k].filter(v=>v[0]==='ellipse'));A.deepEqual(row[k].filter(v=>v[0]==='moveTo'||v[0]==='lineTo').slice(-4),b[k].filter(v=>v[0]==='moveTo'||v[0]==='lineTo'));}else A.deepEqual(first,b.first);}
   rows.push(row);
  }
 }
}
console.log(JSON.stringify({status:'PASS',rows:rows.length,pairs:before?rows.length/2:0,edgePairs:before?8:0,physicalIPhone:false,summary:rows.map(({mode,view,hz,version,projection,result})=>({mode,view,hz,version,distance:projection?.distances??null,terminal:projection?.terminal??null,damage:result.hurt[0]?.damage??0,health:result.p.hp}))},null,2));
