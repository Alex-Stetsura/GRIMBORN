const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),before=process.argv[2];A(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",raw+";return load;")(require,__dirname);
for(const view of [[390,844],[844,390]])for(const variant of ["alive","hidden","dead","guardian","guardian-hidden"]){
 const vals=[];
 for(const dir of [before,root]){
  const a=load(dir,view),r=a.run;
  r(`main();map=7;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=${variant.startsWith("guardian")?1800:180};enemies=[];p.x=p.y=0;spawnCD=nextBoss=9999;p.need=p.cool=1e9;
  var g=${variant.startsWith("guardian")?"spawnFinalGuardian()":"(spawn(true),enemies.find(e=>e.big))"};if(!g)throw Error("actual boss missing");
  Object.assign(g,{x:65,y:0,attack:999,shootCD:999,nightCD:999});pause();pauseTab("build");
  if(!${variant.startsWith("guardian")?"GuardianPrimaryFocus":"RecurringPrimaryFocus"}.toggle(true))throw Error("real focus selection failed");resume();
  if("${variant}"==="dead"){hit(g,1e9);if(!g.dead)throw Error("boss survived fixture");}
  if("${variant}".includes("hidden"))g.x=p.x+1000;
  spawn(false,37);var e=enemies.find(e=>!e.big&&!e.dead);if(!e)throw Error("actual ordinary enemy missing");Object.assign(e,{x:p.x+1,y:p.y,nightCD:999,shootCD:999});p.hp=1;p.inv=0;p.relic=null;p.wardRank=0;
  for(let i=0;i<15&&p.hp>0;i++){time+=.04;updateEnemies(.04);}if(p.hp<=0&&state!=="over")finish(false)`);
  A.equal(r("state"),"over");const report=JSON.parse(r("JSON.stringify(DeathReview.getReport().events[DeathReview.getReport().fatal])"));A.equal(report.kind,"contact");A.equal(report.sourceType,37);
  const tip=report.tip;delete report.tip;vals.push({tip,report,state:r("JSON.stringify({p,time,map,hero,state,gold,kills,save,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y,type:e.type,dead:e.dead}))})")});
 }
 const [old,now]=vals;A.match(old.tip,/был включён приоритет босса/);
 if(variant==="alive"||variant==="guardian")A.equal(now.tip,old.tip);else{A.doesNotMatch(now.tip,/приоритет босса/);A.match(now.tip,/Контактный урон/);}
 A.deepEqual(now.report,old.report);A.equal(now.state,old.state);console.log("PASS",view.join("x"),variant,now.tip);
}
