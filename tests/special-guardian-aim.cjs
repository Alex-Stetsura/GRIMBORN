const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
function appFor(land,view=[390,844],hz=60){
 const a=load(root,view),r=a.run;a.resetSeed();r(`main();save.campaign.unlocked.fill(true);hero=0;map=${land};level=0;startNormalRun(false);encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;p.hp=p.max=3000;p.need=p.cool=1e9;p.crit=0;var before=JSON.stringify(save);time=1799.99;update(.04);var g=guardianRun.enemy,dt=1/${hz};var castTrace=[];GameEvents.on("boss:warn",e=>{if(e===g)castTrace.push({phase:e.phase,kind:e.specialKind,serial:e.guardianAttackSerial});});function step(){update(dt)}
 function legal(v){const ar=GuardianArena.snapshot();return Math.hypot(v.x-ar.x,v.y-ar.y)<=ar.radius-20&&!LocationGeometry.blocked(map,v.x,v.y,12);}
 function pointIn(z){if(z.shape==="disc")return{x:z.x,y:z.y};if(z.shape==="strip")return{x:z.x+Math.cos(z.a)*z.len*.5,y:z.y+Math.sin(z.a)*z.len*.5};return{x:z.x+Math.cos(z.a)*(z.r-z.w*.5),y:z.y+Math.sin(z.a)*(z.r-z.w*.5)};}
 function stayClear(){
  if(!g.specialZones?.length)return;
  if(legal(p)&&!g.specialZones.some(z=>insideBossZone(z,p.x,p.y)))return;
  let ar=GuardianArena.snapshot(),pts=[];
  for(let dist of [35,70,105,145,185,240,290,360])for(let i=0;i<32;i++){let b=i*Math.PI/16;let v={x:ar.x+Math.cos(b)*dist,y:ar.y+Math.sin(b)*dist};if(legal(v)&&!g.specialZones.some(z=>insideBossZone(z,v.x,v.y))&&Math.hypot(g.x-v.x,g.y-v.y)>38)pts.push(v);}
  if(!pts.length)throw Error("no legal test clear point");pts.sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y));Object.assign(p,pts[0]);
 }
 function moveInside(){
  const z=g.specialZones.find(v=>legal(pointIn(v)));if(!z)return false;Object.assign(p,pointIn(z));return true;
 }
 function cast(mode="clear"){
  let n=0;while(g.warn<=0&&g.specialActive<=0&&n++<1000){if(Math.hypot(g.x-p.x,g.y-p.y)>245){const v=LocationGeometry.free(map,g.x+85,g.y+70,12);if(legal(v))Object.assign(p,v);}if(map===7&&Math.hypot(g.x-p.x,g.y-p.y)<85){for(let i=0;i<16;i++){const ang=i*Math.PI/8,v={x:g.x+Math.cos(ang)*130,y:g.y+Math.sin(ang)*130};if(legal(v)&&!LocationGeometry.firstBlock(map,g.x,g.y,v.x-g.x,v.y-g.y,0)){Object.assign(p,v);break;}}}step();}
  if(n>=1000)throw Error("no actual warning");
  const phase=g.phase,serial=g.guardianAttackSerial,startWarn=g.warn,kindAtStart=g.specialKind;let contactAttempt=false,tracked=0,locked=0,lockGeometry=g.abyssJudgment&&!g.abyssJudgment.locked?null:geometry();
  function geometry(){return JSON.stringify(g.specialZones.map(({fired,...q})=>q));}
  const priorHp=p.hp;let beforeAim=g.specialAngle;
  while(g.warn>0&&n++<1300){
   if(mode==="clear")stayClear();else {if(moveInside())contactAttempt=true;if(mode==="shield")p.inv=999;}
   let pre=geometry(),wasLocked=!g.abyssJudgment||g.abyssJudgment.locked;step();
   if(g.abyssJudgment){if(Math.abs(Math.atan2(Math.sin(g.specialAngle-g.abyssJudgment.angle),Math.cos(g.specialAngle-g.abyssJudgment.angle)))>1e-8)throw Error("body and judgment disagree");if(!wasLocked&&pre!==geometry())tracked++;}
   if(wasLocked){if(lockGeometry!==geometry())throw Error("retargeted committed guardian "+map+" "+kindAtStart);locked++;}
   else if(g.abyssJudgment.locked)lockGeometry=geometry();
  }
  while(g.specialActive>0&&n++<1700&&state==="play"){
   if(mode==="clear")stayClear();else {
    const next=Math.min(g.specialDuration,g.specialElapsed+dt),actual=g.specialZones.filter(z=>z.t<=next&&z.t+z.d>=g.specialElapsed);
    const z=actual.find(v=>legal(pointIn(v)));if(z){Object.assign(p,pointIn(z));contactAttempt=true;}if(mode==="shield")p.inv=999;
   }step();if(lockGeometry!==geometry())throw Error("retargeted active guardian "+map+" "+kindAtStart);
  }
  if(n>=1700)throw Error("actual cast did not finish");
  const kind=g.specialKind==="guardianCathedralResonance"&&g.cathedralResonance?.reverse?"guardianCathedralResonanceReverse":g.specialKind;
  return {phase,kind,serial,startWarn,tracked,locked,damage:priorHp-p.hp,hit:g.specialHit,contactAttempt,completed:g.specialActive===0&&g.specialElapsed>=g.specialDuration};
 }
 function phaseTo(target){const want=target===2?.55:.25;hit(g,Math.max(1,g.hp-g.max*want),"normal",{terrainDamage:true});while(g.phase<target)step();}
 `);assert(r('state==="play"&&g===guardianRun.enemy&&g.finalGuardian&&GuardianArena.active()'));return {a,r};
}
const all=[],counts={};for(let m=0;m<8;m++){
 const hz=(m+Number(process.env.GB_ALT_HZ||0))%2?22:60;const {r}=appFor(m,[m%2?844:390,m%2?390:844],hz);const rows=[];
 for(let ph=1;ph<=3;ph++){
  if(ph>1)r(`phaseTo(${ph})`);
  for(let i=0;i<4;i++){const c=JSON.parse(r(`JSON.stringify(cast("${i<2?'clear':'hit'}"))`));assert(c.completed&&c.phase===ph,"actual completed");if(i<2)assert(!c.hit,"false hit outside actual geometry "+JSON.stringify(c));else if(c.kind!=="guardianNecropolisRitual")assert(c.hit&&c.contactAttempt,"standing contact not registered "+JSON.stringify(c));rows.push(c);const k=c.kind;counts[k]=(counts[k]||0)+1;}
 }
 all.push({map:m,hz,rows});
}
console.log(JSON.stringify({counts,all},null,2));
