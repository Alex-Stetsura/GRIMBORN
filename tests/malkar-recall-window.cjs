const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,".."),before=process.argv[2];A(before);
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",raw+";return load;")(require,path.join(root,"tests"));
for(const view of [[390,844],[844,390]])for(const hz of [22,60]){
 const vals=[];
 for(const dir of [before,root]){
  const a=load(dir,view),r=a.run,dt=1/hz;
  r(`main();hero=7;map=0;level=0;start({cinematic:false});encounterPlan=null;spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.x=p.y=0;enemies=[];p.dx=1;p.dy=0;mx=1;my=0;dash();var initialInv=p.inv,initialCooldown=p.dash;var tick=()=>{time+=${dt};updatePlayer(${dt})};for(let i=0;i<Math.ceil(.4*${hz});i++)tick();release();var at={x:p.x,y:p.y};var original=Malkar.echo();if(!original)throw Error("actual anchor missing");enemies=[{x:at.x/2,y:at.y/2,hp:10000,max:10000,type:0,big:false,dead:false,speed:0,frozen:100,bladeCD:0}];var before=p.dash;dash();var moved={x:p.x,y:p.y},cool=p.dash,echoGone=!Malkar.echo(),targetHp=enemies[0].hp,recallInv=p.inv;enemies=[];while(p.inv>recallInv-.25+1e-8)tick();p.armor=0;p.relic=null;p.wardRank=0;var hp=p.hp,invAtImpact=p.inv;takeDamage(50,{sourceType:0,kind:"contact",x:p.x,y:p.y});var contact=hp-p.hp`);
  vals.push(JSON.parse(r("JSON.stringify({initialInv,initialCooldown,at,before,moved,cool,echoGone,targetHp,recallInv,invAtImpact,contact})")));
 }
 const [old,now]=vals;A.equal(old.recallInv,.2);A.equal(now.recallInv,.32);A(old.contact>0);A.equal(now.contact,0);
 for(const k of ["initialInv","initialCooldown","at","before","moved","cool","echoGone","targetHp"])A.deepEqual(old[k],now[k],k);console.log("PASS actual recall dash, unchanged path/damage/cooldown, protected contact at .25s",view,hz);
}
for(const view of [[390,844],[844,390]]){
 const old=load(before,view),now=load(root,view);
 for(const hero of [0,1,2,3,4,5,6,8,9]){
  const s=`main();hero=${hero};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start({cinematic:false});p.x=p.y=0;enemies=[];p.dx=1;p.dy=0;mx=1;my=0;dash();for(let i=0;i<8;i++)updatePlayer(.035)`;
  old.run(s);now.run(s);A.equal(old.run("JSON.stringify(p)"),now.run("JSON.stringify(p)"),hero);
 }
}
console.log("PASS other nine heroes in both orientations exact");
// A blocked or premature recall never grants protection or consumes the anchor.
for(const dir of [before,root]){
 const a=load(dir,[390,844]),r=a.run;
 r(`main();hero=7;map=0;level=0;start({cinematic:false});p.x=p.y=0;enemies=[];p.dx=1;p.dy=0;mx=1;my=0;dash();var inv=p.inv,anchor=Malkar.echo();dash();`);
 A(r('Malkar.echo()===anchor&&p.inv===inv&&p.burst>.01'));
 r(`var wall=null;for(let cx=-3;cx<=3&&!wall;cx++)for(let cy=-3;cy<=3&&!wall;cy++)for(const q of LocationGeometry.cell(0,cx,cy).blocks){const x=q.x-18,y=q.y+q.h*.5,tx=q.x+q.w+18,ty=y;if(!LocationGeometry.blocked(0,x,y,12)&&!LocationGeometry.blocked(0,tx,ty,12)&&LocationGeometry.firstBlock(0,x,y,tx-x,0,12)){wall={x,y,tx,ty};break;}}if(!wall)throw Error("no real wall");p.echo=null;p.x=wall.x;p.y=wall.y;Malkar.anchor();p.x=wall.tx;p.y=wall.ty;p.burst=0;p.inv=0;var anchor=Malkar.echo();dash();`);
 A(r('Malkar.echo()===anchor&&p.inv===0&&p.x===wall.tx&&p.y===wall.ty'));
}
console.log("PASS premature and real wall-blocked recall do not grant protection");
