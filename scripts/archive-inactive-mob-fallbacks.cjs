/* Move obsolete eager 80px source arrays into reversible archival source.
 * Every target has a required independently authored lazy replacement in
 * RegionMobArt. The two still-live 80px late bodies (23,32) and all first-two
 * bodies are not moved. Before a region is ready the existing procedural
 * stub can serve a non-gameplay sprite lookup; it is invalidated on ready. */
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),file=path.join(root,'src/mob-art-v2.js'),archive=path.join(root,'art/source-raster/mob-legacy-inactive-archive.json'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const specs={
 village10Raster:'rasterVillage10',village11Raster:'rasterVillage11',
 swamp21Raster:'rasterSwamp21',swamp22Raster:'rasterSwamp22',swamp24Raster:'rasterSwamp24',
 fort25Raster:'rasterFort25',fort26Raster:'rasterFort26',fort27Raster:'rasterFort27',fort28Raster:'rasterFort28',
 cat29Raster:'rasterCat29',cat30Raster:'rasterCat30',cat31Raster:'rasterCat31',
 nec33Raster:'rasterNec33',nec34Raster:'rasterNec34',nec35Raster:'rasterNec35',nec36Raster:'rasterNec36',
 aby37Raster:'rasterAby37',aby38Raster:'rasterAby38',aby39Raster:'rasterAby39',aby40Raster:'rasterAby40'
};
const mark=(name)=>'const '+name+'=null; // archived inactive fallback; authored region is gated';
const sig=(fn)=>'function '+fn+'(g,dir,frame,action){';
const guard=(name)=>'\n  if(!'+name+')return false; // no inactive eager raster';
function restore(source,doc){
 let s=source;for(const [name,fn] of Object.entries(specs)){
  const item=doc.records[name];A(item&&item.sha256===sha(item.declaration));A(s.includes(mark(name)));s=s.replace(mark(name),item.declaration);
  A(s.includes(sig(fn)+guard(name)));s=s.replace(sig(fn)+guard(name),sig(fn));
 }A.equal(sha(s),doc.originalSHA256);return s;
}
if(process.argv[2]==='--restore'){
 const doc=JSON.parse(fs.readFileSync(archive,'utf8')),s=restore(fs.readFileSync(file,'utf8'),doc);
 if(!process.argv[3])throw Error('provide restore destination, do not overwrite runtime');fs.writeFileSync(path.resolve(process.argv[3]),s);console.log('PASS reconstructed exact original source');process.exit(0);
}
const original=fs.readFileSync(file,'utf8'),doc={format:1,originalSHA256:sha(original),originalBytes:Buffer.byteLength(original),records:{}};
let s=original;for(const [name,fn] of Object.entries(specs)){
 const rx=new RegExp('const '+name+'=\\[\\[.*?\\]\\];','s'),m=s.match(rx);A(m&&m[0].length>50000,name);
 const literal=m[0].slice(('const '+name+'=').length,-1),v=JSON.parse(literal);A([24,32].includes(v.length),name);
 doc.records[name]={id:name,decoder:fn,frames:v.length,sha256:sha(m[0]),declaration:m[0]};s=s.replace(m[0],mark(name));
 A(s.includes(sig(fn)),fn);s=s.replace(sig(fn),sig(fn)+guard(name));
}
A.equal(restore(s,doc),original);doc.runtimeSHA256=sha(s);doc.runtimeBytes=Buffer.byteLength(s);fs.writeFileSync(archive,JSON.stringify(doc)+'\n');fs.writeFileSync(file,s);console.log(JSON.stringify({archived:20,originalBytes:doc.originalBytes,runtimeBytes:doc.runtimeBytes,removedEagerBytes:doc.originalBytes-doc.runtimeBytes,exactRestore:true}));
