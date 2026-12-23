// Original, hand-drawn SVG silhouettes. No external fonts/images, no requests.
// One immutable set of tiles reused by upgrades, hero cards and the arsenal.
const MenuIcons=(()=>{
 const weapon={
 fire:['#e78447','<path fill="#9e3736" d="M4 23 5 15 13 13 12 6 19 9 23 3 26 12 29 18 26 27 16 30 8 28Z"/><path fill="#f3a252" d="m9 23 3-8 5-2 2 4 4-7 3 9-3 6-7 3Z"/><path fill="#ffe2a0" d="m15 24 2-7 5 3-2 5Z"/>'],
 bolt:['#91dbe7','<path fill="#4267a1" d="M18 2 4 18 14 19 8 30 27 13 18 12 25 3Z"/><path fill="#bbf5ff" d="M18 4 7 17 17 16 12 25 24 14 15 14 22 4Z"/><path stroke="#79aaca" d="M5 7 2 13m26 7-5 5" fill="none"/>'],
 blades:['#b8b6c8','<path fill="#aeb4bb" d="M6 5q16-2 19 10L18 9 11 11 7 19 2 13Z"/><path fill="#c6ced1" d="M26 27Q10 29 7 17l7 6 7-2 4-8 5 6Z"/><path fill="#c3a36a" d="m14 13 5 1-1 5-5-1Z"/>'],
 multi:['#d9b677','<g stroke="#c09a65" stroke-width="2.5"><path d="M5 26 26 5M3 19 17 5M12 29 27 14"/></g><g fill="#e1dfc4"><path d="m20 5 8-2-2 8-2-4Z"/><path d="m11 5 8-2-2 8-2-4Z"/><path d="m21 14 8-2-2 8-2-4Z"/></g>'],
 spear:['#d6c6a9','<path stroke="#9e7047" stroke-width="4" d="M4 29 22 11"/><path fill="#a8aeb6" d="M18 12 21 5 30 2 27 11 20 15Z"/><path fill="#e5e3d1" d="m22 11 6-7-2 7-6 3Z"/><path stroke="#f0c276" stroke-width="2" d="m17 16 4 4"/>'],
 poison:['#9cc65c','<path fill="#5a673b" d="M11 4h10v4l-3 4v3l7 8v5l-5 2H9l-3-3v-4l7-9v-2l-3-4Z"/><path fill="#a5cb51" d="m10 22 7-5 6 6v3l-4 2h-9Z"/><path fill="#dbeaa5" d="M12 5h8v3h-8Z"/><circle fill="#edf8a7" cx="15" cy="24" r="2"/><circle fill="#9abc55" cx="26" cy="13" r="2"/>'],
 ice:['#8ccfe9','<path fill="#3c7ba8" d="m15 2 7 8 6 1-2 10-11 9-8-6-4-10Z"/><path fill="#9be6ef" d="m15 3 3 12-10 5-4-6Z"/><path fill="#e1fcff" d="m15 3 7 7-4 5Z"/><path fill="#6599c6" d="m18 15 8 5-11 9Z"/><path fill="#b9f4f4" d="m8 20 10-5-3 14Z"/>'],
 gust:['#9cc9bb','<path stroke="#506e78" stroke-width="5" d="M3 10h19q8 0 4 6M2 18h16q8 0 4 8M7 25h5" fill="none"/><path stroke="#bce6dd" stroke-width="2.5" d="M2 9h20q8 0 4 6M2 17h16q8 0 4 8M7 24h5" fill="none"/>'],
 dragon:['#ac8fbc','<path fill="#5a496b" d="m3 5 10 5 3 7 4-8 9-5-3 13-7 3 3 7-6 3-9-3 4-8-7-3Z"/><path fill="#c0aabe" d="m15 11 4 2 4 8-4 5h-6l-3-5Z"/><path fill="#ffb773" d="m19 17 3 1-2 2Z"/><path fill="#8f75ad" d="m12 20-8-6L3 5l10 5Zm8 0 6-4 3-12-9 5Z"/>'],
 chakram:['#b9bfce','<path fill="#858999" fill-rule="evenodd" d="M16 2 26 6 30 16 25 26 16 30 6 26 2 16 6 6Zm0 7-5 3-2 4 3 5 4 2 5-3 2-4-3-5Z"/><path fill="#e8e4d7" d="m16 2 10 4 4 10-7-6-7-1-8 3 1-5Z"/><path fill="#ae90d4" d="m26 22 2 2-6 5-6 1 4-7Z"/>'],
 runeMine:['#bd9bd9','<path fill="#625078" d="m16 3 11 5 3 11-7 9-14 1-7-10 4-11Z"/><path fill="#9875b9" d="m16 6 11 10-11 10L5 16Z"/><path fill="#291e38" d="m16 10 7 6-7 6-7-6Z"/><path stroke="#f3ccff" stroke-width="2" d="m16 9 0 12m-5-9 10 8m0-8-10 8" fill="none"/>'],
 hammer:['#d0b882','<path stroke="#8d6948" stroke-width="5" d="M5 29 20 14"/><path fill="#a6a4a4" d="M12 5 18 2 30 13 24 20Z"/><path fill="#e8d39e" d="M12 5 18 2 22 5 16 10Z"/><path fill="#665f66" d="m16 10 6-5 6 6-7 6Z"/>'],
 vortex:['#a693d3','<path fill="#655098" d="M16 2 27 8 30 17 24 26 13 29 4 23 2 13 8 6 22 7 25 16 18 23 10 21 8 15 13 11 19 13 19 17 15 18 14 15 12 17 15 20 21 18 21 12 16 8 8 10 5 18 12 25 23 24 28 17 24 8Z"/><path stroke="#cfbbfc" stroke-width="1.5" d="M3 13 8 6 22 7 25 16 18 23 10 21 8 15 13 11 19 13" fill="none"/>'],
 boneShield:['#d0c8af','<path fill="#6d615e" d="m4 6 12-4 12 4-2 16-10 8L6 22Z"/><path fill="#c7bca2" d="m7 8 9-3 9 3-2 12-7 6-7-6Z"/><path fill="#342b35" d="m10 12 4-2v5h-4Zm8-2 4 2v3h-4Zm-4 8h4v4h-4Z"/><path stroke="#eee3c5" d="M8 9 16 6 24 9M9 22l7 5 7-5" fill="none"/>'],
 voidBeam:['#c5a6ed','<path fill="#513b74" d="m2 25 7-8 11-8 8-7 2 8-7 8-13 9Z"/><path fill="#b592f1" d="m3 24 25-22-5 13-11 11Z"/><path fill="#f6dbff" d="m10 20 17-16-9 15Z"/><path stroke="#9f75cd" d="M3 9l8-5m13 24 6-6" fill="none"/>']
 };
 const passive={
 strength:['#d6ae77','<path fill="#b39a70" d="m5 17 7-4 3-7 4 1 1 5 5 1 3 7-5 7H11l-5-4Z"/><path fill="#f2d6a0" d="m7 18 7-3 2-7 2 6 6 1 2 5-5 3H12Z"/>'],
 heart:['#e98b83','<path fill="#a74450" d="M16 29 4 18 2 10 7 5 13 5 16 9 20 5 26 5 30 11 27 19Z"/><path fill="#f5a6a2" d="m6 11 4-3 5 4-4 3-1 5Z"/>'],
 magnet:['#b9b3dd','<path fill="none" stroke="#ad805c" stroke-width="7" d="M7 7v12q9 14 18 0V7"/><path stroke="#d7d0cf" stroke-width="7" d="M7 4v7m18-7v7"/>'],
 regen:['#a2d892','<path fill="#649d71" d="M5 9 16 2 27 9 27 23 16 30 5 23Z"/><path fill="#d9f9af" d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6Z"/>'],
 armor:['#b8bfd1','<path fill="#687481" d="m4 5 12-3 12 3-3 18-9 7-9-7Z"/><path fill="#b6bec7" d="m7 7 9-2 9 2-3 14-6 6Z"/><path fill="#d5c18b" d="M15 6h3v19l-2 2-1-2Z"/>'],
 leech:['#df7882','<path fill="#9e394b" d="M16 2 6 15 5 22l5 7h12l5-7-1-7Z"/><path fill="#d7697c" d="m15 8-6 10 2 6 6 1 5-3Z"/><path fill="#f3d9b6" d="m12 13 4 6 4-6-2 9h-4Z"/>'],
 crit:['#e2cb87','<circle cx="16" cy="16" r="11" fill="none" stroke="#a57b45" stroke-width="4"/><path stroke="#ead5a2" stroke-width="2" d="M16 1v10m0 10v10M1 16h10m10 0h10"/><circle cx="16" cy="16" r="3" fill="#f4d0a1"/>'],
 fury:['#e9a47b','<path fill="#a94f37" d="m6 23 2-10 6 1-2-12 9 6 2 6 5-3-1 13-7 6-9-1Z"/><path fill="#ffb66d" d="m11 24 5-10 4 4 3-5 1 10-5 5Z"/>'],
 xp:['#c79ce4','<path fill="#634e95" d="m16 2 13 14-13 14L3 16Z"/><path fill="#b28edf" d="m16 2 5 14-5 14-13-14Z"/><path fill="#dfc5fb" d="m16 3 5 13H3Z"/>'],
 projectiles:['#a8c9da','<path stroke="#b5c3cc" stroke-width="3" d="M3 25 25 5M3 16l12-12M13 28l15-14"/><path fill="#e9e9cc" d="m20 4 9-2-2 9Z"/><path fill="#7793a9" d="m2 8 6 2-6 3Z"/>'],
 range:['#9bb2a0','<path stroke="#9ab4a0" stroke-width="2" d="M2 16q14-18 28 0-14 18-28 0Z" fill="#344b44"/><circle cx="16" cy="16" r="7" fill="#779d75"/><circle cx="16" cy="16" r="3" fill="#22282f"/><path stroke="#dcc797" d="M16 2v5m0 18v5"/>'],
 critPower:['#e2a982','<path fill="#a76b50" d="m5 29 2-8L23 4l6-2-2 6-16 17Z"/><path fill="#edddb7" d="m14 17 9-13 6-2-2 6Z"/><path stroke="#fa9a7e" d="m5 11 4 4m9-14v6m8 14 5 2" stroke-width="2"/>'],
 stamina:['#c5cb98','<path fill="#8a8755" d="m16 2 9 4 3 10-4 10-8 4-8-4-4-10 3-10Z"/><path fill="#cad6a0" d="M16 5 23 12 20 25 12 25 9 12Z"/><path stroke="#f3ead2" stroke-width="2" d="M16 8v14m-6-7h12"/>'],
 speed:['#acbf9a','<path fill="#758658" d="M9 3h12l-2 12 8 6v7H5l-2-5 7-10Z"/><path fill="#d6c397" d="M12 5h7l-4 12 7 6H7Z"/><path stroke="#dddbb8" d="M2 11h6m-7 5h5" stroke-width="2"/>'],
 hammerHit:['#d0ad82','<path fill="#ac8b65" d="M5 17 10 8 23 5 28 13 24 23 14 27 5 24Z"/><path fill="#e2bb8a" d="m11 10 12-3 3 6-6 8-11-3Z"/>'],
 pull:['#baa7d3','<path fill="#765e9e" d="m16 5 9 11-9 11-9-11Z"/><path stroke="#decaf1" stroke-width="2" d="m2 6 7 7m21-7-7 7M2 26l7-7m21 7-7-7" fill="none"/>'],
 ritualRank:['#c4a4dd','<path fill="#9874c0" d="m16 2 13 22H3Z"/><path fill="#392f4b" d="m16 9 7 12H9Z"/><path stroke="#efccff" stroke-width="2" d="M16 6v16m-7-4 14 0"/>'],
 giantRank:['#d6c195','<path fill="#8e7456" d="M3 28v-8l5-4V9l6-6 7 3 5 6-2 6 5 4v6Z"/><path fill="#c6a87b" d="M9 11l5-4 7 3v7l-4 4h-5l-3-4Z"/><path fill="#443939" d="M11 12h3v3h-3Zm6 0h3v3h-3Z"/>'],
 wardRank:['#e2c47c','<circle cx="16" cy="16" r="10" fill="#816642" stroke="#e1c48b" stroke-width="2"/><path stroke="#f7e1ad" stroke-width="3" d="M16 2v28M2 16h28m-5-9L7 25M7 7l18 18"/><circle cx="16" cy="16" r="5" fill="#f8dda0"/>'],
 shadowStep:['#ac9acb','<path fill="#685985" d="m9 3 12 4-4 10 12 7-5 5H5l-3-6 7-10Z"/><path fill="#cab0e6" d="m13 6 6 2-5 10 9 6H8l3-9Z"/><path stroke="#7a6da8" stroke-width="2" d="M1 9h6m-5 7h4"/>'],
 execution:['#d8888a','<path fill="#a54052" d="M16 2 27 16 16 30 5 16Z"/><path fill="#e9a3a0" d="m10 10 6 6 6-6-3 9 3 4-6-3-6 3 3-4Z"/>'],
 areaRank:['#b6b5e3','<path fill="#7975b8" d="m16 2 8 10-2 12-6 6-8-7V12Z"/><path fill="#d8d0f7" d="m16 3 0 13-8-4Z"/><path stroke="#b7a3d8" stroke-width="1.5" d="M3 5 7 8m22-3-4 3M1 16h5m21 0h5M3 27l5-3m21 3-5-3"/>']
 };
 const portraits=[
 ['#d29e72','<path fill="#643e2c" d="m1 28 4-8 7-3h8l8 3 3 8-7 3H7Z"/><path fill="#a97a58" d="M8 5 16 2 24 5 25 16 20 23H12L7 16Z"/><path fill="#6b422d" d="m6 8 5-5h11l4 4-1 6-3-5-12 2-3 4Z"/><path fill="#4a302a" d="m9 17 4 2 6 0 4-3-1 8-6 5-6-5Z"/><path fill="#d5ad7f" d="M10 12h5v2h-5Zm8 0h5v2h-5Z"/><path fill="#b8a78d" d="m25 21 5-7 2 3-2 11Z"/>'],
 ['#ac91d3','<path fill="#392f52" d="M2 30 5 17 6 8 13 2h7l6 7 1 9 4 12Z"/><path fill="#75628f" d="m8 8 8-4 8 4 2 13-6-5-4-8-5 10-5 3Z"/><path fill="#23202e" d="m11 10 5-3 5 3 1 8-6 7-6-7Z"/><path fill="#b8a4c5" d="M12 14h3v2h-3Zm6 0h3v2h-3Z"/><path fill="#bdad9e" d="m14 20 4-1 2 4-4 4-4-4Z"/><path stroke="#a490db" d="M16 23v7" stroke-width="2"/>'],
 ['#a8c38b','<path fill="#39483c" d="M2 30 6 18 7 7 16 2 25 7 27 20 31 30Z"/><path fill="#68876a" d="M6 11 9 5l7-3 8 5 3 8-5 7-3-12-8-1-4 12Z"/><path fill="#ba9976" d="m11 9 8 1 3 7-3 5-4 1-5-7Z"/><path fill="#e1d3a2" d="m10 12 7-2-1 4-5 1Z"/><path fill="#332d35" d="M13 15h3v1h-3Zm5 0h3v1h-3Z"/><path stroke="#b8a06e" stroke-width="2" d="M4 29 10 21m13 10 4-10"/><path fill="#c7b47e" d="m24 3 5 3-4 5Z"/>'],
 ['#c97e9f','<path fill="#56313f" d="M1 29 3 13 10 17 17 22 29 13 31 29 22 31H9Z"/><path fill="#d0bbc2" d="m9 5 7-3 7 3 2 10-4 9H11L7 15Z"/><path fill="#382936" d="m7 6 8-4 9 3 1 8-6-6-4 4-6-4-2 6Z"/><path fill="#ae4d6c" d="M10 13h5v2h-5Zm7 0h5v2h-5Z"/><path fill="#52404e" d="m12 18 4 2 4-2-2 5h-4Z"/><path fill="#f8ded0" d="m13 19 2 1-1 3Zm6 0-2 1 1 3Z"/>'],
 ['#d08259','<path fill="#8c483a" d="m1 30 3-11 7-5 10 3 7 0 3 13Z"/><path fill="#bd805b" d="m8 6 8-3 8 3 1 12-5 6H12l-5-6Z"/><path fill="#883d2c" d="m6 7 5-4 1-2 4 3 5-3 6 7-2 8-4-7-6 4-7-2Z"/><path fill="#4c3030" d="m9 17 7 2 7-2-2 7-5 4-5-4Z"/><path fill="#efb16f" d="M10 12h5v2h-5Zm8 0h5v2h-5Z"/><path fill="#c4b1a2" d="m1 23 4-8 4 9-4 6Zm23 1 5-9 3 9-5 6Z"/>'],
 ['#85b9a7','<path fill="#3f514f" d="m1 30 4-10 7-4h9l7 4 4 10Z"/><path fill="#8c9795" d="M8 7 16 2 25 7 26 17 20 25H12L6 17Z"/><path fill="#b3bab0" d="m9 8 7-4 7 4-2 7-5-3-5 4Z"/><path fill="#293535" d="M9 14h14v4l-7 2-7-2Z"/><path fill="#9addbc" d="M10 15h5v1h-5Zm7 0h5v1h-5Z"/><path fill="#667d75" d="m12 19 4 2 4-2-1 7-3 3-4-3Z"/><path stroke="#a4bca7" d="M4 25h6m12 0h6M16 2v10"/>'],
 ['#cb95e1','<path fill="#49375d" d="M1 31 6 20l5-4h10l5 5 5 10Z"/><path fill="#b6a2b3" d="m10 9 12 0 2 9-5 6h-6l-5-6Z"/><path fill="#342d43" d="m1 12 8-3 5-8 8 3 2 6 7 3-6 4-16-1Z"/><path fill="#79558c" d="m9 9 13-1 2 3-16 2Z"/><path fill="#dbb4e8" d="M11 16h4v2h-4Zm7 0h4v2h-4Z"/><path stroke="#ddd0d9" d="m7 16 1 9 4 3m12-12-1 9-4 3" fill="none" stroke-width="2"/>']
 ];
 const named={"Сила":"strength","Живучесть":"heart","Магнит":"magnet","Регенерация":"regen","Броня":"armor","Вампиризм":"leech","Точность":"crit","Ярость":"fury","Жадность":"xp","Ускоренные снаряды":"projectiles","Охотничий инстинкт":"range","Смертельный удар":"critPower","Закалка":"stamina","Лёгкая поступь":"speed","Тяжёлые удары":"hammerHit","Притяжение":"pull"};
 function tile(kind,id,entry,evolved=false){
  const [col,drawing]=entry;
  return '<span class="game-icon '+kind+(evolved?' icon-evolved':'')+'" data-icon="'+id+'" style="--icon-accent:'+col+'"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path fill="'+col+'" opacity=".09" d="M16 0 32 16 16 32 0 16Z"/><g stroke-linecap="round" stroke-linejoin="round">'+drawing+'</g>'+(evolved?'<path fill="#f8d78e" stroke="#271b2b" stroke-width=".7" d="m26 0 2 4 4 1-3 3 1 5-4-3-4 3 1-5-3-3 4-1Z"/>':'')+'</svg></span>';
 }
 function hero(id){return portraits[id]?tile("hero-icon","hero-"+id,portraits[id]):tile("hero-icon","locked",["#958d9e",'<path fill="#766d81" d="M7 14h18v15H7Z"/><path stroke="#aaa0b1" stroke-width="3" fill="none" d="M11 14V8a5 5 0 0 1 10 0v6"/><path fill="#25202f" d="M14 19h4v6h-4Z"/>']);}
 function arm(id,evolved=false){return tile("weapon-icon",weapon[id]?id:"unknown",weapon[id]||passive.strength,evolved);}
 function option(o){const meta=o[4]||{};if(meta.category==="weapon"||meta.category==="evolution")return arm(meta.id,meta.category==="evolution");const id=meta.id||named[o[0]]||"strength";return tile("passive-icon",passive[id]?id:"strength",passive[id]||passive.strength);}
 return Object.freeze({hero,arm,option,weaponIds:Object.freeze(Object.keys(weapon)),passiveIds:Object.freeze(Object.keys(passive))});
})();
