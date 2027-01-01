// GRIMBORN | Ordinary-region art loading: one land at a time, no partial
// gameplay fallback, no duplicated classic-script evaluation on retry.
window.RegionMobArt=(()=>{
 const module=(name,probe)=>Object.freeze({name,src:'src/'+name+'.js',probe});
 const data=(id)=>Object.freeze({name:'late-'+id,src:'src/late-species/region-'+id+'.js',probe:()=>typeof LateSpeciesArtRegistry!=='undefined'&&LateSpeciesArtRegistry.ready(id)});
 const hasSprite=v=>typeof v?.sprite==='function';
 const hd=(id,p)=>module('recurring-hd-boss-'+id+'-p'+p,()=>typeof RecurringMarksmanGargoyleHD!=='undefined'&&RecurringMarksmanGargoyleHD.phaseReady(id,p));
 const props=id=>module('interior-world-props-'+id,()=>typeof InteriorWorldPropsArt!=='undefined'&&InteriorWorldPropsArt.ready(id));
 const groups=Object.freeze([
  [],[],
  [module('village-censer-art',()=>typeof VillageCenserArt!=='undefined'&&hasSprite(VillageCenserArt)),module('village-special-art',()=>typeof VillageSpecialArt!=='undefined'&&typeof VillageSpecialArt.draw==='function'),module('hungry-corpse-art',()=>typeof HungryCorpseArt!=='undefined'&&hasSprite(HungryCorpseArt)),props(2),module('village-witness-art',()=>typeof VillageWitnessArt!=='undefined'&&hasSprite(VillageWitnessArt)&&typeof VillageWitnessArt.draw==='function')],
  [module('swamp-drowned-art',()=>typeof SwampDrownedArt!=='undefined'&&hasSprite(SwampDrownedArt)),module('swamp-beacon-art',()=>hasSprite(window.SwampBeaconArt)),module('swamp-trapper-art',()=>typeof SwampTrapperArt!=='undefined'&&hasSprite(SwampTrapperArt)),module('swamp-witch-art',()=>typeof SwampWitchArt!=='undefined'&&hasSprite(SwampWitchArt)),module('swamp-brood-art',()=>typeof SwampBroodArt!=='undefined'&&hasSprite(SwampBroodArt)&&typeof SwampBroodArt.larva==='function'),module('swamp-scavenger-art',()=>typeof SwampScavengerArt!=='undefined'&&hasSprite(SwampScavengerArt)),data(3),props(3),module('swamp-crossing-art',()=>typeof SwampCrossingArt!=='undefined'&&typeof SwampCrossingArt.draw==='function')],
  [module('fortress-arsenal-art',()=>hasSprite(window.FortressArsenalArt)),module('charcoal-legionary-art',()=>typeof CharcoalLegionaryArt!=='undefined'&&hasSprite(CharcoalLegionaryArt)),module('siege-crossbow-art',()=>typeof SiegeCrossbowArt!=='undefined'&&hasSprite(SiegeCrossbowArt)),module('ash-smith-art',()=>typeof AshSmithArt!=='undefined'&&hasSprite(AshSmithArt)),module('cinder-banner-art',()=>typeof CinderBannerArt!=='undefined'&&hasSprite(CinderBannerArt)),module('forge-pendulum-art',()=>typeof ForgePendulumArt!=='undefined'&&hasSprite(ForgePendulumArt)&&typeof ForgePendulumArt.weight==='function'),hd(26,1),hd(26,2),hd(26,3),data(4),props(4)],
  [module('cathedral-seal-art',()=>hasSprite(window.CathedralSealArt)),module('choir-gate-art',()=>typeof ChoirGateArt!=='undefined'&&hasSprite(ChoirGateArt)&&typeof ChoirGateArt.gate==='function'),module('silent-monk-art',()=>typeof SilentMonkArt!=='undefined'&&hasSprite(SilentMonkArt)),module('choir-gargoyle-art',()=>typeof ChoirGargoyleArt!=='undefined'&&hasSprite(ChoirGargoyleArt)),module('glass-cantor-art',()=>typeof GlassCantorArt!=='undefined'&&hasSprite(GlassCantorArt)),module('incense-bearer-art',()=>hasSprite(window.IncenseBearerArt)),hd(30,1),hd(30,2),hd(30,3),data(5),props(5),module('cathedral-chime-art',()=>typeof CathedralChimeArt!=='undefined'&&typeof CathedralChimeArt.draw==='function')],
  [hd(33,1),hd(33,2),hd(33,3),hd(340,2),hd(340,3),module('bone-prisoner-art',()=>typeof BonePrisonerArt!=='undefined'&&typeof BonePrisonerArt.sprite==='function'&&typeof BonePrisonerArt.shell==='function'),module('sarcophagus-guard-art',()=>typeof SarcophagusGuardArt!=='undefined'&&hasSprite(SarcophagusGuardArt)),module('bone-chariot-art',()=>typeof BoneChariotArt!=='undefined'&&hasSprite(BoneChariotArt)),props(6),hd(34,1),hd(34,2),hd(34,3),module('burial-scarab-art',()=>typeof BurialScarabArt!=='undefined'&&hasSprite(BurialScarabArt)),module('tomb-priest-art',()=>typeof TombPriestArt!=='undefined'&&hasSprite(TombPriestArt)),data(6)],
  [module('rift-carrier-art',()=>typeof RiftCarrierArt!=='undefined'&&hasSprite(RiftCarrierArt)&&typeof RiftCarrierArt.prop==='function'),module('obsidian-knight-art',()=>typeof ObsidianKnightArt!=='undefined'&&hasSprite(ObsidianKnightArt)),module('abyss-eye-art',()=>typeof AbyssEyeArt!=='undefined'&&hasSprite(AbyssEyeArt)),hd(37,1),hd(37,2),hd(37,3),hd(38,1),hd(38,2),hd(38,3),hd(370,2),hd(370,3),module('crown-shadow-art',()=>typeof CrownShadowArt!=='undefined'&&hasSprite(CrownShadowArt)),module('abyss-herald-art',()=>typeof AbyssHeraldArt!=='undefined'&&hasSprite(AbyssHeraldArt)),module('abyss-late-hd',()=>typeof AbyssLateHD!=='undefined'&&hasSprite(AbyssLateHD)),data(7),props(7),module('abyss-seal-art',()=>typeof AbyssSealArt!=='undefined'&&typeof AbyssSealArt.stateFor==='function'&&typeof AbyssSealArt.draw==='function')]
 ].map(Object.freeze));
 const types=Object.freeze([[],[],[10,11,41,42,43,44,60],[21,22,24],[25,26,27,28],[29,30,31,32],[33,34,35,36],[37,38,39,40]].map(Object.freeze));
 const pending=new Map(),complete=new Set(),broken=new Set();
 const valid=id=>Number.isInteger(id)&&id>=0&&id<groups.length;
 const present=part=>{try{return part.probe()===true;}catch(_){return false;}};
 function ready(id){
  if(!valid(id)||broken.has(id)||!groups[id].every(present))return false;
  if(typeof BossArtV2!=="undefined"&&BossArtV2.recurringReady?.(id)!==true)return false;
  if(!complete.has(id)){
   // A conservative stale-cache repair: if a display-only request touched a
   // fallback before this region was ready, don't keep it after authored load.
   if(typeof MobArtV2!=='undefined')MobArtV2.invalidateAuthored?.(types[id]);
   if(id>=2)window.clearTerrainCache?.();
   complete.add(id);
  }
  return true;
 }
 function scriptFor(id,part){
  const list=Array.from(document.querySelectorAll?.('script[type="application/grimborn-mob"][data-mob-region="'+id+'"][data-mob-pack="'+part.name+'"]')||[]);
  const src=list.length===1?list[0].getAttribute('src'):null;
  if(!src||src.split('?')[0]!==part.src)throw Error('Missing local mob art manifest: '+part.name);
  return src;
 }
 function loadPart(id,part){
  if(present(part))return Promise.resolve(true);
  return new Promise((resolve,reject)=>{
   let url;try{url=scriptFor(id,part);}catch(e){reject(e);return;}
   if(!document.head){reject(Error('Mob art delivery unavailable'));return;}
   const script=document.createElement('script');script.async=true;script.src=url;
   script.setAttribute?.('data-mob-region',String(id));script.setAttribute?.('data-mob-pack',part.name);
   const finish=ok=>{
    script.remove?.();
    if(present(part)){resolve(true);return;}
    // A fetched but unregistered classic script may have already declared
    // immutable globals; don't re-execute it and cause duplicate declarations.
    if(ok)broken.add(id);
    reject(Error('Mob art failed: '+part.name));
   };
   script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.appendChild(script);
  });
 }
 function ensureRegion(id){
  if(ready(id))return Promise.resolve(true);
  if(!valid(id)||broken.has(id))return Promise.reject(Error('Mob region unavailable: '+id));
  if(pending.has(id))return pending.get(id);
  const task=(async()=>{for(const part of groups[id])await loadPart(id,part);if(typeof BossArtV2!=="undefined")await BossArtV2.ensureRecurring(id);if(!ready(id))throw Error('Incomplete mob art: '+id);return true;})().finally(()=>pending.delete(id));
  pending.set(id,task);return task;
 }
 return Object.freeze({ready,ensureRegion,brokenRegion:id=>broken.has(id)||(typeof BossArtV2!=="undefined"&&BossArtV2.recurringBrokenRegion?.(id)===true)});
})();
