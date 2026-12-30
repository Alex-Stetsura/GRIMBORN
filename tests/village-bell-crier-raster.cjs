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
r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=300;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];Object.assign(p,{x:0,y:0});spawn(false,41);var b=enemies.at(-1),q=null,q2=null;
 if(b.type!==41)throw Error('new native forced spawn missing');
 for(let i=0;i<80&&(!q||!q2);i++){spawn();const e=enemies.at(-1);if(e.type===10&&!e.elite){if(!q)q=e;else q2=e;}}
 if(!q||!q2)throw Error('missing ordinary bodies');
 Object.assign(b,{x:0,y:-80,villageCallCD:0,flankLane:0});Object.assign(q,{x:40,y:-20});Object.assign(q2,{x:55,y:-5});enemies=[b,q,q2];
 if(true)for(let i=0;i<36;i++){spawn();const o=enemies.at(-1),ang=i*Math.PI/18;Object.assign(o,LocationGeometry.free(2,Math.cos(ang)*280,Math.sin(ang)*280,12));if(o.type===41)o.villageCallCD=999;}
 var calls=[],attacks=[];GameEvents.on("enemy:village-call",v=>calls.push(v));GameEvents.on("enemy:attack",e=>{if(e===b)attacks.push(e.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);
const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
function capture(i,label){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(label,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
capture(0,"1 · Модель звонаря");
r('tick(1/60);render();');capture(1,"2 · Зов могил");
r('while(!calls.length)tick(1/60);render();');capture(2,"3 · Мертвецы меняют путь");
fs.writeFileSync(output+".png",cv.toBuffer("image/png"));
console.log("PASS actual native full renderer: before / windup / release at 390×844.");
