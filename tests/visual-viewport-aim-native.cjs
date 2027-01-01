// Actual loaded GRIMBORN gameplay with modeled layout/visual viewport.
// Optional exact previous source directory gives full-screen and affected
// clipped before/after pairs. No physical iPhone/Safari claim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('const ctx=vm.createContext({crypto:','const vv={offsetLeft:0,offsetTop:0,width:viewport[0],height:viewport[1],scale:1,addEventListener(){}};const ctx=vm.createContext({visualViewport:vv,crypto:')
 .replace('return {run,get,storage,','return {vv,run,get,storage,');
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const val=(a,s)=>JSON.parse(a.run('JSON.stringify('+s+')'));
function viewport(a,w,h,clip={}){Object.assign(a.vv,{offsetLeft:0,offsetTop:0,width:w,height:h,scale:1,...clip});}
function setup(a,id){
 a.resetSeed();a.run(`main();hero=${id};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start({cinematic:false});encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.crit=0;p.damage=26;p.multi=1;p.speed=79;p.cool=0;p.x=p.y=0;enemies=[];clearProjectiles();
 var make=(x,y,big=false)=>{const e={x,y,hp:10000,max:10000,type:0,dead:false,big,speed:0,frozen:100,bladeCD:0};enemies.push(e);return e;};
 var fire=()=>{p.cool=0;updateWeapons(.04)};
 var realDash=()=>{p.echo=null;p.threadCount=0;p.sealFx=[];p.dash=0;p.burst=0;p.x=p.y=0;p.dx=1;p.dy=0;mx=1;my=0;time=0;dash();for(let i=0;i<6;i++)updatePlayer(.035);release();};
 `);
}
function clearVertical(a,distance){
 // Controlled legal straight path, no collision override or terrain edits.
 a.run(`var origin=null;for(let x=-160;x<=160&&!origin;x+=20)for(let y=-160;y<=160&&!origin;y+=20)if(!LocationGeometry.blocked(map,x,y,12)&&!LocationGeometry.blocked(map,x,y+${distance},12)&&!LocationGeometry.firstBlock(map,x,y,0,${distance},0)&&!LocationGeometry.projectileBlock(map,x,y,0,${distance},1))origin={x,y};if(origin){p.x=origin.x;p.y=origin.y;}`);
 A(a.run('!!origin'),'No legal vertical fixture path');
}
function fullTrace(dir,w,h){
 let a=load(dir,[w,h]);viewport(a,w,h);
 a.run("var casts=[];GameEvents.on('weapon:cast',ev=>casts.push({kind:ev.kind,target:ev.target,angle:ev.angle,radius:ev.radius}));");
 const rows=[];
 for(let id=0;id<10;id++){
  setup(a,id);
  a.run('casts.length=0;var close=make(30,0),far=make(90,0);p.cool=0;p.fire=2;p.fireCD=0;p.bolt=2;p.boltCD=0;p.spear=2;p.blades=2;p.gust=2;p.poison=2;updateWeapons(.04);for(let i=0;i<5;i++)updatePlayerShots(.035)');
  rows.push(val(a,'({hero,range:p.range,body:enemies.map(e=>({hp:e.hp,dead:e.dead})),casts,shots:shots.map(q=>({x:q.x,y:q.y,kind:q.kind,damage:q.damage,life:q.life})),cool:p.cool,controls:MobileControls.apply()})'));
 }
 a=null;global.gc?.();return rows;
}
function clippedTrace(dir,repaired){
 let a=load(dir,[390,844]);const r=a.run;
 viewport(a,390,844,{height:690});setup(a,7);clearVertical(a,239);r('var hidden=make(p.x,p.y+239);');
 A.equal(r('visibleCombatBody(hidden)'),!repaired);A.equal(r('Malkar.target(p)===hidden'),!repaired);
 r('fire()');const hiddenHP=r('hidden.hp');A(repaired?hiddenHP===10000:hiddenHP<10000);
 viewport(a,390,844);setup(a,7);clearVertical(a,239);r('var restored=make(p.x,p.y+239);fire()');const restoredHP=r('restored.hp');A(restoredHP<10000);
 viewport(a,390,844,{height:690});setup(a,7);clearVertical(a,239);r('var partial=make(p.x,p.y+212.5);fire()');const partialHP=r('partial.hp');A(partialHP<10000);
 // Actual dash+copy. Source hidden by a left-clipped view, not by changed
 // world range; an otherwise visible target still receives the primary.
 viewport(a,390,844,{offsetLeft:150,width:240});setup(a,7);r('realDash();var close=make(p.x+50,0);var range=p.range;fire()');
 A(r('Malkar.echo()&&Malkar.echo().x===0&&p.range===240'));const echoClippedHP=r('close.hp'),echoClippedCasts=r('p.sealFx.filter(f=>f.color==="#7cffed"&&f.r===0).length');
 A.equal(echoClippedCasts,repaired?0:1);r('var beforeRecall=Malkar.echo().x;dash()');A(r('!Malkar.echo()&&Math.abs(p.x-beforeRecall)<1e-6&&p.range===range'));
 viewport(a,390,844,{offsetLeft:30,width:360});setup(a,7);r('realDash();var close=make(p.x+50,0);fire()');const echoVisibleHP=r('close.hp');A(r('p.sealFx.filter(f=>f.color==="#7cffed"&&f.r===0).length===1'));
 // Both source and primary remain visible; only the secondary echo's nearer
 // clipped body must be rejected (then its accepted visible link remains).
 viewport(a,390,844,{offsetLeft:30,width:360});setup(a,7);r('realDash();var close=make(p.x+50,0),far=make(-30,0);fire()');const echoHiddenTargetHP=r('far.hp'),echoRetargetedHP=r('close.hp');A(repaired?echoHiddenTargetHP===10000:echoHiddenTargetHP<10000);
 // Initial aimed fire/bolt/raven/dragon cannot acquire a wholly clipped body.
 viewport(a,390,844,{height:690});setup(a,2);clearVertical(a,239);r('var hidden=make(p.x,p.y+239);p.cool=999;p.fire=1;p.fireCD=0;p.bolt=1;p.boltCD=0;p.raven=5;p.evoRaven=true;p.ravenCD=0;updateWeapons(.04)');
 const direct=val(a,'({hp:hidden.hp,shots:shots.length})');if(repaired)A.deepEqual(direct,{hp:10000,shots:0});else A(direct.hp<10000||direct.shots>0);
 r('p.dragon=5;p.evoDragon=true');const dragon=r('DragonCompanion.fire()');if(repaired)A(!dragon);
 // Once a visible chain starts, its actual propagation can continue into
 // clipped space; an already fired arrow also remains a physical projectile.
 viewport(a,390,844,{height:690});setup(a,1);clearVertical(a,239);r('var head=make(p.x,p.y+185),tail=make(p.x,p.y+239);p.bolt=2;lightning()');A(r('head.hp<10000&&tail.hp<10000'));const chain=val(a,'[head.hp,tail.hp]');
 viewport(a,390,844);setup(a,2);clearVertical(a,239);r('var inFlight=make(p.x,p.y+239);p.cool=0;updateWeapons(.04)');A(r('shots.length>0'));
 viewport(a,390,844,{height:690});r('for(let i=0;i<180;i++)updatePlayerShots(.03)');const projectileHP=r('inFlight.hp');A(projectileHP<10000);
 // Pause/resume with changed crop plus rotation: only visible coordinate
 // bounds change, never world range or logical movement ownership.
 viewport(a,390,844,{height:690});setup(a,7);clearVertical(a,239);r('var test=make(p.x,p.y+239);pause()');viewport(a,390,844);r('resume()');A(r('visibleCombatBody(test)&&p.range===240'));
 viewport(a,844,390,{offsetLeft:60,offsetTop:15,width:712,height:325});r('innerWidth=844;innerHeight=390;resize();MobileControls.apply();var side=make(p.x-200,p.y);');
 A.equal(r('visibleCombatBody(side)'),!repaired);A(r('p.range===240&&W===422&&H===195'));
 viewport(a,844,390);A(r('visibleCombatBody(side)'));viewport(a,844,390,{offsetLeft:211,offsetTop:97.5,width:422,height:195,scale:2});A.equal(r('visibleCombatBody(side)'),!repaired);
 // Existing co-op predicate bypass and direct Malkar legacy geometry are kept;
 // do not run co-op gameplay or change its feature scope.
 r('window.CampaignCoop={active:true}');A(r('visibleSoloAim(side)&&visibleCombatBody(side)'));r('window.CampaignCoop=null');
 const result={hiddenHP,restoredHP,partialHP,echoClippedHP,echoClippedCasts,echoVisibleHP,echoHiddenTargetHP,echoRetargetedHP,direct,dragon,chain,projectileHP};
 a=null;global.gc?.();return result;
}
const current=clippedTrace(root,true);
if(before){
 const old=clippedTrace(before,false);
 A.equal(current.restoredHP,old.restoredHP);A.equal(current.partialHP,old.partialHP);A.equal(current.echoVisibleHP,old.echoVisibleHP);A.deepEqual(current.chain,old.chain);A.equal(current.projectileHP,old.projectileHP);
 A(current.echoClippedHP>old.echoClippedHP);A(current.echoRetargetedHP<old.echoRetargetedHP);
 for(const [w,h] of [[390,844],[844,390]])A.deepEqual(fullTrace(root,w,h),fullTrace(before,w,h),'full viewport all ten classes exact '+w+'x'+h);
 console.log(JSON.stringify({before:old,after:current,fullViewportPairedClasses:20,physicalIPhone:false}));
}else console.log(JSON.stringify({after:current,physicalIPhone:false}));
