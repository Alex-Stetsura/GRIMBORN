/* Exact parser-inert motion tags and controlled asynchronous delivery of all
 * four forms. Region assets are eagerly evaluated by this harness solely to
 * isolate the hero gate from independent multipart guardian loading. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),tags=new Map([...html.matchAll(/<script type="application\/grimborn-motion" data-motion-id="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>[+m[1],m[2]])),queue=[];
A.equal(tags.size,13);const canvas=()=>createCanvas(160,160);
let h=raw.replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?canvas():el(t)").replace('querySelector:()=>null,querySelectorAll:()=>[],body:',`querySelector:s=>{const m=s.match(/data-motion-id="(\\d+)"/);return m&&tags.has(+m[1])?{getAttribute:k=>k==='src'?tags.get(+m[1]):null}:null},querySelectorAll:()=>[],head:{appendChild:s=>queue.push(s)},body:`).replace('for(const match of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/g)){','for(const match of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/g)){if(match[1].includes("application/grimborn-motion"))continue;');
const a=new Function('require','__dirname','canvas','tags','queue',h+';return load;')(require,__dirname,canvas,tags,queue)(root,[390,844]),r=a.run;
const id=s=>[...tags].find(([,url])=>url===s.src)?.[0],flush=()=>new Promise(setImmediate),queued=()=>queue.map(id).sort((a,b)=>a-b);
async function complete(id0,ok=true){const i=queue.findIndex(s=>id(s)===id0);A(i>=0);const s=queue.splice(i,1)[0];if(ok){r(fs.readFileSync(path.join(root,s.src.split('?')[0]),'utf8'));s.onload();}else s.onerror();await flush();await flush();}
(async()=>{A(r('HeroMotion.readyHero(0)'));A(r('BossArtV2.readyRegion(0)'));A(!r('HeroMotion.readyHero(8)'));A.equal(queue.length,0);r('enterOpening();heroSelect()');const before=r('HeroMotion.thumbnail(8).toDataURL("image/png")');A(r('MenuIcons.hero(8).includes(HeroMotion.thumbnail(8).toDataURL("image/png"))'));
 r('selectHero(8)');A.deepEqual(queued(),[80,81,82,83]);A.equal(r('hero'),0);await complete(80);await complete(81);await complete(82);A.equal(r('hero'),0);await complete(83,false);A(!r('HeroMotion.readyHero(8)'));A.equal(r('hero'),0);
 r('selectHero(8)');A.deepEqual(queued(),[83]);await complete(83);A.equal(r('hero'),8);A(r('HeroMotion.readyHero(8)'));A.equal(r('HeroMotion.thumbnail(8).toDataURL("image/png")'),before);A.equal(queue.length,0);
 r('main();start()');A.equal(r('state'),'play');for(const [f,t] of [0,90,270,600].entries()){r(`time=${t};Archanit.update(0)`);A.equal(r('Archanit.stage(p)'),f);A.equal(r('GraphicsPacks.heroSprite(8,0,0,-1).toDataURL("image/png")'),r(`HeroMotion.action(${80+f},0,0).toDataURL("image/png")`));A.equal(queue.length,0);}A(r('HeroMotion.cacheSize()<=84'));
 console.log('PASS parser-inert four Archanid packs, exact eager thumbnail, all-four readiness, failed pack retry, actual start and four mutation thresholds with no extra fetch/fallback, bounded cache');
})().catch(e=>{console.error(e);process.exit(1)});
