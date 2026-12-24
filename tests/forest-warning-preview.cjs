/* Native software art preview, not a phone FPS claim. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,Image}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),baseline=path.resolve(process.argv[2]||path.join(root,"../grimborn-107-forest-integration"));
const setter=Object.getOwnPropertyDescriptor(Image.prototype,"src").set;
async function sample(dir){
 function NativeImage(){const im=new Image();Object.defineProperty(im,"src",{set(v){const f=path.join(dir,v);if(fs.existsSync(f))setter.call(im,fs.readFileSync(f));}});return im;}
 let h=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
 h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("document:doc,console:","document:doc,Image:NativeImage,console:");
 const a=new Function("require","__dirname","createCanvas","NativeImage",h+";return load")(require,path.join(dir,"tests"),createCanvas,NativeImage)(dir,[390,844]),r=a.run;
 for(let i=0;i<80&&!r("ForestBitmapArt['ground-wild']?.width&&ForestBitmapArt['props-wild']?.width&&ForestBitmapArt['ground-depth']?.width&&ForestBitmapArt['props-depth']?.width&&ForestBitmapArt['bridge-ew']?.width&&MobArtV2.rasterLoaded().length===7");i++)await new Promise(resolve=>setTimeout(resolve,25));
 assert(r("ForestBitmapArt['ground-wild']?.width&&ForestBitmapArt['props-wild']?.width&&ForestBitmapArt['ground-depth']?.width&&ForestBitmapArt['props-depth']?.width&&ForestBitmapArt['bridge-ew']?.width&&MobArtV2.rasterLoaded().length===7"));
 r('hero=2;map=0;level=0;start();map=0;time=1020;anim=2.4;spawnCD=nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;WeatherState.reset(map,12345);setWorldArtStyle("depth");p.x=540;p.y=530;gameSettings.graphics="high";resetArtDensity();');
 r('for(let i=0;i<30;i++){const a=i*2.39996323,d=15+Math.sqrt(i)*6;enemies.push({type:[0,1,2,3,4,5,6][i%7],x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,hp:500,max:500,attackAnim:i%8===0?.28:0,dead:false,flankLane:i%4,speed:0,damage:0});}');
 r('let foe={type:6,big:true,bossKind:"martyr",x:p.x+180,y:p.y,hp:500,max:500,phase:3,wave:1,damage:12,speed:30,dead:false,hit:0};enemies.push(foe);beginRecurringWarning(foe);foe.warn=.32;render();');
 return a.get("game");
}
(async()=>{const a=await sample(baseline),b=await sample(root);assert.equal(a.width,b.width);const sheet=createCanvas(780,874),g=sheet.getContext("2d");g.fillStyle="#151419";g.fillRect(0,0,780,874);g.drawImage(a,0,30);g.drawImage(b,390,30);g.fillStyle="#fff";g.font="bold 14px sans-serif";g.fillText("Original warning below lighting",10,20);g.fillText("New foreground contour",400,20);
fs.writeFileSync(process.env.WARNING_PREVIEW||"/tmp/grimborn-forest-warning-parity.png",sheet.toBuffer("image/png"));let ap=a.getContext("2d").getImageData(0,0,a.width,a.height).data,bp=b.getContext("2d").getImageData(0,0,b.width,b.height).data,changed=0;for(let i=0;i<ap.length;i+=4)if(ap[i]!==bp[i]||ap[i+1]!==bp[i+1]||ap[i+2]!==bp[i+2])changed++;
assert(changed>0);console.log("PASS actual native raster paired screenshot; changed pixels",changed,"/",a.width*a.height);
})().catch(e=>{console.error(e);process.exit(1);});
