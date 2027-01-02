/* Clean-source controlled ordinary Swamp replay: real E, native walking,
   completed redirected dive receipt and real final Guardian defeat. Native capture uses
   one VM/process per source/view. No FPS or organic 30-minute claim. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),cp=require("node:child_process");
const root=path.resolve(__dirname,".."),digest=x=>crypto.createHash("sha256").update(x).digest("hex");
if(process.argv[2]!=="--worker"){
 const baseline=process.argv[2],out=process.argv[3]||"/tmp/gb-swamp-replay166/proof";assert(baseline,"exact baseline required");fs.mkdirSync(out,{recursive:true});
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
const trace=()=>digest(r(`JSON.stringify({p,enemies,gems,gold,time,state,sideQuest,sideSecret,route:RouteChoices.current,save:(()=>{const v=JSON.parse(JSON.stringify(save));delete v.story.swampCrossingReplay;return v;})()})`));
const clean=()=>r(`JSON.stringify((()=>{const v=JSON.parse(JSON.stringify(save));delete v.story.swampCrossingReplay;return v;})())`);
const receipt=()=>candidate?r('JSON.stringify(ChapterJourney.swampReplayRecords())'):"{}";
const keyE=()=>{a.events.keydown({code:"KeyE",preventDefault(){}});a.events.keyup({code:"KeyE"});};
r(`var primary=0,alt=0,used=0,resolved=0;GameEvents.on("chapter:field-complete",()=>primary++);GameEvents.on("chapter:replay-field-complete",()=>alt++);GameEvents.on("swamp:chain-used",()=>used++);GameEvents.on("swamp:replay-dive-complete",()=>resolved++);save.campaign.unlocked.fill(true);map=3;main();openCampaignMaps();`);
assert(!r("ChapterReplayChoice.available(3)||ChapterReplayChoice.select(true)||ChapterJourney.replayProgress(3)"));parity.push({firstMenu:digest(a.get("panel").innerHTML)});
const setup=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz},sq=RouteChoices.current;primary=alt=used=resolved=0;var step=()=>{time+=dt;anim+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};
var findWalk=(start,end)=>{
 const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
 const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
 while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
 if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
 for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}}return null;
};`;

function choose(){
 r("main();map=3;openCampaignMaps()");
 if(candidate){assert(r("ChapterReplayChoice.available(3)&&ChapterReplayChoice.select(true)"));assert(a.get("panel").innerHTML.includes("✓ ПЕРЕПРАВА БОЛОТНИКА"));fs.writeFileSync(path.join(out,kind+"-"+w+"-menu-"+r("ChapterJourney.replayProgress(3).done")+".html"),a.get("panel").innerHTML);}
 else assert(!r("ChapterReplayChoice.available(3)"));
}
function begin(selected=false){
 a.resetSeed();r("main();hero=0;map=3;level=0;save.campaign.unlocked[3]=true;");
 if(selected)choose();
 r("startNormalRun(false);"+setup);
 assert(r("map===3&&sq.swamp&&sq.phase==='waiting'&&state==='play'"));
 assert.equal(r("ChapterReplayChoice.activeFor(3)"),candidate&&selected);
 assert(r("ChapterJourney.target()?.x===sq.fork.x&&ChapterJourney.target()?.y===sq.fork.y"));
 assert.equal(r("ChapterJourney.target().name"),"Затонувший знак");
}
function firstFrame(name){
 r("for(let i=0;i<Math.ceil(1/dt);i++){mx=1;update(dt);}mx=0;render()");
 parity.push({scenario:name,trace:trace(),px:px(name)});
}
function route(which){
 r("var approach=findWalk(p,sq.fork);if(!approach)throw Error('no legal fork approach');for(const v of approach.path)walk(v);step();");
 assert(r("sq.phase==='choice'"));
 r("walk(sq."+which+"[0]);step()");
 assert(r("sq.phase==='active'&&sq.selected==='"+which+"'"));
 if(which==='risk'){
  r("walk(sq.risk[1]);walk(sq.swamp.winch);step()");
  assert(r("sq.index===2&&sq.targets.length===3&&!SwampCrossing.prompt()"));
  r("for(const t of sq.targets)hit(t,1e9,'normal');step()");
  assert(r("SwampCrossing.prompt().includes('ПОДНЯТЬ')"));keyE();assert(r("sq.swamp.chainRecovered&&sq.index===3"));
  r("walk(sq.risk.at(-1));step()");
  assert(r("sq.targets.every(t=>t.dead&&t.routeKilled&&t.killOwnerId==='solo')&&primary===1&&alt===0"));
 }else{
  r("for(const v of sq.safe.slice(1))walk(v);step()");
  assert(r("sq.targets.length===0&&!sq.spawned&&primary===0"));
 }
 assert(r("sq.phase==='done'&&sq.rewarded&&sq.index===sq[sq.selected].length"));
}
function final(){
 r("enemies=[];p.x=p.y=0;time=1800;nextBoss=1800;var g=spawnFinalGuardian();if(!g)throw Error('no guardian');var origin={x:g.x,y:g.y};");
}
function redirect({cancel=false,keep=null}={}){
 r("var post=sq.swamp.post;var routeTo=findWalk(p,post);if(!routeTo)throw Error('no reachable chain');for(const v of routeTo.path)walk(v);g.guardianAttackSerial=2;beginGuardianWarning(g);var lock={...g.swampDive},warn=g.warn;var tick=()=>{time+=dt;anim+=dt;updatePlayer(dt);updateEnemies(dt)};");
 assert(r("SwampCrossing.prompt().includes('НАТЯНУТЬ')&&!!SwampCrossing.alternate(g,post,p,GuardianArena.snapshot())"));
 if(keep)px(keep+"-before");
 keyE();assert(r("sq.swamp.chainUsed&&used===1&&dist(g.swampDive,lock)>=45&&g.warn===warn&&alt===0&&resolved===0"));
 if(candidate)assert(!r("SwampCrossing.replayResult(g,sq)"));
 if(keep)px(keep+"-redirect",candidate);
 if(cancel){
  r("g.hp=g.max*.5;tick()");
  assert(r("g.phase===2&&g.warn===0&&g.specialActive===0&&resolved===0&&alt===0"));return;
 }
 r("var landing={...g.swampDive};while(g.warn>0||g.specialActive>0)tick()");
 assert(r("Math.hypot(g.x-landing.x,g.y-landing.y)<1e-5&&g.specialZones.every(z=>z.fired)"));
 if(candidate)assert.equal(r("SwampCrossing.replayResult(g,sq)"),r("ChapterReplayChoice.activeFor(3)"));
 if(keep)px(keep+"-surfaced",candidate);
}
function win({foreign=false,first=false}={}){
 const before=r("save.gold"),live=r("gold"),commission=r("ChapterJourney.amount(3)"),had=r("!!ChapterJourney.record(3)");
 r(`fixtureFinalHit(g,1e9,"normal",${foreign?'{ownerId:"foreign"}':'null'});completeGuardianVictory()`);
 assert(r("state==='over'&&guardianRun.defeated&&CampaignProgress.isCleared(3)&&save.campaign.victories[3]>0"));
 const delta=r("save.gold")-before;
 if(first)assert(!r("ChapterJourney.record(3)"));
 assert.equal(delta,r(`Math.floor(${live}+Economy.amount(Economy.guardian[level],map,save.midas,false)+${!first&&!foreign&&!had&&r("primary===1")?commission:0}+1e-8)`));return delta;
}
begin();firstFrame("first-default");final();parity.push({firstWin:win({first:true}),save:digest(clean())});assert.equal(receipt(),"{}");
begin();firstFrame("cleared-default");r("finish(false)");
const records=[];
for(const [which,selected] of [["safe",true],["risk",true],["risk",true],["safe",false]]){
 begin(selected);r("save.mapChart=true;pause()");assert(r("atlasMarkers(true).some(v=>v.x===ChapterJourney.target(true).x&&v.y===ChapterJourney.target(true).y)&&!atlasMarkers(true).some(v=>v.x===sideSecret.x&&v.y===sideSecret.y)"));r("resume()");
 route(which);const count=records.length,key=which==="safe"?"bank":"chain",before=trace(),routePx=px("route-"+count,candidate&&selected&&count<2);
 final();const beforeFinal=trace();if(which==="risk")redirect({keep:count===1?"chain":null});
 assert.equal(r("alt"),candidate&&selected?1:0);
 const after=trace(),finalPx=px("final-"+count),delta=win();const stored=JSON.parse(receipt());
 if(candidate){assert.equal(Object.keys(stored).length,Math.min(count+1,2));if(selected)assert(a.get("panel").innerHTML.includes(count<2?"без дополнительной награды":"летопись уже записана"));}
 records.push({which,selected,key,delta,recorded:Object.keys(stored).length});
 parity.push({scenario:"replay-"+count,before,routePx,beforeFinal,after,finalPx,delta,save:digest(clean())});
}
const preNegativeSave=r("JSON.stringify(save)");
for(const mode of ["trial","expedition","echo"]){
 a.resetSeed();r("main();hero=0;map=3;level=0;save.challengeUnlocked=true;save.campaign.unlocked[3]=true;save.relics.graveCrown=true;save.campaign.cleared[3]=true;");
 if(candidate)choose();
 if(mode==="expedition")r("main();start({expedition:true})");
 else if(mode==="trial")r("openChallenges();trialBegin('dash',false)");
 else r("save.campaign.cleared.fill(true);save.relics.firstEmber=save.relics.graveCrown=true;openChallenges();if(!trialBegin('echo',false))throw Error('echo fixture unavailable')");
 assert(r("state==='play'&&!ChapterReplayChoice.activeFor(3)&&!ChapterJourney.target()&&!ChapterJourney.status()"));
 modeTraces.push({mode,trace:trace(),px:px(mode)});r("finish(false)");
}
if(candidate)r("save=JSON.parse("+JSON.stringify(preNegativeSave)+")");
if(candidate){
 r("main();openStoryJournal()");assert(a.get("panel").innerHTML.includes("Сухая насыпь разведана")&&a.get("panel").innerHTML.includes("Всплытие отведено цепью"));fs.writeFileSync(path.join(out,kind+"-"+w+"-journal.html"),a.get("panel").innerHTML);
 assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.story.swampCrossingReplay)===JSON.stringify(save.story.swampCrossingReplay)"));
 r("save.story.swampCrossingReplay={version:1,entries:{bank:{hero:0,tier:0},chain:{hero:999,tier:0},fake:{hero:0,tier:0}}}");assert(r("Object.keys(ChapterJourney.swampReplayRecords()).join(',')==='bank'"));
 r("delete save.story.swampCrossingReplay");
 begin(true);route("risk");r("GameEvents.emit('swamp:replay-dive-complete',{ownerId:'solo',map:3});resolved=0");assert(r("alt===0"));final();redirect({cancel:true});assert(!r("SwampCrossing.replayResult(g,sq)"));win();assert.equal(receipt(),"{}");negative.push("forged event/cancelled phase");
 begin(true);route("risk");final();redirect();assert(r("alt===1"));r("p.hp=0;finish(false)");assert.equal(receipt(),"{}");negative.push("death after real landing");
 begin(true);route("safe");final();win({foreign:true});assert.equal(receipt(),"{}");negative.push("foreign final");
 begin(true);route("risk");final();win();assert.equal(receipt(),"{}");negative.push("chain picked up but not used");
 begin(true);r("var approach=findWalk(p,sq.fork);for(const v of approach.path)walk(v);walk(sq.risk[0]);RouteChoices.cancel()");assert(r("sq.phase==='failed'"));final();win();assert.equal(receipt(),"{}");negative.push("abandoned route");
}
fs.writeFileSync(output,JSON.stringify({native,parity,modeTraces,records,negative},null,2));console.log("Swamp",kind,w,"PASS",parity.length,modeTraces.length,negative.length);
