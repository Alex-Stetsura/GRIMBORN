/* Production index regression: visible on-screen geometry with offscreen caster,
 * layered ground vs foreground contour, identical timer/collision/state. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),baseline=path.resolve(process.argv[2]||path.join(root,"../grimborn-107-forest-integration"));
function load(dir){const h=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,[390,844]);}
function sample(dir,area,type){
 const a=load(dir),r=a.run;
 r(`main();map=${area};hero=2;start();state="play";time=80;anim=2.4;p.x=0;p.y=0;p.inv=0;enemies=[];nextBoss=9999;spawnCD=9999;let foe={type:${type},big:true,bossKind:"martyr",x:180,y:0,hp:500,max:500,phase:3,wave:1,damage:12,speed:30,dead:false,hit:0};enemies.push(foe);beginRecurringWarning(foe);`);
 assert(r('Math.abs(foe.x-p.x)>W/2&&foe.specialZones.some(q=>insideBossZone(q,p.x,p.y))||foe.specialZones.some(q=>Math.abs(q.x-p.x)<W/2&&Math.abs(q.y-p.y)*.72<H/2)'));
 const before=r('JSON.stringify({p,foe,time,kills,gold})');
 r('let order=[];const original= bossSpecialShape,oldLight=lighting;bossSpecialShape=function(e,a,impact,layer){order.push({id:e.type,layer:layer||"both",impact:!!impact});return original(e,a,impact,layer);};lighting=function(){order.push({lighting:true});return oldLight();};');
 const commands=JSON.parse(a.capture(()=>r('render()')));
 assert.equal(r('JSON.stringify({p,foe,time,kills,gold})'),before);
 const shape=JSON.parse(r('JSON.stringify({zones:foe.specialZones,warning:foe.warn,damage:foe.specialDamage})'));
 const layers=JSON.parse(r('JSON.stringify(order)'));
 // Verify actual combat timer, single special hit and physical footprint
 // without altering HP or permanent upgrades from game defaults.
 r('let picked=foe.specialZones[0];p.x=picked.x;p.y=picked.y;if(picked.shape==="strip"){p.x+=Math.cos(picked.a)*picked.len*.5;p.y+=Math.sin(picked.a)*picked.len*.5;}let hpBefore=p.hp;let events=[];GameEvents.on("player:hurt",e=>events.push(e.appliedDamage));foe.warn=0;finishRecurringSpecial(foe);for(let i=0;i<60;i++)advanceRecurringSpecial(foe,.04);');
 const result=JSON.parse(r('JSON.stringify({hp:p.hp,hpBefore,events,specialHit:foe.specialHit,attack:foe.attack})'));
 return {shape,layers,result,commands:commands.length};
}
for(const type of [0,5,6]){
 const a=sample(baseline,0,type),b=sample(root,0,type);
 assert.deepEqual(a.shape,b.shape);assert.deepEqual(a.result,b.result);
 assert.deepEqual(a.layers,[{id:type,layer:"both",impact:false},{lighting:true}]);
 assert.deepEqual(b.layers,[{id:type,layer:"fill",impact:false},{lighting:true},{id:type,layer:"outline",impact:false}]);
}
const cave0=sample(baseline,1,6),cave1=sample(root,1,6);
assert.deepEqual(cave0.layers,cave1.layers);assert.deepEqual(cave0.shape,cave1.shape);assert.deepEqual(cave0.result,cave1.result);
console.log("PASS actual index 390×844: offscreen Forest boss with visible zones, ground fill before light and high-contrast contour after light, exact locked geometry/windup/damage, no render state mutation, non-Forest unchanged.");
