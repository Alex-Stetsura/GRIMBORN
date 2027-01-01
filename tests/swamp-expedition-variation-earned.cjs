// Fixed legal-input real-engine route driver, actual combat and choices.
// Focused Swamp test separately proves real terrain and settlement.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict");
const route=process.env.SWAMP_BEACON_ROUTE||"safe";assert(["safe","risk"].includes(route));
const budget=Number(process.env.SWAMP_BEACON_BUDGET)||0;assert([0,660].includes(budget));const proof=process.env.SWAMP_BEACON_PROOF||"";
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
 const exp=Expedition.snapshot(),t=Expedition.markers()[0];
 if(t){
  const before=dist(p,t),after=Math.hypot(t.x-p.x-mx0*.52,t.y-p.y-my0*.52);
  const c=exp.phase==="carrying"?24:18;
  score+=Math.max(-c,Math.min(c,(before-after)/(exp.phase==="carrying"?1.5:2)));
 }
 score+=botRnd()*.16;
`);
patch("if(p.dash<=0&&(best.risk>12",`
  const bt=Expedition.markers()[0],ex=Expedition.snapshot();
  if(p.dash<=0&&ex.phase==="carrying"&&bt&&dist(p,bt)>130&&((bt.x-p.x)*mx+(bt.y-p.y)*my)/dist(p,bt)>.8&&!LocationGeometry.firstBlock(3,p.x,p.y,mx*100,my*100,12))pendingDash=true;
  if(p.dash<=0&&(best.risk>12`);
patch("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`
 while(state!=='over'&&simFrames<Math.ceil(721/.04)){
  const exp=Expedition.snapshot(),phase=exp.index+":"+exp.phase;
  if(phase!==previousPhase){previousPhase=phase;routeSteps.push({phase,index:exp.index,time:Math.round(time),hp:Math.round(p.hp),lv:p.lv,kills,flame:Math.round(exp.flame*10)/10,lit:exp.litCount,position:[Math.round(p.x),Math.round(p.y)]});if(typeof captureProof==="function"){render();captureProof(phase.replace(":","-")+"-"+Math.round(time));}}
  if(exp.phase==="carrying"&&exp.index===3&&exp.finalHold>=1.2&&!holdProof&&typeof captureProof==="function"){holdProof=true;render();captureProof("hold-"+Math.round(time));}
  if(exp.phase==="carrying"&&typeof captureProof==="function"&&time>=lastProof+4){lastProof=time;render();captureProof("carry-"+exp.index+"-"+Math.round(time));}
  if(state==="expedition-choice"){Expedition.choose(exp.phase==="recover"?(exp.relights<4?"retry":"safe"):${JSON.stringify(route)});reactAt=time;continue;}
  if(state==="play"&&Expedition.offer()){reactAt=time;continue;}
`);
patch("const win=state==='over'&&/ПОБЕДА/","const win=state==='over'&&/ОГНИ ВОЗВРАЩЕНЫ/");
patch("return {deathCause,fixtureUnlock","return {purchaseLog,routeSteps,phase:Expedition.snapshot().phase,beacons:Expedition.snapshot().lamps.map(x=>x.lit),hitLoss:Expedition.snapshot().hitLoss,relights:Expedition.snapshot().relights,wetTime:Expedition.snapshot().wetTime,position:[Math.round(p.x),Math.round(p.y)],deathCause,fixtureUnlock");

// Fixed earned-profile reconstruction from previously completed normal campaigns.
const prior=JSON.parse(fs.readFileSync(path.join(__dirname,"swamp-earned-progression-151/swamp-earned-h2-offset5.json"),"utf8")).results[0].priorCampaign;
const crypto=require("node:crypto");
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
for(const [dir,which,key,seed,map,d] of [["huntress-warrior-policy-reports","forest","forestSha256",prior.priorFixtureSeed,0,1],["cave-earned-progression-reports","cave","caveSha256",prior.priorFixtureSeed,1,0],["village-huntress-149","village","villageSha256",prior.routeSeed,2,1]]){
 const b=fs.readFileSync(path.join(__dirname,dir,prior[which+"File"]));assert.equal(hash(b),prior[key]);const r=JSON.parse(b).results.find(r=>r.seed===seed&&r.hero===2);assert(r&&r.win&&r.map===map&&r.difficulty===d);assert(r.bosses.some(b=>b.finalGuardian&&b.end!==null));
}
assert.equal(prior.reconstructedHistoricalCash,2294);
const priorSave=process.env.SWAMP_PREVIOUS_SAVE?JSON.parse(fs.readFileSync(process.env.SWAMP_PREVIOUS_SAVE,"utf8")).results[0].persistedSave:null;
if(priorSave){const q=JSON.parse(priorSave);assert.equal(q.expeditionSwamp.clears,1);assert.equal(q.gold,223);}
patch(s.split("\n").find(x=>x.startsWith(" if((hero>=3&&hero<=6)||mapId>0")), ' storage.set("grimborn_3d_solo_save_v1",'+JSON.stringify(priorSave||JSON.stringify({gold:0,forest:false,ashlands:false,campaign:{unlocked:[true,false,false,false,false,false,false,false]}}))+');');
patch('start({expedition:true});',`
if(!${!!priorSave}){
 save.gold=2294;
 if(CampaignProgress.isUnlocked(1)||CampaignProgress.isUnlocked(2)||CampaignProgress.isUnlocked(3)||!CampaignProgress.recordClear(0)||!CampaignProgress.recordClear(1)||!CampaignProgress.recordClear(2)||!CampaignProgress.isUnlocked(3)||CampaignProgress.isUnlocked(4))throw Error("prior unlock reconstruction failed");
 save.relics.ancientHeart=true;save.relics.fallenSeal=true;save.relics.ashenCrown=true;characterProgression();
 for(const [id,b,count] of [["damage","damage",3],["regen","health",2],["hp","health",2],["armor","armor",2]])for(let i=0;i<count;i++){rangerPermanentBranch(b);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,b);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("purchase failed");purchaseLog.push({id,cost:cash-save.gold});}
 for(const land of [1,2,3]){if(!ChapterMasteryUI.open(heroId,land))throw Error("prior mastery failed");for(const id of ["damage","health","armor"])for(let i=0;i<2;i++){const cash=save.gold,old=ChapterMastery.rank(heroId,land,id);if(!ChapterMasteryUI.buy(heroId,land,id,old)||cash-save.gold!==ChapterMastery.price(land,old))throw Error("mastery purchase failed");purchaseLog.push({id:"map"+land+"-"+id,cost:cash-save.gold});}}
 if(save.gold!==194||purchaseLog.reduce((n,x)=>n+x.cost,0)!==2100)throw Error("earned budget mismatch");
 main();openRelics();if(!equipRelic("ashenCrown")||save.equippedRelic!=="ashenCrown"||save.gold!==194)throw Error("earned relic equip failed");main();
}
const startingSave=JSON.stringify(save);start({expedition:true});
if(p.lv!==1||p.xp!==0||heroId!==2||difficulty!==0||mapId!==3||p.relic?.id!=="ashenCrown")throw Error("wrong legal starting state");
const routeLayout=Expedition.snapshot().lamps.map(x=>[x.x,x.y]);`);
patch("if(!metaRanks&&!0&&(","if(false&&(");
patch("return {purchaseLog,routeSteps,","return {startingSave,persistedSave:localStorage.getItem('grimborn_3d_solo_save_v1'),routeLayout,purchaseLog,routeSteps,");

const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(s,m.filename);
