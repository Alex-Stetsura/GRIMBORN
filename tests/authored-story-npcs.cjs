/* Native actual story actor atlas tests. Empty development registry tested
   with an isolated synthetic memory fixture; release requires six real pairs.
   No synthetic asset is written into game code or production build. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),file=path.join(root,'src/seal-cinematics.js'),source=fs.readFileSync(file,'utf8');
const keys=['scribe','child','warden','echo','king','regent'],sizes=[[29,62],[23,44],[36,66],[30,61],[35,65],[34,67]];
const actual=JSON.parse(source.match(/const authoredNPC=(\{.*?\});/)[1]);
function fixture(w,h,col){const rgba=Buffer.from([0,0,0,0,...col,255]),run=[];for(let i=0;i<w*h;){const n=Math.min(128,w*h-i);run.push(n+127,1);i+=n;}return [rgba.toString('base64'),Buffer.from(run).toString('base64')];}
const synthetic=Object.fromEntries(keys.map((k,i)=>[k,[fixture(328,328,[30+i*20,60+i*15,90-i*10]),fixture(232,448,[40+i*20,45+i*15,100-i*10])]]));
if(process.env.REQUIRE_AUTHORED_NPCS==='1')assert.deepEqual(Object.keys(actual).sort(),keys.slice().sort(),'six genuine source pairs required');
const catalog={...synthetic,...actual};
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,id==='game'||id==='storySceneCanvas'?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(path.join(dir,src[1].split('?')[0]))");
const readSource=p=>p===file?source.replace(/const authoredNPC=\{.*?\};/,'const authoredNPC='+JSON.stringify(catalog)+';'):fs.readFileSync(p,'utf8');
const load=new Function('require','__dirname','createCanvas','readSource',h+';return load;')(require,__dirname,createCanvas,readSource);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
function onScreenApp(vp){const app=load(root,vp);app.run('main();hero=2;gameSettings.particles=false');return app;}
for(const vp of [[390,844],[844,390]]){
 const {run,get}=onScreenApp(vp),hashes=new Set();
 for(let i=0;i<keys.length;i++){
  const key=keys[i],q=JSON.stringify(key),body=run(`StoryPortraits.sprite(${q})`);
  assert.equal(body.width,232);assert.equal(body.height,448);if(actual[key]){const data=body.getContext('2d').getImageData(0,0,232,448).data;let opaque=0,clear=0,top=448,bottom=0;for(let j=3;j<data.length;j+=4){if(data[j]===255)opaque++;if(!data[j])clear++;else{const y=Math.floor((j>>2)/232);top=Math.min(top,y);bottom=Math.max(bottom,y);}}assert(opaque>20000&&clear>25000,'authored transparent silhouette with solid body');assert(top>=3&&bottom>=400&&bottom<=442,'ground anchor and intact crown');}assert.equal(body,run(`StoryPortraits.sprite(${q})`),'cached same body');assert.deepEqual(Array.from(run(`StoryPortraits.authoredMetrics(${q})`)),sizes[i]);hashes.add(hash(body));
  const markup=run(`StoryPortraits.markup(${q},2)`);assert(markup.includes('data-speaker-icon="'+key+'"'));assert(markup.includes('data:image/png;base64,'));if(actual[key]){const png=Buffer.from(markup.match(/data:image\/png;base64,([^"\s]+)/)[1],'base64');assert.equal(png.readUInt32BE(16),328);assert.equal(png.readUInt32BE(20),328);}
 }
 assert.equal(hashes.size,6,'six independent original actors');
 assert.equal(run('StoryPortraits.sprite("keeper").width'),232);assert.equal(run('StoryPortraits.authoredMetrics("keeper")'),null);
 const ids=['m0-arrival','m0-clear','first-death',...Array.from({length:7},(_,i)=>['m'+(i+1)+'-arrival','m'+(i+1)+'-clear']).flat(),'ending-release','ending-keep','ending-take'];
 for(const id of ids){
  run(`main();hero=2;CampaignStory.emitScene(${JSON.stringify(id)},'solo','qa')`);const before=run('JSON.stringify({time,hp:p.hp,gold,kills,save})');assert.equal(run('StoryUI.active'),id);
  run('GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)');const cv=get('storySceneCanvas');assert(cv.width>0&&cv.height>0);assert.equal(run('JSON.stringify({time,hp:p.hp,gold,kills,save})'),before);run('StoryUI.skip()');
 }
 console.log('PASS NPC atlas/portraits + 20 actual dialogue scenes',vp.join('x'),'actual assets',Object.keys(actual).length,'/6; synthetic memory fixture only for missing sources');
}
