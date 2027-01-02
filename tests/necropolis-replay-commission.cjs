/* Clean-source controlled ordinary Necropolis replay: real E, native walking,
   signed retainer receipt and real final Guardian defeat. Native capture uses
   one VM/process per source/view. No FPS or organic 30-minute claim. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),cp=require("node:child_process");
const root=path.resolve(__dirname,".."),digest=x=>crypto.createHash("sha256").update(x).digest("hex");
if(process.argv[2]!=="--worker"){
 const baseline=process.argv[2],out=process.argv[3]||"/tmp/gb-necropolis-replay164/proof";assert(baseline,"exact baseline required");fs.mkdirSync(out,{recursive:true});
 const rows=[];
 for(const [w,h,hz] of [[390,844,22],[844,390,60]]){
  const pair=[];
  for(const [kind,dir] of [["base",baseline],["candidate",root]]){
   const f=path.join(out,kind+"-"+w+".json"),child=cp.spawnSync(process.execPath,[__filename,"--worker",dir,kind,String(w),String(h),String(hz),out,f],{encoding:"utf8",stdio:["ignore","inherit","inherit"]});assert.equal(child.status,0,kind+" "+w+" worker failed");pair.push(JSON.parse(fs.readFileSync(f,"utf8")));
  }
  assert.deepEqual(pair[0].parity,pair[1].parity,"first/default/actual quest+ritual/settlement parity "+w);
  assert.deepEqual(pair[0].modeTraces,pair[1].modeTraces,"other-mode parity "+w);
  rows.push({viewport:[w,h],hz,native:pair[1].native,parity:pair[1].parity.length,modeTraces:pair[1].modeTraces.length,records:pair[1].records,negative:pair[1].negative});
 }
 fs.writeFileSync(path.join(out,"summary.json"),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));return;
}
const [, , ,dir,kind,ws,hs,hzs,out,output]=process.argv,w=Number(ws),h=Number(hs),hz=Number(hzs),candidate=kind==="candidate",native=process.env.NATIVE!=="0";
let raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
if(native)raw=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function("require","__dirname",raw+";return load;")(require,__dirname),a=load(dir,[w,h]),r=a.run;
const parity=[],modeTraces=[],negative=[];
const px=(name,keep=false)=>{r("render()");if(!native)return "stub";const img=a.nativeGame.getContext("2d").getImageData(0,0,a.nativeGame.width,a.nativeGame.height).data;if(keep)fs.writeFileSync(path.join(out,kind+"-"+w+"-"+name+".png"),a.nativeGame.toBuffer("image/png"));return digest(img);};
const trace=()=>digest(r(`JSON.stringify({p,enemies,gems,gold,time,state,sideQuest,sideSecret,route:RouteChoices.current,save:(()=>{const v=JSON.parse(JSON.stringify(save));delete v.story.necropolisRetinueReplay;return v;})()})`));
const clean=()=>r(`JSON.stringify((()=>{const v=JSON.parse(JSON.stringify(save));delete v.story.necropolisRetinueReplay;return v;})())`);
const receipt=()=>candidate?r('JSON.stringify(ChapterJourney.necropolisReplayRecords())'):"{}";
const keyE=()=>{a.events.keydown({code:"KeyE",preventDefault(){}});a.events.keyup({code:"KeyE"});};
r(`var primary=0,alt=0,seals=0,resolved=0,spawned=[];GameEvents.on("chapter:field-complete",()=>primary++);GameEvents.on("chapter:replay-field-complete",()=>alt++);GameEvents.on("necropolis:ritual-sealed",()=>seals++);GameEvents.on("necropolis:ritual-seal-resolved",()=>resolved++);GameEvents.on("enemy:spawn",e=>{if(e.royalRetainer)spawned.push(e.type)});save.campaign.unlocked.fill(true);map=6;main();openCampaignMaps();`);
assert(!r("ChapterReplayChoice.available(6)||ChapterReplayChoice.select(true)||ChapterJourney.replayProgress(6)"));parity.push({firstMenu:digest(a.get("panel").innerHTML)});
const setup=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz},sq=sideQuest;primary=alt=seals=resolved=0;spawned=[];var step=()=>{time+=dt;anim+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};
var findWalk=(start,end)=>{
 const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
 const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
 while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
 if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
 for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}}return null;
};`;
function choose(){
 r("main();map=6;openCampaignMaps()");
 if(candidate){assert(r("ChapterReplayChoice.available(6)&&ChapterReplayChoice.select(true)"));assert(a.get("panel").innerHTML.includes("✓ ПОКОЙ СВИТЫ"));fs.writeFileSync(path.join(out,kind+"-"+w+"-menu-"+r("ChapterJourney.replayProgress(6).done")+".html"),a.get("panel").innerHTML);}
 else assert(!r("ChapterReplayChoice.available(6)"));
}
function begin(selected=false){
 a.resetSeed();r("main();hero=0;map=6;level=0;save.campaign.unlocked[6]=true;");
 if(selected)choose();
 r("startNormalRun(false);"+setup);
 assert(r("map===6&&sq.necropolis&&sq.phase==='waiting'&&state==='play'"));
 assert.equal(r("ChapterReplayChoice.activeFor(6)"),candidate&&selected);
 assert(r("ChapterJourney.target()?.x===sq.x&&ChapterJourney.target()?.y===sq.y"));
 assert.equal(r("ChapterJourney.target().name"),"Поминальная печать");
}
function firstFrame(name){
 r("for(let i=0;i<Math.ceil(1/dt);i++){mx=1;update(dt);}mx=0;render()");
 parity.push({scenario:name,trace:trace(),px:px(name)});
}
function final(phase=2){
 r(`enemies=[];p.x=p.y=0;time=1800;nextBoss=1800;var g=spawnFinalGuardian();if(!g)throw Error('no guardian');Object.assign(g,{x:135,y:0,phase:${phase},hp:g.max*${phase===2?.5:.2},attack:0,guardianAttackSerial:1});updateEnemies(.016);var tombs=g.royalTombs,deadline=g.warn+g.specialDuration;`);
 assert(r("g.specialKind==='guardianNecropolisRitual'&&tombs.length===2&&tombs[0].type===33&&tombs[1].type===34"));
}
function win({foreign=false,first=false}={}){
 const before=r("save.gold"),live=r("gold"),commission=r("ChapterJourney.amount(6)"),had=r("!!ChapterJourney.record(6)");
 r(`fixtureFinalHit(g,1e9,"normal",${foreign?'{ownerId:"foreign"}':'null'});completeGuardianVictory()`);
 assert(r("state==='over'&&guardianRun.defeated&&CampaignProgress.isCleared(6)&&save.campaign.victories[6]>0"));
 const delta=r("save.gold")-before;
 if(first)assert(!r("ChapterJourney.record(6)"));
 assert.equal(delta,r(`Math.floor(${live}+Economy.amount(Economy.guardian[level],map,save.midas,false)+${!first&&!foreign&&!had&&r("primary===1")?commission:0}+1e-8)`));return delta;
}
function quest(){
 r("var approach=findWalk(p,sq);if(!approach)throw Error('no legal quest approach');for(const v of approach.path)walk(v);update(dt)");
 keyE();assert(r("sq.phase==='offer'&&state==='sideQuest'&&resolveSideQuest(sq.id,true)"));r("step();for(const t of sq.targets)hit(t,1e9,'normal');walk(sq.necropolis.junction)");
 for(let i=0;i<3;i++){
  r(`var a=sq.points[${i}];if(a.kind==='burialObelisk'){walk(sq.necropolis.junction);walk(sq.necropolis.bend);walk(sq.necropolis.foot);}walk(a);step();`);
  keyE();assert(r("a.done"));r("if(a.kind!=='burialObelisk')walk(sq.necropolis.junction)");
 }
 r("step()");assert(r("sq.phase==='done'&&sq.rewarded&&sq.points.length===3&&sq.points.every(a=>a.done)&&sq.targets.every(t=>t.dead&&t.questKilled&&t.killOwnerId==='solo')&&primary===1&&alt===0"));
 const st=r("ChapterJourney.status()");assert(st.includes("ПОРУЧЕНИЕ ✓")||st.includes("ИМЕНА ВСПОМНЕНЫ"));
}
function ritual(i,opt={}){
 r(`var target=tombs[${i}],steps=0,tick=()=>{time+=dt;anim+=dt;updatePlayer(dt);updateEnemies(dt);steps++;};mx=my=0;for(let i=0;i<Math.ceil(.28/dt);i++)tick();while(dist(target,p)>=41&&g.royalTombs&&steps<200){let dx=target.x-p.x,dy=target.y-p.y,n=Math.hypot(dx,dy);mx=dx/n;my=dy/n;tick();}mx=my=0;`);
 assert(r("g.royalTombs&&dist(target,p)<42&&!LocationGeometry.firstBlock(6,p.x,p.y,target.x-p.x,target.y-p.y,0)"));
 assert(r("NecropolisEpitaphs.prompt().includes('НАЗВАТЬ')"));
 if(opt.keep)px(opt.keep+"-before");
 keyE();assert(r("target.sealed&&seals===1&&resolved===0&&!sq.necropolis.sealUsed"));
 if(opt.keep)px(opt.keep+"-selected",candidate);
 if(opt.cancel){r("g.hp=g.max*.2;tick()");assert(r("g.phase===3&&!g.royalTombs&&!sq.necropolis.sealUsed&&resolved===0&&alt===0"));return;}
 r("while(g.warn>0||g.specialActive>0)tick()");
 assert(r("sq.necropolis.sealUsed&&resolved===1&&g.royalRitualUsed&&g.royalTombs===null&&spawned.length===1&&spawned[0]!==target.type"));
 if(opt.keep)px(opt.keep+"-resolved",candidate);
}
begin();firstFrame("first-default");final();parity.push({firstWin:win({first:true}),save:digest(clean())});assert.equal(receipt(),"{}");
begin();firstFrame("cleared-default");r("finish(false)");
const records=[];
for(const [i,phase,selected] of [[0,2,true],[1,3,true],[0,2,true],[1,3,false]]){
 begin(selected);const got=r("ChapterJourney.target()");assert(got);
 r("save.mapChart=true;pause()");assert(r("atlasMarkers(true).some(v=>v.x===ChapterJourney.target(true).x&&v.y===ChapterJourney.target(true).y)&&!atlasMarkers(true).some(v=>v.x===sideSecret.x&&v.y===sideSecret.y)"));r("resume()");
 quest();const beforeQuest=trace(),questPx=px("quest-"+phase,candidate&&selected&&records.length===0);final(phase);const beforeRitual=trace();
 const count=records.length,key=(i===0?"guard":"chariot");ritual(i,{keep:count<2&&selected?key:null});
 assert.equal(r("alt"),candidate&&selected?1:0);if(candidate){assert.equal(r("NecropolisEpitaphs.replayResult(g,sq)"),selected?key:null);assert(!r(`ChapterJourney.necropolisReplayRecords().${key}`)||count>=2);}
 const afterRitual=trace(),ritualPx=px("after-"+count),delta=win();const stored=JSON.parse(receipt());
 if(candidate){assert.equal(Object.keys(stored).length,Math.min(count+1,2));assert(a.get("panel").innerHTML.includes(selected&&count<2?"без дополнительной награды":selected?"летопись уже записана":""));}
 records.push({i,phase,selected,delta,recorded:Object.keys(stored).length});
 parity.push({scenario:"replay-"+count,beforeQuest,questPx,beforeRitual,afterRitual,ritualPx,delta,save:digest(clean())});
}
const preNegativeSave=r("JSON.stringify(save)");
for(const mode of ["trial","expedition","echo"]){
 a.resetSeed();r("main();hero=0;map=6;level=0;save.challengeUnlocked=true;save.campaign.unlocked[6]=true;save.relics.graveCrown=true;save.campaign.cleared[6]=true;");
 if(candidate)choose();
 if(mode==="expedition")r("main();start({expedition:true})");
 else if(mode==="trial")r("openChallenges();trialBegin('dash',false)");
 else r("save.campaign.cleared.fill(true);save.relics.firstEmber=save.relics.graveCrown=true;openChallenges();if(!trialBegin('echo',false))throw Error('echo fixture unavailable')");
 assert(r("state==='play'&&!ChapterReplayChoice.activeFor(6)&&!ChapterJourney.target()&&!ChapterJourney.status()"));
 modeTraces.push({mode,trace:trace(),px:px(mode)});r("finish(false)");
}
if(candidate)r("save=JSON.parse("+JSON.stringify(preNegativeSave)+")");
if(candidate){
 r("main();openStoryJournal()");assert(a.get("panel").innerHTML.includes("Саркофажный страж упокоен")&&a.get("panel").innerHTML.includes("Костяная колесница упокоена"));fs.writeFileSync(path.join(out,kind+"-"+w+"-journal.html"),a.get("panel").innerHTML);
 assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.story.necropolisRetinueReplay)===JSON.stringify(save.story.necropolisRetinueReplay)"));
 r("save.story.necropolisRetinueReplay={version:1,entries:{guard:{hero:0,tier:0},chariot:{hero:999,tier:0},fake:{hero:0,tier:0}}}");assert(r("Object.keys(ChapterJourney.necropolisReplayRecords()).join(',')==='guard'"));
 r("delete save.story.necropolisRetinueReplay");
 begin(true);quest();r("GameEvents.emit('necropolis:replay-ritual-complete',{ownerId:'solo',map:6,outcome:'guard'})");assert(r("alt===0"));final();ritual(0,{cancel:true});assert(r("NecropolisEpitaphs.replayResult(g,sq)===null"));win();assert.equal(receipt(),"{}");negative.push("forged event/cancelled phase");
 begin(true);quest();final();ritual(0);assert(r("alt===1"));r("p.hp=0;finish(false)");assert.equal(receipt(),"{}");negative.push("death after real release");
 begin(true);quest();final();ritual(1);win({foreign:true});assert.equal(receipt(),"{}");negative.push("foreign final");
 begin(true);final();assert(r("NecropolisEpitaphs.saved().length===3&&!sq.necropolis.sealUsed"));r("var target=tombs[0];Object.assign(p,{x:target.x,y:target.y})");assert(!r("NecropolisEpitaphs.prompt()"));keyE();assert(!r("target.sealed"));win();assert.equal(receipt(),"{}");negative.push("old journal not sufficient");
}
fs.writeFileSync(output,JSON.stringify({native,parity,modeTraces,records,negative},null,2));console.log("Necropolis",kind,w,"PASS",parity.length,modeTraces.length,negative.length);
