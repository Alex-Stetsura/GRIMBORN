// Same fixed-policy mobile route against exact TEST.103 or current candidate.
// Bot observes only the NEW visible warning or physical crawler; no hidden aim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'late-recurring-focus-route.cjs');let s=fs.readFileSync(file,'utf8');const read="const html=fs.readFileSync(path.join(gameDir,'index.html'),'utf8');",src="  vm.runInContext(src?fs.readFileSync(path.join(gameDir,src[1].split('?')[0]),'utf8'):match[2],ctx,{filename:src?src[1]:'inline.js'});";
A(s.includes(read)&&s.includes(src));s=s.replace('function load(hero,seed){',`const broodBaseline=process.env.GB_BROOD_BASELINE==='1',broodBase='dec26e3d2378d782f3eb8d015434acbb84890620';
function broodRead(dir,f){if(broodBaseline&&['index.html','src/ui.js','src/night-rules.js','src/night-enemies.js','src/late-species.js','src/late-species-art.js','src/region-mob-art.js','src/death-review.js','src/animation.js'].includes(f))return require('node:child_process').execFileSync('git',['-C',dir,'show',broodBase+':'+f],{encoding:'utf8',maxBuffer:10e6});return fs.readFileSync(path.join(dir,f),'utf8');}
function load(hero,seed){`).replace(read,"const html=broodRead(gameDir,'index.html');").replace(src,"  vm.runInContext(src?broodRead(gameDir,src[1].split('?')[0]):match[2],ctx,{filename:src?src[1]:'inline.js'});");
s=s.replace('e.type<=54&&(visible(e,10)||','e.type<=55&&(visible(e,10)||e.broodPlan?.paths.some(q=>visible(q.a,15)||visible(q.b,15))||e.broodLarvae?.some(q=>!q.done&&visible(q,15))||');
s=s.replace('  function lateDanger(e,x,y,ahead){',`  function lateDanger(e,x,y,ahead){
   if(e.type===55){if(e.broodWarn>0&&e.broodWarn<ahead+.4&&e.broodPlan?.paths.some(q=>segmentDistance(x,y,q.a.x,q.a.y,q.b.x,q.b.y)<20))return 14;
    if(e.broodLarvae?.some(q=>{if(q.done)return false;const f=Math.min(1,(q.elapsed+ahead)*112/q.length),nx=q.a.x+(q.b.x-q.a.x)*f,ny=q.a.y+(q.b.y-q.a.y)*f;return segmentDistance(x,y,q.x,q.y,nx,ny)<20;}))return 14;}
`);
s=s.replace('function noteBoss(e){','const broodMetrics={spawns:0,releases:0};GameEvents.on("enemy:spawn",e=>{if(e.type===55)broodMetrics.spawns++;});GameEvents.on("enemy:attack",e=>{if(e.type===55&&e.attackKind==="mire-brood-release")broodMetrics.releases++;});\n function noteBoss(e){').replace('return {telemetry,stagedBudget','return {broodMetrics,telemetry,stagedBudget');A(s.includes('return {broodMetrics,telemetry'));
if(process.env.GB_BROOD_LEGAL_RANKS==='1'){
 const first=s.indexOf(' const purchaseLog=[];if(stagedBudget)'),last=s.indexOf(' const preRunGold=save.gold,stagedRanks=',first);A(first>=0&&last>first,'route fixture changed');
 s=s.slice(0,first)+` const purchaseLog=[];if(stagedBudget){if(heroId!==2||stagedBudget!==1640||mapId!==3)throw Error('Unsupported staged QA budget');save.gold=stagedBudget;
 for(const [id,branch] of [['damage','damage'],['regen','health'],['hp','health'],['armor','armor']])for(let i=0;i<4;i++){rangerPermanentBranch(branch);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,branch);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error('legal UI purchase failed '+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}
 if(save.gold!==0||purchaseLog.reduce((n,r)=>n+r.cost,0)!==1640)throw Error('Incorrect legal budget');main();}
`+s.slice(last);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
