const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),source=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||"arena-stage");
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const id of [43,44]){
const a=load(source,[390,844]),r=a.run;
r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=600;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];Object.assign(p,{x:0,y:0,dx:0,dy:1});spawn(false,${id});var b=enemies.at(-1),q=null;
 if(b.type!==${id})throw Error('missing genuine native mob');
 if(${id}===43){for(let i=0;i<80;i++){spawn();const e=enemies.at(-1);if(e.type===10&&!e.elite){q=e;break;}}if(!q)throw Error('missing native prey');Object.assign(q,{x:10,y:-65});Object.assign(b,{x:0,y:-100,villageBoneCD:0});enemies=[b,q];}
 else{Object.assign(b,{x:45,y:-35,villageStalkCD:0,flankLane:0});enemies=[b];mx=0;my=1;}
 if(true)for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(2,Math.cos(angle)*280,Math.sin(angle)*280,12));if(e.type===41)e.villageCallCD=999;if(e.type===42)e.villageSlabCD=999;if(e.type===43)e.villageBoneCD=999;if(e.type===44)e.villageStalkCD=999;}
 var calls=[],impacts=[],hurts=[],attacks=[];GameEvents.on("enemy:village-bones",v=>calls.push(v));GameEvents.on("enemy:village-bone-impact",v=>impacts.push(v));GameEvents.on("enemy:village-stalk",v=>calls.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id})hurts.push(v)});GameEvents.on("enemy:attack",e=>{if(e===b)attacks.push(e.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function prep(d){hit(q,q.hp*1.25);for(let i=0;i<180&&b.attackKind!=="village-bones-warn";i++)tick(d);}
 function lock(d){while(b.villageBoneWarn>OrdinaryAim.lock)tick(d);}
 function fire(d){for(let i=0;i<180&&!calls.length;i++)tick(d);}
 function finishRoll(d){for(let i=0;i<180&&!impacts.length;i++)tick(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);
const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
function capture(i,label){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(label,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
capture(0,id===43?"1 · Модель праховика":"1 · Модель вылазчика");
if(id===43){r('prep(1/60);render();');capture(1,"2 · Собрал реальные останки");r('fire(1/60);for(let i=0;i<14;i++)tick(1/60);render();');capture(2,"3 · Бросок костей");}
else{r('tick(1/60);render();');capture(1,"2 · Засада");r('fire(1/60);for(let i=0;i<20;i++)tick(1/60);render();');capture(2,"3 · Реальный обход по флангу");}
fs.writeFileSync(output+"-"+id+".png",cv.toBuffer("image/png"));
}
const a=load(source,[390,844]),r=a.run,ids=[10,11,41,42,43,44],names=["Кровавый зомби","Голодный мертвец","Звонарь могил","Гробовщик","Праховик","Ночной вылазчик"],cv=createCanvas(6*180,380),ctx=cv.getContext("2d");
ctx.fillStyle="#191619";ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle="#eaddc7";ctx.font="bold 20px sans-serif";ctx.fillText("КРОВАВАЯ ДЕРЕВНЯ · 6 игровых типов",18,30);
ctx.font="13px sans-serif";ctx.fillText("Нативные модели из игры: обычная стойка и действие, один масштаб",18,54);
for(let i=0;i<ids.length;i++){const id=ids[i],size=r("MobArtV2.displaySize("+id+")")*2.7,x=i*180+90;for(const [j,action] of [[0,0],[1,2]]){const m=r("MobArtV2.sprite("+id+",0,0,"+action+")");ctx.imageSmoothingEnabled=true;ctx.drawImage(m,x-size/2,80+j*137+(120-size),size,size);}
 ctx.fillStyle="#eaddc7";ctx.font="bold 14px sans-serif";ctx.textAlign="center";ctx.fillText(names[i],x,364);ctx.textAlign="left";}
fs.writeFileSync(output+"-lineup.png",cv.toBuffer("image/png"));
console.log("PASS actual native full renderer for both original models; six-type native sprite lineup.");
