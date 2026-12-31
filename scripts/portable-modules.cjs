// Exact, deterministic module-scoped offline delivery. Stable bucket placement
// means a one-module edit does not invalidate every 4 MiB payload file.
const crypto=require('node:crypto'),zlib=require('node:zlib');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex'),MAX=4*1024*1024,CHUNK=MAX-512,BUCKETS=64;
function partition(html){
 const points=[{at:0,key:'@head'}],seen=new Map();
 for(const m of html.matchAll(/<(?:script|style) data-module="([^"<>]+)">/g)){
  const n=seen.get(m[1])||0;seen.set(m[1],n+1);points.push({at:m.index,key:'m:'+m[1]+(n?'#'+n:'')});
 }
 return points.map((p,i)=>({key:p.key,text:html.slice(p.at,points[i+1]?.at??html.length)}));
}
function packDocument(html,onFile=()=>{}){
 const segments=[],buckets=Array.from({length:BUCKETS},()=>[]),files=[];let payloadLength=0,decodedBytes=0;
 const payloadHash=crypto.createHash('sha256');
 for(const {key,text} of partition(html)){
  const raw=Buffer.from(text),encoded=zlib.gzipSync(raw,{level:9}).toString('base64'),chunks=[];
  const bucket=parseInt(sha(key).slice(0,8),16)%BUCKETS;
  for(let off=0,j=0;off<encoded.length;off+=CHUNK,j++){
   const id=key+'@'+j,data=encoded.slice(off,off+CHUNK);chunks.push(id);buckets[bucket].push({id,data});
  }
  segments.push({key,decodedBytes:raw.length,sha256:sha(raw),payloadLength:encoded.length,payloadSha256:sha(encoded),chunks});
  decodedBytes+=raw.length;payloadLength+=encoded.length;payloadHash.update(encoded);
 }
 for(let b=0;b<BUCKETS;b++){
  const sorted=buckets[b].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);let lines=[],size=0,j=0;
  const flush=()=>{if(!lines.length)return;const name='payload-b'+b.toString(16).padStart(2,'0')+'-'+String(j++).padStart(2,'0')+'.js',source=lines.join(''),bytes=Buffer.byteLength(source);if(bytes>=MAX)throw Error('Portable part exceeds 4MiB');const digest=sha(source);files.push({name,bytes,sha256:digest});onFile(name,source);lines=[];size=0;};
  for(const {id,data} of sorted){const line='globalThis.__grimbornChunks['+JSON.stringify(id)+']='+JSON.stringify(data)+';\n',n=Buffer.byteLength(line);if(n>=MAX)throw Error('Portable chunk key too large');if(size+n>=MAX)flush();lines.push(line);size+=n;}
  flush();buckets[b]=[];
 }
 if(decodedBytes!==Buffer.byteLength(html))throw Error('Lost inline data');
 return {schema:2,inlineSha256:sha(html),decodedBytes,payloadSha256:payloadHash.digest('hex'),payloadLength,segments,files};
}
module.exports={packDocument,partition};
