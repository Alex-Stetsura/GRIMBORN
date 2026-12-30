// Simulate actual parser semantics: inert motion script tags are not executed.
// A controllable dynamic script queue exercises load/retry/cancel races.
// The separate Forest HD pack is pre-evaluated to isolate hero loading.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),tags=new Map([...html.matchAll(/<script type="application\/grimborn-motion" data-motion-id="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>[+m[1],m[2]])),queue=[];
A.equal(tags.size,13); // all non-default groups, including four Arachnid forms and bat
function canvas(){return createCanvas(160,160);}
let h=raw.replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?canvas():el(t)").replace('querySelector:()=>null,querySelectorAll:()=>[],body:',`querySelector:s=>{const m=s.match(/data-motion-id="(\\d+)"/);return m&&tags.has(+m[1])?{getAttribute:k=>k==='src'?tags.get(+m[1]):null}:null},querySelectorAll:()=>[],head:{appendChild:s=>queue.push(s)},body:`).replace('for(const match of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/g)){','for(const match of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/g)){if(match[1].includes("application/grimborn-motion")||(match[1].includes("application/grimborn-guardian")&&!match[1].includes(`data-region-id="0"`)))continue;');
const a=new Function('require','__dirname','canvas','tags','queue',h+';return load;')(require,__dirname,canvas,tags,queue)(root,[390,844]),r=a.run;
const id=s=>[...tags].find(([,url])=>url===s.src)?.[0],flush=()=>new Promise(setImmediate);
async function complete(id0,ok=true){const i=queue.findIndex(s=>id(s)===id0);A(i>=0,'expected queued '+id0);const s=queue.splice(i,1)[0];if(ok){r(fs.readFileSync(path.join(root,s.src.split('?')[0]),'utf8'));s.onload();}else s.onerror();await flush();await flush();}
function queued(){return queue.map(id).sort((a,b)=>a-b);}
async function run(){
 A(r('HeroMotion.readyHero(0)'));A(r('StoryHeroNeutral.sprite(0,0).width===320'));for(let i=1;i<10;i++){A(!r(`HeroMotion.neutralFrames(${i})`));A(!r(`StoryHeroNeutral.sprite(${i},1)`));}A(r('BossArtV2.readyRegion(0)'));A(!r('BossArtV2.readyRegion(1)'));for(let i=1;i<10;i++)A(!r(`HeroMotion.readyHero(${i})`));A.equal(queue.length,0);
 r('enterOpening();heroSelect();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true}');const originalSave=r('JSON.stringify(save)');
 // Actual eager exact thumbnails without fetching any missing full pack.
 const thumbs=JSON.parse(r(`JSON.stringify(Array.from({length:10},(_,i)=>({id:i,src:HeroMotion.thumbnail(i).toDataURL('image/png'),width:HeroMotion.thumbnail(i).width,markup:MenuIcons.hero(i)})))`));A(thumbs.every(q=>q.width===160&&q.markup.includes(q.src)));A.equal(queue.length,0);A.equal(new Set(thumbs.map(q=>q.src)).size,10);
 // Default exact body can start immediately, no network queue.
 r('main();start();');A.equal(r('state'),'play');A.equal(queue.length,0);r('main();heroSelect();selectHero(1)');A.deepEqual(queued(),[1]);A.equal(r('hero'),0);A.match(a.get('panel').innerHTML,/Загрузка модели: Некромант/);await complete(1);A.equal(r('hero'),1);A(r('HeroMotion.readyHero(1)'));A.equal(r('state'),'heroes');
 // Slow previous request cannot unexpectedly overwrite later choice.
 r('selectHero(2);selectHero(0)');A.equal(r('hero'),0);A.deepEqual(queued(),[2]);await complete(2);A.equal(r('hero'),0);A(r('HeroMotion.readyHero(2)'));A(r('StoryHeroNeutral.sprite(2,1).width===320'));
 r('selectHero(9)');A.deepEqual(queued(),[9]);await complete(9,false);A.equal(r('hero'),0);A.match(a.get('panel').innerHTML,/Не удалось загрузить модель: Глашатай/);r('selectHero(9)');A.deepEqual(queued(),[9]);await complete(9);A.equal(r('hero'),9);
 // Locked-profile selection still observes original unlock rules.
 r('save.morbiusHero=false;heroSelect();selectHero(3)');A.equal(queue.length,0);A.equal(r('hero'),9);r('save.morbiusHero=true;selectHero(3)');A.deepEqual(queued(),[3,90]);await complete(3);A.equal(r('hero'),9);A(!r('HeroMotion.readyHero(3)'));await complete(90);A.equal(r('hero'),3);A(r('HeroMotion.readyHero(3)'));A.equal(r('HeroMotion.dashBat(0).width'),160);
 // Arachnid must have every actual future form, not merely stage zero.
 r('selectHero(8)');A.deepEqual(queued(),[80,81,82,83]);await complete(80);await complete(81);await complete(82);A.equal(r('hero'),3);A(!r('HeroMotion.readyHero(8)'));await complete(83,false);A.equal(r('hero'),3);r('selectHero(8)');A.deepEqual(queued(),[83]);await complete(83);A.equal(r('hero'),8);A(r('HeroMotion.readyHero(8)'));
 for(const id0 of [80,81,82,83])A.equal(r(`HeroMotion.action(${id0},0,0).width`),160);
 // Controlled threshold crossings through the actual mutation update, with
 // the already loaded group: no network or old fallback at any transition.
 r('main();start();');for(const [stage,t] of [[0,0],[1,90],[2,270],[3,600]]){r(`time=${t};Archanit.update(.04)`);A.equal(r('Archanit.stage(p)'),stage);A.equal(r('GraphicsPacks.heroSprite(8,0,0,-1).toDataURL("image/png")'),r(`HeroMotion.action(${80+stage},0,0).toDataURL("image/png")`));A.equal(queue.length,0);}r('main();heroSelect()');
 // Back cancels selection; late asset remains useful in cache but never starts.
 r('selectHero(7);main()');A.deepEqual(queued(),[7]);await complete(7);A.equal(r('hero'),8);A.equal(r('state'),'menu');r('heroSelect();selectHero(7)');A.equal(r('hero'),7);A.equal(queue.length,0);
 // Existing profile gallery chooses only after exact source pack is available.
 r('HeroProfiles.open(4,0);selectHero(4)');A.deepEqual(queued(),[4]);A.equal(r('hero'),7);await complete(4);A.equal(r('hero'),4);
 // Defensive central gate: a hypothetical restored unloaded selected actor
 // cannot initialize a run. Native normal starts still work after readiness.
 r('main();hero=6');const before=r('JSON.stringify({time,state,hero,p,save})');A.equal(r('start()'),false);A.equal(r('state'),'heroes');A.equal(r('hero'),6);A.deepEqual(queued(),[6]);await complete(6);A(r('HeroMotion.readyHero(6)'));r('main();start()');A.equal(r('state'),'play');A.equal(r('hero'),6);
 // Every public run entry point rejects an unavailable restored selection
 // before mode preparation; all share one pending pack, no duplicate fetch.
 r('main();hero=5');A.equal(r('startStoryRun()'),false);A.equal(r('state'),'heroes');A.deepEqual(queued(),[5]);
 r('main();hero=5;save.challengeUnlocked=true;openChallenges()');A.equal(r('trialBegin("hunterCount")'),false);A.equal(r('chosenChallenge'),null);A.equal(r('state'),'heroes');A.deepEqual(queued(),[5]);
 r('main();hero=5;Expedition.open()');A.equal(r('Expedition.begin()'),false);A.equal(r('Expedition.active()'),false);A.equal(r('state'),'heroes');A.deepEqual(queued(),[5]);
 r('main();hero=5;state="over"');A.equal(r('retryStoryRun()'),false);A.equal(r('state'),'heroes');A.deepEqual(queued(),[5]);await complete(5);A(r('HeroMotion.readyHero(5)'));A.equal(r('hero'),5);r('save.challengeUnlocked=false');
 // Every eager thumbnail stays byte-identical to full loaded pose.
 for(const q of thumbs)if(r(`HeroMotion.readyHero(${q.id})`))A.equal(r(`HeroMotion.thumbnail(${q.id}).toDataURL('image/png')`),q.src);
 for(let i=0;i<10;i++){A(r(`HeroMotion.readyHero(${i})`));for(const d of [0,1])A(r(`StoryHeroNeutral.sprite(${i},${d}).width===320`));}
 A.equal(r('JSON.stringify(save)'),originalSave);A(r('HeroMotion.cacheSize()<=84'));
 // A failed core download is not permission to expose the old body.
 r('main();delete window.HeroMotion;main()');A.doesNotMatch(r('MenuIcons.hero(0)'),/<img/);A.equal(r('start()'),false);A.equal(r('state'),'heroes');A.match(a.get('panel').innerHTML,/Не удалось загрузить модель/);A.match(a.get('panel').innerHTML,/location.reload\(\)/);
 console.log('PASS parser-inert real index, exact native thumbs, default start, slow selection, stale cancel/back, error retry, locked profile, Morbius bat, all Arachnid groups, central gate, unchanged save/cache');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
