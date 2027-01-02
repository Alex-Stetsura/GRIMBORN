// Actual legal-input expedition sequence, from a previously earned Forest
// campaign profile. No direct hits, teleports, scripted kills or forced cards.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
process.env.BALANCE_MAP='1';process.env.BALANCE_HERO='2';process.env.BALANCE_DIFFICULTY='0';process.env.BALANCE_AUTO='1';process.env.BALANCE_COVER_AWARE='1';process.env.BALANCE_FOCUS='1';process.env.BALANCE_SUSTAIN='1';
const profilePath=path.join(__dirname,'barbarian-fresh-campaign162/map0-native-profile.json'),profile=fs.readFileSync(profilePath,'utf8');
assert.equal(crypto.createHash('sha256').update(profile).digest('hex'),'6c6a8104bc19808544321450ec98e92e5670e95535d85e415524939f7212be21');
let s=fs.readFileSync(path.join(__dirname,'balance-sim.cjs'),'utf8');
function patch(old,next){assert(s.includes(old),'missing fixture marker: '+old.slice(0,90));s=s.replace(old,next);}
patch('const trials=Math.max',`let earnedProfile=${JSON.stringify(profile)};const trials=Math.max`);
patch("storage.set('grimborn_3d_solo_settings_v1'", "storage.set('grimborn_3d_solo_save_v1',earnedProfile);storage.set('grimborn_3d_solo_settings_v1'");
patch('ctx.window=ctx;ctx.globalThis=ctx;',"ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch('getContext:()=>canvasContext(),addEventListener','getContext:()=>canvasContext(),toDataURL:()=>"data:image/png;base64,",addEventListener');
patch(s.split('\n').find(x=>x.includes('const offered=Array.from(raw.matchAll')), '  const offered=Array.from(raw.matchAll(/<button\\b[^>]*onclick="selectSkill\\((\\d+)\\)"[^>]*>([\\s\\S]*?)<\\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\\s\\S]*?<b>(?:<em>[^<]+<\\/em>)?([^<]+)<\\/b>/);if(!title)throw Error(\'Missing button title\');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?\'Эволюция: \':\'\')+title[1].trim()};});');
patch('}start();',`}main();const purchaseLog=[];if(globalThis.routeMode==='safe'){if(save.gold!==428||save.expeditionCave?.clears)throw Error('wrong earned profile');for(const [id,b,count] of [["damage","damage",2],["rate","damage",1],["hp","health",2],["armor","armor",1],["regen","health",1]])for(let i=0;i<count;i++){rangerPermanentBranch(b);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,b);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error('legal purchase failed '+id);purchaseLog.push({id,rank:old+1,cost:cash-save.gold});}if(save.gold!==8||purchaseLog.reduce((n,x)=>n+x.cost,0)!==420)throw Error('earned budget mismatch');main();}else if(save.expeditionCave?.clears!==1)throw Error('no earned expedition unlock');const wallet=save.gold;if(!Expedition.open()||!Expedition.begin())throw Error('real expedition entry blocked');`);
patch('if(!metaRanks&&(save.damage','if(false&&!metaRanks&&(save.damage');
patch('const picks=[],giftChoices=[]','const routeSteps=[],rescueMetrics={waitingDistance:0,waitingCover:0,travel:0,maxSeparation:0},picks=[],giftChoices=[]');
patch('let simFrames=0','let previousPhase=\'\',simFrames=0');
patch('const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));','const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);');
patch('score+=botRnd()*.16;',`
 const exp=Expedition.snapshot(),t=Expedition.markers()[0];
 if(t){const escort=exp.escort,soloScout=exp.scouting&&!exp.scoutReturned;
 const dest=exp.phase==='rejoin'?escort:exp.phase==='archive'||exp.phase==='archiveGuard'?exp.archive:exp.phase==='seek'?exp.mine:exp.camp,sep=escort?dist(p,escort):0;
 let target=!soloScout&&escort&&sep>100?escort:dest;
 const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
 if(exp.phase==='archiveGuard'&&exp.boss&&!exp.boss.dead){const b=exp.boss,d=dist(p,b),afterBoss=Math.hypot(b.x-p.x-mx0*.52,b.y-p.y-my0*.52),want=Math.max(65,p.range*.74);score+=Math.max(-14,Math.min(14,(Math.abs(d-want)-Math.abs(afterBoss-want))/3));}
 else score+=Math.max(-18,Math.min(18,(before-after)/2));
 if(escort&&!soloScout&&exp.phase!=='archiveGuard'){const nextSep=Math.hypot(escort.x-p.x-mx0*.52,escort.y-p.y-my0*.52);if(nextSep>110)score-=Math.min(20,(nextSep-110)*.40);if(dist(escort,dest)<65&&after<35)score+=8;if(escort.waiting==='cover'&&sep>60)score+=Math.max(-8,Math.min(8,(sep-nextSep)/3));}
 }
 score+=botRnd()*.16;
`);
patch("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){",`
 while(state!=='over'&&simFrames<Math.ceil(721/.04)){
 const exp=Expedition.snapshot(),e=exp?.escort;
 if(exp.phase!==previousPhase){previousPhase=exp.phase;routeSteps.push({phase:exp.phase,time:Math.round(time*100)/100,hp:Math.round(p.hp*100)/100,lv:p.lv,kills,escortTravel:e?.travel||0,px:p.x,py:p.y,ex:e?.x,ey:e?.y});}
 if(e&&state==='play'){rescueMetrics.travel=e.travel;rescueMetrics.maxSeparation=Math.max(rescueMetrics.maxSeparation,dist(p,e));if(e.waiting==='distance')rescueMetrics.waitingDistance+=.04;if(e.waiting==='cover')rescueMetrics.waitingCover+=.04;}
 if(state==='expedition-choice'){if(!Expedition.choose(globalThis.routeMode))throw Error('native choice refused');reactAt=time;continue;}
 if(state==='play'&&Expedition.offer()){reactAt=time;continue;}
`);
patch("const win=state==='over'&&/ПОБЕДА/","const win=state==='over'&&/МАСТЕР СПАСЁН/");
patch('return {deathCause,fixtureUnlock','return {mode:globalThis.routeMode,purchaseLog,routeSteps,rescueMetrics,phase:Expedition.snapshot().phase,logRecovered:Expedition.snapshot().logRecovered,guardDefeated:Expedition.snapshot().guardDefeated,scoutReturned:Expedition.snapshot().scoutReturned,wallet,ledger:save.expeditionCave||null,deathCause,fixtureUnlock');
s=s.slice(0,s.indexOf('const results=[];'))+`
const results=[];
for(const [mode,offset] of [['safe',44],['scout',45]]){
 const seed=(12345678+offset*104729)>>>0,ctx=load(2,seed);ctx.routeMode=mode;
 const row=vm.runInContext(driver+'\\nrunBalanceTrial(2,'+seed+',true,0,1,false,"",0,true,false,true,false,"default",true)',ctx,{filename:'balance-driver.js',timeout:300000});
 const after=vm.runInContext('JSON.stringify(save)',ctx);earnedProfile=after;results.push(row);
 fs.writeFileSync(output,JSON.stringify({results,finalProfile:JSON.parse(after),sourceProfileSHA256:'6c6a8104bc19808544321450ec98e92e5670e95535d85e415524939f7212be21'},null,2));
 console.log(JSON.stringify({mode,seed,time:row.time,win:row.win,hp:row.hp,kills:row.kills,level:row.level,phase:row.phase,logRecovered:row.logRecovered,guardDefeated:row.guardDefeated,scoutReturned:row.scoutReturned,wallet:row.wallet,earned:row.earned,ledger:row.ledger,steps:row.routeSteps}));
 if(mode==='safe'&&!row.win)break;
}
`;
const m=new Module(path.join(__dirname,'balance-sim.cjs'),module);m.filename=path.join(__dirname,'balance-sim.cjs');m.paths=module.paths;m._compile(s,m.filename);
