// Real renderer dispatcher, queued one-job idle prewarm, and bounded cache.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
let jobs=[],puts={};
function surface(w,h){const cv=createCanvas(w,h),g=cv.getContext('2d'),put=g.putImageData.bind(g);g.putImageData=function(a,...rest){const k=a.width+'x'+a.height;puts[k]=(puts[k]||0)+1;return put(a,...rest)};return cv;}
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=surface(390,844);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?surface(80,80):el('new')").replace('ctx.atob=atob;','ctx.atob=atob;ctx.requestIdleCallback=fn=>jobs.push(fn);');
const load=new Function('require','__dirname','surface','jobs',h+';return load;')(require,__dirname,surface,jobs);
const a=load(root,[390,844]),r=a.run;
function drain(){let n=0;while(jobs.length&&n<500){jobs.shift()({didTimeout:true,timeRemaining:()=>10});n++;A(jobs.length<=2,'one scheduled job per generation');}return n;}
// Fake eligibility only for native test roster selection; load exact actual art.
r('main();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true}');drain();
const authored=[];for(let id=0;id<10;id++)if(r(`window.HeroMotion?.has(${id})===true`))authored.push(id);
for(let id=0;id<10;id++){
 r(`heroSelect();selectHero(${id});main()`);puts={};a.resetSeed();const n=drain();const warmed=JSON.stringify(puts),rng=r('Math.random()');a.resetSeed();A.equal(rng,r('Math.random()'),'prewarm never consumes RNG '+id);
 const dims=r(`(()=>{const q=[];for(let d=0;d<4;d++)for(let f=0;f<6;f++){const s=GraphicsPacks.heroSprite(${id},d,f,-1);q.push([s.width,s.height]);}return JSON.stringify(q)})()`);A.equal(JSON.stringify(puts),warmed,'selected live walk frames already decoded '+id);
 if(authored.includes(id)){A(JSON.parse(dims).every(q=>q[0]===160&&q[1]===160));A(r('HeroMotion.cacheSize()<=84'));}
 console.log('PASS selected actual body dispatcher',id,authored.includes(id)?'authored':'fallback',n,'idle jobs',dims.slice(0,40));
}
// Changing selection invalidates old generation; cancel any queued work once
// the battle actually starts. No menu warm jobs run in active combat.
r('heroSelect();selectHero(0);main();heroSelect();selectHero(1);main();start();');puts={};drain();A.deepEqual(puts,{});A(r('state==="play"'));A(r('HeroMotion.cacheSize()<=84'));
console.log('PASS rapid hero change and immediate play cancel pending old jobs; bounded cache, no RNG or runtime decode waste.');
// The identical high-resolution ground chunks are prepared one at a time
// around the native starting point. The first draw hits the same cache.
r(`main();map=0;gameSettings.graphics='high';resetArtDensity();clearTerrainCache();var __warmJobs=terrainWarmJobs(0);`);const wanted=r('__warmJobs.length');A(wanted>0);puts={};a.resetSeed();r('__warmJobs.forEach(job=>job())');A.equal(puts['256x256'],wanted);const warmRng=r('Math.random()');a.resetSeed();A.equal(warmRng,r('Math.random()'));r(`const __start=LocationGeometry.free(0,0,0,12);p.x=__start.x;p.y=__start.y;drawTerrain()`);A.equal(puts['256x256'],wanted,'first actual terrain draw uses all prewarmed native tiles');console.log('PASS',wanted,'high density original start tiles warmed without RNG; first draw has zero cold tiles');
