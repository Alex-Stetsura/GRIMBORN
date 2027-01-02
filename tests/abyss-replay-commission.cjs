/* Clean-source controlled ordinary Abyss replay: real E, native walking,
   two actual gate receipts and real final Guardian defeat. Native capture uses
   one VM/process per source/view. No FPS or organic 30-minute claim. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),cp=require("node:child_process");
const root=path.resolve(__dirname,".."),digest=x=>crypto.createHash("sha256").update(x).digest("hex");
if(process.argv[2]!=="--worker"){
 const baseline=process.argv[2],out=process.argv[3]||"/tmp/gb-abyss-replay167/proof";assert(baseline,"exact baseline required");fs.mkdirSync(out,{recursive:true});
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
const trace=()=>digest(r(`JSON.stringify({p,enemies,gems,gold,time,state,sideQuest,sideSecret,route:RouteChoices.current,save:(()=>{const v=JSON.parse(JSON.stringify(save));delete v.story.abyssGatesReplay;return v;})()})`));
const clean=()=>r(`JSON.stringify((()=>{const v=JSON.parse(JSON.stringify(save));delete v.story.abyssGatesReplay;return v;})())`);
const receipt=()=>candidate?r('JSON.stringify(ChapterJourney.abyssReplayRecords())'):"{}";
const keyE=()=>{a.events.keydown({code:"KeyE",preventDefault(){}});a.events.keyup({code:"KeyE"});};
r(`var primary=0,alt=0,used=0,resolved=0;GameEvents.on("chapter:field-complete",()=>primary++);GameEvents.on("chapter:replay-field-complete",()=>alt++);GameEvents.on("abyss:quest-fold-cross",()=>used++);GameEvents.on("guardian:foldCross",()=>resolved++);save.campaign.unlocked.fill(true);map=7;main();openCampaignMaps();`);
assert(!r("ChapterReplayChoice.available(7)||ChapterReplayChoice.select(true)||ChapterJourney.replayProgress(7)"));parity.push({firstMenu:digest(a.get("panel").innerHTML)});
const setup=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz},sq=RouteChoices.current;primary=alt=used=resolved=0;var step=()=>{time+=dt;anim+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt);atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=2400)throw Error('walk stalled '+JSON.stringify(v)+' '+JSON.stringify({x:p.x,y:p.y}));};
var findWalk=(start,end)=>{
 const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
 const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
 while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
 if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:path.reverse()};}
 for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}}return null;
};`;

function choose(){
 r("main();map=7;openCampaignMaps()");
 if(candidate){assert(r("ChapterReplayChoice.available(7)&&ChapterReplayChoice.select(true)"));assert(a.get("panel").innerHTML.includes("✓ ДВОЕ ВРАТ"));}
 else assert(!r("ChapterReplayChoice.available(7)"));
}
function begin(selected=false){
 a.resetSeed();r("main();hero=0;map=7;level=0;save.campaign.unlocked[7]=true;");
 if(selected)choose();
 r("startNormalRun(false);"+setup);
 assert(r("map===7&&sq.abyss&&sq.phase==='waiting'&&state==='play'"));
 assert.equal(r("ChapterReplayChoice.activeFor(7)"),candidate&&selected);
 assert(r("ChapterJourney.target()?.x===sq.fork.x&&ChapterJourney.target()?.y===sq.fork.y"));
}
function firstFrame(name){r("for(let i=0;i<Math.ceil(1/dt);i++){mx=1;update(dt);}mx=0;render()");parity.push({scenario:name,trace:trace(),px:px(name)});}
function route(which){
 r("var approach=findWalk(p,sq.fork);if(!approach)throw Error('no legal fork approach');for(const v of approach.path)walk(v);step();");assert(r("sq.phase==='choice'"));
 r("walk(sq."+which+"[0]);step()");assert(r("sq.phase==='active'&&sq.selected==='"+which+"'"));
 if(which==='risk'){
  r("walk(sq.risk[1]);walk(sq.risk[2]);for(const t of sq.targets)hit(t,1e9,'normal');walk(sq.risk[3]);step()");keyE();assert(r("sq.abyss.cast"));
  r("var angle=sq.abyss.cast.abyssJudgment.angle;walk({x:p.x-Math.sin(angle)*50,y:p.y+Math.cos(angle)*50});while(sq.abyss.cast)step();walk(sq.risk[4]);step()");
  assert(r("sq.abyss.broken&&sq.targets.every(t=>t.dead&&t.routeKilled&&t.killOwnerId==='solo')&&primary===1&&alt===0&&sideQuest.voidFold"));
 }else{r("for(const v of sq.safe.slice(1))walk(v);step()");assert(r("sq.targets.length===0&&!sq.spawned&&primary===0"));}
 assert(r("sq.phase==='done'&&sq.rewarded&&sq.index===sq[sq.selected].length"));
}
function hunt({use=true,keep=false}={}){
 r("var h=sideQuest,pathTo=findWalk(p,h);if(!pathTo)throw Error('no path to hunt');for(const v of pathTo.path)walk(v);step()");
 if(candidate&&r("ChapterReplayChoice.activeFor(7)"))assert(r("ChapterJourney.target()?.name===h.def.site"));
 keyE();assert(r("state==='sideQuest'&&h.phase==='offer'"));assert(r("resolveSideQuest(h.id,true)"));r("step()");assert(r("h.phase==='active'&&h.targets.length===3&&h.voidFold"));
 if(use){
  r("var geom=h.voidFold.geometry,at=geom.points[0],partner=geom.points[1],dest=partner.landing;for(const v of geom.way[0])walk(v);step()");
  assert(r("dist(p,at)<2&&h.targets.every(e=>!e.dead)&&AbyssQuestFold.prompt().includes('ПРОЙТИ')"));if(keep)px('hunt-gate-before',candidate);
  keyE();assert(r("used===1&&h.voidFold.spent&&dist(p,dest)<.001&&h.targets.every(e=>!e.dead)"));if(keep)px('hunt-gate-after',candidate);
 }
 r("for(const t of h.targets)hit(t,1e9,'normal');step()");assert(r("h.phase==='done'&&h.rewarded&&h.targets.every(t=>t.dead&&t.questKilled&&t.killOwnerId==='solo')"));
}
function final(){r("enemies=[];p.x=p.y=0;time=1800;nextBoss=1800;var g=spawnFinalGuardian();if(!g)throw Error('no guardian');var ar=GuardianArena.snapshot();var a0=NaN;for(const a of [-Math.PI/2,Math.PI/2,0,Math.PI,...Array.from({length:32},(_,i)=>i*Math.PI/16)]){const x=ar.x+Math.cos(a)*150,y=ar.y+Math.sin(a)*150;if(!LocationGeometry.blocked(map,ar.x,ar.y,24)&&!LocationGeometry.blocked(map,x,y,12)){a0=a;break;}}if(!Number.isFinite(a0))throw Error('no legal final fixture');Object.assign(p,{x:ar.x+Math.cos(a0)*150,y:ar.y+Math.sin(a0)*150,dx:-Math.sin(a0),dy:Math.cos(a0)});Object.assign(g,{x:ar.x,y:ar.y,hp:g.max*.69,attack:999});");}
function cross({keep=false,blocked=false}={}){
 r("hit(g,g.max*.03,'normal',{terrainDamage:true});time+=dt;updateEnemies(dt);var fold=g.abyssFold; if(!fold)throw Error('no authored gate');var gate=fold.points[0],partner=fold.points[1];var da=Math.atan2(gate.y-p.y,gate.x-p.x),ux=Math.cos(da),uy=Math.sin(da),dashStart={x:gate.x-ux*36,y:gate.y-uy*36};if(LocationGeometry.blocked(map,dashStart.x,dashStart.y,12))throw Error('dash start');var pathTo=findWalk(p,dashStart);if(!pathTo)throw Error('dash approach');for(const v of pathTo.path)walk(v);while(time<fold.ready)step();g.warn=g.specialActive=0;g.specialZones=[];g.attack=999;p.dash=p.burst=0;mx=ux;my=uy;p.dx=ux;p.dy=uy;");
 if(blocked)r("spawn(false,39);var body=enemies.at(-1);Object.assign(body,{x:partner.x+ux*22,y:partner.y+uy*22})");
 if(keep)px('throne-gate-before',candidate);r("dash();for(let i=0;i<Math.ceil(.4/dt)&&resolved===0;i++){time+=dt;anim+=dt;updatePlayer(dt)}mx=my=0");
 assert(r(blocked?"resolved===0&&dist(p,partner)>45":"resolved===1&&dist(p,partner)<65&&fold.readyDash>time&&!LocationGeometry.blocked(map,p.x,p.y,12)"));if(keep)px('throne-gate-after',candidate);
}
function win({foreign=false,first=false}={}){
 const before=r("save.gold"),live=r("gold"),commission=r("ChapterJourney.amount(7)"),had=r("!!ChapterJourney.record(7)");
 r(`fixtureFinalHit(g,1e9,"normal",${foreign?'{ownerId:"foreign"}':'null'});completeGuardianVictory()`);
 assert(r("state==='over'&&guardianRun.defeated&&CampaignProgress.isCleared(7)&&save.campaign.victories[7]>0"));
 const delta=r("save.gold")-before;if(first)assert(!r("ChapterJourney.record(7)"));
 assert.equal(delta,r(`Math.floor(${live}+Economy.amount(Economy.guardian[level],map,save.midas,false)+${!first&&!foreign&&!had&&r("primary===1")?commission:0}+1e-8)`));return delta;
}
begin();firstFrame('first-default');final();parity.push({firstWin:win({first:true}),save:digest(clean())});assert.equal(receipt(),'{}');
begin();firstFrame('cleared-default');r('finish(false)');
const records=[];
for(const [which,selected] of [["safe",true],["risk",true],["risk",true],["safe",false]]){
 begin(selected);r("save.mapChart=true;pause()");assert(r("atlasMarkers(true).some(v=>v.x===ChapterJourney.target(true).x&&v.y===ChapterJourney.target(true).y)&&!atlasMarkers(true).some(v=>v.x===sideSecret.x&&v.y===sideSecret.y)"));r("resume()");
 route(which);const count=records.length,key=which==='safe'?'throne':'hunt',routeTrace=trace();if(which==='risk')hunt({keep:count===1});final();const beforeFinal=trace();if(which==='safe')cross({keep:count===0});
 assert.equal(r('alt'),candidate&&selected?1:0);const after=trace(),finalPx=px('final-'+count),delta=win();const stored=JSON.parse(receipt());
 if(candidate){assert.equal(Object.keys(stored).length,Math.min(count+1,2));if(selected)assert(a.get('panel').innerHTML.includes(count<2?'без дополнительной награды':'летопись уже записана'));}
 records.push({which,selected,key,delta,recorded:Object.keys(stored).length});parity.push({scenario:'replay-'+count,routeTrace,beforeFinal,after,finalPx,delta,save:digest(clean())});
}
const preNegativeSave=r('JSON.stringify(save)');
for(const mode of ['trial','expedition','echo']){
 a.resetSeed();r("main();hero=0;map=7;level=0;save.challengeUnlocked=true;save.campaign.unlocked[7]=true;save.relics.graveCrown=true;save.campaign.cleared[7]=true;");if(candidate)choose();
 if(mode==='expedition')r('main();start({expedition:true})');else if(mode==='trial')r("openChallenges();trialBegin('dash',false)");else r("save.campaign.cleared.fill(true);save.relics.firstEmber=save.relics.graveCrown=true;openChallenges();if(!trialBegin('echo',false))throw Error('echo fixture unavailable')");
 assert(r("state==='play'&&!ChapterReplayChoice.activeFor(7)&&!ChapterJourney.target()&&!ChapterJourney.status()"));modeTraces.push({mode,trace:trace(),px:px(mode)});r('finish(false)');
}
if(candidate){
 r('save=JSON.parse('+JSON.stringify(preNegativeSave)+');main();openStoryJournal()');assert(a.get('panel').innerHTML.includes('Врата обета пройдены')&&a.get('panel').innerHTML.includes('Врата Регента пройдены'));
 assert(r('JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.story.abyssGatesReplay)===JSON.stringify(save.story.abyssGatesReplay)'));
 r('save.story.abyssGatesReplay={version:1,entries:{hunt:{hero:0,tier:0},throne:{hero:999,tier:0},fake:{hero:0,tier:0}}}');assert(r("Object.keys(ChapterJourney.abyssReplayRecords()).join(',')==='hunt'"));r('delete save.story.abyssGatesReplay');
 begin(true);route('risk');hunt({use:false});final();win();assert.equal(receipt(),'{}');negative.push('hunt without gate');
 begin(true);route('safe');final();r("GameEvents.emit('guardian:foldCross',{guardian:g,index:0});resolved=0");assert(r('alt===0'));cross({blocked:true});win();assert.equal(receipt(),'{}');negative.push('forged event/blocked landing');
 begin(true);route('safe');final();cross();assert(r('alt===1'));r('p.hp=0;finish(false)');assert.equal(receipt(),'{}');negative.push('death after gate');
 begin(true);route('safe');final();cross();win({foreign:true});assert.equal(receipt(),'{}');negative.push('foreign final');
 begin(true);route('risk');hunt();assert(r('alt===1'));final();win({foreign:true});assert.equal(receipt(),'{}');negative.push('foreign final after hunt');
}
fs.writeFileSync(output,JSON.stringify({native,parity,modeTraces,records,negative},null,2));console.log('Abyss',kind,w,'PASS',parity.length,modeTraces.length,negative.length);
