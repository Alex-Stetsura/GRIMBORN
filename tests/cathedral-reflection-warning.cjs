/* Native reflected bolt: the centre travels 12 + 140, not merely 140 from caster.
 * Actual spawn, mirror preparation, incoming physical arrow/reflect, walks,
 * warning draw commands, projectile and accepted HP events. Controlled map
 * fixture/clock; no emulated iPhone or graphics benchmark claim. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||null;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const modes=['near','tail','beyond','dodge','wall','wallClose','diagonal'];
const rows=[];
function install(a){a.run(`var e,dt,mode,hurtLog=[],castLog=[],pathLog=[],boltTrace=[],warnLog=[];
 GameEvents.on('player:hurt',ev=>{if(ev.sourceType===49)hurtLog.push({damage:ev.appliedDamage,x:ev.x,y:ev.y,hp:ev.hpAfter,from:[ev.sourceX,ev.sourceY],time});});
 GameEvents.on('enemy:attack',o=>{if(o===e)warnLog.push([time,o.attackKind]);});
 GameEvents.on('enemy:release-sound',o=>{if(o===e)castLog.push(time);});
 function frame(){time+=dt;updatePlayer(dt);updateEnemies(dt);const b=enemyShots.find(q=>q.sourceType===49);if(b)boltTrace.push([b.x,b.y,b.vx,b.vy,b.life]);updateEnemyShots(dt);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player entered terrain');pathLog.push([time,p.x,p.y,e.x,e.y,e.lateWarn,e.lateReflect?.left??0,p.hp]);}
 function walkTo(at){let i=0;while(dist(p,at)>.001&&i++<80){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy),frac=Math.min(1,n/(p.speed*dt)),from={x:p.x,y:p.y};mx=dx/n*frac;my=dy/n*frac;frame();if(LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,12))throw Error('illegal walk');}mx=my=0;if(dist(p,at)>.001)throw Error('walk failed');}
 `);}
for(const viewport of [[390,844],[844,390]])for(const hz of [22,60]){
 const old=new Map();for(const [version,dir] of [...(before?[['baseline',before]]:[]),['candidate',root]]){
  const a=load(dir,viewport),r=a.run;install(a);
  for(const mode of modes){a.resetSeed();
   r(`mode=${JSON.stringify(mode)};dt=1/${hz};main();map=5;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=360;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;
    var caster={x:0,y:0},ux=-1,uy=0;var initial=['tail','beyond','diagonal'].includes(mode)?145:90;
    if(mode==='diagonal'){ux=-.6;uy=-.8;}
    if(mode==='wall'||mode==='wallClose'){const w=LocationGeometry.cell(5,1,1).blocks.find(q=>q.kind==='cathedralWall');caster={x:w.x+w.w/2,y:w.y-(mode==='wall'?147:111)};ux=0;uy=1;initial=mode==='wall'?90:65;}
    p.x=caster.x+ux*initial;p.y=caster.y+uy*initial;spawn(false,49);e=enemies[0];Object.assign(e,caster,{lateCD:0,frozen:0});
    hurtLog=[];castLog=[];warnLog=[];pathLog=[];boltTrace=[];var startSave=JSON.stringify(save),startEconomy=JSON.stringify({gold,kills,gems:gems.length}),hp0=p.hp;
    frame();if(e.lateWarn<=0)throw Error('mirror not warned');while(e.lateWarn>0)frame();if(!e.lateMirrorReady)throw Error('mirror not armed');
    var hpE=e.hp,dx=e.x-p.x,dy=e.y-p.y,b={x:p.x,y:p.y,vx:dx*30,vy:dy*30,life:1,damage:12,pierce:1,kind:'arrow',hitTargets:[]};advancePlayerDirectShot(b,.1,buildEnemyGrid(enemies,[]),true);
    if(e.hp!==hpE||!e.lateReflect||e.lateMirrorReady||b.life!==0)throw Error('real reflection failed');
    var q=e.lateReflect,origin={x:e.x,y:e.y};var oldEnd={x:e.x+q.vx*140,y:e.y+q.vy*140},fullEnd={x:e.x+q.vx*152,y:e.y+q.vy*152};var oldWall=LocationGeometry.projectileBlock(map,e.x,e.y,q.vx*140,q.vy*140,1);if(oldWall)oldEnd={x:e.x+q.vx*140*oldWall.t,y:e.y+q.vy*140*oldWall.t};var wall=LocationGeometry.projectileBlock(map,e.x,e.y,q.vx*152,q.vy*152,1);if(wall)fullEnd={x:e.x+q.vx*152*wall.t,y:e.y+q.vy*152*wall.t};
    var warningOrigin=[X(e.x),Y(e.y)-9],oldScreen=[X(oldEnd.x),Y(oldEnd.y)-9],fullScreen=[X(fullEnd.x),Y(fullEnd.y)-9],reflectVector=[q.vx,q.vy],initialWarn=q.left;
   `);
   const warningDraw=JSON.parse(a.capture(()=>r('LateSpecies.drawWarning(e)')));
   // Dashed line ends in the actual native lineTo command, not a modeled graphic.
   const guideEnd=warningDraw.filter(x=>x[0]==='lineTo').at(-1)?.slice(1);
   r(`if(mode==='tail'||mode==='diagonal')walkTo({x:origin.x+ux*160,y:origin.y+uy*160});else if(mode==='beyond')walkTo({x:origin.x+ux*170,y:origin.y+uy*170});else if(mode==='dodge'||mode==='wall'||mode==='wallClose')walkTo({x:p.x-uy*36,y:p.y+ux*36});
    if(!e.lateReflect)throw Error('walk did not complete during warning');var endWalk={x:p.x,y:p.y},oldScreenAfter=[X(oldEnd.x),Y(oldEnd.y)-9],fullScreenAfter=[X(fullEnd.x),Y(fullEnd.y)-9];`);
   const warningDrawAfter=JSON.parse(a.capture(()=>r('LateSpecies.drawWarning(e)'))),guideEndAfter=warningDrawAfter.filter(x=>x[0]==='lineTo').at(-1)?.slice(1);
   r(`var countdown=0;while((e.lateReflect||enemyShots.some(q=>q.sourceType===49))&&countdown++<240)frame();if(countdown>=240)throw Error('native shot did not resolve');
    var result={mode,origin,oldEnd,fullEnd,warningOrigin,oldScreen,fullScreen,oldScreenAfter,fullScreenAfter,reflectVector,initialWarn,endWalk,hp0,hp:p.hp,hurtLog,castLog,warnLog,pathLog,boltTrace,wall:wall?{id:wall.o.id,t:wall.t}:null,saveSame:startSave===JSON.stringify(save),economySame:startEconomy===JSON.stringify({gold,kills,gems:gems.length}),enemyUnharmed:e.hp===hpE,shotResolved:enemyShots.length===0,rng:Math.random()};`);
   const row=JSON.parse(r('JSON.stringify(result)'));row.guideEnd=guideEnd;row.warningDraw=warningDraw;row.warningDrawAfter=warningDrawAfter;row.guideEndAfter=guideEndAfter;row.resolvedDraw=a.capture(()=>r('LateSpecies.drawWarning(e)'));
   A(row.saveSame&&row.economySame&&row.enemyUnharmed&&row.shotResolved&&row.castLog.length===1&&row.boltTrace.length>0,mode+': actual native reflect, unchanged economy');
   const hasHit=['near','tail','diagonal'].includes(mode);A.equal(row.hurtLog.length,hasHit?1:0,mode+': actual accepted hit/dodge');
   if(['tail','diagonal'].includes(mode)){const hit=row.hurtLog[0],distanceOld=Math.hypot(hit.x-row.oldEnd.x,hit.y-row.oldEnd.y),distanceReal=Math.hypot(hit.x-row.fullEnd.x,hit.y-row.fullEnd.y);A(distanceOld>13&&distanceReal<13,mode+': old warning capsule does not cover accepted hit while true ray does');}
   if(mode==='wall')A(row.wall&&row.wall.t*152>140&&row.wall.t*152<152,mode+': true intact wall beyond old guide but within physical path');
   if(mode==='wallClose')A(row.wall&&row.wall.t*152<140,mode+': actual earlier cover should remain exactly marked');
   A.deepEqual(guideEnd,version==='baseline'?row.oldScreen:row.fullScreen,mode+': warning actual line endpoint');A.deepEqual(guideEndAfter,version==='baseline'?row.oldScreenAfter:row.fullScreenAfter,mode+': actual locked guide after walking');
   if(version==='baseline')old.set(mode,row);else if(before){const base=old.get(mode),omit=new Set(['guideEnd','warningDraw','guideEndAfter','warningDrawAfter']);A.deepEqual(Object.fromEntries(Object.entries(row).filter(([k])=>!omit.has(k))),Object.fromEntries(Object.entries(base).filter(([k])=>!omit.has(k))),mode+': exact native gameplay state/RNG/hit/projectile path/rewards');for(const key of ['warningDraw','warningDrawAfter']){A.equal(base[key].length,row[key].length,mode+': unchanged draw count');const matches=base[key].map((x,i)=>JSON.stringify(x)===JSON.stringify(row[key][i]));A.equal(matches.filter(x=>!x).length,mode==='wallClose'?0:1,mode+': only guide endpoint drawing changes');}}
   rows.push({viewport,hz,version,...row});
  }
  // Actual warning controls for different regional species should stay exact.
  for(const [m,id] of [[3,45],[4,47],[5,50],[6,52],[7,54]]){a.resetSeed();r(`main();map=${m};hero=0;level=0;start({cinematic:false});time=360;enemies=[];p.x=0;p.y=0;p.dx=1;p.dy=0;mx=my=0;keys={};p.inv=p.burst=0;spawn(false,${id});e=enemies[0];Object.assign(e,{x:-85,y:0,lateCD:0,frozen:0});hurtLog=[];castLog=[];warnLog=[];pathLog=[];boltTrace=[];frame();if(e.type===52)while(e.lateRewind?.stage==='record')frame();`);
   const draw=a.capture(()=>r('LateSpecies.drawWarning(e)'));const state=JSON.parse(r('JSON.stringify({e,p,castLog,warnLog,pathLog,rng:Math.random()})'));A(draw.length>2,'actual warning control exists '+id);const key='control'+id,control={viewport,hz,version,map:m,id,draw,state};if(version==='baseline')old.set(key,{draw,state});else if(before)A.deepEqual({draw,state},old.get(key),key+': exact other-regional native warning/state/RNG');rows.push(control);}
 }
}
const summary=rows.filter(q=>q.mode).map(q=>({viewport:q.viewport,hz:q.hz,version:q.version,mode:q.mode,guideEnd:q.guideEnd,actualEnd:q.fullScreen,damage:q.hurtLog[0]?.damage??0,player:q.endWalk,wall:q.wall,boltFrames:q.boltTrace.length}));
console.log(JSON.stringify({status:'PASS',rows:rows.length,pairs:before?rows.length/2:0,reflectionPairs:before?28:0,otherWarningPairs:before?20:0,physicalIPhone:false,summary},null,2));
if(process.env.GB_REFLECTION_PROOF)fs.writeFileSync(process.env.GB_REFLECTION_PROOF,JSON.stringify(rows,null,2));
