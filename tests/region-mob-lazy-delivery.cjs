/* Exact selected-only classic-script delivery, real engine visual parity.
   The controller drives the real async loaders; no game source modifications. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);A(before,'Exact base checkout required');
const H=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const parse=dir=>[...fs.readFileSync(path.join(dir,'index.html'),'utf8').matchAll(/<script\b([^>]*)>/g)].map(t=>Object.fromEntries([...t[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]))).filter(t=>t.src);

const tags=parse(root),pairs=tags.filter(t=>t.type==='application/grimborn-recurring');A.equal(pairs.length,6);const mobs=tags.filter(t=>t.type==='application/grimborn-mob');A.equal(new Set(mobs.map(x=>x['data-mob-pack'])).size,mobs.length);A(mobs.some(x=>x['data-mob-pack']==='incense-bearer-art'&&x['data-mob-region']==='5'));const onlyIncense=process.argv.includes('--only-incense'),onlyBeacon=process.argv.includes('--only-beacon'),onlyArsenal=process.argv.includes('--only-arsenal'),onlyCathedralSeal=process.argv.includes('--only-cathedral-seal'),exactExisting=process.argv.includes('--exact-existing'),onlyProps=onlyBeacon||onlyArsenal||onlyCathedralSeal||exactExisting;if(onlyCathedralSeal)A(mobs.some(x=>x['data-mob-pack']==='cathedral-seal-art'&&x['data-mob-region']==='5'));if(onlyArsenal)A(mobs.some(x=>x['data-mob-pack']==='fortress-arsenal-art'&&x['data-mob-region']==='4'));if(onlyBeacon)A(mobs.some(x=>x['data-mob-pack']==='swamp-beacon-art'&&x['data-mob-region']==='3'));if(onlyIncense||onlyProps)A.equal(mobs.length,parse(before).filter(t=>t.type==='application/grimborn-mob').length+(exactExisting?0:1));
const selectedPairs=[[],["troll-executioner"],["troll-executioner","ghoul-trapper"],["ghoul-trapper","drowned-legionary"],["drowned-legionary","marksman-gargoyle"],["marksman-gargoyle","monk-guard"],["monk-guard","chariot-knight"],["chariot-knight"]];
const selected=(a,id)=>a.queue.every(s=>kind(s)==='pair'?selectedPairs[id].includes(s.getAttribute('data-recurring-pair')):getId(s)===id);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),pixels=cv=>sha(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data),flush=()=>new Promise(setImmediate);
const getId=s=>Number(s.getAttribute('data-mob-region')??s.getAttribute('data-region-id')),kind=s=>s.getAttribute('data-recurring-pair')!==null?'pair':s.getAttribute('data-mob-region')!==null?'mob':s.getAttribute('data-region-id')!==null?'guardian':'hero';
function fixture(dir,lazy){
 const sourceTags=parse(dir),queue=[],attempt=[],executed=[];
 const selector=(s,all=false)=>{const t=s.match(/script\[type="([^"]+)"\]/)?.[1],filters=[...s.matchAll(/\[([\w-]+)="([^"]+)"\]/g)].map(m=>[m[1],m[2]]);
  let candidates=sourceTags.filter(x=>x.type===t&&filters.every(([k,v])=>x[k]===v));let nodes=candidates.map(x=>({getAttribute:k=>x[k]??null}));return all?nodes:nodes[0]??null;};
 let h=H.replace('let capture=false;', "let capture=false;const nativeGame=makeCanvas(viewport[0],viewport[1]);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?makeCanvas(80,80):t==='script'?{attrs:{},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]??null},remove(){}}:el(t)").replace('querySelector:()=>null,querySelectorAll:()=>[],body:',"querySelector:s=>selector(s),querySelectorAll:s=>selector(s,true),head:{appendChild:s=>{queue.push(s);attempt.push({kind:s.getAttribute('data-recurring-pair')!==null?'pair':s.getAttribute('data-mob-region')!==null?'mob':s.getAttribute('data-region-id')!==null?'guardian':'hero',region:s.getAttribute('data-recurring-pair')??s.getAttribute('data-mob-region')??s.getAttribute('data-region-id'),src:s.src});}},body:").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
 if(lazy)h=h.replace("const src=match[1].match(/src=\"([^\"]+)\"/);","const src=match[1].match(/src=\"([^\"]+)\"/);if(/type=\"application\\/grimborn-(?:mob|guardian|motion|recurring)\"/.test(match[1]))continue;");
 const a=new Function('require','__dirname','makeCanvas','selector','queue','attempt',h+';return load;')(require,path.join(root,'tests'),createCanvas,selector,queue,attempt)(dir,[390,844]),r=a.run;
 async function step(s,ok=true,run=true){
  const n=queue.indexOf(s);A(n>=0);queue.splice(n,1);
  if(ok){if(run){if(s.src.includes('guardian-region-register.js'))r('document.currentScript={getAttribute:k=>k==="data-region-id"?'+JSON.stringify(String(getId(s)))+':null}');
    if(s.src.includes('recurring-region-register.js'))r('document.currentScript={getAttribute:k=>k==="data-recurring-pair"?'+JSON.stringify(s.getAttribute('data-recurring-pair'))+':null}');
    r(fs.readFileSync(path.join(dir,s.src.split('?')[0]),'utf8'));r('delete document.currentScript');executed.push({kind:kind(s),region:getId(s),pair:s.getAttribute('data-recurring-pair'),src:s.src});}s.onload();}
  else s.onerror();
  await flush();await flush();
 }
 async function drain(id,which){for(let retries=0;retries<60;retries++){const q=queue.find(s=>(which?kind(s)===which:true)&&(id===null||getId(s)===id||kind(s)==='pair'));if(!q){await flush();if(!queue.find(s=>(which?kind(s)===which:true)&&(id===null||getId(s)===id||kind(s)==='pair')))return;continue;}await step(q);}throw Error('Nonterminating queue');}
 return{...a,queue,attempt,executed,step,drain};
}
const mapTypes=[[0,1,2,3,4,5,6],[8,9,13,14,15,16,17,18,20],[10,11,12,41,42,43,44],[21,22,23,24,45,46],[25,26,27,28,47,48],[29,30,31,32,49,50],[33,34,35,36,51,52],[37,38,39,40,53,54]];
const keys=[[],[],[10,11,41,42,43,44],[21,22,24,45,46],[25,26,27,28,47,48],[29,30,31,49,50],[33,34,35,36,51,52,510],[37,38,39,40,53,54]];
const state=(a,s)=>JSON.parse(a.run('JSON.stringify('+s+')'));
const readiness=a=>state(a,'Array.from({length:8},(_,i)=>RegionMobArt.ready(i))');
function scene(a,map){
 a.resetSeed();a.run(`main();hero=2;level=0;map=${map};save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.renderResolution='auto';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;time=600;anim=.18;mx=my=0;keys={};enemies=[];shots=[];fx=[];gems=[];var __ids=${JSON.stringify(mapTypes[map])};for(let i=0;i<__ids.length;i++){enemies.push({type:__ids[i],hp:100,max:100,dead:false,big:false,x:p.x+(i%3-1)*60,y:p.y-130+Math.floor(i/3)*85,speed:30,damage:0,frozen:0,hit:0,inv:0,nightCD:9999,attackAnim:0,nightWarn:0,nightActive:0,nightDash:0,caveDash:0,caveWarn:0,seed:i+1});}render()`);
 A.equal(a.run('state'),'play');
 return{screen:pixels(a.nativeGame),state:state(a,'({p,time,map,level,enemies,save,gold,kills,W,H})')};
}
(async()=>{
 if(process.argv[3]==='--broken'){
  const bad=fixture(root,true),br=bad.run;
  br('main();save.campaign.unlocked.fill(true);map=4;state="over"');A.equal(br('retryStoryRun()'),false);A.equal(br('state'),'menu');A(selected(bad,4));A(bad.queue.some(s=>kind(s)==='mob'));
  // Cancel the direct restore intent, then simulate fetched-but-unregistered
  // classic script in a separate selected region. It is not safe to redeclare.
  br('main();selectCampaignMap(2)');const first=bad.queue.find(s=>kind(s)==='mob'&&getId(s)===2);A(first);await bad.step(first,true,false);await bad.drain(2,'guardian');
  A(br('RegionMobArt.brokenRegion(2)'));A(!br('RegionMobArt.ready(2)'));A(!br('CampaignMapLoad.ready(2)'));A.match(bad.get('panel').innerHTML,/location.reload\(\)/);A.equal(br('start()'),false);
  const old=bad.attempt.filter(q=>q.kind==='mob'&&q.region==='2').length;br('selectCampaignMap(2)');await flush();A.equal(bad.attempt.filter(q=>q.kind==='mob'&&q.region==='2').length,old);A.match(bad.get('panel').innerHTML,/ПЕРЕЗАГРУЗИТЬ/);
  await bad.drain(4);A.equal(br('map'),4);A(!br('RegionMobArt.ready(2)'));console.log('PASS direct retry gate + selected-only request, corrupt completed classic script fails closed/reload, no duplicate execution, cancelled previous selection not committed');return;
 }
 const a=fixture(root,true),r=a.run,old=fixture(before,false),b=old.run,seen=new Set(),results=[];
 A.deepEqual(readiness(a),[true,false,false,false,false,false,false,false]);A.equal(a.queue.length,0);A.equal(r('Object.keys(LateSpeciesArtData).length'),0);
 r('enterOpening()');A(a.queue.every(s=>kind(s)==='guardian'&&getId(s)===0));await a.drain(0);A(r('CampaignMapLoad.ready(0)'));A.equal(r('map'),0);A.equal(a.queue.length,0);
 r('main();save.campaign.unlocked.fill(true);main();selectCampaignMap(1)');A(selected(a,1));await a.drain(1);A(r('CampaignMapLoad.ready(1)'));A.equal(r('map'),1);A.equal(r('Object.keys(LateSpeciesArtData).length'),0);
 // Select a real authored hero; no mob request from the existing hero loader.
 r('heroSelect();selectHero(2)');A(a.queue.every(s=>kind(s)==='hero'));await a.drain(null,'hero');A(r('HeroMotion.readyHero(2)'));A.equal(r('hero'),2);r('main()');
 const stale=r('MobArtV2.sprite(10,0,0,0)');A.equal(stale.width,80);r('selectCampaignMap(2)');A.equal(r('map'),1);A.equal(r('start()'),false);
 A(selected(a,2));const first=a.queue.find(s=>kind(s)==='mob');A(first);await a.step(first);const second=a.queue.find(s=>kind(s)==='mob');A(second);await a.step(second,false);await a.drain(2,'guardian');
 A(!r('RegionMobArt.ready(2)'));A(r('BossArtV2.readyRegion(2)'));A.equal(r('map'),1);A.equal(r('start()'),false);A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);
 r('selectCampaignMap(2)');await flush();A.equal(a.queue.filter(s=>kind(s)==='mob').length,1);A.equal(a.queue.find(s=>kind(s)==='mob').src,second.src);r('selectCampaignMap(2)');A.equal(a.queue.filter(s=>kind(s)==='mob').length,1);await a.drain(2);A.equal(r('map'),2);A(r('CampaignMapLoad.ready(2)'));A.equal(r('MobArtV2.sprite(10,0,0,0).width'),112);
 A.notEqual(r('MobArtV2.sprite(10,0,0,0)'),stale);A.equal(pixels(r('MobArtV2.sprite(10,0,0,0)')),pixels(b('MobArtV2.sprite(10,0,0,0)')));
 // Cancel while both selected-region chains in flight; fetched bytes retained,
 // but old map remains and no stale delayed menu overwrite.
 if(onlyBeacon){
  A(!r('window.SwampBeaconArt'));r('selectCampaignMap(3)');A(selected(a,3));A.equal(r('map'),2);let failed=false;
  for(let j=0;j<90&&!failed;j++){
   const q=a.queue.find(s=>kind(s)==='mob'&&s.getAttribute('data-mob-pack')==='swamp-beacon-art');
   if(q){await a.step(q,false);failed=true;break;}
   if(a.queue.length)await a.step(a.queue[0]);else await flush();
  }
  A(failed,'new beacon pack requested lazily');await a.drain(3);A.equal(r('map'),2);A(!r('RegionMobArt.ready(3)'));A.equal(r('start()'),false);A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);
  r('selectCampaignMap(3);main()');await flush();A(selected(a,3));A(a.queue.some(s=>s.getAttribute('data-mob-pack')==='swamp-beacon-art'));await a.drain(3);
  A.equal(r('map'),2);A(!r('CampaignMapLoad.active()'));A(r('RegionMobArt.ready(3)'));r('selectCampaignMap(3)');A.equal(r('map'),3);A.equal(a.queue.length,0);A.equal(r('SwampBeaconArt.sprite("lit").width'),192);
 }else{r('selectCampaignMap(3);main()');A(selected(a,3));await a.drain(3);A.equal(r('map'),2);A(!r('CampaignMapLoad.active()'));A(r('RegionMobArt.ready(3)'));r('selectCampaignMap(3)');A.equal(r('map'),3);A.equal(a.queue.length,0);}
 // Remaining four regions, no cross-region speculative requests.
 for(let i=4;i<8;i++){
  const staleIncense=i===5?r('MobArtV2.sprite(32,0,0,0)'):null;if(staleIncense)A.equal(staleIncense.width,80);
  r(`main();selectCampaignMap(${i})`);A.equal(r('map'),i-1);A.equal(r('start()'),false);A(selected(a,i));
  if(i===4&&onlyArsenal){
   A(!r('window.FortressArsenalArt'));let failed=false;
   for(let j=0;j<90&&!failed;j++){
    const q=a.queue.find(s=>kind(s)==='mob'&&s.getAttribute('data-mob-pack')==='fortress-arsenal-art');
    if(q){await a.step(q,false);failed=true;break;}
    if(a.queue.length)await a.step(a.queue[0]);else await flush();
   }
   A(failed,'new arsenal pack requested lazily');await a.drain(i);A.equal(r('map'),3);A(!r('RegionMobArt.ready(4)'));A.equal(r('start()'),false);A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);
   r('selectCampaignMap(4)');await flush();A(selected(a,4));A(a.queue.some(s=>s.getAttribute('data-mob-pack')==='fortress-arsenal-art'));
  }
  if(i===5&&onlyCathedralSeal){
   A(!r('window.CathedralSealArt'));let failed=false;
   for(let j=0;j<90&&!failed;j++){const q=a.queue.find(s=>kind(s)==='mob'&&s.getAttribute('data-mob-pack')==='cathedral-seal-art');if(q){await a.step(q,false);failed=true;break;}if(a.queue.length)await a.step(a.queue[0]);else await flush();}
   A(failed,'new seal pack requested lazily');await a.drain(i);A.equal(r('map'),4);A(!r('RegionMobArt.ready(5)'));A.equal(r('start()'),false);A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);r('selectCampaignMap(5)');await flush();A(selected(a,5));A(a.queue.some(s=>s.getAttribute('data-mob-pack')==='cathedral-seal-art'));
  }else if(i===5){
   // Simulate loss of the new pack specifically. Keep Fortress selected,
   // refuse partial start, reload the missing pack and invalidate stale 80px.
   let failed=false;
   for(let j=0;j<90&&!failed;j++){
    const q=a.queue.find(s=>kind(s)==='mob'&&s.getAttribute('data-mob-pack')==='incense-bearer-art');
    if(q){await a.step(q,false);failed=true;break;}
    if(a.queue.length)await a.step(a.queue[0]);else await flush();
   }
   A(failed,'new incense pack requested lazily');await a.drain(i);A.equal(r('map'),4);A(!r('RegionMobArt.ready(5)'));A.equal(r('start()'),false);A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);
   r('selectCampaignMap(5)');await flush();A(selected(a,5));A(a.queue.some(s=>s.getAttribute('data-mob-pack')==='incense-bearer-art'));
  }
  await a.drain(i);A.equal(r('map'),i);A(r(`CampaignMapLoad.ready(${i})`));A.equal(a.queue.length,0);
  if(i===5&&onlyCathedralSeal)A.equal(r('CathedralSealArt.sprite(0).width'),192);
  if(i===4&&onlyArsenal)A.equal(r('FortressArsenalArt.sprite("locked").width'),192);
  if(staleIncense){const native=r('MobArtV2.sprite(32,0,0,0)');A.equal(native.width,192);A.notEqual(native,staleIncense);}
 }
 A.deepEqual(readiness(a),Array(8).fill(true));A.equal(r('Object.keys(LateSpeciesArtData).length'),11);A.equal(a.executed.filter(x=>x.kind==='mob').length,mobs.length);for(const q of a.executed.filter(x=>x.kind==='mob')){A(!seen.has(q.src));seen.add(q.src);}
 // Exact runtime actor native frame parity after real selected-only loading.
 let normal=0,late=0,hungry=0;
 for(let map=2;map<8;map++)for(const id of keys[map]){
  if(id>=45){const n=id===510?1:16;for(let i=0;i<n;i++){const f=`LateSpeciesArt.sprite(${id},${i%4},${Math.floor(i/4)})`;if(!onlyIncense&&!onlyProps&&(id===53||id===54)){A.equal(r(f).width,192,f);A.notEqual(pixels(r(f)),pixels(b(f)),f);}else A.equal(pixels(r(f)),pixels(b(f)),f);late++;}}
  else for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let action=0;action<3;action++){const q=`MobArtV2.sprite(${id},${d},${f},${action})`;if(!onlyProps&&(id===32||!onlyIncense&&[34,37,38].includes(id))){A.equal(r(q).width,192,q);A.notEqual(pixels(r(q)),pixels(b(q)),q);}else A.equal(pixels(r(q)),pixels(b(q)),q);normal++;}
 }
 for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let i=0;i<8;i++){const q=`BossArtV2.sprite("11",${phase},${d},${i<6?i:0},${i<6?0:i===6?1:2})`;A.equal(pixels(r(q)),pixels(b(q)),q);hungry++;}
 A(r('MobArtV2.cacheSize()<=288&&LateSpeciesArt.cacheSize()<=64'));
 // Exact actual game world renders + authoritative gameplay state all 8 maps.
 for(let map=0;map<8;map++){const x=scene(old,map),y=scene(a,map);if(onlyProps||(onlyIncense?map!==5:![2,3,4,5,6,7].includes(map)))A.equal(x.screen,y.screen,'native screen map '+map);else if(onlyIncense&&map===5)A.notEqual(x.screen,y.screen,'native screen Cathedral changes');A.deepEqual(x.state,y.state,'state map '+map);results.push({map,beforeHash:x.screen,afterHash:y.screen,nativePixelsIdentical:x.screen===y.screen,bodyCount:mapTypes[map].length});}
 // Read-only API, no duplicate network and all completed regional assets durable.
 A.equal(a.queue.length,0);A.equal(a.executed.filter(x=>x.kind==='mob').length,mobs.length);
 const out={ordinaryNative:normal,lateNative:late,hungryNative:hungry,world:results,registeredMobParts:seen.size,selectedOnly:true,partialFailureRetry:true,staleCancellation:true,fallbackCacheInvalidation:true,existingHeroGate:true};
 fs.writeFileSync(path.join(root,'region-mob-lazy-proof.json'),JSON.stringify(out,null,2));console.log('PASS',JSON.stringify(out));
})().catch(e=>{console.error(e);process.exit(1)});
