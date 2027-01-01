const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas,Image}=require("@napi-rs/canvas"),{performance}=require("node:perf_hooks");
const root=path.resolve(process.argv[2]),baseline=path.resolve(process.argv[3]),width=+process.argv[4],quality=process.argv[5],block=0,out=process.argv[6];
const view=width===390?[390,844,3]:[844,390,3];
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;');
const load=new Function("require","__dirname","createCanvas","InlineImage",h+";return load;")(require,path.join(root,"tests"),createCanvas,InlineImage);
const apps=[load(baseline,view),load(root,view)];

const setupCode=`
let qaCastCount=0,qaHits=0,qaImpacts=0;
GameEvents.on("weapon:cast",v=>{if(v.kind==="fire"||v.kind==="arrow")qaCastCount++;});
GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="fire"||v.kind==="arrow")qaHits++;});
GameEvents.on("weapon:impact",v=>{if(v.kind==="fire")qaImpacts++;});
function qaStart(dir,evo,isArrow=false){
 main();hero=2;map=0;level=0;start({cinematic:false});
 gameSettings.graphics=${JSON.stringify(quality)};gameSettings.renderResolution="auto";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=isArrow?0:999;p.damage=30;p.crit=0;p.fire=isArrow?0:evo?5:1;p.fireCD=0;p.bolt=p.blades=0;p.multi=1;
 p.hp=p.max=2000;p.inv=1e9;enemies=[];shots=[];fx=[];gems=[];time=anim=0;
 const angle=dir*Math.PI/2;
 spawn();const e=enemies.at(-1);e.x=Math.cos(angle)*73;e.y=Math.sin(angle)*73;e.hp=e.max=1000;e.speed=0;
 qaCastCount=qaHits=qaImpacts=0;
 if(evo){p.critPower=2.5;if(!evolveRunWeapon("fire"))throw Error("actual evolution not eligible");}
}
function qaFrame(dt){update(dt);anim+=dt;render();}
function qaState(){return JSON.stringify({state,time,anim,map,hero,gold,kills,save,p,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,max:e.max,dead:e.dead,big:e.big,warn:e.warn,attackAnim:e.attackAnim,shootCD:e.shootCD})),shots,fx,gems,qaCastCount,qaHits,qaImpacts,lights});}
`;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),pix=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,assetHash=cv=>hash(pix(cv));
function pixelBound(before,after,draws,w,h){
 const bounds=draws.map(q=>{const d=q.dest,tr=q.t,corners=[[d[0],d[1]],[d[0]+d[2],d[1]],[d[0],d[1]+d[3]],[d[0]+d[2],d[1]+d[3]]].map(([x,y])=>[tr[0]*x+tr[2]*y+tr[4],tr[1]*x+tr[3]*y+tr[5]]);return [Math.floor(Math.min(...corners.map(v=>v[0])))-2,Math.floor(Math.min(...corners.map(v=>v[1])))-2,Math.ceil(Math.max(...corners.map(v=>v[0])))+2,Math.ceil(Math.max(...corners.map(v=>v[1])))+2];});
 let count=0;for(let i=0;i<before.length;i+=4){if(before[i]===after[i]&&before[i+1]===after[i+1]&&before[i+2]===after[i+2]&&before[i+3]===after[i+3])continue;const x=(i/4)%w,y=Math.floor(i/4/w);A(bounds.some(b=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3])&&y<h,"pixels differ outside the only native projectile art rectangle");count++;}
 return count;
}
(async()=>{
 await Promise.all(decode);for(const a of apps)a.run(setupCode);
 const [old,app]=apps,baseCard=old.run('MenuIcons.icon("fire")'),card=app.run('MenuIcons.icon("fire")');A.equal(assetHash(baseCard),assetHash(card));
 A(app.run('MenuIcons.arm("fire")').includes(card.toDataURL("image/png")),"actual upgrade card uses approved image");
 const srcOld=old.run('WeaponArtV2.projectileAsset("fire",false)'),srcNew=app.run('WeaponArtV2.projectileAsset("fire",false)'),expected=createCanvas(112,112),eg=expected.getContext("2d");eg.imageSmoothingEnabled=true;eg.imageSmoothingQuality="high";eg.translate(56,56);eg.rotate(-3*Math.PI/4);eg.scale(.96,.96);eg.drawImage(card,-43,-48,88,88);A.equal(assetHash(srcNew),assetHash(expected),"authored asset exact one-time transformed raster");
 A.equal(app.run('WeaponArtV2.projectileAsset("fire",false)'),srcNew,"single bounded asset reused");
 const sameKinds=["spear","poison","ice","dragon","raven","chakram","fire","arrow","ashasArc","hex","bat","magic"];let unrelatedAssets=0;
 for(const kind of sameKinds)for(const e of [false,true])for(const frame of kind==="raven"||kind==="bat"?[0,1,2,3,4,5]:[0]){
  if(kind==="fire"&&!e)continue;
  const code='WeaponArtV2.projectileAsset('+JSON.stringify(kind)+','+e+','+frame+')';A.equal(assetHash(old.run(code)),assetHash(app.run(code)),kind+" unchanged asset");unrelatedAssets++;
 }
 const board=createCanvas(1020,610),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,1020,610);g.fillStyle="#e9ddc9";g.font="bold 20px sans-serif";g.fillText("GRIMBORN / Огненная сфера — оригинальный арт в реальном полёте",15,30);g.font="15px sans-serif";g.fillText(view[0]+"×"+view[1]+" / "+quality+" · исходный след и попадание не изменены",15,55);g.fillText("Карточка",20,90);g.drawImage(card,18,100,132,132);g.fillText("Раньше",195,90);g.drawImage(srcOld,190,100,132,132);g.fillText("Теперь",365,90);g.drawImage(srcNew,360,100,132,132);
 let changed=0,exact=0,parity=0,casts=0,impacts=0,totalPixelChanges=0;
 for(const dt of [1/60,.045])for(const dir of [0,1,2,3])for(const mode of ["base","evolved","arrow"]){
  const evo=mode==="evolved",isArrow=mode==="arrow",changedCase=mode==="base";
  for(const a of apps){a.resetSeed();a.run('qaStart('+dir+','+evo+','+isArrow+')');}
  const assets=apps.map((a,i)=>isArrow?a.run('WeaponArtV2.projectileAsset("arrow",false)'):evo?a.run('WeaponArtV2.projectileAsset("fire",true)'):i?srcNew:srcOld);
  let didHit=false,sampleCount=0;
  for(let k=0;k<32;k++){
   const traces=[],pixels=[];
   for(const [i,a] of apps.entries()){
    const cv=a.get("game"),c=cv.getContext("2d"),original=c.drawImage.bind(c),hits=[];
    c.drawImage=function(s,...d){if(s===assets[i]){const tr=c.getTransform();hits.push({dest:d,t:[tr.a,tr.b,tr.c,tr.d,tr.e,tr.f],alpha:c.globalAlpha});}return original(s,...d);};
    try{a.run("qaFrame("+dt+")");}finally{c.drawImage=original;}
    traces.push(hits);pixels.push(Buffer.from(pix(cv)));
   }
   A.equal(old.run("qaState()"),app.run("qaState()"),"exact authoritative snapshot plus lights");parity++;
   A.deepEqual(traces[0],traces[1],"unchanged native projectile draw count, angle, scale, alpha and destination");
   const has=traces[0].length>0;
   if(changedCase&&has){const n=pixelBound(pixels[0],pixels[1],traces[0],app.get("game").width,app.get("game").height);A(n>0,"authored fireball visible");changed++;totalPixelChanges+=n;sampleCount++;
    if(dt===1/60&&k===4){
     const x=20+dir*250,y=264;g.font="15px sans-serif";g.fillText(["Вправо","Вниз","Влево","Вверх"][dir],x,y-8);
     for(const [i,a] of apps.entries()){
      const cv=a.get("game"),r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),b=r('shots.find(b=>b.kind==="fire")'),cx=r('X('+b.x+')'),cy=r('Y('+b.y+')')-12;
      g.drawImage(cv,(cx-31)*sx,(cy-31)*sy,62*sx,62*sy,x,y+i*150,142,142);g.fillText(i?"После":"До",x+150,y+i*150+30);
     }
    }
   }else{A(pixels[0].equals(pixels[1]),"unchanged unrelated/evolved/after impact actual frame exact");exact++;}
   if(app.run("qaHits>0"))didHit=true;
   if(didHit&&k>16)break;
  }
  A(didHit,"actual accepted hit");A(app.run("qaCastCount>=1"),"actual cast");if(changedCase)A(sampleCount>=2);casts++;
  if(!isArrow)A(app.run("qaImpacts>=1"),"actual fire impact event");impacts++;
 }
 fs.writeFileSync(out,board.toBuffer("image/png"));
 console.log(JSON.stringify({view,quality,parity,changed,exact,casts,impacts,totalPixelChanges,unrelatedAssets,cardHash:assetHash(card),baseAsset:assetHash(srcOld),newAsset:assetHash(srcNew)},null,2));
})().catch(err=>{console.error(err);process.exit(1);});
