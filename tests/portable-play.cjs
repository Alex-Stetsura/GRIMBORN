const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {inlineDocument}=require('../scripts/inline-preview.cjs'),{packDocument}=require('../scripts/portable-modules.cjs');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
let inlined=inlineDocument(root);const portable=read('play.html'),m=JSON.parse(read('play-parts/manifest.json')),decodedBytes=Buffer.byteLength(inlined),inlineHash=sha(inlined);
assert.equal(m.schema,2);assert.equal(m.inlineSha256,inlineHash);assert.equal(m.decodedBytes,decodedBytes);
const tags=[...portable.matchAll(/<script src="play-parts\/([^"?]+)\?v=([^"]+)"><\/script>/g)];assert.deepEqual(tags.map(t=>t[1]),m.files.map(f=>f.name));
let scope=vm.createContext({Uint8Array,Uint16Array,Uint32Array,Int32Array,ArrayBuffer,TextDecoder,TextEncoder,__grimbornChunks:Object.create(null)});
for(const f of m.files){const data=read('play-parts/'+f.name);assert.equal(Buffer.byteLength(data),f.bytes);assert(f.bytes<4*1024*1024);assert.equal(sha(data),f.sha256);vm.runInContext(data,scope);}
assert.equal(Object.keys(scope.__grimbornChunks).length,m.segments.reduce((n,s)=>n+s.chunks.length,0));
vm.runInContext(read('scripts/vendor/fflate-0.8.2.umd.js'),scope);
const packedHash=crypto.createHash('sha256');let off=0,total=0;
for(const s of m.segments){const encoded=s.chunks.map(id=>{const v=scope.__grimbornChunks[id];assert.equal(typeof v,'string');delete scope.__grimbornChunks[id];return v;}).join('');assert.equal(sha(encoded),s.payloadSha256);assert.equal(encoded.length,s.payloadLength);packedHash.update(encoded);total+=encoded.length;const raw=zlib.gunzipSync(Buffer.from(encoded,'base64')),str=raw.toString('utf8');assert.equal(raw.length,s.decodedBytes);assert.equal(sha(raw),s.sha256);assert.equal(scope.fflate.strFromU8(scope.fflate.gunzipSync(Buffer.from(encoded,'base64'))),str);assert.equal(str,inlined.slice(off,off+str.length));off+=str.length;}
assert.equal(off,inlined.length);assert.equal(total,m.payloadLength);assert.equal(packedHash.digest('hex'),m.payloadSha256);assert.equal(Object.keys(scope.__grimbornChunks).length,0);scope=null;if(global.gc)global.gc();
assert(inlined.includes('<meta name="grimborn-distribution" content="portable">'));assert(!/<link rel="(?:manifest|apple-touch-icon)"/.test(inlined));
assert(!/<script\s+src=/i.test(inlined));assert(!/<link rel="stylesheet"/i.test(inlined));assert(!/url\(\s*["']?(?!data:|#)[^\s"')]+\.(?:webp|svg|png)/i.test(inlined));
const cssFiles=['trait-systems.css','seal-cinematics.css','mobile-controls.css','visual-refresh.css'];for(const f of cssFiles)assert(inlined.includes('<style data-module="src/'+f+'">'));
const images=['lobby-art-v2.webp','lobby-art.svg',...Array.from({length:8},(_,i)=>'chapter-art-'+i+'.webp')];for(const image of images){const data=fs.readFileSync(path.join(root,'src',image)).toString('base64');assert(inlined.includes(data),'Exact style asset absent: '+image);}
// Change one source module only, not the world. The pure packer demonstrates
// unchanged bucket reuse on this exact document; no source file is modified.
let changed=inlined.replace('<title>GRIMBORN','<title>GRIMBORN QA');assert.notEqual(changed,inlined);
let next=packDocument(changed);changed=null;const oldFiles=new Map(m.files.map(f=>[f.name,f.sha256]));const changedFiles=next.files.filter(f=>oldFiles.get(f.name)!==f.sha256);const removed=m.files.filter(f=>!next.files.some(g=>g.name===f.name));assert(next.inlineSha256!==m.inlineSha256);assert(changedFiles.length>0&&changedFiles.length+removed.length<=4,'Unnecessary global payload invalidation');
const unchangedFiles=next.files.length-changedFiles.length;assert(unchangedFiles>=m.files.length-4);
inlined=null;next=null;if(global.gc)global.gc();
function launch(shell,resolve,omit=null){
 let renderedHash='',renderedBytes=0,closed=false,opened=false,boot={textContent:''};
 const embedded=shell.match(/<script id="grimborn-payload" type="application\/octet-stream">([^<]+)<\/script>/)?.[1];
 const ctx=vm.createContext({Uint8Array,Uint16Array,Uint32Array,Int32Array,ArrayBuffer,TextDecoder,TextEncoder,atob,setTimeout:f=>f(),document:{getElementById:id=>id==='boot'?boot:{textContent:embedded},open:()=>opened=true,write:v=>{renderedHash=sha(v);renderedBytes=Buffer.byteLength(v);},close:()=>closed=true}});
 for(const match of shell.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  if(match[1].includes('application/octet-stream'))continue;
  const src=match[1].match(/src="([^"]+)"/);if(src&&src[1].includes(omit||'__never_omit__'))continue;vm.runInContext(src?resolve(src[1].split('?')[0]):match[2],ctx);
 }
 if(omit){assert(boot.textContent.includes('Не удалось'),boot.textContent);assert(!opened&&!closed);return;}
 assert.equal(boot.textContent,'');assert(opened&&closed);assert.equal(renderedHash,inlineHash);assert.equal(renderedBytes,decodedBytes);
}
launch(portable,read);launch(portable,read,m.files[0].name);
if(global.gc)global.gc();
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'grimborn-standalone-test-'));
try{
 const output=path.join(tmp,'standalone.html');execFileSync(process.execPath,[path.join(root,'scripts/build-preview.cjs'),'--standalone',output]);
 let standalone=fs.readFileSync(output,'utf8');let payload=standalone.match(/<script id="grimborn-payload" type="application\/octet-stream">([^<]+)<\/script>/)[1];assert.equal(sha(zlib.gunzipSync(Buffer.from(payload,'base64'))),inlineHash);payload=null;assert(!/<script\s+src=/i.test(standalone));launch(standalone,()=>{throw Error('Standalone attempted local script');});
 const digest=sha(standalone);standalone=null;if(global.gc)global.gc();execFileSync(process.execPath,[path.join(root,'scripts/build-preview.cjs'),'--standalone',output]);assert.equal(sha(fs.readFileSync(output)),digest);
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
if(global.gc)global.gc();const snapshot=JSON.stringify({shell:sha(portable),manifest:sha(read('play-parts/manifest.json')),parts:m.files.map(f=>sha(read('play-parts/'+f.name)))});
execFileSync(process.execPath,[path.join(root,'scripts/build-preview.cjs')]);assert.equal(JSON.stringify({shell:sha(read('play.html')),manifest:sha(read('play-parts/manifest.json')),parts:m.files.map(f=>sha(read('play-parts/'+f.name)))}),snapshot);
console.log(JSON.stringify({segments:m.segments.length,parts:m.files.length,maxPartBytes:Math.max(...m.files.map(f=>f.bytes)),shellBytes:Buffer.byteLength(portable),decodedBytes,inlineSha256:m.inlineSha256,allLocalStylesAndImages:true,fflateExact:true,shellBootExact:true,standaloneBootExact:true,missingPartFailsClosed:true,deterministic:true,changedFilesFromTitleOnly:changedFiles.length,unchangedFiles},null,2));
