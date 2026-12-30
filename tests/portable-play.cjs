const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {inlineDocument}=require('../scripts/inline-preview.cjs');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
let inlined=inlineDocument(root);const portable=read('play.html'),m=JSON.parse(read('play-parts/manifest.json')),decodedBytes=Buffer.byteLength(inlined),inlineHash=sha(inlined);
const tags=[...portable.matchAll(/<script src="play-parts\/([^"?]+)\?v=([^"]+)"><\/script>/g)];
assert.deepEqual(tags.map(t=>t[1]),m.files.map(f=>f.name));
const scope=vm.createContext({Uint8Array,Uint16Array,Uint32Array,Int32Array,ArrayBuffer,TextDecoder,TextEncoder,__grimbornParts:[]});
for(const f of m.files){const data=read('play-parts/'+f.name);assert.equal(Buffer.byteLength(data),f.bytes);assert(f.bytes<4*1024*1024);assert.equal(sha(data),f.sha256);vm.runInContext(data,scope);}
const payload=scope.__grimbornParts.join('');scope.__grimbornParts=[];assert.equal(sha(payload),m.payloadSha256);assert.equal(payload.length,m.payloadLength);
assert.equal(zlib.gunzipSync(Buffer.from(payload,'base64')).toString('utf8'),inlined);assert.equal(sha(inlined),m.inlineSha256);
vm.runInContext(read('scripts/vendor/fflate-0.8.2.umd.js'),scope);
assert.equal(scope.fflate.strFromU8(scope.fflate.gunzipSync(Buffer.from(payload,'base64'))),inlined);
assert(!/<script\s+src=/i.test(inlined));assert(!/<link rel="stylesheet"/i.test(inlined));
assert(!/url\(\s*["']?(?!data:|#)[^\s"')]+\.(?:webp|svg|png)/i.test(inlined));
const cssFiles=['trait-systems.css','seal-cinematics.css','mobile-controls.css','visual-refresh.css'];for(const f of cssFiles)assert(inlined.includes('<style data-module="src/'+f+'">'));
const images=['lobby-art-v2.webp','lobby-art.svg',...Array.from({length:8},(_,i)=>'chapter-art-'+i+'.webp')];
for(const image of images){const data=fs.readFileSync(path.join(root,'src',image)).toString('base64');assert(inlined.includes(data),'Exact style asset absent: '+image);}
inlined=null;
function launch(shell,resolve){
 let renderedHash='',renderedBytes=0,closed=false,opened=false,boot={textContent:''};
 const embedded=shell.match(/<script id="grimborn-payload" type="application\/octet-stream">([^<]+)<\/script>/)?.[1];
 const ctx=vm.createContext({Uint8Array,Uint16Array,Uint32Array,Int32Array,ArrayBuffer,TextDecoder,TextEncoder,atob,setTimeout:f=>f(),document:{getElementById:id=>id==='boot'?boot:{textContent:embedded},open:()=>opened=true,write:s=>{renderedHash=sha(s);renderedBytes=Buffer.byteLength(s);},close:()=>closed=true}});
 for(const match of shell.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  if(match[1].includes('application/octet-stream'))continue;
  const src=match[1].match(/src="([^"]+)"/);vm.runInContext(src?resolve(src[1].split('?')[0]):match[2],ctx);
 }
 assert.equal(boot.textContent,'');assert(opened&&closed);assert.equal(renderedHash,inlineHash);assert.equal(renderedBytes,decodedBytes);
}
launch(portable,read);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'grimborn-standalone-test-'));
try{
 const output=path.join(tmp,'standalone.html');
 execFileSync(process.execPath,[path.join(root,'scripts/build-preview.cjs'),'--standalone',output]);
 const standalone=fs.readFileSync(output,'utf8');
 assert.equal(standalone.match(/<script id="grimborn-payload" type="application\/octet-stream">([^<]+)<\/script>/)[1],payload);
 assert(!/<script\s+src=/i.test(standalone));launch(standalone,()=>{throw Error('Standalone attempted local script');});
 const digest=sha(standalone);execFileSync(process.execPath,[path.join(root,'scripts/build-preview.cjs'),'--standalone',output]);assert.equal(sha(fs.readFileSync(output)),digest);
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
const snapshot=JSON.stringify({shell:sha(portable),manifest:sha(read('play-parts/manifest.json')),parts:m.files.map(f=>sha(read('play-parts/'+f.name)))});
execFileSync(process.execPath,[path.join(root,'scripts/build-preview.cjs')]);assert.equal(JSON.stringify({shell:sha(read('play.html')),manifest:sha(read('play-parts/manifest.json')),parts:m.files.map(f=>sha(read('play-parts/'+f.name)))}),snapshot);
console.log(JSON.stringify({parts:m.files.length,maxPartBytes:Math.max(...m.files.map(f=>f.bytes)),shellBytes:Buffer.byteLength(portable),decodedBytes,inlineSha256:m.inlineSha256,allLocalStylesAndImages:true,fflateExact:true,shellBootExact:true,standaloneBootExact:true,deterministic:true},null,2));
