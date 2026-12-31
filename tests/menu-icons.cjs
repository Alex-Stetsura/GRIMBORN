const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[320,568],[390,844],[1024,768]]){
 const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,viewport),r=a.run;
 r("enterOpening()");assert.match(a.get("panel").innerHTML,/data-icon="hero-0"/);
 r("heroSelect()");const heroHtml=a.get("panel").innerHTML;
 for(let i=0;i<10;i++)assert(heroHtml.includes('data-icon="hero-'+i+'"'));
 assert.equal(r("new Set(Array.from({length:10},(_,i)=>MenuIcons.hero(i))).size"),10);assert(r("Array.from({length:10},(_,i)=>MenuIcons.hero(i)).every(m=>m.includes(\"image-rendering:auto\"))"));
 r("main();start();");
 const coverage=JSON.parse(r('JSON.stringify(getRunUpgradeOptions().map(o=>[o[0],MenuIcons.option(o)]))'));
 for(const [name,markup] of coverage)assert.match(markup,/data-icon="[^"]+"[\s\S]*<svg[\s\S]*<\/svg>/,name);
 assert(!coverage.some(([n,m])=>m.includes('data-icon="unknown"')));
 assert.equal(r("new Set(MenuIcons.weaponIds.map(id=>MenuIcons.arm(id))).size"),22);
 assert(r("MenuIcons.weaponIds.every(id=>MenuIcons.arm(id,true).includes('icon-evolved'))"));
 r("p.fire=5;p.critPower=2.5;upgrade()");
 let html=a.get("panel").innerHTML;
 assert.match(html,/data-icon="fire"/);assert.match(html,/icon-evolved/);
 assert.equal((html.match(/class="full upgrade-option/g)||[]).length,3);
 const evoIndex=Number(html.match(/class="full upgrade-option[^"]*\bupgrade-evolved\b"[^>]*onclick="selectSkill\((\d+)\)"/)[1]);
 r("selectSkill("+evoIndex+")");assert(r("state==='play'&&p.evoFire"));
 r("pause();pauseTab('build')");html=a.get("panel").innerHTML;
 for(const id of JSON.parse(r("JSON.stringify(MenuIcons.weaponIds)")))assert(html.includes('data-icon="'+id+'"'));
 assert.match(html,/weapon-icon icon-evolved/);r("resume()");assert.equal(r("state"),"play");
}
console.log("PASS icon coverage, 10 distinct portraits, 22 weapons/evolutions, all current upgrade choices, actual selection and arsenal, mobile and desktop");
