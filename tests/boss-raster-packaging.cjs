const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process'),{createCanvas}=require('@napi-rs/canvas');
const {readBossArtSource,joinBossArtSource,manifestFor,loadChunks,sha}=require('../scripts/boss-raster-source.cjs');
const root=path.resolve(__dirname,'..'),file=path.join(root,'src/boss-art-v2.js'),baseline=process.argv[2]&&path.resolve(process.argv[2],'src/boss-art-v2.js');
assert(baseline,'Pass exact monolithic baseline checkout');
const raw=fs.readFileSync(baseline,'utf8');
assert.equal(joinBossArtSource(file),raw,'Reconstructed source exact byte-for-byte');
assert.equal(readBossArtSource(baseline),raw,'Older baseline monolith works unchanged');
const {manifest}=manifestFor(file);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8'),tags=[...index.matchAll(/<script (?:type="application\/grimborn-guardian" data-region-id="\d+" )?src="(src\/boss-raster\/[^"?]+)\?v=([^"]+)"><\/script>/g)];
assert.deepEqual(tags.map(t=>t[1]),manifest.assets.flatMap(a=>a.files).map(f=>'src/'+f.path));
assert.deepEqual(tags.map(t=>t[2]),manifest.assets.flatMap(a=>a.files).map(f=>f.sha256.slice(0,16)));
assert(tags.at(-1).index<index.indexOf('<script src="src/boss-art-v2.js'));
const inert=[...index.matchAll(/<script type="application\/grimborn-guardian" data-region-id="(\d+)" src="(src\/boss-raster\/[^"?]+)/g)];
assert.deepEqual(inert.map(m=>+m[1]),[1,2,3,4,5,6,7]);
assert(inert.every(m=>!m[2].includes("Forest")&&m[2].includes("ancient")));

