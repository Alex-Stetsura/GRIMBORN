/*
 * Permanent character progression regression. Runs the game's actual index.html
 * script entry point, menu handlers and game updates against isolated DOM and
 * localStorage stubs. Optional GRIMBORN_PROGRESSION_BASELINE is the pre-upgrade
 * checkout; the entire initial player object is compared at each difficulty.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function load(initial={},directory=root){
 const elements=new Map(),storage=new Map([
  ['grimborn_test3_exp_save_v1',JSON.stringify(initial)],
  ['grimborn_test3_exp_settings_v1',JSON.stringify({music:false,sfx:false,fps:false})]
 ]);
 const context2d=()=>new Proxy({},{
  get(o,k){if(k in o)return o[k];if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return ()=>{};},
  set(o,k,v){o[k]=v;return true;}
 });
 function get(id){
  if(!elements.has(id)){
   const classes=new Set();
   elements.set(id,{id,width:0,height:0,style:{},innerHTML:'',textContent:'',classList:{
    add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}
   },getContext:context2d,addEventListener(){},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}});
  }
  return elements.get(id);
 }
 const document={getElementById:get,createElement:()=>get('new'),querySelector:()=>null,querySelectorAll:()=>[],body:get('body'),addEventListener(){},hidden:false};
 const ctx=vm.createContext({document,console:{log(){},warn(){}},innerWidth:390,innerHeight:844,performance:{now:()=>0},requestAnimationFrame(){},addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;
 vm.runInContext('Math.random=()=>.77',ctx);
 const html=fs.readFileSync(path.join(directory,'index.html'),'utf8');
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=m[1].match(/src="([^"]+)"/);
  vm.runInContext(src?fs.readFileSync(path.join(directory,src[1].split('?')[0]),'utf8'):m[2],ctx,{filename:src?src[1]:'inline.js'});
 }
 const run=code=>vm.runInContext(code,ctx);
 if(run("state")==="lobby")run("enterOpening()");
 const panel=()=>get('panel').innerHTML;
 function click(handler){
  const button=Array.from(panel().matchAll(/<button\b([^>]*)>/g),m=>m[1]).find(attrs=>attrs.includes('onclick="'+handler+'"'));
  assert(button,'Missing button for '+handler);
  assert(!/\bdisabled\b/.test(button),'Disabled button for '+handler);
  return run(handler);
 }
 return {run,panel,click,persisted:()=>JSON.parse(storage.get('grimborn_test3_exp_save_v1')),player:()=>JSON.parse(run('JSON.stringify(p)'))};
}
const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,`expected ${expected}, got ${actual}`);
const oldSave={gold:120000,forest:true,ashlands:true,ranger:{damage:2,hp:3,unknownRangerField:11},customField:123};
const fresh=load(oldSave);
assert.equal(fresh.run('save.ranger.damage'),2);
assert.equal(fresh.run('save.ranger.hp'),3);
assert.equal(fresh.run('save.ranger.unknownRangerField'),11);
fresh.click('characterProgression()');
for(const label of ['Варвар','Некромант','Охотница','Морбиус'])assert(fresh.panel().includes(label));
assert(fresh.panel().includes('Победи Морбиуса'));
assert(!fresh.panel().includes('onclick="classPermanentMenu(\'morbius\')"'));
const before=fresh.run('save.gold');
fresh.run("classPermanentMenu('morbius');buyClassUpgrade('morbius','blood','leech')");
assert.equal(fresh.run('save.gold'),before);
fresh.click("classPermanentMenu('barbarian')");
fresh.click("classPermanentBranch('barbarian','damage')");
assert.match(fresh.panel(),/РУБЯЩАЯ СИЛА/);
fresh.click("buyClassUpgrade('barbarian','damage','damage')");
assert.equal(fresh.run('save.gold'),before-50);
assert.equal(fresh.run('save.classRanks.barbarian.damage'),1);
fresh.click("buyClassUpgrade('barbarian','damage','damage')");
assert.equal(fresh.run('save.gold'),before-135);
assert.equal(fresh.run('save.classRanks.barbarian.damage'),2);
fresh.run("buyClassUpgrade('barbarian','damage','fake');buyClassUpgrade('__proto__','damage','damage')");
assert.equal(fresh.run('save.gold'),before-135);
fresh.run('save.gold=0;buyClassUpgrade("barbarian","damage","damage")');
assert.equal(fresh.run('save.classRanks.barbarian.damage'),2);
fresh.run('save.gold=100000;for(let i=0;i<20;i++)buyClassUpgrade("barbarian","damage","damage")');
assert.equal(fresh.run('save.classRanks.barbarian.damage'),8);
const cappedGold=fresh.run('save.gold');
fresh.run('buyClassUpgrade("barbarian","damage","damage")');
assert.equal(fresh.run('save.gold'),cappedGold);
const persisted=fresh.persisted();
assert.equal(persisted.customField,123);
assert.equal(persisted.ranger.damage,2);
assert.equal(persisted.ranger.unknownRangerField,11);
const reloaded=load(persisted);
assert.equal(reloaded.run('save.classRanks.barbarian.damage'),8);
reloaded.run('hero=0;start()');
close(reloaded.player().damage,25*Math.pow(1.12,4)*1.11*1.10*1.09*1.08);
reloaded.run('hero=1;start()');
close(reloaded.player().damage,33); // No transfer across classes.
reloaded.run('hero=2;start()');
close(reloaded.player().damage,20*Math.pow(1.12,2));
assert.equal(reloaded.player().max,185); // Old ranger HP ranks untouched.

const migrated=load({gold:101,classRanks:{
 barbarian:{damage:"3.9",armor:-3,crit:999,customFuture:17},futureHero:{special:2},
 necromancer:null,morbius:{leech:"nonsense"}
}});
assert.equal(migrated.run('save.classRanks.barbarian.damage'),3);
assert.equal(migrated.run('save.classRanks.barbarian.armor'),0);
assert.equal(migrated.run('save.classRanks.barbarian.crit'),8);
assert.equal(migrated.run('save.classRanks.barbarian.customFuture'),17);
assert.equal(migrated.run('save.classRanks.futureHero.special'),2);
assert.equal(migrated.run('save.classRanks.necromancer.damage'),0);
assert.equal(migrated.run('save.classRanks.morbius.leech'),0);
assert.equal(migrated.run('save.gold'),101);

// Every node is purchased once through its actual HTML button, then the
// runtime's player fields are checked against explicit expected values.
const all=load({gold:100000,morbiusHero:true,challengeHeroes:{4:true,5:true,6:true}});
const classes=all.run('JSON.stringify(Object.entries(permanentClassDefinitions).map(([id,d])=>({id,hero:d.hero,branches:Object.entries(d.branches).map(([b,v])=>({b,nodes:v.nodes.map(n=>n[0])}))})))');
for(const def of JSON.parse(classes)){
 assert.equal(def.branches.length,3);
 assert.equal(def.branches.reduce((sum,b)=>sum+b.nodes.length,0),def.hero>=4?9:10);
 all.run('main()');all.click('characterProgression()');all.click(`classPermanentMenu('${def.id}')`);
 for(const branch of def.branches){
  all.click(`classPermanentBranch('${def.id}','${branch.b}')`);
  for(const node of branch.nodes)all.click(`buyClassUpgrade('${def.id}','${branch.b}','${node}')`);
  all.click(`classPermanentMenu('${def.id}')`);
 }
}
assert.equal(all.run('save.gold'),95800);
const getPlayer=(hero,level=0)=>{all.run(`hero=${hero};level=${level};start()`);return all.player();};
let p=getPlayer(0);
close(p.damage,25*1.12);close(p.rate,.60*.9);close(p.crit,.13);close(p.critPower,2.15);
close(p.max,195);close(p.hp,195);close(p.regen,all.run("balanceProfile().regen")+.4);close(p.speed,72*1.028);close(p.armor,.16);
close(p.classInvTime,.04);close(p.classDashCD,2.85);
all.run('p.inv=0;takeDamage(50)');
close(all.player().hp,195-50*(1-.16));close(all.player().inv,all.run("balanceProfile().inv")+.04);
all.run('p.dash=0;dash()');close(all.player().dash,2.85);

p=getPlayer(1);
close(p.damage,36.3);close(p.rate,.50*.92);close(p.range,246);close(p.projectileSpeed,195*1.08);
close(p.xpBonus,.06);close(p.magnet,60);close(p.crit,.13);close(p.max,122);close(p.regen,all.run("balanceProfile().regen")+.35+.12);close(p.armor,.04);
all.run('p.need=999;spawnCD=999;nextBoss=999;gems=[{x:p.x,y:p.y,value:2}];update(.01)');
close(all.player().xp,2.12*all.run("balanceProfile().xpScale"));

p=getPlayer(3,1);
close(p.damage,26.4);close(p.rate,.48*.92);close(p.critPower,2.12);close(p.leech,.13);
close(p.classLeechHitLimit,3.2);close(p.classLeechRecovery,.12);close(p.max,146);close(p.regen,all.run("balanceProfile().regen")+.3);close(p.speed,80*1.028);close(p.armor,.05);close(p.classInvTime,.04);close(p.classDashCD,2.85);
all.run('p.hp=10;p.crit=0;p.leechBudget=100;hit({x:0,y:0,type:0,hp:999,max:999,dead:false},100,"normal")');
close(all.player().hp,13.2);
p=getPlayer(3,0);
all.run('p.leechBudget=0;updatePlayer(1)');close(all.player().leechBudget,all.run("balanceProfile().leechBase+Math.min(balanceProfile().leechMax,p.leech*balanceProfile().leechFactor)+.12"));

// Ranger menu, cost and formula remain the same.
const ranger=load({gold:900,ranger:{damage:2,revives:1}});
ranger.click('characterProgression()');assert.match(ranger.panel(),/Охотница/);assert.doesNotMatch(ranger.panel(),/Следопыт/);
ranger.click('rangerPermanentMenu()');for(const branch of ['МЕТКОСТЬ','ТРОПА ОХОТЫ','ЛЕСНАЯ ЗАЩИТА'])assert(ranger.panel().includes(branch));
assert.doesNotMatch(ranger.panel(),/Следопыт/);ranger.click("rangerPermanentBranch('damage')");assert.match(ranger.panel(),/ОСТРЫЕ СТРЕЛЫ/);assert.match(ranger.panel(),/Ранг 2\/8/);
ranger.click("buyRangerUpgrade('damage',8,'damage')");
assert.equal(ranger.run('save.ranger.damage'),3);assert.equal(ranger.run('save.gold'),780);
ranger.run('hero=2;start()');
close(ranger.player().damage,20*Math.pow(1.12,3));
assert.equal(ranger.player().rangerRevives,1);

const baseline=process.env.GRIMBORN_PROGRESSION_BASELINE;
const noRanks={morbiusHero:true};
const original=baseline?load(noRanks,baseline):null;
const changed=load(noRanks);
const base=[{hp:175,damage:25,speed:72,rate:.60,range:125,leech:0},{hp:110,damage:33,speed:78,rate:.50,range:240,leech:0},
 {hp:125,damage:20,speed:91,rate:.31,range:240,leech:0},{hp:132,damage:24,speed:80,rate:.48,range:240,leech:.12}];
for(let h=0;h<4;h++)for(let level=0;level<3;level++){
 const init=`hero=${h};level=${level};start()`;
 changed.run(init);
 const player=changed.player();
 for(const [key,value] of Object.entries(base[h]))close(player[key],value);
 close(player.regen,changed.run("balanceProfile().regen+heroInnateRegen(hero)"));close(player.armor,h===0?.10:0);
 if(original){original.run(init);assert.deepEqual(player,original.player());}
}
console.log('PASS: all 84 bought class nodes, costs/caps, lock, isolation, migration/reload, ranger compatibility, combat effects, no-upgrade stats on 3 difficulties'+(original?' (entire player object matches baseline)':''));
