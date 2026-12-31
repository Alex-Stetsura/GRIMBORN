const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function cards(a){return Array.from(a.get("panel").innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const title=m[2].match(/<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);assert(title);return [Number(m[1]),title[1].trim()]});}
for(const viewport of [[320,568],[390,844],[844,390]]){
 const a=load(root,viewport),r=a.run;r("var randomBase=Math.random,calls=0;Math.random=()=>{calls++;return randomBase()}");
 for(let heroId=0;heroId<10;heroId++){
  r(`main();hero=${heroId};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.lv=2;`);
  a.resetSeed();r("calls=0;upgrade()");
  const html=a.get("panel").innerHTML;assert(html.includes('id="upgradeWeaponPath"')&&html.includes("текущий выбор не меняется")&&html.includes("ПОДТВЕРДИТЬ ЦЕЛЬ"));
  assert.equal(html.includes('value="multi"'),!r("isMeleeHero(hero)"));
  const before=cards(a),stats=r("JSON.stringify({p,save,gold,time})"),rng=r("calls");assert.equal(before.length,3);
  assert(!r("RunWeaponPath.choose('tollBell')"));a.get("upgradeWeaponPath").value="";assert(!r("selectUpgradeWeaponPath()"));a.get("upgradeWeaponPath").value="invalid";assert(!r("selectUpgradeWeaponPath()"));
  a.get("upgradeWeaponPath").value="tollBell";assert(r("selectUpgradeWeaponPath()&&RunWeaponPath.selected()==='tollBell'&&state==='upgrade'&&p.tollBell===0"));
  assert.deepEqual(cards(a),before,"current cards changed");assert.equal(r("JSON.stringify({p,save,gold,time})"),stats);assert.equal(r("calls"),rng);
  assert.match(a.get("panel").innerHTML,/Цель: /);assert(!a.get("panel").innerHTML.includes('id="upgradeWeaponPath"'));
  a.get("upgradeWeaponPath").value="glassBow";assert(!r("selectUpgradeWeaponPath()"));r(`selectSkill(${before[0][0]})`);assert.equal(r("state"),"play");assert(!r("selectUpgradeWeaponPath()"));
  // The declared aim affects only later choices, using the existing focus engine.
  r("upgrade()");assert(cards(a).length===3);assert(a.get("panel").innerHTML.includes("Цель: "));r("resume();main();start();upgrade()");assert(!r("RunWeaponPath.selected()")&&a.get("panel").innerHTML.includes('id="upgradeWeaponPath"'));r("resume()");
 }
 // No recipe-goal control in challenge or expedition.
 r("main();hero=0;save.challengeUnlocked=true;chosenChallenge='dash';start();upgrade()");assert(!a.get("panel").innerHTML.includes("upgradeWeaponPath")&&!r("RunWeaponPath.chooseDuringUpgrade('blades')"));
 r("resume();main();map=0;start({expedition:true});upgrade()");assert(!a.get("panel").innerHTML.includes("upgradeWeaponPath")&&!r("RunWeaponPath.chooseDuringUpgrade('blades')"));
 console.log("PASS",viewport.join("x"),"all ten heroes, exact existing cards/time/RNG, one focus, invalid/capped challenge exclusions, fresh run reset");
}

const baseline=process.env.GRIMBORN_BASELINE;
if(baseline){
 const a=load(root,[390,844]),b=load(baseline,[390,844]);
 for(let heroId=0;heroId<10;heroId++){
  for(const z of [a,b]){z.run(`main();hero=${heroId};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.lv=2;`);z.resetSeed();z.run("upgrade()");}
  assert.deepEqual(cards(a),cards(b));const rank=cards(a)[0][0];
  a.get("upgradeWeaponPath").value="tollBell";assert(a.run("selectUpgradeWeaponPath()"));a.run(`selectSkill(${rank})`);
  b.run(`selectSkill(${rank});pause();selectWeaponPath('tollBell');resume()`);
  assert.equal(a.run("JSON.stringify({p,save,gold,time})"),b.run("JSON.stringify({p,save,gold,time})"));
  const next="JSON.stringify(rollRunUpgradeChoices().map(o=>[o[0],o[4]?.id,o[4]?.category]))";
  for(let i=0;i<50;i++)assert.equal(a.run(next),b.run(next),"existing path mechanism drift");
 }
 console.log("PASS 500 future paired choices on ten heroes: direct choice equals the original pause route");
}
