/* True difficulty-specific finite run ranks, exposed in the actual card; no invented caps. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
let count=0;
for(const view of [[390,844],[844,390]]){
 const apps=[load(before,view),load(root,view)];
 const snap=a=>a.run('JSON.stringify({p,save,state,gold,kills,time,enemies,shots,fx})');
 const pair=code=>{let ret=apps.map(a=>a.run(code));A.equal(snap(apps[0]),snap(apps[1]));return ret};
 for(const tier of [0,1,2]){
  apps.forEach(a=>a.resetSeed());
  pair(`main();hero=0;map=0;level=${tier};start({cinematic:false});p.speed=70;p.regen=.10;p.need=1e9;spawnCD=nextBoss=9999;p.cool=1e9;p.lv=4`);
  for(const [name,field,cap] of [['Регенерация','runRegenRank',tier===1?4:3],['Лёгкая поступь','runSpeedRank',tier===1?5:4]]){
   const code='getRunUpgradeOptions().find(o=>o[0]==='+JSON.stringify(name)+')';
   if(tier===0){
    const cards=apps.map(a=>a.run('rankCard('+code+',0)'));A.equal(cards[0],cards[1]);A(!cards[1].includes('class="pips"'));count++;continue;
   }
   for(let rank=0;rank<cap;rank++){
    const cards=apps.map(a=>a.run('rankCard('+code+',0)'));
    A(cards[1].includes('<strong>'+rank+' → '+(rank+1)+'/'+cap+'</strong>'));
    A.equal((cards[1].match(/class="next"/g)||[]).length,1);A.equal((cards[1].match(/class="lit"/g)||[]).length,rank);
    A.equal(cards[1].match(/<small>(.*?)<\/small>/)?.[1],cards[0].match(/<small>(.*?)<\/small>/)?.[1],'real effect preview unchanged');
    // Actual choice execution with legal options; no rank/stat injection.
    pair('var oldRoll175=rollRunUpgradeChoices;rollRunUpgradeChoices=()=>['+code+'];upgrade()');
    A(apps[1].get('panel').innerHTML.includes('<strong>'+rank+' → '+(rank+1)+'/'+cap+'</strong>'));
    pair('selectSkill(0);rollRunUpgradeChoices=oldRoll175');A(apps[1].run('p.'+field+'==='+ (rank+1)));count++;
   }
   for(const a of apps)A(a.run('!'+code),'rank cap removes actual option');
  }
  for(const a of apps)A(a.run(`['veilRank','hunterRank','emberRank','rushRank','ritualRank','giantRank','shadowStep','execution','farHunt','closeOath','crowdGuard','areaRank'].every(id=>runPassiveDefinitions.find(d=>d.id===id)?.max===4)&&runPassiveDefinitions.find(d=>d.id==='wardRank')?.max===3`));
 }
}
console.log('PASS',count,'paired actual rank cards and legal selections; pure visual rank disclosure, original caps/values');
