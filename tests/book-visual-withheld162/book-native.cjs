const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(process.argv[2]),baseline=path.resolve(process.argv[3]);
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,path.join(root,"tests")),old=load(baseline,view),app=load(root,view);

const pixel=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(pixel(cv)).digest("hex");
const setup=`let artifactCasts=[],artifactDamage=[];
GameEvents.on("weapon:cast",v=>{if(["tollBell","starCompass","glassBow","bloodQuill"].includes(v.kind))artifactCasts.push(v);});
GameEvents.on("analytics:damage-dealt",v=>{if(["tollBell","starCompass","glassBow","bloodQuill"].includes(v.kind))artifactDamage.push({x:v.enemy.x,y:v.enemy.y,damage:v.appliedDamage,kind:v.kind});});
function artifactStart(id,evo,heading=0,quality="high"){
 main();hero=2;map=0;level=0;start({cinematic:false});
 gameSettings.graphics=quality;gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p[id]=5;p[id+"CD"]=0;
 const target=(x,y)=>({type:0,x,y,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999});
 const rot=(x,y)=>target(Math.cos(heading)*x-Math.sin(heading)*y,Math.sin(heading)*x+Math.cos(heading)*y);
 enemies=[rot(0,-60),rot(32,-62),rot(-36,-69),rot(60,-130),rot(-85,-85),rot(74,-48),rot(0,-400)];enemies.forEach((v,i)=>{v.hp=1000-i*65;});anim=time=0;artifactCasts=[];artifactDamage=[];
 if(evo){p[weaponSynergies[id].passive]=weaponSynergies[id].rank;if(!canEvolveWeapon(id))throw Error("actual evolution not eligible");upgrade();}
}
function artifactTick(dt){time+=dt;anim+=dt;updateWeapons(dt);AnimationState.updateMovement();}
function artifactSnap(){return JSON.stringify({p,enemies,shots,fx,time,state,artifactCasts,artifactDamage,gold,kills});}
`;
for(const a of [old,app])a.run(setup);
const scene=(a,id)=>{
 const ctx=a.nativeGame.getContext("2d"),original=ctx.drawImage.bind(ctx),base=a.run(`ArsenalFX.icon("${id}")`),evo=a.run(`MenuIcons.icon("E${id}")`),hits=[];
 const sw=Math.max(1,Math.round(34*a.nativeGame.width/a.run("W"))),sh=Math.max(1,Math.round(34*a.nativeGame.height/a.run("H")));
 const expected=createCanvas(sw,sh),er=expected.getContext("2d");er.imageSmoothingEnabled=true;er.imageSmoothingQuality="high";er.drawImage(evo,0,0,sw,sh);
 const expectedHash=hash(expected);
 ctx.drawImage=function(s,...d){const isBook=id==="bloodQuill"&&s.width===sw&&s.height===sh&&d.length===4&&Math.abs(d[2]-34)<1&&Math.abs(d[3]-34)<1&&hash(s)===expectedHash;if(s===base||s===evo||isBook){const tr=ctx.getTransform();hits.push({source:s===base?"base":"evolved",hash:hash(s),dest:d,transform:[tr.a,tr.b,tr.c,tr.d,tr.e,tr.f],alpha:ctx.globalAlpha});}return original(s,...d);};
 try{a.run("render()");}finally{ctx.drawImage=original;}
 return {hits,pixel:pixel(a.nativeGame),expectedHash};
};

