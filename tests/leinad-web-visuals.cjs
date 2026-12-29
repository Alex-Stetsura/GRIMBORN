/* Native current game renderer, separate from gameplay implementation. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require('node:crypto');
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("createElement:()=>el('new')", "createElement:(tag)=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname),app=load(root),r=app.run;
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
r("hero=8;start();anim=10;time=10;gameSettings.particles=true;gameSettings.graphics='high';p.crit=0;");
for(let f=2;f<4;f++){r(`p.archanit.stage=${f}`);for(let d=0;d<4;d++){
 const idle=hash(r(`GraphicsPacks.heroSprite(8,${d},0,-1)`)),claw=hash(r(`GraphicsPacks.heroSprite(8,${d},0,1)`)),web=hash(r(`GraphicsPacks.heroSprite(8,${d},0,4)`));
 assert(web!==idle&&web!==claw,"distinct native spinneret pose");
}}
r('p.archanit.stage=2;let target={type:0,x:p.x+60,y:p.y,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0};enemies=[target];');
assert(r('shootLeinadWeb()'),"actual native cast");assert.equal(r('shots.length'),8);assert.equal(r('AnimationState.webVisual'),1);assert.equal(r('AnimationState.attackProgress'),-1,"web never starts claw animation");
r("anim+=.12;time+=.12;updatePlayerShots(.12)");
const before=r("JSON.stringify(p)");
const cast=JSON.parse(app.capture(()=>r("WeaponVisuals.draw()")));
// Current canonical web origin is p.x/p.y; older rear-offset shots were superseded.
assert(cast.some(a=>a[0]==="moveTo"&&a[1]===r("X(shots[0].originX)")&&a[2]===r("Y(shots[0].originY)-12")),"silk starts at actual immutable world coordinate");
assert(cast.filter(a=>a[0]==="quadraticCurveTo").length>=8,"true radial silk spokes");assert.equal(r("JSON.stringify(p)"),before);
const shot=JSON.parse(app.capture(()=>r("drawWeaponProjectile(shots[0])")));
assert(shot.some(a=>a[0]==="moveTo"&&a[1]===r("X(shots[0].originX)")&&a[2]===r("Y(shots[0].originY)-12")),"real projectile linked to immutable origin");
assert(shot.filter(a=>a[0]==="quadraticCurveTo").length>=7,"flight knot has actual web mesh");
r("anim+=1;WeaponVisuals.draw();updatePlayerShots(.45);anim+=.08");assert(r('target.hp<target.max'),"actual silk hit");
const impact=JSON.parse(app.capture(()=>r("WeaponVisuals.draw()")));assert(impact.filter(a=>a[0]==="quadraticCurveTo").length>=6,"confirmed hit net");
r("gameSettings.particles=false;anim+=1;WeaponVisuals.draw();clearProjectiles();p.leinadWebCD=0;let previousHP=target.hp;shootLeinadWeb();anim+=1;WeaponVisuals.draw();updatePlayerShots(.45);anim+=.08;");assert(r('target.hp<previousHP'),"actual second silk hit");
assert(JSON.parse(app.capture(()=>r("WeaponVisuals.draw()"))).filter(a=>a[0]==="quadraticCurveTo").length>=6,"real hit net retained particles off");
r("anim+=1;WeaponVisuals.draw();GameEvents.emit('run:beforeStart');");assert.equal(r("AnimationState.webVisual"),-1);assert.equal(r("AnimationState.webProgress"),-1);assert.equal(r("WeaponVisuals.active"),0);
console.log("PASS eight distinct native spinneret poses (eligible forms), actual cardinal cast and radial threads, immutable real projectile tether, confirmed impact net, particles-off essential FX, no false claw animation or gameplay mutation.");
