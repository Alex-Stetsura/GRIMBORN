/* Controlled real-game DPS comparison, not a human skill estimate.
 * Twelve stationary foes in a close pack, one weapon isolated, 30 seconds. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"weapons.cjs"),"utf8").split("const app=load(root)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const ids=["chakram","runeMine","hammer","vortex","boneShield","voidBeam","raven","graveChain","funeralLantern"],rows=[];
for(const id of ids){
 const row={id};
 for(const [rank,evolution] of [[1,false],[5,false],[5,true]]){
  const app=load(root),r=app.run;
  r(`hero=2;level=0;map=0;start();p.crit=0;p.damage=30;p.cool=999;p.need=1e9;spawnCD=999;nextBoss=999;p.${id}=${rank};enemies=Array.from({length:12},(_,i)=>({x:p.x+40+(i%4)*16,y:p.y+Math.floor(i/4)*24-24,type:0,hp:100000,max:100000,dead:false,big:false,speed:0,damage:0,hit:0,bladeCD:0}));`);
  if(evolution)assert(r(`p[weaponSynergies[${JSON.stringify(id)}].passive]=3;evolveRunWeapon(${JSON.stringify(id)})`));
  r('for(let i=0;i<750;i++){time+=.04;updateWeapons(.04);updatePlayerShots(.04)}');
  row[evolution?"evolved":rank===1?"rank1":"rank5"]=Math.round(r("enemies.reduce((s,e)=>s+e.max-e.hp,0)")/30*10)/10;
 }
 rows.push(row);
}
console.table(rows);
for(const id of ["raven","graveChain","funeralLantern"]){
 const row=rows.find(x=>x.id===id);assert(row.rank1>0&&row.rank5>row.rank1&&row.evolved>row.rank5);
}
