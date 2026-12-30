const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=10;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=1;spawn(true);var b=boss,q=null;
 if(b.type!==11)throw Error("wrong native spawn");
 for(let i=0;i<80;i++){spawn();let e=enemies.at(-1);if(e.type===10&&!e.elite){q=e;break;}}
 if(!q)throw Error("missing native prey");
 enemies=[b,q];
 var chosen=null;for(let i=-500;i<500&&!chosen;i+=60)for(let j=-500;j<500&&!chosen;j+=60){let a={x:i,y:j},z={x:i+80,y:j},u={x:i+30,y:j-75};if(!LocationGeometry.blocked(2,a.x,a.y,24)&&!LocationGeometry.blocked(2,z.x,z.y,24)&&!LocationGeometry.blocked(2,u.x,u.y,12)&&!LocationGeometry.firstBlock(2,a.x,a.y,80,0,24)&&!LocationGeometry.firstBlock(2,u.x,u.y,z.x-u.x,z.y-u.y,12))chosen={a,z,u};}
 if(!chosen)throw Error("no genuine open street");
 Object.assign(b,chosen.a);Object.assign(q,chosen.z);Object.assign(p,chosen.u);
 if(${crowd})for(let i=0;i<36;i++){spawn();let o=enemies.at(-1),angle=i*Math.PI/18;Object.assign(o,LocationGeometry.free(2,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[];GameEvents.on("boss:feast-start",v=>starts.push({boss:v.boss,prey:v.prey,at:time}));GameEvents.on("boss:feast-end",v=>ends.push({...v,at:time}));
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function tillEnd(d){for(let i=0;i<320&&b.feastState;i++){tick(d);if(LocationGeometry.blocked(2,b.x,b.y,24))throw Error("walk through wall");}}
 `);
 return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(),r=a.run;r(`trigger(${dt})`);
 assert(r('b.phase===2&&b.feastState==="warn"&&starts.length===1&&starts[0].prey===q&&enemies.length>=36'));
 assert(a.capture(()=>r('RecurringTurningPoints.draw(q,X(q.x),Y(q.y))')).includes('ДОБЫЧА'));
 assert(a.capture(()=>r('RecurringTurningPoints.draw(b,X(b.x),Y(b.y))')).includes('setLineDash'));
 assert(r('BossArtV2.pose(b,"11").action===1'));
 r(`var original={x:b.x,y:b.y},preyStart={x:q.x,y:q.y},initial=b.hp,oldKills=kills,oldGold=gold,oldGems=gems.length;for(let i=0;i<${Math.floor(1.4*hz)};i++)tick(${dt})`);
 assert(r('b.feastState==="warn"&&dist(original,b)<.01&&dist(preyStart,q)<.01'));
 r(`tillEnd(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="fed"&&q.dead&&ends[0].heal>0&&ends[0].heal<=b.max*.055+1e-8&&b.hp<=b.max*.665&&b.phase===2&&dist(original,b)>25&&kills===oldKills&&gold===oldGold&&gems.length===oldGems'));
 assert(r('ends[0].at-starts[0].at>=2.6&&ends[0].at-starts[0].at<=5.2'));
 const duration=r('ends[0].at-starts[0].at');
 r(`for(let i=0;i<200;i++)tick(${dt})`);assert(r('starts.length===1&&!b.feastState'));
 a=setup();r=a.run;r(`trigger(${dt});var hp=b.hp,k=kills;for(let i=0;i<${Math.floor(1.1*hz)};i++)tick(${dt});hit(q,1e9);tick(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="denied"&&b.hp===hp&&kills===k+1&&!b.feastState&&!RecurringTurningPoints.hold(q)'));
 a=setup();r=a.run;r(`trigger(${dt});hit(b,b.max*.35);tick(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="cancelled"&&!q.dead&&b.phase===3&&!RecurringTurningPoints.hold(q)'));
 a=setup();r=a.run;r(`trigger(${dt});hit(b,1e9);tick(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="cancelled"&&!q.dead&&!RecurringTurningPoints.hold(q)'));
 a=setup(false);r=a.run;r(`trigger(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);
 assert(r('ends.length===1&&ends[0].result==="cancelled"&&!q.dead&&!RecurringTurningPoints.hold(q)&&GuardianArena.active()'));
 a=setup(false);r=a.run;r(`enemies=[b];trigger(${dt})`);assert(r('b.phase===2&&!b.feastState&&!b.feastUsed&&starts.length===0'));
 console.log('PASS',hz,'Hz: native phase + 36 mob crowd, feed, real prey kill cancels/reward once, capped recovery, phase III/boss death/arena cleanup, no prey no mechanic. Duration:',duration.toFixed(3));
}
