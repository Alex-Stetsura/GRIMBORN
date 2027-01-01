// Actual index runtime, actual native Canvas before/after, no concept images.
// A controlled camera visits the real map-authored sites; no change in
// interaction or combat state, no physical iPhone claim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root),out=process.argv[3]||'/tmp/grimborn-quest-cues';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');const load=new Function('require','__dirname',h+';return load;')(require,__dirname);

const {performance}=require('node:perf_hooks'), results=[];
const pixels=z=>Buffer.from(z.nativeGame.getContext('2d').getImageData(0,0,z.nativeGame.width,z.nativeGame.height).data);
function prep(z,alt,quality){
 z.resetSeed();z.run(`main();hero=2;map=3;level=0;save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);save.campaign.victories.fill(1);openCampaignMaps();${alt?'ChapterReplayChoice.select(true);':''}startNormalRun(false);gameSettings.graphics='${quality}';gameSettings.renderResolution='auto';gameSettings.lighting=true;gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=999999;p.need=p.cool=1e9;enemies=[];shots=[];fx=[];time=300;anim=.18;encounterPlan=null;randomEncounter=null;`);
}
function offer(z){z.run("p.x=sideQuest.x;p.y=sideQuest.y;sideQuestUpdate(.04);sideQuestInteraction();resolveSideQuest(sideQuest.id,true);sideQuestUpdate(.04);p.y+=12;render()");A(z.run("sideQuest.phase==='active'&&sideQuest.targets.length===3"));}
function capture(z,name){z.run('render()');fs.writeFileSync(path.join(out,name+'.png'),z.nativeGame.toBuffer('image/png'));}
const pct=(a,p)=>[...a].sort((a,b)=>a-b)[Math.ceil(a.length*p)-1];
for(const view of [[390,844],[844,390]]){
 const tag=view.join('x'), old=load(before,view),a=load(root,view);
 for(const q of ['high','low']){
  prep(old,false,q);prep(a,false,q);offer(old);offer(a);
  A(pixels(old).equals(pixels(a)),'default active pixel exact');
  prep(a,true,q);offer(a);
  if(q==='high'){
   capture(old,tag+'-old-active');capture(a,tag+'-new-active');
   a.run("p.x=sideQuest.points[0].x;p.y=sideQuest.points[0].y;sideQuestUpdate(1.21)");capture(a,tag+'-new-south-lit');
   a.run("p.x=sideQuest.points[1].x;p.y=sideQuest.points[1].y;sideQuestUpdate(1.21)");capture(a,tag+'-new-north-lit');
   a.run("p.x=-1450;p.y=1855");capture(a,tag+'-new-bank');
   prep(a,true,q);offer(a);
  }
  for(let block=0;block<3;block++){
   for(let i=0;i<12;i++){old.run('render()');a.run('render()');}
   const x=[],y=[];const tick=z=>{let t=performance.now();z.run('render()');return performance.now()-t};
   for(let i=0;i<48;i++){if((i+block)%2){y.push(tick(a));x.push(tick(old));}else{x.push(tick(old));y.push(tick(a));}}
   const median=pct(y,.5)/pct(x,.5),p95=pct(y,.95)/pct(x,.95),row={view,q,block,median,p95,pass:median<=1.05&&p95<=1.10,old:x,candidate:y};results.push(row);fs.writeFileSync(path.join(out,'performance.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({view,q,block,median,p95,pass:row.pass}));
  }
 }
}
console.log('GATE',results.every(x=>x.pass)?'PASS':'HOLD');
