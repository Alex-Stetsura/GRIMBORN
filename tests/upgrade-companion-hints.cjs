const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2];
const harness=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',harness+';return load;')(require,__dirname);
let recipes=0,absence=0,actualChoices=0,pairedChoices=0,shared=0;
const cases=[];
function init(a,hero=7){a.run(`main();hero=${hero};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.lv=7;`);}
function signature(a){return Array.from(a.get('panel').innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>[m[1],m[2].match(/<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/)[1],m[2].includes('class="rank-line">Эволюция')]);}
for(const viewport of [[320,568],[390,844],[844,390]]){
 const a=load(root,viewport),r=a.run;
 init(a);const setup=`var testStatNames={fire:'Смертельный удар',bolt:'Охотничий инстинкт',blades:'Броня',multi:'Ускоренные снаряды'};var testOld={fire:2.25,bolt:240,blades:.07,multi:210};`;
 r(setup);const ids=JSON.parse(r('JSON.stringify(Object.keys(allRunSynergies))'));
 for(const id of ids){
  init(a);r(`var testId='${id}',testDef=allRunSynergies[testId],testLegacy=LegacyWeaponSynergies[testId],testMax=testLegacy?.max??weaponDefinitions.get(testId)?.maxLevel??5;var testOption=()=>getRunUpgradeOptions().find(o=>testLegacy?o[0]===testStatNames[testId]:o[4]?.id===testDef.passive&&o[4]?.category==='passive');p[testId]=testMax-1;p[testLegacy?.stat||testDef.passive]=testLegacy?testOld[testId]:testDef.rank-1;`);
  assert(r('!!testOption()'));const snap=r('JSON.stringify({p,save,gold})');
  assert(r('RunWeaponPath.linkedRecipes(testOption()).some(q=>q.id===testId&&q.after&&!q.ready)'));
  const card=r('rankCard(testOption(),0)');assert(card.includes('К синергии: ')&&card.includes(r('evolutionPresentationName(testId)')));assert.equal(r('JSON.stringify({p,save,gold})'),snap);
  r('p[testId]=testMax');assert(r('RunWeaponPath.linkedRecipes(testOption()).some(q=>q.id===testId&&q.ready)&&!canEvolveWeapon(testId)'));
  const readyCard=r('rankCard(testOption(),0)');assert.match(readyCard,/Рецепт готов после выбора:/);assert(readyCard.includes(r('evolutionPresentationName(testId)')));
  r('testOption()[2]()');assert(r('canEvolveWeapon(testId)&&!RunWeaponPath.linkedRecipes(testOption()).some(q=>q.id===testId)'));
  r('evolveRunWeapon(testId);p[testLegacy?.stat||testDef.passive]=testLegacy?testOld[testId]:testDef.rank-1;');assert(!r('RunWeaponPath.linkedRecipes(testOption()).some(q=>q.id===testId)'));
  recipes++;cases.push({viewport,id});
 }
 init(a);r('p.poison=5;p.gust=4;p.runeMine=2;p.areaRank=2;var crystal=getRunUpgradeOptions().find(o=>o[4]?.id==="areaRank");');
 assert(r('RunWeaponPath.linkedRecipes(crystal).length===3&&RunWeaponPath.linkedRecipes(crystal)[0].id==="poison"'));const str=r('rankCard(crystal,0)');for(const name of ['Чумной котёл','Ураган','Руническая засада'])assert(str.includes(name));shared++;
 if(baseline){const old=load(baseline,viewport);init(old);old.run('p.poison=5;p.gust=4;p.runeMine=2;p.areaRank=2;var crystal=getRunUpgradeOptions().find(o=>o[4]?.id==="areaRank");');const before=old.run('rankCard(crystal,0)');assert(!before.includes('Чумной котёл')&&!before.includes('Ураган')&&!before.includes('Руническая засада'));}
 init(a);r('var crystal=getRunUpgradeOptions().find(o=>o[4]?.id==="areaRank");p.poison=p.gust=p.runeMine=0;');assert(!r('RunWeaponPath.linkHint(crystal)'));absence++;
 r('p.poison=5;p.areaRank=3');assert(!r('RunWeaponPath.linkHint(crystal)'));absence++;
 r('p.areaRank=2;for(const id of ["bolt","blades","fire","ice","spear"])p[allRunSynergies[id].flag]=true;');assert(!r('RunWeaponPath.linkHint(crystal)'));absence++;
 init(a,0);r('p.multi=6;p.projectileSpeed=210;var shot=getRunUpgradeOptions().find(o=>o[0]==="Ускоренные снаряды");');assert(!r('RunWeaponPath.linkHint(shot)'));absence++;
 init(a);r('p.poison=5;p.areaRank=2;p.challenge={id:"solo"}');assert(!r('RunWeaponPath.linkHint(getRunUpgradeOptions().find(o=>o[4]?.id==="areaRank"))'));absence++;
 if(baseline)for(let hero=0;hero<10;hero++){
  const cur=load(root,viewport),old=load(baseline,viewport);for(const b of [cur,old]){init(b,hero);b.run('p.fire=4;p.blades=6;p.poison=5;p.gust=4;p.runeMine=2;p.areaRank=2;p.critPower=2.25;p.armor=.07;');b.resetSeed();b.run('var savedRandom=Math.random,choiceRandomCalls=0;Math.random=()=>{choiceRandomCalls++;return savedRandom();}');}
  for(let n=0;n<12;n++){
   const states=[];for(const b of [cur,old]){const rr=b.run,prev=rr('JSON.stringify({p,save,gold})');rr('choiceRandomCalls=0;upgrade()');assert.equal(rr('JSON.stringify({p,save,gold})'),prev);const before=signature(b),calls=rr('choiceRandomCalls');assert.equal(before.length,3);rr(`selectSkill(${n%3})`);states.push({before,calls,after:rr('JSON.stringify({p,save,gold})'),state:rr('state')});}
   assert.deepEqual(states[0],states[1]);pairedChoices++;
  }
 }
 actualChoices+=ids.length;
}
console.log(JSON.stringify({recipeCards:recipes,sharedCompanionCases:shared,absenceCases:absence,pairedActualSelections:pairedChoices,actualChoices,viewports:[[320,568],[390,844],[844,390]],all22Recipes:true,displayOnly:true},null,2));
