const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
function renderedButtons(app){return Array.from(app.get("panel").innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const title=m[2].match(/<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);assert(title);return [m[0],m[1],(/<span class="rank-line">Эволюция/.test(m[2])?"Эволюция: ":"")+title[1]];});}
for(const viewport of [[1024,768],[390,844]]){
 const a=load(root,viewport),r=a.run;
 r("main();hero=2;level=0;map=0;start();p.lv=12;p.spear=4;p.poison=1;");
 const survey=()=>JSON.parse(r(`JSON.stringify((()=>{let n={poison:0,spear:0,defense:0,fresh:0,legal:0};for(let i=0;i<500;i++){const cs=rollRunUpgradeChoices();n.poison+=cs.some(o=>o[4]?.id==='poison');n.spear+=cs.some(o=>o[4]?.id==='spear');n.defense+=cs.some(o=>['Живучесть','Закалка','Регенерация','Броня','Страж рассвета','Шаг тени','Лёгкая поступь','Вампиризм'].includes(o[0]));n.fresh+=cs.some(o=>o[4]?.category==='weapon'&&p[o[4].id]<=(o[4].id==='multi'?1:0));n.legal+=cs.length===3&&new Set(cs).size===3;}return n;})())`));
 assert(!r("RunWeaponPath.choose('poison')"));
 const before=survey();assert.deepEqual(before,{poison:0,spear:500,defense:500,fresh:500,legal:500});
 r("pause();pauseTab('build')");
 const html=a.get("panel").innerHTML;
 assert.match(html,/Можно выбрать одну цель эволюции/);assert.match(html,/selectWeaponPath\('poison'\)/);assert(!html.includes("selectWeaponPath('multi')"));
 const stats=r("JSON.stringify(p)"),gold=r("save.gold"),snapshot=r("JSON.stringify(save)");
 assert(r("selectWeaponPath('poison')"));assert(!r("selectWeaponPath('spear')"));assert(!r("selectWeaponPath('poison')"));
 assert.equal(r("JSON.stringify(p)"),stats);assert.equal(r("save.gold"),gold);assert.equal(r("JSON.stringify(save)"),snapshot);
 assert.match(a.get("panel").innerHTML,/Цель: Чумной котёл/);
 const after=survey();assert.deepEqual(after,{poison:500,spear:0,defense:500,fresh:500,legal:500});
 r("resume();upgrade()");
 assert.match(a.get("panel").innerHTML,/Цель забега/);
 for(let i=0;i<4;i++){r(`p.lv++;var options=getRunUpgradeOptions(),ix=0;window._testChoices=rollRunUpgradeChoices(options);upgrade();`);const buttons=renderedButtons(a);
  const choice=buttons.find(b=>b[2]==="Выплеск яда");
  assert(choice);r(`selectSkill(${choice[1]})`);
 }
 assert.equal(r("p.poison"),5);
 // At max weapon rank, required passive gets the existing non-defense slot.
 for(let i=0;i<3;i++){r(`p.lv=${16+i};var cs=rollRunUpgradeChoices();`);if(r("p.lv%3===0")){assert(r('cs.some(o=>["Живучесть","Закалка","Регенерация","Броня","Страж рассвета","Шаг тени","Лёгкая поступь","Вампиризм"].includes(o[0]))'));r("p.lv++");}
  r("upgrade()");const buttons=renderedButtons(a);
  const choice=buttons.find(b=>b[2]==="Кристалл эха");assert(choice);r(`selectSkill(${choice[1]})`);
 }
 assert(r("canEvolveWeapon('poison')&&p.areaRank===3"));
 // Competing ready evolution cannot displace the declared target.
 r("p.spear=5;p.ritualRank=3;p.lv=22;upgrade()");
 let buttons=renderedButtons(a);
 let choice=buttons.find(b=>b[2]==="Эволюция: Чумной котёл");assert(choice);r(`selectSkill(${choice[1]})`);
 assert(r("p.evoPoison&&RunWeaponPath.active()===null&&evolutionCount()===1"));
 r("pause();pauseTab('build')");assert.match(a.get("panel").innerHTML,/Цель достигнута/);assert(!r("selectWeaponPath('spear')"));
 // Reset on new run; one focus and cap are independent.
 r("main();start();p.spear=1;pause();pauseTab('build')");assert(r("RunWeaponPath.selected()===null&&RunWeaponPath.canChoose('spear')"));
 r("resume();p.spear=5;p.ritualRank=3;for(const id of ['fire','bolt','blades','poison','ice'])p[allRunSynergies[id].flag]=true;pause()");
 assert(!r("RunWeaponPath.canChoose('spear')"));
 // All 22 requirement recipes and all ten heroes; several old stats.
 r("save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true}");
 for(let h=0;h<10;h++){
  r(`main();hero=${h};start();for(const id of Object.keys(allRunSynergies))p[id]=id==='multi'?2:1;pause();pauseTab('build')`);
  assert.equal(r("Object.keys(allRunSynergies).filter(id=>RunWeaponPath.canChoose(id)).length"),[0,4,5,8,9].includes(h)?21:22);
  assert(r("Object.keys(allRunSynergies).every(id=>RunWeaponPath.requirement(id).target>0)"));
 }
 // Focus can begin at a maxed but unevolved legacy weapon; exact real
 // prerequisite choices are still the old rank/stat upgrades.
 const legacy=[["fire",5,"critPower",2,"Смертельный удар"],["bolt",6,"range",240,"Охотничий инстинкт"],["blades",7,"armor",0,"Броня"],["multi",6,"projectileSpeed",195,"Ускоренные снаряды"]];
 for(const [id,max,stat,value,need] of legacy){
  r(`main();hero=2;start();p[${JSON.stringify(id)}]=${max};p[${JSON.stringify(stat)}]=${value};p.lv=4;pause();pauseTab('build')`);
  assert(r(`selectWeaponPath(${JSON.stringify(id)})`));r("resume();var cs=rollRunUpgradeChoices()");
  assert(r(`cs.some(o=>o[0]===${JSON.stringify(need)})`));
 }
 // Trial and Expedition remain ordinary picker, with no focus.
 r("main();hero=2;save.challengeUnlocked=true;chosenChallenge='dash';start();p.spear=2;pause();pauseTab('build')");assert(!r("RunWeaponPath.enabled()||RunWeaponPath.canChoose('spear')"));assert(!a.get("panel").innerHTML.includes("СДЕЛАТЬ ЦЕЛЬЮ"));
 r("main();map=0;start({expedition:true});p.spear=2;pause();pauseTab('build')");assert(!r("RunWeaponPath.enabled()||RunWeaponPath.canChoose('spear')"));
 console.log("PASS",viewport.join("x"),"0→500 focus pivot, 3 choices, defense+discovery intact, real UI rank/partner/evolution, one focus, five cap, ten heroes/22 recipes, trial and Expedition isolation");
}
