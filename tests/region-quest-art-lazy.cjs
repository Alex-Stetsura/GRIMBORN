/* Selected-only delivery of the four unchanged regional quest atlases.
   Reuse the production loader fixture: execute actual classic scripts in their
   requested order and render true native RGBA, not drawImage call traces. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{Image}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||'');A(fs.existsSync(path.join(before,'index.html')),'BASELINE checkout required');
const prefix=fs.readFileSync(path.join(__dirname,'region-mob-lazy-delivery.cjs'),'utf8').split('const mapTypes=')[0];
const {fixture,parse,pixels,flush,selected,getId,kind}=new Function('require','__dirname','process',prefix+';return {fixture,parse,pixels,flush,selected,getId,kind}')(require,__dirname,process);
const defs=[{id:2,name:'village-witness-art',glob:'VillageWitnessArt'},{id:3,name:'swamp-crossing-art',glob:'SwampCrossingArt'},{id:5,name:'cathedral-chime-art',glob:'CathedralChimeArt'},{id:7,name:'abyss-seal-art',glob:'AbyssSealArt'}];
const eager=(dir,tags)=>tags.filter(t=>!t.type).reduce((n,t)=>n+fs.statSync(path.join(dir,t.src.split('?')[0])).size,0);
const tags=parse(root),oldTags=parse(before);A.equal(tags.length,oldTags.length);let deferred=0;
for(const t of defs){const src='src/'+t.name+'.js';const a=tags.find(q=>q.src.split('?')[0]===src),b=oldTags.find(q=>q.src.split('?')[0]===src);A(a&&b);A.equal(a.type,'application/grimborn-mob');A.equal(a['data-mob-region'],String(t.id));A.equal(a['data-mob-pack'],t.name);A(!b.type);A.equal(a.src,b.src);const x=fs.readFileSync(path.join(root,src)),y=fs.readFileSync(path.join(before,src));A(x.equals(y),'authored file changed '+src);deferred+=x.length;}
A.equal(oldTags.filter(t=>!t.type).length-tags.filter(t=>!t.type).length,4);
// Scope size comparison to the four deferred atlases and the existing loader.
// Other independently integrated release fixes may also change eager code size.
const loaderDelta=fs.statSync(path.join(root,'src/region-mob-art.js')).size-fs.statSync(path.join(before,'src/region-mob-art.js')).size;
A(Math.abs(loaderDelta)<1500,'only scoped loader metadata/source overhead');
A(deferred-loaderDelta>1300000,'expected regional deferred source bytes');
const a=fixture(root,true),r=a.run,b=fixture(before,false),q=b.run;for(const f of [a,b])f.ctx.Image=Image;
const ready=id=>r(`CampaignMapLoad.ready(${id})`),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const hash=(app,expr)=>pixels(app.run(expr));
function frame(app,id,where){app.resetSeed();app.run(`main();hero=0;map=${id};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.renderResolution='auto';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;time=600;anim=.18;mx=my=0;keys={};enemies=[];shots=[];fx=[];gems=[];var rr=RouteChoices.current;${where||''};render()`);A.equal(app.run('state'),'play');return {screen:pixels(app.nativeGame),state:app.run('JSON.stringify({p,time,map,level,gold,kills,save,phase:rr.phase})')};}
const world=[];
(async()=>{
 A.equal(a.queue.length,0);for(const t of defs)A.equal(r(`typeof ${t.glob}`),'undefined');r('enterOpening()');A(a.queue.every(s=>kind(s)==='guardian'&&getId(s)===0));await a.drain(0);A(ready(0));A.equal(a.queue.length,0);for(const t of defs)A.equal(r(`typeof ${t.glob}`),'undefined');
 r('main();save.campaign.unlocked.fill(true);main()');
 let prior=0;
 for(const t of defs){
  A.equal(r(`typeof ${t.glob}`),'undefined');r(`selectCampaignMap(${t.id})`);A.equal(r('map'),prior);A(!ready(t.id));A.equal(r('start()'),false);A(selected(a,t.id));let injected=false;
  for(let n=0;n<75&&!injected;n++){const task=a.queue.find(s=>s.getAttribute('data-mob-pack')===t.name);if(task){await a.step(task,false);injected=true;break;}if(!a.queue.length)await flush();else await a.step(a.queue[0]);}
  A(injected,'new atlas really requested: '+t.name);await a.drain(t.id);A(!ready(t.id));A.equal(r('map'),prior);A.equal(r(`typeof ${t.glob}`),'undefined');A.equal(r('start()'),false);A.match(a.get('panel').innerHTML,/ПОВТОРИТЬ/);
  r(`selectCampaignMap(${t.id})`);await flush();A.equal(a.queue.filter(s=>kind(s)==='mob').length,1);A(a.queue.some(s=>s.getAttribute('data-mob-pack')===t.name));
  // Fetch may continue after the user's intent changes; never change selected
  // map or previous hero behind their menu. No deferred pack is fetched twice.
  if(t.id===3){r('main()');await a.drain(t.id);A(ready(t.id));A.equal(r('map'),prior);A(!r('CampaignMapLoad.active()'));r(`selectCampaignMap(${t.id})`);}
  else if(t.id===5){r('heroSelect();selectHero(2)');A(a.queue.some(s=>kind(s)==='hero'));await a.drain(t.id);A(ready(t.id));A.equal(r('state'),'heroes');A.equal(r('map'),prior);await a.drain(null,'hero');A.equal(r('hero'),2);A(r('HeroMotion.readyHero(2)'));r(`main();selectCampaignMap(${t.id})`);}
  else if(t.id===7){r('selectCampaignMap(3)');A.equal(r('map'),3);await a.drain(t.id);A(ready(t.id));A.equal(r('map'),3);A(!r('CampaignMapLoad.active()'));r(`selectCampaignMap(${t.id})`);}
  else await a.drain(t.id);
  A(ready(t.id));A.equal(r('map'),t.id);A.equal(a.queue.length,0);A.equal(a.executed.filter(s=>s.src.includes('/'+t.name+'.js?')).length,1);A.equal(a.attempt.filter(s=>s.src.includes('/'+t.name+'.js?')).length,2);
  const where=t.id===2?'p.x=rr.village.witnesses[0].x;p.y=rr.village.witnesses[0].y+54':t.id===3?'p.x=rr.swamp.winch.x;p.y=rr.swamp.winch.y+54':t.id===5?'p.x=rr.cathedral.origin.x;p.y=rr.cathedral.origin.y+54':'p.x=rr.abyss.obelisk.x;p.y=rr.abyss.obelisk.y+54';
  const av=frame(a,t.id,where),bv=frame(b,t.id,where);A.equal(av.state,bv.state,'state parity '+t.name);A.equal(av.screen,bv.screen,'native world '+t.name);world.push({map:t.id,screen:av.screen,state:sha(av.state)});
  if(t.id===2){for(const id of ['marta','savva'])for(let d=0;d<4;d++)for(let f=0;f<4;f++){const expr=`VillageWitnessArt.sprite('${id}',${d},${f})`;A.equal(r(expr).width,192);A.equal(hash(a,expr),hash(b,expr));}}
  if(t.id===3||t.id===5){const kinds=t.id===3?['winch','post']:['bell','rope','lectern'];for(const k of kinds){const exp=`(()=>{const v=document.createElement('canvas');v.width=v.height=160;${t.glob}.draw(v.getContext('2d'),'${k}',80,100);return v;})()`;const aa=hash(a,exp),bb=hash(b,exp);A.equal(aa,bb);const blank=hash(a,`(()=>{const v=document.createElement('canvas');v.width=v.height=160;return v;})()`);A.notEqual(aa,blank,'nonempty native prop '+k);}}
  if(t.id===7){const x='var ob=rr.abyss.obelisk;AbyssSealArt.draw(ob,110,210,48,37)';for(const app of [a,b])app.run(x);let wait=0;while(wait++<80&&!r('AbyssSealArt.draw(ob,110,210,48,37)'))await new Promise(z=>setTimeout(z,25));A(r('AbyssSealArt.draw(ob,110,210,48,37)'));for(const st of ['rr.abyss.cast=null;rr.abyss.broken=false','rr.abyss.cast={warn:1}','rr.abyss.cast={warn:0}','rr.abyss.cast=null;rr.abyss.broken=true']){for(const app of [a,b]){app.run(`${st};c.clearRect(0,0,W,H)`);A(app.run('AbyssSealArt.draw(ob,110,210,48,37)'));}A.equal(pixels(a.nativeGame),pixels(b.nativeGame),'native Abyss seal state');}}
  prior=t.id;r('main()');
 }
 A.equal(a.queue.length,0);console.log('PASS',JSON.stringify({startupBefore:eager(before,oldTags),startupAfter:eager(root,tags),authoredBytesDeferred:deferred,selectedOnly:true,failedRequestRetry:4,cancelBack:true,selectAnotherMapWhileLoading:true,heroSwitchWhileLoading:true,noDuplicateExecution:true,nativeWitnessPoses:32,nativeProps:5,nativeSealStates:4,world}));
})().catch(e=>{console.error(e);process.exit(1)});
