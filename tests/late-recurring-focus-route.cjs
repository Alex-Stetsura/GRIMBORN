/*
 * TEST.97 paired focus route: GB_RECURRING_FOCUS=0 or 1.
 * BALANCE_MAP=6 or 7, BALANCE_HERO=2, seed offset 0, no permanent ranks.
 * Real-engine deterministic balance simulation (no canvas rendering). Each game
 * starts fresh, Wanderer / first map, no permanent upgrades. The input driver
 * observes enemies/gems/attack telegraphs only within mobile viewport, updates
 * joystick direction every 0.28 seconds, invokes legal dash() and selects one of
 * the three actual UI upgrade options. This is a fixed-policy playtest, not a
 * proof that all humans can/cannot beat the difficulty.
 * Usage: node tests/balance-sim.cjs [checkout dir] [results.json] [seeds per hero]
 * Set BALANCE_HERO=0..9 to test any of the ten heroes; default historical four.
 * BALANCE_FOCUS=1 prefers invested weapons and their prerequisites (legal UI only).
 * BALANCE_NIGHT_AWARE=1 reacts to visible late-map attack warnings/fields.
 * BALANCE_AUTO=1 uses a range/safety movement policy for auto-target attacks;
 * unset keeps the original directional aiming policy for historical reproduction.
 * BALANCE_COVER_AWARE=1 makes Huntress driver prefer clear firing lines and
 * recognize on-screen attack zones even when their caster is off camera.
 * BALANCE_DIFFICULTY=0/1/2 selects difficulty (default Wanderer, 0).
 * BALANCE_GIFTS=accept chooses and seeks cursed boss gifts; default declines every offer.
 * BALANCE_TRIAL=dash/solo/noheal starts a real challenge; no extra rewards assumed.
 * BALANCE_META=0..6 equips ranger permanent ranks only (test hypothesis).
 * BALANCE_PROFILE=budget/strong or budgetSustain/strongSustain equip four nodes (660/1640 gold); fullRanger equips entire Huntress and general ranks (hero 2 only).
 * Class prices are 50 + 35 * previous ranks, independently of hero.
 * BALANCE_SUSTAIN=1 prioritizes regeneration, lifesteal and shadow step.
 * BALANCE_PORTAL=1 seeks the Nightmare portal (when visible).
 * BALANCE_MAP=0..7 selects map (default Forest, 0); unlocks it without upgrades.
 * BALANCE_SEED_OFFSET=N selects a disjoint series of deterministic seeds.
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const gameDir=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const output=process.argv[3]||'/tmp/grimborn-balance-results.json';
const trials=Math.max(1,Math.min(50,Number(process.argv[4])||5));
const viewport=[390,844];
const metaRanks=Math.max(0,Math.min(6,Number(process.env.BALANCE_META)||0)),sustainPolicy=process.env.BALANCE_SUSTAIN==="1",seekPortal=process.env.BALANCE_PORTAL==="1";
const metaProfile=process.env.BALANCE_PROFILE||"",metaProfileRanks=metaProfile==="budget"?{damage:2,rate:2,hp:3,armor:2}:metaProfile==="strong"?{damage:4,rate:4,hp:4,armor:4}:metaProfile==="budgetSustain"?{damage:3,regen:2,hp:2,armor:2}:metaProfile==="strongSustain"?{damage:4,regen:4,hp:4,armor:4}:metaProfile==="fullRanger"?{damage:8,rate:8,crit:8,revives:3,hp:8,regen:7,speed:8,armor:8,dodge:7,reflect:6}:null;
if(metaProfile&&!metaProfileRanks)throw Error("Invalid BALANCE_PROFILE");
const metaProfilePrice=Object.values(metaProfileRanks||{}).reduce((sum,r)=>sum+50*r+35*r*(r-1)/2,metaProfile==="fullRanger"?8550:0);
const focusPolicy=process.env.BALANCE_FOCUS==="1",nightAware=process.env.BALANCE_NIGHT_AWARE==="1";
const requestedBuild=process.env.BALANCE_BUILD||"default"; const stagedBudget=Number(process.env.BALANCE_STAGED_BUDGET)||0;
const autoPolicy=process.env.BALANCE_AUTO==="1",coverAware=process.env.BALANCE_COVER_AWARE==="1";
const acceptGifts=process.env.BALANCE_GIFTS==="accept";
const scrollUnlocked=process.env.BALANCE_SCROLL==="1";
const trialMode=process.env.BALANCE_TRIAL||"";
if(trialMode&&!["dash","solo","noheal"].includes(trialMode))throw Error("Invalid BALANCE_TRIAL");
const difficulty=Number(process.env.BALANCE_DIFFICULTY??0);
if(!Number.isInteger(difficulty)||difficulty<0||difficulty>2)throw Error("Invalid BALANCE_DIFFICULTY");
const mapId=Number(process.env.BALANCE_MAP??0);
const seedOffset=Number(process.env.BALANCE_SEED_OFFSET??0);
if(!Number.isInteger(mapId)||mapId<0||mapId>7||!Number.isInteger(seedOffset)||seedOffset<0)throw Error("Invalid map or seed offset");
const selectedHeroes=process.env.BALANCE_HERO===undefined?[0,1,2,3]:[Number(process.env.BALANCE_HERO)];
if(metaProfile==="fullRanger"&&(selectedHeroes.length!==1||selectedHeroes[0]!==2))throw Error("fullRanger requires BALANCE_HERO=2");
if(selectedHeroes.some(h=>!Number.isInteger(h)||h<0||h>9))throw Error('Invalid BALANCE_HERO');
function load(hero,seed){
 const elements=new Map(),storage=new Map(),frames=[];
 const canvasContext=()=>new Proxy({},{get(o,k){if(k in o)return o[k];if(k==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h});if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return ()=>{};},set(o,k,v){o[k]=v;return true;}});
 function el(id){const classes=new Set();const handlers={};return {id,width:0,height:0,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},getContext:()=>canvasContext(),addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}}}
 function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}
 const doc={getElementById:get,createElement:()=>el('new'),querySelector:()=>null,querySelectorAll:()=>[],body:el('body'),addEventListener(){},hidden:false};
 storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,forest:false,ashlands:false}));
 if((hero>=3&&hero<=6)||mapId>0||scrollUnlocked||trialMode||metaRanks||metaProfileRanks)storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,morbiusHero:hero===3,forest:mapId>0,ashlands:mapId>=2,campaign:{unlocked:Array.from({length:8},(_,i)=>i<=mapId)},morbius:scrollUnlocked,challengeUnlocked:!!trialMode,challengeHeroes:hero>=4&&hero<=6?{[hero]:true}:{},...(metaProfile==="fullRanger"?{damage:10,health:10,speed:10}:{}),...(metaProfileRanks?(hero===2?{ranger:metaProfileRanks}:{classRanks:{[{0:"barbarian",1:"necromancer",3:"morbius",4:"berserker",5:"cursedKnight",6:"witch",7:"ashas",8:"leinad",9:"chapaevsk"}[hero]]:metaProfileRanks}}):{}),...(metaRanks&&hero===2?{ranger:{damage:metaRanks,rate:metaRanks,crit:metaRanks,hp:metaRanks,regen:metaRanks,speed:Math.min(2,metaRanks),armor:metaRanks,dodge:metaRanks,reflect:metaRanks,revives:Math.min(2,metaRanks)}}:{})}));
 storage.set('grimborn_3d_solo_settings_v1',JSON.stringify({music:false,fps:false}));
 const ctx=vm.createContext({crypto:{getRandomValues(a){a[0]=0xffffffff;return a;}},document:doc,console:{log(){},warn(){}},innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>0},requestAnimationFrame:f=>frames.push(f),addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};
 vm.runInContext('let simSeed='+seed+';Math.random=()=>((simSeed=Math.imul(simSeed,1664525)+1013904223>>>0)/4294967296);',ctx);
 const html=fs.readFileSync(path.join(gameDir,'index.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  vm.runInContext(src?fs.readFileSync(path.join(gameDir,src[1].split('?')[0]),'utf8'):match[2],ctx,{filename:src?src[1]:'inline.js'});
 }
 return ctx;
}
const driver=String.raw`
function runBalanceTrial(heroId,trialSeed,autoPolicy,difficulty,mapId,acceptGifts,trialMode,metaRanks,sustainPolicy,seekPortal,focusPolicy,nightAware,requestedBuild,coverAware,stagedBudget){

 hero=heroId;level=difficulty;map=mapId;
 const purchaseLog=[];if(stagedBudget){if(heroId!==2||stagedBudget!==433||![6,7].includes(mapId))throw Error('Unsupported staged QA budget');save.gold=stagedBudget;
 for(const [id,branch] of [['damage','damage'],['damage','damage'],['rate','damage'],['hp','health'],['armor','armor']]){rangerPermanentBranch(branch);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,branch);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error('legal UI purchase failed '+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}
 const cash=save.gold;if(!ChapterMastery.buy(heroId,mapId,'damage')||ChapterMastery.rank(heroId,mapId,'damage')!==1||cash-save.gold!==ChapterMastery.price(mapId,0))throw Error('legal ChapterMastery purchase failed');purchaseLog.push({id:'chapterDamage',land:mapId,rank:1,cost:cash-save.gold});
 } const preRunGold=save.gold,stagedRanks={ranger:{...save.ranger},chapter:ChapterMastery.bonuses(heroId,mapId),purchases:purchaseLog};
 if(requestedBuild!=="default"){main();if(!HeroBuilds.choose(heroId,requestedBuild))throw Error("Invalid build");}if(trialMode){save.challengeUnlocked=true;chosenChallenge=trialMode;}start();
 // Assert the permanent-upgrade-free starting state before simulated input.
 if(hero!==heroId||!heroUnlocked(heroId))throw Error("Selected hero was not actually used");
 if(!metaRanks&&!stagedBudget&&(save.damage!==0||save.health!==0||save.speed!==0||save.gold!==0||Object.values(save.ranger).some(v=>v!==0)||Object.values(save.classRanks||{}).some(tree=>Object.values(tree).some(v=>v!==0))||p.lv!==1||p.xp!==0))throw Error('Fresh-save violation');
 const activeBuild=HeroBuilds.active().id;
 const init={hp:p.hp,damage:p.damage,speed:p.speed,rate:p.rate,range:p.range};
 const picks=[],giftChoices=[],bosses=[],bossRecords=new Map(),minuteStats=[],damageEvents={count:0,sum:0};
 let ultimateUses=0;GameEvents.on("player:ultimate",()=>ultimateUses++);
 let simFrames=0,commands=0,dashes=0,peakEnemies=0,pendingDash=false,prevDash=false,reactAt=0,nextMinute=60;
 let minAliveHpRatio=1,minimumHpAt=0,lowHpSeconds=0;
 const spawnCounts={melee:0,archers:0,guardians:0,other:0};let peakOrdinaryArchers=0,peakOrdinaryArcherShare=0;
 GameEvents.on('enemy:spawn',e=>{if(e.type===5)spawnCounts.archers++;else if(e.type===6)spawnCounts.guardians++;else if(e.type>=0&&e.type<=4)spawnCounts.melee++;else spawnCounts.other++;});
 let rng=(trialSeed^0xd1b54a32)>>>0;
 const botRnd=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));
 const visible=(o,pad=6)=>Math.abs(o.x-p.x)<=W/2+pad&&Math.abs(o.y-p.y)*.72<=H/2+pad;
 function bossDangerAt(e,x,y,ahead){
  // Only react to displayed telegraphs. The new moving hazards have a visible
  // activation order, so estimate the dangerous zone near the projected time.
  if(Array.isArray(e.specialZones)&&e.specialZones.length&&typeof insideBossZone==='function'){
   const t=e.warn>0?ahead-e.warn:e.specialElapsed+ahead;
   if(t<-.20)return false;
   return e.specialZones.some(q=>q.t<=t+.20&&q.t+q.d>=t-.20&&insideBossZone(q,x,y));
  }
  return e.warn>0&&e.warn<ahead+.13&&typeof insideBossSpecial==='function'&&insideBossSpecial(e,x,y);
 }
 function noteBoss(e){const record={wave:e.wave||0,type:e.type,finalGuardian:!!e.finalGuardian,title:e.bossTitle||'',start:Math.round(time),hp:Math.round(e.hp),maxHp:Math.round(e.max),end:null};bosses.push(record);bossRecords.set(e,record);}

 GameEvents.on('boss:spawn',noteBoss);
 const telemetry={xpGained:0,generatedRawGemXP:0,generatedGems:0,minuteXP:[],damage:{boss:0,ordinary:0,bossHits:0,ordinaryHits:0},damageByKind:{},damageByBoss:{},samples:0,bossAliveSamples:0,bossVisibleSamples:0,bossInRangeSamples:0,bossClearLineSamples:0,bossNearestSamples:0,closestDistances:[],basicArrowCasts:0,basicBossAimed:0,basicOtherAimed:0,basicBossAvailableCasts:0};const gemsSeen=new WeakSet();
 GameEvents.on('enemy:death',e=>{const g=gems.at(-1);if(g&&g.x===e.x&&g.y===e.y&&!gemsSeen.has(g)){gemsSeen.add(g);telemetry.generatedRawGemXP+=g.value;telemetry.generatedGems++;}});
 GameEvents.on('analytics:damage-dealt',ev=>{const big=ev.enemy?.big,k=ev.kind||ev.baseKind||'unknown',v=ev.appliedDamage||0;telemetry.damage[big?'boss':'ordinary']+=v;telemetry.damage[big?'bossHits':'ordinaryHits']++;const q=telemetry.damageByKind[k]||=( {boss:0,ordinary:0,hits:0});q[big?'boss':'ordinary']+=v;q.hits++;if(big){const id=ev.enemy.wave+':'+ev.enemy.type;telemetry.damageByBoss[id]=(telemetry.damageByBoss[id]||0)+v;}});
 GameEvents.on('weapon:cast',ev=>{if(ev.baseKind!=='arrow'||!ev.target)return;telemetry.basicArrowCasts++;const s=enemies.filter(e=>!e.dead&&e.big&&dist(e,p)<p.range&& !ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead));if(s.some(e=>!LocationGeometry.projectileBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,1)))telemetry.basicBossAvailableCasts++;if(s.some(e=>Math.hypot(e.x-ev.target.x,e.y-ev.target.y)<.01))telemetry.basicBossAimed++;else telemetry.basicOtherAimed++;});
 function sampleProgression(){telemetry.samples++;const bosses=enemies.filter(e=>!e.dead&&e.big);if(!bosses.length)return;telemetry.bossAliveSamples++;const v=bosses.filter(e=>visible(e));if(v.length)telemetry.bossVisibleSamples++;const range=bosses.filter(e=>dist(e,p)<p.range&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead));if(range.length)telemetry.bossInRangeSamples++;if(range.some(e=>!LocationGeometry.projectileBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,1)))telemetry.bossClearLineSamples++;const near=autoTarget(p,[],p.range,'projectile');if(near?.big)telemetry.bossNearestSamples++;telemetry.closestDistances.push(Math.round(Math.min(...bosses.map(e=>dist(e,p)))));}


 const turnLog=[],activeTurns=new Map();let concurrentTurnFrames=0,overlapBossFrames=0,specialTurnFrames=0;
 function twStart(ev,family){const e=ev.boss, rec={family,kind:ev.kind,type:e.type,wave:e.wave,t0:time,stage:'warn',hp0:p.hp,nearOrdinary:enemies.filter(o=>!o.dead&&!o.big&&dist(o,p)<100).length,bossesAlive:enemies.filter(o=>!o.dead&&o.big).length,otherWarnFrames:0,otherActiveFrames:0,frames:0,steerWarnings:0,minSafeDistance:null};
  const geom={origin:ev.origin,a:ev.a,b:ev.b,end:ev.end,target:ev.target,landing:ev.landing,route:ev.route,slab:ev.slab,anchor:ev.anchor,radius:ev.radius,startAngle:ev.startAngle,delta:ev.delta,lens:ev.lens,bank:ev.bank,at:ev.at,rays:ev.rays};
  activeTurns.set(e,{e,rec,geom,offlineSafe:ev.safe,beamLocked:false});turnLog.push(rec);}
 function twEnd(ev){const q=activeTurns.get(ev.boss);if(!q)return;Object.assign(q.rec,{t1:time,result:ev.result,hit:!!ev.hit,contact:!!ev.contact,pushed:ev.pushed||0,blocks:ev.blocks||0,hp1:p.hp});activeTurns.delete(ev.boss);}
 GameEvents.on('boss:distinct-start',ev=>twStart(ev,'distinct'));GameEvents.on('boss:distinct-end',twEnd);
 GameEvents.on('boss:siege-shell-start',ev=>twStart(ev,'siege'));GameEvents.on('boss:siege-shell-end',twEnd);
 GameEvents.on('boss:crypt-turn-start',ev=>twStart(ev,'crypt'));GameEvents.on('boss:crypt-turn-end',twEnd);
 GameEvents.on('boss:crypt-lens-lock',ev=>{const q=activeTurns.get(ev.boss);if(q){q.geom.lens=ev.lens;q.geom.end=ev.end;q.beamLocked=true;q.offlineSafe=ev.safe;q.rec.lensLock=time;}});
 function visibleTurnDanger(q,x,y){const {e,rec,geom:g}=q,stage=e.distinctTurnState||e.siegeShellState||e.cryptTurnState;const seg=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/l));return Math.hypot(x-a.x-dx*t,y-a.y-dy*t);};const line=(a,b,r)=>a&&b&&(visible(a,20)||visible(b,20))&&seg(x,y,a,b)<r;let danger=false;
  if(!stage||stage==='recover')return false;
  if(rec.kind==='current')danger=line(g.a,g.b,30)||stage==='flow'&&line(e,g.bank,30);
  else if(rec.kind==='shield')danger=line(g.origin,g.end,35);
  else if(rec.kind==='ember'){if(stage==='charge')danger=(g.rays||[]).some(a=>line(g.at,a.end,19));}
  else if(rec.kind==='chain'){danger=line(g.origin,g.a,20)||line(g.origin,g.b,20)||line(g.a,g.b,18);}
  else if(rec.kind==='shell'){danger=line(g.origin,g.target,30)||((stage==='warn'||stage==='shed')&&line(g.origin,g.landing,30));}
  else if(rec.kind==='lid'){const route=g.route||[];danger=route.some((b,i)=>line(i?route[i-1]:e,b,36));const o=g.slab;if(o&&visible({x:o.x+o.w/2,y:o.y+o.h/2},30))danger||=x>o.x-12&&x<o.x+o.w+12&&y>o.y-12&&y<o.y+o.h+12;}
  else if(rec.kind==='axle'&&stage==='warn'&&visible(g.anchor,80)){const a=[];for(let i=0;i<=16;i++){const angle=g.startAngle+g.delta*i/16;a.push({x:g.anchor.x+Math.cos(angle)*g.radius,y:g.anchor.y+Math.sin(angle)*g.radius});}danger=a.some((b,i)=>i>0&&line(a[i-1],b,37));}
  else if(rec.kind==='lens'&&q.beamLocked&&(stage==='aim'||stage==='live'))danger=line(g.lens,g.end,20);
  return danger;
 }
 function sampleTurns(){if(!activeTurns.size)return;specialTurnFrames++;if(activeTurns.size>1)concurrentTurnFrames++;let any=false;for(const q of activeTurns.values()){const a=q.rec;a.frames++;const other=enemies.filter(o=>o!==q.e&&!o.dead&&o.big);if(other.some(o=>o.warn>0)){a.otherWarnFrames++;any=true;}if(other.some(o=>o.specialActive>0)){a.otherActiveFrames++;any=true;}if(q.offlineSafe){const d=dist(p,q.offlineSafe);a.minSafeDistance=a.minSafeDistance===null?d:Math.min(a.minSafeDistance,d);}}if(any)overlapBossFrames++;}

 GameEvents.on('enemy:death',e=>{if(e.big){let b=bossRecords.get(e);if(b)b.end=Math.round(time);}});
 GameEvents.on('player:hurt',()=>{damageEvents.count++;});
 // Test adapter only: modern rankCard adds labels and em tags around the
 // display title. Capture the exact choices passed to the actual rankPanel
 // and verify their rendered legal onclick indices; never reroll or add options.
 let qaOffered=[];const qaRankPanel=rankPanel;
 rankPanel=function(choices){qaOffered=choices.map((o,i)=>({i,name:o[0]}));return qaRankPanel(choices);};
 function pickUpgrade(){
  const raw=$('panel').innerHTML;
  const rendered=Array.from(raw.matchAll(/onclick="selectSkill\((\d+)\)"/g),m=>Number(m[1]));
  const offered=rendered.map(i=>qaOffered.find(o=>o.i===i));
  if(!offered.length||offered.some(o=>!o)||offered.length!==qaOffered.length||typeof window.selectSkill!=='function')throw Error('No actual legal upgrade options: '+raw.slice(0,200));
  const hurt=1-p.hp/p.max;
  function score(name){
   if(name.startsWith('Эволюция:'))return 14;
   if(focusPolicy){
    const option=getRunUpgradeOptions().find(o=>o[0]===name),id=option?.[4]?.id;
    const owned=option?.[4]?.category==="weapon"&&p[id]>(id==="multi"?1:0);
    const synergy=Object.entries(weaponSynergies).some(([w,d])=>d.passive===id&&p[w]>=3&&p[id]<d.rank);
    if(hurt>.5&&["Регенерация","Броня","Живучесть","Закалка","Вампиризм","Страж рассвета"].includes(name))return 18+hurt;
    if(synergy)return 13;
    if(owned)return 10.8+Math.min(3,p[id]*.45);
   }
   if(sustainPolicy&&['Регенерация','Вампиризм','Шаг тени'].includes(name))return 18+(name==='Регенерация'?2:0);
   if(trialMode==="solo"&&["Сила","Тяжёлые удары","Ярость","Мультивыстрел","Точность","Смертельный удар"].includes(name))return 13;
   if(trialMode==="noheal"&&["Броня","Страж рассвета","Шаг тени"].includes(name))return 15;
   if(trialMode==="noheal"&&["Живучесть","Закалка","Регенерация","Вампиризм"].includes(name))return 1;
   if(name==='Клинки')return 10+(p.blades===0?2:0)-(p.blades*.2);
   if(name==='Маленький дракон')return 8+(p.dragon===0?2:0);
   if(name==='Молния')return 8+(p.bolt===0?2:0);
   if(name==='Регенерация')return (p.regen<.82?10.3:7)+hurt*8;
   if(name==='Вампиризм')return p.leech<.02?9.1+hurt*6:5+hurt*3;
   if(name==='Сила')return 8.5;
   if(name==='Тяжёлые удары')return 6.5;
   if(name==='Ярость')return 7;
   if(name==='Мультивыстрел')return hero===0?1:7+(p.multi===1?1.5:0);
   if(name==='Метательное копьё')return 7+(p.spear===0?2:0);
   if(name==='Пламя')return 6.5+(p.fire===0?2:0);
   if(name==='Порыв воздуха')return 7.5+(p.gust===0?2:0);
   if(name==='Ледяная глыба')return 7.2+(p.ice===0?1:0);
   if(name==='Выплеск яда')return 6.5+(p.poison===0?1:0);
   if(name==='Лёгкая поступь')return 8.5;
   if(name==='Броня')return (p.armor<.14?9.3:6.5)+hurt*4;
   if(name==='Живучесть'||name==='Закалка')return (p.max<heroes[hero][1]+40?8.6:5)+hurt*8;
   if(name==='Магнит'||name==='Притяжение')return p.magnet<90?6.5:5;
   if(name==='Жадность')return time<480?7:4;
   if(name==='Точность')return 5.5;
   if(name==='Охотничий инстинкт')return 5;
   if(name==='Смертельный удар')return 4;
   if(name==='Чёрные вороны')return 8+(p.raven===0?2:0);
   if(name==='Могильная цепь')return 7.5+(p.graveChain===0?1.5:0);
   if(name==='Погребальный фонарь')return 7.8+(p.funeralLantern===0?1.7:0);
   if(name==='Зоркий ворон')return 7;
   if(name==='Обет железа')return hero===0?7.5:5.8;
   if(name==='Погребальный воск')return 7+hurt*3;
   if(name==='Лунный чакрам')return 8+(p.chakram===0?2:0);
   if(name==='Рунные мины')return 6.5+(p.runeMine===0?2:0);
   if(name==='Небесный молот')return 7.5+(p.hammer===0?2:0);
   if(name==='Гравитационная печать')return 7.2+(p.vortex===0?2:0);
   if(name==='Костяной заслон')return 7+hurt*5+(p.boneShield===0?1:0);
   if(name==='Луч бездны')return 8+(p.voidBeam===0?2:0);
   if(name==='Ритм ритуала')return 7.2;
   if(name==='Убийца великанов')return 6.8;
   if(name==='Страж рассвета')return (p.wardRank<1?9.0:7)+hurt*4;
   if(name==='Шаг тени')return 6.5;
   if(name==='Кровавая метка')return 7;
   if(name==='Кристалл эха')return 7.5;
   return 3;
  }
  const ranked=offered.map(o=>({...o,score:score(o.name)+botRnd()*.08})).sort((a,b)=>b.score-a.score);
  const chosen=ranked[0];
  picks.push({time:Math.round(time*100)/100,level:p.lv,offered:offered.map(o=>o.name),chosen:chosen.name});
  window.selectSkill(chosen.i);
  if(state!=='play')throw Error('Upgrade UI failed to resume');
 }
 function steer(){
  const seenEnemies=enemies.filter(e=>!e.dead&&visible(e,10)).map(e=>{
   const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||.01;
   // Approximate motion of a seen character over the reaction window; no
   // use of future spawn or random values. Ranged mobs visibly maintain gap.
   let es=e.frozen>0||e.warn>0||e.pursuitWarn>0?0:e.speed;
   const bp=typeof balanceProfile==='function'?balanceProfile():null;
   const archerClose=e.big?(bp?.bossGap??(level===0?118:245)):245;
   const archerRetreat=e.big?(bp?.bossRetreat??(level===0?88:155)):155;
   const guardClose=e.big?(bp?.bossGap??(level===0?118:215)):215;
   const guardRetreat=e.big?(bp?.guardRetreat??(level===0?82:165)):165;
   if(e.type===5&&d<archerClose)es=d<archerRetreat?-es*.72:0;
   if(e.type===6)es=d<guardRetreat?-es*.72:d>guardClose?es*.38:0;
   const rushing=e.type===1&&e.pursuitDash>0&&!e.frozen;
   return {e,dx,dy,d,vx:rushing?Math.cos(e.pursuitAngle)*230/.52:dx/d*(-es),vy:rushing?Math.sin(e.pursuitAngle)*230/.52:dy/d*(-es),size:e.big?26:e.type===6?15:13};
  });
  const visibleSoul=acceptGifts?bossSouls.filter(s=>time>=s.ready&&visible(s,8)&&(activeBossGifts.get(s.type)||0)<BOSS_GIFT_LIMIT).sort((a,b)=>dist(p,a)-dist(p,b))[0]:null;
  const drops=gems.filter(g=>!g.used&&visible(g)).map(g=>({dx:g.x-p.x,dy:g.y-p.y,d:dist(p,g),value:g.value}));
  const projectiles=enemyShots.filter(q=>q.life>0&&visible(q)).map(q=>({dx:q.x-p.x,dy:q.y-p.y,vx:q.vx,vy:q.vy}));
  const nearest=seenEnemies.reduce((best,e)=>!best||e.d<best.d?e:best,null);
  const bossThreats=coverAware?enemies.filter(e=>!e.dead&&e.big&&(e.warn>0||e.specialActive>0)&&
    (visible(e,10)||e.specialZones?.some(q=>visible(q,(q.shape==="strip"?q.len+q.w:q.r||0)+10)))):
    seenEnemies.filter(v=>v.e.big&&(v.e.warn>0||v.e.specialActive>0)).map(v=>v.e);
  const ghostWarnings=seenEnemies.filter(v=>v.e.type===1&&v.e.pursuitWarn>0&&v.e.pursuitWarn<.58).map(v=>v.e);
  // The driver can react to visible cave-specific paths and active hazards,
  // never reads the future RNG or internal cooldowns.
  const caveWarnings=map===1?seenEnemies.filter(v=>v.e.caveWarn>0&&v.e.caveWarn<.60).map(v=>v.e):[];
  const caveHazards=map===1?[...(typeof CaveHazards!=="undefined"?CaveHazards:[]),...(typeof AcidTrails!=="undefined"?AcidTrails.map(q=>({...q,kind:"acid"})):[])].filter(q=>visible(q,24)&&q.life>0):[];
  const nightWarnings=nightAware&&map>=3?seenEnemies.filter(v=>!v.e.big&&(v.e.nightWarn>0||v.e.nightActive>0||v.e.nightDash>0)).map(v=>v.e):[];
  const nightHazards=nightAware&&map>=3&&typeof NightHazards!=="undefined"?NightHazards.filter(q=>visible(q,24)&&q.life>0):[];
  const segmentDistance=(x,y,a,b,c,d)=>{const dx=c-a,dy=d-b,len=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/len));return Math.hypot(x-a-dx*t,y-b-dy*t);};

  // Sensitivity driver: only visible authored late telegraphs/active zones.
  const lateThreats=nightAware&&map>=3?enemies.filter(e=>!e.dead&&!e.big&&e.type>=45&&e.type<=54&&(visible(e,10)||[e.lateMark,e.lateChain,e.lateWave,e.lateRewind?.origin,e.lateDark,e.lateDarkMark].some(q=>q&&Number.isFinite(q.x)&&visible(q,70)))):[];
  function lateDanger(e,x,y,ahead){
   if(e.type===45&&e.lateMark&&(e.lateWarn>0||e.lateTravel>0)){if((e.lateWarn||0)+(e.lateTravel||0)<ahead+.5&&Math.hypot(x-e.lateMark.x,y-e.lateMark.y)<33)return 14;}
   if(e.type===47&&e.lateChain&&(e.lateWarn>0||e.lateChain.life>0)){const q=e.lateChain;if(segmentDistance(x,y,q.a.x,q.a.y,q.b.x,q.b.y)<17)return 14;}
   if(e.type===50&&e.lateWave){const q=e.lateWave,rr=q.live?q.r+95*ahead:18+Math.max(0,ahead-e.lateWarn)*95,a=Math.atan2(y-q.y,x-q.x),gap=Math.abs(Math.atan2(Math.sin(a-q.gap),Math.cos(a-q.gap)));if((q.live||e.lateWarn<ahead+.1)&&Math.abs(Math.hypot(x-q.x,y-q.y)-rr)<17&&gap>1)return 14;}
   if(e.type===52&&e.lateRewind&&e.lateRewind.stage!=='record'&&Math.hypot(x-e.lateRewind.origin.x,y-e.lateRewind.origin.y)<31)return 14;
   if(e.type===53&&e.lateCross){const q=e.lateCross,pts=q.active?[e,...q.points.slice(q.index)]:[{x:q.ox,y:q.oy},...q.points];if(pts.some((z,i)=>i>0&&segmentDistance(x,y,pts[i-1].x,pts[i-1].y,z.x,z.y)<21))return 14;}
   if(e.type===54&&(e.lateDark||e.lateDarkMark)){const q=e.lateDark||e.lateDarkMark;if(!q.fired&&Math.hypot(x-q.x,y-q.y)<69)return 8;}
   if(e.type===49&&e.lateReflect){const q=e.lateReflect;if(segmentDistance(x,y,e.x,e.y,e.x+q.vx*140,e.y+q.vy*140)<17)return 12;}
   return 0;
  }
  let best=null, bestScore=-Infinity;
  for(const d of dirs){
   const mx0=d.x*p.speed,my0=d.y*p.speed;
   let score=.7*(d.x*p.dx+d.y*p.dy);
   if(typeof LocationGeometry!=="undefined"&&LocationGeometry.firstBlock(map,p.x,p.y,mx0*.52,my0*.52,12))score-=22;
   let risk=0,closest=Infinity,attack=-1;
   let crowded=0;
   for(const v of seenEnemies){
    // Project relative trajectories for a short reaction window.
    const rvx=v.vx-mx0,rvy=v.vy-my0;
    const den=rvx*rvx+rvy*rvy||1;
    const t=Math.max(0,Math.min(.42,-(v.dx*rvx+v.dy*rvy)/den));
    const gap=Math.hypot(v.dx+rvx*t,v.dy+rvy*t)-v.size;
    const end=Math.hypot(v.dx+rvx*.42,v.dy+rvy*.42)-v.size;
    closest=Math.min(closest,gap);
    if(gap<0)risk+=14+Math.min(10,-gap);
    else if(gap<10)risk+=5*(1-gap/10);
    else if(gap<30)risk+=1.2*(1-gap/30);
    if(end<45)crowded+=Math.max(0,1-end/45);
    if(autoPolicy){
     // Auto-targeting frees movement from the attack angle. Prefer a position
     // from which a visible enemy is still in useful striking range after
     // the reaction interval, without steering into contact danger.
     const reach=hero===0?124:p.range;
     const vulnerable=!v.e.immortalBy||v.e.immortalBy.dead;
     if(vulnerable){
      const projected=end+v.size;
      const rangeFit=Math.max(0,1-Math.max(0,projected-reach*.77)/(reach*.58));
      let val=rangeFit*(hero===0?6:5.5);
      if(v.e.type===6)val*=1.08;
      if(v.e.big)val*=1.05;
      if(!coverAware||hero!==2||val<=attack||!LocationGeometry.projectileBlock(map,p.x+mx0*.42,p.y+my0*.42,v.dx+(v.vx-mx0)*.42,v.dy+(v.vy-my0)*.42,1))attack=Math.max(attack,val);
     }
    }else if(v.d<170||v.d<p.range){
     const align=(v.dx*d.x+v.dy*d.y)/v.d;
     const vulnerable=!v.e.immortalBy||v.e.immortalBy.dead;
     if(vulnerable&&align>.70){
      let reach=hero===0?112:p.range;
      let aimFit=hero===0?Math.max(0,(align-.7)/.3):Math.pow(align,16);
      let rangeFit=Math.max(0,1-Math.max(0,v.d-reach*.7)/(reach*.65));
      let val=aimFit*rangeFit*(hero===0?9:10);
      if(v.e.type===6)val*=1.08;
      if(v.e.big)val*=1.05;
      attack=Math.max(attack,val);
     }
    }
   }
   score-=risk*(p.hp/p.max<.4?1.25:1);
   score-=crowded*.65;
   // Reward aiming just before the cooldown fires, but not while every
   // direction is occupied. No aiming separate from movement is allowed.
   if(autoPolicy){if(attack>0)score+=attack*(p.cool<.34?1:.6);}
   else if(attack>0&&p.cool<.34)score+=attack*(p.cool<=.06?1:.75);
   for(const q of projectiles){
    const rx=q.vx-mx0,ry=q.vy-my0,t=Math.max(0,Math.min(.42,-(q.dx*rx+q.dy*ry)/(rx*rx+ry*ry||1)));
    const sep=Math.hypot(q.dx+rx*t,q.dy+ry*t);
    if(sep<13)score-=12;else if(sep<23)score-=3*(1-(sep-13)/10);
   }
   for(const threat of bossThreats)if(bossDangerAt(threat,p.x+mx0*.42,p.y+my0*.42,.42))score-=18;
   for(const q of activeTurns.values())if(visibleTurnDanger(q,p.x+mx0*.42,p.y+my0*.42)){score-=21;q.rec.steerWarnings++;}
   for(const g of ghostWarnings){
    const x=p.x+mx0*.42,y=p.y+my0*.42,dx=g.pursuitTX-g.pursuitOX,dy=g.pursuitTY-g.pursuitOY;
    const t=Math.max(0,Math.min(1,((x-g.pursuitOX)*dx+(y-g.pursuitOY)*dy)/(dx*dx+dy*dy||1)));
    if(Math.hypot(x-g.pursuitOX-dx*t,y-g.pursuitOY-dy*t)<22)score-=13;
   }
   for(const e of caveWarnings){
    const x=p.x+mx0*.42,y=p.y+my0*.42,k=e.caveKind;
    let danger=false;
    if((k==="rock"||k==="beam")&&Array.isArray(e.caveRays))danger=e.caveRays.some(q=>segmentDistance(x,y,q.x,q.y,q.tx,q.ty)<q.width+7);
    else if(k==="dive"||k==="hunt")danger=segmentDistance(x,y,e.caveOX,e.caveOY,e.caveTX,e.caveTY)<23;
    else danger=Math.hypot(x-e.caveTX,y-e.caveTY)<(e.caveRadius||28)+9;
    if(danger)score-=14;
   }
   for(const q of caveHazards){
    const x=p.x+mx0*.42,y=p.y+my0*.42;
    const dx=q.kind==="rock"?(q.vx||0)*.42:0,dy=q.kind==="rock"?(q.vy||0)*.42:0;
    const gap=q.kind==="rock"?segmentDistance(x,y,q.x,q.y,q.x+dx,q.y+dy):Math.hypot(x-q.x,y-q.y);
    if(gap<(q.radius||18)+9)score-=q.kind==="web"?6:10;
   }
   for(const e of nightWarnings){
    const x=p.x+mx0*.42,y=p.y+my0*.42,t=e.nightWarn>0?.42-e.nightWarn:(e.nightElapsed||0)+.42;
    if((e.nightDash>0&&segmentDistance(x,y,e.x,e.y,e.nightTX,e.nightTY)<24)||e.nightZones?.some(q=>q.t<=t+.20&&q.t+q.d>=t-.20&&insideBossZone(q,x,y)))score-=14;
   }
   for(const e of lateThreats)score-=lateDanger(e,p.x+mx0*.42,p.y+my0*.42,.42);
   for(const q of nightHazards)if(Math.hypot(p.x+mx0*.42-q.x,p.y+my0*.42-q.y)<q.radius+9)score-=q.kind==="bog"?8:12;
   if(altar&&visible(altar)&&!altar.used&&dist(altar,p)<150){
    const before=dist(altar,p),after=Math.hypot(altar.x-p.x-mx0*.42,altar.y-p.y-my0*.42);
    score+=Math.max(-2,Math.min(5,(before-after)/6));
   }
   if(seekPortal&&portal&&!portalMode&&visible(portal,20)){const before=dist(p,portal),after=Math.hypot(portal.x-p.x-mx0*.42,portal.y-p.y-my0*.42);score+=Math.max(-2,Math.min(10,(before-after)/4));}
   if(visibleSoul){const before=dist(p,visibleSoul),after=Math.hypot(visibleSoul.x-p.x-mx0*.42,visibleSoul.y-p.y-my0*.42);score+=Math.max(-2,Math.min(5,(before-after)/6));}
   // Loot visibly available nearby: use weighted improvement in approach,
   // but avoid tunnel vision on distant high-value boss loot.
   let lootScore=0;
   for(const g of drops){
    if(g.d<11||g.d>160)continue;
    const end=Math.hypot(g.dx-mx0*.35,g.dy-my0*.35);
    const val=Math.max(-.1,Math.min(1.2,(g.d-end)/20))*Math.min(2,Math.sqrt(g.value))*(1-g.d/190);
    lootScore+=Math.max(0,val);
   }
   score+=Math.min(7,lootScore*2.7);
   // When nobody is visible, retain the previous walk direction, with a
   // light seeded jitter rather than knowing where a hidden spawn will occur.
   score+=botRnd()*.16;
   if(score>bestScore){bestScore=score;best={...d,closest,risk};}
  }
  mx=best.x;my=best.y;keys={};commands++;
  // Schedule next legal dash after this movement input has actually turned the hero.
  if(p.dash<=0&&(best.risk>12||(nearest&&nearest.d<nearest.size+13)||bossThreats.some(threat=>bossDangerAt(threat,p.x+mx*p.speed*.22,p.y+my*p.speed*.22,.28))))pendingDash=true;
  reactAt=time+.28;
 }
 while(state!=='over'&&simFrames<Math.ceil(2400/.04)){
  if(state==='upgrade'){pickUpgrade();reactAt=time;continue;}
  if(state==='curse'){const soul=pendingBossSoul,take=acceptGifts&&(activeBossGifts.get(soul.type)||0)<BOSS_GIFT_LIMIT;giftChoices.push({time:Math.round(time*100)/100,type:soul.type,accepted:take});if(!resolveBossGift(soul.id,take))throw Error('Gift selection failed');continue;}
  if(state!=='play')throw Error('Unexpected game state: '+state);
  const dt=.04;
  if(seekPortal&&portal&&!portalMode&&dist(p,portal)<62)enterPortal();
  if(time>=reactAt)steer();
  if(save.morbius&&p.ultimateReady&&!p.ultimateState){let near=enemies.filter(e=>!e.dead&&visible(e)&&dist(p,e)<135);if(near.length>=7||near.some(e=>e.big))ultimate();}
  if(${process.env.GB_RECURRING_FOCUS==='1'}&&telemetry.recurringFocusAt===undefined&&enemies.some(e=>e.big&&!e.dead&&!e.finalGuardian&&(e.bossKind==='mapRecurring'||e.bossKind==='martyr'))){pause();pauseTab("build");if(!RecurringPrimaryFocus.toggle(true))throw Error("native recurring focus toggle failed");telemetry.recurringFocusAt=time;resume();reactAt=time;}
  const doDash=prevDash;
  prevDash=pendingDash;pendingDash=false;
  if((doDash||(trialMode==="dash"&&p.challenge.dashes<100))&&p.dash<=0){dash();dashes++;}
  // Actual simulation half of loop(): same animation clock, capped dt, FX
  // expiry and RNG consumption for shake; rendering disabled for speed.
  anim+=dt;const previous=p.hp,prevXP=p.xp,prevNeed=p.need,prevLv=p.lv;update(dt);sampleTurns();telemetry.xpGained+=Math.max(0,p.xp-prevXP+(p.lv>prevLv?prevNeed:0));if(simFrames%10===0)sampleProgression();
  if(p.hp<previous)damageEvents.sum+=previous-p.hp;
  if(p.hp>0){const ratio=p.hp/p.max;if(ratio<minAliveHpRatio){minAliveHpRatio=ratio;minimumHpAt=time;}if(ratio<.30)lowHpSeconds+=dt;}
  if(state==='play'){
   for(let f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt;}
   recycleExpired(fx,effectPool);
   if(fx.length>250){const excess=fx.splice(0,fx.length-250);for(const f of excess)effectPool.release(f);}
  }
  if(screenShake>0.1&&state==='play'&&window.gameSettings?.shake!==false){Math.random();Math.random();screenShake*=Math.exp(-14*dt);}else screenShake=0;
  simFrames++;peakEnemies=Math.max(peakEnemies,enemies.length);
  const ordinary=enemies.filter(e=>!e.big&&!e.dead);
  const currentArchers=ordinary.filter(e=>e.type===5).length;
  peakOrdinaryArchers=Math.max(peakOrdinaryArchers,currentArchers);
  if(ordinary.length>=10)peakOrdinaryArcherShare=Math.max(peakOrdinaryArcherShare,currentArchers/ordinary.length);
  if(time>=nextMinute){telemetry.minuteXP.push({time:Math.round(time),lv:p.lv,xp:Math.round(p.xp*10)/10,need:p.need,totalGained:Math.round(telemetry.xpGained),rawGenerated:Math.round(telemetry.generatedRawGemXP),backlog:gems.reduce((n,g)=>n+(g.used?0:g.value),0),gems:gems.length,enemyCount:enemies.length,bossAlive:enemies.filter(e=>e.big&&!e.dead).length});minuteStats.push({time:Math.round(time),hp:Math.round(p.hp*10)/10,maxHp:p.max,kills,level:p.lv,enemies:enemies.length,damage:p.damage,speed:p.speed,regen:p.regen});nextMinute+=60;}
  if(!Number.isFinite(p.hp)||!Number.isFinite(p.x)||!Number.isFinite(p.y))throw Error('Non-finite player state');
 }
 const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);
 const timeout=state!=='over';
 const deathReport=window.DeathReview?.getReport?.(),deathCause=deathReport?.fatal>=0?deathReport.events[deathReport.fatal]??null:null;
 for(const [e,b] of bossRecords)if(b.end===null)b.remainingHp=Math.round(Math.max(0,e.hp));
 return {telemetry,stagedBudget,stagedRanks,preRunGold,earnedThisRun:save.gold-preRunGold,turnLog,concurrentTurnFrames,overlapBossFrames,specialTurnFrames,deathCause,fixtureUnlock:heroId>=3&&heroId<=6,activeBuild,metaRanks,sustainPolicy,seekPortal,portalMode,trialMode,trialCompleted:!!p.challenge?.completed,trialProgress:p.challenge,hero:heroId,name:heroes[heroId][0],seed:trialSeed,policy:autoPolicy?"auto-target":"directional",difficulty,map:mapId,minAliveHpRatio:Math.round(minAliveHpRatio*1000)/1000,minimumHpAt:Math.round(minimumHpAt*100)/100,lowHpSeconds:Math.round(lowHpSeconds*100)/100,init,time:Math.round(time*100)/100,kills,level:p.lv,win,death:!win&&!timeout,timeout,hp:Math.round(p.hp*100)/100,maxHp:p.max,gold:Math.floor(gold),earned:save.gold,damageEvents,peakEnemies,spawnCounts,giftChoices,acceptGifts,scrollUnlocked:save.morbius,ultimateUses,peakOrdinaryArchers,peakOrdinaryArcherShare:Math.round(peakOrdinaryArcherShare*1000)/1000,bosses,upgradeChoices:picks,minuteStats,dashes,commands,frames:simFrames,finalStats:{damage:p.damage,speed:p.speed,regen:p.regen,armor:p.armor,rate:p.rate,fire:p.fire,bolt:p.bolt,blades:p.blades,multi:p.multi,spear:p.spear,poison:p.poison,ice:p.ice,gust:p.gust,dragon:p.dragon,leech:p.leech}};
}
`;
const results=[];
for(const hero of selectedHeroes){
 for(let trial=0;trial<trials;trial++){
  const seed=(12345678+(trial+seedOffset)*104729)>>>0;
  const ctx=load(hero,seed);
  const r=vm.runInContext(driver+'\nrunBalanceTrial('+hero+','+seed+','+autoPolicy+','+difficulty+','+mapId+','+acceptGifts+','+JSON.stringify(trialMode)+','+ (metaRanks|| (metaProfileRanks?1:0))+','+sustainPolicy+','+seekPortal+','+focusPolicy+','+nightAware+','+JSON.stringify(requestedBuild)+','+coverAware+','+stagedBudget+')',ctx,{filename:'balance-driver.js',timeout:900000});
  r.focusPolicy=focusPolicy;r.nightAware=nightAware;r.coverAware=coverAware;r.metaProfile=metaProfile;r.metaProfileRanks=metaProfileRanks;r.metaProfilePrice=metaProfilePrice;results.push(r);
  console.log([r.name,r.fixtureUnlock?"QA unlock":"starter",trial+1,r.seed,r.time.toFixed(2),r.kills,r.level,r.win?'WIN':r.timeout?'TIMEOUT':'DEATH','HP '+r.hp+'/'+r.maxHp,'bosses '+r.bosses.filter(b=>b.end!==null).length+'/'+r.bosses.length,'dash '+r.dashes].join(' | '));
  fs.writeFileSync(output,JSON.stringify({checkout:gameDir,viewport,reactionSeconds:.28,stepSeconds:.04,trialsPerHero:trials,policy:autoPolicy?"auto-target":"directional",difficulty,map:mapId,seedOffset,results},null,2));
 }
}
const summary=selectedHeroes.map(i=>{
 const xs=results.filter(r=>r.hero===i);
 const avg=k=>Math.round(xs.reduce((n,r)=>n+r[k],0)/xs.length*100)/100;
 return {hero:i,name:xs[0].name,wins:xs.filter(x=>x.win).length,deaths:xs.filter(x=>x.death).length,minTime:Math.min(...xs.map(x=>x.time)),maxTime:Math.max(...xs.map(x=>x.time)),avgTime:avg('time'),avgKills:avg('kills'),avgLevel:avg('level'),avgMinAliveHpRatio:avg('minAliveHpRatio'),avgLowHpSeconds:avg('lowHpSeconds')};
});
fs.writeFileSync(output,JSON.stringify({checkout:gameDir,viewport,reactionSeconds:.28,stepSeconds:.04,trialsPerHero:trials,policy:autoPolicy?"auto-target":"directional",difficulty,map:mapId,seedOffset,results,summary},null,2));
console.log(JSON.stringify(summary,null,2));
