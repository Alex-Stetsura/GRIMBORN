const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas,Image}=require("@napi-rs/canvas"),{performance}=require("node:perf_hooks");
const root=path.resolve(process.argv[2]),baseline=path.resolve(process.argv[3]),width=+process.argv[4],quality=process.argv[5],block=+process.argv[6],out=process.argv[7];
const view=width===390?[390,844,3]:[844,390,3];
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;');
const load=new Function("require","__dirname","createCanvas","InlineImage",h+";return load;")(require,path.join(root,"tests"),createCanvas,InlineImage);
const apps=[load(baseline,view),load(root,view)];
const setupCode=`
let qaCastCount=0,qaHits=0;
GameEvents.on("weapon:cast",v=>{if(v.kind==="bloodQuill")qaCastCount++;});
GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="bloodQuill")qaHits++;});
function qaStart(){
 main();hero=2;map=0;level=0;start({cinematic:false});
 gameSettings.graphics=${JSON.stringify(quality)};gameSettings.renderResolution="auto";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p.bloodQuill=5;p.bloodQuillCD=0;
 p.hp=p.max=2000;p.inv=1e9;enemies=[];shots=[];fx=[];gems=[];time=anim=0;
 // Every actor is a real legal ordinary spawn. Only placement/survival is fixture-owned.
 for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*2.399963,ring=35+(i%6)*12;
  e.x=Math.cos(angle)*ring;e.y=Math.sin(angle)*ring;e.hp=e.max=1000;e.hp-=i<6?i*80:0;}
 qaCastCount=qaHits=0;
 p[weaponSynergies.bloodQuill.passive]=weaponSynergies.bloodQuill.rank;if(!canEvolveWeapon("bloodQuill"))throw Error("actual evolution not eligible");upgrade();
}
function qaFrame(){update(1/60);anim+=1/60;render();}
function qaState(){return JSON.stringify({state,time,anim,map,hero,gold,kills,save,p,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,max:e.max,dead:e.dead,big:e.big,warn:e.warn,attackAnim:e.attackAnim,shootCD:e.shootCD})),shots,fx,gems,qaCastCount,qaHits,lights});}
`;
const stateHash=s=>crypto.createHash('sha256').update(s).digest('hex');
function setup(a){
 a.resetSeed();a.run("qaStart()");
 const html=a.get("panel").innerHTML,choice=[...html.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)].find(m=>m[2].includes('data-icon="bloodQuill"')&&m[2].includes("icon-evolved"));
 A(choice&&choice[2].includes(a.run('MenuIcons.icon("EbloodQuill").toDataURL("image/png")')),"actual legal UI evolution card");
 a.run("selectSkill("+Number(choice[1])+")");A(a.run('isWeaponEvolved("bloodQuill")&&state==="play"&&enemies.length===36'));
}
function canvas(a){return a.get('game');}
function flush(a){const cv=canvas(a);return cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data;}
function frame(a){const begin=performance.now();a.run("qaFrame()");flush(a);return performance.now()-begin;}
function checkState(){const a=apps.map(x=>x.run("qaState()"));A.equal(a[0],a[1],"exact paired authoritative state/lights");return stateHash(a[0]);}
function stats(data){const sorted=[...data].sort((a,b)=>a-b),rank=q=>sorted[Math.ceil(q*sorted.length)-1];return {median:rank(.5),p95:rank(.95),min:sorted[0],max:sorted.at(-1),n:sorted.length};}
(async()=>{
 await Promise.all(decode);
 for(const a of apps){a.run(setupCode);setup(a);a.run("render()");flush(a);}
 checkState();
 const first=[null,null];for(const i of block%2?[1,0]:[0,1])first[i]=frame(apps[i]);checkState();
 A(apps[0].run("!!p.weaponDraw?.bloodQuill"),"actual wind-up started");
 // Exactly one warm-up cast through full engine before warm gate sequence.
 for(let k=1;k<44;k++){for(const a of apps){a.run("qaFrame()");flush(a);}checkState();}
 A(apps[0].run("qaCastCount===1&&qaHits>0"),"actual warmup cast and damage");
 for(const a of apps){setup(a);a.run("render()");flush(a);}checkState();
 const rows=[];
 for(let k=0;k<44;k++){
  const ms=[null,null];const order=(block+k)%2?[1,0]:[0,1];for(const i of order)ms[i]=frame(apps[i]);
  rows.push({k,order,ms,hash:checkState(),phase:apps[0].run("p.weaponDraw?.bloodQuill?'wind':p.weaponBursts?.length?'release':'none'")});
 }
 const before=stats(rows.map(r=>r.ms[0])),after=stats(rows.map(r=>r.ms[1])),medianRatio=after.median/before.median,p95Ratio=after.p95/before.p95;
 const conditions=apps[0].run('({casts:qaCastCount,hits:qaHits,enemies:enemies.length,state,time,W,H,artDensity,visible:enemies.filter(e=>X(e.x)>=0&&X(e.x)<=W&&Y(e.y)>=0&&Y(e.y)<=H).length})');
 A.equal(conditions.casts,1,"actual measured cast");A(conditions.hits>=1);A.equal(conditions.state,"play");A.equal(conditions.enemies,36);
 const result={view,quality,block,canvas:[canvas(apps[0]).width,canvas(apps[0]).height],coldFirst: {before:first[0],after:first[1]},before,after,medianRatio,p95Ratio,pass:medianRatio<=1.05&&p95Ratio<=1.10,conditions,rows};
 fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify({...result,rows:undefined}));
})().catch(err=>{fs.writeFileSync(out,JSON.stringify({view,quality,block,error:String(err),stack:err.stack,pass:false},null,2));console.error(err);process.exit(1);});
