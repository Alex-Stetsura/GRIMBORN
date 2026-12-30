const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
assert.equal(r("RecipeArchive.count()"),0);assert(!r("Object.hasOwn(save,'recipeArchive')"));
function start(map=0,tier=0,trial=null){
 r(`main();hero=2;map=${map};level=${tier};chosenChallenge=${JSON.stringify(trial)};start();p.hp=p.max;spawnCD=9999;nextBoss=1800;encounterPlan=null;`);
}
function evolve(id){
 const data=JSON.parse(r(`JSON.stringify(allRunSynergies[${JSON.stringify(id)}])`));
 const legacy=JSON.parse(r(`JSON.stringify(LegacyWeaponSynergies[${JSON.stringify(id)}]||null)`));
 if(legacy)r(`p[${JSON.stringify(id)}]=${legacy.max};p[${JSON.stringify(legacy.stat)}]=${legacy.rank}`);
 else r(`p[${JSON.stringify(id)}]=${r(`weaponDefinitions.get(${JSON.stringify(id)}).maxLevel??5`)};p[${JSON.stringify(data.passive)}]=${data.rank}`);
 r("upgrade()");const buttons=Array.from(a.get("panel").innerHTML.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const title=m[2].match(/<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);assert(title);return [m[0],m[1],(/<span class="rank-line">Эволюция/.test(m[2])?"Эволюция: ":"")+title[1]];});
 const choice=buttons.find(b=>b[2]==="Эволюция: "+data.name);assert(choice);r(`selectSkill(${choice[1]})`);
 assert(r(`isWeaponEvolved(${JSON.stringify(id)})`));
}
function cast(id){
 // Actual native weapon effect path, not fake analytics event.
 r("time=45;var realTarget={x:p.x+36,y:p.y,hp:500,max:500,type:0,big:false,dead:false,hit:0,bladeCD:0,speed:30};enemies=[realTarget]");
 if(id==="bolt")r("lightning()");
 else if(id==="fire")r("shoot(realTarget,true)");
 else if(id==="boneShield")r("weaponDefinitions.get('boneShield').fire(realTarget);interceptBoneShot({x:p.x,y:p.y,life:1,damage:12})");
 else r(`weaponDefinitions.get(${JSON.stringify(id)}).fire(realTarget)`);
}
function win(){
 r("time=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);if(guardianRun.arm)hit(guardianRun.arm,1e9);completeGuardianVictory()");
 assert(r("guardianRun.defeated&&state==='over'"));
}
start();evolve("spear");cast("spear");evolve("poison"); // no actual poison cast
assert.equal(r("RecipeArchive.count()"),0);assert(!r("finish(true)"));
win();
assert.deepEqual(JSON.parse(r("JSON.stringify(RecipeArchive.record('spear'))")),{hero:2,map:0,tier:0});assert(!r("RecipeArchive.record('poison')"));
assert.equal(r("RecipeArchive.count()"),1);assert.match(a.get("panel").innerHTML,/Записана формула|ЗАПИСАНА ФОРМУЛА/);
assert.equal(JSON.parse(a.storage.get("grimborn_3d_solo_save_v1")).recipeArchive.entries.spear.map,0);
const first=r("JSON.stringify(save.recipeArchive)");
r("finish(true);finish(false)");assert.equal(r("JSON.stringify(save.recipeArchive)"),first);
start();evolve("spear");cast("spear");win();assert.equal(r("JSON.stringify(save.recipeArchive)"),first);assert(!a.get("panel").innerHTML.includes("ЗАПИСАНА ФОРМУЛА"));
start(1,1);evolve("spear");cast("spear");evolve("boneShield");cast("boneShield");win();
assert.equal(r("RecipeArchive.count()"),2);assert.deepEqual(JSON.parse(r("JSON.stringify(RecipeArchive.record('spear'))")),{hero:2,map:1,tier:1});
assert(r("!!RecipeArchive.record('boneShield')"));
const best=r("JSON.stringify(save.recipeArchive)");
start(0,0);evolve("fire");cast("fire");r("p.hp=0;finish(false)");assert.equal(r("JSON.stringify(save.recipeArchive)"),best);
start(0,0);evolve("fire");cast("fire");r("pause();finish(false)");assert.equal(r("JSON.stringify(save.recipeArchive)"),best);
r("save.challengeUnlocked=true");start(0,1,"dash");evolve("fire");cast("fire");win();assert.equal(r("JSON.stringify(save.recipeArchive)"),best);
 // A forged report is not the native settled report, even in an ended run.
 assert.equal(r("RecipeArchive.settle(true,{outcome:'win',hero,map,difficulty:level,duration:time,ownerId:'solo',players:[]}).length"),0);
 // Actual short Expedition settled, not a guardian victory.
 r("main();map=0;level=0;start({expedition:true});p.spear=5;p.ritualRank=3;evolveRunWeapon('spear');var q=Expedition.snapshot();Object.assign(p,q.fire);Expedition.offer();Expedition.choose('hunt');Object.assign(p,q.hunt);Expedition.offer();hit(q.boss,1e9);Expedition.update(.04);Object.assign(p,q.camp);Expedition.offer();Expedition.choose('safe')");
 assert(r("state==='over'"));assert.equal(r("JSON.stringify(save.recipeArchive)"),best);
 // Village two-body guardian must actually finish; the main body's death
 // cannot cause a partial victory record before defeating the detached arm.
 start(2,1);evolve("fire");cast("fire");r("time=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);completeGuardianVictory()");
 assert(r("guardianRun.arm&&!guardianRun.arm.dead&&!guardianRun.defeated"));assert.equal(r("JSON.stringify(save.recipeArchive)"),best);
 r("hit(guardianRun.arm,1e9);completeGuardianVictory()");assert(r("RecipeArchive.record('fire').map===2&&RecipeArchive.count()===3"));
 r("main();save.grimoireSynergy=true;openGrimoires('grimoireSynergy')");
 assert.match(a.get("panel").innerHTML,/Освоено формул: 3\/22/);
 assert.match(a.get("panel").innerHTML,/ОСВОЕНО · Охотница · Пещера · Воин/);
 assert.match(a.get("panel").innerHTML,/ОСВОЕНО · Охотница · Кровавая деревня · Воин/);
 // Migration accepts known sane data only, retains unrelated old save keys.
const injected=harness.replace("customField:123,ranger:{damage:2}","customField:123,recipeArchive:{version:1,entries:{fire:{hero:2,map:1,tier:1},multi:{hero:0,map:0,tier:0},poison:{hero:99,map:0,tier:0},spear:{hero:2,map:99,tier:0},junk:{hero:2,map:0,tier:0}}},ranger:{damage:2}");
const migrated=new Function("require","__dirname",injected+";return load;")(require,__dirname)(root);
assert.equal(migrated.run("RecipeArchive.count()"),1);assert.equal(migrated.run("save.customField"),123);assert(migrated.run("!RecipeArchive.record('multi')&&!RecipeArchive.record('poison')&&!RecipeArchive.record('junk')"));
console.log("PASS actual legal evolution, genuine cast/intercept, 30:00 guardian victory & two-part Village, no unused/death/exit/trial/Expedition/phase record, auth report, idempotent best, Grimoire display and corrupt save migration");
