/* Native game update, actual movement through altar, not forced pickup. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
for(const hz of [22,60])for(const owned of [false,true]){
 const a=load(root,[390,844]),r=a.run;
 r(`main();hero=2;level=0;map=0;save.mapChart=${owned};start();spawnCD=nextBoss=1e9;p.hp=1200;p.max=2000;p.regen=0;p.need=p.cool=1e9;enemies=[];clearProjectiles();gems=[];encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;Math.random=()=>.99;time=360;p.x=p.y=0;altar={x:44,y:0,used:false};mx=1;var baseDamage=p.damage,expectedGain=Economy.amount(Economy.altar),startX=p.x;`);
 A(r('!GoldAltar.activation()&&GoldAltar.draw()&&(!save.mapChart||GoldAltar.marker())'));
 let hitAt;
 for(let t=0;t<hz*2;t++){
  const prev=r('gold');r(`update(1/${hz})`);
  if(r('GoldAltar.activation()')){hitAt=r('time');A(r('p.x>startX&&Math.abs(p.x-44)<25'));A(r('!altar&&!GoldAltar.marker()&&p.hp===p.max&&p.damage===baseDamage*1.15'));A(Math.abs(r('gold')-prev-r('expectedGain')-r(`Economy.income[level]*Economy.multiplier()/(1800*${hz})`))<1e-8);break;}
 }
 A(hitAt,'walked into pickup');
 // Actual same state is no longer collectible, but shrine remains visible.
 A(r('GoldAltar.draw()&&GoldAltar.activation().age===0'));
 const startGold=r('gold');
 for(let i=0;i<Math.ceil(.4*hz);i++)r(`update(1/${hz})`);
 A(r('GoldAltar.activation().age>=.4-1e-8&&GoldAltar.motes().length>0&&GoldAltar.drawActivationMotes()&&p.x>44'));
 const pts=r('JSON.stringify(GoldAltar.motes())');const age=r('GoldAltar.activation().age');
 r('pause()');for(let i=0;i<hz;i++)r(`update(1/${hz})`);
 A.equal(r('GoldAltar.activation().age'),age);A.equal(r('JSON.stringify(GoldAltar.motes())'),pts);
 r('resume();mx=1');
 for(let i=0;i<hz;i++)r(`update(1/${hz})`);
 A(r('!GoldAltar.activation()&&!GoldAltar.draw()&&!GoldAltar.drawActivationMotes()&&p.damage===baseDamage*1.15&&p.hp===p.max'));
 A(Math.abs(r('gold')-startGold-r(`(Economy.income[level]*Economy.multiplier()/1800)*(${Math.ceil(.4*hz)+hz}/${hz})`))<1e-7,'exactly one reward');
 // Death cleanup, new-run cleanup, and a return to the menu.
 r('altar={x:p.x,y:p.y,used:false};mx=0;');r(`update(1/${hz})`);A(r('GoldAltar.activation()'));r('p.hp=0;');r(`update(1/${hz})`);A(r('state==="over"&&!GoldAltar.activation()'));
 r('main();start();spawnCD=nextBoss=1e9;p.need=p.cool=1e9;enemies=[];morbiusEncounterDone=true;altar={x:p.x,y:p.y,used:false};');r(`update(1/${hz})`);A(r('GoldAltar.activation()'));r('main();start()');A(r('!GoldAltar.activation()&&!altar'));
 console.log(`PASS ${hz} Hz, map=${owned}: walk-through, exact single payout, moving trail, pause, completion, lethal and restart cleanup`);
}
