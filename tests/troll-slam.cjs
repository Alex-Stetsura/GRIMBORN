/* Real production index entry, locked telegraph and exact world LOS geometry. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const app=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root,[390,844]),r=app.run;
r('map=1;main();start();p.hp=p.max=2000;p.inv=0;enemies=[];let troll={type:8,x:50,y:0,big:false,damage:12,speed:43,slamCD:0};p.x=p.y=0;let hits=[];GameEvents.on("player:hurt",q=>hits.push(q));moveTroll(troll,.01,50,-1,0)');
assert.equal(r('troll.slamWarn'),.9);assert.equal(r('troll.slamWarnMax'),.9);assert(r('troll.slamX===0&&troll.slamY===0'));
const early=app.capture(()=>r('drawMapMobWarning(troll)'));
r('moveTroll(troll,.60,50,-1,0)');
const late=app.capture(()=>r('drawMapMobWarning(troll)'));
assert.notEqual(early,late,'warning renders progress as time elapses');
assert.equal(r('hits.length'),0);
r('moveTroll(troll,.31,50,-1,0)');
assert.equal(r('hits.length'),1);assert.equal(r('hits[0].kind'),'troll-slam');
assert.equal(r('troll.slamCD'),3.6);assert.equal(r('troll.slamWarn'),0);
const amount=r('hits[0].appliedDamage');assert(amount>0);
r('p.inv=0;moveTroll(troll,.21,50,-1,0)');assert.equal(r('hits.length'),1,'no repeat hit in cooldown');
// The hit radius does not retarget, and the warning center stays in place.
r('troll.x=50;troll.y=0;troll.slamCD=0;p.x=0;p.y=0;moveTroll(troll,.01,50,-1,0);p.x=35;p.inv=0;moveTroll(troll,.91,15,-1,0)');
assert.equal(r('hits.length'),1);assert(r('troll.slamX===0&&troll.slamY===0'));
r('troll.x=50;troll.y=0;troll.slamCD=0;p.x=0;p.y=0;moveTroll(troll,.01,50,-1,0);p.x=33;p.inv=0;moveTroll(troll,.91,17,-1,0)');
assert.equal(r('hits.length'),2);assert(Math.abs(r('hits[1].appliedDamage')-amount)<1e-8);
// Actual generated cave walls, not an artificial collision stub.
r('let wall=LocationGeometry.query(1,800,800,1600,1600).find(o=>o.kind==="caveWall"&&o.w===160);let wx=wall.x+wall.w/2, bottom=wall.y+wall.h+15, top=wall.y-15; troll.x=wx;troll.y=top;p.x=wx;p.y=bottom;troll.slamCD=0;troll.slamWarn=0;p.inv=0;');
assert(r('dist(troll,p)<85&&LocationGeometry.firstBlock(1,troll.x,troll.y,p.x-troll.x,p.y-troll.y,0)'));
r('moveTroll(troll,.01,dist(troll,p),0,1)');
assert.equal(r('troll.slamWarn'),0,'blocked target cannot trigger remote slam');
assert.equal(r('hits.length'),2);
// Telegraph initially legal, then caster moves across a wall (e.g. knockback,
// scripted reposition), but the old locked target stays fixed.
r('troll.x=wx;troll.y=bottom+40;p.x=wx;p.y=bottom;troll.slamWarn=0;troll.slamCD=0;moveTroll(troll,.01,40,0,-1);troll.y=top;p.inv=0;moveTroll(troll,.91,dist(troll,p),0,1)');
assert.equal(r('hits.length'),2,'wall between caster and locked warning stops impact');
assert.equal(r('troll.slamCD'),3.6);
// Player traverses behind an obstacle within the radius; target-to-player LOS
// remains a separate protection. Use the narrow vertical wall's edge.
r('let slim=LocationGeometry.query(1,800,800,1600,1600).find(o=>o.kind==="caveWall"&&o.w===40);let xx=slim.x+slim.w/2,yy=slim.y-10;troll.x=xx;troll.y=yy-45;p.x=xx;p.y=yy;troll.slamWarn=0;troll.slamCD=0;moveTroll(troll,.01,45,0,1);p.x=slim.x-5;p.y=slim.y+5;p.inv=0;');
assert(r('Math.hypot(p.x-troll.slamX,p.y-troll.slamY)<34&&LocationGeometry.firstBlock(1,troll.slamX,troll.slamY,p.x-troll.slamX,p.y-troll.slamY,0)'));
r('moveTroll(troll,.91,dist(troll,p),0,1)');
assert.equal(r('hits.length'),2,'wall from warning center to player blocks hit');
console.log('PASS production start, .9s locked warning/rising art, 34 radius, damage '+amount.toFixed(3)+', 3.6s cooldown, wall at trigger and impact, no retarget/repeat.');
