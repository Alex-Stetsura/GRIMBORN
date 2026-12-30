const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),source=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||"arena-stage");
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
for(const [w,h] of [[390,844],[844,390]]){
 const cols=w<h?4:2,rows=8/cols,cv=createCanvas(w*cols,(h+24)*rows),ctx=cv.getContext("2d");
 for(let m=0;m<8;m++){
  const a=load(source,[w,h]),r=a.run;
  r(`main();hero=2;map=${m};level=0;save.campaign.unlocked[${m}]=true;start();gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.crit=0;p.x=p.y=0;enemies=[];spawnCD=nextBoss=9999;time=1800;anim=1800;mx=my=0;let qaGuardian=spawnFinalGuardian();if(!qaGuardian)throw Error('real final spawn failed');let qaArena=GuardianArena.snapshot();var a0=Math.PI*.10;Object.assign(p,LocationGeometry.free(map,qaArena.x+Math.cos(a0)*365,qaArena.y+Math.sin(a0)*365,12));Object.assign(qaGuardian,LocationGeometry.free(map,p.x-(W<H?58:106),p.y+(W<H?74:35),24),{attack:1.0,phase:2,hp:qaGuardian.max*.55});render();`);
  if(!r("GuardianArena.snapshot().active"))throw Error("arena inactive");
  const x=m%cols*w,y=Math.floor(m/cols)*(h+24);ctx.fillStyle="#15161b";ctx.fillRect(x,y,w,h+24);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(String(m+1)+" · "+r("FinalArenaVisuals.themes[map].name"),x+8,y+18);ctx.drawImage(a.nativeGame,x,y+24,w,h);
 }
 fs.writeFileSync(output+"-"+w+"x"+h+".png",cv.toBuffer("image/png"));
}
console.log("PASS actual native full-render screenshots: 8 maps × portrait/wide");
