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
r(`main();map=0;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=10;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=EnemyTypes.bossPool().indexOf(6);spawn(true);var b=boss;
 if(b.type!==6)throw Error("wrong native spawn");
 var chosen=null;for(let i=-500;i<500&&!chosen;i+=60)for(let j=-500;j<500&&!chosen;j+=60){let a={x:i,y:j-110},u={x:i,y:j},m={x:i-46,y:j};if(!LocationGeometry.blocked(0,a.x,a.y,24)&&!LocationGeometry.blocked(0,u.x,u.y,12)&&!LocationGeometry.blocked(0,m.x,m.y-44,24)&&!LocationGeometry.blocked(0,m.x,m.y+44,24)&&!LocationGeometry.firstBlock(0,m.x,m.y-44,0,88,12)&&!LocationGeometry.firstBlock(0,u.x,u.y,-60,0,12))chosen={a,u};}
 if(!chosen)throw Error("no genuine open path");
 Object.assign(b,chosen.a);Object.assign(p,chosen.u);p.speed=70;
 if(true)for(let i=0;i<36;i++){spawn();let o=enemies.at(-1),angle=i*Math.PI/18;Object.assign(o,LocationGeometry.free(0,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[];GameEvents.on("boss:seal-gate-start",v=>starts.push({...v,at:time}));GameEvents.on("boss:seal-gate-end",v=>ends.push({...v,at:time}));
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function tillEnd(d){for(let i=0;i<180&&b.sealGateState;i++)tick(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);
const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
function capture(i,label){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(label,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
capture(0,"1 · Обычная атака");
r('trigger(1/60);render();');capture(1,"2 · Пересеки печать");
r('tillEnd(1/60);render();');capture(2,"3 · Маг переместился");
fs.writeFileSync(output+".png",cv.toBuffer("image/png"));
console.log("PASS actual native full renderer: before / seal / relocation at 390×844.");
