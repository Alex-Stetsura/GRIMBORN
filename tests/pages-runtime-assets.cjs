const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),config=fs.readFileSync(path.join(root,'_config.yml'),'utf8');
const excluded=[...config.matchAll(/^  - ([^\r\n]+)$/gm)].map(m=>m[1]);A.deepEqual(excluded,['art/source-raster','tests']);
const skip=f=>excluded.some(d=>f===d||f.startsWith(d+'/'));
const refs=new Set(),dirs=new Set(),checkedJS=new Set();
function resolve(rel,base=''){
 if(!rel||/^(?:data:|#|https?:|mailto:|blob:)/i.test(rel))return null;
 rel=rel.split(/[?#]/)[0];if(!rel)return null;
 const f=path.posix.normalize(path.posix.join(path.posix.dirname(base||'index.html'),rel));A(!f.startsWith('../')&&!f.startsWith('/'),f);A(!skip(f),'Runtime dependency excluded: '+f);A(fs.existsSync(path.join(root,f)),'Missing runtime file '+f);refs.add(f);return f;
}
function css(f){const s=fs.readFileSync(path.join(root,f),'utf8');for(const m of s.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/g))resolve(m[1]||m[2]||m[3],f);}
for(const f of ['index.html','coop.html','play.html']){
 resolve(f);const html=fs.readFileSync(path.join(root,f),'utf8');
 for(const m of html.matchAll(/<(?:script|link|img|source)\b[^>]*?\b(?:src|href)=(?:"([^"]+)"|'([^']+)')/gi)){const dep=resolve(m[1]||m[2],f);if(dep?.endsWith('.css'))css(dep);if(dep?.endsWith('.js')&&f!=='play.html')checkedJS.add(dep);}
 for(const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi))for(const url of m[1].matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/g))resolve(url[1]||url[2]||url[3],f);
}
const manifest=JSON.parse(fs.readFileSync(path.join(root,'app.webmanifest'),'utf8'));for(const i of manifest.icons)resolve(i.src,'app.webmanifest');
const parts=JSON.parse(fs.readFileSync(path.join(root,'play-parts/manifest.json'),'utf8'));for(const f of parts.files)resolve(f.name,'play-parts/manifest.json');
for(const f of checkedJS){
 const lines=fs.readFileSync(path.join(root,f),'utf8').split('\n').filter(l=>!/^\s*\/\//.test(l));
 for(const line of lines){
  // The only excluded-tree mentions in runtime JS are source-art comments.
  A(!/(?:^|[\x22\x27\x60])(?:\.?\/?|\.\.\/)*(?:art\/source-raster|tests)\//.test(line),'Runtime source/test reference '+f);
 }
}
for(const id of [0,1,2,3,4,5,6,8,9])A(refs.has('art/hero-portfolios/'+id+'.webp'),'Keep runtime character portrait '+id);
A(refs.has('scripts/vendor/fflate-0.8.2.umd.js'));A(refs.has('app/icon-192.png'));A(refs.has('app/icon-512.png'));A(refs.has('play-parts/payload-b00-00.js'));
const files=execFileSync('git',['ls-files','-z'],{cwd:root}).toString().split('\0').filter(Boolean),bytes=files.reduce((s,f)=>s+fs.statSync(path.join(root,f)).size,0),removed=files.filter(skip).reduce((s,f)=>s+fs.statSync(path.join(root,f)).size,0);
A(removed>300000000);A(bytes-removed<700000000);console.log(JSON.stringify({trackedBytes:bytes,omittedFromPages:removed,upperBoundPublishedBytes:bytes-removed,verifiedRuntimeRefs:refs.size,scriptCount:checkedJS.size,allHeroPortfolios:true,sourceRetainedInGit:true},null,2));
