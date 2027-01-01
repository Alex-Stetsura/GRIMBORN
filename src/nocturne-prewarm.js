/* Warm only near-term art while the menu is idle. No RNG, simulation writes,
   audio, network or blocking full-atlas baking. Gameplay remains lazy. */
window.NocturnePrewarm=(()=>{
 let generation=0,signature="";
 // A fully drained idle queue never sees the subsequent play state. A long
 // run can evict the spawn atlas; allow the next menu to warm those misses
 // even with the same hero, region and viewport. A successful start also
 // invalidates any queued callbacks from the previous menu generation.
 GameEvents.on("run:beforeStart",()=>{generation++;signature="";});
 const early=[[0,1,2],[8,9,13],[10,11,0],[21,22,23],[25,26,27],[29,30,31],[33,34,35],[37,38,39]];
 function menu(heroId,mapId){
  if(window.RegionMobArt&&window.RegionMobArt.ready(mapId)!==true)return;
  if(window.HeroMotion?.readyHero?.(heroId)!==true||typeof GraphicsPacks==="undefined"||typeof GraphicsPacks.heroSprite!=="function"||typeof MobArtV2==="undefined")return;
  const key=heroId+":"+mapId+":"+(window.gameSettings?.graphics||"high")+":"+W+":"+H;if(key===signature)return;signature=key;const g=++generation,jobs=window.terrainWarmJobs?.(mapId)||[];
  for(let d=0;d<4;d++)for(let f=0;f<6;f++)jobs.push(()=>GraphicsPacks.heroSprite(heroId,d,f,-1));
  for(const type of early[mapId]||early[0])for(let dir=0;dir<4;dir++)for(const frame of [0,2,4])jobs.push(()=>MobArtV2.sprite(type,dir,frame,0));
  const tick=deadline=>{
   if(g!==generation)return;
   if(!["menu","lobby","heroes"].includes(state)){signature="";return;}
   if(document.hidden){signature="";return;}
   const begin=performance.now();let n=0;
   while(jobs.length&&n<1&&(!deadline||deadline.didTimeout||deadline.timeRemaining()>1)&&performance.now()-begin<6){jobs.shift()();n++;}
   if(jobs.length)schedule();
  };
  const schedule=()=>{if(typeof window.requestIdleCallback==="function")window.requestIdleCallback(tick,{timeout:120});else setTimeout(()=>tick(null),60);};
  schedule();
 }
 return Object.freeze({menu});
})();
