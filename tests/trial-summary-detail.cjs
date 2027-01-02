/* Actual index runtime, real menu actions/finish path, controlled time and HP
   fixtures. This is native source/DOM markup coverage, not a full earned run
   or physical phone test. Replaces only the two isolated candidate sources.
   Installed: node tests/trial-summary-detail.cjs
   Frozen paired: --root <baseline> --source-dir <candidate src> --compare */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const args=process.argv.slice(2),read=id=>args.includes(id)?args[args.indexOf(id)+1]:null;
const root=path.resolve(read('--root')||path.join(__dirname,'..')),source=read('--source-dir'),compare=args.includes('--compare');
const oldH=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const SAVE='grimborn_3d_solo_save_v1',rows=[];
function make(view,candidate){
 let h=oldH.replace('let capture=false;','let capture=false,failWrite=false,writes=0;')
 .replace('setItem:(k,v)=>storage.set(k,v)','setItem:(k,v)=>{if(k==="grimborn_3d_solo_save_v1"){writes++;if(failWrite)throw Error("QuotaExceededError");}storage.set(k,v)}')
 .replace("run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);",
  "run(src?fs.readFileSync("+JSON.stringify(candidate?source:null)+"&&['src/challenges.js','src/ui.js'].includes(src[1].split('?')[0])?path.join("+JSON.stringify(candidate?source:null)+",path.basename(src[1].split('?')[0])):path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);")
 .replace('return {run,get,storage,events,frames,resetSeed()','return {run,get,storage,events,frames,seed(){return seed},writeFail(v){failWrite=v},writes(){return writes},resetSeed()');
 return new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'))(root,view);
}
const block=/<p class="gold">ИСПЫТАНИЕ (?:НЕ )?ПРОЙДЕНО[\s\S]*?<\/p>/;
const snapshot='JSON.stringify({save,state,time,hero,map,level,hp:p.hp,max:p.max,guardian:guardianRun.defeated,kills,gold,reward:p.challenge?.reward,trial:p.challenge?{id:p.challenge.id,completed:p.challenge.completed,failed:p.challenge.failed,dashes:p.challenge.dashes,bossWaves:p.challenge.bossWaves,ordinaryKills:p.challenge.ordinaryKills,waveTimes:p.challenge.waveTimes,synergies:[...p.challenge.synergies],lowSeconds:p.challenge.lowSeconds,echo:p.challenge.echo}:null,report:RunAnalytics.getReport(),saveWriteFailed,saveReadState})';
for(const view of [[390,844],[844,390]]){
 const fresh=make(view,true),old=compare?make(view,false):null,apps=old?[old,fresh]:[fresh],r=s=>fresh.run(s);
 const both=s=>apps.forEach(a=>a.run(s)),same=()=>{if(old){A.equal(r(snapshot),old.run(snapshot),'exact gameplay, analytics and save state');A.equal(fresh.storage.get(SAVE),old.storage.get(SAVE),'persistent bytes exact');A.equal(fresh.seed(),old.seed(),'RNG exact');A.equal(fresh.writes(),old.writes(),'write count exact');}};
 const menu=a=>a.get('panel').innerHTML;
 function act(pattern){
  for(const a of apps){const hit=[...menu(a).matchAll(/<button\b[^>]*onclick="([^"]+)"[^>]*>/g)].find(m=>pattern.test(m[0]));A(hit,'actual menu button '+pattern);a.run(hit[1]);}
 }
 both('enterOpening();save.challengeUnlocked=true;store();');
 function start(id){
  both('main();map=0;level=1;hero=0;openChallenges()');
  A(menu(fresh).includes('trialBegin(\''+id+'\')'));
  if(old)A.equal(menu(fresh),menu(old),'trial selection exact');
  act(new RegExp("trialBegin\\('"+id+"'\\)"));
  if(r('state')==='intro')both('skipRunIntroduction()');
  A(r('state==="play"&&p.challenge.id==="'+id+'"&&time===0'));
  if(old)A.equal(r('trialStatus()'),old.run('trialStatus()'),'live trial status unchanged');
  same();
 }
 function guardian(){
  both('time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);');
  A(r('guardianRun.defeated&&guardianRun.enemy.dead&&guardianRun.enemy.killOwnerId==="solo"'),'real Guardian death and required parts');
 }
 function win(){guardian();both('completeGuardianVictory()');A(r('state==="over"'));}
 function exit(){
  both('pause()');
  const found=/onclick="finish\(false\)"/.test(menu(fresh));
  if(found)act(/onclick="finish\(false\)"/);else both('finish(false)');
  A(r('state==="over"&&p.hp>0'));
 }
 function death(){both('p.inv=0;takeDamage(1e6,{sourceTitle:"ПРОВЕРКА",kind:"contact",x:p.x,y:p.y});update(.04)');
  A(r('state==="over"&&p.hp<=0'));}
 function dashes(n){both('for(let i=0;i<'+n+';i++){p.dash=0;dash();}');A.equal(r('p.challenge.dashes'),Math.min(100,n));}
 function waves(n){both('for(let i=1;i<='+n+';i++){time=i*180+30;spawn(true);hit(boss,1e9);challengeUpdate();}');}
 function mobs(n){both('time=599;for(let i=0;i<'+n+';i++){spawn();let e=enemies.at(-1);hit(e,1e9);if(!e.dead)throw Error("actual ordinary kill failed");}challengeUpdate()');A.equal(r('p.challenge.ordinaryKills'),n);}
 function forge(n){both('time=500;p.spear=5;p.ritualRank=3;if(!evolveRunWeapon("spear"))throw Error("evolution not accepted");'+(n>1?'p.ice=5;p.giantRank=3;if(!evolveRunWeapon("ice"))throw Error("second evolution not accepted")':''));
  A.equal(r('p.challenge.synergies.size'),n);}
 function low(sec){
  // Controlled HP below threshold; the real time-accounting update grants the receipt.
  both('p.hp=p.max*.34;for(let i=0;i<'+sec*10+';i++){time+=.1;challengeUpdate();}');
  A(Math.abs(r('p.challenge.lowSeconds')-sec)<.001);
 }
 function result(label,expected,{completed=false,reward=null,unchanged=false}={}){
  const summary=menu(fresh),actual=summary.match(block)?.[0]||null;A.equal(r('RunAnalytics.getSummary()'),summary,'actual result cached');same();
  if(unchanged){if(old)A.equal(summary,menu(old),'out-of-scope result exact');}
  else{
   A(actual,'trial receipt in native result');
   A(actual.includes(completed?'ИСПЫТАНИЕ ПРОЙДЕНО':'ИСПЫТАНИЕ НЕ ПРОЙДЕНО'),label+' settlement outcome');
   A.equal(r('p.challenge.completed'),completed);
   A.equal(r('p.challenge.reward'),reward);
   for(const check of expected)A(actual.includes(check),label+' missing '+check+' actual='+actual);
   if(old){let before=menu(old);A(block.test(before));A.equal(summary.replace(block,'[TRIAL]'),before.replace(block,'[TRIAL]'),'only trial paragraph changed');}
  }
  // Existing analytics/back result keeps exactly the receipt; no state or RNG
  // changes from the read-only text. This also proves there are no new rewards.
  const pre=r(snapshot),preRng=fresh.seed(),preWrites=fresh.writes();
  both('showRunAnalytics();backRunSummary()');
  A.equal(menu(fresh),summary);A.equal(r(snapshot),pre);A.equal(fresh.seed(),preRng);A.equal(fresh.writes(),preWrites);same();
  rows.push({view,label,receipt:actual,old:old?menu(old).match(block)?.[0]||null:undefined,onlyReceiptChanged:!unchanged,paired:!!old,completed,reward});
 }
 start('dash');dashes(99);win();result('dash-99-guardian',['Сотня шагов сквозь смерть','Рывки: 99/100 · не хватает 1','Хранитель побеждён.']);A(!r('save.challengeHeroes[4]'));
 start('dash');dashes(100);death();result('dash-100-dead',['Рывки: 100/100','Хранитель не побеждён. Герой погиб.']);A(!r('save.challengeHeroes[4]'));
 start('dash');dashes(100);apps.forEach(a=>a.writeFail(true));win();result('dash-new-unsaved',['Рывки: 100/100','Хранитель побеждён.','Награда получена в этой сессии, сохранение не подтверждено.'],{completed:true,reward:'Берсерк'});
 A(!JSON.parse(fresh.storage.get(SAVE)).challengeHeroes[4]);apps.forEach(a=>a.writeFail(false));both('retryProfileSave()');A(JSON.parse(fresh.storage.get(SAVE)).challengeHeroes[4]);same();
 start('dash');dashes(100);win();result('dash-repeat',['Рывки: 100/100','Награда уже открыта. Повторная награда не начисляется.'],{completed:true});
 start('solo');waves(8);guardian();A(!r('completeGuardianVictory()'));if(old)A(!old.run('completeGuardianVictory()'));exit();result('solo-8-final-exit',['Волновые боссы: 8/9','условие одного оружия соблюдено','Хранитель побеждён, финальная победа не засчитана. Выход из забега.']);A(!r('save.challengeHeroes[5]'));
 start('solo');both('p.fire=1;challengeUpdate()');A(r('p.challenge.failed'));win();result('solo-violation',['условие одного оружия нарушено','Хранитель побеждён.']);A(!r('save.challengeHeroes[5]'));
 start('solo');waves(9);win();result('solo-new',['Волновые боссы: 9/9','условие одного оружия соблюдено','Хранитель побеждён.'],{completed:true,reward:'Проклятый рыцарь'});
 start('noheal');both('p.hp-=10;var loweredHP=p.hp;p.hp+=20;');A(r('p.hp===loweredHP'));death();result('noheal-dead',['Обет: лечение и воскрешения запрещены','Хранитель не побеждён. Герой погиб.']);A(!r('save.challengeHeroes[6]'));
 start('noheal');both('p.hp-=10;var loweredHP=p.hp;p.hp+=20;');A(r('p.hp===loweredHP'));win();result('noheal-new',['Обет: лечение и воскрешения запрещены','Хранитель побеждён.'],{completed:true,reward:'Ведьма'});
 start('swiftWaves');waves(1);both('time=541;challengeUpdate();spawn(true);hit(boss,1e9);');A(r('p.challenge.failed&&Object.keys(p.challenge.waveTimes).length===1'));win();result('swift-missed-wave2',['Волновые боссы в срок: 1/3','первый незасчитанный срок: 09:00 (волна 2)','Хранитель побеждён.']);
 start('swiftWaves');waves(3);win();result('swift-new',['Волновые боссы в срок: 3/3','Хранитель побеждён.'],{completed:true,reward:'Часы палача'});
 start('hunterCount');mobs(149);both('time=601;challengeUpdate();spawn();hit(enemies.at(-1),1e9);');A(r('p.challenge.failed&&p.challenge.ordinaryKills===149'));win();result('hunt-missed',['Обычные враги: 149/150 · до 10:00 (срок истёк)','Хранитель побеждён.']);
 start('hunterCount');mobs(150);win();result('hunt-new',['Обычные враги: 150/150 · до 10:00','Хранитель побеждён.'],{completed:true,reward:'Осколок охотника'});
 start('forge');forge(1);both('time=1200.01;challengeUpdate()');A(r('p.challenge.failed'));win();result('forge-missed',['Разные эволюции: 1/2 · до 20:00 (срок истёк)','Хранитель побеждён.']);
 start('forge');forge(2);win();result('forge-new',['Разные эволюции: 2/2 · до 20:00','Хранитель побеждён.'],{completed:true,reward:'Печать кузницы'});
 start('brink');low(20);both('time=901;challengeUpdate()');A(r('p.challenge.failed'));win();result('brink-missed',['HP ниже 35%: 20/45 с · до 15:00 (срок истёк)','Хранитель побеждён.']);
 start('brink');low(45);win();result('brink-new',['HP ниже 35%: 45/45 с · до 15:00','Хранитель побеждён.'],{completed:true,reward:'Печать стойкости'});
 start('forge');forge(1);exit();result('forge-early-exit',['Разные эволюции: 1/2 · до 20:00','Хранитель не побеждён. Выход из забега.']);A(!menu(fresh).match(block)[0].includes('срок истёк'));
 // No change to ordinary campaign or either Echo rules' outcome text.
 both('main();map=0;level=0;startNormalRun(false)');win();result('ordinary-no-trial',[],{unchanged:true});A(!menu(fresh).match(block));
 both('main();map=0;level=1;save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);openChallenges()');
 act(/trialBegin\('echo'\)/);if(r('state')==='intro')both('skipRunIntroduction()');
 A(r('GuardianEcho.active()&&!GuardianEcho.equal()'));both('time=539.99;update(.04)');A(r('state==="over"&&p.challenge.echo.reason==="missed"'));result('echo-legacy-missed',[],{unchanged:true});
 both('main();map=0;level=1;openChallenges()');act(/trialBegin\('echo',true,'equal'\)/);if(r('state')==='intro')both('skipRunIntroduction()');
 A(r('GuardianEcho.equal()'));exit();result('echo-equal-exit',[],{unchanged:true});
 console.error('PASS',view.join('x'),rows.filter(x=>x.view===view).length,'native index outcome scenarios');
}
console.log(JSON.stringify({status:'PASS',physicalIPhone:false,controlledFixtures:true,rows},null,2));
