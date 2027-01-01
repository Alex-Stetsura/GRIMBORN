const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='graphics.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').match(/^const snapshot='(.*)';$/m)[1];

const {performance}=require('node:perf_hooks');
const quantile=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*q)];
const metric=(a,b)=>({n:a.length,medianRef:quantile(a,.5),medianOpt:quantile(b,.5),p95Ref:quantile(a,.95),p95Opt:quantile(b,.95),medianRatio:quantile(b,.5)/quantile(a,.5),p95Ratio:quantile(b,.95)/quantile(a,.95)});
function exact(a,b,label){assert.equal(hash(a.get('game')),hash(b.get('game')),label+' pixels');assert.equal(a.run(snap),b.run(snap),label+' state');assert.equal(a.run('JSON.stringify(lights)'),b.run('JSON.stringify(lights)'),label+' lights');}
function receipts(app,baseline){
 const cv=app.get('game'),g=cv.getContext('2d'),old=g.drawImage,records=[];let skipped=0;
 g.drawImage=function(src,...args){
  const stack=new Error().stack.split('\n')[2];
  const t=g.getTransform(),decor=stack.includes('Object.drawWorldOverlay [as world]'),W=cv.width/t.a,H=cv.height/t.d;
  const [x,y,w,h]=args;
  if(baseline&&decor&&args.length===4&&(x+w<-2||x>W+2||y+h<-2||y>H+2))skipped++;
  else records.push([src.width,src.height,args,g.globalAlpha,g.globalCompositeOperation,g.imageSmoothingEnabled,g.imageSmoothingQuality,t.a,t.b,t.c,t.d,t.e,t.f]);
  return old.call(g,src,...args);
 };
 app.run('render()');g.drawImage=old;return {records,skipped};
}
(async()=>{
 const rows=[],warmRef=[],warmOpt=[];let exactFrames=0,receiptPairs=0,totalSkipped=0;
 for(const dims of [[390,844,3],[844,390,3]]){
  const apps=['baseline','candidate'].map(d=>load(d,dims));await Promise.all(decode);
  for(const map of [0,1,6])for(const resolution of ['auto','sharp']){
   for(const a of apps){a.resetSeed();a.run(`main();hero=2;map=${map};level=1;save.campaign.unlocked.fill(true);start({cinematic:false});
    gameSettings.graphics="high";gameSettings.renderResolution="${resolution}";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.need=1e9;p.hp=p.max=2000;p.inv=1e9;time=720;anim=720;nextBoss=720;spawnCD=0;enemies=[];render();`);}
   for(let i=0;i<900;i++){
    for(const a of apps)a.run(`keys={KeyD:${i%240<60},KeyW:${i%240>=60&&i%240<120},KeyA:${i%240>=120&&i%240<180},KeyS:${i%240>=180}};update(1/30);anim+=1/30;if(state==="curse"&&pendingBossSoul)resolveBossGift(pendingBossSoul.id,false);`);
    if(i%30===0)for(const a of apps)a.run('render()');
   }
   exact(...apps,'natural warm setup');
   const [q0,q1]=apps.map((a,i)=>receipts(a,i===0));assert.deepEqual(q0.records,q1.records,'receipt exact except fully disjoint decor');exact(...apps,'receipt pair');receiptPairs++;totalSkipped+=q0.skipped;
   // Timed full renderer only, no interception. Alternate order within every block.
   const wall=[[],[]],samples=[];
   for(let i=0;i<60;i++){
    for(const a of apps)a.run(`keys={KeyD:${i%16<4},KeyW:${i%16>=4&&i%16<8},KeyA:${i%16>=8&&i%16<12},KeyS:${i%16>=12}};update(1/30);anim+=1/30;`);
    for(const j of i%2?[1,0]:[0,1]){const t=performance.now();apps[j].run('render()');wall[j].push(performance.now()-t);}
    exact(...apps,'timed '+map+'/'+resolution+'/'+i);exactFrames++;
    samples.push(JSON.parse(apps[0].run('JSON.stringify({enemies:enemies.filter(e=>!e.dead).length,time,state,hp:p.hp,kills})')));
   }
   warmRef.push(...wall[0]);warmOpt.push(...wall[1]);const m=metric(...wall),row={dims,map,resolution,canvas:[apps[0].get('game').width,apps[0].get('game').height],receiptSkipped:q0.skipped,receiptRetained:q0.records.length,samples,wall,metric:m,pass:m.medianRatio<=1.02&&m.p95Ratio<=1.05};
   rows.push(row);console.log(JSON.stringify({dims,map,resolution,receiptSkipped:q0.skipped,metric:m,pass:row.pass}));fs.writeFileSync(path.join(out,'partial.json'),JSON.stringify(rows,null,2));
  }
 }
 const pooled=metric(warmRef,warmOpt),pass=pooled.medianRatio<=.97&&pooled.p95Ratio<=1.02&&rows.every(r=>r.pass);
 fs.writeFileSync(path.join(out,'benchmark-results.json'),JSON.stringify({exactFrames,receiptPairs,totalSkipped,pooled,pass,rows},null,2));console.log(JSON.stringify({exactFrames,receiptPairs,totalSkipped,pooled,pass}));
})();
