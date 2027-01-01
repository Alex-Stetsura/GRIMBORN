/* Controlled native engine/UI regression for optional Forest/Warrior advice.
 * Candidate and exact previous checkout are explicit. Real ordinary contact
 * update and exact death settlement; synthetic setup is not a full playthrough.
 * Existing fatal event narrative and game/save state must remain identical. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const candidate=path.resolve(process.argv[2]||path.join(__dirname,"..")), baseline=path.resolve(process.argv[3]||candidate);
const raw=fs.readFileSync(path.join(baseline,"tests","regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",raw+";return load;")(require,path.join(baseline,"tests"));
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,gold,kills,save,enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y,type:e.type,dead:e.dead}))})');
function setup(a,v){
 a.resetSeed();const r=a.run;
 r(`main();map=${v.map??0};hero=${v.hero??2};level=${v.tier??1};save.campaign.unlocked.fill(true);save.challengeUnlocked=true;save.morbiusHero=true;chosenChallenge=null;
 HeroBuilds.choose(hero,'${v.build??"default"}');
 if(${v.vow===true}){openCursedVows();selectCursedVow('blood');main();}
 if(${v.challenge===true})chosenChallenge='dash';
 start({cinematic:false});time=900;spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.relic=null;p.inv=0;p.wardRank=0;p.rangerDodge=p.rangerReflect=0;enemies=[];encounterPlan=null;sideQuest=sideSecret=null;
 pause();if(!p.challenge&&RunWeaponPath.enabled()&&RunWeaponPath.canPlan('multi')){if(!selectWeaponPath('multi'))throw Error('goal rejected');}resume();
 if(${v.evolved!==false}){p.multi=6;p.projectileSpeed=225;if(!evolveRunWeapon('multi'))throw Error('fixture legal evolution');}
 if(${v.defended===true}){buyRunSpeed();buyRunSpeed();buyRunRegen();buyRunRegen();p.armor=.26;p.wardRank=1;p.wardCD=999;}
 if(${v.portal===true})portalMode=true;
 if(${v.coop===true})window.CampaignCoop={active:true};
 p.hp=${v.repeated?40:1};p.inv=0;
 for(let i=0;i<${v.crowd===false?1:3};i++){spawn(false);const e=enemies.at(-1);Object.assign(e,{x:p.x+[1,32,-32][i],y:p.y+[0,15,12][i],speed:0,damage:14,hit:0,shootCD:999,nightCD:999});e.type=0;}
 `);
 // Actual collision path for both first contact and fatal contact. Setting
 // initial fixture HP/near bodies is deterministic, no forged death event.
 if(v.repeated){
  r(`let qaAttempt=0;while(p.hp>0&&qaAttempt++<5){p.inv=0;time+=1;updateEnemies(.04);DeathReview.sample(true);if(enemies.length)Object.assign(enemies[0],{x:p.x+1,y:p.y});}`);
 }else if(v.projectile){
  r(`enemyShots.push({x:p.x,y:p.y,vx:0,vy:0,life:1,damage:50,sourceType:5,kind:"ranged"});updatePlayerShots(.04);updateEnemyShots(.04);`);
 }else if(v.unknown){r("p.hp=0");}
 else r(`for(let i=0;i<15&&p.hp>0;i++){time+=.04;updateEnemies(.04);}`);
 if(r('p.hp<=0&&state!=="over"'))r('finish(false)');
 A.equal(r("state"),"over","actual death settlement");
 const report=JSON.parse(r("JSON.stringify(DeathReview.getReport())"));
 const beforeUI=state(a);
 A.doesNotMatch(a.get("panel").innerHTML,/СБОРКА · ПОДВИЖНОСТЬ И ЗАЩИТА/,"no extra popup/card in settlement summary");
 if(report){r('showDeathReview()');if(report.fatal>=0)r('DeathReview.select(DeathReview.getReport().fatal)');}
 A.equal(state(a),beforeUI,"review view must not mutate play state or saved rewards");
 const html=a.get('panel').innerHTML;
 return {report,html,state:beforeUI};
}
const variants=[
 {id:"crowd",expect:true},
 {id:"repeated-contact",expect:true,crowd:false,repeated:true},
 {id:"isolated-contact",expect:false,crowd:false},
 {id:"other-hero",expect:false,hero:1},
 {id:"other-map",expect:false,map:1},
 {id:"other-tier",expect:false,tier:0},
 {id:"before-evolution",expect:false,evolved:false},
 {id:"already-defended",expect:false,defended:true},
 {id:"vow",expect:false,vow:true},
 {id:"alt-archetype",expect:false,build:"pathfinder"},
 {id:"portal",expect:false,portal:true},
 {id:"projectile",expect:false,projectile:true},
 {id:"unknown",expect:false,unknown:true},
 {id:"challenge",expect:false,challenge:true},
 {id:"coop",expect:false,coop:true}
];
let count=0;
for(const view of [[390,844],[844,390]].filter(v=>!process.env.QA_WIDTH||v[0]===Number(process.env.QA_WIDTH)))for(const variant of variants.filter(v=>!process.env.QA_VARIANT||v.id===process.env.QA_VARIANT)){
 const old=load(baseline,view),now=load(candidate,view);
 const b=setup(old,variant),c=setup(now,variant);
 A.equal(c.state,b.state,"state parity "+variant.id+view);
 if(c.report){
  const copy={...c.report};A.equal(c.html,b.html,"existing Huntress UI exact");
  A.deepEqual(copy,b.report,"prior event/build/summary parity "+variant.id);
  if(variant.expect){
   A(c.report.huntressSurvival,"advice snapshot "+variant.id);
   A.equal(c.report.huntressSurvival.crowd,variant.id==="crowd");
   A.equal(c.report.huntressSurvival.repeated,variant.id==="repeated-contact");
   A.equal(c.report.huntressSurvival.cards.length,2);
   A.equal((c.html.match(/СБОРКА · ПОДВИЖНОСТЬ И ЗАЩИТА/g)||[]).length,1);
   A.match(c.html,/Тайная очередь/);
   A.match(c.html,/Лёгкая поступь/);
   A.match(c.html,/Страж рассвета/);
   A.match(c.html,/если .*выпадет/i);
   A.match(c.html,/не причина гибели/);
   console.log(JSON.stringify({view,id:variant.id,actualFatal:c.report.events[c.report.fatal],advice:c.report.huntressSurvival,card:c.html.match(/<div class="death-card"><h3>СБОРКА · ПОДВИЖНОСТЬ И ЗАЩИТА<\/h3>[\s\S]*?<\/div><\/div>/)?.[0]}));
  }else{
   A(!c.report.huntressSurvival,"unrelated death suppressed "+variant.id);
   A.equal(c.html,b.html,"unrelated death UI parity "+variant.id);
  }
 }else A.equal(c.report,b.report,"co-op review parity");
 // No stale report or recommendation after any new normal run/exit.
 now.run('delete window.CampaignCoop;chosenChallenge=null;main();start();finish(false)');
 A.equal(now.run('DeathReview.getReport()'),null);
 count++;
 if(global.gc)global.gc();
}
console.log("PASS "+count+" paired actual native death UI cases: context, unrelated death, no state/save mutation");
