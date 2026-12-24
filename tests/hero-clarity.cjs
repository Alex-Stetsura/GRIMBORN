/* Native real-index regression: dialogue standstill uses a single idle image
   at every sampled time; physical bodies opaque, actual invulnerability
   remains .6. Optional baseline invocation documents original bug. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const compare=process.env.CLARITY_BASELINE||null;
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.Image=function(){const Native=require('@napi-rs/canvas').Image,im=new Native(),d=Object.getOwnPropertyDescriptor(Native.prototype,'src');Object.defineProperty(im,'src',{set(v){if(typeof v==='string'&&v.startsWith('data:'))d.set.call(im,v);else{const f=path.join(dir,v);if(fs.existsSync(f))d.set.call(im,fs.readFileSync(f));}}});return im;};ctx.window=ctx;ctx.globalThis=ctx;");
const load=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas);
function spy(cv,expected){const g=cv.getContext("2d"),fn=g.drawImage.bind(g),samples=[];g.drawImage=function(src,...args){if(expected.has(src))samples.push({frame:expected.get(src),alpha:g.globalAlpha,mode:g.globalCompositeOperation});return fn(src,...args);};return {samples,stop(){g.drawImage=fn;},g};}
function spriteSet(r,id,dir=1){const set=new Map();for(let i=0;i<6;i++)set.set(r(`GraphicsPacks.heroSprite(${id},${dir},${i},-1)`),i);return set;}
function coreStats(cv){
 const n=cv.width,d=cv.getContext("2d").getImageData(0,0,n,n).data;let clear=0,partial=0,body=0,opaque=0,avg=0;
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const alpha=d[(y*n+x)*4+3];if(!alpha)clear++;else if(alpha<230)partial++;let mn=255;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)mn=Math.min(mn,d[((y+dy)*n+x+dx)*4+3]);
  if(mn>=200){body++;if(alpha===255)opaque++;avg+=alpha;}
 }
 return {clear,partial,body,opaque,avg:avg/body};
}

async function capture(dir,label,sheet,column){
 const ids=[0,1,2,3,8,9],g=sheet.getContext("2d");let metrics=[];
 for(let i=0;i<ids.length;i++){
  const id=ids[i],a=load(dir,[390,844]),r=a.run;
  await new Promise(resolve=>setTimeout(resolve,220));
  r(`enterOpening();map=0;hero=${id};save.morbiusHero=true;delete save.story.seen['m0-arrival'];startStoryRun();updateRunIntroduction(3.7);GuardianCinematic.updateDialogue(2500);GuardianCinematic.updateDialogue(6000);StoryUI.next();GuardianCinematic.updateDialogue(7000);GuardianCinematic.updateDialogue(8000)`);
  const sprite=r(`GraphicsPacks.heroSprite(${id},1,0,-1)`),data=sprite.getContext("2d").getImageData(0,0,sprite.width,sprite.height).data;
  let lum=0,sat=0,num=0;for(let j=0;j<data.length;j+=4)if(data[j+3]===255){lum+=data[j]*.2126+data[j+1]*.7152+data[j+2]*.0722;sat+=Math.max(data[j],data[j+1],data[j+2])-Math.min(data[j],data[j+1],data[j+2]);num++;}
  metrics.push({id,luma:lum/num,chroma:sat/num,alpha:coreStats(sprite)});
  const x=column*390+i*390,y=0;
  g.drawImage(a.get("storySceneCanvas"),x,y,390,844);
  r("StoryUI.skip();enemies=[];spawnCD=99999;nextBoss=99999;gameSettings.lighting=true;gameSettings.particles=false;p.inv=0;p.burst=0;keys={};mx=my=0;render();render()");
  g.drawImage(a.get("game"),x,844,390,844);
  if(label==="after"){
   assert(r("!!window.physicalHeroTintMask"),"normal hero has exact tint stencil "+id);
   assert.equal(r("window.physicalHeroTintMask.sprite===GraphicsPacks.heroSprite(hero,AnimationState.direction,0,-1)"),true);
   const live=spy(a.get("game"),spriteSet(r,id,r("AnimationState.direction")));
   r("p.inv=.2;render()");
   assert(!r("window.physicalHeroTintMask"),"hit or dash fade remains unmasked");
   assert(live.samples.some(q=>Math.abs(q.alpha-.6)<1e-5),"genuine invulnerability preserved");
   live.stop();
   assert.equal(r(`MenuIcons.hero(${id})`).match(/<img src="([^"]+)"/)[1],r(`GraphicsPacks.heroSprite(${id},0,0,-1).toDataURL("image/png")`));
  }
 }
 return metrics;
}
(async()=>{
 const baseline=createCanvas(390*6,844*2),after=createCanvas(390*6,844*2);
 const b=compare?await capture(compare,"before",baseline,0):[],a=await capture(root,"after",after,0);
 for(let i=0;i<b.length;i++){assert(a[i].luma>b[i].luma+7,JSON.stringify({before:b[i],after:a[i]}));assert(a[i].chroma>b[i].chroma,JSON.stringify({before:b[i],after:a[i]}));assert.equal(a[i].alpha.opaque,b[i].alpha.opaque);assert.equal(a[i].alpha.partial,b[i].alpha.partial);}
 for(const v of a){assert(v.alpha.opaque/v.alpha.body>.98);assert(v.luma>50);assert(v.chroma>10);}console.log(JSON.stringify({before:b,after:a},null,2));
 if(process.env.CLARITY_PREVIEW){fs.writeFileSync(process.env.CLARITY_PREVIEW+"-before.png",baseline.toBuffer("image/png"));fs.writeFileSync(process.env.CLARITY_PREVIEW+"-after.png",after.toBuffer("image/png"));}
})().catch(err=>{console.error(err);process.exit(1)});
