/* Native stationary crowd exposure reproduces clumping seen in real full
 * route; no artificial speed, no damage alteration, actual base stats. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const baseline=path.resolve(process.argv[2]||path.join(__dirname,'..')),candidate=process.argv[3]&&path.resolve(process.argv[3]);
const h=fs.readFileSync(path.join(baseline,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,path.join(baseline,'tests'));
function route(root,hz,hero,tier,ring,seed){
 const a=load(root,[390,844]),r=a.run,dt=1/hz;
 return JSON.parse(r(`(()=>{let qaSeed=${seed};Math.random=()=>((qaSeed=Math.imul(qaSeed,1664525)+1013904223>>>0)/4294967296);
 main();hero=${hero};level=${tier};map=0;start();encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=5000;p.inv=0;p.crit=0;p.wardRank=p.rangerDodge=p.rangerReflect=0;p.leech=0;mx=my=0;keys={};time=180;enemies=[];clearProjectiles();
 const knights=[],mobs=[];for(let i=0;i<500&&(knights.length<24||mobs.length<12);i++){spawn();const e=enemies.pop();if(e.type===3&&!e.elite&&knights.length<24)knights.push(e);else if((e.type===0||e.type===1||e.type===2)&&!e.elite&&mobs.length<12)mobs.push(e);}if(knights.length!==24||mobs.length!==12)throw Error('actual mob spawn count');
 let origin=LocationGeometry.free(0,0,0,12);Object.assign(p,origin);enemies=[...knights,...mobs].map((e,i)=>{const a=i*Math.PI*2/36+(i%3)*.07,rad=${ring}+i%4*12;Object.assign(e,LocationGeometry.free(0,origin.x+Math.cos(a)*rad,origin.y+Math.sin(a)*rad,11));return e;});
 let hit=0,bad=0,minGap=99,last=-100,within15=[],within30=[],knight15=[],pairOverlap=[],speedError=0;
 GameEvents.on('player:hurt',q=>{if(q.kind==='contact'){hit++;if(Math.hypot(q.x-q.sourceX,q.y-q.sourceY)>=13.000001||LocationGeometry.firstBlock(map,q.sourceX,q.sourceY,q.x-q.sourceX,q.y-q.sourceY,0))bad++;if(time-last<balanceProfile().inv-1e-6)bad++;last=time;}});
 for(let f=0;f<${hz}*12;f++){time+=${dt};anim+=${dt};updatePlayer(${dt});const lastPos=knights.map(e=>({x:e.x,y:e.y}));updateEnemies(${dt});for(let i=0;i<knights.length;i++)if(Math.hypot(knights[i].x-lastPos[i].x,knights[i].y-lastPos[i].y)>knights[i].speed*${dt}+.01)speedError++;if(f>=${hz}*6&&f%Math.ceil(${hz}/4)===0){within15.push(enemies.filter(e=>dist(p,e)<15).length);within30.push(enemies.filter(e=>dist(p,e)<30).length);knight15.push(knights.filter(e=>dist(p,e)<15).length);let overlaps=0;for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++)if(dist(enemies[i],enemies[j])<10)overlaps++;pairOverlap.push(overlaps);}}
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;return JSON.stringify({hz:${hz},hero:${hero},tier:${tier},ring:${ring},seed:${seed},hit,bad,speedError,peak15:Math.max(...within15),mean15:mean(within15),mean30:mean(within30),meanKnight15:mean(knight15),meanPairsUnder10:mean(pairOverlap),alive:enemies.filter(e=>!e.dead).length});})()`));
}
const rows=[];for(const hz of [22,60])for(const hero of [0,2])for(const tier of [0,2])for(const ring of [45,80]){
 const seed=12345678,old=route(baseline,hz,hero,tier,ring,seed),next=candidate?route(candidate,hz,hero,tier,ring,seed):null;rows.push({old,next});A(!old.bad&&!old.speedError&&old.hit>0&&old.alive===36);if(!candidate&&process.argv.length===2){A(old.meanPairsUnder10<120,'do not reintroduce dense stack');A(old.meanKnight15<10,'knights retain distinct positions');}if(next){A(!next.bad&&!next.speedError&&next.hit>0&&next.alive===36);A.equal(next.hit,old.hit,'same actual accepted contact cadence');A(next.meanPairsUnder10<old.meanPairsUnder10*.55,'reduce packed pair overlap');A(next.meanKnight15<old.meanKnight15*.40,'release stacked knights');}
}
const sums=v=>{const xs=rows.map(x=>x[v]).filter(Boolean);return xs.length?Object.fromEntries(['mean15','mean30','meanKnight15','meanPairsUnder10','hit'].map(k=>[k,xs.reduce((n,x)=>n+x[k],0)/xs.length])):null;};console.log(JSON.stringify({rows,cases:rows.length,old:sums('old'),candidate:sums('next')},null,2));
