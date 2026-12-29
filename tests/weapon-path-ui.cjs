const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const baseline=process.env.GRIMBORN_BASELINE;
const hint="Цель эволюции — пауза → Арсенал",pauseHint="Цель эволюции — в Арсенале";
const labels={fire:["Пламя","Адское пламя · оружие 5 ур. + Смертельный удар 2,5×"],bolt:["Молния","Грозовой разряд · оружие 6 ур. + Охотничий инстинкт 265"],blades:["Клинки","Клинки жнеца · оружие 7 ур. + Броня 14%"],multi:["Нити","Тайное сплетение · оружие 6 ур. + Ускоренные снаряды 224"]};
function choiceSignature(app){const cards=Array.from(app.get("panel").innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const title=m[2].match(/<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);assert(title);return [m[1],(/<span class="rank-line">Эволюция/.test(m[2])?"Эволюция: ":"")+({"Нити":"Мультивыстрел","Тайное сплетение":"Тайная очередь"}[title[1]]||title[1])];});assert.equal(cards.length,3);return cards;}
function init(app,h){app.run(`main();hero=${h};level=0;map=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();`)}
function setup(app,h){init(app,h);app.run('p.lv=7;p.fire=2;p.bolt=2;p.blades=2;p.multi=2;p.poison=2;')};
function instrument(app){app.resetSeed();app.run('var _originalRandom=Math.random,_randomCalls=0;Math.random=()=>{_randomCalls++;return _originalRandom()}')};
function inspect(app){
 const r=app.run,snapshot=r("JSON.stringify({p,save,gold})");
 r("_randomCalls=0;upgrade()");
 assert.equal(r("JSON.stringify({p,save,gold})"),snapshot,"display mutated run or save");
 const signature=choiceSignature(app),rng=r("_randomCalls");
 r("resume()");
 return {signature,rng,snapshot};
}
for(const viewport of [[320,568],[390,844],[844,390],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 init(a,7);r("pause()");
 assert(a.get("panel").innerHTML.includes(pauseHint));r("pauseTab('build')");assert(a.get("panel").innerHTML.includes('id="weaponPathPlanned"'));r("resume();upgrade()");
 assert(a.get("panel").innerHTML.includes(hint));r("resume()");
 setup(a,7);r("pause()");assert(a.get("panel").innerHTML.includes(pauseHint));r("pauseTab('build')");
 assert.match(a.get("panel").innerHTML,/Можно выбрать одну цель эволюции/);assert.match(a.get("panel").innerHTML,/Сменить цель нельзя/);
 assert.equal((a.get("panel").innerHTML.match(/СДЕЛАТЬ ЦЕЛЬЮ/g)||[]).length,5);
 r("resume();upgrade()");assert(a.get("panel").innerHTML.includes(hint));r("resume()");
 instrument(a);const cards=new Set();
 for(let i=0;i<60;i++){
  r("upgrade()");const panel=a.get("panel").innerHTML;
  for(const [id,[name,recipe]] of Object.entries(labels)){
   const card=panel.match(new RegExp("<b>"+name+"</b>[\\s\\S]*?</button>"))?.[0];
   if(card){assert(card.includes(recipe),id);cards.add(id);}
  }
  r("resume()");
 }
 assert.equal(cards.size,4);
 r("pause();pauseTab('build');selectWeaponPath('multi')");assert(!r("RunWeaponPath.available()"));assert.equal(r("RunWeaponPath.selected()"),"multi");assert(!r("selectWeaponPath('fire')"));r("pauseTab('game')");
 assert(!a.get("panel").innerHTML.includes(pauseHint));r("resume();upgrade()");
 assert(!a.get("panel").innerHTML.includes(hint));assert.match(a.get("panel").innerHTML,/Цель: Тайное сплетение/);
 r("resume();main();hero=7;start();p.fire=2;for(const id of ['bolt','blades','poison','ice','spear'])p[allRunSynergies[id].flag]=true;pause()");
 assert(!a.get("panel").innerHTML.includes(pauseHint));assert(!r("RunWeaponPath.available()"));
 r("main();hero=0;save.challengeUnlocked=true;chosenChallenge='dash';start();p.spear=2;pause()");
 assert(!a.get("panel").innerHTML.includes(pauseHint));r("resume();upgrade()");assert(!a.get("panel").innerHTML.includes(hint));
 r("main();map=0;start({expedition:true});p.spear=2;pause()");assert(!a.get("panel").innerHTML.includes(pauseHint));r("resume();upgrade()");assert(!a.get("panel").innerHTML.includes(hint));
 if(baseline)for(let h=0;h<10;h++){
  const cur=load(root,viewport),old=load(baseline,viewport);setup(cur,h);setup(old,h);
  instrument(cur);instrument(old);
  for(let n=0;n<40;n++){
   assert.deepEqual(inspect(cur),inspect(old),"ordinary choices/rng/stats changed "+h+" "+n);
  }
  cur.run("pause();pauseTab('build');selectWeaponPath('blades');resume()");
  old.run("pause();pauseTab('build');selectWeaponPath('blades');resume()");
  for(let n=0;n<40;n++)assert.deepEqual(inspect(cur),inspect(old),"focused choices/rng/stats changed "+h+" "+n);
 }
 console.log("PASS",viewport.join("x"),"eligibility hint, legacy 4 recipes, existing focus/one choice, exclusions, "+(baseline?"800 paired actual menus with identical options/order, RNG count, stats/save":"native actual menus"));
}
