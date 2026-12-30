const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]),raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const html=fs.readFileSync(path.join(root,"index.html"),"utf8"),tags=new Map([...html.matchAll(/<script type="application\/grimborn-guardian" data-region-id="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>[+m[1],m[2]])),forestParts=[...html.matchAll(/<script type="application\/grimborn-guardian" data-region-id="0" data-region-part="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>({part:m[1],src:m[2]})),caveParts=[...html.matchAll(/<script type="application\/grimborn-guardian" data-region-id="1" data-region-part="(\d+)" data-region-parts="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>({part:m[1],total:m[2],src:m[3]})),swampParts=[...html.matchAll(/<script type="application\/grimborn-guardian" data-region-id="3" data-region-part="(\d+)" data-region-parts="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>({part:m[1],total:m[2],src:m[3]})),fortressParts=[...html.matchAll(/<script type="application\/grimborn-guardian" data-region-id="4" data-region-part="(\d+)" data-region-parts="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>({part:m[1],total:m[2],src:m[3]})),villageParts=[...html.matchAll(/<script type="application\/grimborn-guardian" data-region-id="2" data-region-part="(\d+)" data-region-parts="(\d+)" src="([^"]+)"><\/script>/g)].map(m=>({part:m[1],total:m[2],src:m[3]})),queue=[];
const multipartByRegion=new Map();for(const m of html.matchAll(/<script type="application\/grimborn-guardian" data-region-id="(\d+)" data-region-part="(\d+)" data-region-parts="(\d+)" src="([^"]+)"><\/script>/g)){const id=+m[1],a=multipartByRegion.get(id)||[];a.push({part:m[2],total:m[3],src:m[4]});multipartByRegion.set(id,a);}
A.deepEqual(forestParts.map(p=>p.part),["0","1","2"]);
A.deepEqual([...tags.keys()],[1,2,3,4,5,6,7].filter(i=>!multipartByRegion.has(i)));for(const [id,parts] of multipartByRegion){A(parts.length>=2&&parts.length<=(id===2?12:4));A(parts.every((p,i)=>p.part===String(i)&&p.total===String(parts.length)));}
let h=raw.replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?canvas():t==='script'?{attrs:{},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]??null},remove(){}}:el(t)").replace('querySelector:()=>null,querySelectorAll:()=>[],body:',`querySelector:s=>{const m=s.match(/data-region-id="(\\d+)"/);const parts=m&&multipartByRegion.get(+m[1])||[];if(parts.length)return {getAttribute:k=>k==='src'?parts[0].src:k==='data-region-part'?parts[0].part:k==='data-region-parts'?parts[0].total:null};return m&&tags.has(+m[1])?{getAttribute:k=>k==='src'?tags.get(+m[1]):null}:null},querySelectorAll:s=>s.includes('data-region-id="0"')?forestParts.map(p=>({getAttribute:k=>k==='src'?p.src:k==='data-region-part'?p.part:null})):(multipartByRegion.get(+s.match(/data-region-id="(\\d+)"/)?.[1])||[]).map(p=>({getAttribute:k=>k==='src'?p.src:k==='data-region-part'?p.part:k==='data-region-parts'?p.total:null})),head:{appendChild:s=>queue.push(s)},body:`).replace('for(const match of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/g)){','for(const match of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/g)){if(match[1].includes("application/grimborn-motion")||match[1].includes("application/grimborn-guardian"))continue;');
const a=new Function("require","__dirname","canvas","tags","forestParts","caveParts","swampParts","fortressParts","villageParts","multipartByRegion","queue",h+";return load;")(require,__dirname,()=>createCanvas(160,160),tags,forestParts,caveParts,swampParts,fortressParts,villageParts,multipartByRegion,queue)(root,[390,844]),r=a.run;
const id=s=>Number(s.getAttribute("data-region-id")),isRegistration=s=>s.src.includes("guardian-region-register.js"),flush=()=>new Promise(setImmediate);
async function complete(id0,ok=true,registrationOk=true){
 const i=queue.findIndex(s=>id(s)===id0);A(i>=0,"expected queued "+id0);const s=queue.splice(i,1)[0];
 if(isRegistration(s)){A(ok);await register(s,registrationOk);return;}
 if(ok){r(fs.readFileSync(path.join(root,s.src.split("?")[0]),"utf8"));s.onload();}else s.onerror();
 await flush();await flush();
 if(ok){if(multipartByRegion.has(id0)){while(queue.some(s=>id(s)===id0&&!isRegistration(s))){const k=queue.findIndex(s=>id(s)===id0&&!isRegistration(s)),next=queue.splice(k,1)[0];r(fs.readFileSync(path.join(root,next.src.split("?")[0]),"utf8"));next.onload();await flush();await flush();}}const j=queue.findIndex(s=>id(s)===id0&&isRegistration(s));A(j>=0);await register(queue.splice(j,1)[0],registrationOk);}
}
async function register(s,ok){if(ok){r('document.currentScript={getAttribute:k=>k==="data-region-id"?'+JSON.stringify(String(id(s)))+':null}');r(fs.readFileSync(path.join(root,s.src.split("?")[0]),"utf8"));r("delete document.currentScript");s.onload();}else s.onerror();await flush();await flush();}
const queued=()=>queue.map(id).sort((a,b)=>a-b);
const allReady=()=>JSON.parse(r('JSON.stringify(Array.from({length:8},(_,i)=>BossArtV2.readyRegion(i)))'));
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const pixels=cv=>sha(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data);
(async()=>{
 A.deepEqual(allReady(),Array(8).fill(false));A.equal(queue.length,0);
 A.equal(r('BossArtV2.sprite("forest")'),null);A.equal(r('BossArtV2.sprite("village")'),null);A.equal(r('BossArtV2.sprite("12")'),null);A.equal(r('BossArtV2.cacheSize()'),0);
 // No Forest network at title. Entering the menu preloads the actual selected
 // Forest. A failed second chunk resumes only that chunk; a failed registrar
 // does not re-execute any const/push source. Partial art never permits a run.
 const part=()=>{A.equal(queue.length,1);const s=queue[0];return s.src.includes("guardian-region-register")?"register":forestParts.find(p=>p.src===s.src)?.part;};
 async function forestNext(ok=true){const s=queue.shift();A.equal(id(s),0);if(isRegistration(s)){await register(s,ok);return;}if(ok){r(fs.readFileSync(path.join(root,s.src.split("?")[0]),"utf8"));s.onload();}else s.onerror();await flush();await flush();}
 r('enterOpening()');A.equal(part(),"0");A.match(a.get("panel").innerHTML,/Загрузка модели хранителя/);A.equal(r('startStoryRun()'),false);r('selectCampaignMap(0)');A.equal(part(),"0");await forestNext();A.equal(part(),"1");A.equal(r('BossArtV2.sprite("forest")'),null);await forestNext(false);A(!r('BossArtV2.readyRegion(0)'));A.match(a.get("panel").innerHTML,/ПОВТОРИТЬ/);r('selectCampaignMap(0)');A.equal(part(),"1");await forestNext();A.equal(part(),"2");await forestNext();A.equal(part(),"register");A.equal(r('start()'),false);await forestNext(false);A.match(a.get("panel").innerHTML,/ПОВТОРИТЬ/);r('selectCampaignMap(0)');A.equal(part(),"register");await forestNext();A(r('BossArtV2.readyRegion(0)'));A(!r('CampaignMapLoad.active()'));A.equal(r('BossArtV2.sprite("forest").width'),224);
 r('main();start()');A.equal(r('state'),'play');A.equal(queue.length,0);
 r('main();save.campaign.unlocked.fill(true);save.campaign.unlocked[7]=false;main();selectCampaignMap(1)');A.deepEqual(queued(),[1]);A.equal(r('map'),0);A.match(a.get("panel").innerHTML,/Загрузка модели хранителя: Пещера/);A.equal(r('startStoryRun()'),false);
 r('selectCampaignMap(1)');A.deepEqual(queued(),[1]); // duplicate pending request
 r('selectCampaignMap(2)');A.deepEqual(queued(),[1,2]);A.equal(r('map'),0);
 await complete(1);A.equal(r('map'),0);A(r('BossArtV2.readyRegion(1)'));A.match(a.get("panel").innerHTML,/Кровавая деревня/);
 await complete(2,false);A.equal(r('map'),0);A.match(a.get("panel").innerHTML,/Не удалось загрузить модель хранителя: Кровавая деревня/);A.equal(r('start()'),false);
 r('selectCampaignMap(2)');A.deepEqual(queued(),[2]);const villageFirst=queue.shift();A.equal(villageFirst.src,villageParts[0].src);r(fs.readFileSync(path.join(root,villageFirst.src.split("?")[0]),"utf8"));villageFirst.onload();await flush();await flush();A.equal(queue[0].src,villageParts[1].src);A.equal(r('BossArtV2.sprite("village")'),null);await complete(2,false);A.equal(r('map'),0);r('selectCampaignMap(2)');A.equal(queue[0].src,villageParts[1].src);await complete(2,true,false);A.equal(r('map'),0);A(!r('BossArtV2.readyRegion(2)'));A.match(a.get("panel").innerHTML,/Не удалось загрузить модель хранителя/);
 r('selectCampaignMap(2)');A.deepEqual(queued(),[2]);A(isRegistration(queue[0]),"registration retry must not redeclare authored payload");await complete(2);A.equal(r('map'),2);A(r('BossArtV2.readyRegion(2)'));A(!r('CampaignMapLoad.active()'));A.equal(r('state'),'menu');
 // Actual legal selected land run, final spawn, phase threshold and real detached hand.
 r('start();time=1800;var g=spawnFinalGuardian();');A.equal(r('state'),'play');A.equal(r('g.guardianId'),'village');
 r('hit(g,g.max*.35,"melee")');A(r('g.armDetached&&guardianRun.arm.type===12'));A.equal(r('BossArtV2.sprite("village",2,3,0,1,true).width'),224);A.equal(r('BossArtV2.sprite("12",2,3,0,1).width'),224);A.equal(queue.length,0);
 // Navigation away to a shop keeping state=menu cannot allow stale select.
 r('main();selectCampaignMap(3);shop()');A.deepEqual(queued(),[3]);const shop=a.get("panel").innerHTML;await complete(3);A.equal(r('map'),2);A.equal(a.get("panel").innerHTML,shop);
 r('main();selectCampaignMap(3)');A.equal(r('map'),3);A.equal(queue.length,0);
 // Defensive direct entry before an unavailable region: no trial mode mutation.
 r('main();map=4;save.challengeUnlocked=true;openChallenges()');A.equal(r('trialBegin("hunterCount")'),false);A.equal(r('chosenChallenge'),null);A.deepEqual(queued(),[4]);await complete(4);
 r('openChallenges();trialBegin("hunterCount",false)');A.equal(r('state'),'play');A.equal(r('p.challenge.id'),'hunterCount');A.equal(queue.length,0);
 r('main();map=5;state="over"');A.equal(r('retryStoryRun()'),false);A.deepEqual(queued(),[5]);await complete(5);A.equal(r('state'),'menu');
 r('startStoryRun()');A.notEqual(r('state'),'over');A(r('BossArtV2.readyRegion(5)'));A.equal(queue.length,0);
 // Cancel/back on a delayed choice; selecting current loaded map keeps it.
 r('main();selectCampaignMap(6);main()');A.deepEqual(queued(),[6]);const oldMap=r('map');await complete(6);A.equal(r('map'),oldMap);A(!r('CampaignMapLoad.active()'));
 r('selectCampaignMap(6)');A.equal(r('map'),6);A.equal(queue.length,0);
 // Legacy seal-purchase (zero gold): unlock stored once even if art fails;
 // no silent loss or duplicate charge and previous land remains selected.
 r('save.campaign.cleared[6]=true;save.campaign.unlocked[7]=false;main();var beforeGold=save.gold;buyCampaignMap(7)');A.deepEqual(queued(),[7]);
 const saveKey="grimborn_3d_solo_save_v1";const purchased=JSON.parse(a.storage.get(saveKey));A.equal(purchased.campaign.unlocked[7],true);A.equal(purchased.gold,r('beforeGold'));A.equal(r('map'),6);A.equal(r('buyCampaignMap(7)'),false);A.deepEqual(queued(),[7]);
 await complete(7,false);A.equal(JSON.parse(a.storage.get(saveKey)).campaign.unlocked[7],true);A.equal(r('map'),6);
 r('selectCampaignMap(7)');await complete(7);A.equal(r('map'),7);A.deepEqual(allReady(),Array(8).fill(true));
 r('main();selectCampaignMap(0);Expedition.open();Expedition.begin();if(state==="story")StoryUI.skip()');A(r('Expedition.active()'));A.equal(r('state'),'play');A.equal(queue.length,0);
 // Every exact deferred raster is checked against the former eager source.
 // Even without a baseline, prove all 864 poses are actual native 112px art.
 const manifest=JSON.parse(fs.readFileSync(path.join(root,"src/boss-raster-manifest.json"),"utf8"));
 for(const asset of manifest.assets)for(const f of asset.files)A.equal(sha(fs.readFileSync(path.join(root,"src",f.path))),f.sha256);
 let prior=null,changedKeys=[];
 if(baseline){
  const c=vm.createContext({atob,Uint8ClampedArray,document:{createElement:()=>createCanvas(112,112)},c:createCanvas(450,450).getContext("2d"),anim:0,p:{x:0,y:0},Math});
  const old=JSON.parse(fs.readFileSync(path.join(baseline,"src/boss-raster-manifest.json"),"utf8"));
  for(const asset of old.assets)for(const f of asset.files)vm.runInContext(fs.readFileSync(path.join(baseline,"src",f.path),"utf8"),c);
  vm.runInContext(fs.readFileSync(path.join(baseline,"src/boss-art-v2.js"),"utf8"),c);prior=vm.runInContext("BossArtV2",c);const changedAssets=new Set();for(const [key,name,id] of [["cave","ancientCaveGuardianRaster",1],["village","ancientVillageGuardianRaster",2],["swamp","ancientSwampGuardianRaster",3],["fortress","ancientFortressGuardianRaster",4],["cathedral","ancientCathedralGuardianRaster",5],["necropolis","ancientNecropolisGuardianRaster",6],["abyss","ancientAbyssGuardianRaster",7]]){if(multipartByRegion.has(id)&&prior.sourceSize(key)===112){changedAssets.add(name);changedKeys.push(key);if(key==="village")changedKeys.push("12");}}A.deepEqual(manifest.assets.filter(a=>!changedAssets.has(a.name)),old.assets.filter(a=>!changedAssets.has(a.name)));
 }
 const B=r("BossArtV2");let count=0,unchanged=0;const digest=crypto.createHash("sha256");
 for(const [key,detached] of [["cave",false],["village",false],["village",true],["12",false],["swamp",false],["fortress",false],["cathedral",false],["necropolis",false],["abyss",false]])
  for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let slot=0;slot<8;slot++){
   const action=slot<6?0:slot===6?1:2,frame=slot<6?slot:0,cv=B.sprite(key,phase,d,frame,action,detached);A.equal(cv.width,multipartByRegion.has(({cave:1,village:2,"12":2,swamp:3,fortress:4,cathedral:5,necropolis:6,abyss:7})[key])?224:112);const hash=pixels(cv);digest.update(hash);
   if(prior&&!changedKeys.includes(key)){A.equal(hash,pixels(prior.sprite(key,phase,d,frame,action,detached)),[key,detached,phase,d,slot].join(":"));unchanged++;}count++;
  }
 A.equal(count,864);if(prior){for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let slot=0;slot<8;slot++){const args=["forest",phase,d,slot<6?slot:0,slot<6?0:slot===6?1:2];A.equal(pixels(B.sprite(...args)),pixels(prior.sprite(...args)));unchanged++;}A.equal(unchanged,960-(changedKeys.length+(changedKeys.includes("village")?1:0))*96);}A(B.cacheSize()<=B.MAX_CACHE);
 // Corrupt registered declaration: fail closed with explicit reload, not
 // a second attempt to redeclare a const or an inherited procedural body.
 const bad=new Function("require","__dirname","canvas","tags","forestParts","caveParts","swampParts","fortressParts","villageParts","multipartByRegion","queue",h+";return load;")(require,__dirname,()=>createCanvas(160,160),tags,forestParts,caveParts,swampParts,fortressParts,villageParts,multipartByRegion,queue)(root,[390,844]),br=bad.run;
 br("main();save.campaign.unlocked[1]=true;main();selectCampaignMap(1)");
 A.deepEqual(queued(),[1]);const chunk=queue.shift();br("const ancientCaveGuardianRaster=[];");chunk.onload();await flush();await flush();if(caveParts.length){for(let i=1;i<caveParts.length;i++){const part=queue.shift();A.equal(id(part),1);A(!isRegistration(part));br(fs.readFileSync(path.join(root,part.src.split("?")[0]),"utf8"));part.onload();await flush();await flush();}}
 A.equal(queue.length,1);const registrar=queue.shift();A(isRegistration(registrar));br('document.currentScript={getAttribute:k=>k==="data-region-id"?"1":null}');br(fs.readFileSync(path.join(root,registrar.src.split("?")[0]),"utf8"));registrar.onload();await flush();await flush();
 A(br("BossArtV2.brokenRegion(1)"));A(!br("BossArtV2.readyRegion(1)"));A.equal(br('BossArtV2.sprite("cave")'),null);A.equal(br("map"),0);A.equal(br("startStoryRun()"),false);
 A.match(bad.get("panel").innerHTML,/location.reload\(\)/);br("selectCampaignMap(1)");await flush();await flush();A.equal(queue.length,0);

 // Genuine selected-land cancellation during the three Forest chunks.
 const cancelApp=new Function("require","__dirname","canvas","tags","forestParts","caveParts","swampParts","fortressParts","villageParts","multipartByRegion","queue",h+";return load;")(require,__dirname,()=>createCanvas(160,160),tags,forestParts,caveParts,swampParts,fortressParts,villageParts,multipartByRegion,queue)(root,[390,844]),cr=cancelApp.run;
 async function finishQueued(region){const j=queue.findIndex(s=>id(s)===region);A(j>=0);const s=queue.splice(j,1)[0];if(isRegistration(s)){cr('document.currentScript={getAttribute:k=>k==="data-region-id"?'+JSON.stringify(String(region))+':null}');cr(fs.readFileSync(path.join(root,s.src.split("?")[0]),"utf8"));cr('delete document.currentScript');}else cr(fs.readFileSync(path.join(root,s.src.split("?")[0]),"utf8"));s.onload();await flush();await flush();}
 cr('enterOpening();save.campaign.unlocked[1]=true;selectCampaignMap(1)');A.deepEqual(queued(),[0,1]);for(let i=0;i<(caveParts.length||1)+1;i++)await finishQueued(1);A.equal(cr('map'),1);for(let n=0;n<4;n++)await finishQueued(0);A.equal(cr('map'),1);A(cr('BossArtV2.readyRegion(0)'));A(!cr('CampaignMapLoad.active()'));A.equal(queue.length,0);
 console.log(JSON.stringify({parserInert:true,forestInitialBytesDeferred:true,forestChunk2Retry:true,forestRegistrationOnlyRetry:true,forestSelectionCancelled:true,readyOnlySelected:true,staleCancellation:true,errorRetry:true,trialRetryExpedition:true,purchaseOnce:true,villageArm:true,villageChunk2Resume:true,actualRegionalFrames:count,exactUnchangedFrames:unchanged,pixelDigest:digest.digest("hex"),exactBaseline:!!baseline,cache:B.cacheSize()},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
