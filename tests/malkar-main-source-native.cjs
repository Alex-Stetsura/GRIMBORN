const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.145 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");


const setup=`let binds=[];
GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="ashasArc")binds.push({x:v.enemy.x,y:v.enemy.y,damage:v.appliedDamage,at:time});});
function prepare(dx,dy,dt,early=false){
 main();hero=7;map=0;level=0;start({cinematic:false});
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.multi=2;p.fire=p.bolt=p.blades=0;enemies=[];anim=time=0;binds=[];
 p.dx=dy;p.dy=-dx;mx=p.dx;my=p.dy;keys={};AnimationState.updateMovement();dash();mx=my=0;
 if(early){time+=dt;anim+=dt;updatePlayer(dt);AnimationState.updateMovement();}
 else{
  while(p.burst>.001){time+=dt;anim+=dt;updatePlayer(dt);AnimationState.updateMovement();}
  time+=.15;anim+=.15;updatePlayer(.15);AnimationState.updateMovement();
 }
 const e=(x,y)=>({type:0,x,y,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});
 enemies=[e(p.x+dx*45,p.y+dy*45),e(p.x+dx*58-dy*12,p.y+dy*58+dx*12)];p.cool=0;
 if(!p.echo||p.echo.end<=time)throw Error("actual dash/copy fixture invalid");
}
function launchPrimary(){updateWeapons(0);AnimationState.updateMovement();}
function advancePrimary(dt){time+=dt;anim+=dt;updatePlayer(dt);AnimationState.updateMovement();}
function snapshot(){return JSON.stringify({p,enemies,shots,fx,time,state,binds,gold,kills});}
function archetype(id,mapId,phase=0){
 main();hero=id;map=mapId;level=0;start({cinematic:false});
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=false;resetArtDensity();p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;enemies=[];time=phase;anim=0;
 if(hero===8)Archanit.update(0);AnimationState.updateMovement();
}
`;
for(const a of [old,app])a.run(setup);
const inspect=a=>{
 const ctx=a.nativeGame.getContext("2d"),dr=ctx.drawImage.bind(ctx),mv=ctx.moveTo.bind(ctx),ln=ctx.lineTo.bind(ctx),calls=[];let last=null;const ids=new WeakMap();
 const hash1=s=>{if(!ids.has(s))ids.set(s,hash(s));return ids.get(s);};
 ctx.moveTo=function(x,y){last=[x,y];return mv(x,y);};
 ctx.lineTo=function(x,y){if(last&&["#ffcf72","#7cffed","#fff9d9"].includes(ctx.strokeStyle))calls.push({kind:"line",start:last,end:[x,y],col:ctx.strokeStyle,width:ctx.lineWidth,alpha:ctx.globalAlpha});return ln(x,y);};
 ctx.drawImage=function(s,...d){if(s?.width===160&&s?.height===160&&d.length===4&&d[2]===36&&d[3]===36){const t=ctx.getTransform();calls.push({kind:"body",hash:hash1(s),d,alpha:ctx.globalAlpha,transform:[t.a,t.b,t.c,t.d,t.e,t.f]});}return dr(s,...d);};
 try{a.run("render()");}finally{ctx.moveTo=mv;ctx.lineTo=ln;ctx.drawImage=dr;}
 return calls;
};
const board=createCanvas(1395,850),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=17){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN / Малькар — настоящие нити из рук, плотная копия поверх собственного следа",14,29,21);
label("Золотая нить — герой, бирюзовая — неподвижная копия; реальные цели и урон сохранены.",14,55);
function crop(a,x,y,w=270){const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),x0=cx-72,y0=cy-55,sw=144,sh=160;g.drawImage(cv,x0*sx,y0*sy,sw*sx,sh*sy,x,y,w,w*sh/sw);}
let comparisons=0,sourceChecks=0,layerChecks=0,anchors=0;
function paired(code){for(const z of [old,app])z.run(code);A.equal(old.run("snapshot()"),app.run("snapshot()"));comparisons++;}
function close(a,b,t=.001){return Math.abs(a-b)<t;}
function copyCheck(before,after,proof=false){
 const r=app.run,xy=JSON.parse(r("JSON.stringify([X(p.echo.x),Y(p.echo.y)])"));
 const isCopy=v=>v.kind==="body"&&v.alpha===1&&close(v.d[0],xy[0]-18)&&close(v.d[1],xy[1]-34);
 const trailing=v=>v.kind==="body"&&v.alpha>0&&v.alpha<1&&v.d[0]===-18&&v.d[1]===-33;
 const b=before.findIndex(isCopy),a=after.findIndex(isCopy);A(b>=0&&a>=0,"full native body copy rendered once");
 A.equal(before.filter(isCopy).length,1);A.equal(after.filter(isCopy).length,1);
 A.equal(before[b].hash,after[a].hash,"copy uses identical approved pose");
 const ghostsOld=before.filter(trailing),ghostsNew=after.filter(trailing);A.deepEqual(ghostsNew,ghostsOld,"all individual ghost trail poses/transforms and opacity identical");
 if(ghostsOld.length){A(before.findLastIndex(trailing)>b&&after.findLastIndex(trailing)<a,"solid copy now drawn above every same native trail");layerChecks++;}
}
function sourceCheck(before,after,dir,early,recover=false){
 const r=app.run,b=JSON.parse(r("JSON.stringify({main:p.sealFx.filter(v=>v.color==='#ffcf72'&&!v.r&&v.life===.24).slice(0,2),echo:p.sealFx.find(v=>v.color==='#7cffed'&&!v.r&&v.life===.24)})"));
 A(b.main.length===2&&b.echo,"two real main binds and real echo bind");
 const near=v=>JSON.parse(r(`JSON.stringify([X(${v.x}),Y(${v.y}),X(${v.tx}),Y(${v.ty})-8])`));
 const p=near(b.main[0]),hand=JSON.parse(r(`JSON.stringify(HeroMotion.castHand(7,${dir},${recover?.75:0},${early}))`));
 // Every additional main link originates from that same actual facing hand.
 for(const m of b.main){
  const pos=near(m),match=(d,start,col)=>d.some(v=>v.kind==="line"&&v.col===col&&close(v.start[0],start[0])&&close(v.start[1],start[1])&&close(v.end[0],pos[2])&&close(v.end[1],pos[3]));
  A(match(before,[pos[0],pos[1]-8],"#ffcf72"),"baseline actual main attack from torso");
  A(match(after,[pos[0]+hand.x,pos[1]+hand.y],"#ffcf72"),"actual main thread starts at same accepted world origin + measured visible hand");
  sourceChecks++;
 }
 const e=near(b.echo),oldCopy=before.filter(v=>v.kind==="line"&&v.col==="#7cffed"&&close(v.end[0],e[2])&&close(v.end[1],e[3])),newCopy=after.filter(v=>v.kind==="line"&&v.col==="#7cffed"&&close(v.end[0],e[2])&&close(v.end[1],e[3]));A(oldCopy.length&&newCopy.length);A.deepEqual(newCopy,oldCopy,"echo thread path identical");
}
const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
for(const [dir,[dx,dy]] of dirs.entries())for(const dt of [.045,1/60])for(const early of [false,true]){
 for(const a of [old,app])a.resetSeed();paired(`prepare(${dx},${dy},${dt},${early})`);
 const proof=width===390&&dt===.045&&!early&&dir===1;
 let before=inspect(old),after=inspect(app);copyCheck(before,after);if(proof){label("До: копия под следом",14,85);label("После: та же копия",14,447);crop(old,14,106,210);crop(app,14,468,210);}
 paired("launchPrimary()");A(app.run("binds.length===3&&enemies.every(e=>e.hp<10000)"),"actual main two and copy damage accepted");
 before=inspect(old);after=inspect(app);copyCheck(before,after);sourceCheck(before,after,dir,early,false);
 const wanted=hash(app.run(`HeroMotion.action(7,${dir},${early?17:8})`));A(after.some(v=>v.kind==="body"&&v.alpha===1&&v.hash===wanted&&v.d[0]===-18&&v.d[1]===-33),"source hand release body actually drawn");
 if(proof){label("Реальный выпуск",260,85);crop(old,260,106,250);crop(app,260,468,250);}
 // Recovery at real old source, while the actual echo bind keeps exact path.
 paired("p.cool=999;advancePrimary(.13)");
 before=inspect(old);after=inspect(app);copyCheck(before,after);sourceCheck(before,after,dir,early,true);
 if(!early){const rest=hash(app.run(`HeroMotion.action(7,${dir},9)`));A(after.some(v=>v.kind==="body"&&v.alpha===1&&v.hash===rest&&v.d[0]===-18&&v.d[1]===-33),"same authored recovery pose");}
 if(proof){label("Восстановление",548,85);crop(old,548,106,250);crop(app,548,468,250);}
 paired("advancePrimary(.13)");before=inspect(old);after=inspect(app);copyCheck(before,after);
 if(proof){label("После следа",836,85);crop(old,836,106,250);crop(app,836,468,250);}
 while(app.run("p.burst>.01"))paired("advancePrimary(.045)");
 paired("dash()");A(app.run("p.echo===null"),"actual recall succeeds, original accepted return");inspect(old);inspect(app);A.equal(old.run("snapshot()"),app.run("snapshot()"));
}
// Unchanged Arachnid four forms and Huntress style anchors, native actual full frames.
for(const [id,map,t] of [[2,0,0],[2,1,0],[8,0,0],[8,0,90],[8,0,270],[8,0,600]]){
 for(const a of [old,app])a.resetSeed();paired(`archetype(${id},${map},${t})`);
 old.run("render()");app.run("render()");
 A.equal(hash(old.nativeGame),hash(app.nativeGame),"native other hero/map frame pixel exact");anchors++;
}
label("Формы Арахнида (36/41/48/57px) и Охотница на первых двух картах — исходный рендер побитово совпал.",14,804,16);
label(`Проверки: ${sourceChecks} видимых исходов основных нитей; ${layerChecks} кадров порядка копии/следа; ${comparisons} точных пар состояний.`,14,828,16);
if(width===390)fs.writeFileSync(process.argv[3]||"/tmp/gb145-malkar-main-copy-proof.png",board.toBuffer("image/png"));
console.log("PASS",view.join("x"),comparisons,"exact paired authoritative snapshots",sourceChecks,"actual primary-hand source checks",layerChecks,"native copy above the identical dash trail",anchors,"pixel-identical Arachnid/Huntress map reference frames; real echo damage/pose and recall unchanged.");
