// Dark Relics | Visual-only boss atlases; 112 canonical logical source units. No game state, RNG or hitbox writes.
// Direction 0/down, 1/right, 2/up, 3/left. Assets are lazily rendered once per
// pose into a bounded LRU; the live scene draws one image + one ground shadow.
const BossArtV2=(()=>{
 "use strict";
 const SIZE=112,CAP=220,cache=new Map(),poses=new WeakMap(),renderedPoses=new WeakMap(),INK="#17151d";
 // Distinct source formats, not rescaled legacy art.
 const FOREST_HD_SIZE=224,FOREST_HD_CAP=24,FOREST_HD_TAG="R0JGT1JFU1QyMjR2MQ==",forestHighCache=new Map();
 const CAVE_HD_SIZE=224,CAVE_HD_CAP=24,CAVE_HD_TAG="R0JDQVZFMjI0djE=",caveHighCache=new Map();
 const SWAMP_HD_SIZE=224,SWAMP_HD_CAP=24,SWAMP_HD_TAG="R0JTV0FNUDIyNHYx",swampHighCache=new Map();
 const VILLAGE_HD_SIZE=224,VILLAGE_HD_CAP=24,VILLAGE_HD_TAG="R0JWSUxMMjI0djE=",villageHighCache=new Map();
 const CATHEDRAL_HD_SIZE=224,CATHEDRAL_HD_CAP=24,CATHEDRAL_HD_TAG="R0JDQVRIMjI0djE=",cathedralHighCache=new Map();
 const FORTRESS_HD_SIZE=224,FORTRESS_HD_CAP=24,FORTRESS_HD_TAG="R0JGT1JUMjI0djE=",fortressHighCache=new Map();
 const NECROPOLIS_HD_SIZE=224,NECROPOLIS_HD_CAP=24,NECROPOLIS_HD_TAG="R0JORUNSMjI0djE=",necropolisHighCache=new Map();
 const ABYSS_HD_SIZE=224,ABYSS_HD_CAP=24,ABYSS_HD_TAG="R0JBQlkyMjR2MQ==",abyssHighCache=new Map();
 // name, morphology, cloth/skin, steel/bone, edge/light, emission, weapon, heraldry
 const specs={
  0:["Костяной маршал","bone","#4c4040","#a69a7f","#e4d7b6","#edb86a","halberd","bonecrown"],
  1:["Призрачный аббат","wraith","#2d4850","#7faaa7","#c7dfd6","#83e0d9","lantern","mitre"],
  2:["Адский владыка","demon","#512931","#a47767","#dca187","#f07846","claw","horn"],
  3:["Падший рыцарь","armor","#424255","#83838b","#c1c1c9","#bda5dc","shield","helm"],
  4:["Лесной палач","brute","#49392f","#8a7660","#bf9c70","#a6c76c","axe","antler"],
  5:["Проклятый лучник","ranger","#594336","#a68d62","#d6b98a","#d9a95c","bow","hood"],
  6:["Маг печати","wraith","#3f304e","#a98baf","#dac9dc","#b598e8","staff","crystal"],
  7:["Морбиус","vampire","#6a3046","#bd928a","#e9d4c3","#fb5777","claw","diadem"],
  8:["Каменный тролль","brute","#425649","#8b9883","#c2cda8","#a0d383","maul","crystal"],
  9:["Кислотный колосс","slime","#36593b","#80a55a","#bbce80","#b9ed75","none","crystal"],
 10:["Палач деревни","corpse","#6b3b40","#af8674","#d8b099","#ec6d65","cleaver","ironmask"],
 11:["Несытый мертвец","ghoul","#554049","#9d827a","#d1b4a1","#d98b89","claw","none"],
 12:["Оторванная рука","hand","#713b43","#b08275","#d4b8a9","#e9746c","none","none"],
 13:["Каменный голем","brute","#474951","#84918e","#c7c3a9","#e8bc78","maul","crystal"],
 14:["Пещерная горгулья","demon","#39374b","#7e7892","#c0c2d1","#c8a9ed","claw","horn"],
 15:["Пещерный паук","scarab","#3d303b","#856873","#c3a998","#d7b36f","none","none"],
 16:["Слепой охотник","ghoul","#4e3940","#9c7e77","#d1afa0","#b598a1","claw","ironmask"],
 17:["Кристальный страж","armor","#2d4854","#63a4a8","#bde2da","#77e0d4","shield","crystal"],
 18:["Грибной заразитель","fungus","#5b4c39","#9f8d62","#dbcea1","#e4b16a","none","fungus"],
 20:["Грибной шаман","ranger","#3c4d42","#7d9c7e","#c3d6af","#b6e2ae","staff","fungus"],
 21:["Болотный утопленник","corpse","#394b40","#819383","#bec4a2","#a4d48a","claw","moss"],
 22:["Трясинный ловчий","ranger","#4a4835","#8a8864","#bfc197","#c6d486","hook","hood"],
 23:["Ядовитая жаба","toad","#414e34","#8c9c5e","#c3cf8f","#d4e789","none","none"],
 24:["Болотная ведьма","wraith","#3f4450","#8f948b","#c2d2af","#91d7a9","staff","antler"],
 25:["Угольный легионер","armor","#4c3833","#9b7865","#d8b59b","#f1a06d","shield","helm"],
 26:["Осадный арбалетчик","ranger","#51433b","#9a8b74","#d8c6a9","#ebad7b","crossbow","helm"],
 27:["Кузнец пепла","brute","#52332c","#a36b53","#d5a28a","#f2aa66","maul","ironmask"],
 28:["Пепельный знаменосец","armor","#51433b","#8e8876","#cebf9e","#e8ac69","banner","helm"],
 29:["Безгласный монах","wraith","#413d50","#8b889b","#d8d1c9","#c8b3ed","book","hood"],
 30:["Горгулья хора","demon","#424653","#8799a6","#b7cfda","#b7e0e5","claw","horn"],
 31:["Стеклянный кантор","wraith","#3a4050","#89a6b0","#d3c4e6","#c0b7f4","staff","crystal"],
 32:["Кадильщик","wraith","#4b4c3e","#a4a28a","#d5d3b2","#d7e4a6","lantern","mitre"],
 33:["Саркофажный страж","armor","#554635","#a4977a","#e4d2a9","#d9b677","shield","pharaoh"],
 34:["Костяная колесница","chariot","#4c3d31","#bba786","#e6d3ad","#e1bd7b","halberd","bonecrown"],
 35:["Погребальный скарабей","scarab","#4a503d","#99916a","#d1c78b","#d9c578","none","none"],
 36:["Жрец гробницы","wraith","#4c3b48","#9c8888","#deceb4","#d7b77e","staff","pharaoh"],
 37:["Бездонный рыцарь","armor","#333647","#777b9c","#b6a8dc","#b0a1e8","greatsword","horn"],
 38:["Глаз Бездны","eye","#48364f","#9a78a7","#deb5e2","#e9b5fa","none","none"],
 39:["Тень короны","wraith","#332b46","#87739a","#c4b1d7","#bf92db","greatsword","bonecrown"],
 40:["Глашатай Бездны","wraith","#473349","#987999","#e0b0ce","#e3a9df","staff","mitre"],
  judge:["Судья обетов","wraith","#45394f","#91849d","#d3c6b8","#d2b6f3","scythe","mitre"],
  forest:["Хранитель Древнего древа","tree","#3d3628","#8e7951","#d0bd83","#b6db8b","none","antler"],
  cave:["Древний тролль грота","brute","#384b49","#849e8d","#d2d6be","#b2de98","maul","crystal"],
  village:["Кровавый староста","corpse","#603038","#b18b75","#dfb8a0","#f17667","cleaver","bonecrown"],
  swamp:["Утонувший патриарх","wraith","#354b3c","#899d7f","#cbd3ac","#a8d88c","lantern","antler"],
  fortress:["Пепельный маршал","armor","#51302d","#a16a55","#ddab8a","#ff9c4d","greatsword","furnace"],
  cathedral:["Архиепископ безмолвия","bishop","#39364e","#a99dc3","#e4d7e8","#ccc5ff","staff","mitre"],
  necropolis:["Царь саркофагов","armor","#494137","#af9870","#f0dcc1","#e9c57b","halberd","pharaoh"],
  abyss:["Владыка трона Бездны","eye","#3c304c","#9980b6","#ead0f7","#eab5ff","none","abyss"]
 };
 const gait=[0,3,5,0,-3,-5],flights=[-5,-2,3,7,3,-2];
 const profiles=Object.freeze(Object.keys(specs).map(id=>({id,name:specs[id][0]})));

 // Global/Forest recurring actors are eager; regional recurring pairs and
 // all final guardians defer until a land is actually selected.
 // Every pack is still the exact authored lexical array. Village includes
 // intact/capped bodies and its separate hand (288 poses) in one group.
 const regionKeys=Object.freeze(["forest","cave","village","swamp","fortress","cathedral","necropolis","abyss"]),regionPending=new Map(),regionAssets=new Map(),regionFetched=new Set(),regionBroken=new Set();
 let forestFetchedParts=0,caveFetchedParts=0,villageFetchedParts=0,swampFetchedParts=0,fortressFetchedParts=0,necropolisFetchedParts=0,cathedralFetchedParts=0,abyssFetchedParts=0;
 function eagerRegionData(id){
  // At module parse time only: classic script declarations that already
  // exist are captured here. A later script must explicitly register.
  switch(id){
   case 0:return typeof ancientForestGuardianRaster==="undefined"?undefined:ancientForestGuardianRaster;
   case 1:return typeof ancientCaveGuardianRaster==="undefined"?undefined:ancientCaveGuardianRaster;
   case 2:return typeof ancientVillageGuardianRaster==="undefined"?undefined:ancientVillageGuardianRaster;
   case 3:return typeof ancientSwampGuardianRaster==="undefined"?undefined:ancientSwampGuardianRaster;
   case 4:return typeof ancientFortressGuardianRaster==="undefined"?undefined:ancientFortressGuardianRaster;
   case 5:return typeof ancientCathedralGuardianRaster==="undefined"?undefined:ancientCathedralGuardianRaster;
   case 6:return typeof ancientNecropolisGuardianRaster==="undefined"?undefined:ancientNecropolisGuardianRaster;
   case 7:return typeof ancientAbyssGuardianRaster==="undefined"?undefined:ancientAbyssGuardianRaster;
  }
 }
 function registerRegion(id,data){
  if(!Number.isInteger(id)||id<0||id>=regionKeys.length)return false;
  if(regionAssets.has(id))return regionAssets.get(id)===data;
  if(data===undefined){
   // An already executed Forest const must never be attempted again if
   // registration is inconsistent; force a clean reload, not fallback art.
   if(id===0&&forestFetchedParts>0||id===1&&caveFetchedParts>0||id===2&&villageFetchedParts>0||id===3&&swampFetchedParts>0||id===4&&fortressFetchedParts>0||id===6&&necropolisFetchedParts>0||id===5&&cathedralFetchedParts>0||id===7&&abyssFetchedParts>0){regionBroken.add(id);return false;}
   regionFetched.delete(id);return false;
  } // other source failed to declare: safe to retry it
  if(!Array.isArray(data)||data.length!==(id===2?288:96)||!data.every(q=>Array.isArray(q)&&q.length===2&&q.every(v=>typeof v==="string"))){regionBroken.add(id);return false;}
  const forestTagged=data.some(q=>q[0]===FOREST_HD_TAG),caveTagged=data.some(q=>q[0]===CAVE_HD_TAG),villageTagged=data.some(q=>q[0]===VILLAGE_HD_TAG),swampTagged=data.some(q=>q[0]===SWAMP_HD_TAG),fortressTagged=data.some(q=>q[0]===FORTRESS_HD_TAG),necropolisTagged=data.some(q=>q[0]===NECROPOLIS_HD_TAG),cathedralTagged=data.some(q=>q[0]===CATHEDRAL_HD_TAG),abyssTagged=data.some(q=>q[0]===ABYSS_HD_TAG);
  if((id===0&&forestFetchedParts>0&&!forestTagged)||forestTagged&&(id!==0||!data.every(q=>q[0]===FOREST_HD_TAG&&q[1].length>0))||
     (id===1&&caveFetchedParts>0&&!caveTagged)||caveTagged&&(id!==1||!data.every(q=>q[0]===CAVE_HD_TAG&&q[1].length>0))||
     (id===2&&villageFetchedParts>0&&!villageTagged)||villageTagged&&(id!==2||!data.every(q=>q[0]===VILLAGE_HD_TAG&&q[1].length>0))||
     (id===3&&swampFetchedParts>0&&!swampTagged)||swampTagged&&(id!==3||!data.every(q=>q[0]===SWAMP_HD_TAG&&q[1].length>0))||
     (id===4&&fortressFetchedParts>0&&!fortressTagged)||fortressTagged&&(id!==4||!data.every(q=>q[0]===FORTRESS_HD_TAG&&q[1].length>0))||
     (id===6&&necropolisFetchedParts>0&&!necropolisTagged)||necropolisTagged&&(id!==6||!data.every(q=>q[0]===NECROPOLIS_HD_TAG&&q[1].length>0))||
     (id===5&&cathedralFetchedParts>0&&!cathedralTagged)||cathedralTagged&&(id!==5||!data.every(q=>q[0]===CATHEDRAL_HD_TAG&&q[1].length>0))||
     (id===7&&abyssFetchedParts>0&&!abyssTagged)||abyssTagged&&(id!==7||!data.every(q=>q[0]===ABYSS_HD_TAG&&q[1].length>0))){regionBroken.add(id);return false;}
  regionAssets.set(id,data);regionBroken.delete(id);return true;
 }
 const regionData=id=>regionAssets.get(id),readyRegion=id=>regionAssets.has(id),brokenRegion=id=>regionBroken.has(id);
 function scriptRegion(url,id){
  return new Promise((resolve,reject)=>{
   if(!url||!document.head){reject(Error("Guardian pack unavailable: "+id));return;}
   const script=document.createElement("script");script.async=true;script.src=url;script.setAttribute?.("data-region-id",String(id));
   const finish=ok=>{script.remove?.();if(ok)resolve(true);else reject(Error("Guardian pack failed: "+id));};
   script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.appendChild(script);
  });
 }
 function ensureRegion(id){
  if(readyRegion(id))return Promise.resolve(true);
  if(!Number.isInteger(id)||id<0||id>=regionKeys.length||brokenRegion(id))return Promise.reject(Error("Guardian region unavailable: "+id));
  if(regionPending.has(id))return regionPending.get(id);
  const task=(async()=>{
   if(!regionFetched.has(id)){
    if(id===0){
     // Forest HD is exactly three ordered classic-script chunks. A failed
     // fetch resumes the first missing part; successful const/append scripts
     // are never executed twice. No region is ready until registration.
     const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="0"]')||[]);
     if(parts.length!==3||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||!part.getAttribute("src")))throw Error("Incomplete Forest art manifest");
     while(forestFetchedParts<parts.length){await scriptRegion(parts[forestFetchedParts].getAttribute("src"),id);forestFetchedParts++;}
     regionFetched.add(id);
    }else{
     const source=document.querySelector?.('script[type="application/grimborn-guardian"][data-region-id="'+id+'"]');
     // Legacy single-chunk Cave and regions 2–7 keep their exact previous
     // path. Only a tagged multipart Cave manifest enters this ordered loader.
     if(id===1&&source?.getAttribute("data-region-part")!==null&&source?.getAttribute("data-region-part")!==undefined){
      const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="1"]')||[]),total=Number(source.getAttribute("data-region-parts"));
      if(!Number.isInteger(total)||total<2||total>4||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||part.getAttribute("data-region-parts")!==String(total)||!part.getAttribute("src")))throw Error("Incomplete Cave art manifest");
      while(caveFetchedParts<parts.length){await scriptRegion(parts[caveFetchedParts].getAttribute("src"),id);caveFetchedParts++;}
      regionFetched.add(id);
     }else if(id===2&&source?.getAttribute("data-region-part")!==null&&source?.getAttribute("data-region-part")!==undefined){
      const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="2"]')||[]),total=Number(source.getAttribute("data-region-parts"));
      if(!Number.isInteger(total)||total<2||total>12||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||part.getAttribute("data-region-parts")!==String(total)||!part.getAttribute("src")))throw Error("Incomplete Village art manifest");
      while(villageFetchedParts<parts.length){await scriptRegion(parts[villageFetchedParts].getAttribute("src"),id);villageFetchedParts++;}
      regionFetched.add(id);
     }else if(id===3&&source?.getAttribute("data-region-part")!==null&&source?.getAttribute("data-region-part")!==undefined){
      const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="3"]')||[]),total=Number(source.getAttribute("data-region-parts"));
      if(!Number.isInteger(total)||total<2||total>4||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||part.getAttribute("data-region-parts")!==String(total)||!part.getAttribute("src")))throw Error("Incomplete Swamp art manifest");
      while(swampFetchedParts<parts.length){await scriptRegion(parts[swampFetchedParts].getAttribute("src"),id);swampFetchedParts++;}
      regionFetched.add(id);
     }else if(id===4&&source?.getAttribute("data-region-part")!==null&&source?.getAttribute("data-region-part")!==undefined){
      const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="4"]')||[]),total=Number(source.getAttribute("data-region-parts"));
      if(!Number.isInteger(total)||total<2||total>4||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||part.getAttribute("data-region-parts")!==String(total)||!part.getAttribute("src")))throw Error("Incomplete Fortress art manifest");
      while(fortressFetchedParts<parts.length){await scriptRegion(parts[fortressFetchedParts].getAttribute("src"),id);fortressFetchedParts++;}
      regionFetched.add(id);
     }else if(id===6&&source?.getAttribute("data-region-part")!==null&&source?.getAttribute("data-region-part")!==undefined){
      const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="6"]')||[]),total=Number(source.getAttribute("data-region-parts"));
      if(!Number.isInteger(total)||total<2||total>4||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||part.getAttribute("data-region-parts")!==String(total)||!part.getAttribute("src")))throw Error("Incomplete Necropolis art manifest");
      while(necropolisFetchedParts<parts.length){await scriptRegion(parts[necropolisFetchedParts].getAttribute("src"),id);necropolisFetchedParts++;}
      regionFetched.add(id);
     }else if(id===5&&source?.getAttribute("data-region-part")!==null&&source?.getAttribute("data-region-part")!==undefined){
      const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="5"]')||[]),total=Number(source.getAttribute("data-region-parts"));
      if(!Number.isInteger(total)||total<2||total>4||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||part.getAttribute("data-region-parts")!==String(total)||!part.getAttribute("src")))throw Error("Incomplete Cathedral art manifest");
      while(cathedralFetchedParts<parts.length){await scriptRegion(parts[cathedralFetchedParts].getAttribute("src"),id);cathedralFetchedParts++;}
      regionFetched.add(id);
     }else if(id===7&&source?.getAttribute("data-region-part")!==null&&source?.getAttribute("data-region-part")!==undefined){
      const parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-guardian"][data-region-id="7"]')||[]),total=Number(source.getAttribute("data-region-parts"));
      if(!Number.isInteger(total)||total<2||total>4||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-region-part")!==String(i)||part.getAttribute("data-region-parts")!==String(total)||!part.getAttribute("src")))throw Error("Incomplete Abyss art manifest");
      while(abyssFetchedParts<parts.length){await scriptRegion(parts[abyssFetchedParts].getAttribute("src"),id);abyssFetchedParts++;}
      regionFetched.add(id);
     }else{await scriptRegion(source?.getAttribute("src"),id);regionFetched.add(id);}
    }
   }
   // The immutable authored const is never re-executed after a successful
   // payload load. A tiny separate script compiled after it binds that
   // exact array, avoiding late lexical-resolution ambiguity.
   await scriptRegion("src/guardian-region-register.js?v=foresthd224",id);
   if(!readyRegion(id))throw Error("Incomplete region art: "+id);
   return true;
  })().finally(()=>regionPending.delete(id));
  regionPending.set(id,task);return task;
 }

