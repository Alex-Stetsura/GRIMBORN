// Same real UI purchase and movement policy on exact baseline and candidate.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'late-recurring-focus-route.cjs');let s=fs.readFileSync(file,'utf8');const first=s.indexOf(' const purchaseLog=[];if(stagedBudget)'),last=s.indexOf(' const preRunGold=save.gold,stagedRanks=',first);A(first>=0&&last>first);s=s.slice(0,first)+` const purchaseLog=[];if(stagedBudget){if(heroId!==2||![1020,1640].includes(stagedBudget)||mapId!==2)throw Error('Unsupported staged QA budget');save.gold=stagedBudget;
 for(const [id,branch] of [['damage','damage'],['regen','health'],['hp','health'],['armor','armor']])for(let i=0;i<(stagedBudget===1640?4:3);i++){rangerPermanentBranch(branch);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,branch);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error('legal UI purchase failed '+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}
 if(save.gold!==0||purchaseLog.reduce((n,r)=>n+r.cost,0)!==stagedBudget)throw Error('Incorrect legal budget');main();}
`+s.slice(last);
const anchor='   for(const e of lateThreats)score-=lateDanger(e,p.x+mx0*.42,p.y+my0*.42,.42);';A(s.includes(anchor));s=s.replace(anchor,anchor+`
   if(nightAware&&map===2&&typeof VillageCenser!=="undefined"){
    const q=VillageCenser.active(),w=VillageCenser.current(),xx=p.x+mx0*.42,yy=p.y+my0*.42;
    if(q&&visible(q,24)){const d=Math.min(q.length-q.travel,.42*VillageCenser.R.speed),nx=q.x+q.ux*d,ny=q.y+q.uy*d;if(Math.hypot(xx-nx,yy-ny)<VillageCenser.R.radius+6)score-=12;}
    if(w&&visible(w.owner,18)&&w.left<.65){const d=Math.min(w.length,Math.max(0,.65-w.left)*VillageCenser.R.speed),nx=w.origin.x+w.ux*d,ny=w.origin.y+w.uy*d;if(Math.hypot(xx-nx,yy-ny)<VillageCenser.R.radius+6)score-=7;}
   }
`);
s=s.replace('function noteBoss(e){','const censerMetrics={spawns:0,clouds:0,pulses:0,hits:0};GameEvents.on("enemy:spawn",e=>{if(e.type===60)censerMetrics.spawns++;});GameEvents.on("enemy:censer-cloud",e=>{censerMetrics.clouds++;});GameEvents.on("enemy:censer-pulse",e=>{censerMetrics.pulses++;});GameEvents.on("player:hurt",e=>{if(e.kind==="village-miasma")censerMetrics.hits++;});\n function noteBoss(e){').replace('return {telemetry,stagedBudget','return {censerMetrics,telemetry,stagedBudget');A(s.includes('return {censerMetrics,telemetry'));
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
