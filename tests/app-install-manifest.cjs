// Canonical HTTPS install target, original opaque brand icons, offline split.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),url=new URL('https://alex-stetsura.github.io/GRIMBORN/'),manifest=JSON.parse(fs.readFileSync(path.join(root,'app.webmanifest'),'utf8')),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
A.equal(new URL(manifest.id,url).href,url.href);A.equal(new URL(manifest.start_url,url).href,url.href);A.equal(new URL(manifest.scope,url).href,url.href);A.equal(manifest.display,'standalone');A.equal(manifest.name,'GRIMBORN');A.equal(manifest.short_name,'GRIMBORN');A.equal(manifest.orientation,'any');
A.match(html,/<link rel="manifest" href="app\.webmanifest">/);A.match(html,/<meta name="apple-mobile-web-app-capable" content="yes">/);A.match(html,/<meta name="viewport"[^>]*viewport-fit=cover/);A.match(html,/<link rel="apple-touch-icon" sizes="180x180" href="app\/icon-180\.png">/);
A.equal(manifest.icons.length,2);A.deepEqual(manifest.icons.map(i=>i.sizes),['192x192','512x512']);A(manifest.icons.every(i=>i.src.startsWith('app/')&&i.purpose.includes('maskable')&&i.type==='image/png'));
(async()=>{for(const n of [180,192,512]){const img=await loadImage(fs.readFileSync(path.join(root,'app',`icon-${n}.png`)));A.equal(img.width,n);A.equal(img.height,n);const cv=createCanvas(n,n),g=cv.getContext('2d');g.drawImage(img,0,0);const rgba=g.getImageData(0,0,n,n).data;let opaque=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i]===255)opaque++;A.equal(opaque,n*n);}
// Portable generation removes links, while retaining the canonical actual JS
// and same saved profile schema. Never introduce stale service-worker caches.
const inliner=fs.readFileSync(path.join(root,'scripts/inline-preview.cjs'),'utf8');A(inliner.includes('manifest|apple-touch-icon'));A(!/navigator\.serviceWorker\.register\(/.test(html));
console.log('PASS stable GitHub app ID/start/scope, standalone, safe-area/Apple links, 180/192/512 opaque originals, portable excludes network install links; no native iPhone claim');})().catch(e=>{console.error(e);process.exit(1)});
