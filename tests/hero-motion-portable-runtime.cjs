// In addition to portable-play.cjs boot/manifest checks, run the exact inlined
// document with no external script resolver and verify all groups are ready.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{inlineDocument}=require('../scripts/inline-preview.cjs');
const root=path.resolve(__dirname,'..'),raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0],html=inlineDocument(root);
A(!/<script\s+type="application\/grimborn-(?:motion|guardian)"/i.test(html));A(!/<script\b[^>]*\bsrc=/i.test(html));
const h=raw.replace("const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');","const html=inlineHtml;");
const a=new Function('require','__dirname','inlineHtml',h+';return load;')(require,__dirname,html)(root,[390,844]),r=a.run;
A(r('Array.from({length:10},(_,i)=>HeroMotion.readyHero(i)).every(Boolean)'));
A(r('Array.from({length:8},(_,i)=>BossArtV2.readyRegion(i)).every(Boolean)'));
r('enterOpening();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true}');
for(let id=0;id<10;id++){
 r(`heroSelect();selectHero(${id});main();start()`);A.equal(r('hero'),id);A.equal(r('state'),'play');A(r(`HeroMotion.readyHero(${id})`));A.equal(r(`HeroMotion.thumbnail(${id}).width`),160);
}
r('main();save.campaign.unlocked.fill(true)');
for(let id=0;id<8;id++){r(`main();selectCampaignMap(${id});start()`);A.equal(r('map'),id);A.equal(r('state'),'play');A(r(`BossArtV2.readyRegion(${id})`));}
A(r('HeroMotion.cacheSize()<=84'));console.log('PASS exact offline document runtime: all 10 hero and 8 region groups synchronous, all actual selections/start, no script/network resolver, exact authored thumbnails');
