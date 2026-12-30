/* Native source/decode isolation, eager thumbnail, bounded cache, and actual
   world-render proof. Uses exact published parent tree; not a mobile FPS test. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),A=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]),out=process.argv[3]&&path.resolve(process.argv[3]);if(out)fs.mkdirSync(out,{recursive:true});
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8');
function loadNative(dir){
 // Straight RGBA canvas preserves unpremultiplied values exactly. Native
 // actual drawing is exercised separately against source PNG by the existing
 // arachnid-stylized-motion regression and actual world screenshots below.
 const create=()=>{let px;return {width:160,height:160,getContext(){return {createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(im){px=im.data},getImageData(){return {data:px}}}}}};
 const c=vm.createContext({document:{createElement:create},atob,console,performance:{now:()=>0}});c.window=c;c.globalThis=c;
 const run=f=>vm.runInContext(read(dir,f),c);run('scripts/vendor/fflate-0.8.2.umd.js');run('src/hero-motion-art.js');run('src/hero-motion-thumbnails.js');
 return {api:c.HeroMotion,load(id){const names={1:'necromancer',2:'huntress',3:'morbius',4:'berserker',5:'knight',6:'witch',7:'malkar',9:'herald',80:'arachnid-0',81:'arachnid-1',82:'arachnid-2',83:'arachnid-3',90:'morbius-bat'};if(names[id])run('src/hero-motion-data-'+names[id]+'.js')}};
}
const old=loadNative(before),now=loadNative(root),pixels=cv=>cv.getContext('2d').getImageData(0,0,160,160).data,hash=cv=>sha(pixels(cv));
const thumbs=[];for(let i=0;i<10;i++){A.equal(now.api.readyHero(i),i===0);const a=hash(old.api.thumbnail(i)),b=hash(now.api.thumbnail(i));if(i===8)A.notEqual(a,b);else A.equal(a,b);thumbs.push(b);}
for(const id of [1,2,3,4,5,6,7,9,80,81,82,83,90]){old.load(id);now.load(id);}
for(let i=0;i<10;i++){A(now.api.readyHero(i));A.equal(hash(now.api.thumbnail(i)),thumbs[i]);}
let unchanged=0;for(const id of [0,1,2,3,4,5,6,7,9,90])for(let d=0;d<(id===90?1:4);d++)for(let f=0;f<(id===90?6:18);f++){A.equal(hash(old.api.action(id,d,f)),hash(now.api.action(id,d,f)));unchanged++;}
const provenance=JSON.parse(read(root,'art/source-raster/arachnid-a-provenance.json')),seen=new Set();let changed=0,minOpaque=1;
for(const form of provenance.forms){const id=79+form.form,n=form.count/4,bytes=fs.statSync(path.join(root,'src/hero-motion-data-arachnid-'+(form.form-1)+'.js')).size;A(bytes<4*1024*1024);A.equal(bytes,form.packBytes);
 for(const c of form.frames){const cv=now.api.action(id,c.dir,c.slot),a=pixels(cv),h=sha(a);A.equal(h,c.canonicalRGBA);A(!seen.has(h));seen.add(h);A.notEqual(h,hash(old.api.action(id,c.dir,c.slot)));let opaque=0,all=0,foot=0;for(let j=3;j<a.length;j+=4){if(a[j])all++;if(a[j]===255)opaque++;if(a[j]>=128)foot=Math.max(foot,Math.floor(j/640));}A.equal(foot,c.anchor);A(opaque/all>.7);minOpaque=Math.min(minOpaque,opaque/all);changed++;}
 A(now.api.cacheSize()<=84);
}
A.equal(changed,336);A.equal(unchanged,654);A.equal(sha(fs.readFileSync(path.join(root,'art/hero-portfolios/8.webp'))),sha(fs.readFileSync(path.join(before,'art/hero-portfolios/8.webp'))));
console.log('PASS',changed,'new native lossless exact RGBA SHA,',unchanged,'other hero/bat cells exact, 10 eager thumbnails exact after load, 4 compressed chunks <4MiB, original portrait unchanged, 84 frame cache. Min solid ratio',minOpaque);
const raw=read(root,'tests/regression.cjs').split('function menuTest(app)')[0];const harness=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(viewport[0],viewport[1]);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',harness+';return load;')(require,__dirname),rows=[];
for(const [w,h] of [[390,844],[844,390]])for(const [label,dir] of [['before',before],['after',root]]){
 const app=load(dir,[w,h]),r=app.run;app.resetSeed();r('main();hero=8;map=0;level=0;start();gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();p.need=1e9;p.cool=999;spawnCD=nextBoss=9999;enemies=[];p.dx=0;p.dy=1;mx=my=0;keys={};AnimationState.updateMovement();');
 const g=app.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),bodies=[];g.drawImage=function(s,...args){if(args.length===4&&s?.width===160&&s?.height===160&&s?.getContext)bodies.push({img:s,alpha:g.globalAlpha,dim:args[2]});return draw(s,...args);};
 for(const [f,t] of [0,90,270,600].entries()){
  r(`time=${t};Archanit.update(0);anim=0;AnimationState.updateMovement()`);A.equal(r('Archanit.stage(p)'),f);const size=r('Archanit.size(p)');bodies.length=0;r('render()');const expected=r(`HeroMotion.action(${80+f},AnimationState.direction,0)`);A(bodies.some(v=>v.img===expected&&v.alpha===1&&v.dim===size));A.equal(app.nativeGame.width,w);A.equal(app.nativeGame.height,h);if(out)fs.writeFileSync(path.join(out,`${label}-${w}x${h}-form${f+1}.png`),app.nativeGame.toBuffer('image/png'));
  rows.push({build:label,viewport:[w,h],form:f+1,time:t,drawSize:size,bodyAlpha:1,bodyPixelHash:sha(expected.getContext('2d').getImageData(0,0,160,160).data)});
 }
}
for(let i=0;i<rows.length;i+=8)for(let f=0;f<4;f++){A.equal(rows[i+f].drawSize,rows[i+f+4].drawSize);A.notEqual(rows[i+f].bodyPixelHash,rows[i+f+4].bodyPixelHash);}
if(out)fs.writeFileSync(path.join(out,'native-report.json'),JSON.stringify({changed,unchanged,minOpaque,decodedCacheLimit:84,rows},null,2));
console.log('PASS',rows.length,'actual native canvas full world render states (390×844,844×390); unchanged display sizes all four forms, opacity 1, new source pose actually drawn.');
