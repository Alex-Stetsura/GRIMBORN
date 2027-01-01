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
(async()=>{for(const dims of [[390,844],[844,390]]){
 const [a,b]=['baseline','candidate'].map(d=>load(d,dims));await Promise.all(decode);
 const [w,h]=dims,tw=w===390?250:422,th=w===390?540:195,board=createCanvas(tw*2,4*(th+30)),g=board.getContext('2d');g.fillStyle='#24252b';g.fillRect(0,0,board.width,board.height);
 let same=0,changed=0,actors=0;
 for(let m=0;m<8;m++)for(let sceneKind of ['arrival','clear']){
  const scene='m'+m+'-'+sceneKind;
  for(const z of [a,b]){z.resetSeed();z.run(`main();hero=2;gameSettings.graphics='high';save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);delete save.story.seen[${JSON.stringify(scene)}];CampaignStory.emitScene(${JSON.stringify(scene)},'solo','qa');GuardianCinematic.updateDialogue(1000)`);assert.equal(z.run('StoryUI.active'),scene);}
  await Promise.all(decode);
  for(const z of [a,b])z.run('GuardianCinematic.updateDialogue(4000)');
  const draws=[];
  for(const z of [a,b]){
   const cv=z.get('storySceneCanvas'),c=cv.getContext('2d'),old=c.drawImage.bind(c),list=[];
   c.drawImage=function(s,...d){if(s?.getContext&&!(s.width===600&&s.height===506)){const t=c.getTransform();list.push({hash:hash(s),dims:[s.width,s.height],d,alpha:c.globalAlpha,matrix:[t.a,t.b,t.c,t.d,t.e,t.f]});}return old(s,...d);};
   z.run('GuardianCinematic.updateDialogue(6000)');c.drawImage=old;draws.push(list);
  }
  assert.deepEqual(draws[0],draws[1],'all original nonfloor source draws exact');actors+=draws[0].length;
  assert.equal(state(a),state(b),'exact dialogue state/timing/text');
  const ca=a.get('storySceneCanvas'),cb=b.get('storySceneCanvas');assert.deepEqual([ca.width,ca.height],[cb.width,cb.height]);
  if(m<4){assert.equal(hash(ca),hash(cb),'untouched early scene');same++;}
  else{assert.notEqual(hash(ca),hash(cb),'late floor must change');changed++;
   const pa=pixels(ca),pb=pixels(cb),n=ca.width*Math.floor(ca.height*.12)*4;assert.deepEqual(pa.slice(0,n),pb.slice(0,n),'far upper backdrop exact');
   if(sceneKind==='arrival'){
    const y=(m-4)*(th+30);for(const [i,cv] of [ca,cb].entries()){const x=i*tw,s=Math.min(tw/cv.width,th/cv.height);g.fillStyle='#e7d8c6';g.font='bold 14px sans-serif';g.fillText((i?'ПОСЛЕ':'ДО')+' · '+['Крепость','Собор','Некрополь','Бездна'][m-4],x+5,y+18);g.imageSmoothingEnabled=true;g.drawImage(cv,x+(tw-cv.width*s)/2,y+26,cv.width*s,cv.height*s);}
    fs.writeFileSync(path.join(out,'before-'+m+'-'+w+'.png'),ca.toBuffer('image/png'));fs.writeFileSync(path.join(out,'after-'+m+'-'+w+'.png'),cb.toBuffer('image/png'));
   }
  }
  for(const z of [a,b])z.run('StoryUI.skip()');
 }
 fs.writeFileSync(path.join(out,'proof-'+w+'.png'),board.toBuffer('image/png'));
 console.log(JSON.stringify({dims,earlyExact:same,lateChanged:changed,nonFloorDrawsExact:actors,dialogueExact:true}));
 }} )().catch(e=>{console.error(e);process.exit(1)});
