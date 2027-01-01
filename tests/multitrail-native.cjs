/* Pair exact TEST.146: real rank/evolution choice, native projectile and its exact original material tail, no gameplay changes. QA_WIDTH=390/844 node tests/multitrail-native.cjs <exact TEST.146>. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.146 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");


const setup=`let multiEvents=[],damageEvents=[];
GameEvents.on("weapon:cast",v=>{if(v.kind==="multishot"||["magic","hex","bat","arrow","ashasArc"].includes(v.kind))multiEvents.push(v);});
GameEvents.on("analytics:damage-dealt",v=>{damageEvents.push({kind:v.kind,base:v.baseKind,damage:v.appliedDamage,x:v.enemy.x,y:v.enemy.y});});
function prepare(id,mode,dir=1){
 main();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};hero=id;map=0;level=0;start({cinematic:false});
 if(hero!==id||!HeroMotion.has(id))throw Error("QA-only unlocked hero did not start");
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p.multi=mode===2?6:mode===1?2:1;p.projectileSpeed=mode===2?224:195;
 const dx=dir===1?1:dir===3?-1:0,dy=dir===2?-1:dir===0?1:0;
 enemies=[{type:0,x:75*dx,y:75*dy,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}];anim=time=0;multiEvents=[];damageEvents=[];
 p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};AnimationState.updateMovement();
 if(mode===2&&!canEvolveWeapon("multi"))throw Error("actual evolution not eligible");if(mode!==0)upgrade();
}
function launch(){p.cool=0;updateWeapons(0);AnimationState.updateMovement();}
function advance(dt){time+=dt;anim+=dt;updatePlayerShots(dt);AnimationState.updateMovement();}
function snap(){return JSON.stringify({p,enemies,shots,fx,time,state,save,multiEvents,damageEvents,gold,kills});}
`;
for(const a of [old,app])a.run(setup);
const board=createCanvas(1395,850),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=17){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN / три вида магии — больше нет чужих золотых стрелочных следов",14,29,22);
label("Исходные снаряды, собственные короткие следы и фактические попадания не изменены.",14,55);
const crop=(a,x,y)=>{const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),x0=cx-25,y0=cy-55,sw=115,sh=95;g.drawImage(cv,x0*sx,y0*sy,sw*sx,sh*sy,x,y,310,191);};
let snaps=0,actualCasts=0,changedFrames=0,identicalFrames=0,goldRemoved=0,exactMaterialCalls=0;
function paired(code){for(const z of [old,app])z.run(code);A.equal(old.run("snap()"),app.run("snap()"),"exact authoritative snapshot");snaps++;}
function readChoice(a,evo){const h=a.get("panel").innerHTML,opts=[...h.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)];const c=opts.find(m=>m[2].includes('data-icon="multi"')===true&&m[2].includes("icon-evolved")===evo);A(c,"actual legal Multi upgrade exists");return {i:Number(c[1]),h};}
function trace(a){
 const ctx=a.nativeGame.getContext("2d"),dr=ctx.drawImage.bind(ctx),st=ctx.stroke.bind(ctx),fl=ctx.fill.bind(ctx),calls=[];
 const get=()=>{const t=ctx.getTransform();return [t.a,t.b,t.c,t.d,t.e,t.f];};
 const ids=new WeakMap(),h=s=>{if(!ids.has(s))ids.set(s,hash(s));return ids.get(s);};
 ctx.drawImage=function(s,...d){calls.push({kind:"image",hash:h(s),d,transform:get(),alpha:ctx.globalAlpha});return dr(s,...d);};
 ctx.stroke=function(...arg){calls.push({kind:"stroke",col:ctx.strokeStyle,w:ctx.lineWidth,transform:get(),alpha:ctx.globalAlpha});return st(...arg);};
 ctx.fill=function(...arg){calls.push({kind:"fill",col:typeof ctx.fillStyle==="string"?ctx.fillStyle:"gradient",transform:get(),alpha:ctx.globalAlpha});return fl(...arg);};
 try{a.run("for(const b of shots)drawWeaponProjectile(b)");}finally{ctx.drawImage=dr;ctx.stroke=st;ctx.fill=fl;}
 return calls;
}
const isGold=v=>v.kind==="stroke"&&v.col==="#c0a376"&&Math.abs(v.w-.8)<.001;
for(const [row,[id,kind,name]] of [[1,"magic","Некромант"],[3,"bat","Морбиус"],[6,"hex","Ведьма"],[2,"arrow","Охотница"]].entries())for(const mode of [0,1,2])for(const dir of [1,2]){
 for(const a of [old,app])a.resetSeed();paired(`prepare(${id},${mode},${dir})`);
 if(mode){const a=readChoice(old,mode===2),b=readChoice(app,mode===2);A.deepEqual(a,b,"same native upgrade options and art");paired(`selectSkill(${a.i})`);}
 paired("launch()");const count=mode===2?6:mode===1?3:1;
 A(app.run(`hero===${id}&&state==="play"&&p.multi===${count}&&shots.length===${count}&&shots.every(b=>b.kind==="${kind}")`));actualCasts++;
 const changed=id!==2&&mode!==0,show=width===390&&id!==2&&mode!==0&&dir===1;
 for(let k=0;k<6;k++){
  if(k===0||k===2||k===4){
   for(const a of [old,app])a.run("render()");A.equal(old.run("snap()"),app.run("snap()"));
   const diff=hash(old.nativeGame)!==hash(app.nativeGame);
   if(!changed)A(!diff,"single and arrow full native frame identical");else if(k===4)A(diff,`actual non-arrow volley visible after leaving body ${id}/${mode}/${dir}`);
   if(diff)changedFrames++;else identicalFrames++;
   if(show&&k===4){
    const x=14+(mode-1)*690,y=77+row*242;label(name+" — "+(mode===1?"Мультивыстрел":"Тайная очередь"),x,y,20);
    label("До",x+8,y+28,15);label("После",x+340,y+28,15);crop(old,x+4,y+33);crop(app,x+336,y+33);
   }
   const a=trace(old),b=trace(app);const n=a.filter(isGold).length;
   if(changed){A.equal(n,2*count,"two irrelevant fletching strokes per actual projectile");A.equal(b.filter(isGold).length,0,"no wrong gold fletching");A.deepEqual(a.filter(v=>!isGold(v)),b,"every original source raster/real material trace and transform untouched");goldRemoved+=n;}
   else A.deepEqual(a,b,"all normal and arrow traces exactly equal");
   exactMaterialCalls+=b.length;
  }
  paired("advance(.04)");
 }
 for(let i=0;i<80&&app.run("!damageEvents.length");i++)paired("advance(1/60)");
 A(app.run("damageEvents.length>0&&enemies[0].hp<1000"),"actual impact recorded");
}
// One true .146 Malkar multi thread/copy: no new projectile presentation change.
for(const a of [old,app])a.resetSeed();
paired("prepare(7,0,1);p.multi=2;p.cool=999;dash();mx=my=0;time+=.035;anim+=.035;updatePlayer(.035);AnimationState.updateMovement();launch()");
A(app.run("hero===7&&p.echo&&p.sealFx.length>0&&shots.length===0&&damageEvents.length>0"),"actual Malkar bind and copy");
for(const a of [old,app])a.run("render()");A.equal(hash(old.nativeGame),hash(app.nativeGame),"current .146 Malkar native visual exactly preserved");identicalFrames++;
label("Охотница: обычные стрелы и их многозарядный след сохранены. Малькар: нынешняя копия и нити неизменны.",14,815,16);
label(`Фактические парные проверки: ${snaps} состояний; ${changedFrames} улучшенных боевых кадров; ${identicalFrames} кадров без изменённых пикселей.`,14,839,16);
if(width===390)fs.writeFileSync(process.argv[3]||"/tmp/gb146-multitrail-native-proof.png",board.toBuffer("image/png"));
console.log("PASS",view.join("x"),snaps,"exact gameplay snapshots",actualCasts,"actual casts",changedFrames,"non-arrow multishot true visual frames",identicalFrames,"pixel-identical single/arrow/Malkar frames",goldRemoved,"wrong golden strokes removed and",exactMaterialCalls,"exact remaining native drawing calls; actual damage intact.");
