/* Native controlled moving-player probe on genuine Cave geometry. Only the
   blind hunter's hearing changed; quiet and final committed lane are fixed. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(root,dt,crowd=false){
 const a=load(root),r=a.run;
 r(`main();map=1;hero=2;level=0;save.campaign.unlocked.fill(true);startNormalRun(false);
 p.need=p.cool=1e9;p.hp=p.max=50000;p.crit=0;p.inv=0;p.armor=0;p.rangerDodge=0;p.rangerReflect=0;p.wardRank=0;p.burst=0;keys={};mx=my=0;
 time=260;encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;enemies=[];resetCaveHazards();
 spawn(false,16);var hunter=enemies[0],origin=null;
 for(let x=-1000;x<1000&&!origin;x+=55)for(let y=-1000;y<1000&&!origin;y+=55)if(!LocationGeometry.blocked(1,x,y,15)&&[-1,0,1].every(s=>!LocationGeometry.blocked(1,x+90,y+s*100,15)&&!LocationGeometry.firstBlock(1,x,y,90,s*100,15))&&!LocationGeometry.firstBlock(1,x+90,y,0,100,15)&&!LocationGeometry.firstBlock(1,x+90,y,0,-100,15))origin={x,y};
 if(!origin)throw Error("no legal test corridor");Object.assign(hunter,origin,{caveCD:0});p.x=origin.x+90;p.y=origin.y;
 var hurt=0,casts=0,stat=JSON.stringify({speed:hunter.speed,hp:hunter.hp,max:hunter.max,damage:hunter.damage});
 GameEvents.on("player:hurt",q=>{if(q.kind==="cave-hunt")hurt++});GameEvents.on("enemy:attack",e=>{if(e===hunter&&e.attackKind==="cave-hunt")casts++;});
 function step(dx=0,dy=0,walk=true){mx=dx;my=dy;keys={};time+=${dt};anim+=${dt};if(walk)updatePlayer(${dt});updateEnemies(${dt});}
 function lane(){return JSON.stringify([hunter.caveOX,hunter.caveOY,hunter.caveTX,hunter.caveTY,hunter.caveAngle]);}
 function complete(){let n=0;while((hunter.caveWarn>0||hunter.caveDash>0)&&n++<200)step(0,0,false);}
 if(${crowd})for(let j=0;j<36;j++)spawn();
 `);
 return a;
}
const root=path.resolve(__dirname,".."),baseline=process.argv[2];let tracking=0,quiet=0,lateDodge=0,hit=0,cancels=0,crowd=0,baselineStale=0,render=0,stats=0,cover=0,rewards=0,displaced=0;
for(const hz of [22,60]){
 const dt=1/hz;
 // Actual continuous audible walking through early part (no direct relocation)
 // then a real sidestep on hearing cessation before the committed lunge.
 let a=setup(root,dt),r=a.run;
 r('step(0,1);var first=lane();var py=p.y;while(hunter.caveWarn>.48)step(0,1);var fixed=lane();');
 A(r('hunter.caveWarn>0&&p.y>py+8&&first!==fixed&&hunter.caveAimY>py+8'));tracking++;
 const locked=a.capture(()=>r('drawCaveWarning(hunter)'));A(locked.includes('"set","lineWidth",2'));
 r('while(hunter.caveWarn>0)step(0,-1);');
 A(r('lane()===fixed&&hunter.caveDash>0'));
 r('while(hunter.caveDash>0)step(0,-1);');
 A(r('hurt===0&&casts===1'));lateDodge++;
 if(baseline){const b=setup(baseline,dt).run;b('step(0,1);var first=lane();while(hunter.caveWarn>.48)step(0,1);');A(b('lane()===first'));baselineStale++;A.equal(r('stat'),b('stat'));stats++;}
 // Quiet players never initiate a new attack. A genuine noise event can
 // initiate it, but a quiet location change cannot update the sound source.
 a=setup(root,dt);r=a.run;r('step(0,0);');A(r('!hunter.caveWarn'));r('caveNoise();step(0,0);var first=lane();p.y+=20;step(0,0,false);');A(r('hunter.caveWarn>.48&&lane()===first'));quiet++;
 // A fresh weapon/dash noise at a different legal point updates listening.
 r('caveNoise();step(0,0,false);');A(r('lane()!==first&&hunter.caveAimY===p.y'));
 r('while(hunter.caveWarn>.48)step(0,0,false);var old=lane();p.y+=20;caveNoise();complete();');A(r('lane()===old&&casts===1'));
 // Captured native early dashed warning versus solid fixed lane.
 a=setup(root,dt);r=a.run;r('step(0,1);');const early=a.capture(()=>r('drawCaveWarning(hunter)'));A(early.includes('"set","lineWidth",1.55'));r('while(hunter.caveWarn>.48)step(0,0,false);');const late=a.capture(()=>r('drawCaveWarning(hunter)'));A.notEqual(early,late);render++;
 // Accept the genuinely announced lunge: one damage event, unchanged stats.
 a=setup(root,dt);r=a.run;r('step(0,1);while(hunter.caveWarn>.48)step(0,1);complete();');A(r('hurt===1&&casts===1&&hunter.caveDashHit&&stat===JSON.stringify({speed:hunter.speed,hp:hunter.hp,max:hunter.max,damage:hunter.damage})'));hit++;
 // Audible target departs beyond range during listening: cancel without a cast.
 a=setup(root,dt);r=a.run;r('step(0,1);p.x+=300;step(0,1,false);');A(r('!hunter.caveWarn&&!hunter.caveDash&&casts===0&&hunter.caveCD===.45'));cancels++;
 // Dense live update: 36 genuine Cave spawns and an actual successful
 // audible re-aim; no reliance on a scripted synthetic enemy or teleport.
 a=setup(root,dt,true);r=a.run;r('var count=enemies.filter(o=>!o.dead&&!o.big).length;step(0,1);var first=lane();while(hunter.caveWarn>.48)step(0,1);var fixed=lane();');
 A(r('count>=37&&hunter.caveWarn>0&&fixed!==first'));
 r('while(hunter.caveWarn>0)step(0,-1);while(hunter.caveDash>0)step(0,-1);');A(r('casts===1&&lane()===fixed&&!hunter.caveDashHit'));crowd++;
 // Footsteps across a real crypt wall can be heard but ground lunge cannot
 // travel through the obstruction or hurt the protected player.
 a=setup(root,dt);r=a.run;
 r(`var wallPose=null;for(let cx=-3;cx<=3&&!wallPose;cx++)for(let cy=-3;cy<=3&&!wallPose;cy++)for(const w of LocationGeometry.cell(1,cx,cy).blocks){for(const dir of [0,1]){const x=dir?w.x+w.w*.5:w.x-24,y=dir?w.y-24:w.y+w.h*.5,tx=dir?x:w.x+w.w+24,ty=dir?w.y+w.h+24:y;if(Math.hypot(tx-x,ty-y)<160&&!LocationGeometry.blocked(1,x,y,11)&&!LocationGeometry.blocked(1,tx,ty,12)&&LocationGeometry.firstBlock(1,x,y,tx-x,ty-y,11)){wallPose={x,y,tx,ty};break;}}if(wallPose)break;}if(!wallPose)throw Error("no physical cover");Object.assign(hunter,{x:wallPose.x,y:wallPose.y});p.x=wallPose.tx;p.y=wallPose.ty;caveNoise();step(0,0,false);`);
 A(r('hunter.caveWarn>0&&(hunter.caveTX!==p.x||hunter.caveTY!==p.y)'));
 r('while(hunter.caveWarn>.48)step(0,0,false);var endHunterX=hunter.caveTX,endHunterY=hunter.caveTY;complete();');A(r('!hunter.caveDashHit&&hurt===0&&casts===1&&!LocationGeometry.blocked(1,hunter.x,hunter.y,11)&&Math.hypot(hunter.x-endHunterX,hunter.y-endHunterY)<.01'));cover++;
 a=setup(root,dt);r=a.run;r('step(0,1);while(hunter.caveWarn>.48)step(0,0,false);hunter.x+=4;step(0,0,false);');A(r('!hunter.caveWarn&&!hunter.caveDash&&casts===0'));displaced++;
 // Real enemy death retains usual XP reward, kill and drop handling.
 a=setup(root,dt);r=a.run;r('var oldKills=kills,oldXP=p.xp,oldGems=gems.length;hit(hunter,1e9);');A(r('hunter.dead&&kills===oldKills+1&&gems.length>=oldGems+1'));if(baseline){const b=setup(baseline,dt).run;b('hit(hunter,1e9)');const sig='JSON.stringify({kills,gold,xp:p.xp,gems:gems.map(({value,x,y,type})=>({value,x,y,type}))})';A.equal(r(sig),b(sig));rewards++;}
}
console.log({tracking,quiet,lateDodge,hit,cancels,crowd,baselineStale,render,stats,cover,rewards,displaced});
