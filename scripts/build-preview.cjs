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
const decoder=fs.readFileSync(path.join(__dirname,'vendor','fflate-0.8.2.umd.js'),'utf8');
if(/<\/script\b/i.test(decoder))throw Error('Unsafe decoder');
const license=fs.readFileSync(path.join(__dirname,'vendor','fflate-LICENSE.txt'),'utf8').replace(/\*\//g,'* /');
const prefix='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>'+title+'</title><style>body{background:#100e14;color:#e5d6b7;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}</style><body><p id="boot">Загрузка GRIMBORN…</p>\n<script>/* fflate 0.8.2 — MIT license\n'+license+'\n*/\n'+decoder+'\n</script>\n';
// Browser boot decodes base64 in bounded chunks directly into one typed buffer.
// Avoid Uint8Array.from(atob(hugeString)): V8/Safari can materialize hundreds
// of MB of intermediate values. The gzip payload and exact document stay unchanged.
const boot=(read,prepare='')=>'<script>setTimeout(function(){try{'+prepare+'let code='+read+';const parts=Array.isArray(code),total=parts?code.reduce((n,p)=>n+p.length,0):code.length,tail=(parts?code[code.length-1]:code).slice(-2);let bytes=new Uint8Array(total/4*3-(tail.endsWith("==")?2:tail.endsWith("=")?1:0)),offset=0;function copy(part){const decoded=atob(part);for(let i=0;i<decoded.length;i++)bytes[offset++]=decoded.charCodeAt(i)}if(parts){for(let i=0;i<code.length;i++){copy(code[i]);code[i]=""}}else{for(let i=0;i<code.length;i+=4194048)copy(code.slice(i,i+4194048))}code=null;if(offset!==bytes.length)throw Error("Повреждён файл игры");const html=fflate.strFromU8(fflate.gunzipSync(bytes));bytes=null;document.open();document.write(html);document.close()}catch(e){document.getElementById("boot").textContent="Не удалось открыть игру: "+e.message}},0);</script></body></html>\n';
if(args[0]==='--standalone'){
 const payload=zlib.gzipSync(Buffer.from(html),{level:9}).toString('base64');
 const portable=prefix+'<script id="grimborn-payload" type="application/octet-stream">'+payload+'</script>\n'+boot('(()=>{const node=document.getElementById("grimborn-payload"),code=node.textContent;node.textContent="";return code})()');
 fs.writeFileSync(path.resolve(args[1]),portable);console.log('Standalone '+Buffer.byteLength(portable)+' bytes (not part of repo bundle)');process.exit(0);
}
const dir=path.join(root,'play-parts'),manifestFile=path.join(dir,'manifest.json'),{packDocument}=require('./portable-modules.cjs');
fs.mkdirSync(dir,{recursive:true});
const manifest=packDocument(html,(name,source)=>fs.writeFileSync(path.join(dir,name),source));
const files=manifest.files,tags=files.map(f=>'<script src="play-parts/'+f.name+'?v='+f.sha256.slice(0,16)+'"></script>');
for(const old of fs.readdirSync(dir))if(/^payload-(?:\d{3}|b[0-9a-f]{2}-\d{2})\.js$/.test(old)&&!files.some(f=>f.name===old))fs.rmSync(path.join(dir,old));
fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n');
const layout=manifest.segments.map(s=>[s.payloadLength,s.decodedBytes,s.chunks]);
// Each module is separately gzipped, so unchanged source keeps the same bucket
// bytes over releases. Release decoded input as we go, then write one verified
// exact document (never execute partial modules after a failed package check).
const moduleBoot='<script>setTimeout(function(){try{const layout='+JSON.stringify(layout)+',chunks=globalThis.__grimbornChunks;delete globalThis.__grimbornChunks;if(!chunks||Object.keys(chunks).length!=='+manifest.segments.reduce((n,s)=>n+s.chunks.length,0)+')throw Error("Отсутствует часть файла игры");const documentParts=[];let totalBytes=0;for(const [total,expected,ids] of layout){let size=0;for(const id of ids){if(typeof chunks[id]!=="string")throw Error("Отсутствует модуль игры");size+=chunks[id].length;}if(size!==total)throw Error("Повреждён модуль игры");const tail=chunks[ids[ids.length-1]].slice(-2),bytes=new Uint8Array(total/4*3-(tail.endsWith("==")?2:tail.endsWith("=")?1:0));let pos=0;for(const id of ids){const data=chunks[id];delete chunks[id];for(let off=0;off<data.length;off+=65536){const part=atob(data.slice(off,off+65536));for(let i=0;i<part.length;i++)bytes[pos++]=part.charCodeAt(i);}}if(pos!==bytes.length)throw Error("Некорректная длина модуля");const raw=fflate.gunzipSync(bytes);if(raw.length!==expected)throw Error("Повреждён модуль игры");totalBytes+=raw.length;documentParts.push(fflate.strFromU8(raw));}if(totalBytes!=='+manifest.decodedBytes+')throw Error("Некорректная сборка игры");const html=documentParts.join("");documentParts.length=0;document.open();document.write(html);document.close();}catch(e){document.getElementById("boot").textContent="Не удалось загрузить GRIMBORN: "+e.message;}},0);</script></body></html>';
const portable=prefix+'<script>globalThis.__grimbornChunks=Object.create(null);</script>\n'+tags.join('\n')+'\n'+moduleBoot;
fs.writeFileSync(path.join(root,'play.html'),portable);
console.log('Offline shell '+Buffer.byteLength(portable)+' bytes + '+files.length+' stable bucket parts, '+manifest.segments.length+' exact modules (each part <4MiB)');
