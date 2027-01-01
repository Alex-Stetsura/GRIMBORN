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


(async()=>{
const rows=[];
for(const dims of [[390,844,3],[844,390,3]]) {
 const a=load('baseline',dims); await Promise.all(decode);
 for(const map of [0,1,6])for(const resolution of ['auto','sharp']){
  a.resetSeed();
  a.run(`main();hero=2;map=${map};level=1;save.campaign.unlocked.fill(true);start({cinematic:false});
   gameSettings.graphics="high";gameSettings.renderResolution="${resolution}";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.need=1e9;p.hp=p.max=2000;p.inv=1e9;time=720;anim=720;nextBoss=9999;spawnCD=9999;enemies=[];
   for(let i=0;i<60;i++)spawn();for(let i=0;i<2;i++)spawn(true);render();`);
  const cv=a.get('game'),g=cv.getContext('2d'),old=g.drawImage.bind(g);
  let frame=0,all=[];
  g.drawImage=function(src,...args){
   const t=g.getTransform();const stack=new Error().stack.split('\n').slice(2,7).map(s=>s.trim());
   const d=args.length===2?[...args,src.width,src.height]:args.slice(-4);
   const [x,y,w,h]=d,p=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([x,y])=>[t.a*x+t.c*y+t.e,t.b*x+t.d*y+t.f]);
   const xx=p.map(q=>q[0]),yy=p.map(q=>q[1]),off=Math.max(...xx)<-2||Math.min(...xx)>cv.width+2||Math.max(...yy)<-2||Math.min(...yy)>cv.height+2;
   all.push({frame,off,source:[src.width,src.height],d,stack});return old(src,...args);
  };
  for(frame=0;frame<8;frame++){
   a.run(`keys={KeyD:${frame%4<2},KeyW:${frame%4>=2}};for(let i=0;i<12;i++){update(1/60);anim+=1/60;}render();`);
  }
  g.drawImage=old;
  const counts={};for(const r of all){const k=r.stack[0].split(' (')[0];const q=counts[k]??={draw:0,off:0};q.draw++;q.off+=r.off;}
  rows.push({dims,map,resolution,canvas:[cv.width,cv.height],state:a.run('JSON.stringify({p:{x:p.x,y:p.y,hp:p.hp},time,state,enemies:enemies.length})'),counts,all:all.filter(r=>r.off)});
  console.log(JSON.stringify({dims,map,resolution,counts,enemy:JSON.parse(rows.at(-1).state).enemies}));
 }
}
fs.writeFileSync(path.join(out,'receipts.json'),JSON.stringify(rows,null,2));})();
