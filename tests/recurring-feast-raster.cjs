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
r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=10;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=1;spawn(true);var b=boss,q=null;
 if(b.type!==11)throw Error("wrong native spawn");
 for(let i=0;i<80;i++){spawn();let e=enemies.at(-1);if(e.type===10&&!e.elite){q=e;break;}}
 if(!q)throw Error("missing native prey");
 enemies=[b,q];
 var chosen=null;for(let i=-500;i<500&&!chosen;i+=60)for(let j=-500;j<500&&!chosen;j+=60){let a={x:i,y:j},z={x:i+80,y:j},u={x:i+30,y:j-75};if(!LocationGeometry.blocked(2,a.x,a.y,24)&&!LocationGeometry.blocked(2,z.x,z.y,24)&&!LocationGeometry.blocked(2,u.x,u.y,12)&&!LocationGeometry.firstBlock(2,a.x,a.y,80,0,24)&&!LocationGeometry.firstBlock(2,u.x,u.y,z.x-u.x,z.y-u.y,12))chosen={a,z,u};}
 if(!chosen)throw Error("no genuine open street");
 Object.assign(b,chosen.a);Object.assign(q,chosen.z);Object.assign(p,chosen.u);
 if(true)for(let i=0;i<36;i++){spawn();let o=enemies.at(-1),angle=i*Math.PI/18;Object.assign(o,LocationGeometry.free(2,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[];GameEvents.on("boss:feast-start",v=>starts.push({boss:v.boss,prey:v.prey,at:time}));GameEvents.on("boss:feast-end",v=>ends.push({...v,at:time}));
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function tillEnd(d){for(let i=0;i<320&&b.feastState;i++){tick(d);if(LocationGeometry.blocked(2,b.x,b.y,24))throw Error("walk through wall");}}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);
const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
function capture(i,label){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(label,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
capture(0,"1 · Обычная охота");
r('trigger(1/60);render();');capture(1,"2 · Жертва отмечена");
r('while(b.feastState!=="feed")tick(1/60);render();');capture(2,"3 · Пир можно прервать");
fs.writeFileSync(output+".png",cv.toBuffer("image/png"));
console.log("PASS actual native full renderer: before / mark / feed at 390×844.");
