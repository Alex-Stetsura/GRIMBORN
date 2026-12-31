/* Native Image + Canvas actual guardian victory renders against exact .114.
   Compare game state and source art, not merely upscale an old screenshot. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas,Image}=require('@napi-rs/canvas'),git=require('node:child_process');
const root=path.resolve(__dirname,'..'),before='qa-before-cinematic-density',out='/tmp/gb115-cinematic-proof';fs.mkdirSync(out,{recursive:true});
let baseCommit='edaeb968d9b480642c3b451950ecc9a3c70bf0f3';try{git.execFileSync('git',['-C',root,'cat-file','-e',baseCommit+'^{commit}'],{stdio:'ignore'});}catch{baseCommit='3f78a45d3cc9153cc3c1f9bc26bafd740b448b71';}
const old=new Map();function readBase(dir,f){if(dir===before&&['src/seal-cinematics.js','src/menu-icons.js','index.html'].includes(f)){if(!old.has(f))old.set(f,git.execFileSync('git',['-C',root,'show',baseCommit+':'+f],{encoding:'utf8',maxBuffer:10e6}));return old.get(f);}return fs.readFileSync(path.join(root,f),'utf8');}
function readQA(dir,f){let s=readBase(dir,f);if(f==='src/seal-cinematics.js'&&dir!==before)s=s.replace('const ready=!!image.complete&&!!image.naturalWidth;', 'const ready=!!image.complete&&!!image.naturalWidth;globalThis.__stageNative={ready,w:image.naturalWidth,h:image.naturalHeight,cam:q.cam,map:q.map};').replace('a.drawImage(image,dx,dy,rw,rh);','a.drawImage(image,dx,dy,rw,rh);globalThis.__stageNative.pixel=Array.from(a.getImageData(Math.floor(bw/2),Math.floor(bh/4),1,1).data);');return s;}
const decode=[];class InlineImage extends Image {set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')").replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','createCanvas','InlineImage','readQA',h+';return load;')(require,__dirname,createCanvas,InlineImage,readQA);
const mapID=Number(process.env.QA_MAP||0),w=Number(process.env.QA_WIDTH||390),v=[w,w===390?844:390],a=load(root,v),b=load(before,v),r=a.run;
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
function setup(app,q){
 app.resetSeed();app.run(`main();save.forest=true;save.ashlands=true;save.campaign.unlocked.fill(true);save.campaign.cleared[${mapID}]=false;map=${mapID};hero=${mapID%3};gameSettings.graphics="${q}";start();time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);if(guardianRun.arm&&!guardianRun.arm.dead)hit(guardianRun.arm,1e9);completeGuardianVictory()`);
 A.equal(app.run('GuardianCinematic.active'),'seal');
}
const state=app=>app.run('JSON.stringify({p,time,map,hero,state,save,guardian:guardianRun.defeated,kills,gold,details:GuardianCinematic.details})');
const board=createCanvas(3*330,2*450),g=board.getContext('2d');g.fillStyle='#141318';g.fillRect(0,0,board.width,board.height);
(async()=>{await Promise.all(decode);for(const app of [b,a])setup(app,'high');
for(const [j,t] of [0,3700,7400].entries()){
 for(const [i,app] of [b,a].entries()){app.run('GuardianCinematic.update('+(10000+t)+')');const cv=app.get('gcCanvas');A.equal(cv.width,i?440:220);A.equal(cv.height,i?600:300);if(i)A.equal(cv.style.imageRendering,'auto');if(i){A(app.run('__stageNative.ready'),JSON.stringify(app.run('__stageNative')));A(app.run('__stageNative.w')>200);A(app.run('__stageNative.pixel[3]')>200,JSON.stringify(app.run('__stageNative')));}g.imageSmoothingEnabled=true;g.drawImage(cv,j*330,i*450,330,450);}
 A.equal(state(a),state(b));A.notEqual(hash(a.get('gcCanvas')),hash(b.get('gcCanvas')));
}
fs.writeFileSync(path.join(out,'seal-'+mapID+'-'+w+'.png'),board.toBuffer('image/png'));
for(const app of [a,b])app.run('GuardianCinematic.skip()');
for(const scene of ['m'+mapID+'-arrival','m'+mapID+'-clear']){
 for(const app of [a,b]){
  app.run(`main();hero=${mapID%3};gameSettings.graphics="high";save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);delete save.story.seen[${JSON.stringify(scene)}];CampaignStory.emitScene(${JSON.stringify(scene)},"solo","qa");GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)`);
  A.equal(app.run('StoryUI.active'),scene);A.equal(app.get('storySceneCanvas').style.imageRendering,'auto');
 }
 const x=a.get('storySceneCanvas'),y=b.get('storySceneCanvas');A.equal(x.width,y.width);A.equal(x.height,y.height);
 fs.writeFileSync(path.join(out,'dialogue-'+scene+'-after-'+w+'.png'),x.toBuffer('image/png'));fs.writeFileSync(path.join(out,'dialogue-'+scene+'-before-'+w+'.png'),y.toBuffer('image/png'));A.equal(hash(x),hash(y),'already approved high-detail dialogue unchanged: '+scene);
 A.equal(a.run('JSON.stringify(save)'),b.run('JSON.stringify(save)'));for(const app of [a,b])app.run('StoryUI.skip()');
}
for(const [q,expected] of [['medium',330],['low',220]]){
 r('GuardianCinematic.skip()');setup(a,q);r('GuardianCinematic.update(20000)');const cv=a.get('gcCanvas');A.equal(cv.width,expected);A.equal(cv.style.imageRendering,q==='low'?'pixelated':'auto');
}
console.log('PASS actual native '+mapID+' seal: 220×300 -> 440×600 high, 330×450 medium, 220×300 low, actual decoded stage pixels, unchanged rewards/state and both approved dialogue rasters; '+w+' viewport');})().catch(err=>{console.error(err);process.exit(1);});
