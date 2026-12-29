// Source adapter for native tests and art handoff. Legacy monoliths remain valid.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const marker=/^([ \t]*)\/\/ boss-raster:([A-Za-z_$][\w$]*)$/gm;
function manifestFor(file,core=fs.readFileSync(file,'utf8')){
 if(![...core.matchAll(marker)].length)return null;
 const folder=path.dirname(file),manifest=JSON.parse(fs.readFileSync(path.join(folder,'boss-raster-manifest.json'),'utf8'));
 if(manifest.schema!==1||!Array.isArray(manifest.assets))throw Error('Unsupported boss raster manifest');
 const names=[...core.matchAll(marker)].map(m=>m[2]);
 if(JSON.stringify(names)!==JSON.stringify(manifest.assets.map(a=>a.name)))throw Error('Boss raster declaration order mismatch');
 return {folder,manifest};
}
function loadChunks(file,core){
 const info=manifestFor(file,core);if(!info)return null;
 const {folder,manifest}=info;
 return manifest.assets.map(asset=>{
  const frames=[],sources=[];
  for(const [i,entry] of asset.files.entries()){
   if(!/^boss-raster\/[A-Za-z_$][\w$]*-\d{3}\.js$/.test(entry.path))throw Error('Unsafe boss raster path: '+entry.path);
   const full=path.join(folder,entry.path),source=fs.readFileSync(full,'utf8');
   if(Buffer.byteLength(source)!==entry.bytes||sha(source)!==entry.sha256)throw Error('Boss raster chunk mismatch: '+entry.path);
   const prefix=i===0?'const '+asset.name+'=':asset.name+'.push(...',suffix=i===0?';\n':');\n';
   if(!source.startsWith(prefix)||!source.endsWith(suffix))throw Error('Invalid boss raster chunk: '+entry.path);
   frames.push(...JSON.parse(source.slice(prefix.length,-suffix.length)));sources.push(source);
  }
  if(frames.length!==asset.frames||sha(JSON.stringify(frames))!==asset.sha256)throw Error('Boss raster data mismatch: '+asset.name);
  return {name:asset.name,frames,sources};
 });
}
function readBossArtSource(file){
 const core=fs.readFileSync(file,'utf8'),assets=loadChunks(file,core);
 if(!assets)return core;
 return assets.flatMap(a=>a.sources).join('')+'\n'+core;
}
function joinBossArtSource(file){
 const core=fs.readFileSync(file,'utf8'),assets=loadChunks(file,core);
 if(!assets)return core;
 const data=new Map(assets.map(a=>[a.name,JSON.stringify(a.frames)]));
 return core.replace(marker,(_,indent,name)=>indent+'const '+name+'='+data.get(name)+';');
}
module.exports={sha,marker,manifestFor,loadChunks,readBossArtSource,joinBossArtSource};
