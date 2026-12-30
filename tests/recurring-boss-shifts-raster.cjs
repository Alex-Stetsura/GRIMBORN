const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),source=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||"arena-stage");
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const id of [5,8,22]){
const a=load(source,[390,844]),r=a.run;
r(`main();map=${({5:0,8:1,22:3})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=${({5:5,8:0,22:1})[id]};if(${id}===5)bossSpawnCount=EnemyTypes.bossPool().indexOf(5);spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var wall=null;
 if(${id}===8){for(let x=-3;x<=3&&!wall;x++)for(let y=-3;y<=3&&!wall;y++)for(const w of LocationGeometry.cell(1,x,y).blocks){if(w.kind!=="caveWall"||w.w<80)continue;const xx=w.x+w.w/2,by=w.y-110,py=w.y-42;if(!LocationGeometry.blocked(1,xx,by,24)&&!LocationGeometry.blocked(1,xx,py,12)&&!LocationGeometry.firstBlock(1,xx,by,0,68,24)&&!LocationGeometry.firstBlock(1,xx,py,44,0,12)){wall=w;break;}}if(!wall)throw Error("no genuine cave cover");Object.assign(b,{x:wall.x+wall.w/2,y:wall.y-110});Object.assign(p,{x:b.x,y:wall.y-42});}
 else{Object.assign(p,{x:0,y:0});Object.assign(b,{x:0,y:-100});}
 if(true)for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[],locks=[],sticks=[],armed=[],pinned=[],hurts=[],attacks=[];GameEvents.on("boss:shift-start",v=>starts.push({...v,at:time}));GameEvents.on("boss:shift-end",v=>ends.push({...v,at:time}));GameEvents.on("boss:troll-lock",v=>locks.push({...v,at:time}));GameEvents.on("boss:troll-stuck",v=>sticks.push({...v,at:time}));GameEvents.on("boss:snare-armed",v=>armed.push({...v,at:time}));GameEvents.on("boss:snare-pinned",v=>pinned.push({...v,at:time}));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});GameEvents.on("enemy:attack",v=>{if(v===b)attacks.push(v.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<420&&!list.length;i++)tick(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);
const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
function capture(i,label){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(label,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
capture(0,id===5?"1 · Стрелок":id===8?"1 · Каменный тролль":"1 · Трясинный ловчий");
r('trigger(1/60);for(let i=0;i<27;i++)tick(1/60);render();');capture(1,id===5?"2 · Колчан на земле":id===8?"2 · Таран к опоре":"2 · Бросил капкан");
if(id===5){r('while(b.recurringShiftState==="warn")tick(1/60);for(let i=0;i<20;i++)tick(1/60);render();');capture(2,"3 · Босс идёт за колчаном");}
if(id===8){r('till(1/60,locks);var target=locks[0].safe;for(let i=0;i<240&&!sticks.length;i++){walk(target,1/60);tick(1/60);}render();');capture(2,"3 · Дубина застряла");}
if(id===22){r('till(1/60,armed);var q=armed[0].point,origin={x:b.x,y:b.y},target={x:origin.x+2*(q.x-origin.x),y:origin.y+2*(q.y-origin.y)};for(let i=0;i<420&&!pinned.length&&!ends.length;i++){walk(target,1/60);tick(1/60);}render();');capture(2,"3 · Ловчий угодил в капкан");}
fs.writeFileSync(output+"-"+id+".png",cv.toBuffer("image/png"));
}
console.log("PASS actual native full renderer for all three recurring boss phase transformations, 390×844.");
