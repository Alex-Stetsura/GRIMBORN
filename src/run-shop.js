// Permanent shop unlocks; charges belong only to the current run's player.
const RunShop=(()=>{
 const defs=Object.freeze({
  fateDice:Object.freeze({name:"Кости судьбы",symbol:"⚄",price:Economy.prices.fateDice,desc:"Один раз за забег обновляют весь выбор улучшений при получении уровня."}),
  collectorBell:Object.freeze({name:"Колокол сборщика",symbol:"♧",price:Economy.prices.collectorBell,desc:"Один раз за забег притягивает уже выпавший опыт на 4 с. Радиус 280 / 230 / 180 по сложности."}),
  blackFlask:Object.freeze({name:"Чёрная фляга",symbol:"♜",price:Economy.prices.blackFlask,desc:"Один раз за забег восстанавливает 18% / 12% / 6% максимального HP. В обете без лечения недоступна."})
 });
 save.shopTools=Object.fromEntries(Object.keys(defs).map(id=>[id,save.shopTools?.[id]===true]));
 const own=id=>Object.hasOwn(defs,id)&&save.shopTools[id]===true;
 function items(){return Object.entries(defs).map(([id,d])=>({id,name:d.symbol+" "+d.name,desc:d.desc,price:d.price,owned:own(id)}));}
 function purchase(id){
  if(!Object.hasOwn(defs,id)||own(id)||!Number.isFinite(save.gold)||save.gold<defs[id].price)return false;
  const oldGold=save.gold;
  if(!persistPurchase(()=>{save.gold-=defs[id].price;save.shopTools[id]=true;},()=>{save.gold=oldGold;save.shopTools[id]=false;}))return false;
  toast("ПРИОБРЕТЕНО: "+defs[id].name.toUpperCase());return true;
 }
 function init(player){const equal=GuardianEcho.equal();player.shop={dice:equal||own("fateDice")?1:0,bell:equal||own("collectorBell")?1:0,flask:equal||own("blackFlask")?1:0,bellUntil:0,used:{}};}
 function canReroll(player=p){return state==="upgrade"&&player.shop?.dice>0;}
 function reroll(){
  if(!canReroll())return false;
  p.shop.dice--;p.shop.used.fateDice=true;
  GameEvents.emit("shop:activation",{ownerId:"solo",id:"fateDice",map,at:time});upgrade();return true;
 }
 const bellRadius=()=>[280,230,180][Math.max(0,Math.min(2,level|0))];
 const flaskRatio=()=>[.18,.12,.06][Math.max(0,Math.min(2,level|0))];
 function canBell(){return state==="pause"&&p.shop?.bell>0&&gems.some(g=>!g.used&&!g.lateHolder&&dist(p,g)<=bellRadius()&&dist(p,g)>11);}
 function canFlask(){return state==="pause"&&p.shop?.flask>0&&p.hp>0&&p.hp<p.max&&!challengeNoHeal();}
 function activate(id){
  if(id==="collectorBell"&&canBell()){
   p.shop.bell--;p.shop.used.collectorBell=true;p.shop.bellUntil=time+4;particle(p.x,p.y,"#d4c38f",18);
   GameEvents.emit("shop:activation",{ownerId:"solo",id,map,at:time});resume();toast("КОЛОКОЛ · ОПЫТ ПРИТЯГИВАЕТСЯ");return true;
  }
  if(id==="blackFlask"&&canFlask()){
   p.shop.flask--;p.shop.used.blackFlask=true;const healed=Math.min(p.max-p.hp,p.max*flaskRatio());p.hp+=healed;particle(p.x,p.y,"#c49e98",14);
   GameEvents.emit("shop:activation",{ownerId:"solo",id,map,at:time,healed});resume();toast("ЧЁРНАЯ ФЛЯГА · +"+Math.round(healed)+" HP");return true;
  }
  return false;
 }
 function magnet(player=p){return player.shop?.bellUntil>time?Math.max(player.magnet,bellRadius()):player.magnet;}
 function pauseItems(){
  if(!p.shop)return "";
  const buttons=[];
  if(GuardianEcho.equal()||own("collectorBell"))buttons.push('<button class="full" '+(canBell()?'':'disabled')+' onclick="RunShop.activate(\'collectorBell\')">♧ Колокол сборщика · '+p.shop.bell+'/1<small>Опыта в радиусе '+bellRadius()+(canBell()?' · доступно':' · нет доступного заряда или опыта')+'</small></button>');
  if(GuardianEcho.equal()||own("blackFlask"))buttons.push('<button class="full" '+(canFlask()?'':'disabled')+' onclick="RunShop.activate(\'blackFlask\')">♜ Чёрная фляга · '+p.shop.flask+'/1<small>'+ (challengeNoHeal()?'Недоступно по обету':'Восстановление '+Math.round(flaskRatio()*100)+'% HP')+'</small></button>');
  return buttons.length?'<div class="section-label">СНАРЯЖЕНИЕ ЗАБЕГА</div>'+buttons.join(""):"";
 }
 GameEvents.on("run:started",v=>{if(v.ownerId==="solo")init(p);});
 return Object.freeze({defs,items,purchase,canReroll,reroll,activate,canBell,canFlask,magnet,pauseItems,own});
})();
