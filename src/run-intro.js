// The run starts at 00:00 only after this real-time cinematic; no enemies,
// XP, gold, damage or challenge progress can advance before the wake-up.
const FUNERAL_DURATION=3.6;
const FuneralSites=[
 {title:"ПОГРЕБАЛЬНЫЙ ОГОНЬ",subtitle:"Лес проклятых · заброшенные могилы",color:"#c89b5d",flame:"#ffbd66"},
 {title:"АЛТАРЬ ЗАБЫТЫХ",subtitle:"Пещера · глубинное святилище",color:"#8aa9b5",flame:"#a5c9e6"},
 {title:"КРУГ ПОСЛЕДНЕГО ОГНЯ",subtitle:"Кровавая деревня · погребальный круг",color:"#bf7675",flame:"#f97867"},
 {title:"УТОНУВШАЯ ЛАМПАДА",subtitle:"Мёртвые топи · камень на дне",color:"#91a46b",flame:"#d2e39b"},
 {title:"ОСТАТКИ ГАРНИЗОНА",subtitle:"Пепельная крепость · угли бастиона",color:"#bc884d",flame:"#ffac65"},
 {title:"СВЕЧА БЕЗ ИМЕНИ",subtitle:"Собор Безмолвия · погасший алтарь",color:"#bca8d0",flame:"#e0c3f1"},
 {title:"ЛАМПАДА КОРОЛЕЙ",subtitle:"Некрополь королей · погребальный склеп",color:"#ad9e7a",flame:"#e2d7a2"},
 {title:"ПЕРВЫЙ ОГОНЬ",subtitle:"Трон Бездны · последняя печать",color:"#c38c97",flame:"#f094ac"}
];
let funeralCamp=null,runIntroduction=null;
function resetRunIntroduction(){funeralCamp=null;runIntroduction=null;$("runIntro").classList.add("hidden");document.body.classList.remove("intro-active");}
function funeralCampPosition(){
 // Stable world position, independent of the camera; choose a clear point
 // adjacent to the genuine spawn (including a recovered soul's location).
 return {...LocationGeometry.free(map,p.x-43,p.y+13,20),map,ownerId:"party"};
}
function beginRunIntroduction(){
 funeralCamp=funeralCampPosition();runIntroduction={elapsed:0,stage:0,spawnedAt:{x:p.x,y:p.y},ownerIds:["solo"]};
 state="intro";release();document.body.classList.add("intro-active");
 const site=FuneralSites[map]||FuneralSites[0];
 $("introTitle").textContent=site.title;$("introSubtitle").textContent=site.subtitle;$("introLine").textContent="Пламя затихло. Но проклятие осталось.";
 $("runIntro").classList.remove("hidden");soundtrack.pause();soundtrack.funeralCue?.("embers",map);
 GameEvents.emit("run:intro",{map,ownerIds:runIntroduction.ownerIds.slice(),spawn:funeralCamp});
}
function finishRunIntroduction(){
 if(state!=="intro"||!runIntroduction)return false;
 runIntroduction=null;state="play";release();
 $("runIntro").classList.add("hidden");document.body.classList.remove("intro-active");soundtrack.start("ambient");
 GameEvents.emit("run:started",{ownerId:"solo",hero,map,difficulty:level,hp:p.hp,maxHp:p.max,at:0});
 refreshHeroUltimateUI();return true;
}
function skipRunIntroduction(){return finishRunIntroduction();}
function updateRunIntroduction(dt){
 if(state!=="intro"||!runIntroduction)return;
 const q=runIntroduction;q.elapsed+=Math.max(0,dt);
 if(q.stage===0&&q.elapsed>=.55){q.stage=1;soundtrack.funeralCue?.("flare",map);$("introLine").textContent="Смерть вновь отказалась принять тебя.";}
 if(q.stage===1&&q.elapsed>=1.55){q.stage=2;soundtrack.funeralCue?.("rise",map);}
 if(q.elapsed>=FUNERAL_DURATION)finishRunIntroduction();
}
function drawFuneralCamp(){
 const site=funeralCamp;if(!site)return;const x=X(site.x),y=Y(site.y),q=runIntroduction;
 if(x<-100||x>W+100||y<-100||y>H+100)return;
 const def=FuneralSites[site.map],flame=q?clamp((q.elapsed-.48)*2.1,0,1):1,phase=anim*9;
 if(window.ForestLandmarks?.camp(site,x,y,flame))return;
 c.save();c.translate(x,y);
 c.fillStyle="#101319";c.beginPath();c.ellipse(0,2,27,17,0,0,Math.PI*2);c.fill();
 if(site.map===0){
  // Weathered gravestones around charred roots.
  for(const [a,b] of [[-21,-11],[13,-13],[-12,12]]){rect(a-4,b-11,9,13,"#373e3b");rect(a-2,b-14,6,3,"#626d60");rect(a-2,b-7,5,1,"#929486");rect(a,b-10,1,6,"#929486");}
  c.strokeStyle="#645640";c.lineWidth=2;c.beginPath();c.ellipse(0,1,18,11,0,0,Math.PI*2);c.stroke();
 }else if(site.map===1){
  // Cracked basalt shrine with old carved runes and pale cave crystals.
  rect(-22,3,44,7,"#303a43");rect(-17,-2,34,8,"#49535b");rect(-13,-6,26,6,"#69727b");
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,xx=Math.cos(a)*21,yy=Math.sin(a)*11;c.fillStyle="#557d91";c.beginPath();c.moveTo(xx-3,yy);c.lineTo(xx+1,yy-10);c.lineTo(xx+4,yy);c.fill();}
  rect(-2,-5,4,3,"#a1bdd0");
 }else{
  // Wooden stakes, blood-stained cobbles and a ceremonial funeral pyre.
  for(let i=0;i<8;i++){const a=i*Math.PI/4,bx=Math.cos(a)*22,by=Math.sin(a)*13;rect(bx-3,by-5,6,8,"#493337");rect(bx-2,by-6,4,2,"#916260");}
  c.strokeStyle="#9f5558";c.lineWidth=2;c.beginPath();c.ellipse(0,0,19,12,0,0,Math.PI*2);c.stroke();
 }
 for(const sign of [-1,1]){c.save();c.rotate(sign*.47);rect(-12,-1,24,5,"#392a27");rect(-10,-2,20,2,"#705142");rect(-13,-1,4,5,"#896548");c.restore();}
 if(flame>0){
  for(let i=0;i<5;i++){const u=i-2,base=u*3,h=(14+Math.sin(phase+i*1.9)*4+Math.cos(phase*.6+i)*3)*flame;
   c.fillStyle=i%2?def.flame:site.map===1?"#5c8da7":site.map===2?"#9e454c":"#d87237";
   c.beginPath();c.moveTo(base-5,1);c.quadraticCurveTo(base-7,-h*.5,base+Math.sin(phase+i)*4,-h);c.quadraticCurveTo(base+7,-h*.3,base+4,1);c.closePath();c.fill();
  }
  c.fillStyle="#fff0c8";c.beginPath();c.moveTo(-3,0);c.lineTo(1,-12*flame);c.lineTo(4,0);c.fill();
  const n=window.gameSettings?.particles===false?0:window.gameSettings?.graphics==="low"?3:7;
  for(let i=0;i<n;i++){const progress=(anim*.53+i*.17)%1;c.globalAlpha=(1-progress)*flame;rect(Math.sin(i*2.7+progress*6)*12*progress,-5-progress*35,1.5,1.5,def.flame);}
 }
 c.restore();if(flame>0)glow(x,y-8,43+flame*24,def.flame);
}
function drawIntroductionHero(){
 const q=runIntroduction;if(!q)return false;
 const t=clamp((q.elapsed-.8)/1.35,0,1),rise=t*t*(3-2*t),x=W/2,y=H/2;
 const sprite=GraphicsPacks.heroSprite(hero,0,0,-1);
 c.save();c.globalAlpha=.6;c.fillStyle="#0a0b10";c.beginPath();c.ellipse(x,y-2,18-5*rise,5+rise*2,0,0,Math.PI*2);c.fill();c.restore();
 c.save();c.translate(x,y-15*rise);c.rotate(-Math.PI*.48*(1-rise));c.scale(1, .77+.23*rise);c.imageSmoothingEnabled=false;c.globalAlpha=.7+.3*rise;if(sprite)c.drawImage(sprite,-18,-18,36,36);else actor(0,17,-1,heroes[hero][5]);c.restore();
 if(q.elapsed>.55&&q.elapsed<2.1){
  const progress=(q.elapsed-.55)/1.55;c.save();c.globalAlpha=(1-progress)*.8;c.strokeStyle=FuneralSites[map].flame;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,10+19*progress,5+10*progress,0,0,Math.PI*2);c.stroke();c.restore();glow(x,y-9,38,FuneralSites[map].flame);
 }
 return true;
}
