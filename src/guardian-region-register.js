// Compiled after the selected immutable classic-script atlas has loaded.
// No graphics transformations, no run mutations, no network on portable.
(()=>{
 "use strict";
 const id=Number(document.currentScript?.getAttribute("data-region-id"));
 let data;
 try{switch(id){
  case 0:data=typeof ancientForestGuardianRaster==="undefined"?undefined:ancientForestGuardianRaster;break;
  case 1:data=typeof ancientCaveGuardianRaster==="undefined"?undefined:ancientCaveGuardianRaster;break;
  case 2:data=typeof ancientVillageGuardianRaster==="undefined"?undefined:ancientVillageGuardianRaster;break;
  case 3:data=typeof ancientSwampGuardianRaster==="undefined"?undefined:ancientSwampGuardianRaster;break;
  case 4:data=typeof ancientFortressGuardianRaster==="undefined"?undefined:ancientFortressGuardianRaster;break;
  case 5:data=typeof ancientCathedralGuardianRaster==="undefined"?undefined:ancientCathedralGuardianRaster;break;
  case 6:data=typeof ancientNecropolisGuardianRaster==="undefined"?undefined:ancientNecropolisGuardianRaster;break;
  case 7:data=typeof ancientAbyssGuardianRaster==="undefined"?undefined:ancientAbyssGuardianRaster;break;
 }}catch{data=null;}
 BossArtV2.registerRegion(id,data);
})();
