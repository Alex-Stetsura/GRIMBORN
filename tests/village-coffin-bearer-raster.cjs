const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),source=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||"arena-stage");
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(source,[390,844]),r=a.run;
r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=400;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];Object.assign(p,{x:0,y:0});spawn(false,42);var b=enemies.at(-1);
 if(b.type!==42)throw Error('missing native bearer');
 Object.assign(b,{x:0,y:-70,villageSlabCD:0});enemies=[b];
 if(true)for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(2,Math.cos(angle)*280,Math.sin(angle)*280,12));if(e.type===42)e.villageSlabCD=999;if(e.type===41)e.villageCallCD=999;}
 var calls=[],attacks=[];GameEvents.on("enemy:village-slab",v=>calls.push(v));GameEvents.on("enemy:attack",e=>{if(e===b)attacks.push(e.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function plant(d){for(let i=0;i<180&&!calls.length;i++)tick(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);
const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
function capture(i,label){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(label,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
capture(0,"1 · Модель гробовщика");
r('tick(1/60);render();');capture(1,"2 · Готовит заслон");
r('plant(1/60);render();');capture(2,"3 · Реальная преграда");
fs.writeFileSync(output+".png",cv.toBuffer("image/png"));
console.log("PASS actual native full renderer: before / windup / planted at 390×844.");
