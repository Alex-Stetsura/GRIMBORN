const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),baseline=process.argv[2];
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function start(a,hero=2,map=7,final=true,phase=1,stage=0){
 a.resetSeed();a.run(`main();hero=${hero};map=${map};level=0;save.campaign.unlocked.fill(true);save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.hp=p.max=2000;p.crit=0;p.damage=35;p.need=1e9;p.cool=0;spawnCD=nextBoss=9999;enemies=[];gameSettings.particles=false;time=${final?1800:30};var g=${final?"spawnFinalGuardian()":"null"};Object.assign(p,{x:0,y:0,dx:1,dy:0});if(g){Object.assign(g,{x:80,y:0,phase:${phase},hp:g.max*(${phase}===1?1:${phase}===2?.55:.25),attack:999});}spawn(false);var m=enemies.at(-1);Object.assign(m,{x:1,y:55,frozen:100});if(hero===8)p.archanit.stage=${stage};var casts=[],received=[],auditSubscribed;if(!auditSubscribed){auditSubscribed=true;GameEvents.on("weapon:cast",v=>casts.push({kind:v.kind,target:v.target,angle:v.angle}));GameEvents.on("analytics:damage-dealt",v=>received.push({kind:v.kind,target:v.enemy===g?"guardian":v.enemy===m?"ordinary":"other",damage:v.appliedDamage,ultimate:v.ultimate}));}`);
}
function trigger(a,dt=.04){
 a.run(`var ghp=g?.hp,mhp=m.hp;updateWeapons(${dt});for(let i=0;i<35;i++)updatePlayerShots(.04);`);
}
function signature(a){
 return a.run("JSON.stringify({cast:casts,received,hp:[g?.hp,m.hp],cool:p.cool,fireCD:p.fireCD,boltCD:p.boltCD,spitCD:p.spitCD,spitPose:p.spitPose,webCD:p.leinadWebCD,threadCount:p.threadCount,gold,xp:p.xp,rng:Math.random()})");
}
let unchanged=0;
if(baseline){
 const a=load(root),b=load(path.resolve(baseline));
 for(let map=0;map<8;map++)for(let hero=0;hero<10;hero++)for(const final of [false,true]){
  const phase=1+(map+hero)%3,stage=(map+hero)%4;
  start(a,hero,map,final,phase,stage);start(b,hero,map,final,phase,stage);
  const init="p.fire=1;p.fireCD=0;p.bolt=1;p.boltCD=0;p.ice=1;p.iceCD=0;p.spear=1;p.spearCD=0;";
  a.run(init);b.run(init);trigger(a);trigger(b);assert.equal(signature(a),signature(b),`native default changed ${map}/${hero}/${final}`);unchanged++;
 }
}
const rows=[];
for(const dims of [[320,568],[390,844],[1024,768]]){
 const a=load(root,dims),r=a.run;
 for(let hero=0;hero<10;hero++){
  start(a,hero,7,true,2,hero===8?0:0);
  // Real controlled native casts, not a new damage function. For omnidirectional
  // Herald, the focus only chooses origin heading, not its inherent hit arc.
  const name=r("heroes[hero][0]");
  assert(r("!GuardianPrimaryFocus.selected()&&!GuardianPrimaryFocus.toggle(true)"));
  r("pause();pauseTab('build')");assert.match(a.get('panel').innerHTML,/ЦЕЛЬ ОСНОВНОЙ АТАКИ/);assert.match(a.get('panel').innerHTML,/БЛИЖАЙШИЙ ВРАГ/);
  const before=r("JSON.stringify({damage:p.damage,range:p.range,rate:p.rate,hp:p.hp,max:p.max,armor:p.armor,xp:p.xp,gold,cool:p.cool,fireCD:p.fireCD,boltCD:p.boltCD,save})");
  assert(r("GuardianPrimaryFocus.toggle(true)&&GuardianPrimaryFocus.selected()"));
  assert.equal(r("JSON.stringify({damage:p.damage,range:p.range,rate:p.rate,hp:p.hp,max:p.max,armor:p.armor,xp:p.xp,gold,cool:p.cool,fireCD:p.fireCD,boltCD:p.boltCD,save})"),before);
  assert.match(a.get('panel').innerHTML,/aria-pressed="true"[^>]*>◎ ХРАНИТЕЛЬ · ФОКУС/);assert.match(a.get('panel').innerHTML,/Если толпа перекрывает путь, переключись на ближайшего врага/);
  r("resume();");assert(r("GuardianPrimaryFocus.choose(m)===g"));r("g.x=basicAttackReach()+1");assert(r("GuardianPrimaryFocus.choose(m)===m"));r("g.x=80");trigger(a);
  assert(r("g.hp<ghp&&casts.some(v=>v.target&&Math.hypot(v.target.x-g.x,v.target.y-g.y)<1e-8)"),name);
  const damage=r("ghp-g.hp");
  // Native primary still hits crowd where class arc naturally includes it.
  assert(r("p.cool>0&&p.xp===0&&gold===0"));
  r("p.cool=999;update(.001)");assert(r("$('boss').textContent.includes('◎ ФИНАЛ')"));

  r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(false);resume()");
  assert(r("!GuardianPrimaryFocus.selected()&&GuardianPrimaryFocus.choose(m)===m"));
  rows.push({viewport:dims,hero,name,actualGuardianDamage:damage});
 }
 // Archanid stage is unchanged; close native claws remain distinct from
 // independent ranged spit/web even when actual Guardian focus is active.
 for(let stage=0;stage<4;stage++){
  start(a,8,7,true,2,stage);
  r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(true);resume();");
  assert.equal(r("Archanit.stage(p)"),stage);
  assert(r("GuardianPrimaryFocus.choose(Archanit.clawTarget(p))===g"));
  r("g.x=140");assert(r("GuardianPrimaryFocus.choose(Archanit.clawTarget(p))===m"));
  assert.equal(r("Archanit.allowWeb(p)"),stage>=2);
 }
 // Range and line fallback, including genuine physical arrow interception.
 start(a,2,7,true);
 r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(true);resume();");
 r("g.x=p.range");assert(r("GuardianPrimaryFocus.choose(m)===m"));
 r("g.x=80;g.immortalBy=m");assert(r("GuardianPrimaryFocus.choose(m)===m"));r("g.immortalBy=null");
 r("var col=LocationGeometry.cell(7,0,0).blocks.find(o=>o.kind==='abyssColumn');Object.assign(p,{x:col.x-35,y:col.y+col.h/2});Object.assign(g,{x:col.x+col.w+35,y:p.y});Object.assign(m,{x:p.x-30,y:p.y+25})");
 assert(r("LocationGeometry.projectileBlock(map,p.x,p.y,g.x-p.x,g.y-p.y,1)&&GuardianPrimaryFocus.choose(m)===m"));
 r("Object.assign(p,{x:0,y:0});Object.assign(g,{x:100,y:0});Object.assign(m,{x:45,y:0});p.cool=0;casts=[];received=[];");
 trigger(a);assert(r("g.hp===ghp&&m.hp<mhp&&casts[0].target.x===g.x&&casts[0].target.y===g.y"));
 // No special attack gets re-targeted. Holding the primary on cooldown
 // leaves native secondary shots and their exact RNG signature unchanged.
 const secondary="p.cool=999;p.fire=1;p.fireCD=0;p.bolt=1;p.boltCD=0;p.spear=1;p.spearCD=0;p.ice=1;p.iceCD=0;";
 start(a,2,7,true);r(secondary);trigger(a);const nativeSecondary=signature(a);
 start(a,2,7,true);r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(true);resume();"+secondary);trigger(a);assert.equal(signature(a),nativeSecondary);
 // Only ordinary primary: a native primary-locking ultimate still prevents
 // shooting, and co-op/trial mode cannot opt into the new adapter.
 start(a,0,7,true);r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(true);resume();p.ultimateState={kind:'berserk',ends:time+5};");trigger(a);assert(r("casts.length===0&&ghp===g.hp&&mhp===m.hp"));
 start(a,2,7,true);r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(true);resume();p.challenge={id:'fixture'}");
 assert(r("!GuardianPrimaryFocus.selected()&&GuardianPrimaryFocus.choose(m)===m"));r("p.challenge=null;window.CampaignCoop={active:true}");assert(r("!GuardianPrimaryFocus.selected()&&GuardianPrimaryFocus.choose(m)===m"));r("delete window.CampaignCoop");
 // Clear on actual death, run exit and restart; no selection persisted.
 start(a,2,7,true);r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(true);resume();hit(g,1e9,'normal')");
 assert(r("!GuardianPrimaryFocus.selected()&&!p.guardianPrimaryFocus"));
 start(a,2,7,true);r("pause();pauseTab('build');GuardianPrimaryFocus.toggle(true);resume();finish(false)");
 assert(r("!GuardianPrimaryFocus.selected()&&!p.guardianPrimaryFocus&&!Object.hasOwn(save,'guardianPrimaryFocus')"));
 start(a,2,7,false);r("pause();pauseTab('build')");assert(!r("GuardianPrimaryFocus.toggle(true)&&GuardianPrimaryFocus.selected()"));assert(!a.get('panel').innerHTML.includes("ЦЕЛЬ ОСНОВНОЙ АТАКИ"));
}
console.log(JSON.stringify({unchangedNativeDefaultSignatures:unchanged,rows,nativeCoverRangeInterception:true,allArchanidStages:true,noSecondaryRetarget:true,runOnly:true},null,2));
