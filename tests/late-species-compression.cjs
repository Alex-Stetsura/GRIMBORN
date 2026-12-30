const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),zlib=require('node:zlib'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');const root=path.join(__dirname,'..'),N=128;
const ctx=vm.createContext({document:{createElement:()=>createCanvas(N,N)},atob,Uint8ClampedArray,Uint8Array,Math,Map,WeakMap,Number,Object,Set});ctx.window=ctx;
vm.runInContext(fs.readFileSync(path.join(root,'scripts/vendor/fflate-0.8.2.umd.js'),'utf8'),ctx);for(const f of ['late-species-art-data.js','late-species-art.js'])vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8'),ctx);
const art=vm.runInContext('LateSpeciesArt',ctx),data=vm.runInContext('LateSpeciesArtData',ctx),expected=JSON.parse(fs.readFileSync(path.join(__dirname,'late-species-span-sha256.json'),'utf8')),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),pixels=c=>c.getContext('2d').getImageData(0,0,N,N).data;
let frames=0,rawBytes=0,compressedBytes=0;const cold=art.sprite(45,0,0),start=Date.now();assert.equal(art.cacheSize(),1);assert.equal(art.sprite(45,0,0),cold);
for(const [id,spans] of Object.entries(data))for(const [index,s] of spans.entries()){
 assert(s.startsWith('~'));const packed=Buffer.from(s.slice(1),'base64'),raw=zlib.inflateSync(packed);assert.equal(sha(raw),expected[id][index],`${id}/${index}: raw span SHA parity to pre-compression original`);rawBytes+=raw.length;compressedBytes+=packed.length;
 const browserInflated=vm.runInContext(`window.fflate.unzlibSync(Uint8Array.from(atob(${JSON.stringify(s.slice(1))}),ch=>ch.charCodeAt(0)))`,ctx);assert.equal(sha(browserInflated),sha(raw));
 // Independent pre-compression reference decoder exactly reproduces original
 // putImageData bytes. Compare native raster RGBA after browser-style decode.
 const c=createCanvas(N,N),g=c.getContext('2d'),im=g.createImageData(N,N);let k=0;
 while(k<raw.length){const first=raw.readUInt16LE(k),n=raw.readUInt16LE(k+2);k+=4;for(let i=0;i<n*4;i++)im.data[first*4+i]=raw[k++];}g.putImageData(im,0,0);
 const live=art.sprite(Number(id),index%4,Math.floor(index/4));assert.equal(sha(pixels(live)),sha(pixels(c)),`${id}/${index}: exact native RGBA`);assert(art.cacheSize()<=64);frames++;
}
assert.equal(frames,161);assert.equal(art.cacheSize(),64);const warm=art.sprite(54,0,0);assert.equal(art.sprite(54,0,0),warm);const evicted=art.sprite(45,0,0);assert.notEqual(evicted,cold);assert.equal(sha(pixels(evicted)),sha(pixels(cold)));assert.equal(art.cacheSize(),64);
console.log(`PASS ${frames} formerly raw spans exact SHA256 and native RGBA, fflate vs zlib; bounded LRU 64 with cold/warm/eviction parity; ${rawBytes} → ${compressedBytes} raw bytes (${(100-100*compressedBytes/rawBytes).toFixed(1)}% reduction), native decode audit ${Date.now()-start}ms`);
