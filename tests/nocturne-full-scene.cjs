/* Exercise the complete real index render loop through a native Canvas
   backend and isolated DOM/storage/headless game state. No phone FPS claim. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),reference=process.argv[2]||path.resolve(root,"../grimborn-083-coop-motion-release"),hasBaseline=fs.existsSync(reference),baseline=hasBaseline?reference:root;
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0]
 .replace('const root=path.resolve(__dirname,\'..\');','const root=path.resolve(__dirname,\'..\'); const {createCanvas}=require("@napi-rs/canvas");')
 .replace(/ function el\(id\)\{[^\n]*\n/," function el(id){const classes=new Set(),handlers={},cv=createCanvas(1,1);Object.assign(cv,{id,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}});return cv;}\n");
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const w=390,h=475,old=load(baseline,[w,h]),next=load(root,[w,h]),sheet=createCanvas(w*2+18,8*(h+20)+12),g=sheet.getContext("2d");
g.fillStyle="#151419";g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle="#c7ac82";g.font="bold 12px sans-serif";
for(let m=0;m<8;m++){
 const y=8+m*(h+20);g.fillText("CHAPTER "+(m+1)+(hasBaseline?" BEFORE":" REFERENCE"),4,y+12);g.fillText("CHAPTER "+(m+1)+" NOCTURNE",w+12,y+12);
 for(const [app,x] of [[old,4],[next,w+12]]){
  app.run("hero=2;start();map="+m+";WeatherState.reset(map,12345);p.x=400;p.y=400;time=20;anim=2.4;spawnCD=99999;nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;render()");
  const cv=app.get("game");assert(cv.width>50&&cv.height>50,"real game canvas dimensions: "+cv.width+"×"+cv.height);g.drawImage(cv,x,y+18,w,h);
 }
}
const out=process.env.MAP_FULL_PREVIEW||"/tmp/grimborn-nocturne-full-game.png";fs.writeFileSync(out,sheet.toBuffer("image/png"));
console.log("PASS full native Canvas index renderer across eight chapters. Preview: "+out);
