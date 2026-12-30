const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),ctx=vm.createContext({document:{createElement:()=>createCanvas(128,128)},atob,Uint8ClampedArray,Uint8Array,Math,Map,WeakMap,Number,Object,Set,console});ctx.window=ctx;
for(const f of ['scripts/vendor/fflate-0.8.2.umd.js','src/charcoal-legionary-art.js','src/siege-crossbow-art.js','src/ash-smith-art.js','src/cinder-banner-art.js','src/late-species-art-data.js','src/late-species-art.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
vm.runInContext('globalThis.compact=[CharcoalLegionaryArt,SiegeCrossbowArt,AshSmithArt,CinderBannerArt,LateSpeciesArt,LateSpeciesArt]',ctx);
const hash=c=>crypto.createHash('sha256').update(c.getContext('2d').getImageData(0,0,c.width,c.height).data).digest('hex');
(async()=>{let total=0,logical=0;
for(const [i,t] of [25,26,27,28,47,48].entries()){
 const N=t<47?112:128,prefix=t<47?`fort${t}-compact-native112`:`late${t}-compact-native128`,source=await loadImage(path.join(root,'art/source-raster',prefix+'-atlas.png')),manifest=JSON.parse(fs.readFileSync(path.join(root,'art/source-raster',prefix+'-manifest.json'))),art=ctx.compact[i],seen=new Set(),cols=t<47?8:4;
 function check(d,f,a){const k=t<47?art.slot(d,f,a):f*4+d,actual=t<47?art.sprite(d,f,a):art.sprite(t,d,f),reference=createCanvas(N,N),g=reference.getContext('2d');g.drawImage(source,(k%cols)*N,Math.floor(k/cols)*N,N,N,0,0,N,N);
  assert.equal(actual.width,N);assert.equal(actual.height,N);assert.equal(hash(actual),hash(reference));if(t<47)assert.equal(art.sourceDigest(k),manifest[k].sha256);assert(manifest[k].opaqueRatio>.75);assert(manifest[k].bbox[0]>0&&manifest[k].bbox[2]<N);assert(manifest[k].bbox[3]>=(t<47?101:120)&&manifest[k].bbox[3]<=(t<47?103:122));seen.add(hash(actual));logical++;
 }
 for(let d=0;d<4;d++)if(t<47){for(let f=0;f<6;f++)for(let a=0;a<3;a++)check(d,f,a);}else for(let f=0;f<4;f++)check(d,f,0);
 assert.equal(seen.size,t<47?32:16);total+=seen.size;
}
assert.equal(total,160);assert.equal(logical,320);console.log('PASS 160 independent original native compact Fortress poses, 320 actual native directional states, exact alpha/hash/size/floor anchors');
})().catch(e=>{console.error(e);process.exit(1)});
