/* Controlled archetype budget check: 30s real weapon updates, zero meta ranks,
 * stationary pack/single at short and long range. This is NOT a survival win rate. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname),rows=[];
for(let h=0;h<10;h++){
 const names=load(root).run(`JSON.stringify(HeroBuilds.list(${h}).map(d=>d.id))`);
 for(const id of JSON.parse(names)){
  const row={hero:h,id};
  for(const scenario of ["single","pack","far"]){
   const a=load(root),r=a.run;
   r(`save.ranger.damage=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};main();hero=${h};level=0;HeroBuilds.choose(hero,'${id}');start();p.crit=0;p.need=1e9;spawnCD=999;nextBoss=999;let origin=p.x;enemies=Array.from({length:${scenario==="pack"?6:1}},(_,i)=>({x:p.x+${scenario==="far"?155:55}+(i%3)*12,y:p.y+(i%2?18:-12),type:0,hp:1e6,max:1e6,dead:false,big:${scenario==="single"},speed:0,damage:0,bladeCD:0}));`);
   r("for(let i=0;i<750;i++){time+=.04;updateWeapons(.04);updatePlayerShots(.04)}");
   row[scenario]=Math.round(r("enemies.reduce((s,e)=>s+e.max-e.hp,0)")/30*10)/10;
  }
  rows.push(row);
 }
}
console.table(rows);
if(process.argv[2])fs.writeFileSync(process.argv[2],"hero,id,single_dps,pack_dps,far_dps\n"+rows.map(r=>[r.hero,r.id,r.single,r.pack,r.far].join(",")).join("\n")+"\n");
for(const row of rows)assert(Number.isFinite(row.single)&&Number.isFinite(row.pack)&&Number.isFinite(row.far));
