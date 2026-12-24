'use strict';
// Run every hour on a separate QA ledger (never browser/localStorage on user device).
// node tests/hourly-playtest.cjs --root . --ledger /path/to/QA/ledger.json --runs 10 --workers 2
// --mode matrix generates independent paired fixtures; default journey spends actual prior earnings.
// --mode status prints compact current report without running.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const args={};for(let i=2;i<process.argv.length;i++){const m=/^--([\w-]+)$/.exec(process.argv[i]);if(!m||i+1>=process.argv.length)throw Error('Use --name value');args[m[1]]=process.argv[++i];}
const root=path.resolve(args.root||path.join(__dirname,'..')),ledgerPath=path.resolve(args.ledger||path.join(root,'qa-playtest','ledger.json'));
const mode=args.mode||'journey';if(!['journey','matrix','status'].includes(mode))throw Error('Invalid mode');
const saveFlavor=fs.readFileSync(path.join(root,'src/state.js'),'utf8').includes('grimborn_test1_qa_save_v1')?'test1-learner':'test2-learner';
const runCount=Math.max(1,Math.min(30,Number(args.runs)||10)),workers=Math.max(1,Math.min(5,Number(args.workers)||2));
const maxSeconds=Math.max(1,Math.min(2400,Number(args.duration)||2400)),names=['Варвар','Некромант','Охотница','Морбиус','Берсерк','Проклятый рыцарь','Ведьма','Заклинатель','Арахнид','Глашатай'];
const classIds=['barbarian','necromancer','ranger','morbius','berserker','cursedKnight','witch','ashas','leinad','chapaevsk'];
const emptySave=()=>({gold:0,forest:false,ashlands:false});
const base={schema:1,qaOnly:true,saveFlavor,created:new Date().toISOString(),journeyCursor:0,matrixCursor:0,profiles:names.map((name,hero)=>({hero,name,save:emptySave(),completedRuns:0,warriorWins:0,earned:0,spent:0})),runs:[],errors:[],pending:{journey:[],matrix:[]}};
function read(){if(!fs.existsSync(ledgerPath))return base;const q=JSON.parse(fs.readFileSync(ledgerPath,'utf8'));if(q.schema!==1||q.qaOnly!==true||!Array.isArray(q.profiles)||q.profiles.length!==10||!Array.isArray(q.runs))throw Error('Invalid/non-QA ledger; refuse to touch user save.');q.pending??={journey:[],matrix:[]};
 if(!q.saveFlavor){const hasT2=q.profiles.some(p=>p.save.campaign?.schema===2);if(hasT2||!q.runs.length)q.saveFlavor=hasT2?'test2-learner':saveFlavor;else throw Error('Legacy ledger origin unknown; use a new isolated ledger.');}
 if(q.saveFlavor!==saveFlavor)throw Error('Different branch save family. Use a separate QA ledger; never import between TEST1 and TEST2.');
 return q;}
