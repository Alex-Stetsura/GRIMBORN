// Late lexical binding of an exact shared recurring boss pack.
(()=>{
 const id=document.currentScript?.getAttribute("data-recurring-pair");
 switch(id){
  case "troll-executioner":BossArtV2.registerRecurring(id,typeof recurringTrollExecutionerRaster!=="undefined"?recurringTrollExecutionerRaster:undefined,true);break;
  case "ghoul-trapper":BossArtV2.registerRecurring(id,typeof recurringGhoulTrapperRaster!=="undefined"?recurringGhoulTrapperRaster:undefined,true);break;
  case "drowned-legionary":BossArtV2.registerRecurring(id,typeof recurringDrownedLegionaryRaster!=="undefined"?recurringDrownedLegionaryRaster:undefined,true);break;
  case "marksman-gargoyle":BossArtV2.registerRecurring(id,typeof recurringMarksmanGargoyleRaster!=="undefined"?recurringMarksmanGargoyleRaster:undefined,true);break;
  case "monk-guard":BossArtV2.registerRecurring(id,typeof recurringMonkGuardRaster!=="undefined"?recurringMonkGuardRaster:undefined,true);break;
  case "chariot-knight":BossArtV2.registerRecurring(id,typeof recurringChariotKnightRaster!=="undefined"?recurringChariotKnightRaster:undefined,true);break;
 }
})();