const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
function make(mode){
 let decodes=0,canvas=createCanvas(450,450),g=canvas.getContext('2d');
 const ctx=vm.createContext({atob:s=>{decodes++;return atob(s)},Uint8ClampedArray,document:{createElement(){return createCanvas(112,112)}},c:g,anim:0,p:{x:100,y:100},Math:Object.assign(Object.create(Math),{random(){throw Error('art RNG')}})});
 if(mode==='index'){
  for(const tag of tags)vm.runInContext(fs.readFileSync(path.join(root,tag[1]),'utf8'),ctx);
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
 }else vm.runInContext(mode==='split'?readBossArtSource(file):raw,ctx);
 const B=vm.runInContext('BossArtV2',ctx);
 assert.equal(decodes,0);assert.equal(B.cacheSize(),0);
 return {B,decodes:()=>decodes};
}
const old=make('legacy'),now=make('index'),adapt=make('split');
for(const app of [old,now,adapt]){
 const one=app.B.sprite('forest',1,0,0,0);assert.equal(app.decodes(),2);
 assert.equal(app.B.sprite('forest',1,0,0,0),one);assert.equal(app.decodes(),2);
}
assert.equal(hash(old.B.sprite('forest',1,0,0,0)),hash(adapt.B.sprite('forest',1,0,0,0)));
assert.deepEqual(JSON.parse(JSON.stringify(now.B.profiles)),JSON.parse(JSON.stringify(old.B.profiles)));
let total=0;const digest=crypto.createHash('sha256');
for(const {id} of old.B.profiles)for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let action=0;action<3;action++)for(let f=0;f<(action===0?6:1);f++)for(const detached of id==='village'||id==='12'?[false,true]:[false]){
 const a=old.B.sprite(id,phase,d,f,action,detached),b=now.B.sprite(id,phase,d,f,action,detached),ha=hash(a),hb=hash(b);
 assert.equal(ha,hb,`${id}:${phase}:${d}:${f}:${action}:${detached}`);digest.update(ha);total++;
 assert.equal(now.B.cacheSize(),old.B.cacheSize());
 assert.equal(now.decodes(),old.decodes());
}
assert(now.B.cacheSize()<=now.B.MAX_CACHE);
const chunkSizes=manifest.assets.flatMap(a=>a.files).map(f=>f.bytes);
assert(chunkSizes.every(n=>n<4*1024*1024));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'boss-split-test-'));
try{
 fs.mkdirSync(path.join(tmp,'scripts'));fs.mkdirSync(path.join(tmp,'src'));
 for(const name of ['split-boss-art.cjs','boss-raster-source.cjs'])fs.copyFileSync(path.join(root,'scripts',name),path.join(tmp,'scripts',name));
 const synthetic='const BossArtV2=(()=>{\n const giantRaster='+JSON.stringify(Array.from({length:11},()=>['A'.repeat(1024), 'A'.repeat(420000)]))+';\n return giantRaster.length;\n})();\n';
 fs.writeFileSync(path.join(tmp,'src/boss-art-v2.js'),synthetic);
 fs.writeFileSync(path.join(tmp,'index.html'),'<script src="src/boss-art-v2.js?v=old"></script>\n');
 const run=(...args)=>execFileSync(process.execPath,[path.join(tmp,'scripts/split-boss-art.cjs'),...args]);
 run();
 const tfile=path.join(tmp,'src/boss-art-v2.js'),tm=manifestFor(tfile).manifest;
 assert(tm.assets[0].files.length===2);assert.equal(vm.runInNewContext(readBossArtSource(tfile)+';BossArtV2'),11);
 assert.equal(joinBossArtSource(tfile),synthetic);
 const snapshot=JSON.stringify(tm);run();assert.equal(JSON.stringify(manifestFor(tfile).manifest),snapshot);
 fs.writeFileSync(path.join(tmp,'raw.js'),synthetic);run('--source',path.join(tmp,'raw.js'));
 assert.equal(JSON.stringify(manifestFor(tfile).manifest),snapshot);assert.equal(joinBossArtSource(tfile),synthetic);
 // Re-import a smaller mono source and remove only stale managed chunks.
 const smaller=synthetic.replace(JSON.stringify(Array.from({length:11},()=>['A'.repeat(1024),'A'.repeat(420000)])),JSON.stringify([['AAAA','BBBB']]));
 fs.writeFileSync(path.join(tmp,'raw.js'),smaller);run('--source',path.join(tmp,'raw.js'));assert.equal(manifestFor(tfile).manifest.assets[0].files.length,1);
 assert.equal(fs.readdirSync(path.join(tmp,'src/boss-raster')).length,1);assert.equal(joinBossArtSource(tfile),smaller);
 const regional=smaller.replaceAll("giantRaster","ancientCaveGuardianRaster").replace(" return ancientCaveGuardianRaster.length;"," function ensureRegion(){} function registerRegion(){} return ancientCaveGuardianRaster.length;");
 const oldRegional=smaller.replaceAll("giantRaster","ancientCaveGuardianRaster");
 fs.writeFileSync(path.join(tmp,"raw.js"),oldRegional);run("--source",path.join(tmp,"raw.js"));
 assert.doesNotMatch(fs.readFileSync(path.join(tmp,"index.html"),"utf8"),/application\/grimborn-guardian/);
 fs.writeFileSync(path.join(tmp,"raw.js"),regional);run("--source",path.join(tmp,"raw.js"));
 let tagText=fs.readFileSync(path.join(tmp,"index.html"),"utf8");assert.match(tagText,/type="application\/grimborn-guardian" data-region-id="1" src="src\/boss-raster\/ancientCaveGuardianRaster-000.js/);
 run("--source",path.join(tmp,"raw.js"));assert.equal(fs.readFileSync(path.join(tmp,"index.html"),"utf8"),tagText);

}finally{fs.rmSync(tmp,{recursive:true,force:true});}
console.log(JSON.stringify({profiles:now.B.profiles.length,exactPoses:total,pixelDigest:digest.digest('hex'),decodes:now.decodes(),cache:now.B.cacheSize(),chunks:chunkSizes,byteExactRejoin:true,legacyHelper:true,syntheticOversizeSplit:true,staleCleanup:true},null,2));
