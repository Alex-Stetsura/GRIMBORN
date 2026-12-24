const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const {createCanvas}=require("@napi-rs/canvas");
const src=fs.readFileSync(path.join(root,"src/renderer.js"),"utf8");
const native=createCanvas(450,130),c=native.getContext("2d");
const ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)},c,window:{gameSettings:{graphics:"medium"}},X:x=>x,Y:y=>y*.72,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),glow(){},rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}});
vm.runInContext(src.slice(src.indexOf("function weaponPolygon"),src.indexOf("const WeaponVisuals="))+src.slice(src.indexOf("// Dark-fantasy drake atlas"),src.indexOf("function drawPoisonPool")),ctx);
const run=x=>vm.runInContext(x,ctx);
const stages=[1,2,3,4,5,6];
const keys=new Set();
for(const rank of stages){
 const get=(i,attack)=>run("dragonFrame("+i+","+attack+","+Math.min(rank,5)+","+(rank===6)+")");
 const image=get(0,false);
 assert.equal(image.width,[12,15,19,24,29,44][rank-1]);
 const all=Array.from({length:6},(_,i)=>[get(i,false),get(i,true)]).flat();
 for(const cv of all)keys.add(cv.toBuffer("image/png").toString("base64"));
 assert.notEqual(get(0,false).toBuffer("image/png").toString("base64"),get(3,false).toBuffer("image/png").toString("base64"));
 assert.notEqual(get(0,false).toBuffer("image/png").toString("base64"),get(0,true).toBuffer("image/png").toString("base64"));
}
assert.equal(run("dragonFrames.size"),72);
assert(keys.size>=52,"native pixel variation");
c.fillStyle="#252524";c.fillRect(0,0,native.width,native.height);
c.imageSmoothingEnabled=false;c.font="8px sans-serif";c.textAlign="center";
for(const rank of stages){
 const x=rank*65-33;
 c.fillStyle="#a48c64";c.fillText(rank===6?"EVOLUTION":"RANK "+rank,x,9);
 c.fillStyle="#181819";c.fillRect(x-30,15,60,106);
 for(const [j,frame,attack] of [[0,0,false],[1,3,false],[2,5,true]]){
  const cv=run("dragonFrame("+frame+","+attack+","+Math.min(rank,5)+","+(rank===6)+")");
  // Keep the relative sizes, center the first two overlapping bands on a grid.
  c.drawImage(cv,x-cv.width/2,36+j*40-cv.height/2);
 }
}
const big=createCanvas(native.width*3,native.height*3),bc=big.getContext("2d");bc.imageSmoothingEnabled=false;bc.drawImage(native,0,0,big.width,big.height);
fs.writeFileSync(process.env.DRAGON_ART_PREVIEW||"/tmp/grimborn-dragon-atlas.png",big.toBuffer("image/png"));
// The same native canvas now exercises an evolved phase. Preview is a
// renderer-state fixture, not a claim about a real flight simulation.
c.fillStyle="#282522";c.fillRect(0,0,native.width,native.height);
for(const [i,phase] of ["orbit","outbound","breath"].entries()){
 const x=68+i*148;c.fillStyle="#a48c64";c.fillText(phase.toUpperCase(),x,9);
 run("drawDragonSprite({x:"+ (x-26)+",y:76,angle:0,rank:5,evolved:true,phase:'"+phase+"',progress:.55,targetX:"+(x+27)+",targetY:105,radius:36,attack:"+(phase==="breath"?1:0)+",altitude:26},3.12)");
}
bc.fillRect(0,0,big.width,big.height);bc.drawImage(native,0,0,big.width,big.height);
fs.writeFileSync(process.env.DRAGON_FLIGHT_PREVIEW||"/tmp/grimborn-dragon-flight.png",big.toBuffer("image/png"));
console.log("PASS actual native canvas: "+keys.size+" distinct PNGs, 72-frame cache, six visible ranks, flight states");