// Recurring raster pairs shared by adjacent lands. The single global lexical
// pack is registered once; requests from either land share the same in-flight
// promise. No partially loaded pair can become a playable procedural body.
 const recurringDefs=Object.freeze({
  "troll-executioner":Object.freeze({name:"recurringTrollExecutionerRaster",keys:Object.freeze(["8", "10"])}),
  "ghoul-trapper":Object.freeze({name:"recurringGhoulTrapperRaster",keys:Object.freeze(["11", "22"])}),
  "drowned-legionary":Object.freeze({name:"recurringDrownedLegionaryRaster",keys:Object.freeze(["21", "25"])}),
  "marksman-gargoyle":Object.freeze({name:"recurringMarksmanGargoyleRaster",keys:Object.freeze(["26", "30"])}),
  "monk-guard":Object.freeze({name:"recurringMonkGuardRaster",keys:Object.freeze(["29", "33"])}),
  "chariot-knight":Object.freeze({name:"recurringChariotKnightRaster",keys:Object.freeze(["34", "37"])}),
 });
 const recurringLandPairs=Object.freeze([[],["troll-executioner"],["troll-executioner","ghoul-trapper"],["ghoul-trapper","drowned-legionary"],["drowned-legionary","marksman-gargoyle"],["marksman-gargoyle","monk-guard"],["monk-guard","chariot-knight"],["chariot-knight"]].map(Object.freeze));
 const recurringKeyPair=new Map(Object.entries(recurringDefs).flatMap(([id,def])=>def.keys.map(key=>[key,id])));
 const recurringAssets=new Map(),recurringPending=new Map(),recurringFetched=new Map(),recurringBroken=new Set();
 function validRecurringPayload(data){
  // Fetched shape alone is insufficient: syntactically valid base64 can
  // carry an invalid palette/run count. Validate just the selected pair,
  // without retaining decoded buffers or touching eager/offline decode cost.
  try{
   for(const [p,r] of data){
    const pal=atob(p),rle=atob(r);let pixels=0;
    if(!pal.length||pal.length%4||pal.length>1024||rle.length%2)return false;
    for(let i=0;i<rle.length;i+=2){
     const n=rle.charCodeAt(i),index=rle.charCodeAt(i+1);
     if(!n||index*4+3>=pal.length)return false;
     pixels+=n;if(pixels>SIZE*SIZE)return false;
    }
    if(pixels!==SIZE*SIZE)return false;
   }
   return true;
  }catch(_){return false;}
 }
 function registerRecurring(id,data,fetched=false){
  if(!Object.prototype.hasOwnProperty.call(recurringDefs,id)||recurringBroken.has(id))return false;
  if(recurringAssets.has(id))return recurringAssets.get(id)===data;
  if(!Array.isArray(data)||data.length!==192||!data.every(f=>Array.isArray(f)&&f.length===2&&f.every(v=>typeof v==="string"&&v.length>0&&/^[A-Za-z0-9+/]+={0,2}$/.test(v)))){recurringBroken.add(id);return false;}
  if(fetched&&!validRecurringPayload(data)){recurringBroken.add(id);return false;}
  recurringAssets.set(id,data);return true;
 }
 function recurringReady(id){return Array.isArray(recurringLandPairs[id])&&recurringLandPairs[id].every(pair=>recurringAssets.has(pair)&&!recurringBroken.has(pair));}
 function recurringBrokenRegion(id){return !!recurringLandPairs[id]?.some(pair=>recurringBroken.has(pair));}
 function recurringScript(url,id){
  return new Promise((resolve,reject)=>{
   if(!url||!document.head){reject(Error("Recurring pack unavailable: "+id));return;}
   const script=document.createElement("script");script.async=true;script.src=url;script.setAttribute?.("data-recurring-pair",id);
   const finish=ok=>{script.remove?.();if(ok)resolve(true);else reject(Error("Recurring pack failed: "+id));};
   script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.appendChild(script);
  });
 }
 function ensureRecurringPair(id){
  if(recurringBroken.has(id))return Promise.reject(Error("Invalid recurring pair; reload "+id));
  if(recurringAssets.has(id))return Promise.resolve(true);
  if(recurringPending.has(id))return recurringPending.get(id);
  const task=(async()=>{
   const def=recurringDefs[id],parts=Array.from(document.querySelectorAll?.('script[type="application/grimborn-recurring"][data-recurring-pair="'+id+'"]')||[]);
   const total=Number(parts[0]?.getAttribute("data-recurring-parts"));
   if(!def||!Number.isInteger(total)||total<1||total>16||parts.length!==total||parts.some((part,i)=>part.getAttribute("data-recurring-part")!==String(i)||part.getAttribute("data-recurring-parts")!==String(total)||part.getAttribute("src")?.split("?")[0]!=="src/boss-raster/"+def.name+"-"+String(i).padStart(3,"0")+".js"))throw Error("Incomplete recurring art manifest: "+id);
   while((recurringFetched.get(id)||0)<total){
    const i=recurringFetched.get(id)||0;await recurringScript(parts[i].getAttribute("src"),id);recurringFetched.set(id,i+1);
   }
   // The registrar is compiled after the classic-script lexical declaration,
   // so even late lexical bindings are explicit and retry never redeclares.
   await recurringScript("src/recurring-region-register.js?v=pair192v1",id);
   if(!recurringAssets.has(id)){recurringBroken.add(id);throw Error("Incomplete recurring art: "+id);}
   return true;
  })().finally(()=>recurringPending.delete(id));
  recurringPending.set(id,task);return task;
 }
 function ensureRecurring(id){
  if(recurringReady(id))return Promise.resolve(true);
  if(!Array.isArray(recurringLandPairs[id])||recurringBrokenRegion(id))return Promise.reject(Error("Recurring land unavailable: "+id));
  return Promise.all(recurringLandPairs[id].map(ensureRecurringPair)).then(()=>{if(!recurringReady(id))throw Error("Incomplete recurring land: "+id);return true;});
 }
 function regionForKey(key){return key==="12"?2:regionKeys.indexOf(key);}
 const finite=(v,d=0)=>Number.isFinite(v)?v:d;
 function pickKey(e){if(!e||!e.big&&!e.trialJudge&&!e.morbiusBoss&&!e.finalGuardian&&!e.miniBoss)return null;
  return e.morbiusBoss?"7":e.trialJudge?"judge":e.finalGuardian&&specs[e.guardianId]?e.guardianId:specs[e.type]?String(e.type):null;}

 // Original generated Ancient Troll of Grotto FINAL Guardian only.
 // 96 independent 112px painted poses, three phases × four directions ×
 // six motion frames plus warning and active equipment gestures.
 // boss-raster:ancientCaveGuardianRaster
 const caveGuardianDecoded=new Map();
 function rasterAncientCaveGuardian(g,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  let img=caveGuardianDecoded.get(slot);
  if(!img){const [pal,encoded]=regionData(1)[slot].map(atob),bytes=new Uint8ClampedArray(SIZE*SIZE*4);let pixel=0;
   for(let p=0;p<encoded.length;p+=2){const n=encoded.charCodeAt(p),color=encoded.charCodeAt(p+1)*4;for(let j=0;j<n;j++,pixel++)for(let k=0;k<4;k++)bytes[pixel*4+k]=pal.charCodeAt(color+k);}
   if(pixel!==SIZE*SIZE)throw new Error("Cave guardian atlas damaged");img=g.createImageData(SIZE,SIZE);img.data.set(bytes);caveGuardianDecoded.set(slot,img);
  }g.putImageData(img,0,0);return true;
 }

 // Original generated Keeper of Ancient Tree FINAL Guardian only.
 // 96 independent 112px painted poses, three phases × four directions ×
 // six motion frames plus warning and active equipment gestures.
 // boss-raster:ancientForestGuardianRaster
 const forestGuardianDecoded=new Map();
 const forestHighReady=()=>regionData(0)?.[0]?.[0]===FOREST_HD_TAG;
 // Source slots are canonical: six movement, warning, strike. Do not retain
 // a duplicate ImageData or six copies of the same warning/strike canvas.
 function forestHighSprite(phase,dir,frame,action){
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(forestHighCache.has(slot)){const old=forestHighCache.get(slot);forestHighCache.delete(slot);forestHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=FOREST_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Forest HD raster decoder unavailable");
  const im=g.createImageData(FOREST_HD_SIZE,FOREST_HD_SIZE),b=atob(regionData(0)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Forest HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Forest HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>FOREST_HD_SIZE*FOREST_HD_SIZE||n+len*4>b.length)throw Error("Forest HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Forest HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);forestHighCache.set(slot,cv);while(forestHighCache.size>FOREST_HD_CAP)forestHighCache.delete(forestHighCache.keys().next().value);return cv;
 }
 const caveHighReady=()=>regionData(1)?.[0]?.[0]===CAVE_HD_TAG;
 function caveHighSprite(phase,dir,frame,action){
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(caveHighCache.has(slot)){const old=caveHighCache.get(slot);caveHighCache.delete(slot);caveHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=CAVE_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Cave HD raster decoder unavailable");
  const im=g.createImageData(CAVE_HD_SIZE,CAVE_HD_SIZE),b=atob(regionData(1)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Cave HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Cave HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>CAVE_HD_SIZE*CAVE_HD_SIZE||n+len*4>b.length)throw Error("Cave HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Cave HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);caveHighCache.set(slot,cv);while(caveHighCache.size>CAVE_HD_CAP)caveHighCache.delete(caveHighCache.keys().next().value);return cv;
 }
 const swampHighReady=()=>regionData(3)?.[0]?.[0]===SWAMP_HD_TAG;
 function swampHighSprite(phase,dir,frame,action){
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(swampHighCache.has(slot)){const old=swampHighCache.get(slot);swampHighCache.delete(slot);swampHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=SWAMP_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Swamp HD raster decoder unavailable");
  const im=g.createImageData(SWAMP_HD_SIZE,SWAMP_HD_SIZE),b=atob(regionData(3)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Swamp HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Swamp HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>SWAMP_HD_SIZE*SWAMP_HD_SIZE||n+len*4>b.length)throw Error("Swamp HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Swamp HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);swampHighCache.set(slot,cv);while(swampHighCache.size>SWAMP_HD_CAP)swampHighCache.delete(swampHighCache.keys().next().value);return cv;
 }
 const villageHighReady=()=>regionData(2)?.[0]?.[0]===VILLAGE_HD_TAG;
 function villageHighSprite(key,phase,dir,frame,action,detached){
  const kind=key==="12"?2:detached?1:0;
  const slot=((kind*3+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(villageHighCache.has(slot)){const old=villageHighCache.get(slot);villageHighCache.delete(slot);villageHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=VILLAGE_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Village HD raster decoder unavailable");
  const im=g.createImageData(VILLAGE_HD_SIZE,VILLAGE_HD_SIZE),b=atob(regionData(2)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Village HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Village HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>VILLAGE_HD_SIZE*VILLAGE_HD_SIZE||n+len*4>b.length)throw Error("Village HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Village HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);villageHighCache.set(slot,cv);while(villageHighCache.size>VILLAGE_HD_CAP)villageHighCache.delete(villageHighCache.keys().next().value);return cv;
 }
 const fortressHighReady=()=>regionData(4)?.[0]?.[0]===FORTRESS_HD_TAG;
 function fortressHighSprite(phase,dir,frame,action){
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(fortressHighCache.has(slot)){const old=fortressHighCache.get(slot);fortressHighCache.delete(slot);fortressHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=FORTRESS_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Fortress HD raster decoder unavailable");
  const im=g.createImageData(FORTRESS_HD_SIZE,FORTRESS_HD_SIZE),b=atob(regionData(4)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Fortress HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Fortress HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>FORTRESS_HD_SIZE*FORTRESS_HD_SIZE||n+len*4>b.length)throw Error("Fortress HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Fortress HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);fortressHighCache.set(slot,cv);while(fortressHighCache.size>FORTRESS_HD_CAP)fortressHighCache.delete(fortressHighCache.keys().next().value);return cv;
 }
 const necropolisHighReady=()=>regionData(6)?.[0]?.[0]===NECROPOLIS_HD_TAG;
 function necropolisHighSprite(phase,dir,frame,action){
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(necropolisHighCache.has(slot)){const old=necropolisHighCache.get(slot);necropolisHighCache.delete(slot);necropolisHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=NECROPOLIS_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Necropolis HD raster decoder unavailable");
  const im=g.createImageData(NECROPOLIS_HD_SIZE,NECROPOLIS_HD_SIZE),b=atob(regionData(6)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Necropolis HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Necropolis HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>NECROPOLIS_HD_SIZE*NECROPOLIS_HD_SIZE||n+len*4>b.length)throw Error("Necropolis HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Necropolis HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);necropolisHighCache.set(slot,cv);while(necropolisHighCache.size>NECROPOLIS_HD_CAP)necropolisHighCache.delete(necropolisHighCache.keys().next().value);return cv;
 }
 const cathedralHighReady=()=>regionData(5)?.[0]?.[0]===CATHEDRAL_HD_TAG;
 function cathedralHighSprite(phase,dir,frame,action){
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(cathedralHighCache.has(slot)){const old=cathedralHighCache.get(slot);cathedralHighCache.delete(slot);cathedralHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=CATHEDRAL_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Cathedral HD raster decoder unavailable");
  const im=g.createImageData(CATHEDRAL_HD_SIZE,CATHEDRAL_HD_SIZE),b=atob(regionData(5)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Cathedral HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Cathedral HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>CATHEDRAL_HD_SIZE*CATHEDRAL_HD_SIZE||n+len*4>b.length)throw Error("Cathedral HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Cathedral HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);cathedralHighCache.set(slot,cv);while(cathedralHighCache.size>CATHEDRAL_HD_CAP)cathedralHighCache.delete(cathedralHighCache.keys().next().value);return cv;
 }
 const abyssHighReady=()=>regionData(7)?.[0]?.[0]===ABYSS_HD_TAG;
 function abyssHighSprite(phase,dir,frame,action){
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(abyssHighCache.has(slot)){const old=abyssHighCache.get(slot);abyssHighCache.delete(slot);abyssHighCache.set(slot,old);return old;}
  const cv=document.createElement("canvas");cv.width=cv.height=ABYSS_HD_SIZE;const g=cv.getContext("2d");
  if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")throw Error("Abyss HD raster decoder unavailable");
  const im=g.createImageData(ABYSS_HD_SIZE,ABYSS_HD_SIZE),b=atob(regionData(7)[slot][1]);let n=0,previousEnd=0;
  if(!b.length)throw Error("Abyss HD raster empty");
  // Little-endian uint16 offset/length followed by exactly length*4 RGBA
  // bytes. Transparent gaps are zero. 224² fits uint16; no lossy palette.
  while(n<b.length){
   if(n+4>b.length)throw Error("Abyss HD raster header damaged");
   const off=b.charCodeAt(n)+256*b.charCodeAt(n+1),len=b.charCodeAt(n+2)+256*b.charCodeAt(n+3);n+=4;
   if(!len||off<previousEnd||off+len>ABYSS_HD_SIZE*ABYSS_HD_SIZE||n+len*4>b.length)throw Error("Abyss HD raster span damaged");
   for(let j=0;j<len*4;j++){const v=b.charCodeAt(n++);if((j&3)===3&&!v)throw Error("Abyss HD raster transparent span");im.data[off*4+j]=v;}
   previousEnd=off+len;
  }
  g.putImageData(im,0,0);abyssHighCache.set(slot,cv);while(abyssHighCache.size>ABYSS_HD_CAP)abyssHighCache.delete(abyssHighCache.keys().next().value);return cv;
 }
 function rasterAncientForestGuardian(g,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const slot=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  let img=forestGuardianDecoded.get(slot);
  if(!img){const [pal,encoded]=regionData(0)[slot].map(atob),bytes=new Uint8ClampedArray(SIZE*SIZE*4);let pixel=0;
   for(let p=0;p<encoded.length;p+=2){const n=encoded.charCodeAt(p),color=encoded.charCodeAt(p+1)*4;for(let j=0;j<n;j++,pixel++)for(let k=0;k<4;k++)bytes[pixel*4+k]=pal.charCodeAt(color+k);}
   if(pixel!==SIZE*SIZE)throw new Error("Forest guardian atlas damaged");img=g.createImageData(SIZE,SIZE);img.data.set(bytes);forestGuardianDecoded.set(slot,img);
  }g.putImageData(img,0,0);return true;
 }

 // Original Blood Village FINAL Guardian and independent type12 hand automaton.
 // 288 raster poses: intact body, capped one-arm body, separate hand,
 // each 3 phases x 4 directions x 6 movement poses + warning/active.
// boss-raster:ancientVillageGuardianRaster
 const villageGuardianDecoded=new Map();
 function rasterAncientVillageGuardian(g,key,phase,dir,frame,action,detached){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const kind=key==="12"?2:detached?1:0;
  const slot=((kind*3+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  let img=villageGuardianDecoded.get(slot);
  if(img){villageGuardianDecoded.delete(slot);villageGuardianDecoded.set(slot,img);}
  else{const [pal,encoded]=regionData(2)[slot].map(atob),bytes=new Uint8ClampedArray(SIZE*SIZE*4);let pixel=0;
   for(let p=0;p<encoded.length;p+=2){const n=encoded.charCodeAt(p),color=encoded.charCodeAt(p+1)*4;for(let j=0;j<n;j++,pixel++)for(let k=0;k<4;k++)bytes[pixel*4+k]=pal.charCodeAt(color+k);}
   if(pixel!==SIZE*SIZE)throw new Error("Village guardian atlas damaged");img=g.createImageData(SIZE,SIZE);img.data.set(bytes);villageGuardianDecoded.set(slot,img);while(villageGuardianDecoded.size>96)villageGuardianDecoded.delete(villageGuardianDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Drowned Patriarch: final-only native raster, 3 phases x 4 directions x 8 poses.
 // boss-raster:ancientSwampGuardianRaster
 const swampGuardianDecoded=new Map();
 function rasterAncientSwampGuardian(g,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=swampGuardianDecoded.get(index);
  if(!img){const [p,r]=regionData(3)[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   swampGuardianDecoded.set(index,img);while(swampGuardianDecoded.size>48)swampGuardianDecoded.delete(swampGuardianDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Ash Marshal: final-only native raster, 3 phases x 4 directions x 8 poses.
 // boss-raster:ancientFortressGuardianRaster
 const fortressGuardianDecoded=new Map();
 function rasterAncientFortressGuardian(g,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=fortressGuardianDecoded.get(index);
  if(!img){const [p,r]=regionData(4)[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   fortressGuardianDecoded.set(index,img);while(fortressGuardianDecoded.size>48)fortressGuardianDecoded.delete(fortressGuardianDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Archbishop of Silence: final-only native raster, 3 phases x 4 directions x 8 poses.
 // boss-raster:ancientCathedralGuardianRaster
 const cathedralGuardianDecoded=new Map();
 function rasterAncientCathedralGuardian(g,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=cathedralGuardianDecoded.get(index);
  if(!img){const [p,r]=regionData(5)[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   cathedralGuardianDecoded.set(index,img);while(cathedralGuardianDecoded.size>48)cathedralGuardianDecoded.delete(cathedralGuardianDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original King of Sarcophagi: final-only native raster, 3 phases x 4 directions x 8 poses.
 // boss-raster:ancientNecropolisGuardianRaster
 const necropolisGuardianDecoded=new Map();
 function rasterAncientNecropolisGuardian(g,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=necropolisGuardianDecoded.get(index);
  if(!img){const [p,r]=regionData(6)[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   necropolisGuardianDecoded.set(index,img);while(necropolisGuardianDecoded.size>48)necropolisGuardianDecoded.delete(necropolisGuardianDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Lord of the Throne of Abyss: final-only native raster, 3 phases x 4 directions x 8 poses.
 // boss-raster:ancientAbyssGuardianRaster
 const abyssGuardianDecoded=new Map();
 function rasterAncientAbyssGuardian(g,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=abyssGuardianDecoded.get(index);
  if(!img){const [p,r]=regionData(7)[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   abyssGuardianDecoded.set(index,img);while(abyssGuardianDecoded.size>48)abyssGuardianDecoded.delete(abyssGuardianDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Bone Marshal & Fallen Marshal: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringMarshalRaster
 const recurringMarshalDecoded=new Map();
 function rasterRecurringMarshal(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="0"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringMarshalDecoded.get(index);
  if(!img){const [p,r]=recurringMarshalRaster[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringMarshalDecoded.set(index,img);while(recurringMarshalDecoded.size>48)recurringMarshalDecoded.delete(recurringMarshalDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Ghost Abbot & Ash Executioner: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringAbbotDemonRaster
 const recurringAbbotDemonDecoded=new Map();
 function rasterRecurringAbbotDemon(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="1"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringAbbotDemonDecoded.get(index);
  if(!img){const [p,r]=recurringAbbotDemonRaster[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringAbbotDemonDecoded.set(index,img);while(recurringAbbotDemonDecoded.size>48)recurringAbbotDemonDecoded.delete(recurringAbbotDemonDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Forest Martyr & Crimson Archer: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringMartyrArcherRaster
 const recurringMartyrArcherDecoded=new Map();
 function rasterRecurringMartyrArcher(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="4"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringMartyrArcherDecoded.get(index);
  if(!img){const [p,r]=recurringMartyrArcherRaster[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringMartyrArcherDecoded.set(index,img);while(recurringMartyrArcherDecoded.size>48)recurringMartyrArcherDecoded.delete(recurringMartyrArcherDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Seal Mage & Acid Colossus: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringMageSlimeRaster
 const recurringMageSlimeDecoded=new Map();
 function rasterRecurringMageSlime(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="6"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringMageSlimeDecoded.get(index);
  if(!img){const [p,r]=recurringMageSlimeRaster[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringMageSlimeDecoded.set(index,img);while(recurringMageSlimeDecoded.size>48)recurringMageSlimeDecoded.delete(recurringMageSlimeDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Stone Troll & Village Executioner: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringTrollExecutionerRaster
 const recurringTrollExecutionerDecoded=new Map();
 function rasterRecurringTrollExecutioner(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="8"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringTrollExecutionerDecoded.get(index);
  if(!img){const [p,r]=recurringAssets.get("troll-executioner")[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringTrollExecutionerDecoded.set(index,img);while(recurringTrollExecutionerDecoded.size>48)recurringTrollExecutionerDecoded.delete(recurringTrollExecutionerDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Hungry Dead & Bog Trapper: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringGhoulTrapperRaster
 const recurringGhoulTrapperDecoded=new Map();
 function rasterRecurringGhoulTrapper(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="11"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringGhoulTrapperDecoded.get(index);
  if(!img){const [p,r]=recurringAssets.get("ghoul-trapper")[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringGhoulTrapperDecoded.set(index,img);while(recurringGhoulTrapperDecoded.size>48)recurringGhoulTrapperDecoded.delete(recurringGhoulTrapperDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Swamp Drowned & Coal Legionary: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringDrownedLegionaryRaster
 const recurringDrownedLegionaryDecoded=new Map();
 function rasterRecurringDrownedLegionary(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="21"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringDrownedLegionaryDecoded.get(index);
  if(!img){const [p,r]=recurringAssets.get("drowned-legionary")[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringDrownedLegionaryDecoded.set(index,img);while(recurringDrownedLegionaryDecoded.size>48)recurringDrownedLegionaryDecoded.delete(recurringDrownedLegionaryDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Siege Marksman & Choir Gargoyle: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringMarksmanGargoyleRaster
 const recurringMarksmanGargoyleDecoded=new Map();
 function rasterRecurringMarksmanGargoyle(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="26"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringMarksmanGargoyleDecoded.get(index);
  if(!img){const [p,r]=recurringAssets.get("marksman-gargoyle")[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringMarksmanGargoyleDecoded.set(index,img);while(recurringMarksmanGargoyleDecoded.size>48)recurringMarksmanGargoyleDecoded.delete(recurringMarksmanGargoyleDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Silent Monk & Sarcophagus Guard: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringMonkGuardRaster
 const recurringMonkGuardDecoded=new Map();
 function rasterRecurringMonkGuard(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="29"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringMonkGuardDecoded.get(index);
  if(!img){const [p,r]=recurringAssets.get("monk-guard")[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringMonkGuardDecoded.set(index,img);while(recurringMonkGuardDecoded.size>48)recurringMonkGuardDecoded.delete(recurringMonkGuardDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Bone Chariot & Abyss Knight: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringChariotKnightRaster
 const recurringChariotKnightDecoded=new Map();
 function rasterRecurringChariotKnight(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="34"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringChariotKnightDecoded.get(index);
  if(!img){const [p,r]=recurringAssets.get("chariot-knight")[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringChariotKnightDecoded.set(index,img);while(recurringChariotKnightDecoded.size>48)recurringChariotKnightDecoded.delete(recurringChariotKnightDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Abyss Eye & Trial Judge: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringEyeJudgeRaster
 const recurringEyeJudgeDecoded=new Map();
 function rasterRecurringEyeJudge(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="38"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringEyeJudgeDecoded.get(index);
  if(!img){const [p,r]=recurringEyeJudgeRaster[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringEyeJudgeDecoded.set(index,img);while(recurringEyeJudgeDecoded.size>48)recurringEyeJudgeDecoded.delete(recurringEyeJudgeDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }

 // Original Morbius & Stone Executioner: recurring-only original rasters, 2 models x 3 phases x 4 directions x 8 poses.
 // boss-raster:recurringMorbiusStoneRaster
 const recurringMorbiusStoneDecoded=new Map();
 function rasterRecurringMorbiusStone(g,key,phase,dir,frame,action){
  if(typeof g.createImageData!=="function"||typeof g.putImageData!=="function"||typeof atob!=="function")return false;
  const index=(((key==="7"?0:3)+phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);let img=recurringMorbiusStoneDecoded.get(index);
  if(!img){const [p,r]=recurringMorbiusStoneRaster[index],pal=atob(p),rle=atob(r);img=g.createImageData(SIZE,SIZE);let pos=0;
   for(let i=0;i<rle.length;i+=2){const n=rle.charCodeAt(i),k=rle.charCodeAt(i+1)*4;for(let j=0;j<n;j++){img.data[pos++]=pal.charCodeAt(k);img.data[pos++]=pal.charCodeAt(k+1);img.data[pos++]=pal.charCodeAt(k+2);img.data[pos++]=pal.charCodeAt(k+3);}}
   recurringMorbiusStoneDecoded.set(index,img);while(recurringMorbiusStoneDecoded.size>48)recurringMorbiusStoneDecoded.delete(recurringMorbiusStoneDecoded.keys().next().value);
  }g.putImageData(img,0,0);return true;
 }
 // Keep this after every authored declaration marker so the reversible
 // monolithic art source works as well as the split browser source.
 for(let id=0;id<regionKeys.length;id++)registerRegion(id,eagerRegionData(id));
 if(typeof recurringTrollExecutionerRaster!=="undefined")registerRecurring("troll-executioner",recurringTrollExecutionerRaster);
 if(typeof recurringGhoulTrapperRaster!=="undefined")registerRecurring("ghoul-trapper",recurringGhoulTrapperRaster);
 if(typeof recurringDrownedLegionaryRaster!=="undefined")registerRecurring("drowned-legionary",recurringDrownedLegionaryRaster);
 if(typeof recurringMarksmanGargoyleRaster!=="undefined")registerRecurring("marksman-gargoyle",recurringMarksmanGargoyleRaster);
 if(typeof recurringMonkGuardRaster!=="undefined")registerRecurring("monk-guard",recurringMonkGuardRaster);
 if(typeof recurringChariotKnightRaster!=="undefined")registerRecurring("chariot-knight",recurringChariotKnightRaster);

 function sprite(key,phase=1,dir=0,frame=0,action=0,detached=false){
  key=String(key);if(!specs[key])return null;const region=regionForKey(key);if(region>=0&&!readyRegion(region))return null;const pair=recurringKeyPair.get(key);if(pair&&(!recurringAssets.has(pair)||recurringBroken.has(pair)))return null;phase=Math.max(1,Math.min(3,phase|0));dir=((dir|0)%4+4)%4;frame=((frame|0)%6+6)%6;action=Math.max(0,Math.min(2,action|0));detached=key==="village"&&!!detached;
  if(key==="forest"&&forestHighReady())return forestHighSprite(phase,dir,frame,action);
  if(key==="cave"&&caveHighReady())return caveHighSprite(phase,dir,frame,action);
  if((key==="village"||key==="12")&&villageHighReady())return villageHighSprite(key,phase,dir,frame,action,detached);
  if(key==="swamp"&&swampHighReady())return swampHighSprite(phase,dir,frame,action);
  if(key==="fortress"&&fortressHighReady())return fortressHighSprite(phase,dir,frame,action);
  if(key==="cathedral"&&cathedralHighReady())return cathedralHighSprite(phase,dir,frame,action);
  if(key==="necropolis"&&necropolisHighReady())return necropolisHighSprite(phase,dir,frame,action);
  if(key==="abyss"&&abyssHighReady())return abyssHighSprite(phase,dir,frame,action);
  if((key==="26"||key==="30"||key==="33"||key==="34"||key==="37"||key==="38")&&typeof RecurringMarksmanGargoyleHD!=="undefined"&&RecurringMarksmanGargoyleHD.ready(key))return RecurringMarksmanGargoyleHD.sprite(key,phase,dir,frame,action);
  if(key==="11"&&typeof HungryCorpseArt!=="undefined")return HungryCorpseArt.sprite(phase,dir,frame,action);
  const tag=[key,phase,dir,frame,action,detached?1:0].join(":");if(cache.has(tag)){const cv=cache.get(tag);cache.delete(tag);cache.set(tag,cv);return cv;}
  const cv=document.createElement("canvas");cv.width=cv.height=SIZE;const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  if((key==="7"||key==="13")&&rasterRecurringMorbiusStone(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="38"||key==="judge")&&rasterRecurringEyeJudge(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="34"||key==="37")&&rasterRecurringChariotKnight(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="29"||key==="33")&&rasterRecurringMonkGuard(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="26"||key==="30")&&rasterRecurringMarksmanGargoyle(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="21"||key==="25")&&rasterRecurringDrownedLegionary(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="11"||key==="22")&&rasterRecurringGhoulTrapper(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="8"||key==="10")&&rasterRecurringTrollExecutioner(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="6"||key==="9")&&rasterRecurringMageSlime(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="4"||key==="5")&&rasterRecurringMartyrArcher(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="1"||key==="2")&&rasterRecurringAbbotDemon(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="0"||key==="3")&&rasterRecurringMarshal(g,key,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if(key==="abyss"&&rasterAncientAbyssGuardian(g,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if(key==="necropolis"&&rasterAncientNecropolisGuardian(g,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if(key==="cathedral"&&rasterAncientCathedralGuardian(g,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if(key==="fortress"&&rasterAncientFortressGuardian(g,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if(key==="swamp"&&rasterAncientSwampGuardian(g,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if((key==="village"||key==="12")&&rasterAncientVillageGuardian(g,key,phase,dir,frame,action,detached)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if(key==="forest"&&rasterAncientForestGuardian(g,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  if(key==="cave"&&rasterAncientCaveGuardian(g,phase,dir,frame,action)){cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;}
  const [name,kind,base,mid,light,magic,weapon,crown]=specs[key],side=dir===1||dir===3,back=dir===2,step=gait[frame],flap=flights[frame],wind=action===1,att=action===2,big=Number.isNaN(Number(key)),air=["wraith","vampire","demon","eye","bishop"].includes(kind),cx=side?2:0;
  g.save();g.translate(56,106);if(dir===3)g.scale(-1,1);
  function path(ps){g.beginPath();g.moveTo(ps[0][0],ps[0][1]);for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1]);g.closePath();}
  function P(ps,col,edge=INK,w=1.5){path(ps);g.fillStyle=col;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=w;g.lineJoin="round";g.stroke();}}
  function L(ps,col,w=1.2){g.beginPath();g.moveTo(ps[0][0],ps[0][1]);for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1]);g.strokeStyle=col;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.stroke();}
  function E(x,y,rx,ry,col,edge=null,rot=0){g.beginPath();g.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),rot,0,Math.PI*2);g.fillStyle=col;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1.3;g.stroke();}}
  function gem(x,y,r,col=magic){P([[x,y-r],[x+r*.7,y],[x,y+r],[x-r*.7,y]],col,INK,1);P([[x,y-r*.8],[x+r*.5,y],[x,y+r*.25]],light,null);L([[x,y-r*.6],[x-r*.38,y]],"#fff2df",.65);}
  function plate(ps,shade=mid){P(ps,shade);const a=ps[0],b=ps[1],z=ps.at(-1),mx=ps.reduce((s,p)=>s+p[0],0)/ps.length,my=ps.reduce((s,p)=>s+p[1],0)/ps.length;
   P([a,b,[mx,my]],light,null);P([z,[mx,my],ps[Math.floor(ps.length/2)]],base,null);L([a,b],light,1.05);E(mx,my,1.15,1.15,base);E(mx-.3,my-.3,.5,.5,light);}
  function tendon(ps,w,col=mid){L(ps,INK,w+2.6);L(ps,col,w);L(ps.map(([x,y])=>[x-.8,y-.75]),light,Math.max(.9,w*.2));}
  function scratch(x,y,sgn=1){L([[x,y],[x+sgn*3,y+1],[x+sgn*2,y+5]],INK,.9);L([[x+sgn*.5,y-.5],[x+sgn*3.4,y+.6]],light,.65);}
  function rune(x,y,h=4){L([[x-h*.65,y],[x,y-h*.65],[x+h*.65,y],[x,y+h*.65],[x-h*.65,y]],magic,.9);L([[x,y-h*.8],[x,y+h*.8]],light,.55);}
  function halo(y=-83,r=15,glass=false){
   E(cx,y,r,Math.max(3,r*.93),"#252532",mid);E(cx,y,r-2.6,Math.max(3,r*.78),base,magic);
   for(let j=0;j<phase*2+4;j++){const a=j*Math.PI*2/(phase*2+4),x=cx+Math.cos(a)*(r+2),yy=y+Math.sin(a)*(r+1);
    gem(x,yy,glass?3.5:2.5,j%2?magic:mid);}
  }
  function wings(feather=false){
   const open=kind==="vampire"?phase===3:true;if(!open)return;
   for(const s of [-1,1]){const spread=side?(s>0?.69:.9):1,fl=flap*(side&&s>0?.7:1)+(wind?-4:att?6:0),root=cx+s*8,tip=cx+s*(44*spread);
    if(feather){const q=[[root,-69],[cx+s*20,-88+fl],[tip,-96+fl],[tip+s*2,-70+fl],[cx+s*29,-48+fl],[cx+s*20,-32+fl],[root,-39]];
     P(q,base);for(let j=0;j<6;j++){const xx=cx+s*(13+j*5*spread),yy=-72+fl*.7-j*3*(spread*.5);
      P([[root+s*(j*.65),-64],[xx,yy],[xx+s*6,yy+12],[xx+s*3,yy+30],[root+s*(j*.5),-45]],j%2?mid:light,base,.9);
      L([[root,-62],[xx,yy+8],[xx+s*1,yy+24]],base,.9);}}
    else{P([[root,-63],[cx+s*23*spread,-80+fl],[tip,-92+fl],[tip+s*1,-64+fl],[cx+s*33*spread,-63+fl],[cx+s*28*spread,-42+fl],[cx+s*17*spread,-51+fl],[cx+s*13,-30],[root,-36]],base);
     P([[root,-60],[cx+s*23*spread,-77+fl],[tip-s*2,-88+fl],[cx+s*37*spread,-66+fl],[cx+s*30*spread,-57+fl],[cx+s*24*spread,-48+fl],[cx+s*14,-42]],mid,INK,.8);
     for(const [x,y] of [[tip,-91+fl],[cx+s*28*spread,-42+fl],[cx+s*13,-30]]){tendon([[root,-61],[cx+s*19*spread,-69+fl*.45],[x,y]],2,mid);}
     if(phase>1)L([[root,-56],[cx+s*19*spread,-60+fl],[cx+s*31*spread,-65+fl]],magic,1.15);}
   }
  }
  function cloak(w=21,long=false){
   const k=step*.65+(air?flap*.7:0),hem=long?-7:-25,a=-69;
   const ps=[[cx-w+3,a],[cx+w-3,a],[cx+w+2,-52],[cx+w+9+k,hem-4],[cx+w-2,hem-8],[cx+6,hem+k*.7],[cx-4,hem-7],[cx-w-6+k,hem-1],[cx-w-3,-48]];
   P(ps,base);P([[cx-w+6,a+2],[cx+w-6,a+2],[cx+w-1,-50],[cx+w-3+k,hem-9],[cx+5,hem-11],[cx-9,hem-10],[cx-w+2+k,hem-7]],mid,null);
   for(let j=0;j<5;j++){const x=cx-w+8+j*(w*2-15)/4;P([[x,a+5],[x+3,a+7],[x+k+3,hem-10],[x+k-2,hem-2]],j%2?base:mid,null);}
   L([[cx-w+3,a+2],[cx-w+1,-53],[cx-w-4+k,hem-4]],light,1.35);L([[cx+w-3,a+2],[cx+w+1,-50],[cx+w+6+k,hem-7]],mid,1.4);
   if(back){P([[cx-12,-62],[cx+12,-62],[cx+9,-42],[cx,-34],[cx-9,-42]],base,light,.8);rune(cx,-48,7);}
   if(phase>1){for(let j=0;j<5;j++){const x=cx-w+7+j*(w*2-14)/4;L([[x+step*.3,hem-15],[x+1,hem-7]],magic,.85);}}
  }
  function legs(w=15,skin=false,bone=false){
   for(const s of [-1,1]){
    let stride=s*step,hip=cx+s*w*.56,kn=side?hip+s*stride*.7:hip+s*2,knee=-18+stride*.3,footX=kn+(side?stride*.55:0),footY=-4-Math.max(0,stride)*.35;
    tendon([[hip,-33],[kn,knee],[footX,footY-3]],bone?5:skin?9:10,skin?mid:base);
    if(bone){E(kn,knee,3.8,3.2,light,INK);L([[hip,-29],[kn,knee-2]],light,1.6);L([[kn,knee+2],[footX,footY-3]],mid,2.1);}
    else if(!skin){plate([[kn-5,knee-4],[kn+4,knee-5],[kn+6,knee+1],[kn+1,knee+5],[kn-5,knee+2]]);plate([[kn-3,knee+3],[kn+3,knee+3],[footX+4,footY-1],[footX-4,footY-1]]);}
    else {L([[hip-2,-30],[kn-3,knee]],base,2);scratch(kn,knee);}
    P([[footX-5,footY-5],[footX+4,footY-4],[footX+(side?9:5),footY+1],[footX-5,footY+1]],mid);L([[footX-4,footY-3],[footX+4,footY-2]],light,1);
   }
  }
  function torso(w=18,mode="armor"){
   const cw=side?w*.76:w,y=wind?-65:att?-60:-63;
   const ps=[[cx-cw,y+5],[cx-cw+5,y-4],[cx+cw-5,y-4],[cx+cw,y+6],[cx+cw*.6,-35],[cx+5,-30],[cx-5,-30],[cx-cw*.6,-35]];
   P(ps,base);P([[cx-cw+4,y+4],[cx-cw+6,y-2],[cx+cw-6,y-2],[cx+cw-3,y+5],[cx+cw*.48,-36],[cx-5,-35]],mid,null);
   if(mode==="bone"){for(let j=0;j<5;j++){const yy=y+9+j*5,bw=cw-4-j*.85;L([[cx-bw,yy-2],[cx-2,yy+2],[cx+bw,yy-2]],light,2.2);L([[cx-bw,yy],[cx,yy+3],[cx+bw,yy]],base,.75);}L([[cx,y+4],[cx,-35]],light,2.1);}
   else if(mode==="flesh"){for(let j=0;j<3;j++){const yy=y+11+j*7;P([[cx-cw*.65,yy-4],[cx-3,yy],[cx+cw*.55,yy-4],[cx+cw*.32,yy+1],[cx,yy+3],[cx-cw*.6,yy]],base,null);L([[cx-cw*.6,yy-3],[cx-3,yy],[cx+cw*.45,yy-3]],light,1.2);}L([[cx+5,y+9],[cx+2,-45],[cx+6,-37]],INK,1.2);}
   else if(mode==="stone"){for(let j=0;j<4;j++){const x=cx-cw+4+(j%2)*(cw-5),yy=y+6+Math.floor(j/2)*15;plate([[x,yy],[x+cw-5,yy-2],[x+cw-4,yy+11],[x+2,yy+13]],mid);}}
   else if(mode==="robe"){for(let j=0;j<3;j++){const xx=cx-9+j*9;L([[xx,y+4],[xx+step*.13,-38]],j===1?light:base,2.2);}L([[cx-cw+4,y+2],[cx-4,-35]],light,1.05);L([[cx+cw-4,y+2],[cx+4,-35]],light,1.05);}
   else {plate([[cx-cw+4,y+4],[cx-3,y-1],[cx-2,-47],[cx-cw+6,-43]]);plate([[cx+3,y-1],[cx+cw-4,y+4],[cx+cw-6,-43],[cx+3,-47]]);
    for(let i=0;i<3;i++){const yy=-47+i*4;P([[cx-cw+5+i*2,yy],[cx,yy+3],[cx+cw-5-i*2,yy],[cx+cw-7-i*2,yy+4],[cx,yy+6],[cx-cw+7+i*2,yy+4]],i%2?base:mid,INK,.6);L([[cx-cw+7+i*2,yy],[cx,yy+3],[cx+cw-7-i*2,yy]],light,.8);}}
   P([[cx-cw*.67,-38],[cx+cw*.67,-38],[cx+cw*.62,-33],[cx-cw*.62,-33]],base,INK,.8);gem(cx,-35,3.1,phase>1?magic:mid);
   if(back){L([[cx,y+4],[cx,-38]],base,3);for(let i=0;i<3;i++)E(cx,-47+i*5,1.6,1.2,light);P([[cx-8,y+5],[cx+8,y+5],[cx+6,y+17],[cx-6,y+17]],base,light,.8);rune(cx,y+10,4);}
   else {gem(cx+(side?5:0),y+13,phase>1?6:4,magic);if(phase===3){L([[cx-5,y+18],[cx-9,-43],[cx-4,-39]],magic,1.6);L([[cx+6,y+16],[cx+10,-45],[cx+7,-40]],magic,1.45);}}
  }
  function arm(s,w=18,mode="armor",gone=false){
   const sw=side?(s===-1?.75:.9):1,x=cx+s*w*sw,y=-59,ext=wind?-8:att?9:s*step*.7,yHand=y+18+ext,hx=x+s*(att?12:6)+(side?step*s*.35:0),elbow=[x+s*5,y+10+ext*.35];
   if(gone){P([[x-5,y-4],[x+5,y-3],[x+5,y+7],[x-3,y+9]],base);E(x+s*3,y+5,4,5,mid,INK);E(x+s*6,y+5,2.5,3.2,light,base);return [hx,yHand];}
   const thick=mode==="flesh"?10:mode==="stone"?12:mode==="bone"?5:mode==="robe"?9:8;
   tendon([[x,y],elbow,[hx,yHand]],thick,mode==="bone"?mid:base);
   if(mode==="armor"||mode==="stone"){
    const spike=phase>=2?phase*2:0;plate([[x-8,y-4],[x-4,y-8-spike],[x+4,y-8],[x+8,y-3],[x+7,y+6],[x,y+9],[x-7,y+5]]);
    plate([[elbow[0]-4,elbow[1]-3],[elbow[0]+4,elbow[1]-2],[hx+4,yHand-4],[hx-4,yHand-4]],mid);scratch(x-2,y-2,s);
   }else if(mode==="robe"){P([[x-5,y-3],[x+6,y-2],[elbow[0]+6,elbow[1]],[hx+6,yHand+1],[hx-6,yHand+2],[elbow[0]-4,elbow[1]]],base);L([[x-3,y-2],[elbow[0]-3,elbow[1]],[hx-4,yHand]],light,1.2);}
   else {L([[x-2,y],[elbow[0]-2,elbow[1]],[hx-2,yHand-3]],light,1.4);if(phase>1&&mode==="flesh")scratch(elbow[0],elbow[1]-3,s);}
   E(hx,yHand,mode==="stone"?7:5,mode==="stone"?6:4.7,mid,INK);for(let j=0;j<3;j++)L([[hx-3+j*3,yHand],[hx-3+j*3,yHand+3]],base,1);
   if((kind==="ghoul"||kind==="demon"||kind==="vampire")&&weapon==="claw")for(let j=0;j<3;j++){const xx=hx-4+j*4;P([[xx,yHand+1],[xx+2,yHand+1],[xx+s*3,yHand+8+phase]],light,base,.7);}
   return [hx,yHand];
  }
  function head(form="helm"){
   const hx=cx+(side?2:0),hy=wind?-79:att?-75:-78,w=side?8.8:11;
   const skull=form==="skull"||form==="corpse",face=form==="vampire"||form==="corpse"||form==="brute";
   if(crown==="mitre"||crown==="crystal"||crown==="bonecrown"||crown==="diadem"||crown==="pharaoh"||crown==="furnace") halo(hy-5,crown==="pharaoh"?14:phase>1?15:11,crown==="crystal");
   P([[hx-w,hy+2],[hx-w-1,hy-8],[hx-5,hy-15],[hx+5,hy-15],[hx+w,hy-8],[hx+w+1,hy+5],[hx+4,hy+10],[hx-4,hy+10]],base);
   if(form==="hood"){P([[hx-w+1,hy-3],[hx-3,hy-15],[hx+5,hy-14],[hx+w-1,hy-3],[hx+5,hy-7],[hx-4,hy-7]],mid,null);L([[hx-w+1,hy-3],[hx-3,hy-14],[hx+4,hy-13]],light,1.3);}
   else {P([[hx-w+1,hy-7],[hx-4,hy-13],[hx+4,hy-13],[hx+w-1,hy-7],[hx+w-1,hy],[hx+4,hy+7],[hx-4,hy+7],[hx-w+2,hy]],mid,null);P([[hx-w+2,hy-7],[hx-4,hy-12],[hx-1,hy-7],[hx-w+3,hy-4]],light,null);}
   if(back){L([[hx,hy-12],[hx,hy+7]],base,2);L([[hx-7,hy-7],[hx-3,hy+6]],light,1);L([[hx+7,hy-7],[hx+3,hy+6]],mid,1.2);}
   else if(form==="helm"){
    P([[hx-w+2,hy-4],[hx+w-1,hy-4],[hx+w-2,hy+2],[hx+2,hy+4],[hx-w+3,hy+2]],INK,null);L([[hx-w+3,hy-2],[hx+w-2,hy-2]],magic,1.4);
    P([[hx-1,hy-8],[hx+2,hy-8],[hx+2,hy+7],[hx-1,hy+7]],light,base,.7);for(let i=0;i<3;i++)L([[hx-5+i*3,hy+3],[hx-5+i*3,hy+6]],base,1);
   }else{
    const fc=face||skull?light:"#282733";
    if(side){P([[hx-2,hy-6],[hx+6,hy-6],[hx+9,hy-2],[hx+12,hy+1],[hx+8,hy+3],[hx+7,hy+7],[hx+2,hy+9],[hx-3,hy+4]],fc,base,.8);P([[hx+2,hy-3],[hx+7,hy-3],[hx+8,hy],[hx+2,hy]],INK,null);L([[hx+5,hy-1],[hx+7,hy-1]],magic,1.4);L([[hx+3,hy+5],[hx+8,hy+5]],base,1.1);}
    else{P([[hx-7,hy-6],[hx+7,hy-6],[hx+8,hy],[hx+5,hy+7],[hx-5,hy+7],[hx-8,hy]],fc,base,.7);
     P([[hx-7,hy-2],[hx-2,hy-3],[hx-2,hy+1],[hx-6,hy+2]],INK,null);P([[hx+2,hy-3],[hx+7,hy-2],[hx+6,hy+2],[hx+2,hy+1]],INK,null);L([[hx-5,hy],[hx-3,hy]],magic,1.6);L([[hx+3,hy],[hx+5,hy]],magic,1.6);
     P([[hx-1,hy],[hx+1,hy],[hx+2,hy+3],[hx-2,hy+3]],base,null);L([[hx-4,hy+5],[hx+4,hy+5]],INK,1.4);if(skull)for(let j=-1;j<2;j++)L([[hx+j*2,hy+4],[hx+j*2,hy+7]],base,.8);}
    if(form==="vampire"){P([[hx-w+1,hy-5],[hx-4,hy-13],[hx+5,hy-13],[hx+w-1,hy-6],[hx+1,hy-8],[hx-2,hy-4],[hx-5,hy-8]],"#292431",null);L([[hx+(side?7:-3),hy+5],[hx+(side?7:-3),hy+8]],"#f9e4ca",1.3);}
   }
   if(crown==="horn"){for(const s of [-1,1]){tendon([[hx+s*7,hy-8],[hx+s*(13+phase),hy-13],[hx+s*(16+phase),hy-20+phase*.6]],3.5,mid);L([[hx+s*12,hy-12],[hx+s*(16+phase),hy-16]],light,1);}}
   else if(crown==="antler"||crown==="moss"){for(const s of [-1,1]){const pts=[[hx+s*7,hy-7],[hx+s*14,hy-17],[hx+s*(23+phase),hy-25]];tendon(pts,3.5,mid);tendon([[hx+s*13,hy-16],[hx+s*14,hy-24],[hx+s*18,hy-29]],2,mid);if(phase>1)tendon([[hx+s*18,hy-20],[hx+s*28,hy-21]],2,light);}}
   else if(crown==="bonecrown"||crown==="diadem"||crown==="furnace"){P([[hx-10,hy-10],[hx-11,hy-17],[hx-5,hy-14],[hx,hy-19-phase],[hx+5,hy-14],[hx+11,hy-17],[hx+10,hy-10]],mid,base,1);L([[hx-9,hy-10],[hx+9,hy-10]],light,1.2);gem(hx,hy-13,2.4,magic);}
   else if(crown==="pharaoh"){P([[hx-8,hy-12],[hx+8,hy-12],[hx+15,hy+2],[hx+8,hy+7],[hx+4,hy-5],[hx-4,hy-5],[hx-8,hy+7],[hx-15,hy+2]],mid,base,.9);for(let i=0;i<4;i++){L([[hx-8,hy-7+i*3],[hx-12,hy-3+i*2]],light,1);L([[hx+8,hy-7+i*3],[hx+12,hy-3+i*2]],light,1);}gem(hx,hy-12,3,magic);}
   else if(crown==="mitre"){P([[hx-11,hy-9],[hx-8,hy-17],[hx,hy-26],[hx+8,hy-17],[hx+11,hy-9]],mid);P([[hx-5,hy-13],[hx,hy-24],[hx+5,hy-13],[hx,hy-10]],base,light,.8);rune(hx,hy-15,4);}
   else if(crown==="crystal"){for(let j=0;j<phase+2;j++){const x=hx-9+j*18/(phase+1),h=5+(j%2)*4+phase;P([[x-3,hy-9],[x-2,hy-9-h],[x+1,hy-12-h],[x+3,hy-11],[x,hy-7]],magic,base,.8);L([[x-1,hy-10],[x,hy-10-h]],light,.9);}}
  }
  function weaponDraw(w,hx,hy){
   if(w==="none"||w==="claw")return;const sg=1,angle=wind?-1.03:att?.65:side?-.17:.27;
   g.save();g.translate(hx,hy);g.rotate(angle);if(back)g.rotate(-.25);
   // Long weapons lean over the shoulder, rather than clipping the atlas edge.
   if(["cleaver","halberd","axe","maul"].includes(w))g.scale(.86,.95);
   if(w==="shield"){
    P([[-13,-18],[0,-23],[13,-16],[12,2],[5,11],[0,16],[-8,10],[-13,0]],base);
    plate([[-10,-15],[0,-19],[10,-14],[9,0],[0,12],[-9,0]],mid);P([[-7,-11],[0,-15],[7,-11],[7,-1],[0,7],[-7,-1]],base,mid,1);rune(0,-4,6);for(const x of [-10,10])E(x,-10,1.2,1.2,light);
   }else if(w==="bow"||w==="crossbow"){
    L([[-3,-28],[4,-23],[9,-14],[11,-4],[8,7],[1,19],[-5,24]],INK,5);L([[-3,-28],[4,-23],[9,-14],[11,-4],[8,7],[1,19],[-5,24]],mid,3.2);L([[-2,-27],[-7,wind?1:-3],[-5,24]],light,1.05);
    if(w==="crossbow"){tendon([[-13,4],[18,-8]],6,base);plate([[-10,-1],[8,-13],[17,-10],[3,4]]);L([[-10,1],[9,-10]],light,1.5);}
    if(action){L([[-6,0],[18,-6]],light,1.4);P([[19,-6],[13,-8],[14,-3]],magic,base,.6);}
   }else if(w==="lantern"){
    tendon([[0,-12],[4,-5],[2,4]],1.8,mid);P([[-7,4],[11,4],[9,23],[-5,23]],base);P([[-4,7],[8,7],[6,20],[-2,20]],magic,light,.9);L([[0,5],[0,23]],INK,1.5);L([[-6,13],[9,13]],mid,1.1);P([[-8,4],[2,-3],[11,4]],mid);L([[-5,25],[8,25]],light,1.3);
   }else if(w==="book"){plate([[-14,-8],[0,-13],[12,-8],[12,4],[0,9],[-14,4]],mid);L([[0,-12],[0,8]],base,1.8);rune(-6,-2,3);rune(6,-2,3);}
   else if(w==="banner"){tendon([[0,25],[0,-46]],3.1,mid);P([[0,-45],[24,-41],[20,-26],[26,-20],[0,-23]],base,light,1);rune(11,-34,5);}
   else {
    tendon([[0,22],[0,-34]],w==="greatsword"?5:3.3,mid);L([[-2,10],[2,12],[-2,15],[2,17]],base,.9);
    if(w==="staff"){P([[-9,-33],[-6,-45],[0,-50],[6,-45],[9,-33],[0,-26]],base);gem(0,-38,8,magic);L([[-6,-31],[0,-26],[6,-31]],light,1.1);}
    else if(w==="maul"){plate([[-14,-35],[9,-39],[15,-32],[14,-23],[-13,-20],[-16,-26]],mid);L([[-10,-31],[10,-34]],light,1.5);rune(1,-29,4);}
    else if(w==="greatsword"){P([[-5,-10],[-7,-40],[0,-54],[7,-40],[5,-10]],mid);P([[0,-52],[1,-10],[5,-12],[5,-40]],light,null);L([[0,-49],[0,-11]],magic,1);tendon([[-10,-10],[10,-10]],3,mid);}
    else if(w==="scythe"||w==="hook"){P([[0,-37],[9,-40],[24,-33],[27,-24],[17,-28],[6,-31],[0,-28]],mid);P([[0,-37],[9,-40],[24,-33],[26,-25],[17,-30],[7,-35]],light,null);}
    else {const wide=w==="cleaver"?15:w==="halberd"?12:18;P([[-3,-29],[1,-42],[wide,-48],[wide+2,-30],[wide-3,-21],[1,-24]],mid);P([[wide,-48],[wide+2,-30],[wide-3,-21],[wide-5,-31],[wide-4,-44]],light,null);L([[3,-36],[wide-3,-40]],base,1.5);if(phase>1)rune(wide*.45,-31,3);}
   }g.restore();
  }
  function bodyHumanoid(){
   const mode=kind==="bone"?"bone":["brute","demon","corpse","ghoul"].includes(kind)?kind==="brute"?"stone":"flesh":["wraith","vampire","bishop","ranger"].includes(kind)?"robe":"armor";
   const w=kind==="brute"?25:kind==="corpse"?22:kind==="demon"?19:kind==="ghoul"?12:kind==="wraith"?16:kind==="bishop"?18:kind==="ranger"?16:18;
   if(kind==="demon"||kind==="vampire")wings(false);if(kind==="bishop")wings(true);
   // Final Guardians have independently authored silhouettes: the Crystal
   // King has a fractured mountain mantle; the swamp patriarch drags reeds;
   // the necropolis king is wrapped in a sarcophagus-shaped pharaonic shell.
   if(key==="cave"){
    for(const s of [-1,1])for(let j=0;j<4;j++){const x=cx+s*(17+j*6),y=-61-j*4+step*.17,h=16+(j%3)*6+phase*2;
     P([[x-s*4,y+11],[x-s*3,y-h*.45],[x+s*1,y-h],[x+s*7,y-h*.38],[x+s*9,y+8]],base,INK,1.5);
     P([[x+s*1,y-h],[x+s*5,y-h*.34],[x+s*6,y+5]],magic,mid,.9);L([[x+s*1,y-h],[x+s*1,y+5]],light,1.25);}
   }
   if(key==="swamp"){
    for(const s of [-1,1])for(let j=0;j<5;j++){const x=cx+s*(17+j*4),y=-66+(j%2)*6,tail=-18+j*2+flap*.6;
     tendon([[cx+s*13,-69],[x,y],[x+s*(4+j*.7),tail]],3.5,base);L([[x,y+3],[x+s*2,tail-3]],mid,1.2);
     if(j%2===0)E(x+s*2,y+7,3.8,5.5,magic,base);}
    if(phase===3)for(let s of [-1,1])tendon([[cx+s*19,-51],[cx+s*33,-41],[cx+s*42,-27]],7,mid);
   }
   if(key==="necropolis"){
    P([[cx-23,-76],[cx+23,-76],[cx+29,-51],[cx+20,-19],[cx+12,-4],[cx-12,-4],[cx-20,-19],[cx-29,-51]],base,INK,2);
    P([[cx-20,-72],[cx+20,-72],[cx+24,-52],[cx+17,-22],[cx+8,-10],[cx-8,-10],[cx-17,-22],[cx-24,-52]],mid,light,1.3);
    for(let i=0;i<5;i++){const y=-65+i*10;L([[cx-22+i*1.6,y],[cx-13+i*.5,y+5],[cx+13-i*.5,y+5],[cx+22-i*1.6,y]],base,2.4);L([[cx-20+i*1.5,y-2],[cx-12,y+2]],light,1);}
    if(phase>1)for(let s of [-1,1])gem(cx+s*24,-55,5,magic);
   }
   if(key==="fortress"){
    for(let s of [-1,1]){P([[cx+s*13,-67],[cx+s*23,-79],[cx+s*37,-78],[cx+s*39,-42],[cx+s*31,-30],[cx+s*23,-41]],base,INK,1.8);
     P([[cx+s*24,-75],[cx+s*34,-74],[cx+s*35,-47],[cx+s*25,-50]],mid,base,1);
     for(let j=0;j<4;j++)L([[cx+s*27,-71+j*5],[cx+s*33,-68+j*5]],j<phase?magic:base,1.4);
     L([[cx+s*37,-76],[cx+s*38,-44]],light,1.25);}
   }

   if(!["brute","corpse","ghoul","demon","bone"].includes(kind))cloak(w+2,air||kind==="ranger");
   if(!air)legs(w,mode==="flesh",mode==="bone");
   else if(kind==="demon"){for(const s of [-1,1]){const x=cx+s*7;tendon([[x,-34],[x+s*2,-19+Math.abs(flap)*.35],[x+s*5,-15]],4,mid);P([[x+s*5,-16],[x+s*8,-16],[x+s*5,-10]],light,base,.7);}}
   const gone=key==="village"&&detached;
   const left=arm(-1,w,mode,false);if(weapon==="shield")weaponDraw("shield",...left);
   torso(w,mode);
   const form=kind==="bone"?"skull":kind==="corpse"||kind==="ghoul"?"corpse":kind==="vampire"?"vampire":kind==="brute"||kind==="demon"?"brute":mode==="robe"?"hood":"helm";
   head(form);const right=arm(1,w,mode,gone);
   if(!gone&&weapon!=="shield")weaponDraw(weapon,...right);
   if(weapon==="shield"&&phase===3)weaponDraw("greatsword",...right);
   if(kind==="brute"||kind==="corpse"){for(let j=0;j<4;j++){const x=cx-w+5+j*(w*2-10)/3,y=-54+(j%2)*4;scratch(x,y,j%2?1:-1);}}
   if(key==="fortress"){for(let j=0;j<phase+3;j++){const x=-13+j*26/(phase+2),y=-51+(j%2)*7;L([[x-3,y-5],[x,y],[x-2,y+7]],magic,1.3);}}
   if(key==="cave"&&!back){E(cx+(side?5:0),-49,8+phase,11+phase,base,mid);gem(cx+(side?5:0),-49,6+phase,magic);for(let s of [-1,1])L([[cx+s*5,-49],[cx+s*12,-42],[cx+s*17,-45]],magic,1.5);}
   if(key==="village"){for(let s of [-1,1])if(!(gone&&s===1)){P([[cx+s*17,-61],[cx+s*26,-58],[cx+s*24,-47],[cx+s*18,-48]],mid);L([[cx+s*20,-58],[cx+s*23,-49]],light,1.6);}
    if(phase>1&&!back)for(let j=0;j<4;j++)L([[cx-7+j*4,-56],[cx-6+j*4,-49],[cx-8+j*4,-44]],magic,1.05);}
   if(key==="cathedral"){for(let s of [-1,1]){P([[cx+s*18,-57],[cx+s*26,-57],[cx+s*28,-46],[cx+s*24,-43],[cx+s*15,-44]],mid);gem(cx+s*22,-51,4,magic);L([[cx+s*18,-57],[cx+s*26,-57]],light,1);}}
   if(key==="necropolis"&&!back){for(let j=0;j<5;j++){const x=cx-10+j*5;gem(x,-53,2.5,j%2?light:magic);}L([[cx-13,-57],[cx,-49],[cx+13,-57]],light,1.4);}

   if(key==="swamp"||crown==="moss"){for(let j=0;j<6;j++){const x=cx-19+j*7;L([[x,-58],[x-2,-48],[x+2,-42]],j%2?mid:magic,1.4);}}
   if(phase>=2&&!back){for(let i=0;i<phase;i++){gem(cx-w+7+i*(w*2-14)/Math.max(1,phase-1),-33,2.1,magic);}}
  }
  function tree(){
   const w=side?18:23,yy=-62;
   for(const s of [-1,1]){let x=s*13,k=s*step;for(let j=0;j<3;j++)tendon([[s*8,-34],[x,-12],[x+s*(7+j*5),-4+j%2-k*.35]],j===0?8:4,mid);}
   function bark(ps){P(ps,base);const [a,b]=ps;L([a,b],light,1.5);}
   for(const s of [-1,1]){const x=s*w+cx,z=wind?-8:att?12:-2;
    tendon([[x,yy],[x+s*9,-45+z],[x+s*13,-25+z]],13,base);
    tendon([[x,-58],[x+s*11,-73],[x+s*16,-88]],4,mid);
    for(let j=0;j<4;j++)tendon([[x+s*13,-25+z],[x+s*(10+j*4),-12+z+j%2*4]],3.5,mid);
    if(phase>1)L([[x,-56],[x+s*8,-43+z],[x+s*11,-33+z]],magic,1.5);}
   P([[cx-w,-44],[cx-w-2,-66],[cx-10,-79],[cx+7,-81],[cx+w,-68],[cx+w,-44],[cx+12,-15],[cx-11,-15]],base);
   for(let i=0;i<5;i++){const x=cx-w+5+i*(w*2-10)/4;const d=phase===3?i%2*3:0; bark([[x-3,-70+i%2*4],[x+4,-75],[x+7,-57],[x+4,-44],[x+7,-25],[x+1,-18],[x-3,-35],[x-6,-51]]); L([[x,-68],[x+2,-52],[x,-36],[x+1,-24]],mid,3+d*.15);scratch(x,-49);}
   if(back){tendon([[cx,-74],[cx-3,-56],[cx+1,-19]],7,mid);for(let i=0;i<4;i++)E(cx+(i%2?6:-7),-63+i*11,3,4,base,mid);}
   else {E(cx+(side?6:0),-48,9+phase*2,13+phase*2,INK,mid);gem(cx+(side?6:0),-48,7+phase*2,magic);
    for(let j=0;j<4;j++){const a=-65+j*8;L([[cx-15,a],[cx-7,a+4],[cx-3,a+1]],light,2);L([[cx+15,a],[cx+7,a+4],[cx+3,a+1]],light,2);}}
   for(const s of [-1,1]){tendon([[cx+s*7,-75],[cx+s*16,-83],[cx+s*25,-100]],5,mid);tendon([[cx+s*17,-83],[cx+s*32,-87],[cx+s*39,-98]],3,mid);tendon([[cx+s*20,-88],[cx+s*21,-103]],2.1,light);if(phase>1)tendon([[cx+s*8,-78],[cx+s*3,-98]],3,mid);}
   P([[cx-11,-76],[cx-9,-84],[cx,-89],[cx+9,-84],[cx+12,-75],[cx+5,-68],[cx-5,-68]],mid);if(!back){L([[cx-8,-79],[cx-3,-77]],magic,2.3);L([[cx+3,-77],[cx+8,-79]],magic,2.3);L([[cx-5,-72],[cx,-69],[cx+5,-72]],INK,1.4);}
  }
  function amorphous(){
   if(kind==="eye"){
    const y=-52+flap*.6,r=key==="abyss"?27:20;
    for(let j=0;j<8;j++){const a=j*Math.PI/4,b=a+step*.04,s=(j%2?1:-1);const xx=cx+Math.cos(a)*r*.75,yy=y+Math.sin(a)*r*.75;
     const bx=cx+Math.cos(b)*(r+9+phase*2),by=y+Math.sin(b)*(r+7+phase);
     tendon([[xx,yy],[bx,by],[bx+Math.cos(b+s*.7)*9,by+Math.sin(b+s*.7)*10]],phase===3?5:3,mid);
     if(phase>1)gem(bx,by,2.8,magic);}
    E(cx,y,r+3,r*.82+3,base,INK);E(cx,y,r,r*.75,mid,base);for(let j=0;j<6;j++){const a=j*Math.PI/3;gem(cx+Math.cos(a)*(r*.86),y+Math.sin(a)*r*.69,3.5,magic);}
    if(back){E(cx,y,r*.61,r*.51,base,light);for(let j=0;j<3;j++)rune(cx+(j-1)*9,y,3);}
    else {const ix=cx+(side?8:0);P([[cx-r+3,y],[cx-r*.5,y-9],[ix,y-13],[cx+r*.62,y-8],[cx+r-3,y],[cx+r*.56,y+8],[ix,y+13],[cx-r*.55,y+9]],light,INK,1);
     E(ix,y,wind?7:9,wind?10:12,magic,base);E(ix+(side?2:0),y,2.8,9,INK);E(ix-3,y-6,2.2,2.2,"#fff4e8");}
    if(key==="abyss"){halo(y-28,19,true);for(let s of [-1,1]){P([[cx+s*12,y+4],[cx+s*24,y+12],[cx+s*22,y+34],[cx+s*11,y+42],[cx+s*6,y+30]],base,mid);L([[cx+s*12,y+5],[cx+s*19,y+18],[cx+s*12,y+38]],magic,1.6);}}
   }else if(kind==="hand"){
    E(cx,-38,16,24,base,INK);P([[cx-11,-54],[cx+9,-58],[cx+14,-44],[cx+12,-26],[cx,-19],[cx-14,-31]],mid);
    for(let j=0;j<4;j++){const x=cx-15+j*10,y=-3+((j%2?1:-1)*step*.5);tendon([[x,-32],[x+(j-1.5)*2,-17],[x+(j-1.5)*3,y]],6,mid);E(x+(j-1.5)*3,y,3.5,4,light,base);}
    tendon([[cx+13,-39],[cx+26,-30],[cx+29,-17+step]],7,mid);E(cx+29,-17+step,3,4,light,base);P([[cx-8,-58],[cx+8,-58],[cx+5,-65],[cx-4,-65]],base);gem(cx,-56,3+phase,magic);if(phase>1)for(let j=0;j<phase;j++)L([[cx-7+j*6,-52],[cx-5+j*6,-43],[cx-8+j*6,-30]],magic,1.3);
   }else if(kind==="scarab"){
    const y=-34+Math.abs(step)*.65,r=19+phase*2;
    for(let s of [-1,1])for(let i=0;i<4;i++){const x=cx+s*r*.5,yy=y-15+i*10,k=(i%2?1:-1)*step;tendon([[x,yy],[cx+s*(r+7+i),yy-8+k],[cx+s*(r+13+i),yy+8+k]],4.5,mid);}
    E(cx,y,r,23,base,INK);E(cx-2,y-3,r*.85,20,mid,INK);L([[cx,y-22],[cx,y+19]],light,2);for(let j=0;j<5;j++){const yy=y-17+j*7;L([[cx-r+5,yy],[cx,yy-2],[cx+r-5,yy]],base,1.4);}
    E(cx+(side?4:0),y-23,9+phase,10,base,mid);if(!back){for(let s of [-1,1]){gem(cx+s*4,y-25,2.4,magic);P([[cx+s*5,y-28],[cx+s*11,y-34],[cx+s*10,y-21]],light,base,.8);}}
   }else if(kind==="chariot"){
    for(const s of [-1,1]){const x=cx+s*27;E(x,-12,16,15,base,INK);E(x,-12,11,11,mid,light);for(let j=0;j<4;j++){const a=j*Math.PI/2+frame*.55;L([[x,-12],[x+Math.cos(a)*10,-12+Math.sin(a)*10]],base,2.2);}E(x,-12,3,3,light,base);}
    P([[cx-28,-17],[cx+28,-17],[cx+22,-39],[cx-20,-39]],mid);L([[cx-23,-35],[cx+24,-35]],light,2);
    torso(12,"bone");head("skull");const h=arm(1,13,"bone");weaponDraw("halberd",...h);
   }else if(kind==="fungus"){
    E(cx,-24,18,22,base,INK);P([[cx-11,-12],[cx-12,-46],[cx+11,-46],[cx+12,-12],[cx+4,-6],[cx-5,-6]],mid);for(let s of [-1,1])tendon([[cx+s*8,-42],[cx+s*21,-26],[cx+s*25,-11]],6,mid);
    E(cx,-54+step*.25,36,19+phase*2,base,INK);E(cx-3,-57+step*.25,31,16+phase,mid,base);for(let i=0;i<9;i++){let x=cx-25+i*6,y=-58+(i%3)*6;E(x,y,2.5+(i%3),2.3,light,base);}if(!back){gem(cx-4,-43,3,magic);gem(cx+5,-43,3,magic);}
   }else { // slime and toad, low squat silhouettes; phase visibly raises spined mantle
    const toad=kind==="toad",y=-25+Math.abs(step)*.55+(wind?4:att?-5:0),spread=toad?30:34,sh=toad?33:39;
    for(let s of [-1,1]){E(cx+s*22,y+13,13,9,base,INK);if(toad)tendon([[cx+s*13,y+1],[cx+s*27,y+9],[cx+s*33,-5+step*s*.3]],8,mid);}
    P([[cx-spread,-3],[cx-spread+4,y],[cx-24,y-17],[cx-10,y-sh],[cx+12,y-sh+2],[cx+25,y-17],[cx+spread,y],[cx+spread-4,-3],[cx,-1]],base);
    E(cx-3,y-9,spread-5,sh*.58,mid,INK);E(cx-9,y-20,spread*.53,sh*.28,light,mid);E(cx+(side?8:0),y+5,10+phase,14,base,mid);
    for(let j=0;j<phase*2+3;j++){const x=cx-spread+8+j*(spread*2-16)/(phase*2+2),yy=y-8+(j%3)*8;E(x,yy,2.7+j%2,3,magic,base);E(x-.6,yy-.7,1,1,light);}
    if(!back){const rr=side?[cx+8]:[cx-10,cx+10];for(let x of rr){E(x,y-11,6,6,base,light);E(x,y-11,3,4,magic,INK);}L([[cx-11,y+5],[cx,y+8],[cx+11,y+5]],INK,2.5);}
    if(phase>1)for(let s of [-1,1])for(let j=0;j<phase;j++){const x=cx+s*(8+j*9);P([[x-4,y-sh+8],[x,y-sh-6-j%2*4],[x+4,y-sh+8]],magic,base,.9);}
   }
  }
  if(kind==="tree")tree();else if(["hand","eye","scarab","chariot","fungus","slime","toad"].includes(kind))amorphous();else bodyHumanoid();
  // Phase scars and crown silhouette change have visible geometry rather than hue only.
  if(phase===3&&kind!=="tree"&&kind!=="slime"&&kind!=="toad"&&kind!=="hand"){for(let s of [-1,1]){let x=cx+s*25,y=-65+flap*.26;P([[x-2,y+5],[x+s*7,y-8],[x+s*5,y+7]],magic,base,1);}}
  g.restore();cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;
 }
 const cardinal=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?dx>=0?1:3:dy>=0?0:2;
 function pose(e,key){
  const old=poses.get(e),dx=e.x-(old?.x??e.x),dy=e.y-(old?.y??e.y),d=Math.hypot(dx,dy),kind=specs[key][1],air=["wraith","vampire","demon","eye","bishop"].includes(kind);
  const basicArrow=e.type===5&&!e.morbiusBoss&&!(e.warn>0)&&!(e.specialActive>0)&&e.shootWarn>0,
  basicRelease=e.type===5&&!e.morbiusBoss&&!(e.warn>0)&&!(e.specialActive>0)&&e.attackKind==="ranged"&&e.attackAnim>0;
  const warning=e.morbiusBoss?e.mWarn>0:e.warn>0||e.nightWarn>0||basicArrow||e.feastState==="warn"||e.sealGateState==="warn"||e.recurringShiftState==="warn"||e.recurringPressureState==="warn"||e.distinctTurnState==="warn"||e.siegeShellState==="warn"||e.cryptTurnState==="warn",active=e.morbiusBoss?e.mAnim>0||e.mMove>0:e.specialActive>0||e.attackAnim>0||e.nightActive>0;
  let dir=old?.dir??cardinal(p.x-e.x,p.y-e.y),gaitAt=old?.gait||0;if(d>.025){dir=cardinal(dx,dy);gaitAt=(gaitAt+Math.min(28,d))%36;}
  const j=e.specialKind==="guardianAbyssJudgment"?e.abyssJudgment:null;
  const angle=e.morbiusBoss?e.mDashAngle:basicArrow?Math.atan2(e.shotTY-e.y,e.shotTX-e.x):basicRelease?Math.atan2(e.attackTY-e.y,e.attackTX-e.x):
   j&&e.specialActive>0&&j.echo&&e.specialElapsed>=j.duration*.56?j.angle+j.side*Math.PI/2:e.specialAngle;
  // An accepted body contact has its own recorded target. A previous
  // special's locked angle must not turn this new attack away from the hit.
  const contact=!e.morbiusBoss&&!warning&&!(e.specialActive>0)&&e.attackKind==="contact"&&e.attackAnim>0&&Number.isFinite(e.attackTX)&&Number.isFinite(e.attackTY);
  if(contact){const cx=e.attackTX-e.x,cy=e.attackTY-e.y;if(Math.hypot(cx,cy)>.025)dir=cardinal(cx,cy);}
  else if((warning||active)&&Number.isFinite(angle))dir=cardinal(Math.cos(angle),Math.sin(angle));
  const frame=e.frozen>0?0:air?Math.floor(anim*(kind==="demon"||kind==="bishop"||kind==="vampire"&&e.phase===3?9:5))%6:d>.025?Math.floor(gaitAt/6)%6:0;
  const q={x:e.x,y:e.y,dir,gait:gaitAt,frame,action:warning?1:active?2:0,air};poses.set(e,q);return q;
 }
 function sizeFor(e){const key=pickKey(e),phase=e.phase||1;return e.finalGuardian?key==="forest"?125:key==="abyss"||key==="cathedral"?137:116:e.morbiusBoss?phase===3?110:92:e.type===12?75:e.trialJudge?107:e.miniBoss?92:e.type>=21?106:96;}
 function labelHeight(e){return pickKey(e)?Math.ceil(sizeFor(e)*106/SIZE)+8:0;}
 function draw(e,x,y){
  const key=pickKey(e);if(!key)return false;const phase=e.phase||1,q=pose(e,key),frame=globalThis.gameSettings?.graphics==="low"?Math.floor(q.frame/2)*2:q.frame,stuckClub=key==="8"&&phase===2&&e.bossKind==="mapRecurring"&&e.recurringShiftState==="stuck"&&typeof RecurringShiftArt!=="undefined",pressureForm=phase===2&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!e.morbiusBoss&&typeof RecurringPressureArt!=="undefined"&&((key==="1"&&e.bossKind==="martyr"&&e.recurringPressureForm==="abbot")||(key==="9"&&e.bossKind==="mapRecurring"&&e.recurringPressureForm==="acid")||(key==="10"&&e.bossKind==="mapRecurring"&&e.recurringPressureForm==="executioner"))?e.recurringPressureForm:null,raw=pressureForm?RecurringPressureArt.get(pressureForm,q.dir):stuckClub?RecurringShiftArt.troll(q.dir):sprite(key,phase,q.dir,frame,q.action,!!e.armDetached);
  const cryptForm=typeof CryptRecurringTurns!=="undefined"?CryptRecurringTurns.visualForm(e):null,armorForm=key==="37"&&typeof RecurringLateTurns!=="undefined"&&RecurringLateTurns.armorVisual(e)&&typeof RecurringMarksmanGargoyleHD!=="undefined"&&RecurringMarksmanGargoyleHD.phaseReady(370,phase),v=armorForm?RecurringMarksmanGargoyleHD.sprite(370,phase,q.dir,frame,q.action):cryptForm==="wheel"&&key==="34"&&RecurringMarksmanGargoyleHD.phaseReady(340,phase)?RecurringMarksmanGargoyleHD.sprite(340,phase,q.dir,frame,q.action):cryptForm?CryptRecurringTurns.formSprite(raw,cryptForm,q.dir):raw;
  if(!v)return true; // impossible during a ready run; never substitute an old body
  const size=sizeFor(e);
  c.save();const a=Number.isFinite(c.globalAlpha)?c.globalAlpha:1;c.globalAlpha=a*.74;c.fillStyle="#151217";c.beginPath();c.ellipse(x,y+1,size*.21,size*.073,0,0,Math.PI*2);c.fill();
  c.globalAlpha=e.type===1&&e.hit>0?a*.77:a;const bob=(q.air?4+Math.sin(anim*4+q.dir*.5)*2:Math.abs(gait[q.frame])*.24)+(e.gargoyleLift||0);c.imageSmoothingEnabled=globalThis.gameSettings?.graphics!=="low";c.drawImage(v,Math.round(x-size*.5),Math.round(y-size*106/SIZE-bob),size,size);c.restore();
  // Record only actual drawn visuals, separate from public pose() lookups.
  const submerged=typeof SwampPatriarch!=="undefined"&&SwampPatriarch.submerged(e);
  renderedPoses.set(e,{key,phase,dir:q.dir,frame,action:q.action,armDetached:!!e.armDetached,size,bob,submerged:!!submerged,...(stuckClub?{stuckClub:true}:{}),...(pressureForm?{pressureForm}:{}),...(cryptForm?{cryptForm}:{}),...(armorForm?{armorForm:true}:{})});
  return true;
 }
 // The record is scalar-only; no canvas or entity retained by the corpse.
 function deathSnapshot(e){const q=renderedPoses.get(e);return q?{...q}:null;}
 function spriteForSnapshot(q){if(q?.cryptForm==="wheel"&&q.key==="34"&&RecurringMarksmanGargoyleHD.phaseReady(340,q.phase))return RecurringMarksmanGargoyleHD.sprite(340,q.phase,q.dir,q.frame,q.action);if(q?.armorForm&&q.key==="37"&&typeof RecurringMarksmanGargoyleHD!=="undefined"&&RecurringMarksmanGargoyleHD.phaseReady(370,q.phase))return RecurringMarksmanGargoyleHD.sprite(370,q.phase,q.dir,q.frame,q.action);const v=q&&specs[q.key]?q.pressureForm&&typeof RecurringPressureArt!=="undefined"?RecurringPressureArt.get(q.pressureForm,q.dir):q.stuckClub&&typeof RecurringShiftArt!=="undefined"?RecurringShiftArt.troll(q.dir):sprite(q.key,q.phase,q.dir,q.frame,q.action,q.armDetached):null;return q?.cryptForm&&typeof CryptRecurringTurns!=="undefined"?CryptRecurringTurns.formSprite(v,q.cryptForm,q.dir):v;}
 // Convex opaque hull is cached with each actual raster, so a toppled
 // grounded boss never sinks or hangs above its visible contact plane.
 const deathHulls=new WeakMap();
 function opaqueHull(cv){
  let b=deathHulls.get(cv);if(b)return b;
  // Native pixel coordinates are converted to the canonical 112 units.
  // This preserves the old death/contact plane for both source densities.
  const w=cv.width||SIZE,h=cv.height||SIZE,nx=SIZE/w,ny=SIZE/h,g=cv.getContext("2d"),im=g.getImageData?.(0,0,w,h),d=im?.data;let edge=[],y1=0;
  if(d?.length===w*h*4)for(let y=0;y<h;y++){let l=w,r=0;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>16){l=Math.min(l,x);r=Math.max(r,x+1);}if(r>l){y1=Math.max(y1,(y+1)*ny);edge.push([l*nx,y*ny],[l*nx,(y+1)*ny],[r*nx,y*ny],[r*nx,(y+1)*ny]);}}
  if(!edge.length){edge=[[0,0],[0,SIZE],[SIZE,0],[SIZE,SIZE]];y1=SIZE;}
  edge.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=points=>{const out=[];for(const p of points){while(out.length>=2&&cross(out[out.length-2],out[out.length-1],p)<=0)out.pop();out.push(p);}return out;};
  b={bottom:y1,points:half(edge).slice(0,-1).concat(half(edge.slice().reverse()).slice(0,-1))};deathHulls.set(cv,b);return b;
 }
 function smoothDeath(a,b,t){const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v);}
 function anchoredBody(v,size,base,dx,angle,sx,sy,opacity,lift=0){
  if(opacity<=0)return;const b=opaqueHull(v),scale=size/SIZE,px=SIZE/2,py=b.bottom,sin=Math.sin(angle),cos=Math.cos(angle);
  let ymax=-Infinity;for(const [x,y] of b.points)ymax=Math.max(ymax,(x-px)*scale*sx*sin+(y-py)*scale*sy*cos);
  c.save();c.globalAlpha*=opacity;c.translate(dx,base-ymax-lift);c.rotate(angle);c.scale(sx,sy);c.drawImage(v,-size/2,-py*scale,size,size);c.restore();
 }
 function death(s,t,x,y){
  const key=pickKey(s);if(!key)return false;const region=regionForKey(key);if(region>=0&&!readyRegion(region))return true;
  const q=s.bossVisual,actual=spriteForSnapshot(q),kind=specs[key][1],air=["wraith","vampire","demon","eye","bishop"].includes(kind),v=actual||sprite(key,s.phase||1,0,0,0,!!s.armDetached),size=actual?q.size:s.finalGuardian?112:87,bob=actual?q.bob:0,
   dir=actual&&q.dir===3?-1:1,base=-size*106/SIZE-bob+opaqueHull(v).bottom*size/SIZE,
   k=Math.max(0,Math.min(1,t)),fall=smoothDeath(.08,.70,k),fade=1-smoothDeath(.64,1,k);
  c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(1-t)*3);c.imageSmoothingEnabled=globalThis.gameSettings?.graphics!=="low";
  if(actual&&q.submerged){
   // A submerged Patriarch dies in the same existing waterline clip; its
   // remaining head/shoulders sink beneath it instead of popping to shore.
   c.save();c.beginPath();c.rect(-74,-57,148,59);c.clip();const offset=57+fall*16;
   c.globalAlpha*=fade;c.drawImage(v,Math.round(x-size*.5)-x,Math.round(y+offset-size*106/SIZE-bob)-y,size,size);c.restore();
  }else if(actual&&k===0){
   c.drawImage(v,Math.round(x-size*.5)-x,Math.round(y-size*106/SIZE-bob)-y,size,size);
  }else if(!actual){
   // Never-rendered boss uses the prior idle fallback and its old timing.
   if(t<.86){c.save();c.translate((air?3:12)*t,air?-22*t:6*t);c.rotate(air?t*.19:t*1.14);c.scale(1+Math.min(.2,t*.2),Math.max(.09,1-t*(air?.48:.93)));c.drawImage(v,-size/2,-size*106/SIZE,size,size);c.restore();}
  }else if(k<1){
   if(kind==="hand"){ // Detached hand curls inward without enlarging or re-growing an arm.
    anchoredBody(v,size,base,dir*fall*4,dir*fall*.27,1-.28*fall,1-.62*fall,fade);
   }else if(kind==="eye"){ // Throne/eye closes inward, rather than a humanoid topple.
    const tuck=smoothDeath(.1,.75,k);anchoredBody(v,size,base,0,0,1-.56*tuck,1-.48*tuck,fade,10*tuck);
   }else if(kind==="vampire"||kind==="demon"){ // Living wings drop before dissolving, not rising away like mist.
    anchoredBody(v,size,base,dir*fall*9,dir*fall*.84,1-.19*fall,1-.35*fall,fade,-bob*fall);
   }else if(air){ // Spirits ascend and thin out; bishops never spin through the floor.
    anchoredBody(v,size,base,dir*fall*3,Math.sin(k*3.1)*.10,1-.58*fall,1+.12*fall,fade,fall*size*.24);
   }else if(kind==="tree"){ // Rooted tree buckles and settles at its trunk.
    anchoredBody(v,size,base,dir*fall*5,dir*fall*.46,1+.05*fall,1-.53*fall,fade);
   }else if(kind==="slime"||kind==="toad"){ // Soft material spreads before contracting.
    const shrink=smoothDeath(.45,.88,k);anchoredBody(v,size,base,0,0,1+.19*fall-.50*shrink,1-.65*fall,fade);
   }else if(kind==="scarab"){anchoredBody(v,size,base,dir*fall*6,dir*Math.PI*fall,1-.35*fall,1-.25*fall,fade);
   }else{ // Heavy body loses support and falls, remaining ground-anchored.
    anchoredBody(v,size,base,dir*fall*12,dir*fall*1.4,1-.10*fall,1-.17*fall,fade);}
  }
  c.fillStyle=specs[key][4];for(let j=0;j<5;j++){const a=j*2.399,rr=t*(12+j*4);c.fillRect(Math.cos(a)*rr-1,Math.sin(a)*rr*.3-20*Math.sin(Math.PI*t),2,3);}c.restore();return true;
 }
 return Object.freeze({profiles,sprite,draw,death,deathSnapshot,spriteForSnapshot,pose,pickKey,labelHeight,readyRegion,brokenRegion,ensureRegion,registerRegion,recurringReady,recurringBrokenRegion,ensureRecurring,registerRecurring,cacheSize:()=>cache.size,MAX_CACHE:CAP,SIZE,sourceSize:key=>(String(key)==="26"||String(key)==="30"||String(key)==="33"||String(key)==="34"||String(key)==="37"||String(key)==="38")&&typeof RecurringMarksmanGargoyleHD!=="undefined"&&RecurringMarksmanGargoyleHD.ready(key)?192:String(key)==="forest"&&forestHighReady()?FOREST_HD_SIZE:String(key)==="cave"&&caveHighReady()?CAVE_HD_SIZE:(String(key)==="village"||String(key)==="12")&&villageHighReady()?VILLAGE_HD_SIZE:String(key)==="swamp"&&swampHighReady()?SWAMP_HD_SIZE:String(key)==="fortress"&&fortressHighReady()?FORTRESS_HD_SIZE:String(key)==="necropolis"&&necropolisHighReady()?NECROPOLIS_HD_SIZE:String(key)==="cathedral"&&cathedralHighReady()?CATHEDRAL_HD_SIZE:String(key)==="abyss"&&abyssHighReady()?ABYSS_HD_SIZE:SIZE,forestHighCacheSize:()=>forestHighCache.size,FOREST_HD_CAP,caveHighCacheSize:()=>caveHighCache.size,CAVE_HD_CAP,villageHighCacheSize:()=>villageHighCache.size,VILLAGE_HD_CAP,swampHighCacheSize:()=>swampHighCache.size,SWAMP_HD_CAP,fortressHighCacheSize:()=>fortressHighCache.size,FORTRESS_HD_CAP,necropolisHighCacheSize:()=>necropolisHighCache.size,NECROPOLIS_HD_CAP,cathedralHighCacheSize:()=>cathedralHighCache.size,CATHEDRAL_HD_CAP,abyssHighCacheSize:()=>abyssHighCache.size,ABYSS_HD_CAP});
})();
