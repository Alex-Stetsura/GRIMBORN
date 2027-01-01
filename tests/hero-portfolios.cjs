const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const results=[];
for(const dims of [[320,568],[390,844],[844,390],[1200,680]]){
 const a=load(root,dims),r=a.run;
 r("enterOpening();heroSelect()");const grid=a.get("panel").innerHTML;
 assert.equal(r("HeroProfiles.defs.length"),10);
 for(let i=0;i<10;i++)assert.equal((grid.match(new RegExp('data-icon="hero-'+i+'"','g'))||[]).length,1);
 assert.equal((grid.match(/ИСТОРИЯ И АРТ/g)||[]).length,1);
 assert.doesNotMatch(grid,/data-icon="locked"/);
 assert.equal((grid.match(/class="hero-card locked"/g)||[]).length,4);
 assert.equal((grid.match(/class="hero-card /g)||[]).length,10);
 const unlock=r("JSON.stringify(heroes.map((_,i)=>heroUnlocked(i)))"),oldSave=r("JSON.stringify(save)"),selected=r("hero");
 for(let i=0;i<10;i++){
  assert(r(`HeroProfiles.open(${i},0)`));let html=a.get("panel").innerHTML;
  assert(r("state==='hero-gallery'"));assert(html.includes("hero-portrait-"+i));assert(html.includes('role="img"'));assert(html.includes(`${i+1} / 10`));
  assert.equal((html.match(/<p>/g)||[]).length,3);assert(r(`HeroProfiles.profile(${i}).paragraphs.join(" ").length>=350`));
  assert(html.includes('aria-label="Предыдущий герой:')&&html.includes('aria-label="Следующий герой:'));
  assert.equal(r("hero"),selected);assert.equal(r("JSON.stringify(save)"),oldSave);assert.equal(r("JSON.stringify(heroes.map((_,i)=>heroUnlocked(i)))"),unlock);
  if(!r(`heroUnlocked(${i})`)){assert(!html.includes('onclick="selectHero('+i+')'));assert(!r(`selectHero(${i})`));}
  else if(i!==selected)assert(html.includes('onclick="selectHero('+i+')'));
  assert(r(`HeroProfiles.open(${i},1)`));html=a.get("panel").innerHTML;
  assert(html.includes("hero-portrait-"+i));assert(html.includes("В БОЮ"));assert(html.includes(r(`HeroUltimateDefs[${i}].name`))&&html.includes("Свиток Морбиуса"));
  if(i===7)assert(html.includes("Эхо повторяет разрез с 60% силы")&&html.includes("90% максимальной дальности")&&html.includes("Прялка судеб")&&html.includes("hero-profile-return"));
  if(i===8)assert(!/\b90\b|\b270\b|\b600\b|минут|секунд/.test(r("HeroProfiles.profile(8).combat")));
  assert.equal(r("hero"),selected);assert.equal(r("JSON.stringify(save)"),oldSave);
 }
 assert(!r("HeroProfiles.open(-1,0)||HeroProfiles.open(10,0)||HeroProfiles.open(1,2)"));
 assert(r("HeroProfiles.open(7,0)"));assert.match(a.get("panel").innerHTML,/Придворный маг Альрена испытал Печать возвращения на себе/);
 assert(r("malkarGallery(1)"));assert.match(a.get("panel").innerHTML,/hero-profile-return/);
 r("heroSelect();selectHero(7);main()");assert.match(a.get("panel").innerHTML,/data-icon="hero-7"/);
 r("heroSelect();HeroProfiles.open(0,0)");assert.match(a.get("panel").innerHTML,/onclick="HeroProfiles.open\(9,0\)"/);
 r("HeroProfiles.open(9,0)");assert.match(a.get("panel").innerHTML,/onclick="HeroProfiles.open\(0,0\)"/);
 // Real selection only by original unlocked hero action.
 assert(r("hero===7&&selectHero(2)&&hero===2"));
 r("main();start();");assert(!r("HeroProfiles.open(1,0)"));assert(r("state==='play'"));
 const snap=r("JSON.stringify({p,hero,save,time,anim})");
 r("var rr=Math.random;Math.random=()=>{throw Error('art consumed RNG')};try{for(let i=0;i<10;i++)HeroProfiles.profile(i);}finally{Math.random=rr;}");
 assert.equal(r("JSON.stringify({p,hero,save,time,anim})"),snap);
 results.push({viewport:dims,profiles:10,loreSections:30,lockedInspection:true,nativeActorLayerSeparate:true});
}
const css=fs.readFileSync(path.join(root,"src/hero-profiles.css"),"utf8"),inline=require(path.join(root,"scripts/inline-preview.cjs")).inlineDocument(root);
const art=[];
for(let i=0;i<10;i++){
 const rel=i===7?"art/malkar.webp":"art/hero-portfolios/"+i+".webp",bytes=fs.readFileSync(path.join(root,rel));
 assert(bytes.length>20000&&bytes.subarray(0,4).toString()==="RIFF"&&bytes.subarray(8,12).toString()==="WEBP");
 assert(css.includes("../"+rel)&&inline.includes("data:image/webp;base64,"+bytes.toString("base64")));
 art.push({id:i,bytes:bytes.length,sha256:crypto.createHash("sha256").update(bytes).digest("hex")});
}
const second=fs.readFileSync(path.join(root,"art/return.webp"));assert(inline.includes("data:image/webp;base64,"+second.toString("base64")));
assert.equal(new Set(art.map(v=>v.sha256)).size,10);
if(baseline){
 for(const file of ["graphics.js","src/hero-art-v2.js","src/menu-icons.js","src/animation.js","src/player.js","src/weapons.js","src/hero-ultimates.js","src/hero-builds.js","src/state.js","src/engine.js","src/story.js","art/malkar.webp","art/return.webp"]){
  const before=fs.readFileSync(path.join(baseline,file)),after=fs.readFileSync(path.join(root,file));assert(before.equals(after),"native/canonical source changed: "+file);
 }
}
console.log(JSON.stringify({results,art,portableAssets:11,originalMalkarPreserved:true},null,2));
