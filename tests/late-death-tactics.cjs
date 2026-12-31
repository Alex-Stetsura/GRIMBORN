const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,".."),before=process.argv[2];A(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",raw+";return load;")(require,__dirname);
const rows=[[45,"reed-emerge","круг"],[59,"rift-shard","второго разлома"],[58,"prisoner-lunge","панциря"],[55,"mire-brood","Две личинки"],[56,"forge-pendulum","дуги"],[47,"fortress-chain","концов"],[50,"organ-pulse","безопасный сектор"],[52,"sand-rewind","исходной точке"],[53,"abyss-cross-step","два рывка"],[43,"village-bone-roll","Связка костей"],[60,"village-miasma","Облако"],[49,"ranged","витраж"],[54,"abyss-seeker","тёмное поле"]];
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,gold,kills,save,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y,type:e.type,dead:e.dead}))})');
function fatal(a){return JSON.parse(a.run('JSON.stringify(DeathReview.getReport().events[DeathReview.getReport().fatal])'));}
for(const view of [[390,844],[844,390]]){
 const old=load(before,view),now=load(root,view),tips=new Set();
 for(const [type,kind,word] of rows){
  for(const a of [old,now]){a.resetSeed();a.run(`main();map=7;hero=1;save.campaign.unlocked.fill(true);start({cinematic:false});p.hp=1;p.inv=0;p.relic=null;p.wardRank=0;time=20;takeDamage(200,{sourceType:${type},kind:${JSON.stringify(kind)},x:p.x,y:p.y});if(p.hp<=0&&state!=="over")finish(false)`);}
  const x=fatal(old),y=fatal(now);A(y.tip.includes(word),kind);A.notEqual(y.tip,x.tip);tips.add(y.tip);delete x.tip;delete y.tip;A.deepEqual(x,y);A.equal(state(old),state(now));
 }
 A.equal(tips.size,rows.length);
 // Actual moving shadow, full warning and both legs from ordinary engine.
 for(const hz of [22,60]){
  for(const a of [old,now]){
   a.resetSeed();const dt=1/hz;
   a.run(`main();map=7;hero=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=300;p.x=0;p.y=0;p.dx=1;p.dy=0;p.hp=p.max=1000;p.inv=0;p.burst=0;p.need=p.cool=1e9;enemies=[];gems=[];spawnCD=nextBoss=9999;spawn(false,53);var e=enemies.at(-1);Object.assign(e,{x:-80,y:-30,lateCD:0,frozen:0,damage:10,attackAnim:0});var tick=()=>{time+=${dt};p.inv=Math.max(0,p.inv-${dt});updateEnemies(${dt})};for(let i=0;i<${Math.ceil(hz*.28)};i++)tick();for(let i=0;i<${Math.ceil(hz*.6)}&&!(e.lateWarn>0);i++){p.x+=65/${hz};tick();}while(e.lateWarn>.48){p.x+=65/${hz};tick();}var cross=e.lateCross;if(!cross)throw Error("actual shadow warn missing");p.x=(cross.points[0].x+cross.points[1].x)/2;p.y=(cross.points[0].y+cross.points[1].y)/2;p.hp=1;p.inv=0;for(let i=0;i<${hz*4}&&e.lateCross&&p.hp>0;i++)tick();if(p.hp<=0&&state!=="over")finish(false)`);
   A(a.run("cross.hit&&state==='over'"));
  }
  const x=fatal(old),y=fatal(now);A.equal(y.kind,"abyss-cross-step");A.match(y.tip,/два рывка/);delete x.tip;delete y.tip;A.deepEqual(x,y);A.equal(state(old),state(now));console.log("PASS real moving shadow lethal",view.join("x"),hz);
 }
 console.log("PASS 13 distinct late lessons, exact damage/state",view.join("x"));
}
