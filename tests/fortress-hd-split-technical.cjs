// Technical-only synthetic fixture. Never install as game art. Separate
// process so all original HD canvases are not retained during offline packing.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);A(before);
const {joinBossArtSource}=require('../scripts/boss-raster-source.cjs'),source=joinBossArtSource(path.join(before,'src/boss-art-v2.js'));
const TAG=Buffer.from('GBFORT224v1').toString('base64'),frames=Array.from({length:96},(_,i)=>{const span=Buffer.alloc(4+20000*4);span.writeUInt16LE(i,0);span.writeUInt16LE(20000,2);for(let n=4;n<span.length;n+=4)span.set([i,n%255,60,255],n);return [TAG,span.toString('base64')];});
const actual=n=>new RegExp('const ancient'+n+'GuardianRaster=\\[\\[.*\\]\\];').exec(source)[0];
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gb-hd-fortress-fixture-'));
try{
 fs.mkdirSync(path.join(temp,'src'));fs.mkdirSync(path.join(temp,'scripts'));for(const n of ['split-boss-art','boss-raster-source','inline-preview'])fs.copyFileSync(path.join(root,'scripts',n+'.cjs'),path.join(temp,'scripts',n+'.cjs'));
 const core='const BossArtV2=(()=>{\n'+actual('Forest')+'\n'+actual('Cave')+'\n'+actual('Swamp')+'\nconst ancientFortressGuardianRaster='+JSON.stringify(frames)+';\nfunction ensureRegion(){} function registerRegion(){}\nreturn ancientFortressGuardianRaster.length;\n})();\n';
 fs.writeFileSync(path.join(temp,'src/boss-art-v2.js'),core);fs.writeFileSync(path.join(temp,'index.html'),'<script src="src/boss-art-v2.js?v=old"></script>\n');execFileSync(process.execPath,[path.join(temp,'scripts/split-boss-art.cjs')]);const file=path.join(temp,'src/boss-art-v2.js'),api=require(path.join(temp,'scripts/boss-raster-source.cjs')),manifest=api.manifestFor(file).manifest,fort=manifest.assets.find(a=>a.name==='ancientFortressGuardianRaster');
 A(fort.files.length>=2&&fort.files.length<=4);A(fort.files.every(f=>f.bytes<=4*1024*1024));A.equal(api.joinBossArtSource(file),core);
 const index=fs.readFileSync(path.join(temp,'index.html'),'utf8');for(const id of [0,1,3,4])A([...index.matchAll(new RegExp('data-region-id="'+id+'" data-region-part="\\d+"','g'))].length>=2);
 const {inlineDocument}=require(path.join(temp,'scripts/inline-preview.cjs')),html=inlineDocument(temp),ctx=vm.createContext({});for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);A.equal(vm.runInContext('BossArtV2',ctx),96);
 console.log('PASS offline exact round-trip',fort.files.length,'Fortress chunks; Forest/Cave/Swamp actual tags retained, synthetic source never installed');
}finally{fs.rmSync(temp,{recursive:true,force:true});}
