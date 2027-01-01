const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(process.argv[2]);
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,path.join(root,"tests")),app=load(root,view);

const pixel=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(pixel(cv)).digest("hex");
const setup=`let artifactCasts=[],artifactDamage=[];
GameEvents.on("weapon:cast",v=>{if(v.kind==="glassBow"||v.kind==="bloodQuill")artifactCasts.push(v);});
GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="glassBow"||v.kind==="bloodQuill")artifactDamage.push({x:v.enemy.x,y:v.enemy.y,damage:v.appliedDamage,kind:v.kind});});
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
app.run(setup);
const scene=(a,id)=>{
 const ctx=a.nativeGame.getContext("2d"),original=ctx.drawImage.bind(ctx),base=a.run(`ArsenalFX.icon("${id}")`),evo=a.run(`MenuIcons.icon("E${id}")`),hits=[];
 ctx.drawImage=function(s,...d){if(s===base||s===evo){const tr=ctx.getTransform();hits.push({source:s===base?"base":"evolved",hash:hash(s),dest:d,transform:[tr.a,tr.b,tr.c,tr.d,tr.e,tr.f],alpha:ctx.globalAlpha});}return original(s,...d);};
 try{a.run("render()");}finally{ctx.drawImage=original;}
 return {hits,pixel:pixel(a.nativeGame)};
};

const board=createCanvas(980,670),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=16){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN .160 • Actual card / weapon prop source audit",16,27,22);
label("Captured from the native engine, not concept art. Both evolved strikes use the original prop.",16,54,14);
const r=app.run,report=[];
for(const [row,id] of ["glassBow","bloodQuill"].entries()){
 const y=76+row*292,base=r('ArsenalFX.icon("'+id+'")'),evolved=r('MenuIcons.icon("E'+id+'")');
 A(base&&evolved&&hash(base)!==hash(evolved));
 label(id==="glassBow"?"Зеркальный лук → Призма":"Перо Эдрика → Книга долгов",16,y+17,19);
 label("Обычная карточка",15,y+45);g.drawImage(base,18,y+53,base.width*1.35,base.height*1.35);
 label("Эволюция",195,y+45);g.drawImage(evolved,210,y+53,140,140);
 for(const [col,evo] of [false,true].entries()){
  app.resetSeed();r('artifactStart("'+id+'",'+evo+',0)');
  if(evo){const p=app.get("panel").innerHTML,choice=[...p.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)].find(m=>m[2].includes('data-icon="'+id+'"')&&m[2].includes("icon-evolved"));
   A(choice&&choice[2].includes(evolved.toDataURL("image/png")));r('selectSkill('+choice[1]+')');A(r('isWeaponEvolved("'+id+'")'));
  }
  let steps=0;while(!r("!!p.weaponBursts?.length")&&steps++<45)r('artifactTick(1/60)');
  A(r('p.weaponBursts.length===1'));A(r("artifactDamage.length>0"));
  const v=scene(app,id);A(v.hits.length>0);A(v.hits.every(q=>q.source==="base"));
  const cx=app.nativeGame.width/r("W"),cy=app.nativeGame.height/r("H"),origin=id==="glassBow"?[r("W/2"),r("H/2")-12]:[r("X(p.weaponBursts[0].marks[0].x)"),r("Y(p.weaponBursts[0].marks[0].y)")];
  const bx=372+col*296;label(evo?"Реальный удар: эволюция":"Реальный удар: обычный",bx,y+45);
  g.drawImage(app.nativeGame,(origin[0]-75)*cx,(origin[1]-72)*cy,150*cx,123*cy,bx,y+53,276,226);
  report.push({id,evo,baseHash:hash(base),cardHash:hash(evolved),actualDraw:v.hits.map(q=>({source:q.source,hash:q.hash,dest:q.dest})),actualDamage:r("artifactDamage.length"),rays:r("p.weaponBursts[0].rays.length"),marks:r("p.weaponBursts[0].marks.length")});
 }
}
fs.writeFileSync(process.argv[3],board.toBuffer("image/png"));
console.log(JSON.stringify(report,null,2));
