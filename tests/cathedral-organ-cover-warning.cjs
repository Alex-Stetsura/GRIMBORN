/* Native Cathedral organ pulse: an outer cover hit must not erase the warning
 * of the entire dangerous caster-side sector. Controlled native cast, legal
 * walking, actual accepted contact; draw-command receipt, not phone testing. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||null;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const modes=['wall-stationary','wall-walk','wall-diagonal','wall-gap','open-hit','open-gap'];const rows=[];
const arcs=draw=>draw.filter(v=>v[0]==='arc'&&v.length===6&&v[1]===0&&v[2]===0);
const angGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const containing=(draw,a)=>arcs(draw).find(v=>{let uu=a;while(uu<v[4])uu+=Math.PI*2;return uu>=v[4]-1e-8&&uu<=v[5]+1e-8;});
function install(a){a.run(`var e,mode,dt,hurtLog=[],castLog=[],pathLog=[];
 GameEvents.on('player:hurt',ev=>{if(ev.sourceType===50&&ev.kind==='organ-pulse')hurtLog.push({damage:ev.appliedDamage,x:ev.x,y:ev.y,hp:ev.hpAfter,from:[ev.sourceX,ev.sourceY],time});});
 GameEvents.on('enemy:attack',o=>{if(o===e)castLog.push([time,o.attackKind]);});
 function frame(){time+=dt;updatePlayer(dt);updateEnemies(dt);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player entered terrain');pathLog.push([time,p.x,p.y,e.x,e.y,e.lateWarn,e.lateWave?.r??0,e.lateWave?.live??false,p.hp]);}
 function walk(at){let i=0;while(dist(p,at)>.001&&i++<100){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy),frac=Math.min(1,n/(p.speed*dt)),from={x:p.x,y:p.y};mx=dx/n*frac;my=dy/n*frac;frame();if(LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,12))throw Error('illegal walk');}mx=my=0;if(dist(p,at)>.001)throw Error('walk failed');}
 `);}
for(const viewport of [[390,844],[844,390]])for(const hz of [22,60]){
 const old=new Map();for(const [version,dir] of [...(before?[['baseline',before]]:[]),['candidate',root]]){
  const a=load(dir,viewport),r=a.run;install(a);
  for(const mode of modes){a.resetSeed();
   r(`mode=${JSON.stringify(mode)};dt=1/${hz};main();map=5;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=360;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;
    var cw=LocationGeometry.cell(5,1,1).blocks.find(q=>q.kind==='cathedralWall'),isWall=mode.startsWith('wall'),caster=isWall?{x:cw.x+cw.w/2,y:cw.y-108}:{x:0,y:0};
    var theta=mode==='wall-diagonal'?1.81:isWall?Math.PI/2:0;
    p.x=caster.x+65*Math.cos(theta);p.y=caster.y+65*Math.sin(theta);spawn(false,50);e=enemies[0];Object.assign(e,caster,{lateCD:0,frozen:0,flankLane:0});hurtLog=[];castLog=[];pathLog=[];
    var startSave=JSON.stringify(save),startEconomy=JSON.stringify({gold,kills,gems:gems.length}),hp0=p.hp;
    frame();if(e.lateWarn<=0)throw Error('organ not warned');while(e.lateWarn>.48)frame();if(!e.lateWave||e.lateWarn<=0)throw Error('no committed warning');var wave=e.lateWave,lockedGap=wave.gap,origin={x:wave.x,y:wave.y};
    var startWalk={x:p.x,y:p.y},oldAngle=Math.atan2(p.y-wave.y,p.x-wave.x),warnRadius=LateSpecies.R.waveMax;
   `);
   const warningDraw=JSON.parse(a.capture(()=>r('LateSpecies.drawWarning(e)')));
   r(`if(mode.endsWith('gap')){const t=lockedGap+.80;walk({x:origin.x+65*Math.cos(t),y:origin.y+65*Math.sin(t)});}else if(mode==='wall-walk'||mode==='wall-diagonal'){walk({x:origin.x+82*Math.cos(theta),y:origin.y+82*Math.sin(theta)});}
    if(!e.lateWave||e.lateWarn<=0)throw Error('walk must finish during locked warning');var endWalk={x:p.x,y:p.y},actualAngle=Math.atan2(p.y-wave.y,p.x-wave.x),actualDistance=dist(p,wave);
    var ray=LocationGeometry.firstBlock(map,wave.x,wave.y,Math.cos(actualAngle)*warnRadius,Math.sin(actualAngle)*warnRadius,0),rayDistance=ray?ray.t*warnRadius:warnRadius;
    var playerRay=LocationGeometry.firstBlock(map,wave.x,wave.y,p.x-wave.x,p.y-wave.y,0),wall=ray?{id:ray.o.id,t:ray.t}:null;
    var expectedArcs=[];var begin=wave.gap+LateSpecies.R.waveGap,end=wave.gap+Math.PI*2-LateSpecies.R.waveGap;for(let i=0;i<38;i++){const a=begin+(end-begin)*i/38,b=begin+(end-begin)*(i+1)/38,mid=(a+b)/2,wall=LocationGeometry.firstBlock(map,wave.x,wave.y,Math.cos(mid)*142,Math.sin(mid)*142,0);expectedArcs.push({a,b,wall:wall?{id:wall.o.id,t:wall.t}:null,radius:wall?wall.t*142:142});}
   `);
   const warningDrawAfter=JSON.parse(a.capture(()=>r('LateSpecies.drawWarning(e)')));
   r('while(e.lateWarn>0)frame();');let liveDraws=[];let counter=0;
   while(r('!!e.lateWave')){liveDraws.push(a.capture(()=>r('LateSpecies.drawWarning(e)')));r('frame()');if(++counter>240)throw Error('wave failed to resolve');}
   r(`var result={mode,caster,origin,startWalk,endWalk,hp0,hp:p.hp,lockedGap,actualAngle,actualDistance,rayDistance,wall,playerRay:playerRay?playerRay.o.id:null,expectedArcs,hurtLog,castLog,pathLog,saveSame:startSave===JSON.stringify(save),economySame:startEconomy===JSON.stringify({gold,kills,gems:gems.length}),resolved:!e.lateWave,rng:Math.random()};`);
   const row=JSON.parse(r('JSON.stringify(result)'));Object.assign(row,{warningDraw,warningDrawAfter,liveDraws,resolvedDraw:a.capture(()=>r('LateSpecies.drawWarning(e)'))});
   A(row.saveSame&&row.economySame&&row.resolved&&row.castLog.some(q=>q[1]==='organ-pulse'),mode+': actual cast and exact rewards');
   const gap=mode.endsWith('gap');A.equal(row.hurtLog.length,gap?0:1,mode+': actual accepted hit/dodge');
   A.equal(row.playerRay,null,'player remains on legal exposed side');A(angGap(row.actualAngle,row.lockedGap)>1===!gap);
   for(const draw of [warningDraw,warningDrawAfter]){
    const expected=row.expectedArcs.filter(x=>version==='baseline'?!x.wall:!x.wall||x.radius>10).map(x=>['arc',0,0,x.radius,x.a,x.b]);A.deepEqual(arcs(draw),expected,mode+' exact native sampled warning boundaries');A(arcs(draw).length<=38,'same original ray/arc upper limit');
   }
   if(mode.startsWith('wall')&&!gap){A(row.wall&&row.rayDistance>row.actualDistance+12&&row.rayDistance<142,mode+': actual wall at warning exterior, legal hit on near side');const q=containing(warningDrawAfter,row.actualAngle);if(version==='baseline')A.equal(q,undefined,mode+': old warning sector is missing despite native hit');else A(q&&q[3]>=row.actualDistance&&q[3]<142,mode+': native corrected clipped warning reaches exposed player sector');}
   if(gap)A.equal(containing(warningDrawAfter,row.actualAngle),undefined,mode+': genuine safe gap still unmarked');
   if(version==='baseline')old.set(mode,row);else if(before){const base=old.get(mode),omit=new Set(['warningDraw','warningDrawAfter']);A.deepEqual(Object.fromEntries(Object.entries(row).filter(([k])=>!omit.has(k))),Object.fromEntries(Object.entries(base).filter(([k])=>!omit.has(k))),mode+': exact native gameplay state/hits/path/active rendering/RNG/rewards');if(mode.startsWith('open'))A.deepEqual({warningDraw,warningDrawAfter},{warningDraw:base.warningDraw,warningDrawAfter:base.warningDrawAfter},mode+': unobstructed warning exact');else for(const key of ['warningDraw','warningDrawAfter']){const visible=arcs(base[key]);for(const x of visible)A(arcs(row[key]).some(a=>JSON.stringify(a)===JSON.stringify(x)),mode+' previously visible segment exact');const without=(d)=>d.filter(v=>v[0]!=='arc'&&v[0]!=='moveTo');A.deepEqual(without(row[key]),without(base[key]),'other drawing commands exact');}}
   rows.push({viewport,hz,version,...row});
  }
  // Native unrelated warning controls including Reflection type49. Verify no changed drawing/gameplay.
  for(const [m,id] of [[3,45],[4,47],[5,49],[6,52],[7,54]]){a.resetSeed();r(`main();map=${m};hero=0;level=0;start({cinematic:false});time=360;enemies=[];p.x=0;p.y=0;p.dx=1;p.dy=0;mx=my=0;keys={};p.inv=p.burst=0;spawn(false,${id});e=enemies[0];Object.assign(e,{x:-85,y:0,lateCD:0,frozen:0});hurtLog=[];castLog=[];pathLog=[];frame();if(e.type===52)while(e.lateRewind?.stage==='record')frame();`);const draw=a.capture(()=>r('LateSpecies.drawWarning(e)'));const state=JSON.parse(r('JSON.stringify({e,p,castLog,pathLog,rng:Math.random()})'));A(draw.length>2,'control warning exists '+id);const key='control'+id;if(version==='baseline')old.set(key,{draw,state});else if(before)A.deepEqual({draw,state},old.get(key),key+': exact other-regional native warning/state/RNG');rows.push({viewport,hz,version,map:m,id,draw,state});}
 }
}
const summary=rows.filter(q=>q.mode).map(q=>({viewport:q.viewport,hz:q.hz,version:q.version,mode:q.mode,previousArcCount:arcs(q.warningDrawAfter).length,angle:q.actualAngle,distance:q.actualDistance,wall:q.wall,clipDistance:q.rayDistance,visibleAtAngle:containing(q.warningDrawAfter,q.actualAngle)?.[3]??null,damage:q.hurtLog[0]?.damage??0,endWalk:q.endWalk,activeFrames:q.liveDraws.length}));
console.log(JSON.stringify({status:'PASS',rows:rows.length,pairs:before?rows.length/2:0,organPairs:before?24:0,otherWarningPairs:before?20:0,physicalIPhone:false,summary},null,2));
if(process.env.GB_ORGAN_PROOF)fs.writeFileSync(process.env.GB_ORGAN_PROOF,JSON.stringify(rows,null,2));
