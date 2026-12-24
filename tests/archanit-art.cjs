const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),code=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0]
 .replace("const root=path.resolve(__dirname,'..');","const root=path.resolve(__dirname,'..'); const {createCanvas}=require('@napi-rs/canvas');")
 .replace(/ function el\(id\)\{[^\n]*\n/," function el(id){const classes=new Set(),handlers={},cv=createCanvas(1,1);Object.assign(cv,{id,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}});return cv;}\n");
const load=new Function("require","__dirname",code+";return load;")(require,__dirname),app=load(root,[390,844]),r=app.run;
const hash=c=>crypto.createHash("sha256").update(c.toBuffer("image/png")).digest("hex");
r('hero=8;map=0;save.morbiusHero=true;start();gameSettings.lighting=false;gameSettings.particles=false;time=600;anim=3;spawnCD=99999;nextBoss=99999;enemies=[];p.x=p.y=0');
const cv=createCanvas(720,840),g=cv.getContext("2d");g.fillStyle="#262c2b";g.fillRect(0,0,720,840);g.font="bold 20px sans-serif";g.fillStyle="#dfcba2";g.fillText("ARCHANIT / FOUR MUTATIONS",15,25);
const ids=new Set(),actions=new Set(),dir=["South","East","North","West"];
for(let stage=0;stage<4;stage++){
 r("p.archanit.stage="+stage);
 const y=40+stage*195;g.font="14px sans-serif";g.fillStyle="#dfcba2";g.fillText("MUTATION "+(stage+1),8,y+12);
 for(let d=0;d<4;d++){
  const x=d*180;g.fillStyle="#343a36";g.fillRect(x+4,y+18,172,173);
  const a=r(`GraphicsPacks.heroSprite(8,${d},0,-1)`),b=r(`GraphicsPacks.heroSprite(8,${d},1,1)`);
  assert.equal(a.width,112);assert.equal(b.width,112);assert.notEqual(hash(a),hash(b),"real dynamic pose");
  assert(!ids.has(hash(a)));ids.add(hash(a));assert(!actions.has(hash(b)));actions.add(hash(b));
  assert.equal(r("GraphicsPacks.heroSprite(8,"+d+",0,-1)"),a,"cache identity");
  g.drawImage(a,x+5,y+29,117,117);g.drawImage(b,x+103,y+118,65,65);
  const sz=[36,41,48,57][stage];g.drawImage(a,x+8,y+150,sz,sz);g.fillStyle="#ddcfb3";g.font="11px sans-serif";g.fillText(dir[d],x+115,y+33);
 }
}
assert.equal(r("ArchanitArt.stats().raw"),32);assert(r("ArchanitArt.stats().frames<=ArchanitArt.stats().limit"));
const native=createCanvas(780,844),n=native.getContext("2d");
r('p.archanit.stage=3;p.archanit.trail=[{x:-25,y:-10,born:time,expires:time+3,next:time}];p.archanit.cocoons=[{x:25,y:10,born:time,expires:time+14}];p.archanit.minions=[{x:35,y:-25,dx:1,dy:0,expires:time+10}];p.archanit.flash={kind:"pounce",x:0,y:0,at:time-.2};render()');
n.drawImage(app.get("game"),0,0,390,844);r('p.archanit.stage=0;p.archanit.cocoons=[];p.archanit.minions=[];p.archanit.trail=[];p.archanit.flash=null;render()');n.drawImage(app.get("game"),390,0,390,844);
if(process.env.PREVIEW_ARCHANIT){fs.writeFileSync(process.env.PREVIEW_ARCHANIT,cv.toBuffer("image/png"));fs.writeFileSync(process.env.PREVIEW_ARCHANIT.replace(".png","-game.png"),native.toBuffer("image/png"));}
console.log("PASS actual HTML native Canvas 32 raster sources, unique 16 idle views, dynamic poses, real renderer both first and final stage plus brood/trail/cocoon VFX");
