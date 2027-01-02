/* The checked-in lossless sheet must be an exact deterministic derivative
   of the actual 24 native phase bodies. Packaging must include it. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const {build}=require(path.join(root,'scripts/build-guardian-dossier-portraits.cjs'));
(async()=>{const {webp,png,details}=await build(),file=fs.readFileSync(path.join(root,'art/guardian-dossier-portraits.webp')),man=JSON.parse(fs.readFileSync(path.join(root,'art/guardian-dossier-portraits-provenance.json'),'utf8'));
 A(file.equals(webp),'reproducible exact compressed atlas');A.deepEqual(details,man);A.equal(man.faces.length,24);A.equal(new Set(man.faces.map(f=>f.sourceSha256)).size,24);A.equal(man.atlasSha256,sha(file));A.equal(man.atlasBytes,file.length);
 const a=await sharp(png).ensureAlpha().raw().toBuffer(),b=await sharp(webp).ensureAlpha().raw().toBuffer();A.equal(a.length,864*576*4);A.equal(a.length,b.length);for(let i=0;i<a.length;i+=4){A.equal(a[i+3],b[i+3]);if(a[i+3])for(let j=0;j<3;j++)A.equal(a[i+j],b[i+j]);}
 const cells=[];for(let id=0;id<24;id++){const x0=(id%6)*144,y0=Math.floor(id/6)*144;let count=0;for(let y=0;y<144;y++)for(let x=0;x<144;x++){const alpha=b[((y0+y)*864+x0+x)*4+3];if(alpha){count++;A(x>0&&x<143&&y>0&&y<143,'no art spill between native UI cells');}}A.equal(count>0,man.faces.some(f=>f.id===id));cells.push(count)}
 const {inspectAppSource}=require(path.join(root,'scripts/inspect-app-source.cjs')),closure=inspectAppSource(root),asset=closure.files.find(f=>f.path==='art/guardian-dossier-portraits.webp');A.deepEqual(asset,{path:'art/guardian-dossier-portraits.webp',bytes:file.length,sha256:sha(file)});A(!closure.files.some(f=>f.path==='art/guardian-dossier-portraits-provenance.json'),'provenance is authoring only');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');A(html.includes(`art/guardian-dossier-portraits.webp?v=${sha(file).slice(0,8)}`));
 console.log('PASS',man.faces.length,'unique actual native sources; exact lossless visible RGBA, no atlas spill; canonical source closure includes exact asset:',asset);
})().catch(err=>{console.error(err);process.exit(1)});
