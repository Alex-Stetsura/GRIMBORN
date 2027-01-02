/* Native menu and actual authored portrait proof; no combat ticks, no profile grants. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const prior=fs.readFileSync(path.join(out,'earned-predecessor.json')),won=fs.readFileSync(path.join(out,'witch-earned-profile.json'));
A.equal(sha(prior),'6021e63c5db5181923182895887dfb71af39f39936582bb8b225dcd31ea57031');A.equal(sha(won),'d557f2ef9de04e45dbd5c4318f29d6ee113523e426570e52be12e77bc4f1e2b4');
const nativeCanvas=()=>{const cv=createCanvas(1,1);const original=cv.toDataURL.bind(cv);cv.encodes=0;cv.toDataURL=(...args)=>{cv.encodes++;return original(...args);};return cv;};
let h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?makeCanvas():el('new')");
const storageMark="storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}}));";A(h.includes(storageMark));h=h.replace(storageMark,"storage.set('grimborn_3d_solo_save_v1',profileJSON);");
const load=new Function('require','__dirname','makeCanvas','profileJSON',h+';return load;');
const card=(html)=>[...html.matchAll(/<button class="hero-card [\s\S]*?<\/button>/g)].map(m=>m[0]).find(s=>s.includes('<b>Ведьма</b>'));
for(const [kind,bytes] of [['before',prior],['after',won]]){
 const a=load(require,path.join(root,'tests'),nativeCanvas,bytes.toString())(root,[390,844]),r=a.run;
 A.deepEqual(JSON.parse(r('JSON.stringify(save)')),JSON.parse(bytes.toString()),'native normalized and loaded exact real profile');
 r('enterOpening();heroSelect()');A.equal(r('hero'),0,'fresh menu starts another hero');const menu=a.get('panel').innerHTML,c=card(menu);A(c);fs.writeFileSync(path.join(out,kind+'-native-menu.html'),menu);
 if(kind==='before'){A(!r('heroUnlocked(6)'));A(!r('selectHero(6)'));A(c.includes('disabled')&&c.includes('ЗАБЛОКИРОВАН'));A.equal(r('hero'),0);continue;}
 A(r('heroUnlocked(6)'));A(c.includes('onclick="selectHero(6)"')&&c.includes('ДОСТУПЕН')&&!c.includes('disabled'));
 const pngURI=c.match(/<img src="([^"]+)"/)?.[1];A(pngURI&&pngURI.startsWith('data:image/png;base64,')&&pngURI.length>100);A.equal(pngURI,r("GraphicsPacks.heroSprite(6,0,0,-1).toDataURL('image/png')"),'actual live idle hero art, byte identical');fs.writeFileSync(path.join(out,'witch-native-avatar.png'),Buffer.from(pngURI.split(',')[1],'base64'));
 A(r('selectHero(6)'));A.equal(r('hero'),6);A.equal(r('state'),'heroes');const selected=card(a.get('panel').innerHTML);A(selected.includes('ВЫБРАН')&&selected.includes('class="hero-card selected"'));fs.writeFileSync(path.join(out,'selected-native-menu.html'),a.get('panel').innerHTML);
 r('main();startNormalRun(false)');A.equal(r('state'),'play');A.equal(r('hero'),6);A(!r('p.challenge'));A.equal(r('p.lv'),1);A(r('heroUltimateUnlocked()'));A.deepEqual(JSON.parse(r('JSON.stringify(save)')),JSON.parse(bytes.toString()),'selection/start no profile mutations');
 console.log(JSON.stringify({nativeMenu:true,portrait:{bytes:Buffer.from(pngURI.split(',')[1],'base64').length,sha256:sha(Buffer.from(pngURI.split(',')[1],'base64')),equalsLiveAtlas:true},beforeStatus:'ЗАБЛОКИРОВАН',afterStatus:'ДОСТУПЕН',selectedStatus:'ВЫБРАН',beforeHero:0,afterHero:6,ordinaryStart:{hp:r('p.hp'),damage:r('p.damage'),speed:r('p.speed'),radius:r('p.hexRadius'),level:r('p.lv'),challenge:r('p.challenge'),scroll:r('heroUltimateUnlocked()')},physicalIPhone:false},null,2));
}
