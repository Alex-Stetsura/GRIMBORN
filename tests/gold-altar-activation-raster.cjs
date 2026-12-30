const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),output=path.resolve(process.argv[2]||'gold-altar-activation');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
fs.mkdirSync(output,{recursive:true});
for(const [w,h] of [[390,844],[844,390]]){
 const a=load(root,[w,h]),r=a.run;
 r(`main();hero=2;map=0;level=0;save.mapChart=false;start();gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.x=p.y=0;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;time=360;anim=360;mx=1;my=0;Math.random=()=>.37;altar={x:65,y:0,used:false};render()`);
 A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);
 const cv=createCanvas(w*2,(h+28)*2),ctx=cv.getContext('2d');
 const targets=[-.1,.20,.58,1.14],labels=['01 / approaching','02 / bowl ignites','03 / sparks reach moving hero','04 / altar spent'];let board=0,frame=0,hit=null;
 for(let tick=0;tick<150;tick++){
  if(tick>0)r('update(1/60);anim=time;render()');
  const t=r('time');if(hit===null&&r('GoldAltar.activation()'))hit=t;
  if(board===0||hit!==null&&t-hit>=targets[board]-1e-8){
   if(board<4){const x=board%2*w,y=Math.floor(board/2)*(h+28);ctx.fillStyle='#15161b';ctx.fillRect(x,y,w,h+28);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(labels[board],x+8,y+18);ctx.drawImage(a.nativeGame,x,y+28,w,h);board++;}
  }
  if(w===390&&tick%3===0)fs.writeFileSync(path.join(output,`frame-${String(frame++).padStart(3,'0')}.png`),a.nativeGame.toBuffer('image/png'));
  if(board===4&&hit!==null&&t-hit>1.3)break;
 }
 A(hit!==null&&board===4&&!r('GoldAltar.activation()'));
 fs.writeFileSync(path.join(output,`native-${w}x${h}.png`),cv.toBuffer('image/png'));
}
console.log('PASS actual walkthrough native canvas: before, ignite, travelling sparks, spent, portrait/wide');
