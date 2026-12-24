/* Real game renderer, separate from gameplay implementation. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname),app=load(root),r=app.run;
r("start();hero=8;anim=10;time=10;gameSettings.particles=true;gameSettings.graphics='high';");
for(let d=0;d<4;d++){
 const idle=app.capture(()=>r(`GraphicsPacks.heroSprite(8,${d},0,-1)`)),web=app.capture(()=>r(`GraphicsPacks.heroSprite(8,${d},0,4)`));
 assert(web.length>100&&web!==idle,"distinct spinneret pose");
}
const x=r("p.x"),y=r("p.y");
r("GameEvents.emit('weapon:cast',{kind:'leinadWeb',origin:{x:p.x-12,y:p.y},angle:0,radius:160});");
assert.equal(r("AnimationState.webVisual"),1);
assert.equal(r("AnimationState.attackProgress"),-1,"web never starts claw animation");
r("anim+=.12");
const before=r("JSON.stringify(p)");
const cast=JSON.parse(app.capture(()=>r("WeaponVisuals.draw()")));
assert(cast.some(a=>a[0]==="moveTo"&&a[1]===r("X(p.x-12)")&&a[2]===r("Y(p.y)-12")),"silk starts at rear world coordinate");
assert(cast.filter(a=>a[0]==="quadraticCurveTo").length>=8,"true radial silk spokes");
assert.equal(r("JSON.stringify(p)"),before);
const projectile={kind:"leinadWeb",castKind:"leinadWeb",x:x+36,y,vx:210,vy:0,originX:x-12,originY:y,webIndex:0,life:.5};
const shot=JSON.parse(app.capture(()=>r("drawWeaponProjectile("+JSON.stringify(projectile)+")")));
assert(shot.some(a=>a[0]==="moveTo"&&a[1]===r("X(p.x-12)")&&a[2]===r("Y(p.y)-12")),"real projectile linked to immutable rear origin");
assert(shot.filter(a=>a[0]==="quadraticCurveTo").length>=7,"flight knot has actual web mesh");
r("anim+=1;WeaponVisuals.draw();GameEvents.emit('weapon:impact',{kind:'leinadWeb',x:p.x+36,y:p.y});anim+=.08");
const impact=JSON.parse(app.capture(()=>r("WeaponVisuals.draw()")));
assert(impact.filter(a=>a[0]==="quadraticCurveTo").length>=6,"confirmed hit net");
r("gameSettings.particles=false;anim+=1;WeaponVisuals.draw();GameEvents.emit('weapon:impact',{kind:'leinadWeb',x:p.x+36,y:p.y});anim+=.08;");
assert(JSON.parse(app.capture(()=>r("WeaponVisuals.draw()"))).filter(a=>a[0]==="quadraticCurveTo").length>=6,"real hit net retained particles off");
r("anim+=1;WeaponVisuals.draw();GameEvents.emit('run:beforeStart');");
assert.equal(r("AnimationState.webVisual"),-1);assert.equal(r("WeaponVisuals.active"),0);
console.log("PASS Leinaid four rear spinneret poses, actual event abdomen origin and radial threads, real projectile tether, confirmed impact net, particles-off essential FX, no false claw animation or gameplay mutation.");
