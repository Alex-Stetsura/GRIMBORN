// Fixed legal-input real-engine route driver, actual combat and choices.
// Focused Village test separately proves exact bounded rite and settlement.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict");
const route=process.env.VILLAGE_RITE_ROUTE||"safe";assert(["safe","risk"].includes(route));
const budget=Number(process.env.VILLAGE_RITE_BUDGET)||0;assert([0,660].includes(budget));const proof=process.env.VILLAGE_RITE_PROOF||"";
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

patch("const picks=[],giftChoices=[]","const routeSteps=[],riteMetrics={insideKills:0,activeSeconds:0,outsideSeconds:0},picks=[],giftChoices=[]");
patch("let simFrames=0","let previousPhase='',lastProof=0,simFrames=0");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("score+=botRnd()*.16;",`
 const exp=Expedition.snapshot(),t=Expedition.markers()[0];
 if(t){
  const site=exp.sites[exp.index];
  let target=t;
  if(exp.phase==="cleanse"){
   // Only visible ordinary enemies; lure them across the ward by staying on
   // the opposite side, but allow escape when a crowded approach demands it.
   let x=0,y=0,n=0;for(const z of seenEnemies)if(!z.e.big&&dist(z.e,site)<260){x+=z.e.x-site.x;y+=z.e.y-site.y;n++;}
   const d=Math.hypot(x,y);if(n&&d>4)target={x:site.x-x/d*site.radius*.57,y:site.y-y/d*site.radius*.57};
   const end=Math.hypot(site.x-p.x-mx0*.52,site.y-p.y-my0*.52);
   if(end>site.radius*.83)score-=Math.min(28,(end-site.radius*.83)*.22);
  }
  const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
  score+=Math.max(-18,Math.min(18,(before-after)/2));
 }
 score+=botRnd()*.16;
`);
patch("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`
 while(state!=='over'&&simFrames<Math.ceil(721/.04)){
  const exp=Expedition.snapshot(),site=exp.sites[exp.index],phase=exp.index+":"+exp.phase;
  if(phase!==previousPhase){previousPhase=phase;routeSteps.push({phase,index:exp.index,time:Math.round(time),hp:Math.round(p.hp),lv:p.lv,kills,count:site.count});if(typeof captureProof==="function"){render();captureProof(phase.replace(":","-")+"-"+Math.round(time));}}
  if(exp.phase==="cleanse"&&state==="play"){riteMetrics.activeSeconds+=.04;if(dist(p,site)>site.radius)riteMetrics.outsideSeconds+=.04;if(typeof captureProof==="function"&&time>=lastProof+9&&dist(p,site)<site.radius+75){lastProof=time;render();captureProof("ward-"+exp.index+"-"+Math.round(time));}}
  riteMetrics.insideKills=exp.sites.reduce((n,x)=>n+x.count,0);
  if(state==="expedition-choice"){Expedition.choose(${JSON.stringify(route)});reactAt=time;continue;}
  if(state==="play"&&Expedition.offer()){reactAt=time;continue;}
`);
patch("const win=state==='over'&&/ПОБЕДА/","const win=state==='over'&&/СКВЕРНА СОЖЖЕНА/");
patch("return {deathCause,fixtureUnlock","return {purchaseLog,routeSteps,riteMetrics,phase:Expedition.snapshot().phase,siteCounts:Expedition.snapshot().sites.map(x=>[x.count,x.need,x.done]),position:[Math.round(p.x),Math.round(p.y)],deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(s,m.filename);
