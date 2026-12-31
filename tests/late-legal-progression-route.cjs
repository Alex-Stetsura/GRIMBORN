// Actual legal shop purchases before the same fixed-policy mobile route.
// This is an audit of a realistic intermediate budget, not a balance change.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'late-recurring-focus-route.cjs');let s=fs.readFileSync(file,'utf8');
const first=s.indexOf(' const purchaseLog=[];if(stagedBudget)'),last=s.indexOf(' const preRunGold=save.gold,stagedRanks=',first);A(first>=0&&last>first,'route fixture changed');
s=s.slice(0,first)+` const purchaseLog=[];if(stagedBudget){if(heroId!==2||stagedBudget!==1640||![6,7].includes(mapId))throw Error('Unsupported staged QA budget');save.gold=stagedBudget;
 for(const [id,branch] of [['damage','damage'],['regen','health'],['hp','health'],['armor','armor']])for(let i=0;i<4;i++){rangerPermanentBranch(branch);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,branch);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error('legal UI purchase failed '+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}
 if(save.gold!==0||purchaseLog.reduce((n,r)=>n+r.cost,0)!==1640)throw Error('Incorrect legal budget');main();}
`+s.slice(last);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
