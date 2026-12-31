// Same fixed-policy mobile route against exact TEST.105 or current candidate.
// Bot observes only the NEW visible warning or physical choir grille; no hidden aim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'late-recurring-focus-route.cjs');let s=fs.readFileSync(file,'utf8');const read="const html=fs.readFileSync(path.join(gameDir,'index.html'),'utf8');",src="  vm.runInContext(src?fs.readFileSync(path.join(gameDir,src[1].split('?')[0]),'utf8'):match[2],ctx,{filename:src?src[1]:'inline.js'});";
A(s.includes(read)&&s.includes(src));s=s.replace('function load(hero,seed){',`const choirBaseline=process.env.GB_CHOIR_BASELINE==='1',choirBase='98d8eded2cc5d5adb124f7f24f5b2a260f8685d2';
function choirRead(dir,f){if(choirBaseline&&['index.html','src/night-rules.js','src/night-enemies.js','src/late-species.js','src/late-species-art.js','src/region-mob-art.js','src/animation.js','src/audio.js','src/ui.js','src/location-geometry.js','src/location-visuals.js','src/enemies.js'].includes(f))return require('node:child_process').execFileSync('git',['-C',dir,'show',choirBase+':'+f],{encoding:'utf8',maxBuffer:10e6});return fs.readFileSync(path.join(dir,f),'utf8');}
function load(hero,seed){`).replace(read,"const html=choirRead(gameDir,'index.html');").replace(src,"  vm.runInContext(src?choirRead(gameDir,src[1].split('?')[0]):match[2],ctx,{filename:src?src[1]:'inline.js'});");
s=s.replace('e.type<=54&&(visible(e,10)||','e.type<=57&&(visible(e,10)||e.choirPlan?.q&&visible({x:e.choirPlan.q.cx,y:e.choirPlan.q.cy},40)||e.forgePlan?.points.some(q=>visible(q,15))||e.forgeSwing&&visible(e.forgeSwing,15)||e.broodPlan?.paths.some(q=>visible(q.a,15)||visible(q.b,15))||e.broodLarvae?.some(q=>!q.done&&visible(q,15))||');
s=s.replace('  function lateDanger(e,x,y,ahead){',`  function lateDanger(e,x,y,ahead){
   if(e.type===57&&e.choirWarn>0&&e.choirWarn<ahead+.4&&e.choirPlan?.q){const q=e.choirPlan.q;if(x>q.x-15&&x<q.x+q.w+15&&y>q.y-15&&y<q.y+q.h+15)return 8;}
   if(e.type===56){if(e.forgeWarn>0&&e.forgeWarn<ahead+.4&&e.forgePlan?.points.some((q,i,a)=>i&&segmentDistance(x,y,a[i-1].x,a[i-1].y,q.x,q.y)<22))return 14;
    if(e.forgeSwing){const q=e.forgeSwing,t=Math.min(1,(q.elapsed+ahead)/q.duration),ang=q.start+q.sweep*t,nx=q.ox+Math.cos(ang)*q.r,ny=q.oy+Math.sin(ang)*q.r;if(segmentDistance(x,y,q.x,q.y,nx,ny)<22)return 14;}}
   if(e.type===55){if(e.broodWarn>0&&e.broodWarn<ahead+.4&&e.broodPlan?.paths.some(q=>segmentDistance(x,y,q.a.x,q.a.y,q.b.x,q.b.y)<20))return 14;
    if(e.broodLarvae?.some(q=>{if(q.done)return false;const f=Math.min(1,(q.elapsed+ahead)*112/q.length),nx=q.a.x+(q.b.x-q.a.x)*f,ny=q.a.y+(q.b.y-q.a.y)*f;return segmentDistance(x,y,q.x,q.y,nx,ny)<20;}))return 14;}
`);
s=s.replace('function noteBoss(e){','const choirMetrics={spawns:0,releases:0,opened:0};GameEvents.on("enemy:spawn",e=>{if(e.type===57)choirMetrics.spawns++;});GameEvents.on("enemy:attack",e=>{if(e.type===57&&e.attackKind==="choir-grille-release")choirMetrics.releases++;});GameEvents.on("enemy:release-sound",e=>{if(e.type===57)choirMetrics.opened++;});\n function noteBoss(e){').replace('return {telemetry,stagedBudget','return {choirMetrics,telemetry,stagedBudget');A(s.includes('return {choirMetrics,telemetry'));
if(process.env.GB_CHOIR_LEGAL_RANKS==='1'){
 const first=s.indexOf(' const purchaseLog=[];if(stagedBudget)'),last=s.indexOf(' const preRunGold=save.gold,stagedRanks=',first);A(first>=0&&last>first,'route fixture changed');
 s=s.slice(0,first)+` const purchaseLog=[];if(stagedBudget){if(heroId!==2||![1640,3300].includes(stagedBudget)||mapId!==5)throw Error('Unsupported staged QA budget');save.gold=stagedBudget;
 for(const [id,branch] of [['damage','damage'],['regen','health'],['hp','health'],['armor','armor']])for(let i=0;i<(stagedBudget===3300?6:4);i++){rangerPermanentBranch(branch);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,branch);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error('legal UI purchase failed '+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}
 if(save.gold!==0||purchaseLog.reduce((n,r)=>n+r.cost,0)!==stagedBudget)throw Error('Incorrect legal budget');main();}
`+s.slice(last);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
