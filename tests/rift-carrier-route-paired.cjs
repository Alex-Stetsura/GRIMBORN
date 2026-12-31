// Same fixed-policy mobile route against exact TEST.108 or current candidate.
// Bot observes only the NEW visible paired apertures and committed exit ray; no hidden aim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'late-recurring-focus-route.cjs');let s=fs.readFileSync(file,'utf8');const read="const html=fs.readFileSync(path.join(gameDir,'index.html'),'utf8');",src="  vm.runInContext(src?fs.readFileSync(path.join(gameDir,src[1].split('?')[0]),'utf8'):match[2],ctx,{filename:src?src[1]:'inline.js'});";
A(s.includes(read)&&s.includes(src));s=s.replace('function load(hero,seed){',`const prisonerBaseline=process.env.GB_RIFT_BASELINE==='1',prisonerBase='a0484b1457a89ffe721488d3a40e80c6b5e68ae5';
function prisonerRead(dir,f){if(prisonerBaseline&&['index.html','src/night-rules.js','src/night-enemies.js','src/late-species.js','src/late-species-art.js','src/region-mob-art.js','src/animation.js','src/audio.js','src/ui.js','src/death-review.js','src/location-visuals.js','src/enemies.js','src/combat.js','src/renderer.js'].includes(f))return require('node:child_process').execFileSync('git',['-C',dir,'show',prisonerBase+':'+f],{encoding:'utf8',maxBuffer:10e6});return fs.readFileSync(path.join(dir,f),'utf8');}
function load(hero,seed){`).replace(read,"const html=prisonerRead(gameDir,'index.html');").replace(src,"  vm.runInContext(src?prisonerRead(gameDir,src[1].split('?')[0]):match[2],ctx,{filename:src?src[1]:'inline.js'});");
s=s.replace('e.type<=54&&(visible(e,10)||','e.type<=59&&(visible(e,10)||typeof RiftCarrier!=="undefined"&&RiftCarrier.active()?.owner===e&&visible(RiftCarrier.active().b,15)||e.prisonPlan&&(visible(e.prisonPlan.a,15)||visible(e.prisonPlan.b,15))||e.prisonDash&&(visible(e.prisonDash.a,15)||visible(e.prisonDash.b,15))||e.choirPlan?.q&&visible({x:e.choirPlan.q.cx,y:e.choirPlan.q.cy},40)||e.forgePlan?.points.some(q=>visible(q,15))||e.forgeSwing&&visible(e.forgeSwing,15)||e.broodPlan?.paths.some(q=>visible(q.a,15)||visible(q.b,15))||e.broodLarvae?.some(q=>!q.done&&visible(q,15))||');
s=s.replace('  function lateDanger(e,x,y,ahead){',`  function lateDanger(e,x,y,ahead){
   if(e.type===59&&typeof RiftCarrier!=="undefined"){const q=RiftCarrier.active();if(q?.owner===e&&visible(q.b,15)&&(q.stage==='entry'||q.stage==='transfer'||q.stage==='warn'&&q.left<ahead+.55)&&segmentDistance(x,y,q.b.x,q.b.y,q.end.x,q.end.y)<20)return 13;}
   if(e.type===58){if(e.prisonWarn>0&&e.prisonWarn<ahead+.4&&e.prisonPlan){const q=e.prisonPlan;if(segmentDistance(x,y,q.a.x,q.a.y,q.b.x,q.b.y)<20)return 14;}
    if(e.prisonDash){const q=e.prisonDash,f=Math.min(1,(q.elapsed+ahead)*182/q.length),nx=q.a.x+(q.b.x-q.a.x)*f,ny=q.a.y+(q.b.y-q.a.y)*f;if(segmentDistance(x,y,e.x,e.y,nx,ny)<20)return 14;}}
   if(e.type===57&&e.choirWarn>0&&e.choirWarn<ahead+.4&&e.choirPlan?.q){const q=e.choirPlan.q;if(x>q.x-15&&x<q.x+q.w+15&&y>q.y-15&&y<q.y+q.h+15)return 8;}
   if(e.type===56){if(e.forgeWarn>0&&e.forgeWarn<ahead+.4&&e.forgePlan?.points.some((q,i,a)=>i&&segmentDistance(x,y,a[i-1].x,a[i-1].y,q.x,q.y)<22))return 14;
    if(e.forgeSwing){const q=e.forgeSwing,t=Math.min(1,(q.elapsed+ahead)/q.duration),ang=q.start+q.sweep*t,nx=q.ox+Math.cos(ang)*q.r,ny=q.oy+Math.sin(ang)*q.r;if(segmentDistance(x,y,q.x,q.y,nx,ny)<22)return 14;}}
   if(e.type===55){if(e.broodWarn>0&&e.broodWarn<ahead+.4&&e.broodPlan?.paths.some(q=>segmentDistance(x,y,q.a.x,q.a.y,q.b.x,q.b.y)<20))return 14;
    if(e.broodLarvae?.some(q=>{if(q.done)return false;const f=Math.min(1,(q.elapsed+ahead)*112/q.length),nx=q.a.x+(q.b.x-q.a.x)*f,ny=q.a.y+(q.b.y-q.a.y)*f;return segmentDistance(x,y,q.x,q.y,nx,ny)<20;}))return 14;}
`);
s=s.replace('function noteBoss(e){','const riftMetrics={spawns:0,inserts:0,emerges:0,hits:0};GameEvents.on("enemy:spawn",e=>{if(e.type===59)riftMetrics.spawns++;});GameEvents.on("enemy:attack",e=>{if(e.type===59&&e.attackKind==="rift-insert")riftMetrics.inserts++;});GameEvents.on("enemy:rift-emerge",v=>{riftMetrics.emerges++;});GameEvents.on("player:hurt",v=>{if(v.kind==="rift-shard")riftMetrics.hits++;});\n function noteBoss(e){').replace('return {telemetry,stagedBudget','return {riftMetrics,telemetry,stagedBudget');A(s.includes('return {riftMetrics,telemetry'));
if(process.env.GB_RIFT_LEGAL_RANKS==='1'){
 const first=s.indexOf(' const purchaseLog=[];if(stagedBudget)'),last=s.indexOf(' const preRunGold=save.gold,stagedRanks=',first);A(first>=0&&last>first,'route fixture changed');
 s=s.slice(0,first)+` const purchaseLog=[];if(stagedBudget){if(heroId!==2||![1640,3300].includes(stagedBudget)||mapId!==7)throw Error('Unsupported staged QA budget');save.gold=stagedBudget;
 for(const [id,branch] of [['damage','damage'],['regen','health'],['hp','health'],['armor','armor']])for(let i=0;i<(stagedBudget===3300?6:4);i++){rangerPermanentBranch(branch);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,branch);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error('legal UI purchase failed '+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}
 if(save.gold!==0||purchaseLog.reduce((n,r)=>n+r.cost,0)!==stagedBudget)throw Error('Incorrect legal budget');main();}
`+s.slice(last);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
