// Canonical index and modules remain the source. Portable preview is a single
// offline HTML containing the exact inlined document in a gzipped payload.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'..'),file=path.join(root,'index.html');
const html=fs.readFileSync(file,'utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,url)=>{
 const name=url.split('?')[0],source=fs.readFileSync(path.join(root,name),'utf8');
 if(/<\/script\b/i.test(source))throw Error('Unsafe inlining: '+name);
 return '<script data-module="'+name+'">\n'+source+'\n</script>';
});
const title=html.match(/<title>([^<]+)<\/title>/)[1];
const payload=zlib.gzipSync(Buffer.from(html),{level:9}).toString('base64');
const decoder=fs.readFileSync(path.join(__dirname,'vendor','fflate-0.8.2.umd.js'),'utf8');
if(/<\/script\b/i.test(decoder))throw Error('Unsafe decoder');
const license=fs.readFileSync(path.join(__dirname,'vendor','fflate-LICENSE.txt'),'utf8').replace(/\*\//g,'* /');
const portable='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>'+title+'</title><style>body{background:#100e14;color:#e5d6b7;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}</style><body><p id="boot">Загрузка GRIMBORN…</p>\n<script>/* fflate 0.8.2 — MIT license\n'+license+'\n*/\n'+decoder+'\n</script>\n<script id="grimborn-payload" type="application/octet-stream">'+payload+'</script>\n<script>setTimeout(function(){try{const code=document.getElementById("grimborn-payload").textContent,bytes=Uint8Array.from(atob(code),c=>c.charCodeAt(0)),html=fflate.strFromU8(fflate.gunzipSync(bytes));document.open();document.write(html);document.close()}catch(e){document.getElementById("boot").textContent="Не удалось открыть игру: "+e.message}},0);</script></body></html>\n';
fs.writeFileSync(path.join(root,'play.html'),portable);
