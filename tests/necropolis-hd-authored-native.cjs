// Production native pose proof: these are authored 224px source cells,
// not an analytic doubled legacy test fixture. Compare decoded lossless RGBA
// to the same native Canvas premultiplication round trip as source encoding.
const {readBossArtSource,loadChunks}=require('../scripts/boss-raster-source.cjs');
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),N=224,source=path.join(root,'src/boss-art-v2.js'),ctx2=createCanvas(450,450).getContext('2d');
const ctx=vm.createContext({c:ctx2,document:{createElement:()=>createCanvas(112,112)},p:{x:200,y:300},anim:0,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(readBossArtSource(source)+';globalThis.B=BossArtV2;',ctx);
const B=ctx.B,raw=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(raw(cv)).digest('hex');
(async()=>{
 A.equal(B.sourceSize('necropolis'),224);A.equal(B.SIZE,112);const hashes=new Set();let checks=0,poses=0;
 for(let p=1;p<=3;p++){
  const atlas=await loadImage(path.join(root,'art/source-raster/necropolis-guardian-native224-atlas','phase-'+p+'.png'));A.equal(atlas.width,1792);A.equal(atlas.height,896);
  for(let d=0;d<4;d++)for(let f=0;f<8;f++){
   const ref=createCanvas(N,N),g=ref.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(atlas,f*N,d*N,N,N,0,0,N,N);
   // Exact native data path: encoder reads native RGBA; decoder writes it.
   g.putImageData(g.getImageData(0,0,N,N),0,0);
   const cv=B.sprite('necropolis',p,d,f<6?f:0,f<6?0:f===6?1:2),h=hash(cv);
   A.equal(cv.width,N);A.equal(cv.height,N);A.equal(h,hash(ref),`phase ${p} dir ${d} slot ${f}`);A(!hashes.has(h),'duplicate production pose');hashes.add(h);
   let count=0,solid=0;const px=raw(cv);for(let i=3;i<px.length;i+=4){if(px[i]>16)count++;if(px[i]>=224)solid++;}A(count>8900&&solid/count>=.9);A(B.necropolisHighCacheSize()<=24);poses++;
   if(f>=6)for(let i=0;i<6;i++)A.equal(B.sprite('necropolis',p,d,i,f===6?1:2),cv);
  }
  for(let d=0;d<4;d++)for(const action of [0,1,2]){
   const ang=[Math.PI/2,0,-Math.PI/2,Math.PI][d];ctx.p={x:200+Math.cos(ang)*100,y:250+Math.sin(ang)*100};const e={big:true,type:33,finalGuardian:true,guardianId:'necropolis',guardianMap:6,phase:p,x:200,y:250,specialAngle:ang,warn:action===1?.4:0,specialActive:action===2?.5:0};const snap=JSON.stringify(e);
   A(B.draw(e,e.x,e.y));A.equal(JSON.stringify(e),snap);const q=B.deathSnapshot(e);A.equal(q.dir,d);A.equal(q.phase,p);A.equal(q.action,action);A.equal(q.size,116);A.equal(B.labelHeight(e),118);A.equal(B.spriteForSnapshot(q).width,N);B.death({...e,bossVisual:q},.25,e.x,e.y);checks++;
  }
 }
 A.equal(hashes.size,96);A.equal(poses,96);A.equal(B.necropolisHighCacheSize(),24);
 const pack=loadChunks(source,fs.readFileSync(source,'utf8')).find(a=>a.name==='ancientNecropolisGuardianRaster');A.equal(pack.frames.length,96);A(pack.sources.length>=2&&pack.sources.length<=4&&pack.sources.every(x=>Buffer.byteLength(x)<=4*1024*1024));console.log(JSON.stringify({poses,unique:hashes.size,actualPoseLocks:checks,cache:B.necropolisHighCacheSize(),chunks:pack.sources.map(x=>Buffer.byteLength(x)),logicalSize:116,sourceSize:N},null,2));
})().catch(err=>{console.error(err);process.exit(1)});
