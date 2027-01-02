// Campaign narrative. All narrative facts are durable and local-only.
// The model emits owner-scoped presentation requests. It never sets global
// game state, pauses the simulation, or assumes how a future party shows them.
const CampaignStory=(()=>{
 const voices=Object.freeze({
  keeper:{name:"Ивена · Хранительница углей",sign:"✧",color:"#e5bd82",tone:"спокойно"},
  hero:{name:"Проклятый",sign:"†",color:"#bcc9d8",tone:"тихо"},
  scribe:{name:"Эдрик · Писарь без имени",sign:"✎",color:"#99c4d2",tone:"шёпотом"},
  warden:{name:"Ран · Последний дозорный",sign:"⚔",color:"#cba18b",tone:"хрипло"},
  child:{name:"Лея · Дитя колокола",sign:"♢",color:"#c8d69c",tone:"осторожно"},
  echo:{name:"Мара · Певчая собора",sign:"☾",color:"#bca7dc",tone:"далёким голосом"},
  king:{name:"Альрен · Король мёртвых",sign:"♛",color:"#cfb789",tone:"устало"},
  regent:{name:"Безымянный Регент",sign:"◎",color:"#dc918f",tone:"без выражения"}
 });
 // Every line is authored; the journals never generate or improvise plot.
 // Eight locations, two acts per location, plus a prologue/coda and endings.
 const chapters=[
  {name:"Лес проклятых",title:"I · Долг углей",goal:"Выстоять до появления Хранителя древнего древа и победить его.",clue:"Кольцо на корнях несёт печать королевской казны.",
   arrival:[
    ["keeper","Не шевелись. Ты только что сгорел — и всё же опять дышишь. Радуйся не слишком рано."],
    ["hero","Почему я помню только огонь? Кто оставил на мне эту метку?"],
    ["keeper","Её называют Печатью возвращения. Она возвращает тело, но со временем отнимает имя. Я Ивена. Пока я помню тебя, ты не станешь одним из этих существ."],
    ["keeper","Ищи древнее дерево. Его корни проросли сквозь могилы тех, кто подписал первый обет. Оно знает, чей приказ нас обрёк."],
    ["hero","Тогда я заберу ответ у самого леса."]
   ],
   clear:[
    ["hero","Сердце древа замолчало. Внутри кора обвила металлическое кольцо."],
    ["keeper","Это знак казны Альрена. Значит, лес проклят не случайно — кто-то заплатил за бессмертие целой страны."],
    ["keeper","В пещере под старой шахтой лежат долговые книги. Найди писаря, прежде чем тьма сотрёт и его имя."]
   ]},
  {name:"Пещера",title:"II · Книга мёртвых",goal:"Победить хранителя глубин и восстановить утраченный лист книги.",clue:"Обет был подписан кровью живых и голосами умерших.",
   arrival:[
    ["scribe","Тише. В ответ на каждый громкий звук здесь падает камень. Даже у камней теперь есть память."],
    ["hero","Ты Эдрик? Ивена сказала, что у тебя была книга."],
    ["scribe","Я записывал имена. Король обещал, что ни один солдат больше не умрёт насовсем. Регент обещал цену назвать потом. Я подписался, не спросив второй раз."],
    ["scribe","Печать на тебе повторяет знаки из книги. Но её последний лист хранитель проглотил. Покажи ему, что должники умеют требовать расплаты."]
   ],
   clear:[
    ["scribe","Вот последняя строка: «Вернуть живых, взамен удержать мёртвых». Король получил армию, а смерть потеряла выход."],
    ["hero","Значит, проклятие — договор?"],
    ["scribe","Да. В Кровавой деревне впервые взыскивали плату. Найди там колокольщицу. Она свидетель, а свидетели опаснее мечей."]
   ]},
  {name:"Кровавая деревня",title:"III · Колокол без звона",goal:"Одолеть проклятого старосту и его отделившуюся руку.",clue:"Жители были принесены в жертву без согласия; голос колокола скрыли.",
   arrival:[
    ["child","Не наступай на светлые камни. Там были наши дома. Там ещё пахнет хлебом, когда идёт дождь."],
    ["hero","Ты здесь одна?"],
    ["child","Я Лея. Староста собрал нас у колокола и сказал, что король лечит болезнь. Потом колокол звонил, хотя языка в нём не было."],
    ["child","Внутри старосты стучит тот самый язык. Забери его. Тогда моя мама услышит, что я всё ещё жду её."],
    ["hero","Больше никто не скажет тебе, что жертва была добровольной."]
   ],
   clear:[
    ["child","Я слышу! Не маму... только воду. Но впервые за много дней слышу что-то кроме крика."],
    ["keeper","Колокол звал души к трону, а не к покою. Его язык указывает на Мёртвые топи: там прятали свидетелей."],
    ["hero","Я обещаю вернуться за тобой. Не за бессмертием — за тобой."]
   ]},
  {name:"Мёртвые топи",title:"IV · Болото забвения",goal:"Пройти топи, выстоять перед их хранителем и вернуть украденные имена.",clue:"После каждого возвращения Печать крадёт часть памяти; её нити тянутся к крепости.",
   arrival:[
    ["warden","Стой. Не смотри в воду. В ней увидишь того, кем ты хотел быть, а не того, кем был."],
    ["hero","Ты солдат короля?"],
    ["warden","Был. Ран, последний дозор. Я охранял обоз с людьми. Они не преступники — они отказались от обета. Мы загнали их сюда."],
    ["warden","Когда я умер, костёр вернул меня без лица брата. Следом я потерял его имя. Твоя метка делает то же самое."],
    ["hero","Значит, я могу умереть сколько угодно, но однажды забуду, зачем вставал."],
    ["warden","Вырви у болотного хранителя имена. Пусть хотя бы кто-то уйдёт отсюда не бесследно."]
   ],
   clear:[
    ["warden","Я вспомнил его. Нерон. Мы были обычными людьми до того, как нас превратили в воинов без конца."],
    ["hero","Не бойся. Я сохраню это имя в летописи."],
    ["warden","В крепости лежит приказ об отчислении душ. Под ним стоит подпись Регента. Это дорога к правде, даже если она ведёт к войне."]
   ]},
  {name:"Пепельная крепость",title:"V · Приказ на пепле",goal:"Сломить хранителя крепости и отыскать подлинный приказ об обете.",clue:"Регент изменил обет, чтобы страх и войны питали бездну.",
   arrival:[
    ["warden","Здесь я присягал королю. На этих ступенях я дал обещание защищать живых. Потом приказ стал важнее обещания."],
    ["hero","Король велел жертвовать людьми? Или Регент подменил присягу?"],
    ["scribe","Вот копия оригинала. «Пока уголь горит, ни один из вернувшихся не будет принуждён». Ни слова о захвате душ."],
    ["scribe","Регент добавил строки после подписи. Бездна стала собирать страх, смерть и память. Остановить войну было страшнее для него, чем начать её."],
    ["hero","Я буду искать не виновного по слухам, а того, кто поставил последнюю печать."]
   ],
   clear:[
    ["hero","Под доспехами хранителя — письмо Альрена. Он приказал остановить ритуал, уже слишком поздно."],
    ["warden","Я думал, мой король продал нас. Возможно, он был трусом, но не тем чудовищем, которому я служил."],
    ["scribe","В Соборе Безмолвия хранят подлинный голос присяги. Там Мара одна знает, как услышать его."]
   ]},
  {name:"Собор Безмолвия",title:"VI · Песня без имени",goal:"Победить хранителя собора и вернуть голос обета.",clue:"Слова договора ещё можно изменить голосом проклятого; нельзя заставить души остаться.",
   arrival:[
    ["echo","Когда впервые воззвал к нам король, я пела. Теперь здесь запрещено даже шептать. Слова памятью пробивают камень."],
    ["hero","Мара? Я принёс язык колокола и лист договора."],
    ["echo","И имена, которые вырвал из топи. Не потеряй их. Предложение без имён — всего лишь цепь. С именами оно становится обещанием."],
    ["echo","Хранитель заглушил первую песнь. Сними с его горла печать. Тогда мы услышим королевские слова, не искажённые Регентом."],
    ["hero","Если он имел право изменить договор, значит, и у нас есть право отказаться."]
   ],
   clear:[
    ["echo","«Возвращённые добровольно несут огонь, пока не найдут покой». Это настоящий обет. Слышишь разницу?"],
    ["hero","В нём нет приказа вернуться. Нет долга души."],
    ["echo","Только тот, кто сам несёт Печать, может дать её последнему слову смысл. Сначала найди короля в Некрополе. Ему пора отвечать."]
   ]},
  {name:"Некрополь королей",title:"VII · Мёртвый венец",goal:"Победить хранителя некрополя и получить право пройти к Трону Бездны.",clue:"Альрен попытался вернуть погибшую дочь, но использовал чужие жизни. Он отказывается возлагать эту цену на героя.",
   arrival:[
    ["king","Не преклоняй колено. Я лежу здесь давно, и ни одно колено не отменило того, что я сделал."],
    ["hero","Альрен. Твои солдаты думали, что ты хотёл бессмертную армию."],
    ["king","Моя дочь умерла на моих руках. Регент предложил вернуть её — я поверил. Я был королём, но горевал, как любой человек. Я не спросил, кто заплатит за моё горе."],
    ["hero","В деревне всё ещё ждут дети, чьих родных забрал твой обет."],
    ["king","Не прощай меня. Я не прошу. Покончи с хранителем моего венца и возьми право войти в зал трона. Но ни я, ни Регент не имеем права выбирать за тебя."]
   ],
   clear:[
    ["king","Вот венец. Он больше не власть над мёртвыми, а свидетельство преступления."],
    ["hero","Я возьму его, чтобы разорвать цепь, а не чтобы держать её."],
    ["keeper","Последний костёр за Троном. Ты можешь разбить Печать, сохранить добровольный огонь или забрать власть. Только теперь ты знаешь цену каждого слова."]
   ]},
  {name:"Трон Бездны",title:"VIII · Последний уголь",goal:"Победить последнего хранителя трона. Решить судьбу Печати.",clue:"Печать — договор. Проклятый может освободить всех, охранять добровольное возвращение или принять опасную власть.",
   arrival:[
    ["regent","Вот и пришёл мой самый настойчивый должник. Сколько раз ты умер, прежде чем научился снова вставать?"],
    ["hero","Каждый раз я мог отказаться. Ты сделал так, что это казалось невозможным."],
    ["regent","Без моего трона погибнет всё, что я сохранил. Твои победы, имена, память. Смерть — не лекарство."],
    ["hero","Ты сохранил тела, а людей забрал. Я пришёл вернуть им право выбирать."],
    ["keeper","Помни: если передумаешь, не отдавай решение ни мне, ни тьме. Даже бессмертие без согласия — клетка."]
   ],
   clear:[
    ["regent","Трон пуст. Последнее слово теперь твоё. Я лишь сделал то, чего люди просили, не спросив цену."],
    ["hero","Здесь все имена. Лея, Нерон, Эдрик. Имена тех, кого вы никогда не слышали."],
    ["keeper","Скажи, что должно случиться с Печатью. Угли замрут, пока ты решаешь. Ты можешь оставить вопрос на потом в летописи."]
   ]}
 ];
 const endings=Object.freeze({
  release:{title:"Покой · Разбить Печать",summary:"Разорвать принудительный договор. В мире истории души получат обычный покой; повторные забеги останутся доступны как воспоминания.",
   lines:[["hero","Пусть каждый уйдёт, когда будет готов. Никто не задолжал миру своё бессмертие."],["child","Колокол звенит. Мама, я слышу тебя."],["keeper","Последний уголь погас. Но когда ты вспомнишь этот путь, он снова разгорится — теперь без цепи."]]},
  keep:{title:"Обет · Хранить добровольный огонь",summary:"Заменить принуждение свободным обетом. Герой становится хранителем костра, а души могут уйти.",
   lines:[["hero","Я останусь, пока люди сами выбирают огонь. Ни одного возвращения против воли."],["warden","Я складываю оружие. Спасибо, что дал мне право сказать «хватит»."],["keeper","Пламя живёт потому, что его выбирают. И впервые за столетия это не приказ."]]},
  take:{title:"Венец · Принять власть Бездны",summary:"Занять пустой трон и держать Печать в своих руках. Мир истории ждёт, станешь ли ты лучше Регента.",
   lines:[["hero","Я принимаю венец, чтобы ни одна новая Печать не возникла без моего ведома."],["echo","Песнь вернулась. Но трон всё ещё слушает только одного."],["keeper","Теперь твоё слово — закон. Не забывай имена, иначе завтра кому-то придётся прийти за тобой."]]}
 });
 const deathLines=[["keeper","Снова ты. Костёр не требует золота, не требует обещаний. Здесь можно вставать сколько понадобится."],["hero","Я помню, зачем пришёл. Даже смерть не отменит это."],["keeper","Запиши это в летопись. История живёт, пока ты выбираешь идти дальше."]];
 const scenes=new Map();
 chapters.forEach((c,i)=>{
  scenes.set("m"+i+"-arrival",{id:"m"+i+"-arrival",map:i,kind:"arrival",title:c.title,lines:c.arrival});
  scenes.set("m"+i+"-clear",{id:"m"+i+"-clear",map:i,kind:"clear",title:c.title+" · СВИДЕТЕЛЬСТВО",lines:c.clear,choice:i===7});
 });
 scenes.set("first-death",{id:"first-death",map:null,kind:"death",title:"КОСТЁР · ВОЗВРАЩЕНИЕ",lines:deathLines});
 for(const [id,e] of Object.entries(endings))scenes.set("ending-"+id,{id:"ending-"+id,map:7,kind:"ending",title:e.title,lines:e.lines});
 const memories=[
  [["keeper","Под этим деревом я похоронила тебя в первый раз. На камне ещё можно прочесть имя."],["hero","Малькар. Я сам вырезал эти буквы. Хотел узнать, кто из нас вернётся к могиле — я или моя тень."]],
  [["scribe","У первой записи два почерка. Мой и твой. Узнаёшь? "],["hero","Я начертил Печать на собственной ладони. Мне нужен был один доброволец. Альрену понадобилась целая армия."]],
  [["child","Когда я звоню, твоя тень закрывает уши раньше тебя."],["hero","Она помнит первый звон. Тогда мы поняли, что за каждого вернувшегося кто-то останется здесь."]],
  [["warden","В воде у тебя шесть отражений. Которое настоящее?"],["hero","Каждое однажды считало себя последним. Теперь они приходят, когда я зову."]],
  [["hero","Вот мой приказ. «Вернуть тех, кто пожелает». Кто соскоблил последнее слово?"],["warden","У края листа осталась печать Регента. Твоей рукой он выиграл войну, своей сделал её вечной."]],
  [["echo","Спой мне первую строку, Малькар. Твои отражения знают остальные."],["hero","Я слышу их. Один из шести просит больше его не звать."]],
  [["king","Я помню, как ты вошёл в огонь. А потом из него вышли двое. Кому из вас я отдал корону на хранение?"],["hero","Тому, кто протянул руку. Я всё ещё стоял в огне."]],
  [["regent","Ты до сих пор оставляешь за собой тень. Боишься, что некому будет вернуть тебя?"],["hero","Когда-то я создал Печать, чтобы вернуться. Сегодня я оставлю дорогу открытой в обе стороны."]]
 ];
 function memoryScene(id){
  const scene=scenes.get(id);
  if(hero!==7||scene?.kind!=="arrival")return scene||null;
  return {...scene,lines:[...scene.lines,...memories[scene.map]]};
 }
 function normalize(){
  const raw=save.story&&typeof save.story==="object"&&!Array.isArray(save.story)?save.story:{};
  const known=Object.fromEntries(Object.keys(raw.seen||{}).filter(id=>scenes.has(id)&&raw.seen[id]===true).map(id=>[id,true]));
  const cleared=Object.fromEntries(chapters.map((_,i)=>[i,raw.cleared?.[i]===true]));
  save.story={...raw,version:1,seen:known,cleared,ending:Object.hasOwn(endings,raw.ending)?raw.ending:null};
 }
 normalize();
 let requested=false,journey=false,ownerId="solo";
 function requestJourney(){requested=true;}
 function prepareRetry(){if(journey&&ownerId==="solo")requested=true;}
 function emitScene(id,owner="solo",reason="journey"){
  if(!scenes.has(id))return false;
  GameEvents.emit("story:present",{sceneId:id,ownerId:owner,reason,pausePolicy:owner==="solo"?"local-solo":"none"});
  return true;
 }
 function isSeen(id){return save.story.seen[id]===true;}
 function complete(id){
  if(!scenes.has(id))return false;
  const personal=hero===7&&scenes.get(id)?.kind==="arrival";
  if(personal)(save.story.malkar??={})[id]=true;
  if(personal||!isSeen(id)){save.story.seen[id]=true;store();}
  return true;
 }
 function isCleared(i){return save.story.cleared[i]===true||!!(typeof CampaignProgress!=="undefined"&&CampaignProgress.isCleared(i));}
 function available(id){
  const scene=scenes.get(id);if(!scene)return false;
  if(isSeen(id))return true;
  if(scene.kind==="arrival")return !!(typeof CampaignProgress!=="undefined"&&CampaignProgress.isUnlocked(scene.map))||scene.map===0;
  if(scene.kind==="clear")return isCleared(scene.map);
  if(scene.kind==="ending")return save.story.ending===id.slice(7);
  return scene.kind==="death"&&isSeen(id);
 }
 function victory({map:i,ownerId:owner="solo"}={}){
  if(!Number.isInteger(i)||!chapters[i]||owner!=="solo")return false;
  if(!save.story.cleared[i]){save.story.cleared[i]=true;store();}
  const id="m"+i+"-clear";
  if(journey&&owner===ownerId&&!isSeen(id))emitScene(id,owner,"victory");
  return true;
 }
 function fallen({ownerId:owner="solo"}={}){
  if(journey&&owner===ownerId&&!isSeen("first-death"))emitScene("first-death",owner,"fallen");
 }
 function choose(id){
  if(!Object.hasOwn(endings,id)||!isCleared(7)||save.story.ending!==null)return false;
  save.story.ending=id;store();GameEvents.emit("story:ending",{ownerId:"solo",ending:id});return true;
 }
 GameEvents.on("run:beforeStart",()=>{journey=false;ownerId="solo";});
 GameEvents.on("run:started",data=>{
  journey=requested&&data?.ownerId==="solo";requested=false;ownerId=data?.ownerId||"solo";
  const id="m"+data?.map+"-arrival";
  if(journey&&(!isSeen(id)||(hero===7&&!save.story.malkar?.[id])))emitScene(id,ownerId,"arrival");
 });
 return Object.freeze({chapters:Object.freeze(chapters),voices,endings,scene:memoryScene,
  requestJourney,prepareRetry,emitScene,complete,isSeen,isCleared,available,victory,fallen,choose,ending:()=>save.story.ending});
})();

