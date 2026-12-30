/* Native opt-in archetype progression. Controlled legal rank fixtures, actual
 * weapon fire and native action callbacks, no full-run/device claims. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv[3]&&path.resolve(process.argv[3]);
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'));
const a=load(root,[390,844]),r=a.run;
r(`save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};save.campaign.unlocked.fill(true);
 var qaChoices=[],qaRankPanel=rankPanel;rankPanel=function(choices){qaChoices=choices;return qaRankPanel(choices);};
 var qaBig,qaClose,qaOther,qaRear,qaFar,qaSide,qaRing,qaFrozen;
 function qaPos(){
  let found=false;for(let i=0;i<60&&!found;i++){const q=LocationGeometry.free(0,(i%10)*300,Math.floor(i/10)*300,12);if([[175,0],[0,170],[0,-175],[-80,0],[80,40],[-50,-25]].every(([dx,dy])=>!LocationGeometry.firstBlock(0,q.x,q.y,dx,dy,12))){Object.assign(p,q);found=true;}}if(!found)throw Error('no terrain fixture');
 }
 function qaMob(dx,dy,big=false){return{x:p.x+dx,y:p.y+dy,type:0,hp:1e6,max:1e6,dead:false,big,speed:0,damage:0,bladeCD:0,frozen:0,chainSlowUntil:0,webSlowUntil:0};}
 function qaEnemies(){qaBig=qaMob(45,0,true);qaClose=qaMob(30,8);qaOther=qaMob(64,22);qaRear=qaMob(-46,0);qaFar=qaMob(0,170);qaSide=qaMob(0,-155);qaRing=qaMob(75,-24);qaFrozen=qaMob(40,-25);qaFrozen.frozen=.5;qaFrozen.chainSlowUntil=time+3;qaClose.hp=4e5;enemies=[qaBig,qaClose,qaOther,qaRear,qaFar,qaSide,qaRing,qaFrozen];p.dx=1;p.dy=0;p.range=220;p.leinadWebCD=3;}
 function qaStart(heroId,id,tier){main();hero=heroId;level=tier;map=0;chosenChallenge=null;HeroBuilds.choose(heroId,id);start();p.hp=p.max;p.crit=0;p.need=1e9;p.cool=0;p.inv=0;spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;qaPos();qaEnemies();clearProjectiles();}
 function qaSeed(seed){Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
 function qaLearn(){const id=HeroBuilds.active().id,t=HeroBuilds.signatureData();p.lv=8;p[t.weapon]=3;p[weaponSynergies[t.weapon].passive]=1;
  if(!HeroBuilds.signatureReady())throw Error('not ready '+JSON.stringify({id,t,pv:p.lv,w:p[t.weapon],partner:p[weaponSynergies[t.weapon].passive],status:HeroBuilds.signatureStatus(),hp:p.hp,challenge:p.challenge,chosenChallenge,exp:Expedition.active(),coop:window.CampaignCoop?.active}));let index=-1;
  for(let k=0;k<200&&index<0;k++){qaSeed(100+k);upgrade();index=qaChoices.findIndex(o=>o[4]?.category==='signature');}
  if(index<0)throw Error('no offered signature '+id);
  let markup=$('panel').innerHTML;const before=JSON.stringify(save),beforeStats=JSON.stringify([p.damage,p.rate,p.max,p.speed,p[t.weapon],p[weaponSynergies[t.weapon].passive],evolutionCount()]);window.selectSkill(index);let afterStats=JSON.stringify([p.damage,p.rate,p.max,p.speed,p[t.weapon],p[weaponSynergies[t.weapon].passive],evolutionCount()]);return {markup,saveSame:before===JSON.stringify(save),statsSame:beforeStats===afterStats,choices:qaChoices.length};
 }
 function qaTarget(id){if(['axebreaker','gravejudgment'].includes(id))return qaBig;if(id==='eagleeye')return qaFar;if(id==='bloodfang')return qaClose;if(['moonhex','silkweaver','spiderhunter'].includes(id))return qaFrozen;return qaClose;}
 function qaFire(){const t=HeroBuilds.signatureData();weaponDefinitions.get(t.weapon).fire(qaTarget(t.id));}
 var qaBefore=null;
 function qaAction(id){const t=HeroBuilds.signatureData();qaEnemies();p.hp=id==='berserkgore'?p.max*.40:p.max;p.dash=0;p.cool=0;p.inv=0;qaBefore=qaOutcome();
  if(t.action==='dash'){dash();return;}
  if(t.action==='block'){p.buildGuardUntil=0;p.wardCD=100;takeDamage(40,{sourceX:p.x+40,sourceY:p.y,x:p.x+40,y:p.y,sourceType:0,kind:'contact'});return;}
  shoot(qaTarget(id));
 }
 function qaOutcome(){return JSON.stringify({hp:p.hp,cool:p.cool,dash:p.dash,web:p.leinadWebCD,shots:shots.length,enemies:enemies.map(e=>({x:e.x,y:e.y,hp:e.hp,frozen:e.frozen,slow:e.chainSlowUntil}))});}
`);
const ids=JSON.parse(r('JSON.stringify(heroes.map((_,i)=>HeroBuilds.list(i).map(d=>d.id).slice(1)))'));
let rows=[],costChecks=0;
for(let hero=0;hero<10;hero++)for(const id of ids[hero]){
 r(`qaStart(${hero},'${id}',0)`);
 A(r('!HeroBuilds.signatureReady()&&HeroBuilds.signatureOption()===null'));
 const t=r('HeroBuilds.signatureData()');A(t&&t.id===id);
 r(`p.lv=7;p['${t.weapon}']=3;p[weaponSynergies['${t.weapon}'].passive]=1`);A(r('!HeroBuilds.signatureReady()'));
 r(`p.lv=8;p['${t.weapon}']=2`);A(r('!HeroBuilds.signatureReady()'));r(`p['${t.weapon}']=3;p[weaponSynergies['${t.weapon}'].passive]=0`);A(r('!HeroBuilds.signatureReady()'));
 const card=r('qaLearn()');A(card.statsSame&&card.saveSame&&card.choices===3);A(card.markup.includes('ЛИЧНЫЙ ПРИЁМ')&&card.markup.includes(t.name)&&card.markup.includes('КД'));
 A(r('HeroBuilds.signatureOption()===null&&HeroBuilds.signatureStatus().includes("применений 0")'));
 // A cast of a different weapon or other hero cannot charge it.
 r(`GameEvents.emit('weapon:cast',{kind:'${t.weapon}',hero:(hero+1)%10});GameEvents.emit('weapon:cast',{kind:'not-a-weapon',hero});`);A(r('!HeroBuilds.signatureStatus().includes("ЗАРЯД")'));
 r('qaFire()');A(r('HeroBuilds.signatureStatus().includes("ЗАРЯД")'),id+' native weapon cast');
 r('var old=HeroBuilds.signatureStatus();qaFire()');A(r('HeroBuilds.signatureStatus()===old'),id+' single charge');
 // Actual player action, not manual event. Reposition a controlled target set
 // after the weapon cast to ensure each declared branch is eligible.
 r(`qaAction('${id}')`);const out=r('HeroBuilds.signatureStatus()');A(out.includes('применений 1'),id+' actual consumption: '+out+' '+r('JSON.stringify({W,H,p:{x:p.x,y:p.y,range:p.range},far:qaFar,side:qaSide,lineFar:!!LocationGeometry.firstBlock(map,p.x,p.y,qaFar.x-p.x,qaFar.y-p.y,0),lineSide:!!LocationGeometry.firstBlock(map,p.x,p.y,qaSide.x-p.x,qaSide.y-p.y,0)})'));
 const effect=JSON.parse(r('qaOutcome()')),before=JSON.parse(r('qaBefore'));
 const moved=effect.enemies.filter((q,i)=>Math.hypot(q.x-before.enemies[i].x,q.y-before.enemies[i].y)>.01).length;
 const frozen=effect.enemies.filter((q,i)=>q.frozen>before.enemies[i].frozen+1e-8).length;
 const slowed=effect.enemies.filter((q,i)=>q.slow>before.enemies[i].slow+1e-8).length;
 const extraShots=effect.shots-before.shots;
 if(['axebreaker','gravebind','berserkgore','witchbrew','echoquake','pathfinder','veilward'].includes(id))A(moved>0,id+' displacement');
 if(['bonechain','bloodfang','twinwhirl','moonhex'].includes(id))A(frozen>0,id+' freeze');
 if(['ironcircle','echohymn'].includes(id))A(slowed>0,id+' slow');
 if(['eagleeye','nightflock'].includes(id))A(extraShots>=2,id+' distinct actual projectile');
 if(id==='silkweaver')A(Math.abs(effect.web-(before.web-.9))<1e-8);
 if(id==='shieldvow')A(effect.hp<before.hp&&effect.hp>before.hp-40);
 if(['gravejudgment','twinconverge','spiderhunter'].includes(id))A(effect.enemies.some((q,i)=>q.hp<before.enemies[i].hp),id+' native damage');
 if(t.action==='dash')A(r(`Math.abs(p.dash-runDashCooldown()-${t.cost})<1e-8`));if(t.action==='block')A(r('Math.abs(p.cool-.25)<1e-8'));
 r(`qaAction('${id}')`);A(r('HeroBuilds.signatureStatus().includes("применений 1")'),id+' cannot consume second without charge');
 r(`time+=${t.cooldown}+1;qaEnemies();qaFire();`);A(r('HeroBuilds.signatureStatus().includes("ЗАРЯД")'),id+' recharge');
 r('time+=6.01');A(r('!HeroBuilds.signatureStatus().includes("ЗАРЯД")'));r(`qaAction('${id}')`);A(r('HeroBuilds.signatureStatus().includes("применений 1")'),id+' expired charge');
 r(`qaStart(${hero},'${id}',0)`);A(r('!HeroBuilds.signatureStatus().includes("применений")'),id+' reset');
 // The exact direct attack cost is charged only on a qualifying action.
 if(t.action==='basic'){
  r(`qaLearn();qaFire();qaEnemies();p.hp='${id}'==='berserkgore'?p.max*.40:p.max;var qaE=qaTarget('${id}');var qaD=HeroBuilds.active();var expected=p.damage*(typeof qaD.mult==='function'?qaD.mult(qaE):qaD.mult)*(1-${t.cost});var actual=-1;HeroBuilds.basic(qaE,false,(e,f,damage)=>{actual=damage});`);
  A(r('Math.abs(actual-expected)<1e-8&&HeroBuilds.signatureStatus().includes("применений 1")'),id+' exact direct price');costChecks++;
 }
 r(`main();hero=${hero};openHeroBuilds();selectHeroBuild('${id}');`);A(a.get('panel').innerHTML.includes('ЛИЧНЫЙ ПРИЁМ')&&a.get('panel').innerHTML.includes(t.name));

 rows.push({hero,id,weapon:t.weapon,action:t.action,cost:t.cost,moved,frozen,slowed,extraShots,effect});
}
// Trials, co-op and neutral choices do not create or charge a signature.
r(`qaStart(0,'default',0);p.lv=40;`);A(r('HeroBuilds.signatureOption()===null&&HeroBuilds.signatureStatus()===""'));
r(`qaStart(0,'axebreaker',0);p.lv=8;p.hammer=3;p.giantRank=1;window.CampaignCoop={active:true}`);A(r('!HeroBuilds.signatureReady()&&HeroBuilds.signatureOption()===null'));r('delete window.CampaignCoop');
r(`qaStart(0,'axebreaker',0);p.lv=8;p.hammer=3;p.giantRank=1;chosenChallenge='solo'`);A(r('!HeroBuilds.signatureReady()'));r('chosenChallenge=null');
// Compare ordinary legal rolls against the unmodified snapshot when not
// pursuing a signature: same choices and RNG values, all ten heroes.
let neutral=0;if(baseline){const b=load(baseline,[390,844]);for(let hero=0;hero<10;hero++)for(let tier=0;tier<3;tier++){
 const code=`save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};main();hero=${hero};level=${tier};map=0;HeroBuilds.choose(hero,'default');start();p.lv=8;p.hammer=3;p.giantRank=1;var qa=12345678;Math.random=()=>((qa=Math.imul(qa,1664525)+1013904223>>>0)/4294967296);JSON.stringify({choices:rollRunUpgradeChoices().map(o=>[o[0],o[4]]),rng:Math.random(),stats:[p.damage,p.rate,p.speed,p.max]})`;
 A.equal(r(code),b.run(code));neutral++;
}}
console.log(JSON.stringify({paths:rows.length,neutral,costChecks,rows},null,2));
