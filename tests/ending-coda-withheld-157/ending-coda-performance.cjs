const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),out=process.argv[2]||"/tmp/grimborn-ending-coda";fs.mkdirSync(out,{recursive:true});
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("vm.createContext({crypto:","vm.createContext({Image:NativeImage,crypto:");
const source=fs.readFileSync(path.join(root,"src/seal-cinematics.js"),"utf8"),first=source.match(/arrivalForest\.src="(data:image\/webp;base64,[^"]+)"/)[1],catalog=JSON.parse(source.match(/const chapterStagePayloads=(\{.*?\}),chapterStageImages/)[1]);
const payloads=[first,...Array.from({length:7},(_,i)=>"data:image/webp;base64,"+catalog[i+1])];
(async()=>{
 const arts=await Promise.all(payloads.map(p=>loadImage(Buffer.from(p.split(",")[1],"base64"))));
 function make(v,dir){
  let index=0;
  function NativeImage(){const n=index++,art=arts[n];A(art);Object.defineProperty(art,"src",{configurable:true,get(){return payloads[n]},set(v){A.equal(v,payloads[n])}});Object.defineProperty(art,"complete",{configurable:true,get(){return true}});return art;}
  return new Function("require","__dirname","createCanvas","NativeImage",h+";return load;")(require,__dirname,createCanvas,NativeImage)(dir,v);
 }

 const base=path.resolve(process.argv[3]||"gb-echo-viability-base"),rows=[],parity=[];
 const {performance}=require("node:perf_hooks"),crypto=require("node:crypto");
 const hash=a=>crypto.createHash("sha256").update(a.get("storySceneCanvas").toBuffer("image/png")).digest("hex");
 const stat=x=>{x=[...x].sort((a,b)=>a-b);return {median:x[Math.ceil(x.length*.5)-1],p95:x[Math.ceil(x.length*.95)-1]};};
 const ratio=(a,b)=>{const x=stat(a),y=stat(b);return {median:y.median/x.median,p95:y.p95/x.p95};};
 const setup=a=>a.run("main();hero=0;map=0;gameSettings.particles=false;gameSettings.graphics='high';for(let i=0;i<8;i++)CampaignProgress.recordClear(i);openStoryJournal()");
 const choice=(a,id)=>a.run("if(!StoryUI.read('m7-clear'))throw Error('scene refused');StoryUI.next();StoryUI.next();if(!StoryUI.choose('"+id+"'))throw Error('choice refused')");
 for(const v of [[390,844],[844,390]])for(const id of ["release","keep","take"]){
  const a=make(v,base),b=make(v,root); setup(a); setup(b);
  choice(a,id);choice(b,id);
  for(const time of [1200,2300]){a.run("GuardianCinematic.updateDialogue("+time+")");b.run("GuardianCinematic.updateDialogue("+time+")");const old=hash(a),next=hash(b);A.equal(old,next);parity.push({view:v,id,scene:"original ending",time,hash:old,exact:true});}
  b.run("StoryUI.next();StoryUI.next();StoryUI.next()");
  A(b.run("EndingCoda.open()"));b.run("GuardianCinematic.updateDialogue(1200);EndingCoda.action();EndingCoda.action();GuardianCinematic.updateDialogue(2300)");A.equal(b.run("EndingCoda.stateName()"),"done");
  if(id!=="take"){a.run("StoryUI.next();StoryUI.next();StoryUI.next();if(!StoryUI.read('m0-arrival'))throw Error('camp refused');StoryUI.next();GuardianCinematic.updateDialogue(2300)");}
  else a.run("StoryUI.next();GuardianCinematic.updateDialogue(2300)");
  for(const quality of ["high","low"]){
   a.run("gameSettings.graphics='"+quality+"'");b.run("gameSettings.graphics='"+quality+"'");
   const tick=x=>{const t=performance.now();A(x.run("GuardianCinematic.updateDialogue(3000)"));return performance.now()-t};
   const blocks=[],poolA=[],poolB=[];
   for(let block=0;block<3;block++){
    for(let i=0;i<12;i++){tick(a);tick(b)}
    const aa=[],bb=[];
    for(let i=0;i<48;i++){if((i+block)%2===0){aa.push(tick(a));bb.push(tick(b))}else{bb.push(tick(b));aa.push(tick(a))}}
    poolA.push(...aa);poolB.push(...bb);blocks.push({baseline:aa,candidate:bb,ratio:ratio(aa,bb)});
   }
   const pooled=ratio(poolA,poolB),pass=pooled.median<=1.10&&pooled.p95<=1.20&&blocks.every(x=>x.ratio.median<=1.15&&x.ratio.p95<=1.35);
   rows.push({view:v,id,quality,reference:id==="take"?"original ending-take":"original m0-arrival",pooled,blocks,pass});
   fs.writeFileSync(path.join(out,"results.json"),JSON.stringify({rows,parity},null,2));console.log(JSON.stringify({view:v,id,quality,pooled,blocks:blocks.map(x=>x.ratio),pass}));
  }
 }
 console.log("PASS",rows.every(x=>x.pass));
 if(rows.some(x=>!x.pass))process.exitCode=2;
})().catch(e=>{console.error(e);process.exitCode=1;});
