const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");

const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");







const proof=process.argv[2]||"/tmp/gb127-proof";fs.mkdirSync(proof,{recursive:true});
for(const view of [[390,844],[844,390]])for(const mapId of [1,3]){
 const a=load(root)(root,view),r=a.run;
 for(const mode of [false,true]){
 a.resetSeed();
 r(`main();map=${mapId};hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();p.crit=0;p.range=240;p.cool=0;p.need=1e9;spawnCD=nextBoss=9999;enemies=[];clearProjectiles();time=150;
 function actorFor(type){let found=null;for(let i=0;i<220&&!found;i++){const n=enemies.length;spawn(false,type);if(enemies.length>n){const e=enemies.at(-1);if(e.type===type)found=e;else enemies.pop();}}if(!found)throw Error("actual spawn failed "+map+"/"+type);return found;}
 var suitable=actorFor(${mapId===1?20:46});var front=actorFor(${mapId===1?13:21});enemies=[suitable,front];suitable.hp=suitable.max=2000;front.hp=front.max=2000;
 if(map===3){p.cool=999;p.inv=1e6;p.need=1e9;enemies=[suitable];suitable.x=70;suitable.y=0;p.x=p.y=0;suitable.lateCD=0;gems=Array.from({length:5},(_,i)=>({x:70+i,y:0,value:i%3+1}));for(let i=0;i<120&&!suitable.lateGems?.length;i++)update(1/60);if(!suitable.lateGems?.length)throw Error("no theft");}
 enemies=[suitable,front];suitable.x=p.x+80;suitable.y=p.y-30;front.x=p.x+30;front.y=p.y+20;
 if(front.immortalBy===suitable){front.immortalBy=null;suitable.pendingShield=false;suitable.shieldTarget=null;}
 p.cool=0;clearProjectiles();var lastAim=null;GameEvents.on("weapon:cast",ev=>{if(ev.kind==="arrow")lastAim=ev.target;});
 ${mode?"pause();ThreatPrimaryFocus.toggle(true);resume();":""}
 updateWeapons(.04);updatePlayerShots(.11);anim+=.11;render();
 `);
 assert(r(mode?"lastAim&&dist(lastAim,suitable)<.1&&ThreatPrimaryFocus.target===suitable":"lastAim&&dist(lastAim,front)<.1&&!ThreatPrimaryFocus.target"));
 fs.writeFileSync(path.join(proof,`${mapId}-${view[0]}-${mode?"priority":"default"}.png`),a.nativeGame.toBuffer("image/png"));
 console.log(mapId,view,mode,r("JSON.stringify({lastAim,W,H,stolen:suitable.lateGems?.length||0})"));
 }
}
