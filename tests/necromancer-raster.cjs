const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..'),ctx=vm.createContext({window:{},document:{createElement:()=>createCanvas(80,80)},atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(fs.readFileSync(path.join(root,'src/hero-art-v2.js'),'utf8'),ctx);
const art=ctx.window.HeroArtV2,data=c=>c.getContext('2d').getImageData(0,0,80,80).data,hash=c=>crypto.createHash('sha256').update(data(c)).digest('hex');
(async()=>{const atlas=await loadImage(path.join(root,'art/source-raster/necromancer-renderer-atlas.png'));assert.equal(atlas.width,800);assert.equal(atlas.height,320);
let n=0;
for(let d=0;d<4;d++){for(let f=0;f<6;f++)for(let a=-1;a<=4;a++){
const actual=art.sprite(1,d,f,a),reference=createCanvas(80,80),slot=a<0||a===4?f:a+6;
reference.getContext('2d').drawImage(atlas,slot*80,d*80,80,80,0,0,80,80);assert.equal(hash(actual),hash(reference));let count=0;const px=data(actual);
for(let i=0;i<px.length;i+=4){if(px[i+3]){count++;assert.equal(px[i+3],255);}else assert(!(px[i]||px[i+1]||px[i+2]));}assert(count>500);n++;}
assert.equal(new Set(Array.from({length:6},(_,f)=>hash(art.sprite(1,d,f,-1)))).size,6);
assert.equal(new Set(Array.from({length:4},(_,a)=>hash(art.sprite(1,d,0,a)))).size,4);}
console.log('PASS '+n+' native Necromancer states match source raster; six walk and four distinct attack states per direction, clean binary alpha');
})().catch(e=>{console.error(e);process.exit(1)});
