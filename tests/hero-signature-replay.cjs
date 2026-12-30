/* Exact pre-signature deterministic replay across all 30 existing paths;
 * paired level cards preserve two original choices and RNG on opt-in offers. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const candidate=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=path.resolve(process.argv[3]||path.join(__dirname,'../../gb90-progression-base'));
const h=fs.readFileSync(path.join(candidate,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,path.join(candidate,'tests'));
const a=load(candidate),b=load(baseline),ids=JSON.parse(a.run('JSON.stringify(heroes.map((_,i)=>HeroBuilds.list(i).map(d=>d.id)))'));
let replay=0,rolls=0,offers=0,defense=0;
for(let hero=0;hero<10;hero++)for(const id of ids[hero]){
 const code=`save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};main();hero=${hero};level=0;map=0;HeroBuilds.choose(hero,'${id}');var seed=12345678;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);start();p.need=1e9;for(let i=0;i<1500&&state==='play';i++){if(i%50===0){mx=Math.cos(i*.03);my=Math.sin(i*.03);}if(i%200===0)dash();time+=0;anim+=.04;update(.04);}JSON.stringify({x:p.x,y:p.y,hp:p.hp,max:p.max,damage:p.damage,rate:p.rate,level:p.lv,kills,state,seed,shots:shots.length,enemies:enemies.map(e=>[e.type,e.hp,e.x,e.y,e.dead]),save:JSON.stringify(save),build:p.buildId||'default'})`;
 A.equal(a.run(code),b.run(code),hero+' '+id+' old path replay');replay++;
 if(id==='default')continue;const t=a.run(`HeroBuilds.signatureData(HeroBuilds.get('${id}'))`);
 const reset=`save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};main();hero=${hero};level=0;map=0;HeroBuilds.choose(hero,'${id}');start();p['${t.weapon}']=3;p[weaponSynergies['${t.weapon}'].passive]=1;`;
 a.run(reset);b.run(reset);
 for(let lv of [8,9,10,11])for(let i=0;i<8;i++){
  const roll=`p.lv=${lv};var rr=${7431+i};Math.random=()=>((rr=Math.imul(rr,1664525)+1013904223>>>0)/4294967296);JSON.stringify({rows:rollRunUpgradeChoices().map(o=>({name:o[0],cat:o[4]?.category,id:o[4]?.id})),rng:Math.random()})`;
  const old=JSON.parse(b.run(roll)),now=JSON.parse(a.run(roll));A.equal(old.rng,now.rng);rolls++;
  const sig=now.rows.find(o=>o.cat==='signature');if(!sig){A.deepEqual(now,old);if(lv%3===0)defense++;continue;}
  A(lv%3===2&&sig.id===id);offers++;A.equal(now.rows.length,old.rows.length);const unchanged=now.rows.filter(o=>o.cat!=='signature');A.equal(unchanged.length,2);A(unchanged.every(o=>old.rows.some(x=>JSON.stringify(x)===JSON.stringify(o))));
  const removed=old.rows.find(o=>!unchanged.some(x=>JSON.stringify(x)===JSON.stringify(o)));A(removed.cat!=='evolution');if(removed.cat==='weapon')A(a.run(`p['${removed.id}']<=('${removed.id}'==='multi'?1:0)`));
  else A(!['Живучесть','Закалка','Регенерация','Броня','Страж рассвета','Шаг тени','Лёгкая поступь','Вампиризм'].includes(removed.name));
 }
}
A(replay===30&&rolls===640&&offers>80&&defense===160);
console.log(JSON.stringify({replay,rolls,offers,defense,secondsPerReplay:60,actualEngine:true},null,2));
