/* Controlled archetype parity: actual menu selection, start, native attack,
 * and projectile update on visible ordinary enemies. All 30 choices × 3 tiers;
 * no claim about full campaign completion or real co-op network. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const candidate=path.resolve(process.argv[2]||path.join(__dirname,"..")), baseline=path.resolve(process.argv[3]||candidate);
const harness=fs.readFileSync(path.join(baseline,"tests","regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,path.join(baseline,"tests"));
const a=load(candidate),b=load(baseline),ids=JSON.parse(a.run("JSON.stringify(heroes.map((_,i)=>HeroBuilds.list(i).map(d=>d.id)))"));
let pairs=0;
for(let h=0;h<ids.length;h++)for(const id of ids[h])for(const tier of [0,1,2]){
 const code=`save.ranger.damage=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};main();map=0;hero=${h};level=${tier};openHeroBuilds();selectHeroBuild('${id}');main();start();p.crit=0;p.cool=999;p.need=1e9;spawnCD=999;nextBoss=999;enemies=Array.from({length:6},(_,i)=>({x:p.x+[50,65,75,-40,35,0][i],y:p.y+[0,20,-20,0,-12,155][i],type:0,hp:5000,max:5000,dead:false,big:false,speed:0,damage:0,bladeCD:0}));if(!enemies.every(visibleCombatBody))throw Error("fixture hidden");
 for(let i=0;i<6;i++){time+=.6;shoot(enemies[0]);for(let j=0;j<20;j++)updatePlayerShots(.03);}
 JSON.stringify({active:HeroBuilds.active().id,stats:[p.hp,p.damage,p.speed,p.rate,p.max,p.cool,p.buildCasts,p.leinadWebCD],enemies:enemies.map(e=>({hp:e.hp,x:e.x,y:e.y,frozen:e.frozen,slow:e.chainSlowUntil})),shots:shots.map(q=>({x:q.x,y:q.y,vx:q.vx,vy:q.vy,life:q.life,kind:q.kind,damage:q.damage,pierce:q.pierce})),gold,kills,evolution:evolutionCount()})`;
 a.resetSeed();b.resetSeed();const before=b.run(code),after=a.run(code);
 A.equal(before,after,"native visible archetype parity "+h+" "+id+" "+tier);pairs++;
}
console.log("PASS "+pairs+" identical visible archetype cases, all 10 heroes × 3 choices × 3 difficulties");
