const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..'),ctx=vm.createContext({window:{},document:{createElement:()=>createCanvas(80,80)},atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.mob=MobArtV2;',ctx);
const art=ctx.mob,data=c=>c.getContext('2d').getImageData(0,0,80,80).data,hash=c=>crypto.createHash('sha256').update(data(c)).digest('hex');
(async()=>{const atlas=await loadImage(path.join(root,'art/source-raster/cave18-atlas.png')),walk=[0,4,5,0,1,2],strike=[6,6,6,6,7,7];assert.equal(atlas.width,640);assert.equal(atlas.height,320);assert.equal(art.displaySize(18),44);
let n=0;
for(let d=0;d<4;d++){const distinct=new Set();for(let f=0;f<6;f++)for(let a=0;a<3;a++){
 const actual=art.sprite(18,d,f,a),reference=createCanvas(80,80),g=reference.getContext('2d'),slot=a===1?3:a===2?strike[f]:walk[f];
 g.drawImage(atlas,slot*80,d*80,80,80,0,0,80,80);assert.equal(hash(actual),hash(reference));assert.equal(actual.width,80);assert.equal(actual.height,80);let count=0;const px=data(actual);
 for(let y=0;y<80;y++)for(let x=0;x<80;x++){const i=(y*80+x)*4;if(px[i+3]){count++;assert.equal(px[i+3],255);assert(x>0&&x<79&&y>0&&y<79);}else assert(!(px[i]||px[i+1]||px[i+2]));}
 assert(count>250);if(a===0)distinct.add(hash(actual));n++;}
 assert.equal(distinct.size,d===0?4:5);assert.notEqual(hash(art.sprite(18,d,0,0)),hash(art.sprite(18,d,0,1)));assert.notEqual(hash(art.sprite(18,d,0,1)),hash(art.sprite(18,d,0,2)));assert.notEqual(hash(art.sprite(18,d,0,2)),hash(art.sprite(18,d,5,2)));
}
console.log('PASS '+n+' native source atlas pixel-identical states, four directions, four or five independent walk poses and true windup/strike/recovery; fully transparent border, no clipping, same 44px gameplay');
})().catch(e=>{console.error(e);process.exit(1)});
