// Hero archetypes are run-local choices, not permanent upgrades. Neutral
// archetype is always the default; trial runs explicitly suppress all variants.
const HeroBuilds=(()=>{
 const defs=new Map(), selections=save.heroBuilds&&typeof save.heroBuilds==="object"&&!Array.isArray(save.heroBuilds)?save.heroBuilds:{};
 save.heroBuilds={};const visuals=[];
 const legal=e=>e&&!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead);
 const visible=(origin,e)=>!LocationGeometry.firstBlock(map,origin.x,origin.y,e.x-origin.x,e.y-origin.y,0);
 // Filter only targets eligible for the actual effect before the stable
 // nearest-first limit. Immune bosses and front-row enemies cannot consume
 // an ordinary-enemy/behind-only archetype slot.
 const ordinary=e=>!e.big;
 const targets=(origin,radius,except=[],limit=4,eligible=()=>true)=>enemies.filter(e=>legal(e)&&eligible(e)&&!except.includes(e)&&dist(origin,e)<=radius&&visible(origin,e)).sort((a,b)=>dist(origin,a)-dist(origin,b)).slice(0,limit);
 const tick=(player,n)=>player.buildCasts%n===0;
 function cue(d,origin,target,radius=0){if(visuals.length>=24)visuals.shift();visuals.push({id:d.id,hue:d.hue,shape:d.shape,x:origin.x,y:origin.y,tx:target?.x??origin.x,ty:target?.y??origin.y,radius,born:anim});}
 function strike(d,e,damage,kind="melee",origin=p){if(!legal(e)||!visible(origin,e))return;hit(e,damage,kind,{analyticsKind:kind});cue(d,origin,e);}
 function slow(d,e,seconds,origin=p){if(!legal(e)||e.big||!visible(origin,e))return;e.chainSlowUntil=Math.max(e.chainSlowUntil||0,time+seconds);cue(d,origin,e,16);}
 function shove(d,origin,radius,force,limit=4){for(const e of targets(origin,radius,[],limit,ordinary)){const dx=e.x-origin.x,dy=e.y-origin.y,n=Math.hypot(dx,dy)||1;LocationGeometry.move(map,e,dx/n*force,dy/n*force,11);}cue(d,origin,null,radius);}
 function area(d,origin,radius,damage,kind,limit=4){for(const e of targets(origin,radius,[],limit))hit(e,damage,kind,{analyticsKind:kind});cue(d,origin,null,radius);}
 function add(hero,id,name,desc,hue,shape,mult,after,other={}){defs.set(id,Object.freeze({hero,id,name,desc,hue,shape,mult,after,...other}));}
 add(0,"axebreaker","Костолом","Основной удар −28%; отдельный рубящий удар по цели +60% базового урона. Силен против одиночек.","#efae72","slash",.72,(d,e,base)=>strike(d,e,base*.60));
 add(0,"ironcircle","Железный круг","Основной удар −18%; каждый третий взмах отталкивает до 4 обычных врагов в радиусе 70.","#a8b7b0","ring",.82,(d,e)=>{if(tick(p,3))shove(d,p,70,26);});
 add(1,"bonechain","Цепь праха","Основной снаряд −30%; каждый второй каст ранит до двух соседей цели по 55% базового урона.","#ceb8e0","chain",.70,(d,e,base)=>{if(tick(p,2)&&e)for(const q of targets(e,70,[e],2))strike(d,q,base*.55,"magic",e);});
 add(1,"gravebind","Могильная печать","Основной снаряд −14%; каждый второй каст замедляет цель и до двух соседей на 1,1 с. Боссы не замедляются.","#acd3b4","seal",.86,(d,e)=>{if(tick(p,2)&&e){slow(d,e,1.1);for(const q of targets(e,48,[e],2,ordinary))slow(d,q,1.1,e);}});
 add(2,"eagleeye","Соколиный глаз","При расстоянии ≥145 снаряды получают ещё одно пробитие и +8% урона; ближе −20% урона.","#d9b970","arrow",e=>dist(p,e)>=145?1.08:.80,(d,e)=>{if(e&&dist(p,e)>=145)cue(d,p,e);},{pierce(e){return dist(p,e)>=145?1:0;}});
 add(2,"pathfinder","Лесная тропа","Основной выстрел −15%; рывок замедляет до 3 обычных врагов около точки старта на 1,2 с.","#9ecc8b","foot",.85,null,{dash(d){for(const e of targets(p,75,[],3,ordinary))slow(d,e,1.2);cue(d,p,null,75);}});
 add(3,"bloodfang","Кровавый клык","На дистанции ≤85 урон +12% и каждый второй каст замедляет обычную цель на 0,8 с; вдали −25%.","#ea829a","fang",e=>dist(p,e)<=85?1.12:.75,(d,e)=>{if(e&&dist(p,e)<=85&&tick(p,2))slow(d,e,.8);});
 add(3,"nightflock","Ночная стая","Основной урон −26%; каждый второй каст выпускает по другой цели дополнительную мышь с 50% базового урона.","#c19cdd","wing",.74,(d,e,base)=>{if(!tick(p,2)||!e)return;const q=targets(p,220,[e],1,visibleSoloAim)[0];if(!q)return;const a=aimAngle(q);addShot({x:p.x,y:p.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,life:1.2,damage:base*.50,pierce:1,hitTargets:[],kind:"bat"});cue(d,p,q);});
 add(4,"berserkgore","Кровавый безумец","Выше 45% HP основной удар −20%; ниже 45% урон +14% и каждый третий взмах отталкивает до 3 обычных врагов.","#ed614d","gore",()=>p.hp/p.max<.45?1.14:.80,(d,e)=>{if(p.hp/p.max<.45&&tick(p,3))shove(d,p,62,18,3);});
 add(4,"twinwhirl","Двойной вихрь","Основной взмах −28%; каждый второй взмах поражает до трех противников позади героя на 50% базового урона.","#edac71","wheel",.72,(d,e,base)=>{if(!tick(p,2)||!e)return;const a=aimAngle(e);for(const q of targets(p,100,[],3,o=>Math.cos(aimAngle(o)-a)<-.45))strike(d,q,base*.50);});
 add(5,"shieldvow","Обет щита","Основной удар −18%; каждый четвёртый удар готовит блок 25% одного входящего удара на 2,5 с; перерыв ≥5 с.","#a0d4c0","shield",.82,(d)=>{if(tick(p,4)&&time>=(p.buildGuardNext||0)){p.buildGuardUntil=time+2.5;p.buildGuardNext=time+5;cue(d,p,null,34);}});
 add(5,"gravejudgment","Суд могил","Основной удар −24%; каждый второй взмах наносит дополнительный удар по главной цели; боссу 70%, обычному 45% базового урона.","#9fbb98","cross",.76,(d,e,base)=>{if(tick(p,2))strike(d,e,base*(e?.big?.70:.45));});
 add(6,"witchbrew","Пепельный котёл","Основной снаряд −24%; каждый третий каст поджигает зону цели: до 4 врагов получают 55% базового урона.","#b4ce8d","cauldron",.76,(d,e,base)=>{if(tick(p,3)&&e)area(d,e,50,base*.55,"hex",4);});
 add(6,"moonhex","Лунная порча","Основной снаряд −15%; каждый второй каст замедляет ближайших к герою обычных врагов (до 3) на 1,1 с.","#cdb1ec","moon",.85,(d)=>{if(tick(p,2)){for(const e of targets(p,100,[],3,ordinary))slow(d,e,1.1);cue(d,p,null,100);}});
 add(7,"twinconverge","Второй узел","Нити слабее на 22%. Каждый второй удар проводит вторую нить с 55% базового урона.","#f1cc86","diamond",.78,(d,e,base)=>{if(tick(p,2)){const v=Malkar.target(p,[],p.range);if(v){Malkar.fx(p,v,"#78f9e3");hit(v,base*.55,"ashasArc");cue(d,p,v);}}});
 add(7,"veilward","Пелена Печати","Нити −16%; каждый третий каст создаёт небольшую волну отталкивания до 3 обычных врагов.","#a5a9ed","veil",.84,(d)=>{if(tick(p,3))shove(d,p,68,31,3);});
 add(8,"silkweaver","Ткач теней","Когти −22%; паутина восстанавливается на 20% быстрее. Вспышка возле героя показывает особую паутину.","#c7c3d6","web",.78,null,{webScale:.80});
 add(8,"spiderhunter","Паучий хищник","Когти +17%; паутина восстанавливается на 42% медленнее. Сохраняет обе родные атаки.","#b6ad92","claw",1.17,(d,e)=>cue(d,p,e),{webScale:1.42});
 add(9,"echoquake","Гул земли","Основной крик −22%; каждый третий крик отталкивает до 4 обычных врагов.","#b1d3d5","ripple",.78,(d)=>{if(tick(p,3))shove(d,p,90,25);});
 add(9,"echohymn","Погребальный гимн","Основной крик −23%; каждый третий крик вызывает второе эхо у выбранной цели (до 4 врагов, 60% базового урона).","#e3c18d","echo",.77,(d,e,base)=>{if(tick(p,3)&&e)area(d,e,68,base*.60,"chapaEcho");});
 // A signature is an optional paid run rank of an existing archetype. The
 // thematic weapon prepares one technique; the next qualifying action has
 // a visible cost. No new damage currency, save field or evolution slot.
 const signatures=new Map(),learned=new WeakMap();
 // Keep the original signature centre/range test, additionally rejecting
 // a body wholly clipped by the actual visual viewport (e.g. browser bars).
 // Native physical area hits and projectiles already in flight are unchanged.
 const screen=e=>Math.abs(e.x-p.x)<=W/2&&Math.abs(e.y-p.y)*.72<=H/2&&visibleCombatBody(e)&&visible(p,e);
 const near=(origin,r,except=[],limit=4,condition=()=>true)=>targets(origin,r,except,limit,e=>screen(e)&&condition(e));
 const mob=(origin,r,except=[],limit=4,condition=()=>true)=>near(origin,r,except,limit,e=>ordinary(e)&&condition(e));
 const behind=e=>Math.cos(aimAngle(e)-Math.atan2(p.dy||0,p.dx||1))<-.45;
 const relativeBehind=(e,target)=>Math.cos(aimAngle(e)-aimAngle(target))<-.45;
 const pull=(d,e,origin,force)=>{
  if(!legal(e)||e.big||!screen(e)||!visible(origin,e))return;
  const dx=origin.x-e.x,dy=origin.y-e.y,n=Math.hypot(dx,dy)||1;LocationGeometry.move(map,e,dx/n*Math.min(force,n),dy/n*Math.min(force,n),11);cue(d,origin,e);
 };
 const push=(d,e,origin,force)=>{
  if(!legal(e)||e.big||!screen(e)||!visible(origin,e))return;
  const dx=e.x-origin.x,dy=e.y-origin.y,n=Math.hypot(dx,dy)||1;LocationGeometry.move(map,e,dx/n*force,dy/n*force,11);cue(d,origin,e);
 };
 const sidestep=(d,e,force)=>{
  if(!legal(e)||e.big||!screen(e))return;
  const dx=e.x-p.x,dy=e.y-p.y,n=Math.hypot(dx,dy)||1,side=Math.sin(aimAngle(e)-Math.atan2(p.dy||0,p.dx||1))>=0?1:-1;
  LocationGeometry.move(map,e,-dy/n*force*side,dx/n*force*side,11);cue(d,p,e);
 };
 const chill=(d,e,seconds)=>{if(!legal(e)||e.big||!screen(e))return;e.frozen=Math.max(e.frozen||0,seconds);cue(d,p,e,12);};
 const boltAt=(d,e,base,kind,scale,speed)=>{
  if(!legal(e)||!screen(e)||dist(p,e)>p.range)return;const a=aimAngle(e),life=Math.max(1.4,(p.range+9)/speed);
  addShot({x:p.x,y:p.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life,pierce:1,damage:base*scale,hitTargets:[],kind,basicReach:{x:p.x,y:p.y,r2:p.range*p.range}});cue(d,p,e);
 };
 function sig(id,name,weapon,desc,cost,choose,effect,action="basic",cooldown=9){signatures.set(id,Object.freeze({id,name,weapon,desc,cost,choose,effect,action,cooldown}));}
 sig("axebreaker","Трещина строя","hammer","Небесный молот заряжает взмах: при атаке на босса отталкивает до двух обычных врагов рядом с ним на 34 шага.",.18,e=>e?.big?mob(e,66,[e],2):[],(d,qs,e)=>qs.forEach(q=>push(d,q,e,34)));
 sig("ironcircle","Внешний круг","gust","Порыв воздуха заряжает круг: замедляет до двух обычных врагов между 55 и 95 шагами от героя на 1,4 с.",.18,()=>mob(p,95,[],2,e=>dist(p,e)>=55),(d,qs)=>qs.forEach(q=>slow(d,q,1.4)));
 sig("bonechain","Стылый узел","graveChain","Могильная цепь заряжает следующий выстрел: замораживает одного другого обычного врага в пределах 52 шагов от цели на 0,8 с.",.22,e=>mob(e,52,[e],1),(d,qs)=>qs.forEach(q=>chill(d,q,.8)));
 sig("gravebind","Прах опоры","boneShield","Костяной заслон заряжает выстрел: отводит одного ближайшего обычного врага вблизи героя вбок на 30 шагов.",.20,()=>mob(p,55,[],1),(d,qs)=>qs.forEach(q=>sidestep(d,q,30)));
 sig("eagleeye","Перекрёстная засечка","glassBow","Зеркальный лук заряжает дальний выстрел (от 145 шагов): ещё одна физическая стрела по другой видимой дальней цели с 45% базового урона.",.25,e=>dist(p,e)>=145?near(p,p.range,[e],1,q=>dist(p,q)>=110):[],(d,qs,e,base)=>qs.forEach(q=>boltAt(d,q,base,"arrow",.45,p.projectileSpeed)));
 sig("pathfinder","Стрелка тропы","starCompass","Компас заряжает рывок: один ближайший обычный враг в радиусе 75 получает боковое смещение на 32 шага. Перезарядка этого рывка +0,55 с.",.55,()=>mob(p,75,[],1),(d,qs)=>qs.forEach(q=>sidestep(d,q,32)),"dash",10);
 sig("bloodfang","Кровавая хватка","bloodQuill","Перо Эдрика заряжает ближний выстрел по раненому обычному врагу (до 85 шагов, ≤50% HP): удерживает его морозом на 0,65 с.",.19,e=>!e.big&&dist(p,e)<=85&&e.hp/e.max<=.50?[e]:[],(d,qs)=>qs.forEach(q=>chill(d,q,.65)));
 sig("nightflock","Сторож ночи","raven","Чёрные вороны заряжают выстрел: дополнительная физическая мышь по другому обычному преследователю в радиусе 70, 40% базового урона.",.22,e=>mob(p,70,[e],1),(d,qs,e,base)=>qs.forEach(q=>boltAt(d,q,base,"bat",.40,220)));
 sig("berserkgore","Кровавый отход","bloodQuill","Перо Эдрика заряжает взмах при здоровье ниже 45%: отталкивает до двух обычных преследователей позади по направлению основной атаки на 28 шагов.",.24,e=>p.hp/p.max<.45?mob(p,78,[],2,q=>relativeBehind(q,e)):[],(d,qs)=>qs.forEach(q=>push(d,q,p,28)));
 sig("twinwhirl","Стылый полумесяц","chakram","Лунный чакрам заряжает взмах: до двух обычных врагов на задней дуге (до 100) замораживаются на 0,65 с.",.22,e=>mob(p,100,[],2,q=>relativeBehind(q,e)),(d,qs)=>qs.forEach(q=>chill(d,q,.65)));
 sig("shieldvow","Ответный блок","boneShield","Костяной заслон заряжает один фронтальный блок 20% урона. Срабатывает только без готового Обета щита; следующая основная атака задерживается на 0,25 с.",.25,source=>{const dx=(source?.sourceX??source?.x??p.x)-p.x,dy=(source?.sourceY??source?.y??p.y)-p.y,n=Math.hypot(dx,dy);return n>1&&(dx*p.dx+dy*p.dy)/n>=.45?[source]:[];},()=>{},"block",12);
 sig("gravejudgment","Осколки приговора","hammer","Небесный молот заряжает удар по боссу: один другой обычный враг вблизи босса (до 55) получает 45% базового урона.",.24,e=>e?.big?mob(e,55,[e],1):[],(d,qs,e,base)=>qs.forEach(q=>strike(d,q,base*.45,"melee",e)));
 sig("witchbrew","Пепельная воронка","poison","Выплеск яда заряжает выстрел: стягивает до двух обычных врагов к другой выбранной цели (до 70 от неё) на 26 шагов.",.22,e=>mob(e,70,[e],2,q=>dist(q,e)>10),(d,qs,e)=>qs.forEach(q=>pull(d,q,e,26)));
 sig("moonhex","Ледяное проклятие","ice","Ледяная глыба заряжает выстрел по уже замороженному обычному врагу: продлевает его заморозку на 0,65 с (до 2,2 с, не сокращает текущую).",.20,e=>!e.big&&e.frozen>0?[e]:[],(d,qs)=>qs.forEach(q=>chill(d,q,Math.min(2.2,(q.frozen||0)+.65))));
 sig("twinconverge","Поперечная нить","starCompass","Компас заряжает основную нить: ещё одна нить к другой видимой цели, отклонённой от первой на 45° и более, 40% базового урона.",.22,e=>near(p,p.range,[e],1,q=>Math.cos(aimAngle(q)-aimAngle(e))<=Math.SQRT1_2),(d,qs,e,base)=>qs.forEach(q=>{Malkar.fx(p,q,"#78f9e3");strike(d,q,base*.40,"ashasArc");}));
 sig("veilward","Разрыв следа","voidBeam","Луч бездны заряжает рывок: отталкивает до двух обычных врагов позади героя в радиусе 80 на 33 шага. Перезарядка этого рывка +0,65 с.",.65,()=>mob(p,80,[],2,behind),(d,qs)=>qs.forEach(q=>push(d,q,p,33)),"dash",10);
 sig("silkweaver","Нить восстановления","poison","Выплеск яда заряжает когти: попадание основной атакой по уже замедленному обычному врагу сокращает оставшуюся перезарядку паутины на 0,9 с.",.20,e=>!e.big&&p.leinadWebCD>0&&(time<(e.chainSlowUntil||0)||time<(e.webSlowUntil||0))?[e]:[],(d)=>{p.leinadWebCD=Math.max(0,p.leinadWebCD-.9);cue(d,p,null,30);});
 sig("spiderhunter","Разлом хитина","ice","Ледяная глыба заряжает когти: основная атака по уже замороженному обычному врагу наносит ещё один отдельный удар на 45% базового урона.",.25,e=>!e.big&&e.frozen>0?[e]:[],(d,qs,e,base)=>qs.forEach(q=>strike(d,q,base*.45,"leinadClaw")));
 sig("echoquake","Звон по краям","tollBell","Колокол Леи заряжает крик: отталкивает до двух обычных врагов от центра выбранной цели, а не от героя, на 30 шагов.",.23,e=>mob(e,65,[e],2),(d,qs,e)=>qs.forEach(q=>push(d,q,e,30)));
 sig("echohymn","Погребальная пауза","funeralLantern","Погребальный реликварий заряжает крик: замедляет до трёх обычных врагов вокруг выбранной цели на 1,4 с.",.18,e=>mob(e,68,[e],3),(d,qs,e)=>qs.forEach(q=>slow(d,q,1.4,e)));
 const signatureEnabled=(player=p)=>!!player&&player.hp>0&&!player.challenge&&!chosenChallenge&&!Expedition.active()&&!window.CampaignCoop?.active;
 const signatureData=(d=active())=>signatures.get(d.id)||null;
 function signatureRecipe(d,player=p){const t=signatureData(d);if(!t)return null;const evo=weaponSynergies[t.weapon],name=weaponDefinitions.get(t.weapon)?.upgrade?.name||({spear:"Метательное копьё",poison:"Выплеск яда",ice:"Ледяная глыба",gust:"Порыв воздуха",dragon:"Маленький дракон"})[t.weapon],pass=runPassiveDefinitions.find(o=>o.id===evo?.passive)?.name;if(!evo||!name||!pass)return null;return {t,name,pass,rank:player?.[t.weapon]||0,partner:player?.[evo.passive]||0};}
 const signatureCost=t=>t.action==="basic"?"Цена особой основной атаки: −"+Math.round(t.cost*100)+"% её прямого урона (старый эффект архетипа сохраняется).":"";
 function signatureDesc(t){return t.desc+" "+signatureCost(t)+" Заряд до 6 с, КД "+t.cooldown+" с. Не более одного заряда.";}
 function signatureReady(player=p){const d=active(player),q=signatureRecipe(d,player);return signatureEnabled(player)&&!!q&&!learned.has(player)&&player.lv>=8&&q.rank>=3&&q.partner>=1;}
 function learnSignature(id){if(state!=="upgrade"||!signatureReady()||active().id!==id)return false;learned.set(p,{id,until:0,next:0,uses:0});return true;}
 function signatureOption(){if(!signatureReady())return null;const d=active(),t=signatureData(d);return ["Приём: "+t.name,signatureDesc(t),()=>learnSignature(d.id),true,{category:"signature",id:d.id,weapon:t.weapon}];}
 function signatureState(player=p){const s=learned.get(player),t=s&&signatureData(active(player));return s&&t&&s.id===t.id&&signatureEnabled(player)?{s,t}:null;}
 function signatureCharge(ev){const q=signatureState();if(!q||ev.hero!==hero||ev.kind!==q.t.weapon||time<q.s.next||q.s.until>time)return;
  q.s.until=time+6;q.s.next=time+q.t.cooldown;cue(active(),p,null,22);
 }
 function signaturePlan(action,e){const q=signatureState();if(!q||q.t.action!==action||q.s.until<=time)return null;
  if(action==="basic"&&(!legal(e)||!screen(e)))return null;const targets=q.t.choose(e);return targets.length?{...q,targets}:null;
 }
 function useSignature(q,d,e,base){q.s.until=0;q.s.uses++;cue(d,p,null,18);q.t.effect(d,q.targets,e,base);}
 function signatureStatus(player=p){const d=active(player),q=signatureRecipe(d,player);if(!q||!signatureEnabled(player))return "";const live=signatureState(player);
  if(!live)return "Личный приём: "+q.t.name+" · ур. 8+, "+q.name+" "+q.rank+"/3 · "+q.pass+" "+q.partner+"/1"+(signatureReady(player)?" · готов к выбору":"");
  return "Личный приём: "+q.t.name+" · "+(live.s.until>time?"ЗАРЯД "+Math.ceil(live.s.until-time)+"с":time<live.s.next?"КД "+Math.ceil(live.s.next-time)+"с":"ЖДЁТ "+q.name)+" · применений "+live.s.uses;
 }
 function signatureCard(player=p){const d=active(player),q=signatureRecipe(d,player);if(!q||!signatureEnabled(player))return "";return `<div class="pause-build-card" style="margin:8px 0"><b>${signatureStatus(player)}</b><small>${signatureDesc(q.t)}</small><small>${learned.has(player)?"Приём выбран на этот забег.":"Один раз вместо обычного улучшения на уровнях 8, 11, 14… при свободном слоте. Без выбора архетип не меняется."}</small></div>`;}
 function signaturePreview(d,full=false){const q=signatureRecipe(d,null);if(!q)return "";if(!full)return `<small style="color:#bddaab">✧ Приём: ${q.t.name}</small>`;return `<div style="border:1px solid #728661;border-radius:8px;padding:10px;margin:10px 0;text-align:left"><b style="color:#d7e5b7">ЛИЧНЫЙ ПРИЁМ · ${q.t.name}</b><p style="font-size:13px;margin:5px 0">${q.name} 3 ур. + ${q.pass} 1 ур. · герой ур. 8+ (выбор на 8, 11, 14… при свободном обычном слоте).</p><small>${signatureDesc(q.t)} Один раз вместо обычного улучшения. Без выбора архетип не меняется.</small></div>`;}
 const neutral=Object.freeze({id:"default",name:"Изначальный путь",desc:"Исходные атаки и характеристики без изменений."});
 const list=id=>[neutral,...[...defs.values()].filter(d=>d.hero===id)];
 const get=id=>defs.get(id)||neutral;
 for(const [h,id] of Object.entries(selections))if(defs.get(id)?.hero===Number(h))save.heroBuilds[h]=id;
 const selected=h=>defs.get(save.heroBuilds[h])?.hero===h?defs.get(save.heroBuilds[h]):neutral;
 function choose(h,id){if(!["menu","hero-builds","heroes"].includes(state)||!heroUnlocked(h)||(id!=="default"&&defs.get(id)?.hero!==h))return false;if(selected(h).id!==id)RunWeaponPath.clearPlan();if(id==="default")delete save.heroBuilds[h];else save.heroBuilds[h]=id;store();return true;}
 function initialize(player,heroId=hero){learned.delete(player);const variant=player.challenge?neutral:selected(heroId);if(variant!==neutral){player.buildId=variant.id;player.buildHero=heroId;player.buildCasts=0;}}
 const active=(player=p)=>{const d=defs.get(player?.buildId);return d&&d.hero===player?.buildHero?d:neutral;};
 function basic(e,fire,native){const d=active();if(fire||d===neutral||!e)return native(e,fire);const base=p.damage,factor=typeof d.mult==="function"?d.mult(e):d.mult,plan=signaturePlan("basic",e);
  // Resolve the technique on the legal current target set before the
  // ordinary attack can kill it. The selected archetype's old aftereffect
  // remains at its original strength; only this direct cast pays its cost.
  p.buildCasts++;if(plan)useSignature(plan,d,e,base);native(e,fire,base*factor*(plan?1-plan.t.cost:1),d.pierce?.(e)||0);
  d.after?.(d,e,base);
 }
 function webCooldown(value){const d=active();if(d.webScale){cue(d,p,null,80);return value*d.webScale;}return value;}
 function incoming(n,source){const d=active();if(d.id==="shieldvow"&&time<(p.buildGuardUntil||0)){p.buildGuardUntil=0;cue(d,p,null,34);return n*.75;}
  const plan=n>0?signaturePlan("block",source):null;if(plan){useSignature(plan,d,source,p.damage);p.cool=Math.max(0,p.cool||0)+plan.t.cost;return n*.80;}return n;}
 GameEvents.on("weapon:cast",ev=>signatureCharge(ev));
 GameEvents.on("player:dash",()=>{const d=active();d.dash?.(d);const plan=signaturePlan("dash",null);if(plan){useSignature(plan,d,null,p.damage);p.dash+=plan.t.cost;}});GameEvents.on("run:beforeStart",()=>visuals.length=0);
 function draw(){const ready=signatureState();if(ready&&ready.s.until>time){const x=X(p.x),y=Y(p.y),d=active();c.save();c.globalAlpha=.72;c.strokeStyle=d.hue;c.lineWidth=1.6;c.beginPath();c.arc(x,y-23,5,0,Math.PI*2);c.stroke();c.restore();}let w=0;for(const v of visuals){const t=(anim-v.born)/.44;if(t>1||t<0)continue;visuals[w++]=v;const x=X(v.x),y=Y(v.y),tx=X(v.tx),ty=Y(v.ty),r=(v.radius||24)*(.25+.75*t);if(!weaponVisible(x,y,Math.max(150,r)))continue;
  c.save();c.globalAlpha=(1-t)*.82;c.strokeStyle=v.hue;c.lineWidth=2;
  const a=Math.atan2(ty-y,tx-x),nx=-Math.sin(a),ny=Math.cos(a),col=v.hue;
  if(v.shape==="chain"){for(let i=1;i<=5;i++){const f=i/6;c.save();c.translate(x+(tx-x)*f,y+(ty-y)*f-8);c.rotate(a);weaponEllipse(0,0,6,3,col,1.8);c.restore();}}
  else if(v.shape==="arrow"){line(x,y-8,tx,ty-8,col,2);for(let i=1;i<=3;i++){const f=i/4,xx=x+(tx-x)*f,yy=y+(ty-y)*f-8;line(xx,yy,xx-7*Math.cos(a)+nx*4,yy-7*Math.sin(a)+ny*4,col,1.3);}}
  else if(v.shape==="fang"){for(const k of [-1,1])line(tx+nx*k*7,ty-13+ny*k*7,tx+nx*k*3,ty-2+ny*k*3,col,2.5);}
  else if(v.shape==="diamond"){for(let i=1;i<4;i++){const f=i/4,xx=x+(tx-x)*f,yy=y+(ty-y)*f-8;weaponPolygon(c,col,xx,yy-5,xx+5,yy,xx,yy+5,xx-5,yy);}}
  else if(v.shape==="wing"){for(let k=1;k<=3;k++){const f=k/4,xx=x+(tx-x)*f,yy=y+(ty-y)*f-8;line(xx-6,yy-5,xx,yy,col,1.5);line(xx,yy,xx+6,yy-5,col,1.5);}}
  else if(v.shape==="slash"||v.shape==="claw"||v.shape==="cross"||v.shape==="wheel"){const count=v.shape==="claw"?3:2;for(let i=0;i<count;i++){const angle=v.shape==="cross"?a+i*Math.PI/2:a+(i-(count-1)/2)*.36;c.beginPath();c.arc(tx,ty-7,13+7*t,angle-1,angle+.85);c.stroke();}}
  else if(v.shape==="shield"){weaponPolygon(c,col,x-11,y-22,x+11,y-22,x+9,y-9,x,y,x-9,y-9);weaponEllipse(x,y,r,r*.72,col,2);}
  else if(v.shape==="moon"){weaponEllipse(x,y,r,r*.72,col,1.2);c.beginPath();c.ellipse(x,y,r*.76,r*.55,0,.2,Math.PI*1.6);c.stroke();}
  else if(v.shape==="web"){for(let i=0;i<8;i++){const a=i*Math.PI/4;line(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r*.72,col,1);};for(const k of [.45,.75,1])weaponEllipse(x,y,r*k,r*.72*k,col,1);}
  else if(v.shape==="cauldron"){weaponEllipse(x,y,r,r*.72,col,2);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,xx=x+Math.cos(a)*r*.70,yy=y+Math.sin(a)*r*.50;weaponPolygon(c,col,xx-4,yy,xx,yy-8-t*5,xx+4,yy);}}
  else {const count=v.shape==="echo"?3:v.shape==="ripple"?2:1;for(let i=0;i<count;i++)weaponEllipse(x,y,r*(1-i*.22),r*.72*(1-i*.22),col,2-i*.35);
   for(let i=0;i<4;i++){const angle=i*Math.PI/2+t*2;line(x+Math.cos(angle)*r*.55,y+Math.sin(angle)*r*.39,x+Math.cos(angle)*r,y+Math.sin(angle)*r*.72,col,1.5);}
  }
  c.restore();
 }visuals.length=w;}
 return Object.freeze({get,list,selected,choose,initialize,active,basic,webCooldown,incoming,draw,signatureOption,signatureReady,signatureCard,signaturePreview,signatureStatus,signatureData});
})();
function heroBuildSummary(id=hero){return HeroBuilds.selected(id).name;}
function openHeroBuilds(){state="hero-builds";panel('<div class="hero-select-screen"><div class="title-kicker">Выбранный герой · '+heroes[hero][0]+'</div><h2>АРХЕТИПЫ</h2><p>Выбор действует в следующем обычном забеге. У каждого пути есть цена. Испытания используют исходный путь; постоянные ранги не меняются.</p><div class="hero-grid">'+HeroBuilds.list(hero).map(d=>'<button class="hero-card '+(HeroBuilds.selected(hero).id===d.id?'selected':'')+'" onclick="selectHeroBuild(\''+d.id+'\')"><span class="hero-card-symbol" style="color:'+(d.hue||"#d9c6a0")+'">✦</span><b>'+d.name+'</b><small>'+d.desc+'</small>'+HeroBuilds.signaturePreview(d)+'<em>'+(HeroBuilds.selected(hero).id===d.id?'ВЫБРАН':'ВЫБРАТЬ')+'</em></button>').join('')+'</div>'+HeroBuilds.signaturePreview(HeroBuilds.selected(hero),true)+RunWeaponPath.planControlMenu()+'<button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>');}
function selectHeroBuild(id){if(HeroBuilds.choose(hero,id))openHeroBuilds();}
