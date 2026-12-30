const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),source=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||"arena-stage");
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const id of [1,9,10]){
const a=load(source,[390,844]),r=a.run;
r(`main();map=${({1:0,9:1,10:2})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=${({1:1,9:1,10:0})[id]};if(${id}===1)bossSpawnCount=EnemyTypes.bossPool().indexOf(1);spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var wall=null;
 if(${id}===10){for(let x=-3;x<=3&&!wall;x++)for(let y=-3;y<=3&&!wall;y++)for(const w of LocationGeometry.cell(2,x,y).blocks){if(w.kind!=="villageFence"||w.w<80)continue;const xx=w.x+w.w/2,by=w.y+w.h+145,py=w.y+w.h+75;if(!LocationGeometry.blocked(2,xx,by,24)&&!LocationGeometry.blocked(2,xx,py,12)&&!LocationGeometry.firstBlock(2,xx,by,0,-70,24)&&!LocationGeometry.firstBlock(2,xx,py,46,0,12)){wall=w;break;}}if(!wall)throw Error("no genuine Village wall");Object.assign(b,{x:wall.x+wall.w/2,y:wall.y+wall.h+145});Object.assign(p,{x:b.x,y:wall.y+wall.h+75});}
 else{Object.assign(p,{x:0,y:0});Object.assign(b,{x:0,y:-104});}
 if(true)for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[],commits=[],released=[],landed=[],pivots=[],hurts=[];GameEvents.on("boss:pressure-turn-start",v=>starts.push({...v,at:time}));GameEvents.on("boss:pressure-turn-end",v=>ends.push({...v,at:time}));GameEvents.on("boss:pressure-turn-commit",v=>commits.push({...v,at:time}));GameEvents.on("boss:acid-shell-released",v=>released.push({...v,at:time}));GameEvents.on("boss:acid-shell-landed",v=>landed.push({...v,at:time}));GameEvents.on("boss:executioner-pivot",v=>pivots.push({...v,at:time}));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<420&&!list.length;i++)tick(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);
const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
function capture(i,label){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(label,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
capture(0,id===1?"1 · Призрачный аббат":id===9?"1 · Кислотный колосс":"1 · Палач Кровавой деревни");
r('trigger(1/60);for(let i=0;i<27;i++)tick(1/60);render();');capture(1,id===1?"2 · Оставил фонарь":id===9?"2 · Сбрасывает оболочку":"2 · Крюк на реальной стене");
if(id===1){r('var target=starts[0].safe;for(let i=0;i<120&&!commits.length;i++){walk(target,1/60);tick(1/60);}for(let i=0;i<43;i++){walk(target,1/60);tick(1/60);}render();');capture(2,"3 · Реальная движущаяся цепь");}
if(id===9){r('var target=starts[0].safe;for(let i=0;i<120&&!released.length;i++){walk(target,1/60);tick(1/60);}for(let i=0;i<34;i++){walk(target,1/60);tick(1/60);}render();');capture(2,"3 · Отдельная оболочка и ядро");}
if(id===10){r('var target=starts[0].safe;for(let i=0;i<180&&!pivots.length;i++){walk(target,1/60);tick(1/60);}for(let i=0;i<10;i++){walk(target,1/60);tick(1/60);}render();');capture(2,"3 · Палач сам тянется по цепи");}
fs.writeFileSync(output+"-"+id+".png",cv.toBuffer("image/png"));
}
console.log("PASS actual native full renderer for all three new recurring active phase turns, 390×844.");