// One optional chapter commission in ordinary solo play: start with a real
// landmark, complete the region's existing native objective, bring that
// evidence home by beating the actual Guardian. This is not a second quest
// engine, timer, combat system or unlock requirement. The first commission
// per chapter is paid in the ordinary run settlement and saved atomically.
const ChapterJourney=(()=>{
 const BASE=30;
 const defs=Object.freeze([
  {source:"quest",id:"lostWatch",site:"Дозорный знак",goal:"Вернуть жетон последнего дозора",lore:"Свидетельство солдат, оставленных в лесу.",outcomes:{watch:"Жетон последнего дозора возвращён"}},
  {source:"route",site:"Развилка штольни",goal:"Разведать путь к глубинам",lore:"Найди кристалл или разведай укрытие для финального боя.",outcomes:{crystal:"Кристальный путь разведан",cover:"Безопасная выработка разведана"}},
  {source:"route",site:"Двор могильщика",goal:"Вывести свидетелей деревни",lore:"Проведи Марту и Савву к мемориалу. Выбор пути остаётся за тобой.",outcomes:{both:"Марта и Савва спасены",marta:"Марта спасена",savva:"Савва спасён"}},
  {source:"route",site:"Затонувший знак",goal:"Поднять цепь болотника",lore:"Пройди топкую дамбу, одолей засаду и подними цепь для встречи с Хранителем.",outcomes:{chain:"Цепь болотника поднята"}},
  {source:"quest",id:"ashenBanner",site:"Обугленный штандарт",goal:"Вернуть знамя павшего легиона",lore:"Прорви ворота или обойди стену, одолей гарнизон и забери знамя.",outcomes:{banner:"Знамя павшего легиона возвращено"}},
  {source:"route",site:"Ветхий аналой",goal:"Вернуть голос Собора",lore:"Восстанови три звона или прочти последнюю летопись и вернись к знаку.",outcomes:{chimes:"Три звона восстановлены",chronicle:"Последняя летопись прочитана"}},
  {source:"quest",id:"royalNames",site:"Поминальная печать",goal:"Вспомнить имена трёх царей",lore:"Прочитай подлинные надписи у саркофагов и обелиска, одолей хранителей склепа.",outcomes:{epitaphs:"Три царских имени восстановлены"}},
  {source:"route",site:"Разбитая печать",goal:"Разрушить печать Бездны",lore:"Перейди мост, одолей засаду, расколи печать и доберись до выхода.",outcomes:{seal:"Печать Бездны разрушена"}}
 ].map(d=>Object.freeze({...d,outcomes:Object.freeze(d.outcomes)})));
 const caveEcho=Object.freeze({id:"crystalEcho",goal:"Собрать три осколка у шахты",site:"Разбитый шахтный фонарь",label:"Эхо под камнем · осколки возвращены",lore:"Три осколка собраны, Каменный палач повержен. Свидетельство о шахте пережило победу над Хранителем."});
 const villageDebt=Object.freeze({id:"bloodDebt",goal:"Очистить погребальную повозку",site:"Погребальная повозка",title:"ДОЛГ МОГИЛЬЩИКА",label:"Долг могильщика · повозка очищена",lore:"Вода из деревенского колодца очистила погребальную повозку. Могильщик и два заражённых упокоены; запись пережила победу над Хранителем."});
 const fortressCache=Object.freeze({goal:"Разведать осадный тайник",site:"Сломанный штандарт",title:"ОСАДНЫЙ ТАЙНИК",outcomes:Object.freeze({charge:Object.freeze({label:"Маршал поражён осадным зарядом",lore:"В тайнике сохранился осадный заряд. В финальном бою взрыв действительно поразил Маршала, и Хранитель был повержен."}),shield:Object.freeze({label:"Дозорный щит принял выстрел",lore:"В галерее сохранился дозорный щит. Он принял настоящий выстрел Маршала, после чего Хранитель был повержен."})})});
 const forestScout=Object.freeze({goal:"Разведать переправу",site:"Старая застава",title:"ПЕРЕПРАВА",outcomes:Object.freeze({bridge:Object.freeze({label:"Засада на мосту уничтожена",lore:"Старая переправа разведана через мост; отряд засады повержен. Дорога подтверждена победой над Хранителем."}),bank:Object.freeze({label:"Обход реки разведан",lore:"Найдена дорога вдоль берега, не через мост. Путь остался в летописи после победы над Хранителем."})})});
 const swampCrossing=Object.freeze({goal:"Разведать переправу болотника",site:"Затонувший знак",title:"ПЕРЕПРАВА БОЛОТНИКА",outcomes:Object.freeze({bank:Object.freeze({label:"Сухая насыпь разведана",lore:"Сухая дорога через трясину пройдена без цепи и засады. Хранитель болот повержен без этой помощи."}),chain:Object.freeze({label:"Всплытие отведено цепью",lore:"Цепь поднята после засады. В финальном бою Хранитель действительно всплыл в отведённой точке; переправа подтверждена победой."})})});
 const necropolisRetinue=Object.freeze({goal:"Вспомнить имена для царской свиты",site:"Поминальная печать",title:"ПОКОЙ СВИТЫ",outcomes:Object.freeze({guard:Object.freeze({label:"Саркофажный страж упокоен",lore:"В царском склепе вновь прочитаны имена. Имя удержало Стража в саркофаге; в бою с Царём осталась только Колесница."}),chariot:Object.freeze({label:"Костяная колесница упокоена",lore:"В царском склепе вновь прочитаны имена. Имя удержало Колесницу в саркофаге; в бою с Царём остался только Страж."})})});
 const abyssGates=Object.freeze({goal:"Выбрать путь к одним из врат",site:"Разбитая печать",title:"ДВОЕ ВРАТ",outcomes:Object.freeze({hunt:Object.freeze({label:"Врата обета пройдены",lore:"Печать расколота, врата у обелиска действительно пройдены в бою с Отступником, охота завершена. Регент повержен."}),throne:Object.freeze({label:"Врата Регента пройдены",lore:"Обход разлома вывел к трону без разрушения печати. В финальном бою совершён настоящий рывок через врата Регента, затем он был повержен."})})});
 let run=null;
 function abyssReplayRecords(){
  const raw=save.story.abyssGatesReplay,entries={};
  if(raw?.version!==1||!raw.entries||typeof raw.entries!=="object"||Array.isArray(raw.entries))return entries;
  for(const key of Object.keys(abyssGates.outcomes)){const v=raw.entries[key];if(v&&Number.isInteger(v.hero)&&v.hero>=0&&v.hero<heroes.length&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<3)entries[key]={hero:v.hero,tier:v.tier};}
  return entries;
 }
 function swampReplayRecords(){
  const raw=save.story.swampCrossingReplay,entries={};
  if(raw?.version!==1||!raw.entries||typeof raw.entries!=="object"||Array.isArray(raw.entries))return entries;
  for(const key of Object.keys(swampCrossing.outcomes)){const v=raw.entries[key];if(v&&Number.isInteger(v.hero)&&v.hero>=0&&v.hero<heroes.length&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<3)entries[key]={hero:v.hero,tier:v.tier};}
  return entries;
 }
 function necropolisReplayRecords(){
  const raw=save.story.necropolisRetinueReplay,entries={};
  if(raw?.version!==1||!raw.entries||typeof raw.entries!=="object"||Array.isArray(raw.entries))return entries;
  for(const key of Object.keys(necropolisRetinue.outcomes)){const v=raw.entries[key];if(v&&Number.isInteger(v.hero)&&v.hero>=0&&v.hero<heroes.length&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<3)entries[key]={hero:v.hero,tier:v.tier};}
  return entries;
 }
 function forestReplayRecords(){
  const raw=save.story.forestBridgeReplay,entries={};
  if(raw?.version!==1||!raw.entries||typeof raw.entries!=="object"||Array.isArray(raw.entries))return entries;
  for(const key of Object.keys(forestScout.outcomes)){const v=raw.entries[key];if(v&&Number.isInteger(v.hero)&&v.hero>=0&&v.hero<heroes.length&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<3)entries[key]={hero:v.hero,tier:v.tier};}
  return entries;
 }
 function fortressReplayRecords(){
  const raw=save.story.fortressCacheReplay,entries={};
  if(raw?.version!==1||!raw.entries||typeof raw.entries!=="object"||Array.isArray(raw.entries))return entries;
  for(const key of Object.keys(fortressCache.outcomes)){const v=raw.entries[key];if(v&&Number.isInteger(v.hero)&&v.hero>=0&&v.hero<heroes.length&&Number.isInteger(v.tier)&&v.tier>=0&&v.tier<3)entries[key]={hero:v.hero,tier:v.tier};}
  return entries;
 }
 function replayRecord(){const r=save.story.caveEchoReplay;return r?.version===1&&r.outcome==="echo"&&Number.isInteger(r.hero)&&r.hero>=0&&r.hero<heroes.length&&Number.isInteger(r.tier)&&r.tier>=0&&r.tier<3?{outcome:r.outcome,hero:r.hero,tier:r.tier}:null;}
 function villageReplayRecord(){const r=save.story.villageDebtReplay;return r?.version===1&&r.outcome==="cart"&&Number.isInteger(r.hero)&&r.hero>=0&&r.hero<heroes.length&&Number.isInteger(r.tier)&&r.tier>=0&&r.tier<3?{outcome:r.outcome,hero:r.hero,tier:r.tier}:null;}
 function replayProgress(id){
  if(!CampaignProgress.isCleared(id))return null;
  if(id===0)return {done:Object.keys(forestReplayRecords()).length,total:2};
  if(id===1)return {done:replayRecord()?1:0,total:1};
  if(id===2)return {done:villageReplayRecord()?1:0,total:1};
  if(id===3)return {done:Object.keys(swampReplayRecords()).length,total:2};
  if(id===4)return {done:Object.keys(fortressReplayRecords()).length,total:2};
  if(id===6)return {done:Object.keys(necropolisReplayRecords()).length,total:2};
  if(id===7)return {done:Object.keys(abyssReplayRecords()).length,total:2};
  return null;
 }
 function clean(raw){const entries={};if(raw?.version===1&&raw.entries&&typeof raw.entries==="object"&&!Array.isArray(raw.entries))for(const [i,d] of defs.entries()){
  const q=raw.entries[i];if(q&&Object.hasOwn(d.outcomes,q.outcome)&&Number.isInteger(q.hero)&&q.hero>=0&&q.hero<heroes.length&&Number.isInteger(q.tier)&&q.tier>=0&&q.tier<3)entries[i]={outcome:q.outcome,hero:q.hero,tier:q.tier};
 }return {version:1,entries};}
 if(Object.hasOwn(save.story,"chapterJourney"))save.story.chapterJourney=clean(save.story.chapterJourney);
 const record=i=>clean(save.story.chapterJourney).entries[i]||null;
 const amount=i=>Math.floor(Economy.amount(BASE,i,save.midas,false));
 const definition=i=>defs[i]||null;
 const recordedLabel=i=>{const r=record(i);return r?defs[i].outcomes[r.outcome]:"";};
 const enabled=()=>!!p&&!p.challenge&&!chosenChallenge&&!Expedition.active()&&!GuardianEcho.active()&&!window.CampaignCoop?.active&&CampaignProgress.isUnlocked(map);
 function reset(){
  run=null;if(!enabled())return;
  const def=defs[map],q=def.source==="quest"?sideQuest:RouteChoices.current;
  if(!q||def.source==="quest"&&q.def.id!==def.id||def.source==="route"&&q.map!==map)return;
  // If an authored layout cannot be placed, never promise an impossible
  // payout for its generic fallback. Existing event behaviour remains valid.
  if(map===2&&!q.village||map===3&&!q.swamp||map===4&&!q.fortress||map===5&&!q.cathedral||map===6&&!q.necropolis||map===7&&!q.abyss)return;
  run={player:p,map,def,q,outcome:null,settled:false};
  if(map===1&&ChapterReplayChoice.caveActive()&&CampaignProgress.isCleared(1)&&sideQuest?.def.id===caveEcho.id&&sideQuest.phase==="waiting")run.alt={q:sideQuest,done:false,kind:"cave"};
  if(map===2&&ChapterReplayChoice.activeFor(2)&&CampaignProgress.isCleared(2)&&sideQuest?.def.id===villageDebt.id&&sideQuest.cart&&sideQuest.phase==="waiting")run.alt={q:sideQuest,done:false,kind:"village",filled:false,cleansed:false};
  const route=RouteChoices.current;
  if(map===0&&ChapterReplayChoice.activeFor(0)&&CampaignProgress.isCleared(0)&&route?.forest&&route.phase==="waiting")run.alt={q:route,done:false,kind:"forest"};
  if(map===3&&ChapterReplayChoice.activeFor(3)&&CampaignProgress.isCleared(3)&&route?.swamp&&route.phase==="waiting")run.alt={q:route,done:false,kind:"swamp"};
  if(map===4&&ChapterReplayChoice.activeFor(4)&&CampaignProgress.isCleared(4)&&route?.map===4&&route.phase==="waiting")run.alt={q:route,done:false,kind:"fortress",scouted:null};
  if(map===6&&ChapterReplayChoice.activeFor(6)&&CampaignProgress.isCleared(6)&&q===sideQuest&&q.def.id==="royalNames"&&q.necropolis&&q.phase==="waiting")run.alt={q,done:false,kind:"necropolis"};
  if(map===7&&ChapterReplayChoice.activeFor(7)&&CampaignProgress.isCleared(7)&&route?.abyss&&route.phase==="waiting"&&sideQuest?.def.id==="voidOath"&&sideQuest.phase==="waiting"&&AbyssQuestFold.layout(sideQuest))run.alt={q:route,hunt:sideQuest,done:false,kind:"abyss"};
 }
 const same=()=>!!run&&run.player===p&&run.map===map&&enabled();
 const kills=(q,field)=>q.targets?.length===3&&q.targets.every(e=>e.dead&&e[field]&&e.killOwnerId==="solo");
 function proof(r=run){
  if(!same()||r!==run)return null;const {q,def}=r;
  if(q.phase!=="done"||!q.rewarded)return null;
  if(def.source==="quest"){
   if(q!==sideQuest||q.def.id!==def.id||!q.spawned||!kills(q,"questKilled"))return null;
   if(map===0)return "watch";
   if(map===4)return q.fortress?.cap?"banner":null;
   if(map===6)return q.necropolis&&q.points.length===3&&q.points.every(a=>a.done)?"epitaphs":null;
   return null;
  }
  if(q!==RouteChoices.current||q.map!==map||!q[q.selected]||q.index!==q[q.selected].length)return null;
  if(q.selected==="risk"&&(!q.spawned||!kills(q,"routeKilled")))return null;
  if(map===1)return q.selected==="risk"?"crystal":q.selected==="safe"?"cover":null;
  if(map===2){
   const v=q.village;if(!v||!VillageWitnesses.allResolved(q))return null;
   const ids=v.witnesses.filter(w=>w.phase==="arrived"&&v.delivered.includes(w.id)).map(w=>w.id);
   return ids.length===2?"both":ids.length===1&&["marta","savva"].includes(ids[0])?ids[0]:null;
  }
  if(map===3)return q.selected==="risk"&&q.swamp?.chainRecovered?"chain":null;
  if(map===5)return q.selected==="risk"&&q.cathedral?.completed?"chimes":q.selected==="safe"&&q.cathedral?.read?"chronicle":null;
  if(map===7)return q.selected==="risk"&&q.abyss?.broken?"seal":null;
  return null;
 }
 function fortressRouteProof(q){
  if(!same()||map!==4||!ChapterReplayChoice.activeFor(4)||q!==RouteChoices.current||q.map!==4||q.ownerId!=="solo"||q.phase!=="done"||!q.rewarded||!q[q.selected]||q.index!==q[q.selected].length)return null;
  if(q.selected==="risk"&&q.spawned&&kills(q,"routeKilled"))return "charge";
  if(q.selected==="safe"&&!q.spawned&&q.targets.length===0)return "shield";
  return null;
 }
 function alternateProof(){
  const alt=run?.alt,q=alt?.q;
  if(!same()||!q||!ChapterReplayChoice.activeFor(map)||q.phase!=="done"||!q.rewarded)return null;
  if(alt.kind==="cave"&&map===1&&q===sideQuest&&q.def.id===caveEcho.id&&q.spawned&&kills(q,"questKilled")&&q.points.length===3&&q.points.every(a=>a.done))return "echo";
  if(alt.kind==="village"&&map===2&&q===sideQuest&&q.def.id===villageDebt.id&&q.spawned&&kills(q,"questKilled")&&q.cart?.cleansed&&q.cart.water===0&&alt.filled&&alt.cleansed)return "cart";
  if(alt.kind==="necropolis"&&map===6&&q===sideQuest&&proof()==="epitaphs")return NecropolisEpitaphs.replayResult(guardianRun.enemy,q);
  if(alt.kind==="swamp"&&map===3&&q===RouteChoices.current&&q.map===3&&q.ownerId==="solo"&&q.swamp&&q[q.selected]&&q.index===q[q.selected].length){
   if(q.selected==="safe"&&!q.spawned&&q.targets.length===0&&!q.swamp.chainRecovered&&!q.swamp.chainUsed)return "bank";
   if(q.selected==="risk"&&proof()==="chain"&&SwampCrossing.replayResult(guardianRun.enemy,q))return "chain";
  }
  if(alt.kind==="abyss"&&map===7&&q===RouteChoices.current&&q.map===7&&q.ownerId==="solo"&&q.abyss&&q[q.selected]&&q.index===q[q.selected].length){
   if(q.selected==="safe"&&!q.spawned&&q.targets.length===0&&!q.abyss.broken&&GuardianBattleShifts.replayCrossed(guardianRun.enemy))return "throne";
   const h=alt.hunt;if(q.selected==="risk"&&proof()==="seal"&&h===sideQuest&&h.def.id==="voidOath"&&h.phase==="done"&&h.rewarded&&h.spawned&&kills(h,"questKilled")&&AbyssQuestFold.replayCrossed(h,q))return "hunt";
  }
  if(alt.kind==="fortress"&&map===4){
   const code=fortressRouteProof(q),aid=FortressRouteAid.snapshot(),g=guardianRun.enemy;
   if(code&&alt.scouted===code&&aid?.kind===code&&aid.resolved===code&&aid.phase==="spent"&&aid.guardian===g&&g?.finalGuardian&&g.guardianId==="fortress"&&g.guardianMap===4)return code;
  }
  if(alt.kind==="forest"&&map===0&&q===RouteChoices.current&&q.map===0&&q.ownerId==="solo"&&q.forest&&q[q.selected]&&q.index===q[q.selected].length){
   if(q.selected==="risk"&&q.spawned&&kills(q,"routeKilled"))return "bridge";
   if(q.selected==="safe"&&!q.spawned&&q.targets.length===0)return "bank";
  }
  return null;
 }
 function observeAlternate(event,source){
  const alt=run?.alt;if(!alt||alt.done||state!=="play"||p.hp<=0||event?.ownerId!=="solo"||event.map!==map)return;
  if(alt.kind==="necropolis")return;
  if(alt.kind==="abyss"&&(source!=="quest"||event.id!==alt.hunt.def.id||event.secret!==false))return;
  if(alt.kind==="fortress"){
   if(source!=="route"||event.path!==alt.q.selected||alt.scouted)return;
   alt.scouted=fortressRouteProof(alt.q);return;
  }
  if(alt.kind==="cave"&&(source!=="quest"||event.id!==caveEcho.id||event.secret!==false)||(alt.kind==="forest"||alt.kind==="swamp")&&(source!=="route"||event.path!==alt.q.selected)||alt.kind==="village"&&(source!=="quest"||event.id!==villageDebt.id||event.secret!==false))return;
  const code=alternateProof();if(!code)return;
  alt.done=code;GameEvents.emit("chapter:replay-field-complete",{ownerId:"solo",map,outcome:code});
 }
 function observe(event){
  if(!same()||run.outcome||state!=="play"||p.hp<=0||event?.ownerId!=="solo"||event.map!==map)return;
  if(run.def.source==="quest"&&(event.id!==run.def.id||event.secret!==false)||run.def.source==="route"&&event.path!==run.q.selected)return;
  const code=proof();if(!code)return;run.outcome=code;
  GameEvents.emit("chapter:field-complete",{ownerId:"solo",map,outcome:code});
 }
 GameEvents.on("run:beforeStart",()=>{run=null;});
 GameEvents.on("run:started",e=>{if(e?.ownerId==="solo")reset();});
 // Only actual accepted cart actions in the selected original quest are
 // evidence. A task name or a random event with the same actor is not.
 GameEvents.on("village:water-filled",e=>{const alt=run?.alt,q=alt?.q;if(same()&&map===2&&alt?.kind==="village"&&q===sideQuest&&e?.id===q.id&&q.phase==="active"&&state==="play"&&q.cart.water===2&&!q.cart.cleansed)alt.filled=true;});
 GameEvents.on("village:cart-cleansed",e=>{const alt=run?.alt,q=alt?.q;if(same()&&map===2&&alt?.kind==="village"&&alt.filled&&q===sideQuest&&e?.id===q.id&&q.phase==="active"&&state==="play"&&q.cart.cleansed&&q.cart.water===0)alt.cleansed=true;});
 // Only resolved native aid outcomes can mark the replay's final task.
 function observeFortressEffect(code){
  const alt=run?.alt;if(!alt||alt.kind!=="fortress"||alt.done||state!=="play"||p.hp<=0||alternateProof()!==code)return;
  alt.done=code;GameEvents.emit("chapter:replay-field-complete",{ownerId:"solo",map:4,outcome:code});
 }
 GameEvents.on("fortress:route-blast",e=>{if(e?.guardianDamage>0)observeFortressEffect("charge");});
 GameEvents.on("fortress:route-shield",e=>{if(e?.guardian===guardianRun.enemy)observeFortressEffect("shield");});
 GameEvents.on("swamp:replay-dive-complete",e=>{
  const alt=run?.alt;if(alt?.kind!=="swamp"||alt.done||state!=="play"||p.hp<=0||e?.ownerId!=="solo"||e.map!==3||alternateProof()!=="chain")return;
  alt.done="chain";GameEvents.emit("chapter:replay-field-complete",{ownerId:"solo",map:3,outcome:"chain"});
 });
 GameEvents.on("necropolis:replay-ritual-complete",e=>{
  const alt=run?.alt,code=e?.outcome;
  if(alt?.kind!=="necropolis"||alt.done||state!=="play"||p.hp<=0||e?.ownerId!=="solo"||e.map!==6||!Object.hasOwn(necropolisRetinue.outcomes,code)||alternateProof()!==code)return;
  alt.done=code;GameEvents.emit("chapter:replay-field-complete",{ownerId:"solo",map:6,outcome:code});
 });
 GameEvents.on("guardian:foldCross",e=>{
  const alt=run?.alt;if(alt?.kind!=="abyss"||alt.done||state!=="play"||p.hp<=0||e?.guardian!==guardianRun.enemy||alternateProof()!=="throne")return;
  alt.done="throne";GameEvents.emit("chapter:replay-field-complete",{ownerId:"solo",map:7,outcome:"throne"});
 });
 GameEvents.on("sidequest:complete",e=>{if(run?.def.source==="quest")observe(e);observeAlternate(e,"quest");});
 GameEvents.on("route:complete",e=>{if(run?.def.source==="route")observe(e);observeAlternate(e,"route");});
 function settle(win){
  if(!same()||run.settled)return null;run.settled=true;
  const outcome=run.outcome&&proof()===run.outcome?run.outcome:null;
  const result={field:!!outcome,label:outcome?run.def.outcomes[outcome]:run.def.goal,earned:0,already:!!record(map)};
  if(run.alt){
   const code=run.alt.done&&alternateProof()===run.alt.done?run.alt.done:null;
   const forest=run.alt.kind==="forest",village=run.alt.kind==="village",swamp=run.alt.kind==="swamp",fortress=run.alt.kind==="fortress",necropolis=run.alt.kind==="necropolis",abyss=run.alt.kind==="abyss";
   result.alternate={field:!!code,already:forest?!!(code&&forestReplayRecords()[code]):swamp?!!(code&&swampReplayRecords()[code]):fortress?!!(code&&fortressReplayRecords()[code]):necropolis?!!(code&&necropolisReplayRecords()[code]):abyss?!!(code&&abyssReplayRecords()[code]):village?!!villageReplayRecord():!!replayRecord(),recorded:false,label:forest?forestScout.outcomes[code]?.label||forestScout.title:swamp?swampCrossing.outcomes[code]?.label||swampCrossing.title:fortress?fortressCache.outcomes[code]?.label||fortressCache.title:necropolis?necropolisRetinue.outcomes[code]?.label||necropolisRetinue.title:abyss?abyssGates.outcomes[code]?.label||abyssGates.title:village?villageDebt.label:caveEcho.label,kind:run.alt.kind,code,scouted:fortress?!!run.alt.scouted:undefined};
  }
  if(!win||p.hp<=0||time<1800||!guardianRun.defeated)return result;
  const e=guardianRun.enemy,arm=guardianRun.arm;
  if(!e?.finalGuardian||e.guardianMap!==map||e.guardianId!==GuardianRules.profiles[map].id||!e.dead||e.killOwnerId!=="solo"||map===2&&(!arm?.dead||arm.killOwnerId!=="solo"))return result;
  // Alternative completion is a lore-only record, never another
  // commission payout. The original route can still earn its first reward
  // if the player actually completes it during this very same run.
  if(result.alternate?.field&&!result.alternate.already){
   if(result.alternate.kind==="forest"){const entries=forestReplayRecords();entries[result.alternate.code]={hero,tier:level};save.story.forestBridgeReplay={version:1,entries};}
   else if(result.alternate.kind==="swamp"){const entries=swampReplayRecords();entries[result.alternate.code]={hero,tier:level};save.story.swampCrossingReplay={version:1,entries};}
   else if(result.alternate.kind==="fortress"){const entries=fortressReplayRecords();entries[result.alternate.code]={hero,tier:level};save.story.fortressCacheReplay={version:1,entries};}
   else if(result.alternate.kind==="necropolis"){const entries=necropolisReplayRecords();entries[result.alternate.code]={hero,tier:level};save.story.necropolisRetinueReplay={version:1,entries};}
   else if(result.alternate.kind==="abyss"){const entries=abyssReplayRecords();entries[result.alternate.code]={hero,tier:level};save.story.abyssGatesReplay={version:1,entries};}
   else if(result.alternate.kind==="village")save.story.villageDebtReplay={version:1,outcome:"cart",hero,tier:level};
   else save.story.caveEchoReplay={version:1,outcome:"echo",hero,tier:level};
   result.alternate.recorded=true;
  }
  if(!outcome||result.already)return result;
  const data=clean(save.story.chapterJourney);data.entries[map]={outcome,hero,tier:level};
  result.earned=amount(map);save.story.chapterJourney=data;gold+=result.earned;
  // The caller pays gold and stores it in the same ordinary run settlement.
  return result;
 }
 function quiet(paused=false){return same()&&(state==="play"||paused&&state==="pause")&&!guardianRun.spawned&&time<1730&&!morbiusFight&&!sideQuestActive()&&!RouteChoices.active()&&!encounterActive()&&!portalMode&&p.hp>0;}
 function target(paused=false){
  if(!quiet(paused))return null;
  if(run.alt?.kind==="abyss"){
   const {q,hunt,done}=run.alt;if(done)return null;
   const field=q.phase==="waiting",follow=q.phase==="done"&&q.selected==="risk"&&proof()==="seal"&&hunt.phase==="waiting"&&hunt.voidFold;
   if(!field&&!follow)return null;const v=field?q.fork:hunt;return {x:v.x,y:v.y,color:"#e8c996",symbol:"✧",name:field?abyssGates.site:hunt.def.site,track:true};
  }
  if(run.alt){const q=run.alt.q,forest=run.alt.kind==="forest",fortress=run.alt.kind==="fortress",swamp=run.alt.kind==="swamp",v=forest||fortress||swamp?q.fork:q;if(run.alt.done||q.phase!=="waiting")return null;return {x:v.x,y:v.y,color:"#e8c996",symbol:"✧",name:forest?forestScout.site:swamp?swampCrossing.site:fortress?fortressCache.site:run.alt.kind==="necropolis"?necropolisRetinue.site:run.alt.kind==="village"?villageDebt.site:caveEcho.site,track:true};}
  if(run.outcome||run.q.phase!=="waiting")return null;const q=run.def.source==="quest"?run.q:run.q.fork;return {x:q.x,y:q.y,color:"#e8c996",symbol:"✧",name:run.def.site,track:true};}
 function status(){if(!quiet())return "";const a=target();if(a)return "✧ "+(run.alt?(run.alt.kind==="forest"?forestScout.goal:run.alt.kind==="village"?villageDebt.goal:run.alt.kind==="swamp"?swampCrossing.goal:run.alt.kind==="fortress"?fortressCache.goal:run.alt.kind==="necropolis"?necropolisRetinue.goal:run.alt.kind==="abyss"?(run.alt.q.phase==="waiting"?abyssGates.goal:"Пройди врата в Последнем обете"):caveEcho.goal):run.def.goal)+" · "+Math.ceil(dist(p,a)/10)*10+" м";
  if(run.alt?.kind==="abyss"){const {q,hunt,done}=run.alt;if(done)return "✧ ДВОЕ ВРАТ ✓ · ХРАНИТЕЛЬ В 30:00";if(q.phase==="done"&&q.selected==="safe")return "✧ ОБХОД ПРОЙДЕН · РЫВОК ЧЕРЕЗ ВРАТА В ФИНАЛЕ";if(["done","failed","declined"].includes(q.phase))return "✧ ДВОЕ ВРАТ НЕ ЗАСЧИТАНО · ПОБЕДА ДОСТУПНА";return "";}
  if(run.alt){const forest=run.alt.kind==="forest",village=run.alt.kind==="village",swamp=run.alt.kind==="swamp",fortress=run.alt.kind==="fortress",necropolis=run.alt.kind==="necropolis";if(necropolis&&run.outcome==="epitaphs"&&proof()==="epitaphs")return "✧ ИМЕНА ВСПОМНЕНЫ · ЗАПЕЧАТАЙ САРКОФАГ В ФИНАЛЕ";if(swamp&&run.outcome==="chain"&&proof()==="chain"&&!run.alt.done)return "✧ ЦЕПЬ ПОДНЯТА · ОТВЕДИ ВСПЛЫТИЕ В ФИНАЛЕ";if(fortress&&run.alt.scouted)return "✧ ТАЙНИК РАЗВЕДАН · ПРИМЕНИ В ФИНАЛЕ";if(run.alt.done)return "✧ "+(forest?forestScout.title:village?villageDebt.title:swamp?swampCrossing.title:fortress?fortressCache.title:necropolis?necropolisRetinue.title:"ЭХО ПОД КАМНЕМ")+" ✓ · ХРАНИТЕЛЬ В 30:00";if(["done","failed","declined"].includes(run.alt.q.phase))return "✧ "+(forest?forestScout.title:village?villageDebt.title:swamp?swampCrossing.title:fortress?fortressCache.title:necropolis?necropolisRetinue.title:"ЭХО")+" НЕ ЗАСЧИТАНО · ПОБЕДА ДОСТУПНА";return "";}
  if(run.outcome)return "✧ ПОРУЧЕНИЕ ✓ · ХРАНИТЕЛЬ В 30:00";
  if(["done","failed","declined"].includes(run.q.phase))return "✧ ПОРУЧЕНИЕ НЕ ЗАСЧИТАНО · ПОБЕДА ДОСТУПНА";
  return "";
 }
 function draw(){const a=target();if(!a)return;const x=X(a.x),y=Y(a.y);if(x>35&&x<W-35&&y>95&&y<H-120)return;
  const dx=x-W/2,dy=y-H/2,k=Math.min(Math.max(1,W/2-30)/Math.max(1,Math.abs(dx)),Math.max(1,H/2-100)/Math.max(1,Math.abs(dy)));
  const px=W/2+dx*k,py=Math.max(95,Math.min(H-105,H/2+dy*k));c.save();c.translate(px,py);c.rotate(Math.atan2(dy,dx));c.fillStyle="#e8c996";c.strokeStyle="#3b2e23";c.lineWidth=1.5;c.beginPath();c.moveTo(9,0);c.lineTo(-6,-5);c.lineTo(-3,0);c.lineTo(-6,5);c.closePath();c.fill();c.stroke();c.restore();
 }
 function summary(q,win){
  if(!q)return "";
  const primary=q.earned?`<p class="gold">✧ ПОРУЧЕНИЕ ГЛАВЫ · ${q.label} · +${q.earned} золота (в итоговой сумме)</p>`:q.field?`<p>✧ ${q.label} · ${q.already?"летопись уже записана":win?"без нового поручения":"награда только после победы над Хранителем"}</p>`:win&&!q.already&&!q.alternate?'<p>Поручение главы не выполнено. Можно вернуться за ним в следующем забеге.</p>':"";
  const alt=q.alternate;
  if(!alt)return primary;
  const note=alt.recorded?"запись в летописи · без дополнительной награды":alt.field&&alt.already?"летопись уже записана":alt.field?"запись только после победы над Хранителем":alt.kind==="fortress"&&alt.scouted?"тайник разведан, эффект в финале не получен":"поручение не выполнено";
  return primary+`<p>✧ ${alt.kind==="forest"||alt.kind==="swamp"||alt.kind==="fortress"||alt.kind==="necropolis"||alt.kind==="abyss"?alt.label:alt.kind==="village"?villageDebt.title:"ЭХО ПОД КАМНЕМ"} · ${note}</p>`;
 }
 return Object.freeze({definition,record,recordedLabel,amount,settle,summary,target,status,draw,replayRecord,caveEcho,forestReplayRecords,forestScout,villageReplayRecord,villageDebt,fortressReplayRecords,fortressCache,swampReplayRecords,swampCrossing,necropolisReplayRecords,necropolisRetinue,abyssReplayRecords,abyssGates,replayProgress});
})();
