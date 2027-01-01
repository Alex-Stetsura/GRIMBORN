const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
let nativeCanvas=null;try{nativeCanvas=require("@napi-rs/canvas");}catch{}
// Use the real index entry point. The optional native canvas executes every
// atlas pixel operation. A deterministic mock makes the same test portable.
let serial=0;
function makeCanvas(){
 if(nativeCanvas){const cv=nativeCanvas.createCanvas(1,1);const original=cv.toDataURL.bind(cv);cv.encodes=0;cv.toDataURL=(...args)=>{cv.encodes++;return original(...args);};return cv;}
 const marker=++serial;
 return {width:1,height:1,encodes:0,getContext(){return {fillStyle:"",fillRect(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4),width:w,height:h}},putImageData(){}};},toDataURL(){this.encodes++;return "data:image/png;base64,"+Buffer.from(String(marker)).toString("base64");}};
}
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?makeCanvas():el('new')");
const load=new Function("require","__dirname","makeCanvas",h+";return load;")(require,__dirname,makeCanvas);
const a=load(root,[390,844]),r=a.run;
r("enterOpening();heroSelect()");
const html=a.get("panel").innerHTML,images=[],heroCount=r("heroes.length");
for(let id=0;id<heroCount;id++){
 const markup=r("MenuIcons.hero("+id+")"),actual=markup.match(/<img src="([^"]+)"/)?.[1];
 assert(actual, "real sprite image for hero "+id);
 assert(html.includes(actual));
 const bytes=r("GraphicsPacks.heroSprite("+id+",0,0,-1).toDataURL('image/png')");
 assert.equal(actual,bytes,"menu's image equals exact live front-idle atlas frame");
 const encodes=r("GraphicsPacks.heroSprite("+id+",0,0,-1).encodes");
 r("MenuIcons.hero("+id+");MenuIcons.hero("+id+")");
 assert.equal(r("GraphicsPacks.heroSprite("+id+",0,0,-1).encodes"),encodes,"serialization cached");
 images.push(actual);
}
assert.equal(new Set(images).size,heroCount);
assert.doesNotMatch(html,/data-icon="locked"/);
assert.equal((html.match(/class="hero-card locked"/g)||[]).length,4);
assert.equal((html.match(/class="hero-card /g)||[]).length,10);
assert.doesNotMatch(r("MenuIcons.hero(heroes.length)"),/<img/);
r("main();hero=2;start();");
const before=r("JSON.stringify({p,hero,save,time,anim})");
r("var randomPrior=Math.random;Math.random=()=>{throw Error('menu icon consumed game RNG')};try{for(let i=0;i<heroes.length;i++)MenuIcons.hero(i);}finally{Math.random=randomPrior;}");
assert.equal(r("JSON.stringify({p,hero,save,time,anim})"),before);
console.log("PASS real entry, all exact live idle sprites, cached encodes, lock fallback, state and RNG unchanged"+(nativeCanvas?", native pixel PNG comparison":" (portable canvas identity mock; native pixel test optional)"));
if(nativeCanvas&&process.env.PREVIEW_HERO_ICONS){
 const {createCanvas,loadImage}=nativeCanvas;
 (async()=>{
  const canvas=createCanvas(heroCount*120,155),c=canvas.getContext("2d");c.fillStyle="#15131c";c.fillRect(0,0,heroCount*120,155);c.imageSmoothingEnabled=false;
  for(let i=0;i<heroCount;i++){
   c.fillStyle="#25202f";c.fillRect(i*120+10,9,100,100);c.strokeStyle="#a48c64";c.strokeRect(i*120+10,9,100,100);
   const img=await loadImage(images[i]);c.drawImage(img,i*120+12,11,96,96);
   c.font="13px sans-serif";c.textAlign="center";c.fillStyle="#e1c38f";c.fillText(r("heroes["+i+"][0]"),i*120+60,130);
  }
  fs.writeFileSync(process.env.PREVIEW_HERO_ICONS,canvas.toBuffer("image/png"));
 })().catch(e=>{console.error(e);process.exitCode=1;});
}
