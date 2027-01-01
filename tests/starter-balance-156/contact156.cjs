const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]),out=process.argv[3],source=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',source+';return load;')(require,path.join(root,'tests')),a=load(root,[390,844]),r=a.run;
r(`var qaE,qaHits=[],qaStart,qaSteps,qaGap,qaInitCount;
GameEvents.on('player:hurt',q=>qaHits.push({kind:q.kind,type:q.sourceType,big:q.big,damage:q.appliedDamage,x:q.x,y:q.y,sx:q.sourceX,sy:q.sourceY,distance:Math.hypot(q.x-q.sourceX,q.y-q.sourceY),blocked:!!LocationGeometry.firstBlock(map,q.sourceX,q.sourceY,q.x-q.sourceX,q.y-q.sourceY,0)}));
function qaBase(h,kind,t,n,deathX,deathY,mode){main();map=0;hero=h;level=1;if(h===1){if(!HeroBuilds.choose(1,'gravebind'))throw Error('archetype');}start();encounterPlan=null;sideQuest=sideSecret=null;time=t;p.need=1e9;p.cool=1e9;p.inv=0;mx=my=0;keys={};enemies=[];enemyShots.length=0;qaHits=[];qaSteps=0;qaGap=Infinity;
 // A controlled local real-terrain corridor near the recorded death position,
 // not a claim to reconstruct the lethal crowd's exact positions.
 qaStart=null;for(let rad=0;rad<=420&&!qaStart;rad+=25)for(let k=0;k<32&&!qaStart;k++){let x=deathX+rad*Math.cos(k*Math.PI/16),y=deathY+rad*Math.sin(k*Math.PI/16);if(LocationGeometry.blocked(0,x,y,27)||LocationGeometry.blocked(0,x-14,y,11)||LocationGeometry.firstBlock(0,x,y,105,0,12)||LocationGeometry.firstBlock(0,x,y,-20,0,12))continue;qaStart={x,y};}if(!qaStart)throw Error('no open native corridor');p.x=qaStart.x;p.y=qaStart.y;p.dx=1;p.dy=0;
 // Actual ordinary spawn rolls until matching native mob (no invalid forced type).
 for(let k=0;k<80;k++){spawn(false);qaE=enemies.find(e=>e.type===kind&&!e.big);if(qaE)break;}if(!qaE)throw Error('native spawn failed');enemies=[qaE];
 let d=mode==='stand'?9:mode==='outside'?13.05:mode==='dash'?9:mode==='ring'?9:13.05;qaE.x=p.x-d;qaE.y=p.y;
 if(mode==='crowd-walk'||mode==='crowd-dash'||mode==='ring'){
  // Controlled ordinary crowd with the recorded last-minute enemy counts;
  // actual species composition from native spawns, terrain-legal placement.
  for(let i=1;i<n;i++){let old=enemies.length;spawn(false);if(enemies.length!==old+1)throw Error('spawn count');let e=enemies[old],pos=null;for(let j=0;j<800&&!pos;j++){let ring=mode==='ring'&&i<9;let ang=ring?(i+.5)*Math.PI/4:Math.PI+(i*2.399963+j*.19)%2.05-1.025;let dist=ring?9:30+((i*37+j*19)%315);let x=p.x+Math.cos(ang)*dist,y=p.y+Math.sin(ang)*dist;if(!LocationGeometry.blocked(0,x,y,11)&&!enemies.slice(0,old).some(o=>Math.hypot(x-o.x,y-o.y)<(ring?2:10)))pos={x,y};}if(!pos)throw Error('crowd placement '+[h,mode,i,qaStart.x,qaStart.y]);Object.assign(e,pos);}
 }
 qaInitCount=enemies.length;let initial={x:p.x,y:p.y,hp:p.hp,speed:p.speed,count:qaInitCount,types:enemies.reduce((q,e)=>(q[e.type]=(q[e.type]||0)+1,q),{}),focalSpeed:qaE.speed,focalDamage:qaE.damage,distance:dist(p,qaE),origin:qaStart};if(mode==='walk'||mode==='dash'||mode==='crowd-walk'||mode==='crowd-dash'||mode==='ring'){mx=1;if(mode.includes('dash'))dash();}return initial;
}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);updateEnemyShots(dt);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player entered terrain');qaSteps++;qaGap=Math.min(qaGap,...enemies.filter(e=>!e.dead).map(e=>dist(p,e)));}
function qaResult(){return {steps:qaSteps,after:{x:p.x,y:p.y,hp:p.hp},focalDist:dist(p,qaE),minGap:qaGap,progress:p.x-qaStart.x,hits:qaHits};}
`);
const rows=[];
for(const hz of [22,60])for(const [hero,id,t,n,x,y] of [[0,2,1237.72,62,1271.1,-665.6],[1,3,1032.44,52,-3724.9,320.6]])for(const mode of ['stand','outside','walk','dash','crowd-walk','crowd-dash','ring']){
 a.resetSeed();const pre=r(`qaBase(${hero},${id},${t},${n},${x},${y},${JSON.stringify(mode)})`);let ticks=mode==='stand'||mode==='outside'?1:Math.ceil(.5*hz);for(let i=0;i<ticks;i++)r(`qaTick(${1/hz})`);const q={hz,id,hero,mode,pre,...r('qaResult()')};rows.push(q);const contacts=q.hits.filter(h=>h.kind==='contact');A(contacts.every(h=>h.distance<13+1e-8&&!h.blocked),'contact geometry violation: '+JSON.stringify(q));if(mode==='stand')A(contacts.some(h=>h.type===id),'actual overlapping hit');if(mode==='outside'||mode==='walk'||mode==='dash'||mode==='crowd-walk'||mode==='crowd-dash')A.equal(contacts.length,0,'open legal counter '+JSON.stringify(q));if(mode==='ring')A(contacts.length>0,'surrounded adverse positioning must remain harmful');if(mode.includes('crowd')||mode==='ring')A.equal(pre.count,n);if(ticks>1)A(q.progress>0);}
fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log('PASS '+rows.length+' targeted native ordinary contact/current terrain routes');
