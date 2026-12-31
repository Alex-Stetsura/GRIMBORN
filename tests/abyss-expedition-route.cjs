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
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(s,m.filename);
