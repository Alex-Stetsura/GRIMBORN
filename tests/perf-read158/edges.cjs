const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').match(/^const snapshot='(.*)';$/m)[1];

(async()=>{
const rows=[];
const apps=[load('baseline',[390,844,3]),load('baseline',[390,844,3])];await Promise.all(decode);
for(const dims of [[390,844,2],[844,390,3],[390,844,3]])for(const map of [0,1,6])for(const resolution of ['auto','sharp']){
 for(const a of apps){a.resetSeed();a.run(`main();innerWidth=${dims[0]};innerHeight=${dims[1]};devicePixelRatio=${dims[2]};resize();hero=2;map=${map};level=1;save.campaign.unlocked.fill(true);start({cinematic:false});
 gameSettings.graphics="high";gameSettings.renderResolution="${resolution}";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.need=1e9;p.hp=p.max=2000;p.inv=1e9;time=720;anim=720;enemies=[];for(let i=0;i<24;i++)spawn();render();`);}
 const [cv0,cv1]=apps.map(a=>a.get('game')),g=cv1.getContext('2d'),old=g.drawImage.bind(g);
 const counts={decor:{total:0,skipped:0,partial:0,retainedFringe:0},mob:{total:0,skipped:0,partial:0,retainedFringe:0}},contexts=new Set();
 g.drawImage=function(src,...args){
  const stack=new Error().stack.split('\n').slice(2,4).join(' ');
  const kind=stack.includes('Object.drawWorldOverlay [as world] (evalmachine.<anonymous>:2204:6)')?'decor':stack.includes('Object.draw (evalmachine.<anonymous>:940:287)')&&stack.includes('render (evalmachine.<anonymous>:1507:49)')?'mob':null;
  if(kind&&args.length===4){
   counts[kind].total++;const [x,y,w,h]=args,t=g.getTransform();
   contexts.add(JSON.stringify([t.a,t.b,t.c,t.d,t.e,t.f,g.globalCompositeOperation,g.filter,g.shadowBlur,g.shadowOffsetX,g.shadowOffsetY]));
   assert.equal(t.b,0);assert.equal(t.c,0);assert.equal(t.e,0);assert.equal(t.f,0);
   const W=cv1.width/t.a,H=cv1.height/t.d;
   if(x+w<-2||x>W+2||y+h<-2||y>H+2){counts[kind].skipped++;return;}
   if(x+w<0||x>W||y+h<0||y>H)counts[kind].retainedFringe++;
   else if(x<0||x+w>W||y<0||y+h>H)counts[kind].partial++;
  }
  return old(src,...args);
 };
 for(let i=0;i<5;i++){
  for(const a of apps)a.run(`{const offsets=[-25,-18,-2,0,2,18];for(let j=0;j<enemies.length;j++){let e=enemies[j],edge=Math.floor(j/6),d=offsets[j%6]+${i-2};let x=edge===0?d:edge===1?W-d:W*.45+(j%6)*3,y=edge===2?d:edge===3?H-d:H*.4+(j%6)*3;e.x=p.x+x-W/2;e.y=p.y+(y-H/2)/.72;if(e.dead)throw Error('dead fixture');}window.visualViewport={width:W*.8,height:H*.7,scale:1.2,offsetLeft:17,offsetTop:19};anim+=.03;render();}`);
  assert.equal(hash(cv0),hash(cv1),'frame exact '+map+'/'+resolution+'/'+i);
  assert.equal(apps[0].run(snap),apps[1].run(snap),'game state exact');
  assert.equal(apps[0].run('JSON.stringify(lights)'),apps[1].run('JSON.stringify(lights)'),'light list exact');
 }
 g.drawImage=old;rows.push({dims,map,resolution,canvas:[cv0.width,cv0.height],counts,contexts:[...contexts].map(JSON.parse),pixelExact:5,stateExact:5,lightsExact:5});console.log(JSON.stringify(rows.at(-1)));
}
fs.writeFileSync(path.join(out,'edge-results.json'),JSON.stringify(rows,null,2));})();
