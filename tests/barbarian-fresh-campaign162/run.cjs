const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),file=path.join(root,'tests','legal-campaign-audit.cjs'),n=Number(process.env.BALANCE_MAP),previous=n?JSON.parse(fs.readFileSync(process.env.EARNED_PREVIOUS)).results[0]:null;
if(n){assert(previous.win&&previous.map===n-1&&previous.persisted.campaign.unlocked[n]);assert.deepEqual(previous.persisted,previous.endingProfile)}
const initial=previous?previous.persisted:{gold:0,forest:false,ashlands:false};
let source=fs.readFileSync(file,'utf8');const anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';assert(source.includes(anchor));source=source.replace('land===0&&!scroll:Number.isInteger(land)','land>=0&&land<=7&&!scroll:Number.isInteger(land)');
function addon(initial,n){
 patch("storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,forest:false,ashlands:false}));",`storage.set('grimborn_3d_solo_save_v1',${JSON.stringify(JSON.stringify(initial))});`);
 patch(s.split('\n').find(x=>x.startsWith(' if((hero>=3&&hero<=6)||mapId>0')),' // Only exact prior earned save, no fixture.');
 const old=s.split('\n').find(x=>x.startsWith(' hero=heroId;level=difficulty;map=mapId;'));
 assert(old.includes('const purchaseLog=[];start();'));
 const choose=old.slice(old.indexOf('pause();'));
 patch(old,` const purchaseLog=[],loadedProfile=JSON.parse(JSON.stringify(save)),archiveProfile=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));
 if(JSON.stringify(archiveProfile)!==JSON.stringify(${JSON.stringify(initial)})||!CampaignProgress.isUnlocked(mapId)||CampaignProgress.isCleared(mapId)||heroId!==0||difficulty!==0||trialMode)throw Error('earned profile violation');
 main();heroSelect();if(!selectHero(0)||hero!==0||!heroUnlocked(0))throw Error('actual hero selection');main();openCampaignMaps();if(!selectCampaignMap(mapId)||map!==mapId||!CampaignMapLoad.ready(mapId))throw Error('actual map selection');main();selectDifficulty(0);
 if(mapId>0){const def=permanentClassDefinitions.barbarian;
 for(const [id,count] of [['damage',3],['regen',2],['hp',2],['armor',2]]){const b=Object.keys(def.branches).find(k=>def.branches[k].nodes.some(x=>x[0]===id));while(save.classRanks.barbarian[id]<count){const old=save.classRanks.barbarian[id],cost=classUpgradePrice(old);if(save.gold<cost)break;const before=save.gold;characterProgression();classPermanentBranch('barbarian',b);buyClassUpgrade('barbarian',b,id);if(save.classRanks.barbarian[id]!==old+1||before-save.gold!==cost)throw Error('purchase failed '+id);purchaseLog.push({id,cost});}}
 if(!ChapterMasteryUI.open(0,mapId))throw Error('mastery menu unavailable');for(const id of ['damage','health','armor'])while(ChapterMastery.rank(0,mapId,id)<2){const old=ChapterMastery.rank(0,mapId,id),cost=ChapterMastery.price(mapId,old);if(save.gold<cost)break;const before=save.gold;if(!ChapterMasteryUI.buy(0,mapId,id,old)||before-save.gold!==cost)throw Error('mastery purchase failed');purchaseLog.push({id:'local-'+id,cost});}
 const target=save.relics.silentBell?'silentBell':save.relics.ancientHeart?'ancientHeart':null;if(target&&save.equippedRelic!==target){main();openRelics();equipRelic(target);if(save.equippedRelic!==target)throw Error('native relic equip failed');}
 if(!save.morbius&&save.gold>=500&&['damage','regen','hp','armor'].every((id,i)=>save.classRanks.barbarian[id]>=[3,2,2,2][i])&&['damage','health','armor'].every(id=>ChapterMastery.rank(0,mapId,id)>=2)){shop();const before=save.gold;purchaseItem('morbius');if(!save.morbius||before-save.gold!==500)throw Error('native scroll failed');purchaseLog.push({id:'morbius',cost:500});}
 }
 main();const startingProfile=JSON.parse(JSON.stringify(save));startNormalRun(false);if(state!=='play'||p.lv!==1||p.xp!==0||hero!==0||map!==mapId||level!==0||Expedition.active())throw Error('native ordinary start failed');${choose}`);
 patch('if(!metaRanks&&(save.damage','if(false&&(save.damage');
 patch("const timeout=state!=='over';",`const timeout=state!=='over';const endingProfile=JSON.parse(JSON.stringify(save)),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}'),payout=state==='over'?Economy.payout(gold,win):null; if(state==='over'&&(JSON.stringify(persisted)!==JSON.stringify(endingProfile)||startingProfile.gold+payout.earned!==save.gold||saveWriteFailed))throw Error('settlement mismatch '+JSON.stringify(payout));`);
 patch('return {legalBudget:0,','return {archiveProfile,loadedProfile,startingProfile,endingProfile,persisted,payout,earnedProfile:true,legalBudget:0,');
}
source=source.replace(anchor,'('+addon.toString()+')('+JSON.stringify(initial)+','+n+');\n'+anchor);const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source,file);
