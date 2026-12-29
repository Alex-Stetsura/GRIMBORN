const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]),
 h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function profile(dir){
 const a=load(dir,[390,844]),r=a.run;
 r('main();hero=7;map=0;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.crit=0;p.damage=26;p.x=p.y=0;p.echo=null;p.threadCount=0;var make=(x,y)=>({x,y,hp:10000,max:10000,type:0,dead:false,big:false,speed:0,frozen:100,bladeCD:0});var fire=()=>{enemies=[make(30,0),make(60,0),make(-60,0),make(0,90),make(0,-90),make(100,0),make(-100,0),make(0,120)];p.cool=0;p.threadCount=0;shots=[];updateWeapons(.04);return {rank:p.multi,primary:10000-enemies[0].hp,targets:enemies.filter(e=>e.hp<10000).length,shots:shots.length,hitAmounts:enemies.map(e=>10000-e.hp)}};');
 const before=r('fire()'),beforeSave=JSON.stringify([...a.storage]);
 const range=r('runUpgradeDescription(getRunUpgradeOptions().find(q=>q[0]==="Охотничий инстинкт"))');
 const ordinary=r('rankCard(getRunUpgradeOptions().find(q=>q[4]?.id==="multi"),0)');
 r('var origRoll=rollRunUpgradeChoices;rollRunUpgradeChoices=()=>[getRunUpgradeOptions().find(q=>q[4]?.id==="multi")];upgrade();selectSkill(0)');
 const after=r('fire()');
 for(let i=2;i<6;i++)r('upgrade();selectSkill(0)');
 r('p.projectileSpeed=224;rollRunUpgradeChoices=origRoll;var realEvo=getRunUpgradeOptions().find(q=>q[4]?.id==="multi"&&q[4]?.category==="evolution")');
 const evolution=r('rankCard(realEvo,0)'),preevo=r('fire()');
 // A live dash echo and a single visible target: both primary and echo
 // are actual Malkar binds; no additional thread target can distort ratio.
 const echo='enemies=[make(0,35)];p.echo=null;p.threadCount=0;p.cool=0;p.x=p.y=0;Malkar.anchor();p.x=20;updateWeapons(.04);10000-enemies[0].hp';
 const preEcho=r(echo);
 r('rollRunUpgradeChoices=()=>[realEvo];upgrade();selectSkill(0)');
 const postEcho=r(echo),postevo=r('p.x=0;p.echo=null;fire()');
 const api=r('JSON.stringify({name:RunWeaponPath.requirement("multi").name,evo:isWeaponEvolved("multi"),count:evolutionCount(),rank:p.multi,requirement:RunWeaponPath.requirement("multi")})');
 r('pause();pauseTab("build")');const arsenal=a.get("panel").innerHTML;
 return {a,r,before,after,preevo,postevo,preEcho,postEcho,range,ordinary,evolution,api,arsenal,beforeSave};
}
const x=profile(root);
assert(x.ordinary.includes("Нити</b>")&&x.ordinary.includes('data-icon="threads"')&&x.ordinary.includes("Тайное сплетение"));
assert(x.evolution.includes("Нити →")&&x.evolution.includes("Тайное сплетение")&&x.evolution.includes("+1 видимая цель")&&x.evolution.includes("+35% урона")&&x.evolution.includes('data-icon="threads"')&&x.evolution.includes("Дополнительные нити без усиления"));
assert(x.range.includes("240 → 265")&&x.range.includes("216 → 238,5")&&x.range.includes("видимым"));
assert(x.arsenal.includes("Тайное сплетение")&&x.arsenal.includes('data-icon="threads"')&&x.arsenal.includes("+35% урона"));
assert.equal(x.before.targets,1);assert.equal(x.after.targets,2);assert.equal(x.preevo.targets,6);assert.equal(x.postevo.targets,7);
assert.equal(x.postevo.shots,0);assert(Math.abs(x.postevo.primary/x.preevo.primary-1.35)<1e-7);
assert(Math.abs(x.postEcho/x.preEcho-1.35)<1e-7);
assert.deepEqual(x.preevo.hitAmounts.slice(1,6),x.postevo.hitAmounts.slice(1,6));
assert.equal(JSON.stringify([...x.a.storage]),x.beforeSave,"no persistence changes");
const info=JSON.parse(x.api);assert.equal(info.evo,true);assert.equal(info.count,1);assert.equal(info.rank,6);assert.equal(info.requirement.target,6);assert.equal(info.requirement.need,"224");
const g=x.r('grimoireSynergyPages().find(q=>q.title.includes("Тайная очередь"))');assert(g.title.includes("Тайное сплетение")&&g.description.includes("Малькар")&&g.description.includes("пробивают дополнительную цель"));
if(baseline){const y=profile(baseline);for(const k of ["before","after","preevo","postevo","preEcho","postEcho"])assert.deepEqual(JSON.parse(JSON.stringify(x[k])),JSON.parse(JSON.stringify(y[k])),k);}
function choices(dir,id){
 const a=load(dir,[390,844]),r=a.run;
 r(`main();hero=${id};map=0;level=0;start();p.multi=6;p.projectileSpeed=224;p.critPower=2.5;p.fire=5;p.bolt=5;p.armor=.14;p.spear=4;p.poison=3;`);
 a.resetSeed();
 const cards=r('JSON.stringify(getRunUpgradeOptions().map(o=>({name:o[0],id:o[4]?.id,cat:o[4]?.category,html:rankCard(o,0)})))');
 const rolls=r('JSON.stringify(Array.from({length:50},()=>rollRunUpgradeChoices().map(o=>[o[0],o[4]?.id,o[4]?.category])))');
 return {cards,rolls};
}
if(baseline)for(let id=0;id<10;id++){
 const a=choices(root,id),b=choices(baseline,id);
 assert.equal(a.rolls,b.rolls,"RNG and choice order "+id);if(id!==7)assert.equal(a.cards,b.cards,"all other classes exact cards "+id);
}
console.log("PASS Malkar actual card selection, rank1–6, +35% primary/echo, independent secondary threads, exact visible range wording and separate thread icon, one evolution, no save changes"+(baseline?"; 500 exact paired selection rolls, nine other classes byte-identical HTML and exact damage/control": ""));
