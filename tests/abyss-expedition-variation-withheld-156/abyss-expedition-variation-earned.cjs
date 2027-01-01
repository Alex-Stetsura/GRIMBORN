// Fixed legal-input real-engine route driver, actual combat and choices.
// Focused Abyss test separately proves native clue/selection, geometry and settlement.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict");
const route=process.env.ABYSS_ECHO_ROUTE||"safe";assert(["safe","risk"].includes(route));
const budget=Number(process.env.ABYSS_ECHO_BUDGET)||0;assert([0,660].includes(budget));const proof=process.env.ABYSS_ECHO_PROOF||"";const echoAware=process.env.ABYSS_ECHO_AWARE==="1";
let s=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
function patch(old,next){assert(s.includes(old),"missing fixture marker: "+old.slice(0,90));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")), '  const offered=Array.from(raw.matchAll(/<button\\b[^>]*onclick="selectSkill\\((\\d+)\\)"[^>]*>([\\s\\S]*?)<\\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\\s\\S]*?<b>(?:<em>[^<]+<\\/em>)?([^<]+)<\\/b>/);if(!title)throw Error(\'Missing button title\');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?\'Эволюция: \':\'\')+title[1].trim()};});');
patch("}start();",`}const purchaseLog=[];if(${budget}){if(heroId!==2)throw Error("legal fixture requires Huntress");save.gold=${budget};for(const [id,b,count] of [["damage","damage",3],["regen","health",2],["hp","health",2],["armor","armor",2]])for(let i=0;i<count;i++){rangerPermanentBranch(b);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,b);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("legal purchase failed "+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}if(save.gold!==0||purchaseLog.reduce((n,x)=>n+x.cost,0)!==${budget})throw Error("budget mismatch");main();}start({expedition:true});`);
patch("if(!metaRanks&&(save.damage",`if(!metaRanks&&!${budget}&&(save.damage`);
if(proof){
 patch("const elements=new Map(),storage=new Map(),frames=[];","const elements=new Map(),storage=new Map(),frames=[];const nativeGame=require('@napi-rs/canvas').createCanvas(400,400);");
 patch("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}");
 patch('getContext:()=>canvasContext(),toDataURL:',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},toDataURL:");
 patch("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
 patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.captureProof=(label)=>{fs.writeFileSync(path.join("+JSON.stringify(proof)+",String(seed)+'-'+label+'.png'),nativeGame.toBuffer('image/png'));};");
}

patch("const picks=[],giftChoices=[]","const routeSteps=[],picks=[],giftChoices=[]");
patch("let simFrames=0","let previousPhase='',lastProof=0,holdProof=false,simFrames=0");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("score+=botRnd()*.16;",`
 const exp=Expedition.snapshot(),t=visibleSealGoal();
 if(t){
  const before=dist(p,t),after=Math.hypot(t.x-p.x-mx0*.52,t.y-p.y-my0*.52);
  score+=Math.max(-20,Math.min(20,(before-after)/2));
 }
 if(${echoAware}&&exp.echo.echoes.length){
  for(const e of exp.echo.echoes){
   if(!e.pose)continue;
   for(const at of [0,.26,.52]){
    const v=at?AbyssEchoTrail.sample(exp.echo,time-e.delay+at):e.pose;
    if(!v||Math.abs(v.x-p.x)>W/2-5||Math.abs((v.y-p.y)*.72)>H/2-5)continue;
    const d=Math.hypot(v.x-p.x-mx0*.52,v.y-p.y-my0*.52);
    if(d<48)score-=Math.max(0,48-d)*1.3;
   }
  }
 }
 score+=botRnd()*.16;
`);

patch("function steer(){",`
 function visibleSealGoal(){return Expedition.markers()[0];}
 function steer(){`);
patch("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`
 while(state!=='over'&&simFrames<Math.ceil(721/.04)){
  const exp=Expedition.snapshot(),site=exp.sites[exp.index],phase=exp.index+":"+exp.phase+":"+exp.echo.echoes.length;
  if(phase!==previousPhase){previousPhase=phase;routeSteps.push({phase,index:exp.index,time:Math.round(time),hp:Math.round(p.hp),lv:p.lv,kills,recovered:exp.recovered,echoes:exp.echo.echoes.length,echoHits:exp.echo.hits,position:[Math.round(p.x),Math.round(p.y)]});if(typeof captureProof==="function"){render();captureProof(exp.index+"-"+exp.phase+"-"+phase.split(":").at(-1)+"-"+Math.round(time));}}
  if(exp.echo.echoes.length&&typeof captureProof==="function"&&time>=lastProof+2){lastProof=time;render();captureProof("echo-"+exp.index+"-"+Math.round(time));}
  if(state==="expedition-choice"){Expedition.choose(${JSON.stringify(route)});reactAt=time;continue;}
  if(state==="play"&&Expedition.offer()){reactAt=time;continue;}

`);
patch("const win=state==='over'&&/ПОБЕДА/","const win=state==='over'&&/ОСКОЛКИ ВОЗВРАЩЕНЫ/");
patch("return {deathCause,fixtureUnlock","return {purchaseLog,routeSteps,phase:Expedition.snapshot().phase,sites:Expedition.snapshot().sites.map(x=>({done:x.done})),echoHits:Expedition.snapshot().echo.hits,echoContacts:Expedition.snapshot().echo.contacts,echoDistance:Expedition.snapshot().echo.distance,position:[Math.round(p.x),Math.round(p.y)],deathCause,fixtureUnlock");

// Fixed earned-profile reconstruction. Source is the separately verified
// full TEST.156 campaign audit, not a fictional free unlock or player stat edit.
const crypto=require("node:crypto"),hash=b=>crypto.createHash("sha256").update(b).digest("hex");
const source=fs.readFileSync(process.env.ABYSS_EARNED_ARCHIVE),doc=JSON.parse(source),arc=doc.results[0];
assert.equal(hash(source),"4ade83dffb69e1a3df45c7e3293acd2987c375f0ad59ebdac87ca81d65a32fbd");
assert(arc.win&&arc.abyssUnlocked&&arc.abyssCleared&&arc.legalBudget===5390&&arc.startingReserve===70);
const before=arc.abyssBefore,history=arc.purchaseLog.map(x=>[x.id,x.cost]);assert.equal(history.reduce((a,x)=>a+x[1],0),5390);
const previous=process.env.ABYSS_PREVIOUS_SAVE?JSON.parse(fs.readFileSync(process.env.ABYSS_PREVIOUS_SAVE,"utf8")).results[0]:null;
const priorSave=previous?previous.persistedSave:null;
if(priorSave){assert(previous.win);assert.equal(JSON.parse(priorSave).expeditionAbyss.clears,1);}
patch(s.split("\n").find(x=>x.startsWith(" if((hero>=3&&hero<=6)||mapId>0")), ' storage.set("grimborn_3d_solo_save_v1",'+JSON.stringify(priorSave||JSON.stringify({gold:0,forest:false,ashlands:false,campaign:{unlocked:[true,false,false,false,false,false,false,false]}}))+');');
patch('start({expedition:true});',`
if(!${!!priorSave}){
 save.gold=5460;
 for(let land=0;land<7;land++){if(!CampaignProgress.isUnlocked(land)||CampaignProgress.isCleared(land)||!CampaignProgress.recordClear(land))throw Error("archived prior clear reconstruction failed");}
 if(JSON.stringify(save.campaign)!==JSON.stringify(${JSON.stringify(before.campaign)}))throw Error("archived unlock mismatch");
 for(const [id,v] of Object.entries(${JSON.stringify(before.relics)}))if(v)save.relics[id]=true;
 characterProgression();
 for(const [id,b,count] of [["damage","damage",3],["regen","health",2],["hp","health",2],["armor","armor",2]])for(let i=0;i<count;i++){rangerPermanentBranch(b);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,b);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("class purchase failed");purchaseLog.push({id,cost:cash-save.gold});}
 const landPurchase=(land,prefix,ac)=>{if(!ChapterMasteryUI.open(heroId,land))throw Error("local menu absent");for(const [id,count] of [["damage",2],["health",2],["armor",ac]])for(let i=0;i<count;i++){const cash=save.gold,old=ChapterMastery.rank(heroId,land,id);if(!ChapterMasteryUI.buy(heroId,land,id,old)||cash-save.gold!==ChapterMastery.price(land,old))throw Error("mastery purchase failed");purchaseLog.push({id:prefix+id,cost:cash-save.gold});}};
 for(const [land,prefix] of [[1,"cave-local-"],[2,"village-local-"],[3,"swamp-local-"],[4,"fortress-local-"],[5,"local-"]])landPurchase(land,prefix,2);
 shop();for(const id of ["damage","health"])for(let i=0;i<3;i++){const cash=save.gold,old=save[id];buy(id);if(save[id]!==old+1||cash-save.gold!==60+old*50)throw Error("global purchase failed");purchaseLog.push({id:"death-retry-global-"+id,cost:cash-save.gold});}
 landPurchase(6,"necropolis-local-",1);landPurchase(7,"abyss-local-",2);
 if(save.gold!==70||JSON.stringify(purchaseLog.map(x=>[x.id,x.cost]))!==JSON.stringify(${JSON.stringify(history)}))throw Error("earned budget mismatch");
 main();openRelics();if(!equipRelic("silentBell")||save.equippedRelic!=="silentBell"||save.gold!==70)throw Error("earned relic equip failed");main();
}
main();openCampaignMaps();if(!selectCampaignMap(7)||map!==7||!CampaignMapLoad.ready(7)||CampaignProgress.isCleared(7))throw Error("genuine map entry failed");
const startingSave=JSON.stringify(save);
if(!Expedition.open()||!Expedition.begin())throw Error("actual expedition entry failed");
if(p.lv!==1||p.xp!==0||heroId!==2||difficulty!==0||mapId!==7||p.relic?.id!=="silentBell"||p.hp!==199.453125||p.speed!==91||Math.abs(p.damage-32.7961025)>1e-8)throw Error("wrong legal starting state: "+JSON.stringify({hp:p.hp,damage:p.damage,speed:p.speed,map}));
const routeLayout=Expedition.snapshot().sites.map(x=>[x.x,x.y,x.relay.x,x.relay.y]);`);
patch("if(!metaRanks&&!0&&(","if(false&&(");
patch("return {purchaseLog,routeSteps,","return {startingSave,persistedSave:localStorage.getItem('grimborn_3d_solo_save_v1'),routeLayout,purchaseLog,routeSteps,");

const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(s,m.filename);
