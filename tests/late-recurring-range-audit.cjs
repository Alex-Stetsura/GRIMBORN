/* Native game attack-range audit; actual map geometry, no stat changes.
   Distances are world units, from native current boss body to the player. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const head=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',head+';return load;')(require,__dirname);
const root=path.resolve(__dirname,'..'),rows=[];
for(const id of [33,34,37,38])for(const phase of [1,2,3]){
 const a=load(root,[390,844]),r=a.run;
 r(`main();map=${id<37?6:7};hero=2;level=0;start({cinematic:false});time=900;anim=0;enemies=[];bossSpawnCount=${id%2===0?1:0};spawn(true);var b=boss;if(b.type!==${id})throw Error('wrong boss '+b.type);b.hp=b.max*${phase===1?.9:phase===2?.55:.25};b.phase=${phase};`);
 for(const n of [120,180,220,280,340]){
  const pos=r(`(()=>{for(let x=-1000;x<=1000;x+=50)for(let y=-1000;y<=1000;y+=50){if(LocationGeometry.blocked(map,x,y,12)||LocationGeometry.blocked(map,x,y-${n},24)||LocationGeometry.firstBlock(map,x,y-${n},0,${n},24))continue;return JSON.stringify([x,y]);}return null;})()`);if(!pos)continue;
  const [x,y]=JSON.parse(pos);r(`Object.assign(p,{x:${x},y:${y},hp:50000,max:50000,inv:0,burst:0});Object.assign(b,{x:${x},y:${y-n},warn:0,specialActive:0,attack:0,guardianAttackSerial:0,frozen:0});mx=0;my=0;keys={};updateFinalGuardian(b,1/60,${n});`);
  const row=JSON.parse(r(`JSON.stringify({id:b.type,phase:b.phase,n:${n},cast:b.warn>0,kind:b.specialKind,near:dist(b,p),touch:(b.specialZones||[]).some(z=>insideBossZone(z,p.x,p.y)),zones:(b.specialZones||[]).length})`));rows.push(row);
 }
}
const misses=rows.filter(q=>q.cast&&!q.touch);console.log(JSON.stringify({rows,total:rows.length,casts:rows.filter(q=>q.cast).length,castOutsideStationaryContact:misses.length,misses:misses.map(q=>[q.id,q.phase,q.n,q.kind]),notANativeDevice:true},null,2));
