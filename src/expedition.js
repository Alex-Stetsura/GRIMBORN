// Optional short, objective-led expeditions in unlocked lands. No campaign seals,
// clock gold, quest reward or parallel combat engine: normal actors and loot.
const Expedition=(()=>{
 const title="Погребальный огонь",color="#e7b77d",limit=720,holdRequired=42;
 const base=[25,34,44],huntBonus=[15,20,25],extra=[45,56,68];
 let r=null,serial=0;
 const active=()=>!!r&&!r.settled;
 const supported=id=>id===0||[1,2,3,4,5,6,7].includes(id)&&CampaignProgress.isUnlocked(id);
 const cave=()=>r?.map===1;
 const village=()=>r?.map===2;
 const swamp=()=>r?.map===3;
 const fortress=()=>r?.map===4;
 const cathedral=()=>r?.map===5;
 const necropolis=()=>r?.map===6;
 const abyss=()=>r?.map===7;
 const caveName="Последний спуск",caveColor="#9cc5d4";
 const caveBase=[38,48,60],caveExtra=[37,48,60],caveRepeat=[12,15,18],caveRepeatExtra=[8,10,12],LEASH=142,ESCORT_SPEED=76;
 const villageName="Пепел жатвы",villageColor="#d7a47d";
 const villageBase=[48,60,74],villageExtra=[42,56,70],villageRepeat=[14,18,22],villageRepeatExtra=[9,12,16];
 const swampName="Огни на насыпи",swampColor="#b5c29a";
 const swampBase=[20,27,34],swampExtra=[16,22,28],swampRepeat=[4,5,6],swampRepeatExtra=[4,5,6],SWAMP_IGNITE=2.4;
 const fortressName="Пепельный арсенал",fortressColor="#dfb48a";
 const fortressBase=[32,43,54],fortressExtra=[25,34,43],fortressRepeat=[8,10,13],fortressRepeatExtra=[6,8,10];
 const cathedralName="Три лика молчания",cathedralColor="#c5b7df";
 const cathedralBase=[26,36,46],cathedralExtra=[18,25,32],cathedralRepeat=[6,8,10],cathedralRepeatExtra=[5,7,9];
 const necropolisName="Возвращение праха",necropolisColor="#d9c39c",necropolisBase=[30,40,50],necropolisExtra=[24,32,40],necropolisRepeat=[7,9,11],necropolisRepeatExtra=[6,8,10];
 const abyssName="След Бездны",abyssColor="#b4a1dd",abyssBase=[28,38,48],abyssExtra=[25,34,43],abyssRepeat=[6,8,10],abyssRepeatExtra=[5,7,9];
 const name=id=>id===7?abyssName:id===6?necropolisName:id===5?cathedralName:id===4?fortressName:id===3?swampName:id===2?villageName:id===1?caveName:title;
 const bit=()=>1<<level;
 const mask=(q,k)=>Math.max(0,Number(q?.[k])||0)&7;
 function regionalReward(key,area,first,bonus,repeat,repeatBonus,risk){
  const q=save[key],cleared=!!(mask(q,"clearMask")&bit()),riskCleared=!!(mask(q,"riskMask")&bit());
  return Math.floor(Economy.amount((cleared?repeat:first)[level]+(risk?(riskCleared?repeatBonus:bonus)[level]:0),area,save.midas,false));
 }
 const caveReward=(risk=false)=>regionalReward("expeditionCave",1,caveBase,caveExtra,caveRepeat,caveRepeatExtra,risk);
 // The optional repeat route is unlocked only by a returned expedition at
 // this difficulty. The master stays at the original lantern until rejoined;
 // it does not skip his rescue or grant an additional reward.
 const caveScoutAllowed=()=>!window.CampaignCoop?.active&&Number.isSafeInteger(save.expeditionCave?.clears)&&save.expeditionCave.clears>0&&!!(mask(save.expeditionCave,"clearMask")&bit());
 const caveScouting=()=>r.scouting===true&&r.scoutReturned!==true;
 const caveEscortContested=e=>enemies.some(q=>!q.dead&&dist(q,e)<31&&!LocationGeometry.firstBlock(1,q.x,q.y,e.x-q.x,e.y-q.y,0));
 const villageReward=(risk=false)=>regionalReward("expeditionVillage",2,villageBase,villageExtra,villageRepeat,villageRepeatExtra,risk);
 const swampReward=(risk=false)=>regionalReward("expeditionSwamp",3,swampBase,swampExtra,swampRepeat,swampRepeatExtra,risk);
 const fortressReward=(risk=false)=>regionalReward("expeditionFortress",4,fortressBase,fortressExtra,fortressRepeat,fortressRepeatExtra,risk);
 const cathedralReward=(risk=false)=>regionalReward("expeditionCathedral",5,cathedralBase,cathedralExtra,cathedralRepeat,cathedralRepeatExtra,risk);
 const necropolisReward=(risk=false)=>regionalReward("expeditionNecropolis",6,necropolisBase,necropolisExtra,necropolisRepeat,necropolisRepeatExtra,risk);
 const abyssReward=(risk=false)=>regionalReward("expeditionAbyss",7,abyssBase,abyssExtra,abyssRepeat,abyssRepeatExtra,risk);
 const runLimit=()=>limit;
 function cavePos(x,y,n=40){return LocationGeometry.clearing(1,x,y,n);}

 const reward=(risk=false,path=r?.path)=>Math.floor(Economy.amount(base[level]+(path==="hunt"?huntBonus[level]:0)+(risk?extra[level]:0),0,save.midas,false));
 const pos=(x,y,n=40)=>LocationGeometry.clearing(0,x,y,n);
 // The western upstream beacons reuse three real native boardwalks. Choose
 // this route only after a returned success, alternating with the original
 // patrol. Failed/aborted runs and old saves do not need a new ledger field.
 function swampRepeatRoute(camp){
  const clears=save.expeditionSwamp?.clears;
  if(!Number.isSafeInteger(clears)||clears<=0||clears%2!==1)return null;
  const crosses=[1,0,-1].map(cy=>LocationGeometry.cell(3,-1,cy).objects.find(o=>o.kind==="bogCrossing"));
  if(crosses.some(o=>!o))return null;
  const [south,middle,north]=crosses,x=south.x+south.w/2,y=south.y+south.h/2;
  if(crosses.some(o=>o.x+o.w/2!==x))return null;
  const bank=LocationGeometry.cell(3,-1,-1).objects.find(o=>o.kind==="bogPool"&&o.x+o.w===north.x&&o.y===north.y);
  if(!bank)return null;
  const lamps=[[x,y+430,"Сторожевой огонь"],[x,y-330,"Маяк у переправы"],[x,y-1100,"Огонь на насыпи"],[bank.x-130,north.y-240,"Затерянный маяк"]].map(([x,y,label])=>({...LocationGeometry.clearing(3,x,y,45),label,lit:false,litAt:-1}));
  const riskPath=[{x:x+80,y:lamps[2].y-130},{x,y:north.y-33}];
  const clear=points=>points.every((b,i)=>!LocationGeometry.blocked(3,b.x,b.y,12)&&(!i||!LocationGeometry.firstBlock(3,points[i-1].x,points[i-1].y,b.x-points[i-1].x,b.y-points[i-1].y,12)));
  const carry=[lamps[0],lamps[1],lamps[2],...riskPath,lamps[3]];
  const cy=o=>o.y+o.h/2;
  const dry=carry.every((b,i)=>!i||!LocationGeometry.firstBlock(3,carry[i-1].x,carry[i-1].y,b.x-carry[i-1].x,b.y-carry[i-1].y,28,o=>o.kind==="bogPool"));
  if(!(cy(south)<lamps[0].y&&cy(south)>lamps[1].y&&cy(middle)<lamps[1].y&&cy(middle)>lamps[2].y&&cy(north)<riskPath[0].y&&cy(north)>riskPath[1].y)||!dry)return null;
  // The hidden branch remains a real detour around the left pool, not a
  // straight shortcut with a timer budgeted for a longer path. Preserve
  // all three original ceil(length/70) allowances and the cold wick.
  const blocked=LocationGeometry.firstBlock(3,lamps[2].x,lamps[2].y,lamps[3].x-lamps[2].x,lamps[3].y-lamps[2].y,12);
  const lengths=[dist(lamps[0],lamps[1]),dist(lamps[1],lamps[2]),dist(lamps[2],riskPath[0])+dist(riskPath[0],riskPath[1])+dist(riskPath[1],lamps[3])];
  if(lamps.some(o=>LocationGeometry.blocked(3,o.x,o.y,45))||!clear([camp,lamps[2],lamps[1],lamps[0]])||!clear(carry)||blocked?.o?.id!==bank.id||lengths.some((v,i)=>Math.ceil(v/70)!==[11,11,15][i]))return null;
  return {lamps,riskPath};
 }
 function prepare(enabled){
  r=null;
  if(enabled&&map===0){r={id:++serial,phase:"seek",camp:pos(-43,13,35),fire:pos(3420,-1280,120),hunt:pos(4680,840,125),final:pos(-2280,1680,125),hold:0,wave:false,path:null,targets:[],boss:null,risk:false,settled:false};}
  if(enabled&&map===1&&supported(map)){
   const camp=cavePos(-43,13,35),mine=cavePos(3200,-1200,95),archive=cavePos(4100,700,95);
   r={id:++serial,map:1,phase:"seek",camp,mine,mineActor:LocationGeometry.free(1,mine.x-24,mine.y+8,12),archive,risk:false,settled:false,logRecovered:false,guardDefeated:false,escort:null,targets:[],boss:null,hold:0,wave:false,path:null,ambushes:0,nextAmbush:650};
  }
  if(enabled&&map===2&&supported(map)){
   const camp=LocationGeometry.clearing(2,-43,13,35);
   const sites=[
    [2180,-840,96,6,"Пустой двор"],
    [4140,900,92,7,"Сожжённый амбар"],
    [-2280,1600,88,4,"Пепельная чаша"],
    [-1800,1550,78,4,"Круг последнего долга"]
   ].map(([x,y,radius,need,label])=>({...LocationGeometry.clearing(2,x,y,radius+12),radius,need,label,count:0,done:false,wave:false,turnStart:0}));
   r={id:++serial,map:2,phase:"seek",camp,sites,index:0,risk:false,settled:false,targets:[],boss:null,hold:0,wave:false,path:null,riteDone:0};
  }
  if(enabled&&map===3&&supported(map)){
   // Use actual bog crossing geometry, not an imaginary alternate world.
   const cross=SwampCrossing.layout()?.swamp?.crossing, x=cross?cross.x+cross.w/2:400,y=cross?cross.y+cross.h/2:-553;
   const camp=LocationGeometry.clearing(3,-43,13,35);
   const alternate=swampRepeatRoute(camp);
   const lamps=alternate?.lamps||[[x,y-430,"Сторожевой огонь"],[x,y+330,"Маяк у переправы"],[x,y+1100,"Огонь на насыпи"],[x+800,y+1500,"Затерянный маяк"]].map(([x,y,label])=>({...LocationGeometry.clearing(3,x,y,45),label,lit:false,litAt:-1}));
   const riskPath=alternate?.riskPath||[{x:lamps[2].x,y:lamps[2].y+153},{x:x+400,y:lamps[2].y+153}];
   r={id:++serial,map:3,phase:"source",camp,lamps,riskPath,pathIndex:0,index:0,last:0,flame:0,flameMax:0,finalHold:0,litCount:0,relights:0,hitLoss:0,wetTime:0,wet:false,damageAt:-1e9,waves:[false,false,false,false],risk:false,settled:false,targets:[],boss:null,hold:0,wave:false,path:null};
  }
  if(enabled&&map===4&&supported(map)){
   const sites=FortressArsenal.createSites(),camp=LocationGeometry.clearing(4,-43,13,35);
   if(sites)r={id:++serial,map:4,phase:"seek",camp,sites,index:0,recovered:0,targets:[],risk:false,settled:false,boss:null,hold:0,wave:false,path:null};
  }
  if(enabled&&map===5&&supported(map)){
   const stages=CathedralSeals.createStages(),camp=LocationGeometry.clearing(5,-43,13,35);
   if(stages)r={id:++serial,map:5,phase:"read",camp,stages,index:0,recovered:0,mistakes:0,targets:[],risk:false,settled:false,boss:null,hold:0,wave:false,path:null};
  }
  if(enabled&&map===6&&supported(map)){
   const plan=NecropolisAshes.routePlan(),camp=LocationGeometry.clearing(6,-43,13,35);
   if(plan){
    r={id:++serial,map:6,phase:"seek",camp,sites:plan.sites,index:0,recovered:0,targets:[],risk:false,settled:false,boss:null,hold:0,wave:false,path:null};
    if(plan.west)r.westernCrypts=true;
   }
  }
  if(enabled&&map===7&&supported(map)){
   const sites=AbyssEchoTrail.createSites(),camp=LocationGeometry.clearing(7,-43,13,35);
   if(sites)r={id:++serial,map:7,phase:"seek",camp,sites,index:0,recovered:0,echo:AbyssEchoTrail.create(),targets:[],risk:false,settled:false,boss:null,hold:0,wave:false,path:null};
  }
  $("sideQuestInteract").classList.add("hidden");
 }
 function open(){
  if(state!=="menu"||!supported(map))return false;
  if(map===7){
   const q=save.expeditionAbyss;
   panel(`<div class="curse-card" style="--soul-color:${abyssColor}"><div class="eyebrow">БЕЗДНА · ЭКСПЕДИЦИЯ</div><h2>${abyssName}</h2><p>Два осколка хранят следы живых. Поднимешь первый — твоё эхо повторит каждый шаг с задержкой в 3,2 секунды. Остальные откроются камнем за мостом: возвращайся к ним другим краем. Можно уйти с двумя или рискнуть третьим: второе, более быстрое эхо.</p><p>Возвращение: ${abyssReward(false)} ◈ · Сердце следа: ${abyssReward(true)} ◈</p><p>Завершено: ${q?.clears||0} · риск: ${q?.risks||0}</p><button class="full start" onclick="Expedition.begin()">НАЧАТЬ</button><button class="full" onclick="main()">НАЗАД</button></div>`);state="expedition-menu";return true;
  }
  if(map===6){
   const q=save.expeditionNecropolis;
   panel(`<div class="curse-card" style="--soul-color:${necropolisColor}"><div class="eyebrow">НЕКРОПОЛЬ · ЭКСПЕДИЦИЯ</div><h2>${necropolisName}</h2><p>Два стража связаны обетом. Выведи их на высеченную печать: связанный страж неуязвим, но после разрыва обета его можно победить. Не стой на печати — отведи его через неё.</p><p>Возвращение: ${necropolisReward(false)} ◈ · Последняя гробница: ${necropolisReward(true)} ◈</p><p>Завершено: ${q?.clears||0} · риск: ${q?.risks||0}</p><button class="full start" onclick="Expedition.begin()">НАЧАТЬ</button><button class="full" onclick="main()">НАЗАД</button></div>`);state="expedition-menu";return true;
  }
  if(map===5){
   const q=save.expeditionCathedral;
   panel(`<div class="curse-card" style="--soul-color:${cathedralColor}"><div class="eyebrow">СОБОР БЕЗМОЛВИЯ · ЭКСПЕДИЦИЯ</div><h2>${cathedralName}</h2><p>Две записи сохранили имена павших. Прочти подсказку на кафедре, затем найди соответствующий лик среди трёх настоящих бронзовых печатей. Ошибочная печать отзывается скверной и вызывает засаду; повторно она не активируется. Унеси две записи и вернись к костру.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${cathedralReward(false)} ◈ · с последней исповедью ${cathedralReward(true)} ◈</span></div><p>Последняя исповедь требует двух подсказок в разных точках. Если ошибёшься, третья запись исчезнет, останутся первые две. До 12 минут, повторы дают меньше золота; смерть и уход не оплачиваются. Печать Хранителя не открывается.</p>${q?.clears?`<p>Записей спасено: ${q.clears} · последних исповедей: ${q.risks||0}</p>`:""}${q?.risks?`<p><b>Хроника Собора:</b> «Крыло помнит дорогу, корона — обещание, часы — тех, кто не дождался рассвета».</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
   state="expedition-menu";return true;
  }
  if(map===4){
   const q=save.expeditionFortress;
   panel(`<div class="curse-card" style="--soul-color:${fortressColor}"><div class="eyebrow">ПЕПЕЛЬНАЯ КРЕПОСТЬ · ЭКСПЕДИЦИЯ</div><h2>${fortressName}</h2><p>Два оружейных склада скованы железными цепями. Активируй осадную башню у каждого сундука, подставь замок под настоящий выстрел и уйди поперёк линии, когда прицел зафиксируется. Стены останавливают стрелу. Забери припасы из разбитых складов и вернись к костру.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${fortressReward(false)} ◈ · со складом маршала ${fortressReward(true)} ◈</span></div><p>Можно рискнуть ради третьего склада: две цепи, два попадания башни. До 12 минут. Повторы дают меньшую награду; смерть и уход не оплачиваются. Печать Хранителя не открывается.</p>${q?.clears?`<p>Арсеналов: ${q.clears} · складов маршала: ${q.risks||0}</p>`:""}${q?.risks?`<p><b>Запись оружейника:</b> «Сталь не держит проклятого, когда сам маршал направляет стрелу на свои оковы».</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
   state="expedition-menu";return true;
  }
  if(map===3){
   const q=save.expeditionSwamp;
   panel(`<div class="curse-card" style="--soul-color:${swampColor}"><div class="eyebrow">МЁРТВЫЕ ТОПИ · ЭКСПЕДИЦИЯ</div><h2>${swampName}</h2><p>Огни переправы погасли. Возьми пламя у сторожевого фонаря, перенеси его через настоящую переправу к двум маякам. Пламя угасает со временем, быстрее на сыром берегу и после полученных ударов. Если погасло, вернись к последнему зажжённому фонарю и попробуй снова. Второй маяк открывает выбор: возвращение или путь к затерянному огню.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${swampReward(false)} ◈ · с затерянным маяком ${swampReward(true)} ◈</span></div><p>До 12 минут. Первый успех на каждой сложности даёт полную награду, повторный — меньшую. За гибель и уход без возвращения награды нет. Печать Хранителя не открывается.</p>${q?.clears?`<p>Переправ: ${q.clears} · третий маяк: ${q.risks||0}</p>`:""}${q?.risks?`<p><b>Запись паромщика:</b> «Когда все три огня горят, путник видит берег. Когда гаснет последний, не ищи короткой дороги по воде».</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
   state="expedition-menu";return true;
  }
  if(map===2){
   const q=save.expeditionVillage;
   panel(`<div class="curse-card" style="--soul-color:${villageColor}"><div class="eyebrow">КРОВАВАЯ ДЕРЕВНЯ · ЭКСПЕДИЦИЯ</div><h2>${villageName}</h2><p>На пепелище осталось два очага скверны. Зажги каждый и заманивай восставших в отмеченный круг: засчитываются только убитые внутри него. Не стой на месте, отводи толпу и возвращайся к обряду. После двух очагов можно уйти или отыскать парные чаши погребения.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${villageReward(false)} ◈ · с парными чашами ${villageReward(true)} ◈</span></div><p>До 12 минут. Первый успех на каждой сложности даёт полную награду, повторный — меньшую. За гибель и уход без обряда награды нет. Печать Хранителя не открывается.</p>${q?.clears?`<p>Обрядов: ${q.clears} · полный обряд: ${q.risks||0}</p>`:""}${q?.risks?`<p><b>Запись из деревенской книги:</b> «Последний колокол замолк. Чаши не спасли живых, но ни одно из имён больше не стереть».</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
   state="expedition-menu";return true;
  }
  if(map===1){
   const q=save.expeditionCave;
   panel(`<div class="curse-card" style="--soul-color:${caveColor}"><div class="eyebrow">ПЕЩЕРА · ЭКСПЕДИЦИЯ</div><h2>${caveName}</h2><p>Мастер подземных проходов остался в забое. Отыщи его у шахтного фонаря и выведи к входу. Он ранен: не уходи далеко, расчищай дорогу. Можно спасти его сразу или пройти к охраняемому архиву и вернуть журнал рухнувшей шахты.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${caveReward(false)} ◈ · с журналом ${caveReward(true)} ◈</span></div><p>До 12 минут. Первый успех на каждой сложности даёт полную награду, повторный — меньшую. Если мастер отстал, вернись за ним. Гибель или уход без него лишают награды. Печать Хранителя и главы не открываются.</p>${q?.clears?`<p>Спасений: ${q.clears} · журналов: ${q.risks||0}</p>`:""}${q?.risks?`<p><b>Запись из последнего журнала:</b> «Седьмой день. Молот больше не нужен: каменные стражи сами выколачивают себе дорогу. Закрыли забой, пока остальные ещё наверху».</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
   state="expedition-menu";return true;
  }
  panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ЛЕС ПРОКЛЯТЫХ · ЭКСПЕДИЦИЯ</div><h2>${title}</h2><p>Последний дозор не вернулся. Отыщи их погасший костёр и верни имена павших. Выбери способ снять проклятие, затем реши, рискнуть ли ради дополнительной добычи.</p><div class="curse-good"><b>НАГРАДА ПРИ ВОЗВРАЩЕНИИ</b><span>${reward(false,"defend")}–${reward(false,"hunt")} ◈ · с капитаном до ${reward(true,"hunt")} ◈</span></div><p>До 12 минут. Обычная экипировка и развитие героя. Гибель или уход без возвращения лишают награды. Печать Хранителя и главы не открываются.</p>${save.expeditionFire?.clears?`<p>Возвращений: ${save.expeditionFire.clears} · капитан: ${save.expeditionFire.risks||0}</p>`:""}<button class="full start" onclick="Expedition.begin()">НАЧАТЬ ЭКСПЕДИЦИЮ</button><button class="full" onclick="main()">НАЗАД</button></div>`);
  state="expedition-menu";return true;
 }
 function begin(){
  if(!["expedition-menu","over"].includes(state)||!supported(map)||!readyToStartRun())return false;
  if(map===7&&!AbyssEchoTrail.createSites()){toast("ОТПЕЧАТКИ НЕДОСТУПНЫ · ВЕРНИСЬ В МЕНЮ");return false;}
  if(map===6&&!NecropolisAshes.routePlan()){toast("СКЛЕПЫ НЕДОСТУПНЫ · ВЕРНИСЬ В МЕНЮ");return false;}
  if(map===5&&!CathedralSeals.createStages(()=>.5)){toast("НЕФЫ НЕДОСТУПНЫ · ВЕРНИСЬ В МЕНЮ");return false;}if(map===4&&!FortressArsenal.createSites()){toast("СКЛАДЫ НЕДОСТУПНЫ · ВЕРНИСЬ В МЕНЮ");return false;}chosenChallenge=null;start({expedition:true});return true;
 }
 function target(){
  if(!active())return null;
  if(abyss())return r.phase==="return"||r.phase==="extract"?r.camp:r.phase==="relay"?r.sites[r.index].relay:r.sites[r.index];
  if(necropolis())return necropolisTarget();
  if(cathedral())return cathedralTarget();
  if(fortress())return fortressTarget();
  if(swamp())return swampTarget();
  if(village())return r.phase==="return"||r.phase==="extract"?r.camp:r.sites[r.index];
  if(cave()){
   if(r.phase==="seek")return r.mine;
   if(r.phase==="archiveGuard"&&r.boss&&!r.boss.dead)return r.boss;
   if(caveScouting())return r.phase==="rejoin"?r.escort:r.archive;
   if(r.escort&&dist(p,r.escort)>LEASH)return r.escort;
   return r.phase==="archive"?r.archive:r.camp;
  }
  switch(r.phase){case "seek":case "defend":return r.fire;case "hunt":return r.boss&&!r.boss.dead?r.boss:r.hunt;case "return":case "extract":return r.camp;case "final":return r.boss&&!r.boss.dead?r.boss:r.final;}
  return null;
 }
 function near(){
  if(abyss()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit()||!["seek","relay","claimShard","choice","return"].includes(r.phase))return false;
   const dest=target();return !!dest&&dist(p,dest)<=42&&!LocationGeometry.firstBlock(7,p.x,p.y,dest.x-p.x,dest.y-p.y,0);
  }
  if(necropolis()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit()||!["seek","claim","choice","return"].includes(r.phase))return false;
   const dest=necropolisTarget();return !!dest&&dist(p,dest)<=42&&!LocationGeometry.firstBlock(6,p.x,p.y,dest.x-p.x,dest.y-p.y,0);
  }
  if(cathedral()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit()||!["read","seal","choice","return"].includes(r.phase))return false;
   if(r.phase==="seal")return !!CathedralSeals.nearby(r.stages[r.index]);
   const dest=cathedralTarget();
   return !!dest&&dist(p,dest)<=42&&!LocationGeometry.firstBlock(5,p.x,p.y,dest.x-p.x,dest.y-p.y,0);
  }
  if(fortress()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit()||!["seek","unlock","choice","return"].includes(r.phase))return false;
   const dest=r.phase==="return"?r.camp:r.sites[r.index];
   return !!dest&&dist(p,dest)<=42&&!LocationGeometry.firstBlock(4,p.x,p.y,dest.x-p.x,dest.y-p.y,0);
  }
  if(swamp()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit()||!["source","carrying","recover","choice","return"].includes(r.phase)||r.phase==="carrying"&&r.flame<=0)return false;
   const dest=r.phase==="return"?r.camp:r.phase==="recover"?r.lamps[r.last]:r.lamps[r.index];
   return !!dest&&dist(p,dest)<=42&&!LocationGeometry.firstBlock(3,p.x,p.y,dest.x-p.x,dest.y-p.y,0)&&!(r.phase==="carrying"&&r.index===3&&r.finalHold<SWAMP_IGNITE-1e-6);
  }
  if(village()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit()||!["seek","choice","return"].includes(r.phase))return false;
   const dest=target();return !!dest&&dist(p,dest)<=42&&!LocationGeometry.firstBlock(2,p.x,p.y,dest.x-p.x,dest.y-p.y,0);
  }
  if(cave()){
   if(!active()||state!=="play"||p.hp<=0||time>=runLimit())return false;
   if(r.phase==="seek")return dist(p,r.mine)<=42&&!LocationGeometry.firstBlock(1,p.x,p.y,r.mine.x-p.x,r.mine.y-p.y,0);
   if(!r.escort)return false;
   if(caveScouting()){
    const e=r.escort,d=r.archive;
    if(r.phase==="archive")return dist(p,d)<=42&&!LocationGeometry.firstBlock(1,p.x,p.y,d.x-p.x,d.y-p.y,0);
    if(r.phase==="rejoin")return dist(p,e)<=42&&e.coverUntil<=time&&!caveEscortContested(e)&&!LocationGeometry.firstBlock(1,p.x,p.y,e.x-p.x,e.y-p.y,0);
    return false;
   }
   if(r.escort.coverUntil>time||r.escort.waiting==="cover")return false;
   const dest=r.phase==="archive"||r.phase==="archiveGuard"?r.archive:r.camp;
   return ["archive","return"].includes(r.phase)&&dist(p,dest)<=42&&dist(r.escort,dest)<=64&&!LocationGeometry.firstBlock(1,p.x,p.y,dest.x-p.x,dest.y-p.y,0)&&!LocationGeometry.firstBlock(1,r.escort.x,r.escort.y,dest.x-r.escort.x,dest.y-r.escort.y,0);
  }
  return active()&&state==="play"&&["seek","hunt","return","extract","final"].includes(r.phase)&&!((r.phase==="hunt"||r.phase==="final")&&r.boss)&&dist(p,target())<=42;
 }
 function spawnAt(site,big=false,role=""){
  if(role==="final")bossSpawnCount=Math.max(3,bossSpawnCount);
  const before=enemies.length;spawn(big);
  if(enemies.length<=before)return null;
  const e=enemies[enemies.length-1],loc=LocationGeometry.free(0,site.x+Math.cos(before*2.399)*85,site.y+Math.sin(before*2.399)*85,big?24:11);
  e.x=loc.x;e.y=loc.y;e.expeditionId=r.id;e.expeditionRole=role;
  if(big){e.miniBoss=true;e.economyWave=undefined;e.bossTitle=role==="final"?"ПРОКЛЯТЫЙ КАПИТАН":"УТРАЧЕННЫЙ ДОЗОРНЫЙ";}
  r.targets.push(e);return e;
 }
 function reinforce(n){
  for(let i=0;i<n&&enemies.length<125;i++)spawnAt(r.fire,false,"siege");
 }
 function offer(){
  if(!near())return false;
  $("sideQuestInteract").classList.add("hidden");
  if(cave())return caveOffer();
  if(village())return villageOffer();
  if(abyss())return abyssOffer();
  if(necropolis())return necropolisOffer();
  if(cathedral())return cathedralOffer();
  if(fortress())return fortressOffer();
  if(swamp())return swampOffer();
  if(r.phase==="hunt"||r.phase==="final"){
   const role=r.phase==="final"?"final":"hunt";
   r.boss=spawnAt(target(),true,role);if(!r.boss)return false;
   toast(role==="hunt"?"УТРАЧЕННЫЙ ДОЗОРНЫЙ · ПОВЕРГНИ ПРОКЛЯТИЕ":"ПРОКЛЯТЫЙ КАПИТАН · ПОСЛЕДНИЙ ПОЕДИНОК");return true;
  }
  if(r.phase==="extract"){return !!finish(true);}
  state="expedition-choice";release();soundtrack.pause();
  if(r.phase==="seek"){
   panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ПОГАСШИЙ КОСТЁР</div><h2>Имена дозорных</h2><p>Сажа ещё тёплая. На камне — имена погибших. Один из дозорных всё ещё бродит в лесу. Можно помянуть их здесь либо найти источник проклятия.</p><button class="full start" onclick="Expedition.choose('defend')">ЗАЖЕЧЬ КОСТЁР<small>${reward(false,"defend")} ◈ · оборонять круг 42 секунды, не подпуская мертвецов к огню</small></button><button class="full" onclick="Expedition.choose('hunt')">ПОЙТИ ПО СЛЕДУ<small>${reward(false,"hunt")} ◈ · найти дозорного у камней и победить его в бою</small></button></div>`);
  }else{
   panel(`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ПОСЛЕДНИЙ ПРИЮТ ДОЗОРА</div><h2>Имена восстановлены</h2><p>Теперь можно уйти. Но капитан не упокоен: к западу от костра слышен скрежет его доспехов. Если пойдёшь за ним, поставишь на кон всю добычу.</p><button class="full start" onclick="Expedition.choose('safe')">ВЕРНУТЬСЯ · +${reward()} ◈</button><button class="full" onclick="Expedition.choose('risk')">ОХОТА НА КАПИТАНА · +${reward(true)} ◈<small>Победи капитана и вернись к костру живым. Отступление с золотом невозможно.</small></button></div>`);
  }
  return true;
 }
 function choose(path){
  if(!active()||state!=="expedition-choice")return false;
  if(abyss()){
   if(r.phase!=="choice"||!["safe","risk"].includes(path))return false;r.path=path;r.risk=path==="risk";
   if(r.risk){r.index=2;r.phase="seek";AbyssEchoTrail.activate(r.echo,2);toast("ВТОРОЕ ЭХО · НЕ ПОВТОРЯЙ СВОЙ МАРШРУТ");}
   else{r.phase="return";toast("ДВА ОСКОЛКА · ВЕРНИСЬ ДРУГИМ ПУТЁМ");}
   state="play";resume();return true;
  }
  if(necropolis()){
   if(r.phase!=="choice"||!["safe","risk"].includes(path))return false;r.path=path;r.risk=path==="risk";
   if(r.risk){r.index=2;r.phase="seek";toast("ПОСЛЕДНЯЯ ГРОБНИЦА · ДВА ОБЕТА");}
   else{r.phase="return";toast("ДВА ОБЕТА СНЯТЫ · ВЕРНИСЬ К КОСТРУ");}
   state="play";resume();return true;
  }
  if(cathedral()){
   if(r.phase!=="choice"||!["safe","risk"].includes(path))return false;
   r.path=path;r.risk=path==="risk";
   if(r.risk){r.index=2;r.phase="read";toast("ПОСЛЕДНЯЯ ИСПОВЕДЬ · ДВЕ СТРАНИЦЫ");}
   else{r.phase="return";toast("ДВА ИМЕНИ СОХРАНЕНЫ · ВЕРНИСЬ");}
   state="play";resume();return true;
  }
  if(fortress()){
   if(r.phase!=="choice"||!["safe","risk"].includes(path))return false;
   r.path=path;r.risk=path==="risk";
   if(r.risk){r.index=2;r.phase="seek";toast("СКЛАД МАРШАЛА · ДВЕ ЦЕПИ");}
   else{r.phase="return";toast("ПРИПАСЫ СОБРАНЫ · ВЕРНИСЬ К КОСТРУ");}
   state="play";resume();return true;
  }
  if(swamp()){
   if(r.phase==="choice"&&["safe","risk"].includes(path)){
    r.path=path;r.risk=path==="risk";
    if(r.risk){r.index=3;swampStartCarry();}
    else{r.phase="return";toast("МАЯКИ ЗАЖЖЕНЫ · ВЕРНИСЬ К КОСТРУ");}
   }else if(r.phase==="recover"&&r.risk&&["safe","retry"].includes(path)){
    if(path==="retry"){swampStartCarry();r.relights++;}
    else{r.risk=false;r.path="safe";r.phase="return";toast("ТРЕТИЙ МАЯК ОСТАВЛЕН · ВОЗВРАЩЕНИЕ");}
   }else return false;
   state="play";resume();return true;
  }
  if(village()){
   if(r.phase!=="choice"||!["safe","risk"].includes(path))return false;
   r.path=path;r.risk=path==="risk";
   if(r.risk){r.index=2;r.phase="seek";toast("ПАРНЫЕ ЧАШИ · ПОСЛЕДНИЙ ОБРЯД");}
   else{r.phase="return";toast("ДВА ОЧАГА ОЧИЩЕНЫ · ВЕРНИСЬ К КОСТРУ");}
   state="play";resume();return true;
  }
  if(cave()){
   if(r.phase!=="seek"||(!["safe","risk"].includes(path)&&!(path==="scout"&&caveScoutAllowed())))return false;
   r.path=path;r.risk=path!=="safe";r.phase=r.risk?"archive":"return";
   if(path==="scout")r.scouting=true;
   const spawn=r.mineActor;
   r.escort={x:spawn.x,y:spawn.y,travel:0,moving:false,face:1,coverUntil:0,waiting:""};
   caveReinforce(r.mine,4);state="play";resume();
   toast(caveScouting()?"МАСТЕР ЖДЁТ У ФОНАРЯ · ЗАБЕРИ ЖУРНАЛ И ВЕРНИСЬ":r.risk?"МАСТЕР С ТОБОЙ · ПУТЬ К АРХИВУ":"НЕ ОТРЫВАЙСЯ ОТ МАСТЕРА · ВЕДИ ЕГО К ВХОДУ");return true;
  }
  if(r.phase==="seek"&&["hunt","defend"].includes(path)){
   r.path=path;r.phase=path;
   if(path==="defend")reinforce(7);
   toast(path==="hunt"?"ИДИ ПО СЛЕДУ ДОЗОРНОГО":"ЗАЩИТИ ОГОНЬ · НЕ ПОДПУСКАЙ ВРАГОВ");
  }else if(r.phase==="return"&&["safe","risk"].includes(path)){
   if(path==="safe"){r.phase="extract";return !!finish(true);}
   r.risk=true;r.phase="final";r.boss=null;toast("КАПИТАН ЖДЁТ · ВСЯ ДОБЫЧА НА КОНУ");
  }else return false;
  state="play";resume();return true;
 }
 function update(dt){
  if(!active()||state!=="play")return;
  if(cave()){caveUpdate(dt);return;}
  if(village()){villageUpdate(dt);return;}
  if(abyss()){abyssUpdate(dt);return;}
  if(necropolis()){necropolisUpdate(dt);return;}
  if(cathedral()){cathedralUpdate(dt);return;}
  if(fortress()){fortressUpdate(dt);return;}
  if(swamp()){swampUpdate(dt);return;}
  if(time>=limit){r.expired=true;finish(false);return;}
  if(r.phase==="defend"){
   const contested=enemies.some(e=>!e.dead&&dist(e,r.fire)<52);
   if(dist(p,r.fire)<90&&!contested)r.hold=Math.min(holdRequired,r.hold+dt);
   if(r.hold>=holdRequired*.5&&!r.wave){r.wave=true;reinforce(6);}
   if(r.hold>=holdRequired){r.phase="return";toast("ИМЕНА СОХРАНЕНЫ · ВЕРНИСЬ К КОСТРУ");}
  }
  if((r.phase==="hunt"||r.phase==="final")&&r.boss?.expeditionKilled){
   r.phase=r.phase==="hunt"?"return":"extract";r.boss=null;
   toast("ИМЕНА СОХРАНЕНЫ · ВЕРНИСЬ К КОСТРУ");
  }
  const btn=$("sideQuestInteract");btn.classList.toggle("hidden",!near());
  if(near())btn.textContent=r.phase==="seek"?"ОСМОТРЕТЬ КОСТЁР · E":r.phase==="hunt"?"ВЫЗВАТЬ ДОЗОРНОГО · E":r.phase==="final"?"ВЫЗВАТЬ КАПИТАНА · E":"ВЕРНУТЬСЯ · E";
 }
 function markers(){const t=target();if(abyss())return t?[{x:t.x,y:t.y,color:abyssColor,symbol:"◇",name:r.phase==="return"?"Костёр возвращения":r.phase==="choice"?"Последний осколок":r.phase==="relay"?"Запирающий камень":r.phase==="claimShard"?"Открытый осколок":t.label,track:true}]:[];if(necropolis()){
   const s=r.sites[r.index];if(r.phase==="lure"&&s.holders.every(e=>e.ashOath.released))return s.holders.filter(e=>!e.dead).map(e=>({x:e.x,y:e.y,color:necropolisColor,symbol:"!",name:"Уязвимый страж",track:true}));
   return t?[{x:t.x,y:t.y,color:necropolisColor,symbol:"◇",name:r.phase==="return"?"Костёр возвращения":r.phase==="lure"?"Веди стража через печать":r.phase==="seek"?s.label:"Печать",track:true}]:[];
  }if(cathedral()){
   if(r.phase==="seal")return r.stages[r.index].pedestals.filter(q=>!q.rejected&&!q.claimed).map(q=>({x:q.x,y:q.y,color:cathedralColor,symbol:"◇",name:CathedralSeals.defs[q.symbol].name,track:true}));
   return t?[{x:t.x,y:t.y,color:cathedralColor,symbol:"✦",name:r.phase==="return"?"Костёр возвращения":r.phase==="choice"?"Последняя исповедь":"Кафедра",track:true}]:[];
  }if(fortress())return t?[{x:t.x,y:t.y,color:fortressColor,symbol:"✦",name:r.phase==="return"?"Костёр возвращения":r.phase==="bait"?"Линия для выстрела":t.label,track:true}]:[];if(swamp())return t?[{x:t.x,y:t.y,color:swampColor,symbol:"✦",name:r.phase==="return"?"Костёр возвращения":t.label||"Сухой проход",track:true}]:[];if(village())return t?[{x:t.x,y:t.y,color:villageColor,symbol:"✦",name:r.phase==="return"?"Костёр возвращения":t.label,track:true}]:[];if(cave())return t?[{x:t.x,y:t.y,color:caveColor,symbol:"✦",name:t===r.escort?(r.phase==="rejoin"?"Мастер ждёт у фонаря":"Отставший мастер"):r.phase==="seek"?"Шахтный фонарь":r.phase==="archiveGuard"?"Страж архива":r.phase==="archive"?"Архив шахты":"Вход в шахту",track:true}]:[];return t?[{x:t.x,y:t.y,color,symbol:"✦",name:r.phase==="return"||r.phase==="extract"?"Костёр возвращения":r.phase==="hunt"?"След дозорного":r.phase==="final"?"Капитан":"Погребальный огонь",track:true}]:[];}
 function status(){
  if(!active())return "";
  if(abyss()){
   const t=target(),label=r.phase==="return"?"Вернись другим путём":r.phase==="choice"?"Последний осколок — реши":r.phase==="relay"?"Открой камень за мостом":r.phase==="claimShard"?"Вернись к осколку другим краем":"Найди: "+t.label;
   return "◇ "+label+" · "+r.recovered+"/3 · эхо "+r.echo.echoes.length+(t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"")+" · "+clock(Math.max(0,runLimit()-time));
  }
  if(necropolis()){
   const t=target(),s=r.sites[r.index],n=s.holders.filter(e=>e.ashOath.released).length,dead=s.holders.filter(e=>e.expeditionKilled).length;
   const label=r.phase==="return"?"Вернись к костру":r.phase==="choice"?"Последняя гробница — реши":r.phase==="claim"?"Вспомни павшего у печати":r.phase==="lure"?(n===s.need?"Повергни уязвимых стражей "+dead+"/"+s.need:"Веди через печать · "+n+"/"+s.need):"Найди: "+s.label;
   return "◇ "+(r.westernCrypts?"ЗАПАДНЫЙ ХОД · ":"")+label+(t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"")+" · "+clock(Math.max(0,runLimit()-time));
  }
  if(cathedral()){
   const t=target(),s=r.stages[r.index],distance=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"";
   const label=r.phase==="return"?"Вернись к костру":r.phase==="choice"?"Последняя исповедь — реши":r.phase==="seal"?CathedralSeals.clue(s):s.read?CathedralSeals.clue(s)+" · вторая страница":"Прочитай: "+s.label;
   return "◇ "+label+distance+" · "+clock(Math.max(0,runLimit()-time));
  }
  if(fortress()){
   const t=target(),distance=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"";
   const label=r.phase==="return"?"Вернись к костру":r.phase==="choice"?"Последний склад — реши":r.phase==="bait"?FortressArsenal.status(r.sites[r.index]):r.phase==="unlock"?"Открой разбитый склад":"Найди: "+t.label;
   return "✦ "+label+distance+" · "+clock(Math.max(0,runLimit()-time));
  }
  if(swamp()){
   const t=target(),distance=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"";
   const label=r.phase==="return"?"Вернись к костру":r.phase==="choice"?"Последний огонь — реши":r.phase==="recover"?"Огонь погас · вернись к фонарю":r.phase==="carrying"?`Пламя ${Math.ceil(r.flame)} с${r.index===3&&r.finalHold>0?" · Розжиг "+Math.floor(100*r.finalHold/SWAMP_IGNITE)+"%":r.wet?" · СЫРОЙ БЕРЕГ":""}`:"Найди сторожевой огонь";
   return "✦ "+label+distance+" · "+clock(Math.max(0,runLimit()-time));
  }
  if(village()){
   const t=target(),distance=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"";
   const label=r.phase==="return"?"Вернись к костру":r.phase==="choice"?"Реши судьбу парных чаш":r.phase==="cleanse"?(r.index>=2?`Чаша · ${t.count}/${t.need} · до перехода ${Math.min(t.need-t.count,2-(t.count-t.turnStart))}`:`Очисти круг · ${t.count}/${t.need}`):`Найди: ${t.label}`;
   return "✦ "+label+distance+" · "+clock(Math.max(0,runLimit()-time));
  }
  if(cave()){
   const t=target(),distance=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"",e=r.escort;
   const label=r.phase==="archiveGuard"?"Одолей стража архива":r.phase==="seek"?"Найди мастера":e?.waiting==="distance"?"Вернись за мастером":e?.waiting==="cover"?"Охраняй мастера — он укрылся":r.phase==="rejoin"?"Вернись за мастером у фонаря":r.phase==="archive"?(caveScouting()?"Забери журнал и вернись за мастером":"Веди мастера к архиву"):"Выведи мастера к входу";
   return "✦ "+label+distance+" · "+clock(Math.max(0,runLimit()-time));
  }
  const t=target(),distText=t?" · "+Math.ceil(dist(p,t)/10)*10+" м":"";
  const label={seek:"Найди костёр",defend:"Защити огонь · "+Math.floor(r.hold)+"/"+holdRequired+" с",hunt:r.boss?"Повергни дозорного":"Найди след дозорного",return:"Вернись к костру",extract:"Возвращение с добычей",final:r.boss?"Повергни капитана":"Найди капитана"}[r.phase];
  return "✦ "+label+distText+" · "+clock(Math.max(0,limit-time));
 }
 function draw(){
  if(!active()||!["play","pause","expedition-choice","upgrade"].includes(state))return;
  if(cave()){caveDraw();return;}
  if(village()){villageDraw();return;}
  if(abyss()){abyssDraw();return;}
  if(necropolis()){necropolisDraw();return;}
  if(cathedral()){cathedralDraw();return;}
  if(fortress()){fortressDraw();return;}
  if(swamp()){swampDraw();return;}
  // The actual camp and ritual sites are made of the existing native forest
  // gravestones/logs/fire; the objective arrow works even without map purchase.
  const t=target();if(!t)return;
  drawFuneralCamp({...r.camp,map:0},true);
  if(r.phase==="seek"||r.phase==="defend")drawFuneralCamp({...r.fire,map:0},r.phase==="defend");
  else if((r.phase==="hunt"||r.phase==="final")&&!r.boss)drawFuneralCamp({...t,map:0},false);
  let x=X(t.x),y=Y(t.y);
  if(r.phase==="defend"){c.save();c.strokeStyle=color;c.globalAlpha=.6;c.lineWidth=2;c.beginPath();c.ellipse(x,y,90,90*.72,0,0,Math.PI*2);c.stroke();c.lineWidth=4;c.globalAlpha=.95;c.beginPath();c.ellipse(x,y,90,90*.72,0,-Math.PI/2,-Math.PI/2+Math.PI*2*r.hold/holdRequired);c.stroke();c.restore();}
  if(x>30&&x<W-30&&y>65&&y<H-100){c.save();c.fillStyle=color;c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-52);c.restore();}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.save();c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.fillStyle=color;c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();c.restore();}
 }
 function settle(win){
  if(cave())return caveSettle(win);
  if(village())return villageSettle(win);
  if(abyss())return abyssSettle(win);
  if(necropolis())return necropolisSettle(win);
  if(cathedral())return cathedralSettle(win);
  if(fortress())return fortressSettle(win);
  if(swamp())return swampSettle(win);
  if(!active()||state==="over"||win&&(r.phase!=="extract"||p.hp<=0||dist(p,r.camp)>42||time>=limit)||!Economy.beginSettlement())return false;
  r.settled=true;
  const earned=win?reward(r.risk):0;
  if(win){save.gold+=earned;const q=save.expeditionFire&&typeof save.expeditionFire==="object"?save.expeditionFire:{};save.expeditionFire={clears:Math.max(0,Math.floor(+q.clears||0))+1,risks:Math.max(0,Math.floor(+q.risks||0))+(r.risk?1:0),best:Math.max(0,+q.best||0,level+1)};}
  store();window.DeathReview?.finish(win?"win":p.hp<=0?"dead":"exit");RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold:earned,duration:time,hp:p.hp,maxHp:p.max,outcome:win?"win":p.hp<=0?"dead":"exit",player:p});
  $("sideQuestInteract").classList.add("hidden");state="over";soundtrack.pause();release();GuardianArena.reset();DragonCompanion.reset();
  const summaryHtml=`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ЭКСПЕДИЦИЯ · ${title}</div><h2>${win?"ДОЗОР УПОКОЕН":r.expired?"ОГОНЬ ПОГАС":p.hp<=0?"ТЫ ПАЛ":"ЭКСПЕДИЦИЯ ПРЕРВАНА"}</h2><p>${win?(r.risk?"Капитан упокоен.":"Имена возвращены."):"Добыча осталась в лесу."}<br>${clock(time)} · ${kills} врагов · уровень ${p.lv}</p><p class="gold">+${earned} ◈</p>${ExpeditionLedger.footer(win,r.risk)}<button class="full start" onclick="Expedition.begin()">ЕЩЁ РАЗ</button><button class="full" onclick="main()">В МЕНЮ</button></div>`;RunAnalytics.setSummary(summaryHtml);panel(summaryHtml);return true;
 }
 function caveReinforce(site,count){
  const kinds=[13,14,15,16,(r.phase==="return"||r.phase==="rejoin")&&r.logRecovered?20:17];
  let made=0;
  for(let i=0;i<count&&enemies.length<125;i++){
   const angle=i*2.399+r.ambushes*.7,spot=LocationGeometry.free(1,site.x+Math.cos(angle)*155,site.y+Math.sin(angle)*155,13);
   if(dist(p,spot)<105)continue;
   const before=enemies.length;spawn(false,kinds[i%kinds.length]);if(enemies.length===before)continue;
   const enemy=enemies.at(-1);enemy.x=spot.x;enemy.y=spot.y;enemy.expeditionId=r.id;enemy.expeditionRole="rescue";r.targets.push(enemy);made++;
  }
  r.ambushes++;GameEvents.emit("expedition:rescue-wave",{id:r.id,made});
 }
 function caveOffer(){
  if(r.phase==="seek"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${caveColor}"><div class="eyebrow">ШАХТНЫЙ ФОНАРЬ</div><h2>Мастер жив</h2><p>«Я дойду, но быстро не побегу. В архиве ещё лежит журнал погибших. Если решишь идти туда, держись рядом.»</p><button class="full start" onclick="Expedition.choose('safe')">Вывести мастера · ${caveReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Вместе забрать журнал · ${caveReward(true)} ◈</button>${caveScoutAllowed()?`<button class="full" onclick="Expedition.choose('scout')">Оставить мастера у фонаря · ${caveReward(true)} ◈<small>Один сходи в архив, одолей стража, забери журнал и вернись за мастером. Лишний путь, но не придётся вести его в бой. Без мастера возвращение не оплачивается.</small></button>`:""}</div>`);return true;
  }
  if(r.phase==="archive"){
   if(!r.guardDefeated){
    const before=enemies.length;spawn(true);if(enemies.length===before)return false;const guard=enemies.at(-1),loc=LocationGeometry.free(1,r.archive.x+130,r.archive.y,26);
    guard.x=loc.x;guard.y=loc.y;guard.miniBoss=true;guard.economyWave=undefined;guard.expeditionId=r.id;guard.expeditionRole="archiveGuard";guard.bossTitle="СТРАЖ АРХИВА";r.boss=guard;r.targets.push(guard);r.phase="archiveGuard";
    toast(caveScouting()?"МАСТЕР У ФОНАРЯ · УНИЧТОЖЬ СТРАЖА":"МАСТЕР УКРЫЛСЯ · УНИЧТОЖЬ СТРАЖА");return true;
   }
   r.logRecovered=true;r.phase=caveScouting()?"rejoin":"return";r.escort.waiting=caveScouting()?"scout":"";caveReinforce(r.archive,5);
   toast(caveScouting()?"ЖУРНАЛ ВЗЯТ · ВЕРНИСЬ ЗА МАСТЕРОМ К ФОНАРЮ":"ЖУРНАЛ ВЗЯТ · ВЫВЕДИ МАСТЕРА К ВХОДУ");GameEvents.emit("expedition:mine-log",{id:r.id});return true;
  }
  if(r.phase==="rejoin"&&caveScouting()&&r.logRecovered&&r.guardDefeated){
   r.scoutReturned=true;r.phase="return";r.escort.waiting="";
   toast("МАСТЕР С ТОБОЙ · ВЕДИ ЕГО К ВХОДУ");return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!caveSettle(true);}
  return false;
 }
 function caveUpdate(dt){
  if(time>=runLimit()){r.expired=true;caveSettle(false);return;}
  if(r.phase==="archiveGuard"&&r.boss?.expeditionKilled){r.guardDefeated=true;r.boss=null;r.phase="archive";toast("СТРАЖ ПОВЕРЖЕН · ВОЗЬМИ ЖУРНАЛ");}
  const e=r.escort;
  if(e&&caveScouting()){
   e.waiting="scout";e.moving=false;
  }else if(e){
   const n=dist(p,e),dest=r.phase==="archive"||r.phase==="archiveGuard"?r.archive:r.camp;
   // The master is not a second damage actor with invisible HP. He hides
   // while enemies are physically nearby or the escort just took a real hit.
   const contested=caveEscortContested(e);
   e.waiting=r.phase==="archiveGuard"?"guard":n>LEASH?"distance":contested||e.coverUntil>time?"cover":"";
   e.moving=false;
   // Once in the final safe pocket he does not follow the player away again.
   if(!e.waiting&&dist(e,dest)>35&&n>30){
    const dx=p.x-e.x,dy=p.y-e.y,step=Math.min(ESCORT_SPEED*dt,n-25),x=e.x,y=e.y;
    if(step>0)LocationGeometry.steer(1,e,dx/n*step,dy/n*step,12,1);
    const traveled=Math.hypot(e.x-x,e.y-y);if(traveled>.001){e.travel+=traveled;e.moving=true;if(Math.abs(e.x-x)>.03)e.face=e.x>x?1:-1;}
   }
   if(e.moving&&e.travel>=r.nextAmbush&&r.ambushes<5&&dist(e,dest)>90){r.nextAmbush+=650;caveReinforce(e,3);}
  }
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready)btn.textContent=r.phase==="seek"?"ПОГОВОРИТЬ · E":r.phase==="archive"?"ЗАБРАТЬ ЖУРНАЛ · E":r.phase==="rejoin"?"ЗА МАСТЕРОМ · E":"ВЫЙТИ ВМЕСТЕ · E";
 }
 function caveDraw(){
  const drawPost=(site,kind)=>{
   const x=X(site.x),y=Y(site.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
   // Real GRIMBORN Cave lantern and native encounter chest, no foreign prop.
   LocationVisuals.drawStatic({kind:"minersLantern",x:site.x-20,y:site.y+5,w:20,h:22,map:1,variant:0});
   LocationVisuals.drawStatic({kind:"minersLantern",x:site.x+20,y:site.y+4,w:20,h:22,map:1,variant:1});
   if(kind==="archive")EncounterPropArt.draw("chest",x+33,y+3,43,38);
   if(kind==="camp")LocationVisuals.drawStatic({kind:"minersLantern",x:site.x-6,y:site.y-25,w:18,h:20,map:1,variant:2});
  };
  drawPost(r.camp,"camp");drawPost(r.mine,"mine");
  if(r.phase==="seek")encounterPerson(X(r.mineActor.x),Y(r.mineActor.y),"#9bb2b5","smith",0,false,1);
  if(r.risk)drawPost(r.archive,"archive");
  const e=r.escort;if(e){const x=X(e.x),y=Y(e.y);if(x>-45&&x<W+45&&y>-56&&y<H+45){
   encounterPerson(x,y,"#9bb2b5","smith",e.travel,e.moving,e.face);
   if(!caveScouting()){c.save();c.strokeStyle=e.waiting==="cover"?"#da9a63":caveColor;c.globalAlpha=.7;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,13,7,0,0,Math.PI*2);c.stroke();c.restore();}
  }}
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=caveColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-52);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 // Both regional expeditions use the same settlement and per-difficulty
 // accounting. Forest's historical reward ledger remains untouched.
 function regionalSettle(win,{key,rewards,valid,title,color,success,expired,detail,loss}){
  if(!active()||state==="over"||win&&(r.phase!=="extract"||p.hp<=0||dist(p,r.camp)>42||time>=runLimit()||!valid())||!Economy.beginSettlement())return false;
  r.settled=true;const earned=win?rewards(r.risk):0;
  if(win){save.gold+=earned;const q=save[key]&&typeof save[key]==="object"?save[key]:{};save[key]={clears:Math.max(0,Math.floor(+q.clears||0))+1,risks:Math.max(0,Math.floor(+q.risks||0))+(r.risk?1:0),best:Math.max(0,+q.best||0,level+1),clearMask:mask(q,"clearMask")|bit(),riskMask:mask(q,"riskMask")|(r.risk?bit():0)};}
  store();window.DeathReview?.finish(win?"win":p.hp<=0?"dead":"exit");RunAnalytics.finish({ownerId:"solo",hero,map,difficulty:level,level:p.lv,kills,gold:earned,duration:time,hp:p.hp,maxHp:p.max,outcome:win?"win":p.hp<=0?"dead":"exit",player:p});
  $("sideQuestInteract").classList.add("hidden");state="over";soundtrack.pause();release();GuardianArena.reset();DragonCompanion.reset();
  const summaryHtml=`<div class="curse-card" style="--soul-color:${color}"><div class="eyebrow">ЭКСПЕДИЦИЯ · ${title}</div><h2>${win?success:r.expired?expired:p.hp<=0?"ТЫ ПАЛ":"ЭКСПЕДИЦИЯ ПРЕРВАНА"}</h2><p>${win?detail():loss}<br>${clock(time)} · ${kills} врагов · уровень ${p.lv}</p><p class="gold">+${earned} ◈</p>${ExpeditionLedger.footer(win,r.risk)}<button class="full start" onclick="Expedition.begin()">ЕЩЁ РАЗ</button><button class="full" onclick="main()">В МЕНЮ</button></div>`;RunAnalytics.setSummary(summaryHtml);panel(summaryHtml);return true;
 }
 function caveSettle(win){
  return regionalSettle(win,{key:"expeditionCave",rewards:caveReward,valid:()=>!!r.escort&&dist(r.escort,r.camp)<=64&&(!r.scouting||r.scoutReturned===true)&&(!r.risk||r.logRecovered&&r.guardDefeated),title:caveName,color:caveColor,success:"МАСТЕР СПАСЁН",expired:"ШАХТА ЗАКРЫЛАСЬ",detail:()=>r.risk?"Мастер и журнал доставлены.":"Мастер вышел живым.",loss:"Мастер остался под землёй."});
 }
 function villageSettle(win){
  return regionalSettle(win,{key:"expeditionVillage",rewards:villageReward,valid:()=>r.riteDone===(r.risk?4:2)&&r.path!==null,title:villageName,color:villageColor,success:"СКВЕРНА СОЖЖЕНА",expired:"ПЕПЕЛ ОСТЫЛ",detail:()=>r.risk?"Четыре очага очищены. Имена погибших сохранены.":"Два очага очищены.",loss:"Обряд остался незавершённым."});
 }
 function villageReinforce(site){
  if(site.wave)return;site.wave=true;
  const n=r.index<2?6:8;
  // Only one wave per physical site. Normal map spawns continue independently.
  for(let i=0;i<n&&enemies.length<125;i++){
   const a=i*2.399+r.index*.7,rr=site.radius+60;
   const spot=LocationGeometry.free(2,site.x+Math.cos(a)*rr,site.y+Math.sin(a)*rr,13);
   if(dist(p,spot)<105||dist(spot,site)<=site.radius)continue;
   const before=enemies.length;if(r.index>=2&&i===0&&VillageSpecials.forced(60))spawn(false,60);else spawn(false);if(enemies.length===before)continue;
   const enemy=enemies.at(-1);enemy.x=spot.x;enemy.y=spot.y;enemy.expeditionId=r.id;enemy.expeditionRole="rite";r.targets.push(enemy);
  }
 }
 function villageOffer(){
  if(r.phase==="seek"){
   r.phase="cleanse";const site=r.sites[r.index];site.turnStart=site.count;villageReinforce(site);
   toast("КРУГ ЗАЖЖЁН · ЗАСЧИТЫВАЮТСЯ УБИТЫЕ ВНУТРИ");return true;
  }
  if(r.phase==="choice"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${villageColor}"><div class="eyebrow">ДВА ОЧАГА ОЧИЩЕНЫ</div><h2>Последние чаши</h2><p>Обряд можно завершить. Но на окраине ещё две связанные чаши. После каждых двух уничтоженных внутри круга врагов огонь переходит к другой чаше. Придётся несколько раз перебежать между ними, а время продолжит идти.</p><button class="full start" onclick="Expedition.choose('safe')">Возвращение · ${villageReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Парные чаши · ${villageReward(true)} ◈</button></div>`);return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!villageSettle(true);}
  return false;
 }
 function villageUpdate(){
  if(time>=runLimit()){r.expired=true;villageSettle(false);return;}
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready)btn.textContent=r.phase==="seek"?"ЗАЖЕЧЬ КРУГ · E":r.phase==="choice"?"ВЫБРАТЬ ПУТЬ · E":"ЗАВЕРШИТЬ ОБРЯД · E";
 }
 function villageDeath(e){
  if(!village()||!active()||state!=="play"||p.hp<=0||r.phase!=="cleanse"||e.big||e.killOwnerId!=="solo"||e.riteCredited)return;
  const site=r.sites[r.index];
  if(site.done||dist(e,site)>site.radius||dist(p,site)>site.radius+100||LocationGeometry.firstBlock(2,site.x,site.y,e.x-site.x,e.y-site.y,0))return;
  e.riteCredited=true;site.count++;
  GameEvents.emit("expedition:rite-kill",{id:r.id,index:r.index,count:site.count,x:e.x,y:e.y});
  if(site.count>=site.need){site.done=true;r.riteDone++;}
  if(r.index<2){
   if(!site.done)return;
   if(r.index===1){r.phase="choice";toast("ДВА КРУГА ЧИСТЫ · МОЖНО РИСКНУТЬ");}
   else{r.index++;r.phase="seek";toast("ОЧАГ ОЧИЩЕН · НАЙДИ СЛЕДУЮЩИЙ");}
   return;
  }
  if(r.riteDone===4){r.phase="return";toast("ОБЕ ЧАШИ ЧИСТЫ · ВЕРНИСЬ К КОСТРУ");return;}
  // Paired cups alternate their active ward after exactly two accepted kills.
  // Already-earned counts persist, and returning does not spawn another wave.
  const other=5-r.index;if(!r.sites[other].done&&(site.done||site.count-site.turnStart>=2)){
   r.index=other;r.phase="seek";toast("ОГОНЬ ПЕРЕШЁЛ · ЗАЖГИ ДРУГУЮ ЧАШУ");
  }
 }
 function villageDraw(){
  const show=(site,lit,done=false)=>{
   const x=X(site.x),y=Y(site.y);if(x<-140||x>W+140||y<-140||y>H+140)return;
   // The existing native dark grave and firepit assets, not gold-alter loot.
   EncounterPropArt.draw("grave",x+22,y-15,37,43);
   if(lit)encounterFlame(x,y+3,"#d69d63",1);
   else EncounterPropArt.draw("firepit",x,y+8,35,24);
   if(done){c.save();c.fillStyle="#dcb98a";c.font="bold 13px sans-serif";c.textAlign="center";c.fillText("✓",x,y-34);c.restore();}
  };
  show(r.camp,true);
  for(const [i,s] of r.sites.entries())if(i<2||r.risk)show(s,r.phase==="cleanse"&&r.index===i,s.done);
  if(r.phase==="cleanse"){
   const s=r.sites[r.index],x=X(s.x),y=Y(s.y),rx=Math.abs(X(s.x+s.radius)-x),ry=Math.abs(Y(s.y+s.radius)-y);
   c.save();c.strokeStyle=villageColor;c.lineWidth=2;c.globalAlpha=.72;c.setLineDash([9,7]);c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.stroke();c.setLineDash([]);c.globalAlpha=.92;c.beginPath();c.ellipse(x,y,rx,ry,0,-Math.PI/2,-Math.PI/2+Math.PI*2*s.count/s.need);c.stroke();c.restore();
  }
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=villageColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-52);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 function abyssWave(s){
  for(let i=0;i<(r.index===2?10:4)&&enemies.length<125;i++){
   const a=2.399*i+r.index,spot=LocationGeometry.free(7,s.x+Math.cos(a)*175,s.y+Math.sin(a)*175,13),before=enemies.length;
   if(dist(p,spot)<105)continue;
   if(r.index===2&&i===0&&nightForcedAllowed(59))spawn(false,59);else spawn(false);
   if(enemies.length===before)continue;const e=enemies.at(-1);e.x=spot.x;e.y=spot.y;e.expeditionId=r.id;e.expeditionRole="echo-wave";r.targets.push(e);
  }
 }
 function abyssOffer(){
  const s=r.sites[r.index];
  if(r.phase==="seek"&&r.index>0){
   if(s.primed)return false;s.primed=true;r.phase="relay";abyssWave(s);toast("ОСКОЛОК ЗАПЕРТ · КАМЕНЬ ЗА МОСТОМ");return true;
  }
  if(r.phase==="relay"){
   if(!s.primed||s.unlocked)return false;s.unlocked=true;r.phase="claimShard";particle(s.relay.x,s.relay.y,abyssColor,8);GameEvents.emit("expedition:echo-relay",{id:r.id,index:r.index});
   toast("КАМЕНЬ ОТКРЫТ · ВЕРНИСЬ ДРУГИМ КРАЕМ");return true;
  }
  if(r.phase==="seek"&&r.index===0||r.phase==="claimShard"&&s.unlocked){
   if(s.done)return false;s.done=true;r.recovered++;s.takenAt=time;particle(s.x,s.y,abyssColor,12);if(r.index===0)abyssWave(s);GameEvents.emit("expedition:echo-shard",{id:r.id,index:r.index});
   if(r.index===0){AbyssEchoTrail.activate(r.echo,1);r.index=1;toast("ЭХО ПРОСНУЛОСЬ · НЕ ПОВТОРЯЙ СВОИ ШАГИ");}
   else if(r.index===1){r.phase="choice";toast("ДВА ОСКОЛКА · ВЫБЕРИ ПУТЬ");}
   else{r.phase="return";toast("ТРИ ОСКОЛКА · ВЕРНИСЬ");}return true;
  }
  if(r.phase==="choice"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${abyssColor}"><div class="eyebrow">ДВА ОСКОЛКА СОБРАНЫ</div><h2>Сердце следа</h2><p>Третий осколок разбудит второе эхо, следующее через 1,85 секунды. Не пересекай две старые траектории; сохрани добычу, вернувшись другим путём.</p><button class="full start" onclick="Expedition.choose('safe')">Возвращение · ${abyssReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Сердце следа · ${abyssReward(true)} ◈</button></div>`);return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!abyssSettle(true);}return false;
 }
 function abyssUpdate(dt){
  if(time>=runLimit()){r.expired=true;abyssSettle(false);return;}
  AbyssEchoTrail.advance(r.echo);if(resolvePlayerLethal())return;
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready)btn.textContent=r.phase==="seek"?(r.index===0?"ЗАБРАТЬ ОСКОЛОК · E":"ОСМОТРЕТЬ ПЕЧАТЬ · E"):r.phase==="relay"?"ОТКРЫТЬ КАМЕНЬ · E":r.phase==="claimShard"?"ЗАБРАТЬ ОСКОЛОК · E":r.phase==="choice"?"ВЫБРАТЬ ПУТЬ · E":"ВЕРНУТЬСЯ · E";
 }
 function abyssDraw(){
  EncounterPropArt.draw("firepit",X(r.camp.x),Y(r.camp.y)+8,35,24);
  for(const [i,s] of r.sites.entries())if(i<2||r.risk)AbyssEchoTrail.drawSite(s,i===r.index&&["seek","relay","claimShard"].includes(r.phase),i);
  AbyssEchoTrail.draw(r.echo);
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=abyssColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("◇",x,y-48);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 function abyssSettle(win){
  return regionalSettle(win,{key:"expeditionAbyss",rewards:abyssReward,valid:()=>r.recovered===(r.risk?3:2)&&r.path!==null,title:abyssName,color:abyssColor,success:"ОСКОЛКИ ВОЗВРАЩЕНЫ",expired:"СЛЕД ПОГЛОЩЁН",detail:()=>r.risk?"Три осколка доставлены. Эхо больше не следует.":"Два осколка доставлены.",loss:"Осколки остались в Бездне."});
 }
 function necropolisTarget(){
  if(r.phase==="return"||r.phase==="extract")return r.camp;
  const s=r.sites[r.index];if(r.phase==="seek")return s.source;
  if(r.phase==="lure"){if(s.holders.some(e=>!e.ashOath.released))return NecropolisAshes.lurePoint(s);return s.holders.filter(e=>!e.dead).sort((a,b)=>dist(p,a)-dist(p,b))[0]||s;}
  return s;
 }
 function necropolisWave(s){
  for(let i=0;i<(r.index===2?9:5)&&enemies.length<125;i++){
   const a=2.399*i+r.index,spot=LocationGeometry.free(6,s.x+Math.cos(a)*170,s.y+Math.sin(a)*170,13),before=enemies.length;
   if(dist(p,spot)<105)continue;
   if(r.index===2&&i===0&&nightForcedAllowed(58))spawn(false,58);else spawn(false);
   if(enemies.length===before)continue;const e=enemies.at(-1);e.x=spot.x;e.y=spot.y;e.expeditionId=r.id;e.expeditionRole="ash-wave";r.targets.push(e);
  }
 }
 function necropolisOffer(){
  const s=r.sites[r.index];
  if(r.phase==="seek"){
   if(s.started)return false;
   for(let i=0;i<s.need;i++){
    const before=enemies.length;spawn(false,i?34:33);if(enemies.length===before)return false;
    const e=enemies.at(-1),loc=s.spawns[i];e.x=loc.x;e.y=loc.y;NecropolisAshes.bind(e,s,i,r.id);r.targets.push(e);
   }
   s.started=true;r.phase="lure";necropolisWave(s);toast("СТРАЖ СВЯЗАН · ВЕДИ ЕГО ЧЕРЕЗ ПЕЧАТЬ");return true;
  }
  if(r.phase==="claim"){
   if(s.done||!NecropolisAshes.advance(s))return false;
   s.done=true;r.recovered++;particle(s.x,s.y,necropolisColor,10);GameEvents.emit("expedition:ash-recovered",{id:r.id,index:r.index});
   if(r.index===0){r.index=1;r.phase="seek";toast("ПЕРВЫЙ ОБЕТ СНЯТ");}
   else if(r.index===1){r.phase="choice";toast("ДВА ОБЕТА СНЯТЫ · ВЫБЕРИ ПУТЬ");}
   else{r.phase="return";toast("ПРАХ СОБРАН · ВЕРНИСЬ");}return true;
  }
  if(r.phase==="choice"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${necropolisColor}"><div class="eyebrow">ДВА ОБЕТА СНЯТЫ</div><h2>Последняя гробница</h2><p>Два связанных врага охраняют последний прах. Выведи обоих сквозь печать, затем победи. Или возвращайся к костру с найденным.</p><button class="full start" onclick="Expedition.choose('safe')">Возвращение · ${necropolisReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Последний обет · ${necropolisReward(true)} ◈</button></div>`);return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!necropolisSettle(true);}return false;
 }
 function necropolisUpdate(dt){
  if(time>=runLimit()){r.expired=true;necropolisSettle(false);return;}
  if(r.phase==="lure"&&NecropolisAshes.advance(r.sites[r.index])){r.phase="claim";toast("СТРАЖИ УПОКОЕНЫ · ВЕРНИСЬ К ПЕЧАТИ");}
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready)btn.textContent=r.phase==="seek"?"СНЯТЬ ПЕЧАТЬ СКЛЕПА · E":r.phase==="claim"?"ЗАБРАТЬ ПРАХ · E":r.phase==="choice"?"ВЫБРАТЬ ПУТЬ · E":"ВЕРНУТЬСЯ · E";
 }
 function necropolisDraw(){
  EncounterPropArt.draw("firepit",X(r.camp.x),Y(r.camp.y)+8,35,24);
  for(const [i,s] of r.sites.entries())if(i<2||r.risk)NecropolisAshes.draw(s,i===r.index&&r.phase==="lure");
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=necropolisColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("◇",x,y-40);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 function necropolisSettle(win){
  return regionalSettle(win,{key:"expeditionNecropolis",rewards:necropolisReward,valid:()=>r.recovered===(r.risk?3:2)&&r.path!==null,title:necropolisName,color:necropolisColor,success:"ПРАХ ВОЗВРАЩЁН",expired:"СКЛЕПЫ ЗАКРЫЛИСЬ",detail:()=>r.risk?"Три обета разомкнуты.":"Два обета разомкнуты.",loss:"Прах остался в гробницах."});
 }
 function cathedralTarget(){
  if(r.phase==="return"||r.phase==="extract")return r.camp;
  const s=r.stages[r.index];if(r.phase==="read")return CathedralSeals.nextLectern(s);
  if(r.phase==="seal")return s.pedestals.filter(v=>!v.rejected&&!v.claimed).sort((a,b)=>dist(p,a)-dist(p,b))[0]||null;
  return s.pedestals.find(v=>v.claimed)||s.lectern;
 }
 function cathedralWave(at,count,role){
  for(let i=0;i<count&&enemies.length<125;i++){
   const a=2.399*i+r.index,rr=150,spot=LocationGeometry.free(5,at.x+Math.cos(a)*rr,at.y+Math.sin(a)*rr,13),before=enemies.length;
   if(dist(p,spot)<105)continue;
   if(r.index===2&&i===0&&(role==="claim"||role==="clue")&&nightForcedAllowed(57))spawn(false,57);else spawn(false);
   if(enemies.length===before)continue;const e=enemies.at(-1);e.x=spot.x;e.y=spot.y;e.expeditionId=r.id;e.expeditionRole="seal-"+role;r.targets.push(e);
  }
 }
 function cathedralOffer(){
  const s=r.stages[r.index];
  if(r.phase==="read"){
   if(!CathedralSeals.read(s))return false;
   if(r.index===2&&s.read===1&&!s.clueWave){s.clueWave=true;cathedralWave(s.lectern,6,"clue");}
   toast(CathedralSeals.clue(s).toUpperCase());
   if(s.read===s.clues.length)r.phase="seal";
   return true;
  }
  if(r.phase==="seal"){
   const pt=CathedralSeals.nearby(s),result=CathedralSeals.decide(s,pt);
   if(result===null)return false;
   if(!result){
    r.mistakes++;cathedralWave(pt,r.index===2?6:4,"wrong");toast("ЛОЖНЫЙ ЛИК · ЗАСАДА");
    if(r.index===2){r.risk=false;r.path="safe";r.phase="return";toast("ПОСЛЕДНЯЯ ЗАПИСЬ УТРАЧЕНА · ВЕРНИСЬ С ДВУМЯ");}
    return true;
   }
   if(!s.wave){s.wave=true;cathedralWave(pt,r.index===2?9:5,"claim");}
   r.recovered++;particle(pt.x,pt.y,"#dbc7a1",10);GameEvents.emit("expedition:cathedral-seal",{id:r.id,index:r.index});
   if(r.index===0){r.index=1;r.phase="read";toast("ПЕРВОЕ ИМЯ СОХРАНЕНО");}
   else if(r.index===1){r.phase="choice";toast("ДВА ИМЕНИ · ВЫБЕРИ ПУТЬ");}
   else{r.phase="return";toast("ТРИ ИМЕНИ СОХРАНЕНЫ · ВЕРНИСЬ");}
   return true;
  }
  if(r.phase==="choice"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${cathedralColor}"><div class="eyebrow">ДВА ИМЕНИ СОХРАНЕНЫ</div><h2>Последняя исповедь</h2><p>Две страницы исключат по одному ложному лику. Прочти обе. Право на третью запись теряется при первой ошибке, но две прежние можно вынести.</p><button class="full start" onclick="Expedition.choose('safe')">Возвращение · ${cathedralReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Последняя исповедь · ${cathedralReward(true)} ◈</button></div>`);return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!cathedralSettle(true);}
  return false;
 }
 function cathedralUpdate(dt){
  if(time>=runLimit()){r.expired=true;cathedralSettle(false);return;}
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready){const pt=r.phase==="seal"?CathedralSeals.nearby(r.stages[r.index]):null;btn.textContent=r.phase==="read"?"ПРОЧИТАТЬ · E":pt?"ВЫБРАТЬ "+CathedralSeals.defs[pt.symbol].name.toUpperCase()+" · E":r.phase==="choice"?"ВЫБРАТЬ ПУТЬ · E":"ВЕРНУТЬСЯ · E";}
 }
 function cathedralDraw(){
  EncounterPropArt.draw("firepit",X(r.camp.x),Y(r.camp.y)+8,35,24);
  for(const [i,s] of r.stages.entries())if(i<2||r.risk||s.read)CathedralSeals.draw(s,i===r.index&&r.phase==="seal");
  if(r.phase==="seal")return;
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=cathedralColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-45);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 function cathedralSettle(win){
  return regionalSettle(win,{key:"expeditionCathedral",rewards:cathedralReward,valid:()=>r.recovered===(r.risk?3:2)&&r.path!==null,title:cathedralName,color:cathedralColor,success:"ИМЕНА СОХРАНЕНЫ",expired:"ЛИКИ УМОЛКЛИ",detail:()=>r.risk?"Три имени возвратились в летопись.":"Два имени возвратились в летопись.",loss:"Имена остались в Соборе."});
 }
 function fortressTarget(){
  if(r.phase==="return"||r.phase==="extract")return r.camp;
  const s=r.sites[r.index];return r.phase==="bait"?s.bait:s;
 }
 function fortressOffer(){
  const s=r.sites[r.index];
  if(r.phase==="seek"){
   if(!FortressArsenal.begin(s))return false;r.phase="bait";
   if(!s.wave){s.wave=true;for(let i=0;i<(r.index===2?8:5)&&enemies.length<125;i++){
    const a=2.399*i+r.index,rr=160,spot=LocationGeometry.free(4,s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr,13),before=enemies.length;
    if(dist(p,spot)<105)continue;
    if(r.index===2&&i===0&&nightForcedAllowed(56))spawn(false,56);else spawn(false);
    if(enemies.length===before)continue;const enemy=enemies.at(-1);enemy.x=spot.x;enemy.y=spot.y;enemy.expeditionId=r.id;enemy.expeditionRole="arsenal";r.targets.push(enemy);
   }}
   toast("БАШНЯ ПРОСНУЛАСЬ · ВЫЙДИ ЗА СУНДУК");return true;
  }
  if(r.phase==="unlock"&&s.breached&&!s.opened&&!s.active){
   s.opened=true;s.openedAt=time;r.recovered++;particle(s.x,s.y,"#d4ab72",8);GameEvents.emit("expedition:arsenal-open",{id:r.id,index:r.index});
   if(r.index===0){r.index=1;r.phase="seek";toast("ПЕРВЫЙ СКЛАД ОТКРЫТ");}
   else if(r.index===1){r.phase="choice";toast("ДВА СКЛАДА · ВЫБЕРИ ПУТЬ");}
   else{r.phase="return";toast("СКЛАД МАРШАЛА ОТКРЫТ · ВЕРНИСЬ");}
   return true;
  }
  if(r.phase==="choice"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${fortressColor}"><div class="eyebrow">ДВА СКЛАДА ОТКРЫТЫ</div><h2>Склад маршала</h2><p>В дальнем арсенале две железные цепи. Их разбивают два разных выстрела башни. Или забери припасы и возвращайся к костру.</p><button class="full start" onclick="Expedition.choose('safe')">Возвращение · ${fortressReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Склад маршала · ${fortressReward(true)} ◈</button></div>`);return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!fortressSettle(true);}
  return false;
 }
 function fortressUpdate(dt){
  if(time>=runLimit()){r.expired=true;fortressSettle(false);return;}
  if(r.phase==="bait"&&FortressArsenal.update(r.sites[r.index],dt))r.phase="unlock";
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready)btn.textContent=r.phase==="seek"?"ОСМОТРЕТЬ ЗАМОК · E":r.phase==="unlock"?"ОТКРЫТЬ СКЛАД · E":r.phase==="choice"?"ВЫБРАТЬ ПУТЬ · E":"ВЕРНУТЬСЯ · E";
 }
 function fortressDraw(){
  EncounterPropArt.draw("firepit",X(r.camp.x),Y(r.camp.y)+8,35,24);
  for(const [i,s] of r.sites.entries())if(i<2||r.risk)FortressArsenal.draw(s);
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=fortressColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-(r.phase==="bait"?15:45));}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 function fortressSettle(win){
  return regionalSettle(win,{key:"expeditionFortress",rewards:fortressReward,valid:()=>r.recovered===(r.risk?3:2)&&r.path!==null,title:fortressName,color:fortressColor,success:"АРСЕНАЛ ВОЗВРАЩЁН",expired:"БАШНИ ЗАКРЫЛИ ПУТЬ",detail:()=>r.risk?"Три склада открыты, припасы в безопасности.":"Два склада открыты, припасы спасены.",loss:"Арсенал остался за стенами."});
 }
 function swampTarget(){
  if(r.phase==="return"||r.phase==="extract")return r.camp;
  if(r.phase==="recover")return r.lamps[r.last];
  const dest=r.lamps[r.index];
  if(r.phase==="carrying"&&r.index===3&&r.pathIndex<r.riskPath.length&&LocationGeometry.firstBlock(3,p.x,p.y,dest.x-p.x,dest.y-p.y,12))return r.riskPath[r.pathIndex];
  return dest;
 }
 function swampStartCarry(){
  // Fixed, visible allowance derived from the verified dry route length and
  // the slowest original walking speed (70). No hidden time scaling.
  const source=r.lamps[r.last],dest=r.lamps[r.index],route=r.index===3?[source,...r.riskPath,dest]:[source,dest];
  const length=route.slice(1).reduce((n,x,i)=>n+dist(x,route[i]),0);
  r.flameMax=Math.ceil(length/70)+(r.index===3?3:4);r.flame=r.flameMax;
  r.phase="carrying";r.wet=false;r.pathIndex=0;r.finalHold=0;
  if(!r.waves[r.index]){
   r.waves[r.index]=true;
   for(let i=0;i<(r.index===3?10:4)&&enemies.length<125;i++){
    // The voluntary final leg is exposed to a pursuit FROM the dry detour,
    // not simply a pile of enemies waiting beside the final lamp. The
    // normal enemies still chase and attack using their own map AI.
    const anchor=r.index===3&&i>=4?r.riskPath[i<7?0:1]:dest;
    const a=2.399*i+r.index,rr=r.index===3&&i>=4?190:120,spot=LocationGeometry.free(3,anchor.x+Math.cos(a)*rr,anchor.y+Math.sin(a)*rr,13),before=enemies.length;
    if(dist(p,spot)<105)continue;
    if(r.index===3&&i===0&&nightForcedAllowed(55))spawn(false,55);else spawn(false);
    if(enemies.length===before)continue;const enemy=enemies.at(-1);enemy.x=spot.x;enemy.y=spot.y;enemy.expeditionId=r.id;enemy.expeditionRole="beacon";r.targets.push(enemy);
   }
  }
  toast("ПЛАМЯ В ФОНАРЕ · НЕ ДАЙ ЕМУ ПОГАСНУТЬ");
 }
 function swampOffer(){
  if(r.phase==="source"){
   r.lamps[0].lit=true;r.lamps[0].litAt=time;r.last=0;r.index=1;swampStartCarry();return true;
  }
  if(r.phase==="recover"){
   if(r.risk&&r.index===3){
    state="expedition-choice";release();soundtrack.pause();
    panel(`<div class="curse-card" style="--soul-color:${swampColor}"><div class="eyebrow">ПЛАМЯ ПОГАСЛО</div><h2>Последняя попытка?</h2><p>Два маяка уже зажжены. Возьми огонь снова или оставь затерянный маяк и вернись с основной наградой.</p><button class="full start" onclick="Expedition.choose('retry')">Зажечь снова</button><button class="full" onclick="Expedition.choose('safe')">Возвращение · ${swampReward(false)} ◈</button></div>`);return true;
   }
   r.relights++;swampStartCarry();return true;
  }
  if(r.phase==="carrying"){
   const lamp=r.lamps[r.index];if(lamp.lit)return false;lamp.lit=true;lamp.litAt=time;r.litCount++;r.last=r.index;r.flame=0;GameEvents.emit("expedition:beacon-lit",{id:r.id,index:r.index});
   if(r.index===1){r.index=2;swampStartCarry();}
   else if(r.index===2){r.phase="choice";toast("ДВА МАЯКА ГОРЯТ · ВЫБЕРИ ПУТЬ");}
   else{r.phase="return";toast("ТРИ МАЯКА ГОРЯТ · ВЕРНИСЬ К КОСТРУ");}
   return true;
  }
  if(r.phase==="choice"){
   state="expedition-choice";release();soundtrack.pause();
   panel(`<div class="curse-card" style="--soul-color:${swampColor}"><div class="eyebrow">ДВА МАЯКА ГОРЯТ</div><h2>Затерянный огонь</h2><p>Сухая насыпь ведёт ко входу. Можно перенести пламя дальше, за трясину, к третьему фонарю. Его холодный фитиль разгорается 2,4 секунды: двигайся рядом с ним, полученный удар или уход прерывает розжиг. На сыром берегу огонь угасает быстрее. Если он погаснет, возвращайся к этому маяку.</p><button class="full start" onclick="Expedition.choose('safe')">Возвращение · ${swampReward(false)} ◈</button><button class="full" onclick="Expedition.choose('risk')">Затерянный маяк · ${swampReward(true)} ◈</button></div>`);return true;
  }
  if(r.phase==="return"){r.phase="extract";return !!swampSettle(true);}
  return false;
 }
 function swampWet(){
  // Actual water geometry, not a fictional invisible slow field.
  return LocationGeometry.query(3,p.x-28,p.y-28,p.x+28,p.y+28,true).some(o=>o.kind==="bogPool"&&Math.hypot(Math.max(o.x-p.x,0,p.x-o.x-o.w),Math.max(o.y-p.y,0,p.y-o.y-o.h))<=28);
 }
 function swampUpdate(dt){
  if(time>=runLimit()){r.expired=true;swampSettle(false);return;}
  if(r.phase==="carrying"){
   r.wet=swampWet();if(r.wet)r.wetTime+=dt;
   r.flame=Math.max(0,r.flame-dt*(r.wet?1.6:1));
   if(r.index===3&&r.pathIndex<r.riskPath.length){
    const dest=r.lamps[3];
    if(!LocationGeometry.firstBlock(3,p.x,p.y,dest.x-p.x,dest.y-p.y,12))r.pathIndex=r.riskPath.length;
    else if(dist(p,r.riskPath[r.pathIndex])<60)r.pathIndex++;
   }
   if(r.index===3){
    const dest=r.lamps[3];const sheltered=dist(p,dest)<=42&&!LocationGeometry.firstBlock(3,p.x,p.y,dest.x-p.x,dest.y-p.y,0);
    r.finalHold=sheltered?Math.min(SWAMP_IGNITE,r.finalHold+dt):0;
   }
   if(r.flame<=0){r.phase="recover";r.wet=false;r.finalHold=0;toast("ОГОНЬ ПОГАС · ВЕРНИСЬ К ПОСЛЕДНЕМУ МАЯКУ");GameEvents.emit("expedition:beacon-extinguished",{id:r.id,index:r.index});}
  }
  const btn=$("sideQuestInteract"),ready=near();btn.classList.toggle("hidden",!ready);
  if(ready)btn.textContent=r.phase==="source"?"ВЗЯТЬ ОГОНЬ · E":r.phase==="recover"?"ВОССТАНОВИТЬ ОГОНЬ · E":r.phase==="choice"?"ВЫБРАТЬ ПУТЬ · E":r.phase==="return"?"ВЕРНУТЬСЯ · E":"ЗАЖЕЧЬ МАЯК · E";
 }
 function swampDraw(){
  const show=(site,lit,litAt=-1)=>{
   const x=X(site.x),y=Y(site.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
   const f=lit?Math.max(0,Math.min(1,(time-litAt)/.38)):0;
   // Same physical post remains at the fixed point. Only the internal
   // flame fades in; no teleport, collision change or flash over the body.
   SwampBeaconArt.draw(c,"unlit",x,y,52);
   if(f>0){SwampBeaconArt.draw(c,"lit",x,y,52,f);glow(x+9,y-20,25* f,"#d4a669",.08*f);}
  };
  show(r.camp,true,-100);
  for(const [i,s] of r.lamps.entries())if(i<3||r.risk||s.lit)show(s,s.lit,s.litAt);
  if(r.phase==="carrying"&&r.index===3&&r.finalHold>0){
   const q=r.lamps[3],x=X(q.x),y=Y(q.y);c.save();c.lineWidth=2;c.strokeStyle="#b9a170";c.beginPath();c.arc(x,y-38,10,-Math.PI/2,-Math.PI/2+Math.PI*2*r.finalHold/SWAMP_IGNITE);c.stroke();c.restore();
  }
  if(r.phase==="carrying"&&r.flame>0){
   const x=X(p.x),y=Y(p.y),side=p.dx<0?1:-1,moving=Math.hypot(mx||0,my||0)>.08,swing=moving?Math.sin(anim*10)*1.3:0;
   SwampBeaconArt.draw(c,"carry",x+side*9,y-9+swing,15);
   glow(x+side*9,y-14+swing,16,"#d9aa67",.06);
  }
  const t=target();if(!t)return;let x=X(t.x),y=Y(t.y);c.save();c.fillStyle=swampColor;
  if(x>30&&x<W-30&&y>65&&y<H-100){c.font="bold 14px sans-serif";c.textAlign="center";c.fillText("✦",x,y-57);}
  else{const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-34)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-120)/Math.max(1,Math.abs(dy)));c.translate(W/2+dx*k,H/2+dy*k);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(11,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();}
  c.restore();
 }
 function swampSettle(win){
  return regionalSettle(win,{key:"expeditionSwamp",rewards:swampReward,valid:()=>r.litCount===(r.risk?3:2)&&r.path!==null,title:swampName,color:swampColor,success:"ОГНИ ВОЗВРАЩЕНЫ",expired:"ТУМАН ЗАКРЫЛ ПЕРЕПРАВУ",detail:()=>r.risk?"Три маяка показывают живой берег.":"Два маяка снова горят.",loss:"Путь остался во тьме."});
 }
 GameEvents.on("player:hurt",ev=>{
  if(cave()&&active()&&r.escort&&ev.appliedDamage>0&&dist(p,r.escort)<=LEASH)r.escort.coverUntil=Math.max(r.escort.coverUntil,time+1.15);
  if(swamp()&&active()&&r.phase==="carrying"&&ev.appliedDamage>0){
   r.finalHold=0;
   if(time-r.damageAt>=.65){
    r.damageAt=time;const loss=Math.min(r.flame,2.6);r.flame-=loss;r.hitLoss+=loss;
    toast("УДАР · ПЛАМЯ −"+Math.ceil(loss)+" С");
   }
  }
 });
 GameEvents.on("enemy:death",e=>{if(active()&&e.expeditionId===r.id&&e.killOwnerId==="solo")e.expeditionKilled=true;villageDeath(e);});
 return Object.freeze({active,supported,name,prepare,open,begin,offer,choose,update,markers,status,draw,settle,snapshot:()=>r});
})();