const board=createCanvas(980,790),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=17){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN / Книга долгов • книга появляется в реальном бою",15,30,23);
label("Оригинальная утверждённая карточка. Перья, метки, урон и тайминги сохранены.",15,55,16);
const proof=[],perf=[];let parity=0,baseExact=0,changed=0,sourceTraces=0,upgrades=0,casts=0,bookDraws=0,maxPixels=0;
function compare(code){for(const z of [old,app])z.run(code);A.equal(old.run("artifactSnap()"),app.run("artifactSnap()"),"exact authoritative snapshot");parity++;}
function pixelBound(before,after,draw,w,h){
 const d=draw.dest,tr=draw.transform,corners=[[d[0],d[1]],[d[0]+d[2],d[1]],[d[0],d[1]+d[3]],[d[0]+d[2],d[1]+d[3]]].map(([x,y])=>[tr[0]*x+tr[2]*y+tr[4],tr[1]*x+tr[3]*y+tr[5]]);
 const minx=Math.floor(Math.min(...corners.map(v=>v[0])))-2,maxx=Math.ceil(Math.max(...corners.map(v=>v[0])))+2,miny=Math.floor(Math.min(...corners.map(v=>v[1])))-2,maxy=Math.ceil(Math.max(...corners.map(v=>v[1])))+2;
 let n=0;
 for(let i=0;i<before.length;i+=4){if(before[i]===after[i]&&before[i+1]===after[i+1]&&before[i+2]===after[i+2]&&before[i+3]===after[i+3])continue;const x=(i/4)%w,y=Math.floor(i/4/w);A(x>=minx&&x<=maxx&&y>=miny&&y<=maxy&&y<h,"pixels differ outside exact book rectangle");n++;}
 return n;
}
const drawCrop=(a,x,y)=>{const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2");g.drawImage(cv,(cx-105)*sx,(cy-145)*sy,210*sx,190*sy,x,y,340,307);};
for(const quality of ["high","low"])for(const id of ["bloodQuill","glassBow","starCompass","tollBell"])for(const evo of [false,true])for(const dt of [.045,1/60]){
 for(const a of [old,app])a.resetSeed();
 const heading=dt===.045?0:Math.PI/2;
 compare('artifactStart('+JSON.stringify(id)+','+evo+','+heading+','+JSON.stringify(quality)+')');
 const priorCard=old.run(evo?'MenuIcons.icon("E'+id+'")':'ArsenalFX.icon("'+id+'")'),currentCard=app.run(evo?'MenuIcons.icon("E'+id+'")':'ArsenalFX.icon("'+id+'")');
 A.equal(hash(priorCard),hash(currentCard),"unchanged approved card pixels");
 if(evo){
  let selected=null;
  for(const a of [old,app]){
   const html=a.get("panel").innerHTML,options=[...html.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)];
   const choice=options.find(m=>m[2].includes('data-icon="'+id+'"')&&m[2].includes("icon-evolved"));
   A(choice&&choice[2].includes(currentCard.toDataURL("image/png")),"actual upgrade card uses approved image");
   if(selected===null)selected=Number(choice[1]);else A.equal(Number(choice[1]),selected);
  }
  compare("selectSkill("+selected+")");A(app.run('isWeaponEvolved("'+id+'")&&state==="play"'));upgrades++;
 }
 const show=width===390&&quality==="high"&&id==="bloodQuill"&&evo&&dt===.045,changedCast=id==="bloodQuill"&&evo;
 let phase=false,hitTime=0,sampleSet=new Set(),maxAge=0;
 for(let k=0;k<65;k++){
  compare("artifactTick("+dt+")");
  const impact=app.run("!!p.weaponBursts?.length");if(impact&&!phase){phase=true;hitTime=app.run("time");}
  const elapsed=app.run("time"),age=phase?elapsed-hitTime:elapsed;if(phase)maxAge=age;
  const slot=!phase&&k===0?"wind0":!phase&&elapsed>=.15?"wind1":phase&&age===0?"hit0":phase&&age>=.085&&age<.175?"hit1":phase&&age>=.20&&age<.28?"hit2":null;
  if(slot&&!sampleSet.has(slot)){
   sampleSet.add(slot);const a=scene(old,id),b=scene(app,id);A.equal(old.run("artifactSnap()"),app.run("artifactSnap()"),"same native render state");sourceTraces++;
   if(changedCast){
    const books=b.hits.filter(q=>q.source==="evolved");A.equal(books.length,1,"one actual approved book per cast frame");bookDraws++;
    A.equal(books[0].hash,b.expectedHash,"exact high-quality backing-resolution resample from approved book raster");
    A.deepEqual(b.hits.filter(q=>q.source!=="evolved"),a.hits,"same feather source, motion, alpha, all marks");
    const diff=pixelBound(a.pixel,b.pixel,books[0],app.nativeGame.width,app.nativeGame.height);A(diff>0,"visible book pixels");maxPixels=Math.max(maxPixels,diff);changed++;
    // Book is physically outside body draw rectangle and entirely visible at both sizes.
    const d=books[0].dest,tr=books[0].transform,centerX=app.nativeGame.width/2,left=tr[0]*d[0]+tr[4];
    A(left>centerX+17*tr[0],"book not masking caster body");
    if(show&&slot==="wind1"){label("Карточка",18,92,16);g.drawImage(currentCard,28,107,152,152);label("Подготовка — до",235,92,16);label("Подготовка — после",590,92,16);drawCrop(old,235,105);drawCrop(app,590,105);}
    if(show&&slot==="hit0"){label("Момент фактического попадания — до",235,444,14);label("Момент фактического попадания — после",590,444,14);drawCrop(old,235,457);drawCrop(app,590,457);}
   }else{A.deepEqual(a.hits,b.hits,"unrelated native draw trace exactly same");A(Buffer.from(a.pixel).equals(Buffer.from(b.pixel)),"ordinary quill / bell / bow / compass exact pixels");baseExact++;}
  }
  if(phase&&age>.30)break;
 }
 A(phase&&sampleSet.size>=4&&app.run("artifactCasts.length===1&&artifactDamage.length>0"),"actual cast + native sample frames");
 A(app.run("enemies[6].hp===610"),"out-of-range target untouched");
 if(id==="bloodQuill"){
  A.equal(app.run("p.weaponBursts[0].marks.length"),evo?6:4,"actual legal extra target cap unchanged and exercised");
  A.equal(app.run("artifactDamage.length"),evo?6:4);
 }
 casts++;
}
label("Один объект рядом с героем, не в зоне цели. Без новых частиц и без изменения урона.",16,780,15);
if(width===390)fs.writeFileSync(process.argv[4],board.toBuffer("image/png"));
// Predeclared targeted native render-cost gate. Compare warm ArsenalFX.draw()
// at the same actual hit frame, after cache warm-up, alternate batch order.
// Includes flush of native canvas; not browser/Safari FPS. Per-frame median
// additional cost <=0.25ms OR <=20%, p95 additional <=0.75ms OR <=40%.
const {performance:clock}=require("node:perf_hooks");
for(const quality of ["high","low"]){
 for(const a of [old,app]){a.resetSeed();a.run('artifactStart("bloodQuill",true,0,'+JSON.stringify(quality)+');evolveRunWeapon("bloodQuill");state="play";');while(!a.run("!!p.weaponBursts?.length"))a.run("artifactTick(1/60)");a.run("render()");}
 function batch(a,n){const ctx=a.nativeGame.getContext("2d"),start=clock.now();for(let i=0;i<n;i++){a.run("ArsenalFX.draw()");ctx.getImageData(0,0,1,1);}return (clock.now()-start)/n;}
 for(const a of [old,app])batch(a,40);
 const sizes=[[],[]];for(let j=0;j<20;j++){for(const i of j%2?[1,0]:[0,1])sizes[i].push(batch([old,app][i],50));}
 const quant=(a,p)=>[...a].sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(a.length*p))],a=sizes.map(s=>({median:quant(s,.5),p95:quant(s,.95)}));
 console.error("WARM_ARC_COST",quality,JSON.stringify(a));
 A(a[1].median-a[0].median<=.25||a[1].median<=a[0].median*1.20,"native targeted cost median regression");
 A(a[1].p95-a[0].p95<=.75||a[1].p95<=a[0].p95*1.40,"native targeted cost p95 regression");
 perf.push({quality,before:a[0],after:a[1],rawBatchMs:sizes});
}
console.log(JSON.stringify({viewport:view,parity,baseExact,changed,sourceTraces,upgrades,casts,bookDraws,maxPixels,perf},null,2));
