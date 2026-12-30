/* Native dense route comparison. Controlled high health and 36 actual initial
 * abyss spawns; not a full campaign or balance proof. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
let roots=[process.argv[2]||path.resolve(__dirname,'../../gb-rebuilt'),path.resolve(__dirname,'..')];
function probe(root,hz,phase,hero,smart){
 const r=load(root).run,dt=1/hz;
 return r(`(()=>{main();map=7;hero=${hero};level=0;save.challengeHeroes[5]=true;startNormalRun(false);
 let result={bossHits:0,judgmentHits:0,riftHits:0,mobHits:0,casts:0,abyss:0,locks:0,markerReached:0,minCrowd:99};
 p.need=p.cool=1e9;p.hp=p.max=50000;p.crit=0;p.inv=0;encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;enemies=[];
 Object.assign(p,LocationGeometry.free(7,0,0,12));time=1800;let qaG=spawnFinalGuardian(),qaAr=GuardianArena.snapshot();qaG.hp=qaG.max*[.9,.55,.25][${phase}-1];qaG.phase=${phase};qaG.attack=0;
 let legal=(x,y)=>Math.hypot(x-qaAr.x,y-qaAr.y)<=qaAr.radius-13&&!LocationGeometry.blocked(7,x,y,12);
 for(let i=0;i<32;i++){const a=i*Math.PI/16,x=qaG.x+Math.cos(a)*300,y=qaG.y+Math.sin(a)*300;if(legal(x,y)){Object.assign(p,{x,y});break;}}
 for(let i=0;i<36;i++){spawn();const e=enemies[enemies.length-1],a=i*Math.PI/18;const d=115+i%3*35;Object.assign(e,LocationGeometry.free(7,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,12));}
 let initial=enemies.filter(e=>!e.dead&&!e.big).length;result.initial=initial;
 GameEvents.on('player:hurt',q=>{if(q.kind==='boss-special'&&q.sourceTitle===qaG.bossTitle){result.bossHits++;if(qaG.abyssRift)result.riftHits++;if(qaG.abyssJudgment)result.judgmentHits++;}else result.mobHits++});
 GameEvents.on('boss:warn',q=>{if(q===qaG){result.casts++;if(q.abyssRift)result.abyss++;}});
 let last=null,reached=false;
 for(let f=0;f<${hz}*36&&state==='play';f++){
  let a=Math.atan2(p.y-qaAr.y,p.x-qaAr.x),rad=Math.hypot(p.x-qaAr.x,p.y-qaAr.y),dir=a+Math.PI/2+Math.max(-.55,Math.min(.55,(rad-300)/150));
  if(qaG.abyssRift?.locked&&qaG.warn>0&&qaG.abyssRift!==last){last=qaG.abyssRift;result.locks++;reached=false;}
  if(${smart}&&qaG.abyssRift?.locked&&(qaG.warn>0||qaG.specialActive>0)){
    const s=qaG.abyssRift.safe,dx=s.x-p.x,dy=s.y-p.y,n=Math.hypot(dx,dy);let norm=Math.min(1,n/Math.max(1,p.speed*${dt}*nightSlowFactor()));mx=n>.4?dx/n*norm:0;my=n>.4?dy/n*norm:0;
    if(n<6&&!reached){reached=true;result.markerReached++;}
  }else{
    let found=false;for(let off of [0,.5,-.5,1,-1,1.5,-1.5,2,-2]){const angle=dir+off,dx=Math.cos(angle),dy=Math.sin(angle);if(legal(p.x+dx*18,p.y+dy*18)&&!LocationGeometry.firstBlock(7,p.x,p.y,dx*18,dy*18,12)){mx=dx;my=dy;found=true;break;}}if(!found)mx=my=0;
  }
  keys={};update(${dt});result.minCrowd=Math.min(result.minCrowd,enemies.filter(e=>!e.dead&&!e.big).length);if(qaG.dead)break;
 }
 result.finalTime=time;result.endState=state;return JSON.stringify(result);})()`);
}
const rows=[];for(let hz of [22,60])for(let phase of [2,3])for(let hero of [0,2]){const base=JSON.parse(probe(roots[0],hz,phase,hero,false)),blind=JSON.parse(probe(roots[1],hz,phase,hero,false)),smart=JSON.parse(probe(roots[1],hz,phase,hero,true));rows.push({hz,phase,hero,base,blind,smart});}
const sum=(branch,key)=>rows.reduce((n,x)=>n+x[branch][key],0);
console.log(JSON.stringify({rows,total:{old:sum('base','bossHits'),newBlind:sum('blind','bossHits'),newSmart:sum('smart','bossHits'),riftBlind:sum('blind','riftHits'),riftSmart:sum('smart','riftHits'),judgmentBlind:sum('blind','judgmentHits'),judgmentSmart:sum('smart','judgmentHits'),casts:sum('blind','abyss'),locks:sum('smart','locks'),markerReached:sum('smart','markerReached')}},null,2));
A(rows.every(x=>x.base.initial===36&&x.blind.initial===36&&x.smart.initial===36));A(sum('blind','abyss')>0);A(sum('blind','riftHits')>0);A(sum('smart','riftHits')<sum('blind','riftHits'));
