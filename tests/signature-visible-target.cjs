/* Native archetype signature targeting, simulated viewport clipping.
 * Real rank card and actual weapon cast/automatic primary; no device claim.
 * Usage: node --expose-gc tests/signature-visible-target.cjs [old checkout] */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('const ctx=vm.createContext({crypto:','const vv={offsetLeft:0,offsetTop:0,width:viewport[0],height:viewport[1],scale:1,addEventListener(){}};const ctx=vm.createContext({visualViewport:vv,crypto:')
 .replace('return {run,get,storage,','return {vv,run,get,storage,');
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
function trace(dir,w,h,old){
 let a=load(dir,[w,h]),r=a.run;
 r(`save.campaign.unlocked.fill(true);var qaChoices=[],origPanel=rankPanel;rankPanel=function(choices){qaChoices=choices;return origPanel(choices);};
 function fixture(dx,dy){return{x:p.x+dx,y:p.y+dy,type:0,hp:10000,max:10000,dead:false,big:false,speed:0,frozen:100,bladeCD:0};}
 function setup(){
   main();hero=7;map=0;level=0;chosenChallenge=null;if(!HeroBuilds.choose(7,"twinconverge"))throw Error("choice");
   start({cinematic:false});encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;p.need=1e9;p.crit=0;p.cool=0;p.hp=p.max;
   let got=false;for(let x=-160;x<=160&&!got;x+=20)for(let y=-160;y<=160&&!got;y+=20)if(!LocationGeometry.blocked(map,x,y,12)&&[[30,0],[-60,0],[12,70],[-17,0]].every(([dx,dy])=>!LocationGeometry.firstBlock(map,x,y,dx,dy,12))){p.x=x;p.y=y;got=true;}
   if(!got)throw Error('no terrain fixture');
   p.lv=8;p.starCompass=3;p.rushRank=1;enemies=[fixture(30,0)];clearProjectiles();
   if(!HeroBuilds.signatureReady())throw Error("not ready");
   let idx=-1;for(let i=0;i<200&&idx<0;i++){let seed=100+i;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);upgrade();idx=qaChoices.findIndex(q=>q[4]?.category==="signature");}
   if(idx<0)throw Error("no genuine signature card");window.selectSkill(idx);
   if(!HeroBuilds.signatureStatus().includes("применений 0"))throw Error("not learned");
   weaponDefinitions.get("starCompass").fire(enemies[0]);if(!HeroBuilds.signatureStatus().includes("ЗАРЯД"))throw Error("not charged");
   clearProjectiles();p.starCompassCD=999;p.cool=0;
 }`);
 const rows=[];
 for(const scenario of ['full-hidden','clipped-hidden','clipped-alternate','clipped-partial','restored','full-alternate']){
  a.resetSeed();Object.assign(a.vv,{offsetLeft:0,offsetTop:0,width:w,height:h,scale:1});
  r('setup()');
  // Body at x=-60 is nearer than the visible alternative, but its entire
  // silhouette is clipped when browser viewport starts 35 CSS px left of centre.
  if(scenario.startsWith('clipped')||scenario==='restored')Object.assign(a.vv,{offsetLeft:w/2-35,width:w/2+35});
  r(`var primary=fixture(30,0),hidden=fixture(-60,0),alternate=fixture(12,70),partial=fixture(-17,0);enemies=[primary,${scenario==='clipped-partial'?'partial':'hidden'}${scenario.includes('alternate')?',alternate':''}];`);
  if(scenario==='restored')Object.assign(a.vv,{offsetLeft:0,width:w});
  const visible=JSON.parse(r('JSON.stringify(enemies.map(e=>visibleCombatBody(e)))'));
  A.equal(visible[0],true);
  A.equal(visible[1],!(scenario==='clipped-hidden'||scenario==='clipped-alternate'));
  if(scenario.includes('alternate'))A(visible[2]);
  const immune=JSON.parse(r('JSON.stringify({save,range:p.range,damage:p.damage})'));
  r('updateWeapons(.04)');
  A.equal(r('JSON.stringify({save,range:p.range,damage:p.damage})'),JSON.stringify(immune));
  const result=JSON.parse(r('JSON.stringify({hp:enemies.map(e=>e.hp),status:HeroBuilds.signatureStatus(),casts:p.buildCasts,range:p.range,fx:p.sealFx.length,cool:p.cool})'));
  A(result.hp[0]<10000);A.equal(result.casts,1);
  if(scenario==='clipped-hidden'&&!old){A.equal(result.hp[1],10000);A(result.status.includes('применений 0')&&result.status.includes('ЗАРЯД'));}
  else if(scenario==='clipped-alternate'&&!old){A.equal(result.hp[1],10000);A(result.hp[2]<10000);A(result.status.includes('применений 1'));}
  else {A(result.hp[1]<10000);A(result.status.includes('применений 1'));}
  rows.push({scenario,visible,result});
 }
 a=null;global.gc?.();return rows;
}
const results=[];
for(const [w,h] of [[390,844],[844,390]]){
 const current=trace(root,w,h,false);
 if(before){const baseline=trace(before,w,h,true);
  for(let i=0;i<current.length;i++)if(!['clipped-hidden','clipped-alternate'].includes(current[i].scenario))A.deepEqual(current[i],baseline[i]);
  results.push({viewport:[w,h],before:baseline,after:current});
 }else results.push({viewport:[w,h],after:current});
}
console.log(JSON.stringify({physicalIPhone:false,results},null,2));
