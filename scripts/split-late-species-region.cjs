// Rebuild lazy transport after editing canonical original source with existing
// encoders. No art re-encoding, pixel changes, or gameplay changes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),source=path.join(root,'src/late-species-art-data.js'),out=path.join(root,'src/late-species'),raw=fs.readFileSync(source,'utf8');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),start=raw.indexOf('LateSpeciesArtData=')+'LateSpeciesArtData='.length,end=raw.lastIndexOf(';'),data=JSON.parse(raw.slice(start,end));
const groups={3:[45,46],4:[47,48],5:[49,50],6:[51,52,510],7:[53,54]},seen=new Set(),records=[];fs.mkdirSync(out,{recursive:true});
for(const [id,keys] of Object.entries(groups)){
 const region=Object.fromEntries(keys.map(k=>[k,data[k]])),frames=[];
 for(const k of keys){assert(!seen.has(k)&&Array.isArray(data[k]));seen.add(k);assert.equal(data[k].length,k===510?1:16);const rgbaAtlas=Buffer.alloc((k===510?128*128:512*512)*4);
 for(const [i,s] of data[k].entries()){
  const body=Buffer.from(s.startsWith('~')?s.slice(1):s,'base64'),span=s.startsWith('~')?zlib.inflateSync(body):body,rgba=Buffer.alloc(128*128*4);let off=0;
  while(off<span.length){const p=span.readUInt16LE(off),n=span.readUInt16LE(off+2);off+=4;assert(n>0&&p+n<=128*128&&off+n*4<=span.length);span.copy(rgba,p*4,off,off+n*4);off+=n*4;}
  const stride=k===510?128:512,x=(i%4)*128,y=Math.floor(i/4)*128;for(let row=0;row<128;row++)rgba.copy(rgbaAtlas,((y+row)*stride+x)*4,row*128*4,(row+1)*128*4);
  frames.push({id:k,slot:i,serializedSHA256:sha(s),rawSpanBytes:span.length,rawSpanSHA256:sha(span),nativeRGBA256:sha(rgba)});
 }
 records.push({region:+id,id:k,frameCount:data[k].length,atlasRGBA256:sha(rgbaAtlas)});
 }
 const filename='region-'+id+'.js',payload='// Original canonical RGBA spans, lossless region transport.\nLateSpeciesArtRegistry.register('+id+','+JSON.stringify(region)+');\n';assert(Buffer.byteLength(payload)<4*1024*1024);
 fs.writeFileSync(path.join(out,filename),payload);fs.writeFileSync(path.join(out,'region-'+id+'-spans.json'),JSON.stringify({region:+id,sourceSHA256:sha(raw),file:filename,bytes:Buffer.byteLength(payload),sha256:sha(payload),frames},null,2)+'\n');
}
assert.equal(seen.size,Object.keys(data).length);fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({source:'src/late-species-art-data.js',sourceSHA256:sha(raw),frames:161,regions:records},null,2)+'\n');console.log('PASS 161 canonical spans moved losslessly into five regional data packs; original authoring source unchanged.');
