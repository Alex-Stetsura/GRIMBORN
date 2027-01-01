/*
 * TEST.126+ camera eligibility + actual solid cover in native TEST.140 render.
 * No game changes: one horizontal layout stays fixed across real resize, one
 * vertical portrait layout keeps both bodies in view. Controlled direct
 * collision is explicitly separate from legal automatic targeting.
 *  node tests/projectile-cover-visible-native.cjs [/tmp/proof-prefix]
 */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),a=load(root,[390,844]),r=a.run;
const prefix=process.argv[2]||"/tmp/gb-projectile-cover";
function board(w,h){const cv=createCanvas(w,h),g=cv.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,w,h);g.fillStyle="#e9ddc9";return [cv,g];}
const [land,lg]=board(1420,830),[portrait,pg]=board(1080,685);
function label(g,s,x,y,n=17){g.font="bold "+n+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(s,x,y);}
function frame(g,x,y,w){r("render()");g.drawImage(a.nativeGame,x,y,w,w*a.nativeGame.height/a.nativeGame.width);}
label(lg,"GRIMBORN / фактическая проверка укрытия, TEST.140: те же тела после поворота экрана",18,30,22);
label(lg,"Дерево блокирует стрелы и копья. Видимая дальняя цель доступна только при чистом направлении.",18,56);
label(pg,"GRIMBORN / портретная камера: реальная проверка дальности и укрытия",18,30,20);
r(`let traceCasts=[],traceHits=[];
GameEvents.on("weapon:cast",v=>{if(v.kind==="arrow"||v.kind==="spear")traceCasts.push(v);});
GameEvents.on("analytics:damage-dealt",v=>{if(v.baseKind==="arrow"||v.baseKind==="spear")traceHits.push({x:v.enemy.x,y:v.enemy.y,kind:v.baseKind,damage:v.appliedDamage});});
function coverSetup(vertical){
 main();hero=2;map=0;level=0;start({cinematic:false});gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 tree=LocationGeometry.cell(0,1,1).blocks.find(q=>q.kind==="tree");p.x=vertical?tree.x+tree.w/2:tree.x-50;p.y=vertical?tree.y-50:tree.y+tree.h/2;
 p.range=260;p.damage=30;p.crit=0;p.multi=1;p.spear=1;p.cool=p.spearCD=0;p.need=1e9;
 blocked={x:vertical?p.x:tree.x+tree.w+50,y:vertical?tree.y+tree.h+50:p.y,type:0,hp:500,max:500,dead:false,big:false};
 clear={x:vertical?p.x:p.x-160,y:vertical?p.y-160:p.y,type:0,hp:500,max:500,dead:false,big:false};
 clearProjectiles();enemies=[blocked,clear];traceCasts=[];traceHits=[];anim=time=0;
}
var tree,blocked,clear;
function tick(dt){time+=dt;anim+=dt;updatePlayerShots(dt);AnimationState.updateMovement();}
function geometry(){return {W,H,p:{x:p.x,y:p.y,range:p.range},blocked:{d:dist(p,blocked),visible:visibleCombatBody(blocked),cover:!!LocationGeometry.projectileBlock(map,p.x,p.y,blocked.x-p.x,blocked.y-p.y,1)},clear:{d:dist(p,clear),visible:visibleCombatBody(clear),cover:!!LocationGeometry.projectileBlock(map,p.x,p.y,clear.x-p.x,clear.y-p.y,1)}};}
`);
function geo(){return JSON.parse(r("JSON.stringify(geometry())"));}
function start(){r("updateWeapons(.01);AnimationState.updateMovement()");}
function damage(){r("for(let i=0;i<80;i++)tick(.025)");}
function assertReadyNone(){A(r("shots.length===0&&traceCasts.length===0&&p.cool<=0&&p.spearCD===0&&blocked.hp===500&&clear.hp===500"));}
function assertCorrectCast(vertical){
 A(r("shots.length===2&&traceCasts.length===2&&shots.some(b=>b.kind==='arrow')&&shots.some(b=>b.kind==='spear')"));
 A(r(vertical?"shots.every(b=>b.vy<0)":"shots.every(b=>b.vx<0)"));
 A(r("traceCasts.every(v=>v.origin.x===p.x&&v.origin.y===p.y&&v.target.x===clear.x&&v.target.y===clear.y)"));
}
function assertClearHit(){A(r("blocked.hp===500&&Math.abs(clear.hp-435.2)<.00001&&traceHits.length===2&&traceHits.every(v=>v.x===clear.x&&v.y===clear.y)"));}
r("coverSetup(false)");const initial=geo();A.deepEqual([initial.W,initial.H,initial.blocked.d,initial.clear.d],[195,422,138,160]);
A(!initial.blocked.visible&&!initial.clear.visible&&initial.blocked.cover&&!initial.clear.cover);start();assertReadyNone();
label(pg,"Обе цели вне экрана",12,70,15);
frame(pg,12,82,240);label(pg,"0 выстрелов, 0 потраченных откатов",12,620,14);
r("innerWidth=844;innerHeight=390;resize()");const turned=geo();A.equal(turned.W,422);A.deepEqual(turned.p,initial.p);A(turned.blocked.visible&&turned.clear.visible&&turned.blocked.cover&&!turned.clear.cover&&turned.blocked.d<turned.clear.d);
r("enemies=[blocked]");start();assertReadyNone();
label(lg,"1. Видимая цель, но за деревом: автоматическая атака не начинается.",18,87,16);frame(lg,18,102,680);
r("enemies=[blocked,clear];traceCasts=[];traceHits=[]");A(r("autoTarget()===blocked&&autoTarget(p,[],p.range,'projectile')===clear"));
start();assertCorrectCast(false);r("for(let i=0;i<12;i++)tick(.025)");
label(lg,"2. Та же ближняя цель, появилась дальняя свободная: две реальные атаки влево.",718,87,16);frame(lg,718,102,680);
damage();assertClearHit();
label(lg,"3. Два попадания: ближняя закрытая HP500, дальняя свободная HP435.2.",18,451,16);frame(lg,18,466,680);
// Direct swept collision test separate from legal auto-aim: fire existing
// projectile types into the exact same obstruction in the actual native
// combat update. This is a physics-only controlled test, not a legal target.
r(`clearProjectiles();fx=[];enemies=[blocked];blocked.hp=500;traceCasts=[];traceHits=[];p.cool=p.spearCD=0;anim=time=0;
var hitWall=LocationGeometry.projectileBlock(map,p.x,p.y,blocked.x-p.x,blocked.y-p.y,1);
var wallX=p.x+(blocked.x-p.x)*hitWall.t;
for(const kind of ["arrow","spear"]){addShot({x:p.x,y:p.y,vx:240,vy:0,life:5,damage:30,pierce:3,hitTargets:[],kind});}
for(let i=0;i<20&&shots.some(b=>b.life>0);i++)tick(.025);`);
A(r("blocked.hp===500&&traceHits.length===0&&shots.length===2&&shots.every(b=>b.life===0&&Math.abs(b.x-wallX)<.01)"));
label(lg,"4. Контроль коллизии: две физические стрелы/копьё упираются в то же дерево.",718,451,16);frame(lg,718,466,680);
label(lg,"Кадр 4 — специально направленный прямой физический луч для проверки столкновения, не автонаведение.",18,808,15);
fs.writeFileSync(prefix+"-landscape.png",land.toBuffer("image/png"));
// Genuine visible pair in portrait: same tree, valid non-blocked spawn
// positions, farther clear target above and nearer obstructed below.
r("innerWidth=390;innerHeight=844;resize();coverSetup(true)");const vertical=geo();
A(vertical.blocked.visible&&vertical.clear.visible&&vertical.blocked.cover&&!vertical.clear.cover&&vertical.blocked.d===134&&vertical.clear.d===160);
A(r("!LocationGeometry.blocked(map,p.x,p.y,12)&&!LocationGeometry.blocked(map,blocked.x,blocked.y,10)&&!LocationGeometry.blocked(map,clear.x,clear.y,10)"));
label(pg,"Обе цели видны",276,70,15);frame(pg,276,82,240);
start();assertCorrectCast(true);r("for(let i=0;i<12;i++)tick(.025)");label(pg,"Стрела и копьё летят вверх",540,70,14);frame(pg,540,82,240);
damage();assertClearHit();label(pg,"HP435.2 / HP500 за стеной",804,70,14);frame(pg,804,82,240);
label(pg,"Портрет 390×844, логическое поле 195×422; видимая цель выбирается только при свободном физическом луче.",18,665,15);
fs.writeFileSync(prefix+"-portrait.png",portrait.toBuffer("image/png"));
console.log("PASS actual native portrait → landscape resize without changing positions/range, neither offscreen target spends cooldown; actual visible obstruction suppresses cast; farther clear target hit exactly twice 500→435.2, blocked stays 500; direct swept arrow/spear end at exact tree collision; vertical portrait legal clear target same paired hits.");
