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

app.run(setup);const r=app.run;app.resetSeed();r('artifactStart("bloodQuill",true,0);evolveRunWeapon("bloodQuill");state="play"');
while(!r("!!p.weaponBursts?.length"))r("artifactTick(1/60)");
const records=[];
for(const density of [1,1,1.4,1.4,1,1,1.44,1.44]){
 r("applyArtDensity("+density+")");
 const ctx=app.nativeGame.getContext("2d"),original=ctx.drawImage.bind(ctx),sw=Math.max(1,Math.round(34*app.nativeGame.width/r("W"))),sh=Math.max(1,Math.round(34*app.nativeGame.height/r("H"))),expected=createCanvas(sw,sh),er=expected.getContext("2d");
 er.imageSmoothingEnabled=true;er.imageSmoothingQuality="high";er.drawImage(r('MenuIcons.icon("EbloodQuill")'),0,0,sw,sh);
 const ex=hash(expected),draws=[];
 ctx.drawImage=function(s,...d){if(s.width===sw&&s.height===sh&&d.length===4&&Math.abs(d[2]-34)<1&&Math.abs(d[3]-34)<1&&hash(s)===ex)draws.push(s);return original(s,...d);};
 try{r("ArsenalFX.draw()");}finally{ctx.drawImage=original;}
 A.equal(draws.length,1);records.push({w:sw,h:sh,tile:draws[0]});
}
for(let i=1;i<records.length;i++){const a=records[i-1],b=records[i];A.equal(a.tile===b.tile,a.w===b.w&&a.h===b.h,"same backing size reuses tile, different size replaces single reference");}
A.notEqual(records[0].tile,records[4].tile,"returning to previous density regenerates one tile instead of unbounded keyed cache");
console.log(JSON.stringify({exactResamples:records.map(({w,h})=>[w,h]),sameSizeReuse:true,revisitReplaced:true},null,2));
