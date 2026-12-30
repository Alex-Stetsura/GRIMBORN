const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=0;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=10;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=EnemyTypes.bossPool().indexOf(6);spawn(true);var b=boss;
 if(b.type!==6)throw Error("wrong native spawn");
 var chosen=null;for(let i=-500;i<500&&!chosen;i+=60)for(let j=-500;j<500&&!chosen;j+=60){let a={x:i,y:j-110},u={x:i,y:j},m={x:i-46,y:j};if(!LocationGeometry.blocked(0,a.x,a.y,24)&&!LocationGeometry.blocked(0,u.x,u.y,12)&&!LocationGeometry.blocked(0,m.x,m.y-44,24)&&!LocationGeometry.blocked(0,m.x,m.y+44,24)&&!LocationGeometry.firstBlock(0,m.x,m.y-44,0,88,12)&&!LocationGeometry.firstBlock(0,u.x,u.y,-60,0,12))chosen={a,u};}
 if(!chosen)throw Error("no genuine open path");
 Object.assign(b,chosen.a);Object.assign(p,chosen.u);p.speed=70;
 if(${crowd})for(let i=0;i<36;i++){spawn();let o=enemies.at(-1),angle=i*Math.PI/18;Object.assign(o,LocationGeometry.free(0,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[];GameEvents.on("boss:seal-gate-start",v=>starts.push({...v,at:time}));GameEvents.on("boss:seal-gate-end",v=>ends.push({...v,at:time}));
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function tillEnd(d){for(let i=0;i<180&&b.sealGateState;i++)tick(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 `);
 return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(),r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.sealGateState==="warn"&&starts.length===1&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringTurningPoints.draw(b,X(b.x),Y(b.y))')).includes('ПЕРЕСЕКИ ПЕЧАТЬ'));
 assert(r('BossArtV2.pose(b,"6").action===1'));
 r(`var origin={x:b.x,y:b.y},initial=b.hp,at=starts[0].b,oldHp=p.hp,k=kills,g=gold;for(let i=0;i<${Math.floor(1.7*hz)};i++)tick(${dt})`);
 assert(r('b.sealGateState==="warn"&&dist(origin,b)<.01'));
 r(`tillEnd(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="relocated"&&dist(b,at)<.01&&!LocationGeometry.blocked(0,b.x,b.y,24)&&dist(origin,b)>80&&p.hp===oldHp&&b.hp===initial&&kills===k&&gold===g&&b.attack>=.9'));
 assert(r('ends[0].at-starts[0].at>=2&&ends[0].at-starts[0].at<=2.1'));
 r(`for(let i=0;i<180;i++)tick(${dt})`);assert(r('starts.length===1&&!b.sealGateState'));
 a=setup();r=a.run;r(`trigger(${dt});var location={x:b.x,y:b.y},target=starts[0].beyond;for(let i=0;i<180&&b.sealGateState;i++){walk(target,${dt});tick(${dt});}`);
 assert(r('ends.length===1&&ends[0].result==="broken"&&dist(b,location)<.01&&b.attack>=1.5&&ends[0].at-starts[0].at<2.05'));
 a=setup();r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="cancelled"&&b.phase===3&&!RecurringTurningPoints.hold(b)'));
 a=setup();r=a.run;r(`trigger(${dt});hit(b,1e9);tick(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="cancelled"&&!RecurringTurningPoints.hold(b)'));
 a=setup(false);r=a.run;r(`trigger(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="cancelled"&&!RecurringTurningPoints.hold(b)&&GuardianArena.active()'));
 a=setup(false);r=a.run;r(`b.x=p.x-300;trigger(${dt})`);assert(r('b.phase===2&&!b.sealGateState&&!b.sealGateUsed'));
 console.log('PASS',hz,'Hz: native phase + 36 mob crowd, actual sidestep interrupts rune line, ignored spell relocates to marked real point, no damage/stat/reward changes, no repeats, phase III/boss death/arena cleanup, no unsafe distant gate.');
}
