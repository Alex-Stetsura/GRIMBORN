const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.join(__dirname,".."),baseline=process.argv[2];A(baseline,"exact baseline required");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const rows=[];
for(const view of [[320,568],[390,844],[844,390],[1600,1000]]){
 const now=load(root,view),old=load(baseline,view);
 for(const a of [now,old])a.run("var aimed=[];GameEvents.on('weapon:cast',ev=>aimed.push({kind:ev.kind,target:ev.target,angle:ev.angle,radius:ev.radius}));");
 function setup(a,id,location){
  a.resetSeed();const r=a.run;
  r(`main();hero=${id};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start({cinematic:false});spawnCD=9999;enemies=[];clearProjectiles();p.range=360;p.cool=0;p.inv=1e6;p.crit=0;aimed.length=0;
   var aimPos=null;`);
  if(location==="near")r("aimPos={x:p.x+60,y:p.y};");
  else r(`for(const sign of [-1,1]){const pt=W<H?{x:p.x+sign*(W/2+50),y:p.y}:{x:p.x,y:p.y+sign*(H/2+38)/.72};if(dist(p,pt)<p.range-1&&!LocationGeometry.blocked(map,pt.x,pt.y,12)&&!LocationGeometry.projectileBlock(map,p.x,p.y,pt.x-p.x,pt.y-p.y,1)){aimPos=pt;break;}}`);
  if(!r("!!aimPos"))return false;
  r("spawn(false);var out=enemies.at(-1);Object.assign(out,aimPos,{hp:2000,max:2000})");
  return true;
 }
 function fire(a){const r=a.run;r("updateWeapons(.04)");return JSON.parse(r("JSON.stringify({targeted:aimed.some(x=>x.target&&dist(x.target,out)<.5),casts:aimed,shots:shots.map(b=>[b.kind,b.vx,b.vy,b.life,b.damage,b.pierce]),hp:out.hp,cool:p.cool})"));}
 for(let id=0;id<10;id++){
  for(const a of [now,old])A(setup(a,id,"near"));
  const na=fire(now),oa=fire(old);A.deepEqual(na,oa,"visible normal cast parity "+id+" "+view);
  A(na.targeted,"visible target chosen");
  if(!setup(now,id,"hidden")||!setup(old,id,"hidden"))continue;
  A(now.run("!visibleCombatBody(out)"));A(old.run("!Malkar.visibleEnemy(out)"));
  const next=fire(now),prev=fire(old);A(!next.targeted,"hidden target rejected");A.equal(next.hp,2000);
  rows.push({view,id,oldTargeted:prev.targeted,newTargeted:next.targeted});
 }
 if(view[0]===390){
  const r=now.run;
  setup(now,2,"hidden");r("var fixedTarget=out,fixedRange=p.range,originalW=W,originalH=H;gameSettings.graphics='low';resetArtDensity()");A(r("W===originalW&&H===originalH&&!visibleCombatBody(fixedTarget)&&!autoTarget()"));r("gameSettings.graphics='high';resetArtDensity()");A(r("p.range===fixedRange&&!visibleCombatBody(fixedTarget)&&!autoTarget()"));
  r("innerWidth=844;innerHeight=390;resize()");A(r("p.range===fixedRange&&visibleCombatBody(fixedTarget)&&autoTarget()===fixedTarget"),"rotation changes only visible field, not max range");
  r("innerWidth=390;innerHeight=844;resize()");A(r("p.range===fixedRange&&!visibleCombatBody(fixedTarget)&&!autoTarget()"));

  r("main();hero=2;map=0;level=0;start();p.crit=0;enemies=[];clearProjectiles();var originalRange=p.range;for(let i=0;i<4;i++){const u=getRunUpgradeOptions().find(q=>q[0]==='Охотничий инстинкт');if(u)u[2]();}var aimDistance=Math.min(p.range-2,(H/2+11)/.72-3),boughtTarget=null;for(const sign of [-1,1])for(const offset of [0,.16,-.16,.24,-.24]){const angle=sign*Math.PI/2+offset,pt={x:p.x+Math.cos(angle)*aimDistance,y:p.y+Math.sin(angle)*aimDistance,type:0,big:false,hp:500,max:500,dead:false};if(visibleCombatBody(pt)&&!LocationGeometry.projectileBlock(map,p.x,p.y,pt.x-p.x,pt.y-p.y,1)){boughtTarget=pt;break;}}");
  A(r("!!boughtTarget&&aimDistance>originalRange+5&&aimDistance<p.range"),"bought visible long range remains usable");
  r("enemies=[boughtTarget];p.multi=1;p.cool=0;aimed.length=0;updateWeapons(.04);for(let i=0;i<180;i++)updatePlayerShots(.03)");
  A(r("boughtTarget.hp<500"),"actual physical purchased long-range hit");
 }
 // Real first lightning target on camera; propagation from that struck body
 // can still continue physically beyond the screen as in the original.
 for(const a of [now,old]){const r=a.run;setup(a,1,"near");r("var edge={x:p.x+W/2-5,y:p.y,hp:500,max:500,type:0,dead:false,big:false},other={x:p.x+W/2+37,y:p.y,hp:500,max:500,type:0,dead:false,big:false};enemies=[edge,other];p.range=600;p.bolt=2;p.crit=0;aimed.length=0;lightning()");}
 A(now.run("edge.hp<500&&other.hp<500"));A.equal(now.run("edge.hp+other.hp"),old.run("edge.hp+other.hp"));
 // Visible-edge allowance is preserved exactly, and uses logical camera
 // dimensions rather than CSS/backing pixels. Ranged target can still be
 // much farther vertically on portrait than horizontally on landscape.
 A(now.run("Array.from({length:15},(_,i)=>({x:p.x+W/2-6+i,y:p.y,type:0,big:false})).every(e=>visibleCombatBody(e)===Malkar.visibleEnemy(e))"));
 if(view[0]<view[1]){
  const r=now.run;setup(now,2,"near");r("var hidden={x:p.x+W/2+25,y:p.y,hp:500,max:500,type:0,big:false,dead:false},visible={x:p.x,y:p.y+120,hp:500,max:500,type:0,big:false,dead:false};enemies=[hidden,visible];p.range=360");
  A(r("!visibleCombatBody(hidden)&&visibleCombatBody(visible)&&autoTarget(p,[],360)===visible"),"no hidden nearer override");
  for(const id of [2,6]){
   setup(now,id,"hidden");r("p.ultimateReady=true;ultimate();time+=.6;updateHeroUltimate(.04)");
   A(r("p.ultimateState.zones.every(z=>visibleCombatBody(z))"),"direct ultimate marks visible ground only");
  }
  setup(now,8,"hidden");r("p.spitCD=0;arachnidSpit(.04);time+=.2;arachnidSpit(.04)");A(!r("aimed.some(x=>x.kind==='spiderSpit')"),"spit cannot intentionally select hidden target");
  setup(now,2,"hidden");r("p.dragon=5;p.evoDragon=true");A(!r("DragonCompanion.fire()"),"evolved dragon cannot lock hidden body");
  setup(now,2,"hidden");r("p.cool=999;p.fire=1;p.fireCD=0;p.bolt=1;p.boltCD=0;p.raven=5;p.evoRaven=true;p.ravenCD=0;aimed.length=0;updateWeapons(.04)");A(r("aimed.length===0&&shots.length===0&&out.hp===2000"),"fire, chain origin and raven initial casts cannot target a wholly hidden body");
 }
}
const oldCount=rows.filter(x=>x.oldTargeted).length;A(oldCount>=15&&rows.every(x=>!x.newTargeted));
console.log(JSON.stringify({total:rows.length,oldHiddenAims:oldCount,newHiddenAims:0,visiblePrimaryParity:40,rows},null,2));
