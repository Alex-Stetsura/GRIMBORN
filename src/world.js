// GRIMBORN | world
function enterPortal(){
if(state!=="play"||GuardianArena.active()||!portal||dist(p,portal)>=62)return;
portalMode=true;portal=null;
for(const enemy of enemies){if(enemy.dead)continue;enemy.hp*=1.65;enemy.max*=1.65;enemy.damage*=1.4;}
$("portalEnter").classList.add("hidden");
toast("ТЫ ВСТУПИЛ В ПРЕИСПОДНЮЮ · ВРАГИ СИЛЬНЕЕ · ЗОЛОТО ×2");
GameEvents.emit("portal:entered",{map,x:p.x,y:p.y});
}
