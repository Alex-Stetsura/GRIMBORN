const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const before=process.argv[2];assert(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");






const proof=process.argv[3]||"/tmp/gb126-aim-proof";fs.mkdirSync(proof,{recursive:true});
for(const view of [[390,844],[844,390]]){
 const a=load(root)(root,view),old=load(before)(before,view);
 for(const [z,name] of [[old,"before"],[a,"after"]]){
  z.resetSeed();const r=z.run;
  r(`main();hero=2;map=0;level=0;start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();spawnCD=9999;enemies=[];clearProjectiles();p.crit=0;p.cool=0;p.multi=1;var hitAim=null;GameEvents.on("weapon:cast",ev=>{if(ev.kind==="arrow")hitAim=ev.target;});
  var hdn=null,seen=null;for(const s of [-1,1]){let t=W<H?{x:p.x+s*(W/2+35),y:p.y}:{x:p.x,y:p.y+s*(H/2+25)/.72};if(dist(p,t)<p.range&& !LocationGeometry.blocked(map,t.x,t.y,11)&&!LocationGeometry.projectileBlock(map,p.x,p.y,t.x-p.x,t.y-p.y,1)){hdn=t;break;}}
  for(const s of [-1,1]){let t=W<H?{x:p.x,y:p.y+s*185}:{x:p.x+s*185,y:p.y};if(hdn&&dist(p,t)>dist(p,hdn)&&dist(p,t)<p.range&&Malkar.visibleEnemy({x:t.x,y:t.y,type:0,big:false})&&!LocationGeometry.blocked(map,t.x,t.y,11)&&!LocationGeometry.projectileBlock(map,p.x,p.y,t.x-p.x,t.y-p.y,1)){seen=t;break;}}
  if(!hdn||!seen){throw Error("no honest fixture");}spawn(false);var hiddenBody=enemies.at(-1);Object.assign(hiddenBody,hdn,{hp:600,max:600});spawn(false);var visibleBody=enemies.at(-1);Object.assign(visibleBody,seen,{hp:600,max:600});updateWeapons(.04);updatePlayerShots(.12);anim+=.12;render();
  `);
  assert(r(name==="before"?"hitAim&&dist(hitAim,hiddenBody)<.1":"hitAim&&dist(hitAim,visibleBody)<.1"));
  fs.writeFileSync(path.join(proof,`${view[0]}-${name}.png`),z.nativeGame.toBuffer("image/png"));
  console.log(view,name,r("JSON.stringify({W,H,hidden:{x:hiddenBody.x,y:hiddenBody.y},visible:{x:visibleBody.x,y:visibleBody.y},hitAim})"));
 }
}
