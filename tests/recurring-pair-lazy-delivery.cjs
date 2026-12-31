/* Exact selected-only classic-script delivery, real engine visual parity.
   The controller drives the real async loaders; no game source modifications. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);A(before,'Exact base checkout required');
const H=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const parse=dir=>[...fs.readFileSync(path.join(dir,'index.html'),'utf8').matchAll(/<script\b([^>]*)>/g)].map(t=>Object.fromEntries([...t[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]))).filter(t=>t.src);

const tags=parse(root),pairs=tags.filter(t=>t.type==='application/grimborn-recurring');A.equal(pairs.length,6);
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
 a.resetSeed();a.run(`main();hero=2;level=0;map=${map};save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.renderResolution='auto';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;time=600;anim=.18;mx=my=0;keys={};enemies=[];shots=[];fx=[];gems=[];var __ids=${JSON.stringify(mapTypes[map])};for(let i=0;i<__ids.length;i++){enemies.push({type:__ids[i],hp:100,max:100,dead:false,big:false,x:p.x+(i%3-1)*60,y:p.y-130+Math.floor(i/3)*85,speed:30,damage:0,frozen:0,hit:0,inv:0,nightCD:9999,attackAnim:0,nightWarn:0,nightActive:0,nightDash:0,caveDash:0,caveWarn:0,seed:i+1});}for(let i=0;i<2;i++){spawn(true);let e=enemies.at(-1);e.x=p.x+(i?85:-85);e.y=p.y+130;e.phase=2+i;}render()`);
 A.equal(a.run('state'),'play');
 return{screen:pixels(a.nativeGame),state:state(a,'({p,time,map,level,enemies,save,gold,kills,W,H})')};
}

const pairIds=['troll-executioner','ghoul-trapper','drowned-legionary','marksman-gargoyle','monk-guard','chariot-knight'],mapPairs=[[],[0],[0,1],[1,2],[2,3],[3,4],[4,5],[5]].map(a=>a.map(i=>pairIds[i]));
const pairKeys=[[8,10],[11,22],[21,25],[26,30],[29,33],[34,37]];
const pairName=s=>s.getAttribute('data-recurring-pair'),pack=s=>!s.src.includes('recurring-region-register');
function attempts(a,id){return a.attempt.filter(q=>q.kind==='pair'&&q.region===id);}
function checkSelected(a,id){A(a.queue.every(s=>kind(s)==='pair'?mapPairs[id].includes(pairName(s)):getId(s)===id),JSON.stringify(a.queue));}
(async()=>{
 if(['--broken','--corrupt'].includes(process.argv[3])){
  const bad=fixture(root,true),r=bad.run;
  r('main();save.campaign.unlocked.fill(true);map=1;state="over"');A.equal(r('retryStoryRun()'),false);A.equal(r('state'),'menu');checkSelected(bad,1);
  // A successfully fetched but unregistered classic payload must not be re-executed.
  const part=bad.queue.find(s=>kind(s)==='pair');A(part);if(process.argv[3]==='--corrupt')r('const recurringTrollExecutionerRaster=Array.from({length:192},()=>["AAAA","BBBB"]);');await bad.step(part,true,false);
  const registrar=bad.queue.find(s=>kind(s)==='pair');A(registrar);await bad.step(registrar);
  await bad.drain(1);
  A(r('BossArtV2.recurringBrokenRegion(1)'));A(r('BossArtV2.recurringBrokenRegion(2)'));A(!r('CampaignMapLoad.ready(1)'));A.equal(r('BossArtV2.sprite("8")'),null);A.equal(r('start()'),false);
  A.match(bad.get('panel').innerHTML,/location.reload\(\)/);
  const old=attempts(bad,pairIds[0]).length;r('selectCampaignMap(2)');await flush();await bad.drain(2);A.equal(attempts(bad,pairIds[0]).length,old);A.match(bad.get('panel').innerHTML,/ПЕРЕЗАГРУЗИТЬ/);
  console.log('PASS invalid loaded pair fails closed across either map, direct retry gate, no duplicate classic declaration');return;
 }
 const a=fixture(root,true),r=a.run,old=fixture(before,false),b=old.run,seen=new Set(),results=[];
 A.deepEqual(state(a,'Array.from({length:8},(_,i)=>BossArtV2.recurringReady(i))'),[true,false,false,false,false,false,false,false]);
 for(const keys of pairKeys)for(const id of keys)A.equal(r('BossArtV2.sprite("'+id+'")'),null);
 A(r('BossArtV2.sprite("7")&&BossArtV2.sprite("judge")&&BossArtV2.sprite("13")&&BossArtV2.sprite("9")'));
 r('enterOpening()');A(a.queue.every(s=>kind(s)==='guardian'&&getId(s)===0));await a.drain(0);A(r('CampaignMapLoad.ready(0)'));A.equal(a.attempt.filter(q=>q.kind==='pair').length,0);
 r('main();save.campaign.unlocked.fill(true);selectCampaignMap(1)');checkSelected(a,1);A.equal(r('map'),0);A.equal(r('start()'),false);
 const first=a.queue.find(s=>kind(s)==='pair');A(first);A.equal(pairName(first),pairIds[0]);await a.step(first,false);await a.drain(1,'guardian');A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);
 // Retry; the pair is shared by map1 and map2 even before Village own art has completed.
 r('selectCampaignMap(1)');A.equal(a.queue.filter(s=>kind(s)==='pair').length,1);r('selectCampaignMap(2)');await a.drain(2,'mob');
 A.equal(a.queue.filter(s=>kind(s)==='pair'&&pairName(s)===pairIds[0]).length,1);
 const success=a.queue.find(s=>kind(s)==='pair'&&pairName(s)===pairIds[0]);await a.step(success);
 const registrar=a.queue.find(s=>kind(s)==='pair'&&pairName(s)===pairIds[0]);A(registrar);A.equal(r('BossArtV2.sprite("8")'),null);await a.step(registrar,false);
 // Village and Cave both waiting same shared pair; only registrar retries.
 await a.drain(null);
 A.equal(r('map'),0);A(!r('BossArtV2.recurringReady(1)'));A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);
 r('selectCampaignMap(2)');await flush();
 const retry=a.queue.find(s=>kind(s)==='pair'&&pairName(s)===pairIds[0]);A(retry);A(!pack(retry));await a.drain(2);
 A.equal(r('map'),2);A(r('CampaignMapLoad.ready(2)'));A(r('CampaignMapLoad.ready(1)'));A.equal(attempts(a,pairIds[0]).filter(q=>!q.src.includes('register.js')).length,2);
 r('selectCampaignMap(1)');A.equal(r('map'),1);A.equal(a.queue.length,0);
 // Cancel when a new pair is in flight: no stale map overwrite, fulfilled bytes retained.
 r('selectCampaignMap(3);main()');checkSelected(a,3);await a.drain(3);A.equal(r('map'),1);A(!r('CampaignMapLoad.active()'));A(r('CampaignMapLoad.ready(3)'));r('selectCampaignMap(3)');A.equal(r('map'),3);
 for(let i=4;i<8;i++){r('selectCampaignMap('+i+')');A.equal(r('map'),i-1);A.equal(r('start()'),false);checkSelected(a,i);await a.drain(i);A.equal(r('map'),i);A(r('CampaignMapLoad.ready('+i+')'));}
 A.equal(a.queue.length,0);A.deepEqual(state(a,'Array.from({length:8},(_,i)=>BossArtV2.recurringReady(i))'),Array(8).fill(true));
 const loaded=a.executed.filter(q=>q.kind==='pair'&&!q.src.includes('register.js'));A.equal(loaded.length,6);for(const q of loaded){A(!seen.has(q.src));seen.add(q.src);}
 // Exact 1152 source pair frames, plus actual HungryCorpse #11 override.
 // The legacy raw #11 is hidden when Village module is installed; compare a
 // fresh pair-only native monolithic harness for that 96-frame raw body.
 const vm=require('vm'),{readBossArtSource}=require('../scripts/boss-raster-source.cjs');
 function pairNative(dir){const c=vm.createContext({atob,Uint8ClampedArray,document:{createElement:()=>createCanvas(112,112)},c:createCanvas(450,450).getContext('2d'),anim:0,p:{x:0,y:0},Math});vm.runInContext(readBossArtSource(path.join(dir,'src/boss-art-v2.js')),c);return vm.runInContext('BossArtV2',c);}
 const rawA=pairNative(root),rawB=pairNative(before);let rawCount=0,liveCount=0,physical=0,hdCount=0;
 for(const keys of pairKeys)for(const id of keys)for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let i=0;i<8;i++){
  const args=[String(id),phase,d,i<6?i:0,i<6?0:i===6?1:2],q='BossArtV2.sprite('+args.map(JSON.stringify).join(',')+')';
  if(id===26||id===30||id===34||id===37){A.equal(r(q).width,192,q);A.notEqual(pixels(r(q)),pixels(b(q)),q);hdCount++;}else{A.equal(pixels(r(q)),pixels(b(q)),q);liveCount++;}
  const raw=rawA.sprite(...args),prev=rawB.sprite(...args);A.equal(pixels(raw),pixels(prev),q);rawCount++;
 }
 // All actual physical wheel/iris phases and poses remain exact, including
 // death snapshot form path. Their detached components derive from same art.
 for(const [id,form] of [[34,'wheel'],[38,'iris']])for(const phase of [2,3])for(let dir=0;dir<4;dir++)for(let i=0;i<8;i++){
  const args=[String(id),phase,dir,i<6?i:0,i<6?0:i===6?1:2],q='CryptRecurringTurns.formSprite(BossArtV2.sprite('+args.map(JSON.stringify).join(',')+'),'+JSON.stringify(form)+','+dir+')';
  if(id===34||id===38){A.equal(r(q).width,192,q);A.notEqual(pixels(r(q)),pixels(b(q)),q);}else A.equal(pixels(r(q)),pixels(b(q)),q);physical++;
  const snap='BossArtV2.spriteForSnapshot('+JSON.stringify({key:String(id),phase,dir,frame:args[3],action:args[4],cryptForm:form})+')';A.equal(pixels(r(snap)),pixels(r(q)),snap);if(id!==34&&id!==38)A.equal(pixels(r(snap)),pixels(b(snap)),snap);
 }
 r('heroSelect();selectHero(2)');await a.drain(null,'hero');A(r('HeroMotion.readyHero(2)'));r('main()');
 for(let map=0;map<8;map++){const x=scene(old,map),y=scene(a,map);if(![2,3,4,5,6,7].includes(map))A.equal(x.screen,y.screen,'native screen map '+map);A.deepEqual(x.state,y.state,'state map '+map);results.push({map,beforeHash:x.screen,afterHash:y.screen,nativePixelsIdentical:x.screen===y.screen,bodyCount:mapTypes[map].length+2});}
 A.equal(a.queue.length,0);A(r('BossArtV2.cacheSize()<=BossArtV2.MAX_CACHE'));
 const out={rawPairFrames:rawCount,livePairFrames:liveCount,hdReplacementFrames:hdCount,physicalFrames:physical,uniquePairClassicExecutions:loaded.length,selectedOnly:true,sharedInflight:true,registrationRetry:true,networkRetry:true,staleCancellation:true,world:results};fs.writeFileSync(path.join(root,'recurring-lazy-proof.json'),JSON.stringify(out,null,2));console.log('PASS',JSON.stringify(out));
})().catch(e=>{console.error(e);process.exit(1)});
