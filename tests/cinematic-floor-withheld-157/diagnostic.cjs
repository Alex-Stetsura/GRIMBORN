const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/seal-cinematics.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');

const {performance}=require('node:perf_hooks');
(async()=>{const rows=[];
for(const dims of [[390,844],[844,390]]){
 const [a,b]=['baseline','candidate'].map(d=>load(d,dims));await Promise.all(decode);
 for(let m=4;m<8;m++){
  const scene='m'+m+'-arrival',pair=[];
  for(const z of [a,b]){
   z.resetSeed();z.run(`main();hero=2;gameSettings.graphics='high';save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);delete save.story.seen[${JSON.stringify(scene)}];CampaignStory.emitScene(${JSON.stringify(scene)},'solo','qa');GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)`);
   const cv=z.get('storySceneCanvas'),c=cv.getContext('2d'),old=c.drawImage.bind(c),ids=new WeakMap();let id=0,source=null,frames=[],frame;
   c.drawImage=function(s,...d){if(!ids.has(s))ids.set(s,++id);const t=c.getTransform(),floor=s.width===600&&s.height===506&&d.length===4&&d[2]===900&&d[3]===760;
    const r={id:ids.get(s),floor,dims:[s.width,s.height],args:d,alpha:c.globalAlpha,composite:c.globalCompositeOperation,smoothing:c.imageSmoothingEnabled,quality:c.imageSmoothingQuality,transform:[t.a,t.b,t.c,t.d,t.e,t.f]};
    if(floor)source=s;
    const start=performance.now(),ret=old(s,...d);r.callMS=performance.now()-start;frame.draws.push(r);return ret;
   };
   for(let f=0;f<8;f++){frame={draws:[]};z.run('GuardianCinematic.updateDialogue('+(4100+f*1000/60)+')');frames.push(frame);}
   c.drawImage=old;assert(source);const vals=pixels(source),uniq=new Set();let opaque=0,trans=0;
   for(let i=0;i<vals.length;i+=4){if(vals[i+3]===255)opaque++;else trans++;uniq.add((vals[i]<<16)|(vals[i+1]<<8)|vals[i+2]);}
   const floorIDs=[...new Set(frames.flatMap(f=>f.draws.filter(r=>r.floor).map(r=>r.id)))];
   assert.equal(floorIDs.length,1);assert.equal(frames.flatMap(f=>f.draws.filter(r=>r.floor)).length,8);
   pair.push({frames,source:{dims:[source.width,source.height],opaque,trans,uniqueColors:uniq.size,contextSmoothing:source.getContext('2d').imageSmoothingEnabled,contextComposite:source.getContext('2d').globalCompositeOperation},floorIDs});
   z.run('StoryUI.skip()');
  }
  for(let f=0;f<8;f++){const receipt=z=>z.frames[f].draws.map(({callMS,id,...v})=>v);assert.deepEqual(receipt(pair[0]),receipt(pair[1]));}
  rows.push({viewport:dims.join('x'),map:m,pair,receiptsExact:true});
 }
}
fs.writeFileSync(path.join(out,'diagnostic.json'),JSON.stringify(rows,null,2));
console.log(JSON.stringify({scenes:rows.length,frameReceipts:64,allOpaque:rows.every(r=>r.pair.every(z=>z.source.trans===0)),allSameAtlasIdentity:rows.every(r=>r.pair.every(z=>z.floorIDs.length===1)),allReceiptsExact:true,diagnosticOnly:true}));
})().catch(e=>{console.error(e);process.exit(1)});
