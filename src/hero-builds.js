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
 add(3,"nightflock","Ночная стая","Основной урон −26%; каждый второй каст выпускает по другой цели дополнительную мышь с 50% базового урона.","#c19cdd","wing",.74,(d,e,base)=>{if(!tick(p,2)||!e)return;const q=targets(p,220,[e],1)[0];if(!q)return;const a=aimAngle(q);addShot({x:p.x,y:p.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,life:1.2,damage:base*.50,pierce:1,hitTargets:[],kind:"bat"});cue(d,p,q);});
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
 const neutral=Object.freeze({id:"default",name:"Изначальный путь",desc:"Исходные атаки и характеристики без изменений."});
 const list=id=>[neutral,...[...defs.values()].filter(d=>d.hero===id)];
 const get=id=>defs.get(id)||neutral;
 for(const [h,id] of Object.entries(selections))if(defs.get(id)?.hero===Number(h))save.heroBuilds[h]=id;
 const selected=h=>defs.get(save.heroBuilds[h])?.hero===h?defs.get(save.heroBuilds[h]):neutral;
 function choose(h,id){if(!["menu","hero-builds","heroes"].includes(state)||!heroUnlocked(h)||(id!=="default"&&defs.get(id)?.hero!==h))return false;if(id==="default")delete save.heroBuilds[h];else save.heroBuilds[h]=id;store();return true;}
 function initialize(player,heroId=hero){const variant=player.challenge?neutral:selected(heroId);if(variant!==neutral){player.buildId=variant.id;player.buildHero=heroId;player.buildCasts=0;}}
 const active=(player=p)=>{const d=defs.get(player?.buildId);return d&&d.hero===player?.buildHero?d:neutral;};
 function basic(e,fire,native){const d=active();if(fire||d===neutral||!e)return native(e,fire);const base=p.damage,factor=typeof d.mult==="function"?d.mult(e):d.mult;
  p.buildCasts++;native(e,fire,base*factor,d.pierce?.(e)||0);
  d.after?.(d,e,base);
 }
 function webCooldown(value){const d=active();if(d.webScale){cue(d,p,null,80);return value*d.webScale;}return value;}
 function incoming(n){const d=active();if(d.id==="shieldvow"&&time<(p.buildGuardUntil||0)){p.buildGuardUntil=0;cue(d,p,null,34);return n*.75;}return n;}
 GameEvents.on("player:dash",()=>{const d=active();d.dash?.(d);});GameEvents.on("run:beforeStart",()=>visuals.length=0);
 function draw(){let w=0;for(const v of visuals){const t=(anim-v.born)/.44;if(t>1||t<0)continue;visuals[w++]=v;const x=X(v.x),y=Y(v.y),tx=X(v.tx),ty=Y(v.ty),r=(v.radius||24)*(.25+.75*t);if(!weaponVisible(x,y,Math.max(150,r)))continue;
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
 return Object.freeze({get,list,selected,choose,initialize,active,basic,webCooldown,incoming,draw});
})();
function heroBuildSummary(id=hero){return HeroBuilds.selected(id).name;}
function openHeroBuilds(){state="hero-builds";panel('<div class="hero-select-screen"><div class="title-kicker">Выбранный герой · '+heroes[hero][0]+'</div><h2>АРХЕТИПЫ</h2><p>Выбор действует в следующем обычном забеге. У каждого пути есть цена. Испытания используют исходный путь; постоянные ранги не меняются.</p><div class="hero-grid">'+HeroBuilds.list(hero).map(d=>'<button class="hero-card '+(HeroBuilds.selected(hero).id===d.id?'selected':'')+'" onclick="selectHeroBuild(\''+d.id+'\')"><span class="hero-card-symbol" style="color:'+(d.hue||"#d9c6a0")+'">✦</span><b>'+d.name+'</b><small>'+d.desc+'</small><em>'+(HeroBuilds.selected(hero).id===d.id?'ВЫБРАН':'ВЫБРАТЬ')+'</em></button>').join('')+'</div><button class="title-start" onclick="main()">НАЗАД В ГЛАВНОЕ МЕНЮ</button></div>');}
function selectHeroBuild(id){if(HeroBuilds.choose(hero,id))openHeroBuilds();}
