const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2];if(!before)throw Error('Provide baseline');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,gold,kills,save,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y,type:e.type,dead:e.dead}))})');
function fatal(a){return JSON.parse(a.run('JSON.stringify(DeathReview.getReport().events[DeathReview.getReport().fatal])'));}
const entries=[
[0,0,'guardianForestSiege','ТЕРНОВАЯ ОСАДА · ПРОСВЕТ','открытый сектор'],
[1,8,'guardianCaveFall','КАМНЕПАД · ПРОХОД','короткие полосы'],
[2,10,'guardianVillageRift','КРОВАВЫЙ РАЗЛОМ · ФИКСАЦИЯ','обе отмеченные полосы'],
[3,21,'guardianSwampDive','ПОГРУЖЕНИЕ · ВСПЛЫТИЕ','место всплытия'],
[3,21,'guardianSwampPressure','ГОЛОД ТРЯСИНЫ · ПРОХОД','сухие островки'],
[4,25,'guardianFortressShutters','ПЕЧНЫЕ ЗАТВОРЫ · ПРОХОД','размеченную полосу'],
[4,25,'guardianFortressGates','ОГНЕННЫЕ ВОРОТА','незакрытый промежуток'],
[5,31,'guardianCathedralResonance','ОБРАТНОЕ ЭХО · ПРОСВЕТ','обратное эхо'],
[6,33,'guardianNecropolisMarch','ПОГРЕБАЛЬНЫЙ МАРШ · ПРОХОД','цепочки плит'],
[7,38,'guardianAbyssJudgment','ПРИГОВОР · ЛУЧ','каменная колонна'],
[7,38,'guardianAbyssRift','РАЗЛОМ ТЕНИ · ПРОСВЕТ','после фиксации']];
for(const view of [[390,844],[844,390]]){
 const a=load(root,view),b=load(before,view),tips=new Set();
 // Actual final guardian Judgment Echo: both beats are real, and the fatal
 // report must use the actual final guardian special kind, not its name alone.
 for(const app of [a,b]){app.resetSeed();app.run(`main();hero=1;map=7;level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.hp=p.max=2000;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:135,y:0,phase:3,hp:g.max*.2,attack:0,guardianAttackSerial:1});updateEnemies(.016);while(!g.abyssJudgment.locked)updateEnemies(.04);p.hp=1;p.relic=null;p.wardRank=0;p.inv=0;while(p.hp>0&&(g.warn>0||g.specialActive>0))updateEnemies(.04);if(p.hp<=0&&state!=='over')finish(false)`);A.equal(app.run('state'),'over');}
 A.equal(state(a),state(b));const e=fatal(a),old=fatal(b);A.equal(e.attack,'ПРИГОВОР · ЭХО');A.match(e.tip,/второй идёт перпендикулярно/);A.match(e.tip,/разлом в полу/);A.equal(e.amount,old.amount);
 // Exact metadata fixtures for the other genuinely implemented specialKinds.
 for(const [map,type,kind,name,fragment] of entries){
  for(const app of [a,b]){app.resetSeed();app.run(`main();hero=1;map=${map};level=0;save.campaign.unlocked.fill(true);start();p.hp=1;p.inv=0;p.wardRank=0;p.relic=null;time=20;takeDamage(200,{sourceType:${type},sourceBig:true,kind:"boss-special",sourceBoss:{finalGuardian:true,specialKind:${JSON.stringify(kind)},specialName:${JSON.stringify(name)},warnMax:1.2},x:p.x,y:p.y});if(p.hp<=0&&state!=='over')finish(false)`);}
  A.equal(state(a),state(b));const q=fatal(a);A.equal(q.attack,name);A(q.tip.toLowerCase().includes(fragment.toLowerCase()),q.tip);A.match(q.tip,/не доказывает/);tips.add(q.tip);
 }
 A.equal(tips.size,entries.length);
 a.run(`main();hero=1;map=7;start();p.hp=1;p.inv=0;p.relic=null;p.wardRank=0;time=20;takeDamage(200,{sourceType:38,sourceBig:true,kind:"boss-special",sourceBoss:{finalGuardian:false,specialKind:"guardianAbyssJudgment",specialName:"ПРИГОВОР · ЭХО",warnMax:1.2},x:p.x,y:p.y});if(p.hp<=0&&state!=="over")finish(false)`);
 A.doesNotMatch(fatal(a).tip,/перпендикулярно|каменная колонна/i);
 console.log('PASS actual fatal Judgment Echo, 11 final-only recorded patterns, identical game state and old damage',view);
}
