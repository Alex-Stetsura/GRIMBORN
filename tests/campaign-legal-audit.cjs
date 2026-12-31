// Fixed-policy legal-input campaign audit. Compatibility layer for the
// existing balance-sim fixture; production source and RNG remain untouched.
// Usage: BALANCE_MAP=0 BALANCE_HERO=0 BALANCE_AUTO=1 BALANCE_FOCUS=1
// BALANCE_COVER_AWARE=1 BALANCE_NIGHT_AWARE=1 BALANCE_SEED_OFFSET=3
// [AUDIT_BUDGET=660] [AUDIT_GOAL=blades] [AUDIT_ROOT_AWARE=1]
// node tests/campaign-legal-audit.cjs [exact checkout] [output.json] [seeds]
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict");
const file=path.join(__dirname,"balance-sim.cjs"),budget=Number(process.env.AUDIT_BUDGET)||0,goal=process.env.AUDIT_GOAL||"",roots=process.env.AUDIT_ROOT_AWARE==="1";
assert([0,660].includes(budget));assert(!goal||/^[a-zA-Z]+$/.test(goal));
assert(!budget||(!process.env.BALANCE_PROFILE&&!Number(process.env.BALANCE_META)),"budget must start from a zero-rank profile");
let s=fs.readFileSync(file,"utf8");
function patch(old,next){assert(s.includes(old),"missing fixture marker: "+old.slice(0,90));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")), '  const offered=Array.from(raw.matchAll(/<button\\b[^>]*onclick="selectSkill\\((\\d+)\\)"[^>]*>([\\s\\S]*?)<\\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\\s\\S]*?<b>(?:<em>[^<]+<\\/em>)?([^<]+)<\\/b>/);if(!title)throw Error(\'Missing button title\');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?\'Эволюция: \':\'\')+title[1].trim()};});');
const purchase=budget?`save.gold=${budget};characterProgression();const def=Object.entries(permanentClassDefinitions).find(([_,d])=>d.hero===heroId);
for(const [id,count] of [["damage",3],["regen",2],["hp",2],["armor",2]])for(let i=0;i<count;i++){
 const cash=save.gold;if(heroId===2){const b=Object.keys(HuntressBranches).find(k=>HuntressBranches[k].nodes.some(n=>n[0]===id));rangerPermanentBranch(b);const old=save.ranger[id];buyRangerUpgrade(id,8,b);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("legal ranger purchase failed "+id);}
 else{const [key,d]=def,b=Object.keys(d.branches).find(k=>d.branches[k].nodes.some(n=>n[0]===id));classPermanentBranch(key,b);const old=save.classRanks[key][id];buyClassUpgrade(key,b,id);if(save.classRanks[key][id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("legal class purchase failed "+id);}
 purchaseLog.push({id,cost:cash-save.gold});
}
if(save.gold!==0||purchaseLog.reduce((n,x)=>n+x.cost,0)!==${budget})throw Error("budget mismatch");main();`:"";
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
patch("const picks=[],giftChoices=[]","const rootCuts=[],picks=[],giftChoices=[]");
patch("let ultimateUses=0;","GameEvents.on('guardian:rootCut',z=>rootCuts.push({id:z.id,method:z.method,time:Math.round(time)}));let ultimateUses=0;");
patch("return {deathCause,fixtureUnlock",`return {legalBudget:${budget},purchaseLog,rootAware:${roots},rootCuts,goal:RunWeaponPath.selected(),goalText:RunWeaponPath.text(),deathCause,fixtureUnlock`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
