const fs=require("fs"),path=require("path"),A=require("node:assert/strict"),crypto=require("crypto"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),before=process.argv[2];A(before);
const out=process.env.CAT32_PROOF||"/tmp/GB118-cat32";
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const px=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(px(cv)).digest("hex");
function setup(a){
 a.resetSeed();a.run(`main();map=5;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.renderResolution='sharp';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.x=p.y=0;time=400;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;
 var e=null,ally=null;for(let i=0;i<200&&(!e||!ally);i++){spawn();const z=enemies.at(-1);if(z.type===32&&!e)e=z;if(z.type===29&&!ally)ally=z;}if(!e||!ally)throw Error('real Cathedral spawn missing');
 Object.assign(e,{x:p.x-75,y:p.y,nightCD:0});Object.assign(ally,{x:p.x+80,y:p.y,hp:50,max:100,frozen:30});enemies=[e,ally];var incenseEvents=[];GameEvents.on('enemy:incense',z=>incenseEvents.push({x:z.x,y:z.y,radius:z.radius,life:z.life}));function tick(d){time+=d;anim+=d;updateEnemies(d);updateNightHazards(d);}
 `);A(a.run("e.type===32&&OrdinaryAim.reachable(e,p,135)"));
}
(async()=>{
 const old=load(before)(before,[390,844]),a=load(root)(root,[390,844]),r=a.run;
 setup(old);setup(a);
 const atlas=await loadImage(path.join(root,"art/source-raster/cat32-native192-atlas.png")),manifest=JSON.parse(fs.readFileSync(path.join(root,"art/source-raster/cat32-native192-manifest.json"),"utf8"));
 A.equal(atlas.width,1536);A.equal(atlas.height,768);
 A.equal(r("MobArtV2.displaySize(32)"),44);A.equal(old.run("MobArtV2.displaySize(32)"),44);
 let visible=0,solid=0;const set=new Set();
 for(let d=0;d<4;d++){
  const walk=new Set();
  for(let f=0;f<6;f++)for(let action=0;action<3;action++){
   const cv=r(`MobArtV2.sprite(32,${d},${f},${action})`),slot=r(`IncenseBearerArt.slot(${d},${f},${action})`);A.equal(cv.width,192);A.equal(cv.height,192);A(manifest.poses[slot].scale<=1);
   const ref=createCanvas(192,192);ref.getContext("2d").drawImage(atlas,slot%8*192,Math.floor(slot/8)*192,192,192,0,0,192,192);const v=px(cv),b=px(ref);let delta=0,foot=0;
   for(let i=0;i<v.length;i+=4){A.equal(v[i+3],b[i+3]);for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(v[i+k]-b[i+k]));if(v[i+3]>16){const x=(i/4)%192,y=Math.floor(i/4/192);A(x>0&&x<191&&y>0&&y<191);visible++;if(v[i+3]>=224)solid++;foot=Math.max(foot,y+1);}else if(!v[i+3])A.equal(v[i]+v[i+1]+v[i+2],0);}
   A(delta<=2);A(foot>=175&&foot<=179);set.add(hash(cv));if(action===0)walk.add(hash(cv));
  }
  A.equal(walk.size,5);A.notEqual(hash(r(`MobArtV2.sprite(32,${d},0,1)`)),hash(r(`MobArtV2.sprite(32,${d},0,2)`)));A.notEqual(hash(r(`MobArtV2.sprite(32,${d},0,2)`)),hash(r(`MobArtV2.sprite(32,${d},4,2)`)));
 }
 A.equal(set.size,32);A(solid/visible>.85);A.equal(r("IncenseBearerArt.cacheSize()"),32);
 for(const id of r("MobArtV2.ids").filter(i=>i!==32))A.equal(hash(r(`MobArtV2.sprite(${id},0,0,0)`)),hash(old.run(`MobArtV2.sprite(${id},0,0,0)`)),"unrelated sprite "+id);
 // Native full frame and actual movement/combat parity in both orientations.
 let parity=0;
 for(const [w,hz] of [[390,22],[844,60]]){
  const view=w===390?[390,844]:[844,390],apps=[load(before)(before,view),load(root)(root,view)],board=createCanvas(view[0]*2,(view[1]+24)*3),g=board.getContext("2d");
  const trace=q=>q.run("JSON.stringify({p,enemies,NightHazards,incenseEvents,time,anim,shots,fx,gold,kills,save})");
  for(const z of apps)setup(z);
  const proof=(row,label)=>{for(const [i,z] of apps.entries()){z.run("render()");const x=i*view[0],y=row*(view[1]+24);g.fillStyle="#15161b";g.fillRect(x,y,view[0],view[1]+24);g.fillStyle="#ead8b9";g.font="bold 14px sans-serif";g.fillText((i?"After / ":"Before / ")+label,x+8,y+18);g.drawImage(z.nativeGame,x,y+24,view[0],view[1]);}A.equal(trace(apps[0]),trace(apps[1]));};
  proof(0,"actual idle");
  for(const z of apps)z.run(`tick(1/${hz})`);A(apps[1].run("e.nightWarn>0"));proof(1,"tracked warning");
  for(let i=0;i<hz*3;i++){for(const z of apps)z.run(`tick(1/${hz})`);A.equal(trace(apps[0]),trace(apps[1]));parity++;if(i===Math.ceil(hz*1.25))proof(2,"actual release");}
  A(apps[1].run("incenseEvents.length===1"));
  fs.writeFileSync(out+"-"+w+".png",board.toBuffer("image/png"));
 }
 console.log({nativeStates:72,uniqueAuthored:set.size,solidFraction:solid/visible,parity,worldDisplay:44,physicalIPhone:false});
})().catch(e=>{console.error(e);process.exit(1)});
