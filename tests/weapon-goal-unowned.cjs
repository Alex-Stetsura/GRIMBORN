const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE,h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function init(app,id=2){app.run(`main();hero=${id};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();`);}
const a=load(root),r=a.run;
const recipes=JSON.parse(r("JSON.stringify(Object.keys(allRunSynergies))"));assert.equal(recipes.length,22);
for(let heroId=0;heroId<10;heroId++){
 init(a,heroId);r("pause();pauseTab('build')");
 const html=a.get("panel").innerHTML,actual=JSON.parse(r("JSON.stringify(Object.keys(allRunSynergies).filter(id=>RunWeaponPath.canPlan(id)))"));
 const melee=r("isMeleeHero(hero)");assert.equal(actual.length,melee?21:22);assert.equal(actual.includes("multi"),!melee);
 assert(html.includes('id="weaponPathPlanned"')&&html.includes("Не выбирать цель")&&html.includes("ПОДТВЕРДИТЬ ЦЕЛЬ"));
 for(const id of actual)assert(html.includes('value="'+id+'"'));
 const stats=r("JSON.stringify({p,save,gold})");
 a.get("weaponPathPlanned").value="";assert(!r("selectPlannedWeaponPath()")&&!r("RunWeaponPath.selected()"));
 a.get("weaponPathPlanned").value="fake-recipe";assert(!r("selectPlannedWeaponPath()"));
 if(melee){a.get("weaponPathPlanned").value="multi";assert(!r("selectPlannedWeaponPath()"));}
 a.get("weaponPathPlanned").value="tollBell";assert(r("selectPlannedWeaponPath()&&RunWeaponPath.pending()")&&r("p.tollBell===0"));
 assert.equal(r("JSON.stringify({p,save,gold})"),stats);
 a.get("weaponPathPlanned").value="glassBow";assert(!r("selectPlannedWeaponPath()")&&!r("selectWeaponPath('glassBow')"));
 assert(r("RunWeaponPath.selected()==='tollBell'"));
 r("resume();upgrade()");
 assert.match(a.get("panel").innerHTML,/Колокол Леи/);assert.match(a.get("panel").innerHTML,/Цель забега/);
 assert(r("p.tollBell===0"));
 // Actual rendered upgrade menu: select only the offered card.
 const buttons=[...a.get("panel").innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)];
 const choice=buttons.find(b=>b[2].includes("Колокол Леи"));assert(choice&&buttons.length===3);r(`selectSkill(${choice[1]})`);
 assert(r("p.tollBell===1&&!RunWeaponPath.pending()&&RunWeaponPath.active()==='tollBell'"));
}
console.log("10 actual heroes, 22 recipes (21 melee), compact UI blank/invalid/locked, no grant or save/stat mutation; real legal first card selection");
for(const id of recipes){
 init(a,2);r("pause();pauseTab('build')");a.get("weaponPathPlanned").value=id;assert(r("selectPlannedWeaponPath()"));
 r("resume();p.lv=2");
 assert(r(`Array.from({length:100},()=>rollRunUpgradeChoices()).every(cs=>cs.length===3&&new Set(cs).size===3&&cs.some(o=>o[4]?.id==='${id}'&&o[4]?.category==='weapon'))`),id);
}
console.log("all 22 actual fresh recipes offered only as legal one-of-three ordinary choice; selected rank not granted");
if(baseline){
 const old=load(baseline),cur=load(root),signature="JSON.stringify(rollRunUpgradeChoices().map(o=>({name:o[0],id:o[4]?.id||null,cat:o[4]?.category||null,owned:o[4]?.category==='weapon'&&p[o[4].id]>(o[4].id==='multi'?1:0)})))";
 function instrument(app){app.resetSeed();app.run("var _base=typeof _base==='function'?_base:Math.random,_calls=0;Math.random=()=>{_calls++;return _base()};");}
 let comparisons=0,changed=0,noFresh=0,defense=0,natural=0;
 const states=['p.lv=2','p.lv=9;p.spear=3;p.ice=2','p.lv=10;p.spear=5;p.ritualRank=3;p.ice=3','p.lv=12;p.spear=4;p.poison=1;p.areaRank=2','p.lv=15;p.spear=5;p.ritualRank=3;p.poison=4;p.ice=2'];
 for(const setup of states)for(const mode of ["none","owned","planned"]){
  init(old);init(cur);old.run(setup);cur.run(setup);
  // For an already-acquired focus compare with the exact previous implementation.
  if(mode==="owned"){for(const app of [old,cur])app.run("p.blades=2;pause();selectWeaponPath('blades');resume()");}
  if(mode==="planned"){cur.run("pause();selectWeaponPath('tollBell');resume()");}
  instrument(old);instrument(cur);
  for(let i=0;i<500;i++){
   old.run("_calls=0");cur.run("_calls=0");
   const before=JSON.parse(old.run(signature)),after=JSON.parse(cur.run(signature));
   const changes=before.map((v,k)=>JSON.stringify(v)!==JSON.stringify(after[k])?k:-1).filter(k=>k>=0);
   assert.equal(old.run("_calls"),cur.run("_calls"),"RNG call count changed");
   if(mode!=="planned")assert.equal(changes.length,0);
   else{
    assert(changes.length<=1,"multiple slots changed");
    if(changes.length){const k=changes[0];assert(before[k].cat==="weapon"&&!before[k].owned&&after[k].id==="tollBell"&&!after[k].owned);changed++;}
    if(!before.some(v=>v.cat==="weapon"&&!v.owned)){assert.equal(changes.length,0);noFresh++;}
    if(before.some(v=>v.id==="tollBell")){assert.equal(changes.length,0);natural++;}
    if(before.some(v=>["Живучесть","Закалка","Регенерация","Броня","Страж рассвета","Шаг тени","Лёгкая поступь","Вампиризм"].includes(v.name))){defense++;assert(after.some(v=>["Живучесть","Закалка","Регенерация","Броня","Страж рассвета","Шаг тени","Лёгкая поступь","Вампиризм"].includes(v.name)));}
   }
   assert.equal(old.run("JSON.stringify({p,save,gold})"),cur.run("JSON.stringify({p,save,gold})"));comparisons++;
  }
 }
 console.log(JSON.stringify({comparisons,changed,noFresh,defense,natural,exactRng:true,otherCardsExact:true}));
}
init(a);r("pause();selectWeaponPath('tollBell');resume();main();start();pause()");
assert(!r("RunWeaponPath.selected()")&&r("RunWeaponPath.canPlan('tollBell')"));
r("main();hero=2;save.challengeUnlocked=true;chosenChallenge='dash';start();pause();pauseTab('build')");
assert(!r("RunWeaponPath.canPlan('tollBell')||RunWeaponPath.available()")&&!a.get("panel").innerHTML.includes("weaponPathPlanned"));
r("main();map=0;start({expedition:true});pause();pauseTab('build')");
assert(!r("RunWeaponPath.canPlan('tollBell')||RunWeaponPath.available()")&&!a.get("panel").innerHTML.includes("weaponPathPlanned"));
console.log("new run reset; challenge and Expedition excluded");
