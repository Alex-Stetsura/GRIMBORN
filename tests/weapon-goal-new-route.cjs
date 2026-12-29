const fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const enabled=process.env.WEAPON_PLAN==="1",goal=process.env.WEAPON_GOAL||"tollBell";
if(!["tollBell","glassBow","bloodQuill","starCompass"].includes(goal))throw Error("Invalid new weapon goal");
let source=fs.readFileSync(path.join(__dirname,"balance-sim.cjs"),"utf8");
source=source.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
source=source.replace(source.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`    const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
source=source.replace("const picks=[],giftChoices=[]",`const pathMetrics={enabled:${enabled},goal:${JSON.stringify(goal)},focusAt:null,firstOffer:null,acquiredAt:null,acquiredLevel:null,baseCasts:0,baseHits:0,baseDamage:0,evolvedAt:null,evolvedLevel:null,evolvedCasts:0,evolvedHits:0,evolvedDamage:0};const picks=[],giftChoices=[]`);
source=source.replace("GameEvents.on('player:hurt',()=>{damageEvents.count++;});",`GameEvents.on('player:hurt',()=>{damageEvents.count++;});
GameEvents.on("weapon:cast",v=>{if(v.kind===pathMetrics.goal){if(v.evolution)pathMetrics.evolvedCasts++;else pathMetrics.baseCasts++;}});
GameEvents.on("analytics:damage-dealt",v=>{if(v.kind===pathMetrics.goal&&v.appliedDamage>0){if(v.evolution){pathMetrics.evolvedHits++;pathMetrics.evolvedDamage+=v.appliedDamage;}else{pathMetrics.baseHits++;pathMetrics.baseDamage+=v.appliedDamage;}}});
GameEvents.on("run:synergy",v=>{if(v.id===pathMetrics.goal){pathMetrics.evolvedAt=time;pathMetrics.evolvedLevel=p.lv;}});
if(pathMetrics.enabled){pause();pauseTab("build");$('weaponPathPlanned').value=pathMetrics.goal;if(!selectPlannedWeaponPath()||p[pathMetrics.goal]!==0)throw Error("actual unowned selector failed");pathMetrics.focusAt=time;resume();}
`);
source=source.replace("function score(name){",`function score(name){
 const option=getRunUpgradeOptions().find(o=>o[0]===name),id=option?.[4]?.id,cat=option?.[4]?.category;
 if(pathMetrics.evolvedAt===null){
  if(id===pathMetrics.goal&&["weapon","evolution"].includes(cat))return 40;
  const need=RunWeaponPath.partner(pathMetrics.goal);
  if(need&&(need.id?need.id===id:need.name===name))return 35;
 }
`);
source=source.replace("const raw=$('panel').innerHTML;",`const raw=$('panel').innerHTML;if(pathMetrics.firstOffer===null&&raw.includes(weaponDefinitions.get(pathMetrics.goal).upgrade.name))pathMetrics.firstOffer=time;`);
source=source.replace("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&simFrames<Math.ceil(600/.04)&&!(pathMetrics.evolvedHits>0&&pathMetrics.evolvedCasts>0)){");
source=source.replace("anim+=dt;const previous=p.hp;update(dt);",`anim+=dt;const previous=p.hp;update(dt);if(pathMetrics.acquiredAt===null&&p[pathMetrics.goal]>0){pathMetrics.acquiredAt=time;pathMetrics.acquiredLevel=p.lv;}`);
source=source.replace("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);","const win=pathMetrics.evolvedHits>0&&pathMetrics.evolvedCasts>0;");
source=source.replace("const timeout=state!=='over';","const timeout=!win&&state!=='over';");
source=source.replace("return {deathCause,fixtureUnlock", "return {pathMetrics,deathCause,fixtureUnlock");
// A research stop at the first real evolved hit is not a campaign victory.
source=source.replace("win,death:!win&&!timeout,timeout","win:state==='over'&&guardianRun.defeated,goalReached:win,death:state==='over'&&!guardianRun.defeated,timeout");
source=source.replace("r.win?'WIN':r.timeout?'TIMEOUT':'DEATH'","r.goalReached?'GOAL_REACHED':r.timeout?'GOAL_TIMEOUT':r.death?'DEATH':'STOPPED'");
const m=new Module(path.join(__dirname,"balance-sim.cjs"),module);m.filename=path.join(__dirname,"balance-sim.cjs");m.paths=module.paths;m._compile(source,m.filename);
