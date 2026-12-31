// Fixed legal-input real-engine route driver, actual combat and choices.
// Focused cave rescue test separately proves collision and settlement.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict");
const route=process.env.CAVE_RESCUE_ROUTE||"safe";assert(["safe","risk"].includes(route));
const budget=Number(process.env.CAVE_RESCUE_BUDGET)||0;assert([0,660].includes(budget));const proof=process.env.CAVE_RESCUE_PROOF||"";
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

patch("const picks=[],giftChoices=[]","const routeSteps=[],rescueMetrics={waitingDistance:0,waitingCover:0,travel:0,maxSeparation:0},picks=[],giftChoices=[]");
patch("let simFrames=0","let previousPhase='',lastProof=0,simFrames=0");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("score+=botRnd()*.16;",`
 const exp=Expedition.snapshot(),t=Expedition.markers()[0];
 if(t){
  const dest=exp.phase==="archive"||exp.phase==="archiveGuard"?exp.archive:exp.phase==="seek"?exp.mine:exp.camp,escort=exp.escort;
  const sep=escort?dist(p,escort):0;
  let target=escort&&sep>100?escort:dest;
  // Actual geometry: route around blocking cave walls using a local detour.
  const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
  if(exp.phase==="archiveGuard"&&exp.boss&&!exp.boss.dead){
   const b=exp.boss,d=dist(p,b),afterBoss=Math.hypot(b.x-p.x-mx0*.52,b.y-p.y-my0*.52),want=Math.max(65,p.range*.74);
   score+=Math.max(-14,Math.min(14,(Math.abs(d-want)-Math.abs(afterBoss-want))/3));
  }else score+=Math.max(-18,Math.min(18,(before-after)/2));
  if(escort&&exp.phase!=="archiveGuard"){
   const nextSep=Math.hypot(escort.x-p.x-mx0*.52,escort.y-p.y-my0*.52);
   if(nextSep>110)score-=Math.min(20,(nextSep-110)*.40);
   if(dist(escort,dest)<65&&after<35)score+=8;
   if(escort.waiting==="cover"&&sep>60)score+=Math.max(-8,Math.min(8,(sep-nextSep)/3));
  }
 }
 score+=botRnd()*.16;
`);
patch("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`
 while(state!=='over'&&simFrames<Math.ceil(721/.04)){
  const exp=Expedition.snapshot(),e=exp?.escort;
  if(exp.phase!==previousPhase){previousPhase=exp.phase;routeSteps.push({phase:exp.phase,time:Math.round(time),hp:Math.round(p.hp),lv:p.lv,kills});if(typeof captureProof==="function"){render();captureProof(exp.phase+"-"+Math.round(time));}}
  if(e&&typeof captureProof==="function"&&time>=lastProof+14&&state==="play"&&dist(p,e)<135){lastProof=time;render();captureProof(exp.phase+"-escort-"+Math.round(time));}
  if(e&&state==="play"){rescueMetrics.travel=e.travel;rescueMetrics.maxSeparation=Math.max(rescueMetrics.maxSeparation,dist(p,e));if(e.waiting==="distance")rescueMetrics.waitingDistance+=.04;if(e.waiting==="cover")rescueMetrics.waitingCover+=.04;}
  if(state==="expedition-choice"){Expedition.choose(${JSON.stringify(route)});reactAt=time;continue;}
  if(state==="play"&&Expedition.offer()){reactAt=time;continue;}
`);
patch("const win=state==='over'&&/ПОБЕДА/","const win=state==='over'&&/МАСТЕР СПАСЁН/");
patch("return {deathCause,fixtureUnlock","return {purchaseLog,routeSteps,rescueMetrics,phase:Expedition.snapshot().phase,logRecovered:Expedition.snapshot().logRecovered,position:[Math.round(p.x),Math.round(p.y)],escortPosition:Expedition.snapshot().escort?[Math.round(Expedition.snapshot().escort.x),Math.round(Expedition.snapshot().escort.y)]:null,deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(s,m.filename);
