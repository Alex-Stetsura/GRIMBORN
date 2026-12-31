// Actual ordinary spawn rules at an elapsed 15 minutes. Reset the isolated
// crowd between draws to enumerate possible types, not to simulate density.
const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",raw+";return load;")(require,__dirname);
const a=load(root,[390,844]),r=a.run,all=new Set(),rows=[];
const counts=[6,9,7,7,7,7,7,7];
for(let m=0;m<8;m++){
 a.resetSeed();
 r(`main();map=${m};hero=2;save.campaign.unlocked.fill(true);start({cinematic:false});time=900;var ids=new Set();for(let j=0;j<1800;j++){enemies=[];spawn(false);if(enemies.length){if(enemies[0].big)throw Error("ordinary spawn returned boss");ids.add(enemies[0].type);}}`);
 const ids=JSON.parse(r('JSON.stringify([...ids].sort((a,b)=>a-b))'));A.equal(ids.length,counts[m]);
 const names=JSON.parse(r('JSON.stringify([...ids].sort((a,b)=>a-b).map(i=>MapEnemyNames[i]||["Скелет","Призрак","Кровавый демон","Падший рыцарь","Лесной мученик","Пепельный рейдер","Хранитель оберега","Морбиус"][i]))'));
 A(names.every(Boolean));A.equal(new Set(names).size,ids.length);
 for(const id of ids){A(!all.has(id),"ordinary ID "+id+" repeated on different maps");all.add(id);}
 rows.push({map:m+1,name:r("CampaignProgress.maps[map].name"),count:ids.length,ids,names});
}
A.equal(all.size,57);console.log(JSON.stringify({total:all.size,drawsPerMap:1800,elapsed:900,rows},null,2));
