const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),zlib=require('node:zlib'),vm=require('node:vm'),{createCanvas,Image,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),old=fs.readFileSync;
const {inlineDocument}=require(path.join(root,'scripts/inline-preview.cjs')),{packDocument,partition}=require(path.join(root,'scripts/portable-modules.cjs'));
const before=JSON.parse(old(path.join(root,'play-parts/manifest.json'),'utf8'));
const git=require('node:child_process');const edits=git.execFileSync('git',['-C',root,'diff','--name-only','HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean),exact=new Map(edits.map(f=>[path.join(root,f),git.execFileSync('git',['-C',root,'show','HEAD:'+f],{maxBuffer:128*1024*1024})]));
fs.readFileSync=function(file,...args){if(typeof file==='string'&&['ui.js','hero-profiles.js','challenges.js','morbius-trail.js'].some(n=>file===path.join(root,'src',n)))return old.call(fs,path.join(candidate,path.basename(file)),...args);if(exact.has(file)){const b=exact.get(file);return args[0]==='utf8'?b.toString('utf8'):b;}return old.call(fs,file,...args)};
const html=inlineDocument(root);fs.readFileSync=old;
assert(!/<script\b[^>]*\bsrc=/i.test(html));assert(!/<script\s+type="application\/grimborn-/i.test(html));
const targets=['m:src/ui.js','m:src/hero-profiles.js','m:src/challenges.js','m:src/morbius-trail.js'].sort(),chunks=new Map();
const manifest=packDocument(html,(name,source)=>{for(const m of source.matchAll(/globalThis\.__grimbornChunks\["([^"]+)"\]="([^"]+)";/g))if(targets.some(t=>m[1].startsWith(t+"@")))chunks.set(m[1],m[2]);});
const oldSegments=new Map(before.segments.map(s=>[s.key,s.sha256])),changed=manifest.segments.filter(s=>oldSegments.get(s.key)!==s.sha256);assert.deepEqual(changed.map(s=>s.key).sort(),targets);
const v=vm.createContext({Uint8Array,Uint16Array,Uint32Array,Int32Array,ArrayBuffer,TextDecoder,TextEncoder});vm.runInContext(old(path.join(root,'scripts/vendor/fflate-0.8.2.umd.js'),'utf8'),v);
const parts=partition(html);for(const targetSegment of changed){const encoded=targetSegment.chunks.map(k=>chunks.get(k)).join('');assert.equal(sha(encoded),targetSegment.payloadSha256);const body=zlib.gunzipSync(Buffer.from(encoded,'base64'));assert.equal(sha(body),targetSegment.sha256);assert.equal(body.toString(),parts.find(s=>s.key===targetSegment.key).text);assert.equal(v.fflate.strFromU8(v.fflate.gunzipSync(Buffer.from(encoded,'base64'))),body.toString());}
const oldFiles=new Map(before.files.map(s=>[s.name,s.sha256])),changedFiles=manifest.files.filter(s=>oldFiles.get(s.name)!==s.sha256).map(s=>s.name);assert(manifest.files.every(x=>x.bytes<4*1024*1024));
console.log(JSON.stringify({inlineBytes:manifest.decodedBytes,extraBytes:manifest.decodedBytes-before.decodedBytes,changedSegments:changed.map(s=>s.key),changedFiles,allOtherSegmentsExact:true}));
if(global.gc)global.gc();
// Actual offline document runtime, no local script resolver, real native
// late story-stage render exact to the candidate source-mode proof.
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=old(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');","const html=inlineHtml;").replace("run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);","if(src)throw Error('Offline document attempted source fetch');run(match[2]);");
const load=new Function('require','__dirname','createCanvas','InlineImage','inlineHtml',h+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,html);
const hash=cv=>sha(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data);


(async()=>{
 const a=load(root,[390,844,3],{});await Promise.all(decode);
 assert(a.run('Array.from({length:10},(_,i)=>HeroMotion.readyHero(i)).every(Boolean)&&Array.from({length:8},(_,i)=>CampaignMapLoad.ready(i)).every(Boolean)'));
 a.run('enterOpening();heroSelect()');const h=a.get('panel').innerHTML;
 assert.equal((h.match(/class="hero-card /g)||[]).length,10);assert(h.includes('первых трёх землях: обычный забег до появления Хранителя'));
 a.run('main();openChallenges()');assert(a.get('panel').innerHTML.includes('В обычном забеге на «Кошмаре»'));
 const profile=JSON.parse(old(process.argv[5],'utf8')).results[0].storedAfterPurchase;
 const b=load(root,[844,390,3],profile);await Promise.all(decode);b.run('enterOpening();selectDifficulty(2);startNormalRun(false);update(1/60)');
 assert(b.run('MorbiusTrail.atlasPoints().length===20&&trialMapMarker()?.symbol==="?"'));
 b.run('time=1800;spawnFinalGuardian();pause();worldMap()');
 assert(b.run('guardianRun.spawned&&MorbiusTrail.atlasPoints().length===0&&trialMapMarker()===null'));
 assert(b.get('panel').innerHTML.includes('Обитель Обетов недоступна после появления Хранителя.')&&b.get('panel').innerHTML.includes('След крови нельзя завершить после появления Хранителя.'));
 const report={inlineBytes:manifest.decodedBytes,extraBytes:manifest.decodedBytes-before.decodedBytes,changedSegments:changed.map(s=>s.key),changedFiles,targetSHA:changed.map(s=>s.sha256),inlineSHA:manifest.inlineSha256,allOtherSegmentsExact:true,offlineFreshRosterAndTrialCue:true,offlineActualPurchasedAtlasCutoff:true,offlineExternalFetches:0};
 fs.writeFileSync(path.join(out,'portable-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exit(1)});
