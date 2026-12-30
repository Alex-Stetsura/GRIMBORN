// Deterministic monolithic→split converter. The PNG palette/RLE strings are
// never decoded or transformed. Native sprite decode/cache remains in core.
const fs=require('node:fs'),path=require('node:path');
const {sha,manifestFor,loadChunks,joinBossArtSource}=require('./boss-raster-source.cjs');
const MAX=4*1024*1024;
const root=path.resolve(__dirname,'..'),file=path.join(root,'src/boss-art-v2.js'),manifestFile=path.join(root,'src/boss-raster-manifest.json'),indexFile=path.join(root,'index.html');
const args=process.argv.slice(2);
if(args[0]==='--join'){
 if(args.length!==2)throw Error('Usage: split-boss-art.cjs --join <output.js>');
 fs.writeFileSync(path.resolve(args[1]),joinBossArtSource(file));console.log('Reconstructed monolithic boss art');process.exit(0);
}
if(args.length&&!(args.length===2&&args[0]==='--source'))throw Error('Usage: split-boss-art.cjs [--source <monolithic.js>]');
const input=args.length?path.resolve(args[1]):file,raw=fs.readFileSync(input,'utf8');
const declaration=/^([ \t]*)const\s+([A-Za-z_$][\w$]*Raster)\s*=\s*(\[\[.*\]\]);[ \t]*$/gm;
const assets=[],outputs=new Map();let forestHD=false,caveHD=false,villageHD=false,swampHD=false,fortressHD=false,necropolisHD=false,cathedralHD=false,abyssHD=false;
const core=raw.replace(declaration,(_,indent,name,body)=>{
 if(assets.some(a=>a.name===name))throw Error('Duplicate boss raster declaration: '+name);
 const frames=JSON.parse(body);
 if(!frames.length||!frames.every(frame=>Array.isArray(frame)&&frame.length===2&&frame.every(encoded=>typeof encoded==='string'&&/^[A-Za-z0-9+/]*={0,2}$/.test(encoded))))throw Error('Unexpected boss raster format: '+name);
 const files=[];let chunk=[],index=0,bytes=0;
 function save(){
  if(!chunk.length)return;
  const json='['+chunk.join(',')+']',source=index===0?'const '+name+'='+json+';\n':name+'.push(...'+json+');\n';
  const rel='boss-raster/'+name+'-'+String(index).padStart(3,'0')+'.js';
  const size=Buffer.byteLength(source);if(size>MAX)throw Error('Oversize raster frame/chunk: '+rel);
  outputs.set(rel,source);files.push({path:rel,sha256:sha(source),bytes:size});index++;chunk=[];bytes=0;
 }
 for(const frame of frames){
  const json=JSON.stringify(frame);
  // Leave room for declaration/path punctuation, independent of frame count.
  const length=Buffer.byteLength(json)+1;
  if(chunk.length&&bytes+length+name.length+32>MAX)save();
  chunk.push(json);bytes+=length;
 }
 save();if(name==="ancientForestGuardianRaster"&&frames.length===96&&frames.every(q=>q[0]==="R0JGT1JFU1QyMjR2MQ==")){if(files.length!==3)throw Error("Forest HD must have exactly three ordered chunks");forestHD=true;}if(name==="ancientCaveGuardianRaster"&&frames.length===96&&frames.every(q=>q[0]==="R0JDQVZFMjI0djE=")){if(files.length<2||files.length>4)throw Error("Cave HD must have two to four ordered chunks");caveHD=true;}if(name==="ancientVillageGuardianRaster"&&frames.length===288&&frames.every(q=>q[0]==="R0JWSUxMMjI0djE=")){if(files.length<2||files.length>12)throw Error("Village HD must have two to twelve ordered chunks");villageHD=true;}if(name==="ancientSwampGuardianRaster"&&frames.length===96&&frames.every(q=>q[0]==="R0JTV0FNUDIyNHYx")){if(files.length<2||files.length>4)throw Error("Swamp HD must have two to four ordered chunks");swampHD=true;}if(name==="ancientFortressGuardianRaster"&&frames.length===96&&frames.every(q=>q[0]==="R0JGT1JUMjI0djE=")){if(files.length<2||files.length>4)throw Error("Fortress HD must have two to four ordered chunks");fortressHD=true;}if(name==="ancientNecropolisGuardianRaster"&&frames.length===96&&frames.every(q=>q[0]==="R0JORUNSMjI0djE=")){if(files.length<2||files.length>4)throw Error("Necropolis HD must have two to four ordered chunks");necropolisHD=true;}if(name==="ancientCathedralGuardianRaster"&&frames.length===96&&frames.every(q=>q[0]==="R0JDQVRIMjI0djE=")){if(files.length<2||files.length>4)throw Error("Cathedral HD must have two to four ordered chunks");cathedralHD=true;}if(name==="ancientAbyssGuardianRaster"&&frames.length===96&&frames.every(q=>q[0]==="R0JBQlkyMjR2MQ==")){if(files.length<2||files.length>4)throw Error("Abyss HD must have two to four ordered chunks");abyssHD=true;}assets.push({name,frames:frames.length,sha256:sha(JSON.stringify(frames)),files});
 return indent+'// boss-raster:'+name;
});
if(!assets.length){
 if(input!==file||!manifestFor(file,raw))throw Error('No supported monolithic boss raster declarations found');
 loadChunks(file,raw);console.log('Boss raster already split and verified');process.exit(0);
}
if(/^[ \t]*const\s+[A-Za-z_$][\w$]*Raster\s*=\s*\[\[/m.test(core))throw Error('Unparsed boss raster declaration');
let index=fs.readFileSync(indexFile,'utf8');
// Forest/Cave/Swamp/Fortress HD use ordered chunk loaders. Other regions stay single-chunk
// deferred; future multi-chunk non-HD packs remain eager.
const regions={ancientCaveGuardianRaster:1,ancientVillageGuardianRaster:2,ancientSwampGuardianRaster:3,ancientFortressGuardianRaster:4,ancientCathedralGuardianRaster:5,ancientNecropolisGuardianRaster:6,ancientAbyssGuardianRaster:7};
const deferredSupported=core.includes("function ensureRegion(")&&core.includes("registerRegion");
const recurringPairs={"recurringTrollExecutionerRaster": "troll-executioner", "recurringGhoulTrapperRaster": "ghoul-trapper", "recurringDrownedLegionaryRaster": "drowned-legionary", "recurringMarksmanGargoyleRaster": "marksman-gargoyle", "recurringMonkGuardRaster": "monk-guard", "recurringChariotKnightRaster": "chariot-knight"};
const recurringSupported=core.includes("function ensureRecurring(")&&core.includes("registerRecurring");
const tags=assets.flatMap(a=>a.files.map((entry,i)=>'<script '+(recurringSupported&&recurringPairs[a.name]?'type="application/grimborn-recurring" data-recurring-pair="'+recurringPairs[a.name]+'" data-recurring-part="'+i+'" data-recurring-parts="'+a.files.length+'" ':deferredSupported&&forestHD&&a.name==="ancientForestGuardianRaster"?'type="application/grimborn-guardian" data-region-id="0" data-region-part="'+i+'" ':deferredSupported&&caveHD&&a.name==="ancientCaveGuardianRaster"?'type="application/grimborn-guardian" data-region-id="1" data-region-part="'+i+'" data-region-parts="'+a.files.length+'" ':deferredSupported&&villageHD&&a.name==="ancientVillageGuardianRaster"?'type="application/grimborn-guardian" data-region-id="2" data-region-part="'+i+'" data-region-parts="'+a.files.length+'" ':deferredSupported&&swampHD&&a.name==="ancientSwampGuardianRaster"?'type="application/grimborn-guardian" data-region-id="3" data-region-part="'+i+'" data-region-parts="'+a.files.length+'" ':deferredSupported&&fortressHD&&a.name==="ancientFortressGuardianRaster"?'type="application/grimborn-guardian" data-region-id="4" data-region-part="'+i+'" data-region-parts="'+a.files.length+'" ':deferredSupported&&necropolisHD&&a.name==="ancientNecropolisGuardianRaster"?'type="application/grimborn-guardian" data-region-id="6" data-region-part="'+i+'" data-region-parts="'+a.files.length+'" ':deferredSupported&&cathedralHD&&a.name==="ancientCathedralGuardianRaster"?'type="application/grimborn-guardian" data-region-id="5" data-region-part="'+i+'" data-region-parts="'+a.files.length+'" ':deferredSupported&&abyssHD&&a.name==="ancientAbyssGuardianRaster"?'type="application/grimborn-guardian" data-region-id="7" data-region-part="'+i+'" data-region-parts="'+a.files.length+'" ':deferredSupported&&a.files.length===1&&regions[a.name]?'type="application/grimborn-guardian" data-region-id="'+regions[a.name]+'" ':'')+'src="src/'+entry.path+'?v='+entry.sha256.slice(0,16)+'"></script>')).join('\n');
index=index.replace(/^[ \t]*<script (?:type="application\/grimborn-guardian" data-region-id="\d+" (?:data-region-part="\d+" (?:data-region-parts="\d+" )?)?|type="application\/grimborn-recurring" data-recurring-pair="[a-z0-9-]+" data-recurring-part="\d+" data-recurring-parts="\d+" )?src="src\/boss-raster\/[^"]+"><\/script>\r?\n/gm,'');
const target=/<script src="src\/boss-art-v2\.js(?:\?[^"]*)?"><\/script>/;
if(!target.test(index))throw Error('Missing BossArtV2 entry');
index=index.replace(target,tag=>tags+'\n'+tag.replace(/\?[^"]*/, '?v='+sha(core).slice(0,16)).replace('boss-art-v2.js"','boss-art-v2.js?v='+sha(core).slice(0,16)+'"'));
const old=fs.existsSync(manifestFile)?JSON.parse(fs.readFileSync(manifestFile,'utf8')):null;
fs.mkdirSync(path.join(root,'src/boss-raster'),{recursive:true});
for(const [rel,source] of outputs)fs.writeFileSync(path.join(root,'src',rel),source);
for(const oldEntry of (old?.assets||[]).flatMap(a=>a.files||[]))if(!outputs.has(oldEntry.path)&&/^boss-raster\/[A-Za-z_$][\w$]*-\d{3}\.js$/.test(oldEntry.path))fs.rmSync(path.join(root,'src',oldEntry.path),{force:true});
fs.writeFileSync(manifestFile,JSON.stringify({schema:1,assets},null,2)+'\n');
fs.writeFileSync(file,core);
fs.writeFileSync(indexFile,index);
loadChunks(file,core);
console.log('Split '+assets.length+' boss atlases into '+outputs.size+' deterministic chunks; core '+Buffer.byteLength(core)+' bytes');
