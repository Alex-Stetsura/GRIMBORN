// Canonical index and modules remain the source. Repo preview is an offline
// local multi-file shell. --standalone <file> generates the same document
// with its compressed payload embedded, for Library export when requested.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const args=process.argv.slice(2);
if(args.length&&!(args.length===2&&args[0]==='--standalone'))throw Error('Usage: build-preview.cjs [--standalone <output.html>]');
const {inlineDocument}=require('./inline-preview.cjs');
const html=inlineDocument(root);
const title=html.match(/<title>([^<]+)<\/title>/)[1];
const payload=zlib.gzipSync(Buffer.from(html),{level:9}).toString('base64');
const decoder=fs.readFileSync(path.join(__dirname,'vendor','fflate-0.8.2.umd.js'),'utf8');
if(/<\/script\b/i.test(decoder))throw Error('Unsafe decoder');
const license=fs.readFileSync(path.join(__dirname,'vendor','fflate-LICENSE.txt'),'utf8').replace(/\*\//g,'* /');
const prefix='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>'+title+'</title><style>body{background:#100e14;color:#e5d6b7;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}</style><body><p id="boot">Загрузка GRIMBORN…</p>\n<script>/* fflate 0.8.2 — MIT license\n'+license+'\n*/\n'+decoder+'\n</script>\n';
// Browser boot decodes base64 in bounded chunks directly into one typed buffer.
// Avoid Uint8Array.from(atob(hugeString)): V8/Safari can materialize hundreds
// of MB of intermediate values. The gzip payload and exact document stay unchanged.
const boot=(read,prepare='')=>'<script>setTimeout(function(){try{'+prepare+'let code='+read+';const parts=Array.isArray(code),total=parts?code.reduce((n,p)=>n+p.length,0):code.length,tail=(parts?code[code.length-1]:code).slice(-2);let bytes=new Uint8Array(total/4*3-(tail.endsWith("==")?2:tail.endsWith("=")?1:0)),offset=0;function copy(part){const decoded=atob(part);for(let i=0;i<decoded.length;i++)bytes[offset++]=decoded.charCodeAt(i)}if(parts){for(let i=0;i<code.length;i++){copy(code[i]);code[i]=""}}else{for(let i=0;i<code.length;i+=4194048)copy(code.slice(i,i+4194048))}code=null;if(offset!==bytes.length)throw Error("Повреждён файл игры");const html=fflate.strFromU8(fflate.gunzipSync(bytes));bytes=null;document.open();document.write(html);document.close()}catch(e){document.getElementById("boot").textContent="Не удалось открыть игру: "+e.message}},0);</script></body></html>\n';
if(args[0]==='--standalone'){
 const portable=prefix+'<script id="grimborn-payload" type="application/octet-stream">'+payload+'</script>\n'+boot('(()=>{const node=document.getElementById("grimborn-payload"),code=node.textContent;node.textContent="";return code})()');
 fs.writeFileSync(path.resolve(args[1]),portable);console.log('Standalone '+Buffer.byteLength(portable)+' bytes (not part of repo bundle)');process.exit(0);
}
const dir=path.join(root,'play-parts'),manifestFile=path.join(dir,'manifest.json'),files=[],tags=[];
const CHUNK=4*1024*1024-256; // Multiple of four: each base64 part is independently well formed.
fs.mkdirSync(dir,{recursive:true});
for(let offset=0,i=0;offset<payload.length;offset+=CHUNK,i++){
 const name='payload-'+String(i).padStart(3,'0')+'.js',source='globalThis.__grimbornParts.push("'+payload.slice(offset,offset+CHUNK)+'");\n',digest=sha(source);
 if(Buffer.byteLength(source)>=4*1024*1024)throw Error('Portable part exceeds 4MiB');
 fs.writeFileSync(path.join(dir,name),source);
 files.push({name,bytes:Buffer.byteLength(source),sha256:digest});tags.push('<script src="play-parts/'+name+'?v='+digest.slice(0,16)+'"></script>');
}
for(const old of fs.readdirSync(dir))if(/^payload-\d{3}\.js$/.test(old)&&!files.some(f=>f.name===old))fs.rmSync(path.join(dir,old));
fs.writeFileSync(manifestFile,JSON.stringify({schema:1,inlineSha256:sha(html),payloadSha256:sha(payload),payloadLength:payload.length,files},null,2)+'\n');
const check='if(!globalThis.__grimbornParts||globalThis.__grimbornParts.length!=='+files.length+'||globalThis.__grimbornParts.reduce((n,p)=>n+p.length,0)!=='+payload.length+')throw Error("Отсутствует часть файла игры");';
const portable=prefix+'<script>globalThis.__grimbornParts=[];</script>\n'+tags.join('\n')+'\n'+boot('(()=>{const parts=globalThis.__grimbornParts;delete globalThis.__grimbornParts;return parts})()',check);
fs.writeFileSync(path.join(root,'play.html'),portable);
console.log('Offline shell '+Buffer.byteLength(portable)+' bytes + '+files.length+' parts (each <4MiB)');
