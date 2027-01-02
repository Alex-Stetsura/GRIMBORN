/* Verify that the optional static Guardian phase image travels inside the actual
   inline/portable source, without external asset requests. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),{inlineDocument}=require(path.join(root,'scripts/inline-preview.cjs')),{partition,packDocument}=require(path.join(root,'scripts/portable-modules.cjs'));
const doc=inlineDocument(root),file=fs.readFileSync(path.join(root,'art/guardian-dossier-portraits.webp')),uri='data:image/webp;base64,'+file.toString('base64');
const head=partition(doc).find(m=>m.key==='@head');A(head&&head.text.includes(uri));A(!doc.includes('art/guardian-dossier-portraits.webp?v='));A(doc.includes('class="guardian-phase-portrait" aria-hidden="true"'));
const payloads=[];const packed=packDocument(head.text,(name,source)=>payloads.push(source)),chunks={},context=vm.createContext({__grimbornChunks:chunks});
for(const script of payloads)vm.runInContext(script,context);const section=packed.segments.find(v=>v.key==='@head');A(section);
const encoded=section.chunks.map(id=>chunks[id]).join(''),decoded=zlib.gunzipSync(Buffer.from(encoded,'base64')).toString('utf8');A.equal(decoded,head.text);A(decoded.includes(uri));
console.log('PASS exact offline source asset embedded and actual portable head segment reconstructed; canonical inline bytes',Buffer.byteLength(doc),', head bytes',Buffer.byteLength(decoded));
