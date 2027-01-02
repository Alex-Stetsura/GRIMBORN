/* Native Village Censer terminal cap proof. Actual ordinary cast and player
 * input through updatePlayer/updateEnemies; controlled clear lane, not a
 * claim of organic full-run or physical iPhone testing. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||null;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace("typeof a==='object'?'object':a","Array.isArray(a)?Array.from(a):typeof a==='object'?'object':a");
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const modes=['on-lane','end-cap','end-clear','side-clear','freeze','wall'];
const rows=[];
for(const view of [[390,844],[844,390]])for(const hz of [22,60]){
 const old=new Map();
 for(const [version,dir] of [...(before?[['baseline',before]]:[]),['candidate',root]]){
  const a=load(dir,view),r=a.run;
  r(`var qaE,qaDt=1/${hz},qaHurt=[],qaCasts=[],qaPath=[],qaOrig,qaPlan;
   GameEvents.on('player:hurt',ev=>{qaHurt.push({damage:ev.appliedDamage,x:ev.x,y:ev.y,kind:ev.kind,hp:ev.hpAfter,from:[ev.sourceX,ev.sourceY],time});});
   GameEvents.on('enemy:censer-cloud',ev=>{qaCasts.push({time,origin:ev.origin,end:ev.end});});
   function qaFrame(){time+=qaDt;updatePlayer(qaDt);updateEnemies(qaDt);let q=VillageCenser.active(),w=VillageCenser.current();qaPath.push([time,p.x,p.y,qaE.x,qaE.y,w?.left??0,q?.x??null,q?.y??null,q?.age??null,p.hp]);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player entered terrain');}
   function qaWalk(q){let i=0;while(dist(p,q)>.001&&i++<240){const dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy),frac=Math.min(1,n/(p.speed*qaDt)),from={x:p.x,y:p.y};mx=dx/n*frac;my=dy/n*frac;qaFrame();if(LocationGeometry.firstBlock(map,from.x,from.y,p.x-from.x,p.y-from.y,12))throw Error('illegal walk');}mx=my=0;if(dist(p,q)>.001)throw Error('walk failed');}
   function qaReset(mode){main();map=2;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=700;mx=my=0;keys={};p.need=p.cool=1e9;p.inv=p.burst=0;p.regen=0;enemies=[];encounterPlan=sideQuest=sideSecret=null;spawnCD=nextBoss=999999;morbiusEncounterDone=true;spawn(false,60);qaE=enemies[0];qaE.speed=0;qaE.censerCD=0;qaHurt=[];qaPath=[];qaCasts=[];
    var found=false;var ux=W<H?0:1,uy=W<H?1:0;
    for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
     p.x=x;p.y=y;qaE.x=x-65*ux;qaE.y=y-65*uy;
     if(LocationGeometry.blocked(map,x,y,12)||LocationGeometry.blocked(map,qaE.x,qaE.y,12))continue;
     // Entire original full length and +25 cap walking segment must be open.
     if(LocationGeometry.firstBlock(map,qaE.x,qaE.y,177*ux,177*uy,15)||LocationGeometry.firstBlock(map,p.x,p.y,-30*uy,30*ux,12)||LocationGeometry.blocked(map,x+112*ux,y+112*uy,12))continue;
     if(ux&&W/2-12<=87||uy&&H/2-12<=87*.72)continue;
     found=true;
    }
    if(!found)throw Error('no open native lane W='+W);
    qaOrig={x:p.x,y:p.y};
    if(mode==='wall'){
     let foundWall=null;for(const w of LocationGeometry.query(2,-1000,-1000,1000,1000,true)){
      if(w.kind!=='villageFence'&&w.kind!=='plagueHouse')continue;
      for(const axis of [0,1]){const a=axis?{x:w.x-18,y:w.y+w.h/2}:{x:w.x+w.w/2,y:w.y-18},b=axis?{x:w.x+w.w+18,y:a.y}:{x:a.x,y:w.y+w.h+18},n=dist(a,b);
       if(n>VillageCenser.R.min&&n<VillageCenser.R.range&&!LocationGeometry.blocked(2,a.x,a.y,12)&&!LocationGeometry.blocked(2,b.x,b.y,12)&&LocationGeometry.firstBlock(2,a.x,a.y,b.x-a.x,b.y-a.y,0)){foundWall={a,b};break;}
      }if(foundWall)break;
     }if(!foundWall)throw Error('missing real Village cover');Object.assign(qaE,foundWall.a);Object.assign(p,foundWall.b);if(OrdinaryAim.reachable(qaE,p,VillageCenser.R.range))throw Error('cover not blocking');
    }
    qaFrame();
    qaPlan=VillageCenser.current();
   }
   function qaState(){let q=VillageCenser.active(),w=VillageCenser.current();return {p,enemies,time,anim,qaHurt,qaCasts,qaPath,cloud:q?{x:q.x,y:q.y,age:q.age}:null,warning:w?.left??0,save:JSON.stringify(save),economy:JSON.stringify({gold,kills,gems:gems.length}),rng:Math.random()};}
  `);
  for(const mode of modes){
   a.resetSeed();r(`qaReset(${JSON.stringify(mode)})`);
   const first=JSON.parse(a.capture(()=>r('VillageCenser.draw(qaE)')));
   let committed=[],moveMark=[],result,plan=null;
   if(mode==='wall'){
    A(!r('!!VillageCenser.current()'));A.deepEqual(first,[]);r('qaFrame()');
   }else{
    A(r('!!VillageCenser.current()'),'real ordinary cast');
    r('while(VillageCenser.current()?.left>.48)qaFrame();qaPlan=VillageCenser.current();var qaLockedBytes=JSON.stringify([qaPlan.origin,qaPlan.end]);');
    committed=JSON.parse(a.capture(()=>r('VillageCenser.draw(qaE)')));
    plan=JSON.parse(r('JSON.stringify({origin:qaPlan.origin,end:qaPlan.end,length:qaPlan.length,ux:qaPlan.ux,uy:qaPlan.uy,left:qaPlan.left,target:qaPlan.target})'));
    A(Math.abs(plan.length-140)<1e-8);
    for(const [stage,draw] of [['first',first],['committed',committed]]){
     A.equal(draw.filter(v=>v[0]==='fill').length,1);A.equal(draw.filter(v=>v[0]==='stroke').length,1);
     if(version==='candidate'){
      A.deepEqual(draw.filter(v=>v[0]==='arc'),[['arc',plan.length,0,20,Math.PI/2,-Math.PI/2,true],['arc',0,0,20,-Math.PI/2,Math.PI/2,true]]);
      A(draw.some(v=>v[0]==='scale'&&v[1]===1&&v[2]===.72));
      A.deepEqual(draw.filter(v=>v[0]==='lineTo'),[['lineTo',plan.length,20],['lineTo',0,-20]]);
      A.deepEqual(draw.filter(v=>v[0]==='setLineDash'),[['setLineDash',stage==='first'?[5,4]:[]]]);
     }else{
      A.equal(draw.filter(v=>v[0]==='arc').length,0,'old warning visibly ends flat');
      A.equal(draw.filter(v=>v[0]==='lineTo').length,3);A.deepEqual(draw.filter(v=>v[0]==='setLineDash'),[['setLineDash',[5,4]],['setLineDash',[]]]);
     }
    }

    if(mode==='freeze')r('qaE.frozen=2;qaFrame()');
    else{
     // The cap tests deliberately walk beyond the flat tip of the old
     // rectangle. At no point do they step through a wall or dash/invuln.
     if(mode==='end-cap'||mode==='end-clear')r(`qaWalk({x:qaPlan.end.x+qaPlan.ux*${mode==='end-cap'?14:25},y:qaPlan.end.y+qaPlan.uy*${mode==='end-cap'?14:25}})`);
     if(mode==='side-clear')r('qaWalk({x:qaOrig.x-qaPlan.uy*28,y:qaOrig.y+qaPlan.ux*28})');
     if(VillageCenserStillWarning())moveMark=JSON.parse(a.capture(()=>r('VillageCenser.draw(qaE)')));
     r('var bound=0;while((VillageCenser.current()||VillageCenser.active())&&bound++<240)qaFrame();if(bound>=240)throw Error("unfinished cloud");');
    }
   }
   function VillageCenserStillWarning(){return r('!!VillageCenser.current()')}
   A(!r('!!VillageCenser.current()||!!VillageCenser.active()'));
   result=JSON.parse(r('JSON.stringify(qaState())'));
   const hits=result.qaHurt.filter(v=>v.kind==='village-miasma'),expect=['on-lane','end-cap'].includes(mode);
   A.equal(hits.length>0,expect,mode+' accepted damage '+JSON.stringify(hits));
   if(mode==='end-cap'){
    A.equal(hits.length,1);const v=hits[0],along=(v.x-plan.end.x)*plan.ux+(v.y-plan.end.y)*plan.uy,dist=Math.hypot(v.x-plan.end.x,v.y-plan.end.y);A(along>13.99&&dist<20);
   }
   const row={view,hz,version,mode,plan,first,committed,moveMark,result};
   if(version==='baseline')old.set(mode,row);else if(before){const b=old.get(mode);A.deepEqual(result,b.result,mode+' native path/hit/RNG/save parity');A.deepEqual(plan,b.plan);A.deepEqual(first.filter(v=>v[0]==='fillText'||v[0]==='fillRect'),b.first.filter(v=>v[0]==='fillText'||v[0]==='fillRect'));A.deepEqual(committed.filter(v=>v[0]==='fillText'||v[0]==='fillRect'),b.committed.filter(v=>v[0]==='fillText'||v[0]==='fillRect'));}
   rows.push(row);
  }
 }
}
const summary=rows.map(({view,hz,version,mode,plan,result})=>({view,hz,version,mode,plan,player:[result.p.x,result.p.y],hits:result.qaHurt.filter(v=>v.kind==='village-miasma')}));
console.log(JSON.stringify({status:'PASS',rows:rows.length,pairs:before?rows.length/2:0,physicalIPhone:false,summary},null,2));
if(process.env.GB_CENSER_CAP_RAW)fs.writeFileSync(process.env.GB_CENSER_CAP_RAW,JSON.stringify(rows));
