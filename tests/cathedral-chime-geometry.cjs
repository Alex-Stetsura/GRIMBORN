const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",h+";return load;")(require,__dirname),r=load(root).run;
const result=JSON.parse(r(`JSON.stringify((()=>{let accepted=0,rejected=0,unsafe=[],centers=0,standing=0,perHero=[];
 for(let id=0;id<heroes.length;id++){
  hero=id;map=5;level=0;start();const s=RouteChoices.current.cathedral,ar={...s.origin,radius:470},stats={id,name:heroes[id][0],speed:p.speed,accepted:0,rejected:0};
  for(let i=0;i<3;i++)for(let j=-1;j<16;j++){
   const pt=s.stations[i],rad=j<0?0:23,target={x:pt.x+rad*Math.cos(j*Math.PI/8),y:pt.y+rad*Math.sin(j*Math.PI/8),speed:p.speed};
   if(LocationGeometry.blocked(5,target.x,target.y,12))continue;
   const phase=i+1,serial=phase===3?3:1,duration=Math.max(...GuardianRules.attack("guardianCathedral",phase,s.origin,target,serial).map(z=>z.t+z.d)),warning=1.30-i*.04;
   const wave=cathedralWavePlan(s.origin.x,s.origin.y,phase,serial,duration,target,ar);
   if(!wave){rejected++;stats.rejected++;if(j<0)unsafe.push({id,i,j,reason:"center rejected"});continue;}
   accepted++;stats.accepted++;if(j<0)centers++;
   if(wave.zones.some(z=>insideBossZone(z,target.x,target.y)))standing++;
   const r0=Math.hypot(target.x-s.origin.x,target.y-s.origin.y),entry={x:s.origin.x+Math.cos(wave.direction)*clamp(r0,66,210),y:s.origin.y+Math.sin(wave.direction)*clamp(r0,66,210)};
   const body={x:target.x,y:target.y};let elapsed=0,hit=false;
   for(let frame=0;frame<100&&elapsed<warning+duration;frame++){
    const dt=1/22,step=Math.min(dist(body,entry),p.speed*dt),len=dist(body,entry);
    if(len>1e-8)LocationGeometry.move(5,body,(entry.x-body.x)/len*step,(entry.y-body.y)/len*step,12);
    const from=Math.max(0,elapsed-warning),to=Math.min(duration,elapsed+dt-warning);elapsed+=dt;
    if(to>=0&&wave.zones.some(z=>z.t<=to&&z.t+z.d>=from&&insideBossZone(z,body.x,body.y)))hit=true;
   }
   if(hit)unsafe.push({id,i,j,reason:"hit on actual direct safe entry",speed:p.speed});
  }
  perHero.push(stats);
 }
 return {accepted,rejected,centers,standing,unsafe,perHero};})())`));
console.log(JSON.stringify(result,null,2));
assert(result.centers===result.perHero.length*3&&result.accepted>300&&result.standing>100&&result.unsafe.length===0);
if(process.argv[2]){
 const old=load(process.argv[2]).run,current=load(root).run;
 const sig=(t,center,dir,phase,serial)=>t(`main();hero=0;map=5;level=0;start();spawnCD=nextBoss=9999;enemies=[];p.x=${center[0]};p.y=${center[1]};p.dx=1;p.dy=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,LocationGeometry.free(5,p.x+Math.cos(${dir})*135,p.y+Math.sin(${dir})*135,24));g.phase=${phase};g.guardianAttackSerial=${serial};beginGuardianWarning(g);JSON.stringify({kind:g.specialKind,name:g.specialName,zones:g.specialZones,wave:g.cathedralResonance,damage:g.specialDamage,duration:g.specialDuration,warn:g.warn,angle:g.specialAngle});`);
 let signatures=0;
 for(const center of [[0,0],[-400,420],[400,460],[-410,1080]])for(const dir of [0,.5*Math.PI,Math.PI,1.5*Math.PI])for(let phase=1;phase<=3;phase++)for(let serial=0;serial<4;serial++){
  assert.equal(sig(current,center,dir,phase,serial),sig(old,center,dir,phase,serial));signatures++;
 }
 console.log("Exact old .55 native Cathedral guardian warning zones, safe gap, reverse order, fallback, damage and duration:",signatures);
}
