const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),{createCanvas,Image,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2];if(!before)throw Error('Provide baseline');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
function readSource(filename){let s=fs.readFileSync(filename,'utf8');if(filename.endsWith('seal-cinematics.js'))s=s.replace('const ready=!!image.complete&&!!image.naturalWidth;','const ready=!!image.complete&&!!image.naturalWidth;globalThis.__sceneImageReady=ready;');return s;}
const h=raw.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(path.join(dir,src[1].split('?')[0]))");
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h+';return load;')(require,__dirname,createCanvas,InlineImage,readSource);
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=v=>crypto.createHash('sha256').update(v).digest('hex'),hash=cv=>sha(px(cv));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'art/source-raster/story-npc-grimborn-v2-manifest.json'),'utf8')),packed=JSON.parse(fs.readFileSync(path.join(root,'src/seal-cinematics.js'),'utf8').match(/const authoredNPC=(\{.*?\});/)[1]);
const names=['Эдрик','Лея','Ран','Мара','Альрен','Регент'],board=createCanvas(1400,800),g=board.getContext('2d');g.fillStyle='#24252b';g.fillRect(0,0,1400,800);g.fillStyle='#d9ccba';g.font='bold 22px sans-serif';g.fillText('GRIMBORN | сюжетные персонажи — до и после',20,32);
function label(t,x,y){g.fillStyle='#e7d8c6';g.font='16px sans-serif';g.fillText(t,x,y);}
(async()=>{for(const dims of [[390,844],[844,390]]){
 const a=load(root,dims),b=load(before,dims),r=a.run;
 for(const [i,m] of manifest.frames.entries()){
  const key=JSON.stringify(m.key);const body=r('StoryPortraits.sprite('+key+')'),old=b.run('StoryPortraits.sprite('+key+')');A.notEqual(hash(body),hash(old));A.equal(r('JSON.stringify(StoryPortraits.authoredMetrics('+key+'))'),b.run('JSON.stringify(StoryPortraits.authoredMetrics('+key+'))'));
  const markup=r('StoryPortraits.markup('+key+')'),im=await loadImage(Buffer.from(markup.match(/data:image\/png;base64,([^"\s]+)/)[1],'base64'));const portrait=createCanvas(im.width,im.height);portrait.getContext('2d').drawImage(im,0,0);
  for(const [j,cv,digest] of [[0,portrait,m.portraitSHA256],[1,body,m.bodySHA256]]){
   const raw=zlib.inflateSync(Buffer.from(packed[m.key][j].slice(1),'base64')),expect=Buffer.alloc(cv.width*cv.height*4);for(let z=0;z<raw.length;){const off=raw.readUInt32LE(z),n=raw.readUInt16LE(z+4);z+=6;raw.copy(expect,off*4,z,z+n*4);z+=n*4;}A.equal(sha(expect),digest);
   const p=px(cv);let md=0,solid=0;for(let k=0;k<p.length;k+=4){A.equal(p[k+3],expect[k+3]);if(p[k+3]===255)solid++;for(let c=0;c<3;c++)md=Math.max(md,Math.abs(p[k+c]-expect[k+c])*p[k+3]/255);}A(md<=2);A(solid>20000);
  }
  if(dims[0]===390){const x=i*230+10;label(names[i],x,62);g.drawImage(old,x+5,75,105,203);g.drawImage(body,x+112,75,105,203);label('До',x+20,295);label('После',x+126,295);g.drawImage(portrait,x+48,315,130,130);}
 }
 A.equal(hash(r('StoryPortraits.sprite("keeper")')),hash(b.run('StoryPortraits.sprite("keeper")')),'approved lantern woman exact');
 A.equal(r('StoryPortraits.markup("keeper")'),b.run('StoryPortraits.markup("keeper")'));
 await Promise.all(decode);
 let checked=0,changed=0,same=0;
 const sceneBoard=createCanvas(1000,8*230),sg=sceneBoard.getContext('2d');sg.fillStyle='#141318';sg.fillRect(0,0,sceneBoard.width,sceneBoard.height);
 for(let m=0;m<8;m++)for(let j=0;j<2;j++){
  const id='m'+m+(j?'-clear':'-arrival'),states=[];
  for(const [k,app] of [b,a].entries()){
   app.resetSeed();app.run(`main();hero=2;gameSettings.graphics='high';save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);delete save.story.seen[${JSON.stringify(id)}];CampaignStory.emitScene(${JSON.stringify(id)},'solo','qa');GuardianCinematic.updateDialogue(1000)`);
   await Promise.all(decode);app.run('GuardianCinematic.updateDialogue(4000);GuardianCinematic.updateDialogue(6000)');
   A.equal(app.run('StoryUI.active'),id);A(app.run('__sceneImageReady'),'native chapter art must decode');
   const cv=app.get('storySceneCanvas');states.push({hash:hash(cv),game:app.run('JSON.stringify({time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker})')});
   if(dims[0]===390){const x=(2*j+k)*250,y=m*230;sg.drawImage(cv,0,0,cv.width,Math.floor(cv.height*.52),x,y+20,250,210);sg.fillStyle='#e7d8c6';sg.font='14px sans-serif';sg.fillText(id+' '+(k?'после':'до'),x+5,y+15);}
   app.run('StoryUI.skip()');
  }
  A.equal(states[0].game,states[1].game);if(states[0].hash!==states[1].hash)changed++;else same++;checked++;
 }
 if(dims[0]===390)fs.writeFileSync('/tmp/gb130-detailed-scenes.png',sceneBoard.toBuffer('image/png'));
 A(checked===16&&changed>0&&same>0);console.log(dims,'16 actual decoded story scenes, changed',changed,'same',same,'exact save/dialogue state, keeper exact');
 }
 const app=load(root);for(let i=0;i<3;i++){const id=[2,0,5][i],cv=app.run('HeroMotion.action('+id+',0,0)');g.drawImage(cv,30+i*170,475,150,150);}label('Оригинальные игровые эталоны',30,650);
 fs.writeFileSync('/tmp/gb130-native-story-comparison.png',board.toBuffer('image/png'));
})().catch(err=>{console.error(err);process.exit(1)});
