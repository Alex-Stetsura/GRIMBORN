const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2];if(!before)throw Error('Provide baseline');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,gold,kills,save,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y,type:e.type,dead:e.dead}))})');
function fatal(a){return JSON.parse(a.run('JSON.stringify(DeathReview.getReport().events[DeathReview.getReport().fatal])'));}
for(const view of [[390,844],[844,390]]){
 const old=load(before,view),now=load(root,view);
 for(const hz of [22,60]){
  const dt=1/hz;
  for(const a of [old,now]){
   a.resetSeed();a.run(`main();map=6;hero=1;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});encounterPlan=null;time=400;p.hp=1;p.need=1e9;p.cool=1e9;p.inv=0;p.wardRank=0;p.relic=null;mx=my=0;keys={};enemies=[];resetNightHazards();spawn(false,33);var guard=enemies[0];Object.assign(guard,{x:112,y:0,nightCD:0,shootCD:0});p.x=p.y=0;var dt=${dt};var tick=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt)};for(let i=0;i<${hz}*3&&p.hp>0;i++)tick();if(p.hp<=0&&state!=='over')finish(false);`);A.equal(a.run('state'),'over');
  }
  A.equal(state(old),state(now));const o=fatal(old),n=fatal(now);A.equal(n.kind,'night-tombSlab');A.equal(n.kindLabel,'Погребальная плита');A.match(n.tip,/боковую границу/);A.match(n.tip,/не доказывает/);for(const k of ['at','amount','hpBefore','hp','sx','sy','kind','sourceType'])A.deepEqual(o[k],n[k]);
 }
 // Verify every known ordinary warning name and distinct advice without
 // introducing additional hits into active play. Controlled exact source
 // fixtures use actual takeDamage/finish and the real report renderer.
 const names={'night-mudLunge':'Грязевой рывок','night-bogSnare':'Трясинная ловушка','night-toadSpit':'Ядовитый плевок','night-shieldRush':'Щитовой наскок','night-siegeBolt':'Осадный болт','night-emberLine':'Огненная цепь','night-silentProcession':'Мёртвая процессия','night-choirDive':'Пикирование хора','night-glassFan':'Витражный веер','night-tombSlab':'Погребальная плита','night-chariotCharge':'Таран колесницы','night-scarabSwarm':'Рой скарабеев','night-voidFissure':'Разлом Бездны','night-voidGaze':'Взгляд Бездны','night-shadowLunge':'Рывок тени'},tips=new Set(),types=[21,22,23,25,26,27,29,30,31,33,34,35,37,38,39];let typeIndex=0;
 for(const [kind,name] of Object.entries(names)){
  const type=types[typeIndex++];now.run(`main();map=6;hero=1;start();p.hp=1;p.inv=0;p.relic=null;p.wardRank=0;time=20;takeDamage(200,{sourceType:${type},kind:${JSON.stringify(kind)},x:p.x,y:p.y});if(p.hp<=0&&state!=='over')finish(false)`);
  const n=fatal(now);A.equal(n.sourceType,type);A.equal(n.kindLabel,name);A.equal(n.mode,'warning');A.match(n.tip,/не доказывает/);tips.add(n.tip);
 }
 A.equal(tips.size,15);
 // Legal primary-focus toggle then actual contact through updateEnemies.
 now.run(`main();map=6;hero=1;level=0;save.campaign.unlocked.fill(true);start();time=180;enemies=[];spawn(true);var g=enemies.find(e=>e.big);if(!g)throw Error('No recurring boss');pause();pauseTab("build");if(!RecurringPrimaryFocus.toggle(true))throw Error("Focus toggle rejected");resume();p.hp=1;p.inv=0;p.relic=null;p.wardRank=0;g.x=p.x+1;g.y=p.y;for(let i=0;i<15&&p.hp>0;i++){time+=.04;updateEnemies(.04);}if(p.hp<=0&&state!=="over")finish(false)`);
 const foc=fatal(now);A.equal(foc.kind,'contact');A.match(foc.tip,/был включён приоритет босса/);
 // Controlled end-of-run build states; verify real recipe API and exact
 // snapshot values, no newly granted ranks, no save mutation by report.
 for(const ready of [false,true]){
  now.run(`main();map=6;hero=1;start();p.multi=6;p.projectileSpeed=${ready?225:195};p.hp=1;p.inv=0;p.relic=null;p.wardRank=0;time=20;takeDamage(200,{sourceType:33,kind:'contact',x:p.x,y:p.y});if(p.hp<=0&&state!=='over')finish(false)`);
  const b=JSON.parse(now.run('JSON.stringify(DeathReview.getReport().build)'));A.equal(b.ready,ready);A.equal(b.name,'Тайная очередь');A.equal(b.label,'Ускоренные снаряды');A.equal(+b.need,224);const beforeState=state(now);now.run('showDeathReview();DeathReview.select(DeathReview.getReport().fatal)');A.match(now.get('panel').innerHTML,/СБОРКА · 0\/5 ЭВОЛЮЦИЙ/);A.match(now.get('panel').innerHTML,ready?/Рецепт уже был готов/:/осталось условие/);A.match(now.get('panel').innerHTML,/не причина гибели/);A.equal(state(now),beforeState);A.equal(now.run('evolutionCount(p)'),0);
 }
 // Challenge and unknown deaths must not surface ordinary-run recipe advice.
 now.run('main();map=6;hero=1;save.challengeUnlocked=true;chosenChallenge="dash";start();p.multi=6;p.projectileSpeed=195;p.hp=1;p.inv=0;p.relic=null;p.wardRank=0;time=20;takeDamage(200,{sourceType:33,kind:"contact"});if(p.hp<=0&&state!=="over")finish(false)');A.equal(now.run('DeathReview.getReport().build'),null);
 now.run('main();map=6;hero=1;start();p.hp=0;finish(false)');A.equal(now.run('DeathReview.getReport().fatal'),-1);A.equal(now.run('DeathReview.getReport().build'),null);
 console.log('PASS actual slab and boss contact, 15 distinct recorded warning tips, real recipe snapshot, unknown cause, identical game state',view);
}
