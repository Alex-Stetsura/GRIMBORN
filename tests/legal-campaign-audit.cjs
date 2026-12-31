// Fixed-policy solo campaign audit: actual existing input, rank purchases,
// map-mastery purchases, real shop scroll, and actual randomly offered cards.
// The map unlock is an explicit QA fixture; no stats, rewards or game RNG are changed.
// BALANCE_MAP=6 (or 7) BALANCE_HERO=1 BALANCE_LEGAL_PROFILE=strong BALANCE_LEGAL_SCROLL=1
// BALANCE_GROUND_WARN=1 BALANCE_AUTO=1 BALANCE_FOCUS=1 BALANCE_NIGHT_AWARE=1
// BALANCE_COVER_AWARE=1 BALANCE_SUSTAIN=1 [BALANCE_SEED_OFFSET=1]
// [BALANCE_EVOLUTION_AWARE=1] [BALANCE_BOSS_FOCUS=1] [BALANCE_LIMIT_SECONDS=220]
// Optional AUDIT_MALKAR_RECALL=1 AUDIT_GOAL=multi AUDIT_GOAL_FOLLOW=1 AUDIT_LATE_AWARE=1;
// AUDIT_OPENING_RANK=rate or speed swaps same-cost damage ranks, AUDIT_NO_BUDGET=1 for Forest only.
// AUDIT_FOREST_BUDGET=660 with profile prepared buys only 3/2/2/2 class ranks.
// node tests/legal-campaign-audit.cjs [exact checkout] [output.json] [seeds]
// Necropolis: prepared=1380, strong=2500; Abyss: prepared=1440, strong=2590. Optional real scroll adds 500.
// Evolution-aware only acts on displayed recipe requirements; focus uses actual
// pause Arsenal toggles. Policy changes are not gameplay balance changes.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict");
const file=path.join(__dirname,"balance-sim.cjs"),profile=process.env.BALANCE_LEGAL_PROFILE||"prepared", scroll=process.env.BALANCE_LEGAL_SCROLL==="1", ground=process.env.BALANCE_GROUND_WARN==="1", evolveAware=process.env.BALANCE_EVOLUTION_AWARE==="1", bossFocus=process.env.BALANCE_BOSS_FOCUS==="1", land=Number(process.env.BALANCE_MAP),noBudget=process.env.AUDIT_NO_BUDGET==="1",forestBudget=Number(process.env.AUDIT_FOREST_BUDGET)||0,budget=noBudget?0:forestBudget?forestBudget:(profile==="strong"?1330:660)+3*Array.from({length:profile==="strong"?3:2},(_,i)=>50+land*10+i*20).reduce((a,b)=>a+b,0),goal=process.env.AUDIT_GOAL||"",roots=process.env.AUDIT_ROOT_AWARE==="1";
assert(["prepared","strong"].includes(profile));assert(forestBudget===0||forestBudget===660&&!noBudget&&profile==="prepared"&&land===0&&!scroll);assert(noBudget||forestBudget?land===0&&!scroll:Number.isInteger(land)&&land>=1&&land<=7,"fixture only unlocked lands 2–8 or Forest with 0/660");assert(!process.env.BALANCE_SCROLL,"buy the scroll rather than fixture-unlock it");assert(!goal||/^[a-zA-Z]+$/.test(goal));
assert(!budget||(!process.env.BALANCE_PROFILE&&!Number(process.env.BALANCE_META)),"budget must start from a zero-rank profile");
let s=fs.readFileSync(file,"utf8");
function patch(old,next){assert(s.includes(old),"missing fixture marker: "+old.slice(0,90));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")), '  const offered=Array.from(raw.matchAll(/<button\\b[^>]*onclick="selectSkill\\((\\d+)\\)"[^>]*>([\\s\\S]*?)<\\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\\s\\S]*?<b>(?:<em>[^<]+<\\/em>)?([^<]+)<\\/b>/);if(!title)throw Error(\'Missing button title\');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?\'Эволюция: \':\'\')+title[1].trim()};});');
const openingRank=process.env.AUDIT_OPENING_RANK||"damage";assert(["damage","rate","speed"].includes(openingRank));
const purchase=budget?`save.gold=${budget+(scroll?500:0)};characterProgression();const def=Object.entries(permanentClassDefinitions).find(([_,d])=>d.hero===heroId);
for(const [id,count] of ${JSON.stringify(profile==="strong"?[[openingRank,4],["regen",4],["hp",3],["armor",3]]:[[openingRank,3],["regen",2],["hp",2],["armor",2]])})for(let i=0;i<count;i++){
 const cash=save.gold;if(heroId===2){const b=Object.keys(HuntressBranches).find(k=>HuntressBranches[k].nodes.some(n=>n[0]===id));rangerPermanentBranch(b);const old=save.ranger[id];buyRangerUpgrade(id,8,b);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("legal ranger purchase failed "+id);}
 else{const [key,d]=def,b=Object.keys(d.branches).find(k=>d.branches[k].nodes.some(n=>n[0]===id));classPermanentBranch(key,b);const old=save.classRanks[key][id];buyClassUpgrade(key,b,id);if(save.classRanks[key][id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("legal class purchase failed "+id);}
 purchaseLog.push({id,cost:cash-save.gold});
}
if(!${forestBudget}){if(!ChapterMasteryUI.open(heroId,mapId))throw Error("legal mastery menu failed");
for(const id of ["damage","health","armor"])for(let i=0;i<${profile==="strong"?3:2};i++){const cash=save.gold,old=ChapterMastery.rank(heroId,mapId,id);if(!ChapterMasteryUI.buy(heroId,mapId,id,old)||cash-save.gold!==ChapterMastery.price(mapId,old))throw Error("legal local purchase failed");purchaseLog.push({id:"local-"+id,cost:cash-save.gold});}}
if(${scroll}){shop();const cash=save.gold;purchaseItem("morbius");if(!save.morbius||cash-save.gold!==500)throw Error("scroll purchase failed");purchaseLog.push({id:"morbius",cost:cash-save.gold});}
if(save.gold!==0||purchaseLog.reduce((n,x)=>n+x.cost,0)!==${budget+(scroll?500:0)})throw Error("budget mismatch");main();`:"";
const choose=goal?`pause();if(!RunWeaponPath.canPlan(${JSON.stringify(goal)})||!selectWeaponPath(${JSON.stringify(goal)})||RunWeaponPath.active()!==${JSON.stringify(goal)})throw Error("legal goal selection failed");resume();`:"";
patch("}start();",`}const purchaseLog=[];${purchase}start();${choose}`);
if(budget)patch("if(!metaRanks&&(save.damage",`if(!metaRanks&&!${budget}&&(save.damage`);
if(roots){
 patch("for(const d of dirs){","for(const d of (GuardianTransformations.targets().length?dirs.concat([{x:0,y:0}]):dirs)){");
 patch("score+=botRnd()*.16;",`
 const roots=GuardianTransformations.targets();
 // Actual UI renders a bearing label for all live roots, even offscreen.
 // Only the mandatory active objective changes the movement scoring.
 if(roots.length){const root=roots.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0];const dx=root.x-p.x,dy=root.y-p.y,n=Math.hypot(dx,dy),reach=GuardianTransformations.rootReach;
 const step=Math.hypot(dx-mx0*.52,dy-my0*.52);score+=Math.max(-20,Math.min(20,(n-step)/1.5));
 if(n<=reach+15&&step>n)score-=Math.min(15,step-n);}
 score+=botRnd()*.16;
 `);
 patch("if(time>=reactAt)steer();","if(GuardianTransformations.prompt())sideQuestInteraction();if(time>=reactAt)steer();");
}
if(ground){
 patch("const nightWarnings=nightAware&&map>=3?seenEnemies.filter(v=>!v.e.big&&(v.e.nightWarn>0||v.e.nightActive>0||v.e.nightDash>0)).map(v=>v.e):[];", `
 const groundVisible=q=>{
   const hw=W/2,hh=H/2/.72;
   if(q.shape==="strip"){
     const u=Math.cos(q.a),v=Math.sin(q.a),l=q.len/2,w=q.w,cx=q.x+u*l-p.x,cy=q.y+v*l-p.y;
     return Math.abs(cx)<=hw+Math.abs(u)*l+Math.abs(v)*w&&Math.abs(cy)<=hh+Math.abs(v)*l+Math.abs(u)*w&&Math.abs(cx*u+cy*v)<=l+hw*Math.abs(u)+hh*Math.abs(v)&&Math.abs(-cx*v+cy*u)<=w+hw*Math.abs(v)+hh*Math.abs(u);
   }
   const dx=Math.max(0,Math.abs(q.x-p.x)-hw),dy=Math.max(0,Math.abs(q.y-p.y)-hh);
   return Math.hypot(dx,dy)<=(q.r||0);
 };
 const nightWarnings=nightAware&&map>=3?enemies.filter(e=>!e.dead&&!e.big&&(e.nightWarn>0||e.nightActive>0||e.nightDash>0)&&(visible(e,10)||e.nightZones?.some(groundVisible))):[];
 `);
 patch("q.t<=t+.20&&q.t+q.d>=t-.20&&insideBossZone(q,x,y)", "((e.nightWarn>0&&!(typeof nightAimTracking==='function'?nightAimTracking(e):OrdinaryAim.tracking(e.nightWarn)))||(q.t<=t+.20&&q.t+q.d>=t-.20))&&insideBossZone(q,x,y)");
}
if(evolveAware){
 patch("if(name.startsWith('Эволюция:'))return 14;",`
 if(name.startsWith("Эволюция:"))return 23;
 // Actual displayed requirements and real selectable cards, not future offers.
 const option=getRunUpgradeOptions().find(o=>o[0]===name||weaponPresentationName(o[4]?.id,o[0])===name);
 if(option){
   if(hurt>.5&&["Живучесть","Закалка","Регенерация","Броня","Вампиризм","Страж рассвета"].includes(name))return 25;
   if(${process.env.AUDIT_GOAL_FOLLOW==="1"}&&RunWeaponPath.matchesOption(option))return 24;
   for(const id of Object.keys(allRunSynergies)){
    const q=RunWeaponPath.requirement(id),partner=RunWeaponPath.partner(id);
    if(q&&!q.evolved&&q.amount>=3&&partner&&RunWeaponPath.optionPartner(option,id))return q.weaponReady?20:15.5;
   }
 }
 `);
}
if(bossFocus){
 patch("const dt=.04;\n  if(seekPortal",`
 const dt=.04;
 if(!p.guardianPrimaryFocus&&enemies.some(e=>!e.dead&&e.finalGuardian&&visible(e,10))){pause();pauseTab("build");if(GuardianPrimaryFocus.toggle(true))focusLog.push({time:Math.round(time),mode:"guardian"});resume();}
 else if(!p.recurringPrimaryFocus&&!p.guardianPrimaryFocus&&enemies.some(e=>!e.dead&&e.big&&!e.finalGuardian&&e.bossKind==="mapRecurring"&&visible(e,10))){pause();pauseTab("build");if(RecurringPrimaryFocus.toggle(true))focusLog.push({time:Math.round(time),mode:"recurring"});resume();}
 if(seekPortal`);
}
// Optional visible late-map warning policy. The generic NightRules
// warning scorer does not know the authored two-leg shadow or rift paths.
if(process.env.AUDIT_LATE_AWARE==="1"){
 patch("  let best=null, bestScore=-Infinity;",`
 const crossPoints=e=>e.lateCross?(e.lateCross.active?[e,...e.lateCross.points.slice(e.lateCross.index)]:[{x:e.lateCross.ox,y:e.lateCross.oy},...e.lateCross.points]):[];
 const lateThreats=nightAware&&map===7?enemies.filter(e=>!e.dead&&!e.big&&((e.type===53&&e.lateCross&&(visible(e,10)||crossPoints(e).some(q=>visible(q,24))))||(e.type===54&&(e.lateDark||e.lateDarkMark)&&visible(e.lateDark||e.lateDarkMark,70)))):[];
 const rift=map===7?RiftCarrier.active():null;
 function lateDanger(x,y){
  let risk=0;
  for(const e of lateThreats){
   if(e.type===53){const pts=crossPoints(e);if(pts.some((q,i)=>i>0&&segmentDistance(x,y,pts[i-1].x,pts[i-1].y,q.x,q.y)<21))risk+=14;}
   else{const q=e.lateDark||e.lateDarkMark;if(q&&!q.fired&&Math.hypot(x-q.x,y-q.y)<69)risk+=8;}
  }
  if(rift&&rift.stage!=="close"&&visible(rift.b,24)&&visible(rift.end,24)&&segmentDistance(x,y,rift.b.x,rift.b.y,rift.end.x,rift.end.y)<20)risk+=14;
  return risk;
 }
  let best=null, bestScore=-Infinity;`);
 patch("   for(const threat of bossThreats)if(bossDangerAt(threat,p.x+mx0*.42,p.y+my0*.42,.42))score-=18;","   score-=lateDanger(p.x+mx0*.42,p.y+my0*.42);\n   for(const threat of bossThreats)if(bossDangerAt(threat,p.x+mx0*.42,p.y+my0*.42,.42))score-=18;");
}
// Optional real Malkar recall input: only a visibly safer existing anchor,
 // no prediction of hidden enemies or future spawns; not a game mechanic.
if(process.env.AUDIT_MALKAR_RECALL==="1"){
 patch("let simFrames=0,commands=0,dashes=0,","let recalls=0;let simFrames=0,commands=0,dashes=0,");
 patch("  let best=null, bestScore=-Infinity;",`
 const anchor=hero===7?Malkar.echo():null;
 if(anchor&&p.burst<=.01&&visible(anchor)&&dist(p,anchor)>32&&!LocationGeometry.firstBlock(map,p.x,p.y,anchor.x-p.x,anchor.y-p.y,12)&&!LocationGeometry.blocked(map,anchor.x,anchor.y,12)){
  const gap=(x,y)=>seenEnemies.reduce((m,v)=>Math.min(m,Math.hypot(v.e.x+v.vx*.18-x,v.e.y+v.vy*.18-y)-v.size),Infinity);
  const danger=(x,y)=>(typeof lateDanger==="function"&&lateDanger(x,y)>0)||bossThreats.some(e=>bossDangerAt(e,x,y,.28))||nightWarnings.some(e=>e.nightZones?.some(q=>insideBossZone(q,x,y)))||nightHazards.some(q=>Math.hypot(x-q.x,y-q.y)<q.radius+12)||projectiles.some(q=>Math.hypot(p.x+q.dx+q.vx*.18-x,p.y+q.dy+q.vy*.18-y)<18);
  if((gap(p.x,p.y)<12||danger(p.x,p.y))&&gap(anchor.x,anchor.y)>25&&!danger(anchor.x,anchor.y)){
   dash();if(!Malkar.echo()){recalls++;reactAt=time+.04;return;}
  }
 }
  let best=null, bestScore=-Infinity;`);

}
const limit=Number(process.env.BALANCE_LIMIT_SECONDS||2400);assert(limit>=10&&limit<=2400);
patch("Math.ceil(2400/.04)", `Math.ceil(${limit}/.04)`);
patch("const picks=[],giftChoices=[]","const focusLog=[],rootCuts=[],picks=[],giftChoices=[]");
patch("let ultimateUses=0;","GameEvents.on('guardian:rootCut',z=>rootCuts.push({id:z.id,method:z.method,time:Math.round(time)}));let ultimateUses=0;");
patch("return {deathCause,fixtureUnlock",`return {${process.env.AUDIT_MALKAR_RECALL==="1"?"recalls,":""}legalBudget:${budget+(scroll?500:0)},openingRank:${JSON.stringify(openingRank)},groundWarn:${ground},evolutionAware:${evolveAware},bossFocus:${bossFocus},focusLog,mapFixtureUnlocked:mapId>0,scrollPurchased:${scroll},purchaseLog,rootAware:${roots},rootCuts,goalFollow:${process.env.AUDIT_GOAL_FOLLOW==="1"},lateAware:${process.env.AUDIT_LATE_AWARE==="1"},goal:RunWeaponPath.selected(),goalText:RunWeaponPath.text(),deathCause,fixtureUnlock`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
