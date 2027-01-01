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

const r=app.run,board=createCanvas(1050,770),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);g.fillStyle="#e9ddc9";g.font="bold 20px sans-serif";g.fillText("GRIMBORN .160 • Other native card dispatch",10,25);
for(const [i,id] of ['dragon','fire','vortex','multi','bolt','gust','voidBeam'].entries()){
 const x=(i%4)*260,y=40+Math.floor(i/4)*350;
 g.font="bold 16px sans-serif";g.fillText(id,x+10,y+18);
 for(const [j,e] of [false,true].entries()){
  const card=r('MenuIcons.icon("'+(e?'E':'')+id+'")');if(card)g.drawImage(card,x+j*120+15,y+35,100,100);
  if(['dragon','fire','multi'].includes(id)){
   const live=id==='dragon'?r('WeaponArtV2.dragonAsset('+(e?5:3)+','+e+',0,false)'):r('WeaponArtV2.projectileAsset("'+(id==='multi'?'arrow':id)+'",'+e+')');
   if(live)g.drawImage(live,x+j*120+15,y+150,100,100);
  }
  g.font="13px sans-serif";g.fillText(e?"Evolved":"Base",x+j*120+20,y+270);
 }
}
fs.writeFileSync(process.argv[3],board.toBuffer("image/png"));
