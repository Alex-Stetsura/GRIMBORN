// Adapt the repository's existing legal-input deterministic balance pilot.
// Only adds the public expedition objective direction and interaction choice.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const route=process.env.EXPEDITION_ROUTE||"defend",risk=process.env.EXPEDITION_RISK==="1";
if(!["defend","hunt"].includes(route))throw Error("Invalid route");
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("}start();","}start({expedition:true});");
source=source.replace("const picks=[],giftChoices=[]","const routeSteps=[],picks=[],giftChoices=[]");
source=source.replace("let simFrames=0","let previousPhase='',simFrames=0");
source=source.replace("score+=botRnd()*.16;",`
 const exp=Expedition.snapshot(),t=Expedition.markers()[0];
 if(t){
  const before=dist(p,t),after=Math.hypot(t.x-p.x-mx0*.52,t.y-p.y-my0*.52);
  if(exp.phase==='defend'){
   if(after>84)score-=22+(after-84)*.3;
   // Nearby hostile movement still determines the actual input direction.
   if(before>50)score+=Math.max(-8,Math.min(8,(before-after)/4));
  }else if(exp.boss&&!exp.boss.dead){
   const desired=hero===0?94:p.range*.70;
   score+=Math.max(-9,Math.min(9,(Math.abs(before-desired)-Math.abs(after-desired))/4));
  }else{
   score+=Math.max(-14,Math.min(14,(before-after)/2.0));
  }
 }
 score+=botRnd()*.16;
`);
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`
 while(state!=='over'&&simFrames<Math.ceil(721/.04)){
  const exp=Expedition.snapshot();
  if(exp.phase!==previousPhase){previousPhase=exp.phase;routeSteps.push({phase:exp.phase,time:Math.round(time),hp:Math.round(p.hp),lv:p.lv,kills});}
  if(state==="expedition-choice"){Expedition.choose(exp.phase==="seek"?${JSON.stringify(route)}:${JSON.stringify(risk?"risk":"safe")});reactAt=time;continue;}
  if(state==="play"&&Expedition.offer()){reactAt=time;continue;}
`);
source=source.replace("const win=state==='over'&&/ПОБЕДА/","const win=state==='over'&&/ДОЗОР УПОКОЕН/");
source=source.replace("return {deathCause,fixtureUnlock", "return {routeSteps,expeditionPhase:Expedition.snapshot().phase,hold:Expedition.snapshot().hold,position:[Math.round(p.x),Math.round(p.y)],deathCause,fixtureUnlock");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);
m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
