const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[320,568],[390,844],[1024,768]]){
 const a=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root,viewport),r=a.run;
 r("enterOpening();heroSelect()");
 const names=["Заклинатель","Арханит","Глашатай"],classKeys=["ashas","leinad","chapaevsk"],details=["Двуручная магия","Паучий гибрид","страх, уязвимость и яростный крик"];
 assert.equal(r("heroes.length"),10);
 for(let n=0;n<3;n++){
  const id=n+7,name=names[n],key=classKeys[n];
  assert(r("heroUnlocked("+id+")"),name+" open by default");
  r("heroSelect()");
  const html=a.get("panel").innerHTML;
  assert.equal((html.match(new RegExp('data-icon="hero-'+id+'"','g'))||[]).length,1,"no duplicate hero portrait");
  assert.equal((html.match(new RegExp('<b>'+name+'</b>','g'))||[]).length,1,"no duplicate name");
  assert.match(html,new RegExp('onclick="selectHero\\('+id+'\\)"'));
  assert(html.includes(details[n]));
  r("selectHero("+id+");main()");
  assert.equal(r("hero"),id);
  assert.match(a.get("panel").innerHTML,new RegExp('data-icon="hero-'+id+'"'));
  assert.match(a.get("panel").innerHTML,new RegExp('<b>'+name+'</b>'));
  r("characterProgression()");
  const prog=a.get("panel").innerHTML;
  assert.match(prog,new RegExp('data-icon="hero-'+id+'"'));
  assert(prog.includes("classPermanentMenu('"+key+"')"));
  const branch=r("Object.keys(getClassProgression('"+key+"').branches)[0]");
  const node=r("getClassProgression('"+key+"').branches['"+branch+"'].nodes[0][0]");
  r("classPermanentMenu('"+key+"');classPermanentBranch('"+key+"','"+branch+"')");
  const rank=r("save.classRanks['"+key+"']['"+node+"']"),gold=r("save.gold");
  r("buyClassUpgrade('"+key+"','"+branch+"','"+node+"')");
  assert.equal(r("save.classRanks['"+key+"']['"+node+"']"),rank+1);
  assert.equal(r("save.gold"),gold-r("classUpgradePrice("+rank+")"));
  r("main();startNormalRun(false)");assert.equal(r("state"),"play");assert.equal(r("hero"),id);
  r("pause();pauseTab('build')");assert.match(a.get("panel").innerHTML,/ТВОЙ АРСЕНАЛ/);
  r("main()");
 }
}
const qa=fs.readFileSync(path.join(root,"tests/playtest.html"),"utf8");
assert.match(qa,/<option value="7">Заклинатель<\/option><option value="8">Арханит<\/option><option value="9">Глашатай<\/option>/);
console.log("PASS all 3 friend heroes selectable, no duplicate portraits, accurate main/hero/progression menus, actual class purchase and run, QA selector, 3 viewports");
