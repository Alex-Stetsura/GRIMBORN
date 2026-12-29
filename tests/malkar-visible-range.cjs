const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=path.resolve(process.argv[2]||root),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const setup=`main();hero=7;map=0;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.crit=0;p.damage=26;p.multi=1;p.speed=79;p.cool=0;var make=(x,y,big=false)=>{const e={x,y,hp:10000,max:10000,type:0,dead:false,big,speed:0,frozen:100,bladeCD:0};enemies.push(e);return e;};var fire=()=>{p.cool=0;updateWeapons(.04)};var realDash=()=>{p.echo=null;p.threadCount=0;p.sealFx=[];p.dash=0;p.burst=0;p.x=p.y=0;p.dx=1;p.dy=0;mx=1;my=0;time=0;dash();for(let i=0;i<6;i++)updatePlayer(.035);release();};`;
for(const viewport of [[320,844],[390,844],[844,390],[1200,680]]){
 const a=load(root,viewport),r=a.run;
 r(setup+'enemies=[];realDash();var close=make(p.x+50,0),far=make(-105,0);fire()');
 assert(r('Math.abs(p.x-66.36)<1e-8&&Malkar.echo().x===0&&Malkar.echo().end===1.65'));
 const portrait=viewport[0]<viewport[1];
 assert(r(portrait?'Math.abs(close.hp-9965.472)<1e-6&&far.hp===10000':'Math.abs(close.hp-9978.42)<1e-6&&Math.abs(far.hp-9987.052)<1e-6'));
 r(setup+'enemies=[];var t=make(200,0);fire()');
 if(portrait)assert(r('t.hp===10000&&p.cool<=0'));else assert(r('Math.abs(t.hp-9978.42)<1e-6'));
 r(setup+'enemies=[];var t=make(0,200);fire()');
 if(portrait)assert(r('Math.abs(t.hp-9978.42)<1e-6'));else assert(r('t.hp===10000&&p.cool<=0'));
 // A target just beyond the actual camera edge is visible only with a
 // bounded partial-body margin; a distant fully hidden target is excluded.
 r(setup+'enemies=[];var edge=make(W/2+8,0),hidden=make(W/2+12,0);p.multi=3;p.threadCount=2;fire()');
 assert(r('edge.hp<10000&&hidden.hp===10000'));
 // Top and bottom projections use actual .72 axis and asymmetric grounded
 // sprite allowance; no arbitrary circular min(W,H) nerf.
 r(setup+'enemies=[];var top=make(0,-(H/2+3)/.72),bottom=make(0,(H/2+19)/.72),above=make(0,-(H/2+5)/.72),below=make(0,(H/2+21)/.72);');
 assert(r('Malkar.visibleEnemy(top)&&Malkar.visibleEnemy(bottom)&&!Malkar.visibleEnemy(above)&&!Malkar.visibleEnemy(below)'));
 console.log("PASS native camera",viewport,"actual dash+copy, primary, edges, third-knot/multithread");
}
const a=load(root,[390,844]),r=a.run;
for(const d of [215.9,216.1]){
 r(setup+'enemies=[];realDash();var near=make(p.x,220),far=make(0,'+d+');fire()');
 assert(r(d<216?'far.hp<10000&&near.hp<10000':'far.hp===10000&&near.hp<10000'));
}
// Earned range cards remain useful along the visible vertical direction.
r(setup+'enemies=[];var rangeCard=getRunUpgradeOptions().find(q=>q[0]==="Охотничий инстинкт");rangeCard[2]();var improved=p.range;realDash();var near=make(p.x,240),far=make(0,232);fire()');
assert(r('improved===265&&far.hp<10000&&near.hp<10000'));
r(setup+'enemies=[];realDash();mx=1;for(let i=0;i<27;i++){time+=.04;updatePlayer(.04);}release();var anchor=Malkar.echo(),target=make(p.x+8,0);fire()');
assert(r('anchor&&p.x>W/2+12&&Math.abs(target.hp-9978.42)<1e-6&&p.sealFx.filter(f=>f.color==="#7cffed"&&f.r===0).length===0'));
r('var before=anchor.x;dash()');assert(r('!Malkar.echo()&&Math.abs(p.x-before)<1e-6'));
console.log("PASS exact echo 216 boundary, earned range upgrade, invisible anchor suppressed, existing recall works");
r(setup+'main();hero=7;HeroBuilds.choose(7,"twinconverge");start();p.x=p.y=0;p.crit=0;p.need=1e9;enemies=[];var visible=make(35,0),hidden=make(W/2+20,0);p.multi=4;p.threadCount=2;p.cool=0;updateWeapons(.04);p.cool=0;updateWeapons(.04)');
assert(r('visible.hp<10000&&hidden.hp===10000'));
console.log("PASS archetype second thread and direct multithread stay on visible enemies");
r(setup+'main();hero=7;map=7;save.campaign.unlocked.fill(true);start();time=1800;spawnCD=nextBoss=9999;p.need=1e9;p.crit=0;enemies=[];var g=spawnFinalGuardian();Object.assign(p,{x:0,y:0});Object.assign(g,{x:200,y:0,frozen:100});var close=make(30,0);pause();pauseTab("build");GuardianPrimaryFocus.toggle(true);resume()');
assert(r('GuardianPrimaryFocus.selected()&&GuardianPrimaryFocus.choose(close)===close'));
r('g.x=80');assert(r('GuardianPrimaryFocus.choose(close)===g'));
console.log("PASS existing final-guardian focus cannot bypass Malkar visibility and still works for visible boss");

if(baseline!==root){
 for(let id=0;id<10;id++){
  const n=load(root,[390,844]),b=load(baseline,[390,844]);
  const init=`main();hero=${id};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start();p.x=p.y=0;p.need=1e9;p.crit=0;enemies=[{x:60,y:0,hp:10000,max:10000,type:0,big:false,dead:false,speed:0,bladeCD:0},{x:160,y:0,hp:10000,max:10000,type:0,big:false,dead:false,speed:0,bladeCD:0}];p.cool=99;p.fire=2;p.bolt=2;p.spear=2;p.blades=2;p.gust=2;p.poison=2;updateWeapons(.04);for(let i=0;i<5;i++)updatePlayerShots(.04);`;
  n.run(init);b.run(init);
  const digest='JSON.stringify({enemies:enemies.map(e=>({hp:e.hp,dead:e.dead})),shots:shots.map(q=>({x:q.x,y:q.y,kind:q.kind,damage:q.damage,life:q.life})),cool:p.cool,fireCD:p.fireCD,boltCD:p.boltCD})';
  assert.equal(n.run(digest),b.run(digest),"secondary weapon isolation "+id);
 }
 console.log("PASS exact all ten classes secondary-only traces against original");
}