function atomic(file,obj){const tmp=file+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,JSON.stringify(obj,null,2));fs.renameSync(tmp,file);}
function buildDigest(){const hash=crypto.createHash('sha256');for(const file of ['index.html','graphics.js','terrain.js',...fs.readdirSync(path.join(root,'src')).filter(x=>x.endsWith('.js')).sort().map(x=>'src/'+x)]){hash.update(file);hash.update(fs.readFileSync(path.join(root,file)));}return hash.digest('hex').slice(0,16);}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const rankCost=profile=>Object.values(profile.hero===2?(profile.save.ranger||{}):(profile.save.classRanks?.[classIds[profile.hero]]||{})).reduce((sum,r)=>sum+50*r+35*r*(r-1)/2,0);
function chooseJourney(profile){
 const q=profile.save.campaign||{},cleared=Array.from({length:8},(_,i)=>q.cleared?.[i]===true),opened=Array.from({length:8},(_,i)=>i===0||q.unlocked?.[i]===true||i===1&&!!profile.save.forest||i===2&&!!profile.save.ashlands);
 // Real TEST2 automatically grants the next seal. Older experimental TEST1
 // has purchase-cost gates; reserve earned gold instead of bypassing them.
 let map=cleared.findIndex((v,i)=>!v&&(i===0||cleared[i-1])),buy='progress';
 if(map<0)map=7;
 if(!opened[map]){
  const offer=profile.campaignOffers?.find(q=>q.map===map);
  if(!offer?.canPurchase||profile.save.gold<offer.cost){map=Math.max(...cleared.map((v,i)=>v?i:0));buy='none';}
 }
 const cost=rankCost(profile),clearedMaps=cleared.map((v,i)=>v?i:-1).filter(i=>i>=0);
 // Every third earned run checks a higher difficulty on a cleared land. 
 // First try Warrior at ~660 investment (never fake ranks in the journey).
 let difficulty=0;
 if(profile.completedRuns>0&&profile.completedRuns%3===0&&cost>=660&&clearedMaps.length){
  map=clearedMaps.at(-1);
  difficulty=profile.warriorWins>=2&&cost>=1640?2:1;
 }
 return {hero:profile.hero,map,difficulty,seedOffset:profile.completedRuns,fixture:'earned',buy,gold:0,story:true};
}
function chooseMatrix(index){
 // 60 rows per pass: 10 heroes × 3 difficulties × zero/budget. Same seed
 // for paired profiles; all classes & mirrored seeds covered by repeated calls.
 const hero=index%10,block=Math.floor(index/10),difficulty=Math.floor((block%6)/2),fixture=block%2?'budget660':'zero',seedOffset=Math.floor(block/6);
 return {hero,map:0,difficulty,seedOffset,fixture,buy:fixture==='zero'?'none':'budget',gold:fixture==='zero'?0:660,story:false};
}
function compact(r,meta){
 return {...meta,name:r.name,time:r.time,win:r.win,death:r.death,timeout:r.timeout,kills:r.kills,level:r.level,bossesKilled:r.bosses.filter(b=>b.end!==null).length,bossesSpawned:r.bosses.length,earned:r.earned,spend:r.spend,mapSpend:r.mapSpend||0,rankCost:r.totalRankCost,endingGold:r.endingGold,campaignCleared:r.saveAfter.campaign?.cleared?.filter(Boolean).length||0,sceneLog:r.sceneLog,storyLineCount:r.storyLineCount,minHpRatio:r.minAliveHpRatio,dashes:r.dashes,appliedDamage:r.damageEvents?.applied??null,topDamageSources:r.topDamageSources||[],lastHit:r.lastHit||null,topWeapons:r.analytics?.byWeapon?.slice(0,4)||[]};
}
function report(q,batch=[]){
 const source=batch.length?batch:q.runs.slice(-10);
 const groups={};for(const r of source){const key=r.fixture+'/'+r.difficulty;const b=groups[key]||={runs:0,wins:0,deaths:0,timeouts:0,gold:0};b.runs++;b.wins+=+r.win;b.deaths+=+r.death;b.timeouts+=+r.timeout;b.gold+=r.earned;}
 return {status:'ok',qaOnly:true,mode,saveFlavor,runsTotal:q.runs.length,pending:mode==='status'?Object.values(q.pending||{}).reduce((n,a)=>n+a.length,0):(q.pending?.[mode]?.length||0),recentErrors:q.errors.slice(-5),builds:[...new Set(source.map(r=>r.build))],groups,lastRuns:source.map(r=>({name:r.name,fixture:r.fixture,map:r.map,difficulty:r.difficulty,seed:r.seed,time:clock(r.time),outcome:r.win?'WIN':r.death?'DEATH':'TIMEOUT',bosses:r.bossesKilled+'/'+r.bossesSpawned,gold:r.earned,spent:r.spend,bank:r.endingGold,rankCost:r.rankCost,seals:r.campaignCleared,stories:r.sceneLog,topDamageSources:r.topDamageSources,lastHit:r.lastHit,topWeapons:r.topWeapons})),journeys:q.profiles.map(p=>({name:p.name,runs:p.completedRuns,gold:p.save.gold||0,earned:p.earned,spent:p.spent,rankCost:rankCost(p),unlocked:p.save.campaign?.unlocked?.filter(Boolean).length||1,seals:p.save.campaign?.cleared?.filter(Boolean).length||0})),limitations:['Fixed deterministic bot on real update() with no renderer; no actual iPhone or human win-rate claim.','QA-only roster unlocked to test all ten; story seals earned by actual victories.','Matrix budget 660 is an isolated fixture, never added to journey ledger.','Deaths/timeouts are not omitted. Compare same build, policy, seed, hero, map and difficulty before tuning.']};
}
if(mode==='status'){console.log(JSON.stringify(report(read()),null,2));process.exit(0);}
fs.mkdirSync(path.dirname(ledgerPath),{recursive:true});
const lock=ledgerPath+'.lock';try{fs.writeFileSync(lock,JSON.stringify({pid:process.pid,at:Date.now()}),{flag:'wx'});}catch(e){if(e.code==='EEXIST')throw Error('Ledger busy. If a previous process crashed, inspect/remove stale .lock manually.');throw e;}
let q=read(),build=buildDigest(),batch=[],workDir=path.join(path.dirname(ledgerPath),'runs');fs.mkdirSync(workDir,{recursive:true});
const cleanEnv={...process.env};for(const k of Object.keys(cleanEnv))if(k.startsWith('BALANCE_')||k.startsWith('MATRIX_'))delete cleanEnv[k];
async function execute(spec,id){
 const stem=path.join(workDir,id),resultFile=stem+'.json',profileFile=stem+'.profile.json';
 const profile=q.profiles[spec.hero];if(spec.fixture==='earned')atomic(profileFile,profile.save);
 const env={...cleanEnv,BALANCE_AUTO:'1',BALANCE_FOCUS:'1',BALANCE_NIGHT_AWARE:'1',BALANCE_HERO:String(spec.hero),BALANCE_MAP:String(spec.map),BALANCE_DIFFICULTY:String(spec.difficulty),BALANCE_SEED_OFFSET:String(spec.seedOffset),MATRIX_BUY:spec.buy,MATRIX_QA_GOLD:String(spec.gold),MATRIX_STORY:spec.story?'1':'0',MATRIX_DURATION:String(maxSeconds),...(spec.fixture==='earned'?{MATRIX_PROFILE_FILE:profileFile}:{})};
 const fd=fs.openSync(stem+'.log','w');
 let exit;
 try{exit=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,[path.join(__dirname,'matrix-sim.cjs'),root,resultFile,'1'],{cwd:root,env,stdio:['ignore',fd,fd]});const timer=setTimeout(()=>{child.kill('SIGTERM');},360000);child.on('error',e=>{clearTimeout(timer);reject(e);});child.on('exit',(c,s)=>{clearTimeout(timer);resolve({c,s});});});}finally{fs.closeSync(fd);}
 if(exit.c!==0||!fs.existsSync(resultFile))throw Error('Playtest failed '+JSON.stringify(exit)+'; log '+stem+'.log');
 const r=JSON.parse(fs.readFileSync(resultFile,'utf8')).results[0];
 if(!r||r.hero!==spec.hero||r.map!==spec.map||r.difficulty!==spec.difficulty||r.earned<0)throw Error('Result identity/settlement mismatch');
 const record=compact(r,{...spec,id,build,seed:r.seed,recordedAt:new Date().toISOString(),relativeFile:path.relative(path.dirname(ledgerPath),resultFile)});
 // Never let an aborted short simulation mint earnings or open maps.
 if(spec.fixture==='earned'&&!r.timeout){
  if(r.beforeGold!==(profile.save.gold||0)||r.earned+r.beforeGold-r.spend!==r.endingGold)throw Error('QA economy ledger mismatch');
  profile.save=r.saveAfter;profile.campaignOffers=r.campaignOffers;profile.completedRuns++;profile.earned+=r.earned;profile.spent+=r.spend;if(r.win&&spec.difficulty===1)profile.warriorWins++;
 }
 q.runs.push(record);batch.push(record);q.pending[mode]=q.pending[mode].filter(j=>j.id!==id);atomic(ledgerPath,q);console.log(JSON.stringify(record));
}
(async()=>{
 try{
  // Unique hero per wave; avoids spending from the same ledger concurrently.
  let remaining=runCount,serial=q.runs.length+q.errors.length;
  while(remaining>0){
   // Persist every planned wave before executing; an interrupted run resumes
   // pending IDs (no doubled payouts/no skipped hero). Old reports remain immutable.
   let specs=q.pending[mode].slice(0,remaining);
   if(!specs.length){
    const n=Math.min(10,remaining);specs=[];
    for(let j=0;j<n;j++){
     const idx=mode==='journey'?q.journeyCursor++:q.matrixCursor++;
     const spec=mode==='journey'?chooseJourney(q.profiles[idx%10]):chooseMatrix(idx);
     specs.push({spec,id:Date.now()+'-'+serial+++'-h'+spec.hero});
    }
    q.pending[mode].push(...specs);atomic(ledgerPath,q);
   }
   let i=0;
   await Promise.all(Array.from({length:Math.min(workers,specs.length)},async()=>{while(i<specs.length){const {spec,id}=specs[i++];try{await execute(spec,id);}catch(e){q.errors.push({id,spec,build,error:String(e),when:new Date().toISOString()});q.pending[mode]=q.pending[mode].filter(j=>j.id!==id);atomic(ledgerPath,q);console.error(String(e));}}}));
   remaining-=specs.length;
  }
  console.log(JSON.stringify(report(q,batch),null,2));
 }finally{fs.unlinkSync(lock);}
})().catch(e=>{console.error(e);process.exitCode=1;});
