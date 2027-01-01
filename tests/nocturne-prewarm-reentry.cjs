/* Native, controlled cache-eviction audit. Existing idle prewarm should run on
   return from a real start, not repeatedly decode on redundant menu renders.
   Timings describe Node/native Canvas only, not a physical phone or FPS. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas'),{performance}=require('node:perf_hooks');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv.includes('--baseline-observe');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
let jobs=[],puts={};
function surface(w,h){const cv=createCanvas(w,h),g=cv.getContext('2d'),put=g.putImageData.bind(g);g.putImageData=function(a,...rest){const k=a.width+'x'+a.height;puts[k]=(puts[k]||0)+1;return put(a,...rest)};return cv;}
let h=raw.replace('let capture=false;',"let capture=false;const nativeGame=surface(390,844);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?surface(80,80):el('new')").replace('ctx.atob=atob;','ctx.atob=atob;ctx.requestIdleCallback=fn=>jobs.push(fn);');
const a=new Function('require','__dirname','surface','jobs',h+';return load;')(require,__dirname,surface,jobs)(root,[390,844]),r=a.run;
function drain(){let n=0;while(jobs.length&&n<500){jobs.shift()({didTimeout:true,timeRemaining:()=>10});n++;A(jobs.length<=2,'one scheduled job per live generation');}A(!jobs.length);return n;}
function batch(fn){puts={};const t=performance.now(),n=fn();return {ms:+(performance.now()-t).toFixed(2),n,puts:{...puts}};}
const terrain=()=>r('c.clearRect(0,0,canvas.width,canvas.height);drawTerrain()');
const terrainHash=()=>crypto.createHash('sha256').update(r('c.getImageData(0,0,canvas.width,canvas.height).data')).digest('hex');
const record={viewportCSS:[390,844],internal:[r('W'),r('H')],artDensity:r('artDensity'),engine:'Node VM/native Canvas; no real phone FPS or browser timing'};
r('gameSettings.graphics="high";resetArtDensity();main()');const expected=r('terrainWarmJobs(0).length');A(expected>0);
record.initial= batch(drain);A.equal(record.initial.puts['256x256'],expected);
r('main()');record.sameMenu=batch(drain);A.equal(record.sameMenu.n,0);A.deepEqual(record.sameMenu.puts,{});
A.notEqual(r('start({cinematic:false})'),false);A.equal(r('state'),'play');record.initialTerrain=batch(terrain);A(!record.initialTerrain.puts['256x256']);const first=terrainHash();
// Controlled camera coordinates force >54 native tile creations and real LRU
// eviction. This isolates terrain-cache behaviour rather than gameplay input.
record.travel=batch(()=>r('for(const x of [1800,3600,5400,7200,9000,10800]){p.x=x;p.y=1500;drawTerrain()}'));A(record.travel.puts['256x256']>54);
r('main()');a.resetSeed();record.returnMenu=batch(drain);const rng=r('Math.random()');a.resetSeed();A.equal(rng,r('Math.random()'),'idle restoration never consumes RNG');
A.notEqual(r('start({cinematic:false})'),false);A.equal(r('state'),'play');record.returnTerrain=batch(terrain);const second=terrainHash();A.equal(second,first,'native spawn terrain pixels unchanged');record.exactSpawnHash=first;
if(baseline){A.equal(record.returnMenu.n,0);A.equal(record.returnTerrain.puts['256x256'],expected);console.log('BASELINE OBSERVED',JSON.stringify(record));process.exit(0);}
A(record.returnMenu.n>0);A.equal(record.returnMenu.puts['256x256'],expected,'same hero/map spawn atlas restored by existing idle work');A(!record.returnMenu.puts['160x160']&&!record.returnMenu.puts['80x80'],'cached hero and mobs not decoded again');A(!record.returnTerrain.puts['256x256'],'warm restart does not bake evicted spawn on first frame');
// Return immediately again, with all caches intact. Fresh generation may schedule
// lookups, but no real pixels should be decoded; repeated same menu stays quiet.
r('main()');record.returnCached=batch(drain);A.deepEqual(record.returnCached.puts,{});r('main()');record.sameMenuAgain=batch(drain);A.equal(record.sameMenuAgain.n,0);A.deepEqual(record.sameMenuAgain.puts,{});
// Exercise actual start while a hero menu has scheduled callbacks. A successful
// start invalidates the previous generation before any idle callback can run.
r('heroSelect();selectHero(2);main()');A(jobs.length>0);A.notEqual(r('start({cinematic:false})'),false);A.equal(r('state'),'play');record.cancelOnStart=batch(drain);A.deepEqual(record.cancelOnStart.puts,{});A(!jobs.length);
// Verify rapid return before the stale callback can run: only the
// new generation is permitted to warm, and cached terrain/mobs remain exact.
r('main()');A(jobs.length>0);r('start({cinematic:false})');r('main()');A(jobs.length>=2);record.rapidReentry=batch(drain);A(!record.rapidReentry.puts['256x256']);A(!record.rapidReentry.puts['80x80']);A(r('HeroMotion.cacheSize()<=84&&MobArtV2.cacheSize()<=288'));A.equal(r('state'),'menu');
console.log('PASS',JSON.stringify(record));
