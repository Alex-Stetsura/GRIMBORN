const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.143 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);

const pixel=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(pixel(cv)).digest("hex");
const setup=`let artifactCasts=[],artifactDamage=[];
GameEvents.on("weapon:cast",v=>{if(v.kind==="tollBell"||v.kind==="starCompass")artifactCasts.push(v);});
GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="tollBell"||v.kind==="starCompass")artifactDamage.push({x:v.enemy.x,y:v.enemy.y,damage:v.appliedDamage,kind:v.kind});});
function artifactStart(id,evo,heading=0){
 main();hero=2;map=0;level=0;start({cinematic:false});
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p[id]=5;p[id+"CD"]=0;
 const target=(x,y)=>({type:0,x,y,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999});
 const rot=(x,y)=>target(Math.cos(heading)*x-Math.sin(heading)*y,Math.sin(heading)*x+Math.cos(heading)*y);
 enemies=[rot(0,-60),rot(32,-62),rot(-36,-69),rot(60,-130)];anim=time=0;artifactCasts=[];artifactDamage=[];
 if(evo){p[weaponSynergies[id].passive]=weaponSynergies[id].rank;if(!canEvolveWeapon(id))throw Error("actual evolution not eligible");upgrade();}
}
function artifactTick(dt){time+=dt;anim+=dt;updateWeapons(dt);AnimationState.updateMovement();}
function artifactSnap(){return JSON.stringify({p,enemies,shots,fx,time,state,artifactCasts,artifactDamage,gold,kills});}
`;
for(const a of [old,app])a.run(setup);
const scene=(a,id)=>{
 const ctx=a.nativeGame.getContext("2d"),original=ctx.drawImage.bind(ctx),base=a.run(`ArsenalFX.icon("${id}")`),evo=a.run(`MenuIcons.icon("E${id}")`),hits=[];
 ctx.drawImage=function(s,...d){if(s===base||s===evo){const tr=ctx.getTransform();hits.push({source:s===base?"base":"evolved",hash:hash(s),dest:d,transform:[tr.a,tr.b,tr.c,tr.d,tr.e,tr.f],alpha:ctx.globalAlpha});}return original(s,...d);};
 try{a.run("render()");}finally{ctx.drawImage=original;}
 return {hits,pixel:pixel(a.nativeGame)};
};
const board=createCanvas(1395,850),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=17){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN / Роза ветров — утверждённая эволюция с карточки теперь реально в бою",15,30,23);
label("Исходный компас, форма Колокола и их настоящие волны/лучи не менялись.",15,57,17);
const drawCrop=(a,x,y)=>{const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),x0=cx-85,y0=cy-104,sw=170,sh=130;g.drawImage(cv,x0*sx,y0*sy,sw*sx,sh*sy,x,y,220,168);};
let paired=0,exactFrames=0,changedFrames=0,changedPixels=0,upgrades=0,casts=0;
function compare(code){for(const z of [old,app])z.run(code);A.equal(old.run("artifactSnap()"),app.run("artifactSnap()"),"exact authoritative snapshot");paired++;}
function pixelBound(before,after,draw,w,h,changed){
 const d=draw.dest,tr=draw.transform;
 const corners=[[d[0],d[1]],[d[0]+d[2],d[1]],[d[0],d[1]+d[3]],[d[0]+d[2],d[1]+d[3]]].map(([x,y])=>[tr[0]*x+tr[2]*y+tr[4],tr[1]*x+tr[3]*y+tr[5]]);
 const minx=Math.floor(Math.min(...corners.map(v=>v[0])))-2,maxx=Math.ceil(Math.max(...corners.map(v=>v[0])))+2,miny=Math.floor(Math.min(...corners.map(v=>v[1])))-2,maxy=Math.ceil(Math.max(...corners.map(v=>v[1])))+2;
 let n=0;
 for(let i=0;i<before.length;i+=4){if(before[i]===after[i]&&before[i+1]===after[i+1]&&before[i+2]===after[i+2]&&before[i+3]===after[i+3])continue;const x=(i/4)%w,y=Math.floor(i/4/w);A(changed&&x>=minx&&x<=maxx&&y>=miny&&y<=maxy&&y<h,"pixels differ outside the only live artifact rectangle");n++;}
 if(changed)A(n>0,"evolved art difference visible in actual renderer");else A.equal(n,0,"unchanged bell or ordinary compass pixel exact");
 return n;
}
for(const id of ["tollBell","starCompass"])for(const evo of [false,true])for(const dt of [.045,1/60]){
 for(const a of [old,app])a.resetSeed();
 const heading=dt===.045?0:Math.PI/2;
 compare(`artifactStart("${id}",${evo},${heading})`);
 const priorCard=old.run(evo?`MenuIcons.icon("E${id}")`:`ArsenalFX.icon("${id}")`),currentCard=app.run(evo?`MenuIcons.icon("E${id}")`:`ArsenalFX.icon("${id}")`);
 A.equal(hash(priorCard),hash(currentCard),"unchanged approved card pixels");
 if(evo){
  let selected=null;
  for(const a of [old,app]){
   const html=a.get("panel").innerHTML,options=[...html.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)];
   const choice=options.find(m=>m[2].includes('data-icon="'+id+'"')&&m[2].includes("icon-evolved"));
   A(choice&&choice[2].includes(currentCard.toDataURL("image/png")),"actual upgrade card uses approved image");
   if(selected===null)selected=Number(choice[1]);else A.equal(Number(choice[1]),selected);
  }
  compare(`selectSkill(${selected})`);A(app.run(`isWeaponEvolved("${id}")&&state==="play"`));upgrades++;
 }else for(const a of [old,app])A(a.run(`MenuIcons.arm("${id}")`).includes(currentCard.toDataURL("image/png")),"actual base weapon card uses original live sprite");
 const proof=width===390&&dt===.045,changed=id==="starCompass"&&evo;
 let phase=false,hitTime=0,k=0,sampleSet=new Set(),ix=0;
 const show=changed&&proof;
 if(show){label("Карточка эволюции",16,98,16);g.drawImage(currentCard,40,107,132,132);label("До: обычный",16,259,16);label("После: Роза ветров",16,398,16);}
 for(;k<65;k++){
  compare(`artifactTick(${dt})`);
  const impact=app.run("!!p.weaponBursts?.length");
  if(impact&&!phase){phase=true;hitTime=app.run("time");}
  const elapsed=app.run("time"),age=phase?elapsed-hitTime:elapsed;
  const slot=!phase&&k===0?"wind0":!phase&&elapsed>=.17?"wind1":phase&&age===0?"hit0":phase&&age>=.085&&age<.175?"hit1":phase&&age>=.20&&age<.28?"hit2":null;
  if(slot&&!sampleSet.has(slot)){
   sampleSet.add(slot);const a=scene(old,id),b=scene(app,id);A.equal(old.run("artifactSnap()"),app.run("artifactSnap()"),"same native render state");
   A.equal(a.hits.length,1);A.equal(b.hits.length,1);const prior=a.hits[0],now=b.hits[0];
   A.equal(prior.source,"base");A.equal(now.source,changed?"evolved":"base");
   if(changed)A.equal(now.hash,hash(currentCard),"world uses exact existing evolved card raster");
   else A.equal(now.hash,prior.hash);
   A.deepEqual(now.dest,prior.dest,"identical destination size/anchor");A.deepEqual(now.transform,prior.transform,"identical motion/pivot and scale");A.equal(now.alpha,prior.alpha,"same timing/opacity");
   const diff=pixelBound(a.pixel,b.pixel,now,app.nativeGame.width,app.nativeGame.height,changed);if(changed){changedFrames++;changedPixels+=diff;}else exactFrames++;
   if(show){const x=210+ix*233;label((phase?"Удар":"Подготовка")+" "+elapsed.toFixed(3)+"с",x,98,15);drawCrop(old,x,106);drawCrop(app,x,310);ix++;
    if(slot==="wind1"){
     const zoom=createCanvas(850,295),z=zoom.getContext("2d");z.fillStyle="#20232a";z.fillRect(0,0,850,295);z.font="bold 20px sans-serif";z.fillStyle="#e9ddc9";z.fillText("Роза ветров / сравнение реального компаса в подготовке атаки",12,25);
     z.font="bold 15px sans-serif";z.fillText("Карточка",28,52);z.drawImage(currentCard,22,72,162,162);
     for(const [j,game] of [old,app].entries()){const xx=220+j*312,cv=game.nativeGame,r=game.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("X(p.weaponDraw.starCompass.target.x)"),cy=r("Y(p.weaponDraw.starCompass.target.y)");z.fillText(j?"После: Роза ветров":"До: обычный компас",xx,52);z.drawImage(cv,(cx-27)*sx,(cy-22)*sy,54*sx,44*sy,xx,67,290,206);}
     fs.writeFileSync("/tmp/gb143-compass-evolution-closeup.png",zoom.toBuffer("image/png"));
    }
   }
   if(proof&&id==="tollBell"&&evo&&slot==="hit0"){label("Набат: родные волны без изменений",210,538,16);drawCrop(old,210,549);drawCrop(app,450,549);label("До",210,737);label("После (пиксельно)",450,737);}
   if(proof&&id==="starCompass"&&!evo&&slot==="hit0"){label("Обычный компас: тот же источник",760,538,16);drawCrop(old,760,549);drawCrop(app,1000,549);label("До",760,737);label("После (пиксельно)",1000,737);}
  }
  if(phase&&age>.30)break;
 }
 A(phase&&sampleSet.size===5&&app.run("artifactCasts.length===1&&artifactDamage.length>0"),"actual cast and five render phases");
 A(app.run("enemies[0].hp<1000&&enemies[3].hp===1000"),"actual target injured, distant target untouched");
 if(id==="starCompass")A.equal(app.run("p.weaponBursts[0].rays.length"),evo?8:4,"same native four/eight ground cuts");
 else A.equal(app.run("p.weaponBursts[0].radius"),evo?88:68,"same native bell footprint");
 casts++;
}
label("Только изображение усиленного компаса. Центр, размер, вращение, тайминги и урон совпали во всех тестах.",15,787,18);
label(`Реальных игровых кадров с изменением: ${changedFrames}; без единого изменённого пикселя: ${exactFrames}; точных пар состояний: ${paired}.`,15,815,17);
if(width===390)fs.writeFileSync(process.argv[3]||"/tmp/gb143-compass-evolution.png",board.toBuffer("image/png"));
console.log("PASS",view.join("x"),paired,"exact gameplay snapshots",casts,"actual casts",upgrades,"actual upgrade-card selections",changedFrames,"evolved-art frames with",changedPixels,"changed pixels limited to the exact prop rectangle",exactFrames,"pixel-exact base compass/bell frames; actual same native destination, rotation, alpha, damage, radius and rays.");
