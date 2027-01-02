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
// The browser may deliver callbacks after pagehide or while obscured.
// Do not consume the cinematic or begin a live run until visible again.
function runIntroductionBlocked(){return !!document.hidden||(typeof inputPageSuspended!=="undefined"&&inputPageSuspended);}
function finishRunIntroduction(){
 if(state!=="intro"||!runIntroduction||runIntroductionBlocked())return false;
 runIntroduction=null;state="play";release();
 $("runIntro").classList.add("hidden");document.body.classList.remove("intro-active");soundtrack.start("ambient");
 GameEvents.emit("run:started",{ownerId:"solo",hero,map,difficulty:level,hp:p.hp,maxHp:p.max,at:0});
 refreshHeroUltimateUI();return true;
}
function skipRunIntroduction(){return finishRunIntroduction();}
function updateRunIntroduction(dt){
 if(state!=="intro"||!runIntroduction||runIntroductionBlocked())return;
 const q=runIntroduction;q.elapsed+=Math.max(0,dt);
 if(q.stage===0&&q.elapsed>=.55){q.stage=1;soundtrack.funeralCue?.("flare",map);$("introLine").textContent="Смерть вновь отказалась принять тебя.";}
 if(q.stage===1&&q.elapsed>=1.55){q.stage=2;soundtrack.funeralCue?.("rise",map);}
 if(q.elapsed>=FUNERAL_DURATION)finishRunIntroduction();
}
// Shared physical campfire for the first story stage and its real forest
// world camp. Art-only: no new objects, hitboxes, random state or timers.
function paintForestCamp(g,x,y,t,flame=1,embers=true,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);g.imageSmoothingEnabled=true;
 const ellipse=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();};
 const gradient=(x,y,r,inner,outer)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,inner);a.addColorStop(1,outer);return a;};
 // Burnt earth beneath the stones; flattened perspective, no glowing ring.
 ellipse(0,1.5,17,7,"#100e0cb8");ellipse(0,0,13,5.7,"#261d16");
 if(flame>0){g.save();g.scale(1,.38);g.globalAlpha=.30*flame;g.fillStyle=gradient(0,1,39,"#bd7029a0","#bd702900");g.fillRect(-39,-38,78,78);g.restore();}
 const stone=(i,front)=>{
  const a=i*Math.PI*2/10,xx=Math.cos(a)*13.2,yy=Math.sin(a)*5.3;if((yy>=0)!==front)return;
  const w=3.0+(i%3)*.65,h=2.2+(i%2)*.75;
  g.fillStyle="#151415";g.beginPath();g.moveTo(xx-w,yy+.8);g.lineTo(xx-w*.65,yy-h);g.lineTo(xx+w*.2,yy-h-1);g.lineTo(xx+w,yy-.7);g.lineTo(xx+w*.8,yy+1.6);g.lineTo(xx-w*.4,yy+2);g.closePath();g.fill();
  const slate=g.createLinearGradient(xx-w,yy-h,xx+w,yy+1.6);slate.addColorStop(0,i%3===0?"#8b7b64":"#767061");slate.addColorStop(.55,i%3===0?"#655c4b":"#514c43");slate.addColorStop(1,"#332f2c");g.fillStyle=slate;g.beginPath();g.moveTo(xx-w*.8,yy-.2);g.lineTo(xx-w*.5,yy-h+.3);g.lineTo(xx+w*.2,yy-h-.4);g.lineTo(xx+w*.75,yy-.8);g.lineTo(xx+w*.1,yy+.25);g.closePath();g.fill();
  g.strokeStyle=flame>0?"#b1814c99":"#81786a66";g.lineWidth=.55;g.beginPath();g.moveTo(xx-w*.5,yy-h+.3);g.lineTo(xx+w*.2,yy-h-.4);g.stroke();
 };
 for(let i=0;i<10;i++)stone(i,false);
 const log=(angle,len,y)=>{g.save();g.translate(0,y);g.rotate(angle);const body=g.createLinearGradient(0,-2.8,0,2.8);body.addColorStop(0,"#68472d");body.addColorStop(.4,"#3d291b");body.addColorStop(1,"#201914");g.fillStyle=body;g.fillRect(-len*.5,-2.7,len,5.4);ellipse(-len*.5,0,2,2.7,"#8a6544");ellipse(-len*.5,0,.85,1.6,"#39271d");ellipse(len*.5,0,1.3,2.6,"#332419");g.strokeStyle="#b0763e77";g.lineWidth=.55;g.beginPath();g.moveTo(-len*.35,-1.7);g.lineTo(len*.34,-1.1);g.moveTo(-len*.31,.7);g.lineTo(len*.42,1.4);g.stroke();g.restore();};
 log(-.38,20,-1);log(.32,18,0);log(-.12,15,1);
 if(flame>0){
  const flicker=.86+.09*Math.sin(t*7)+.05*Math.sin(t*13);
  g.globalAlpha=flame;ellipse(0,-.8,8.5,3.8,gradient(0,-.8,8,"#ffbf57","#65281500"));
  for(let i=0;i<6;i++)ellipse(Math.sin(i*2.7)*6,Math.cos(i*3.1)*2,1.45,.75,i%3?"#d95d21":"#ffd577");
  // Layered soft flames with uneven tongues, rooted in coals.
  for(let j=0;j<5;j++){
   const k=j-2,xx=k*2.6,w=3.0-Math.abs(k)*.28,hh=(11+Math.cos(k)*6+Math.sin(t*8+j*1.6)*2.8)*flame*flicker,tip=xx+Math.sin(t*5+j)*2.7;
   const a=g.createLinearGradient(0,1,0,-hh);a.addColorStop(0,"#df6e24");a.addColorStop(.16,"#ffe7a4");a.addColorStop(.41,"#ffc45c");a.addColorStop(.75,"#ef6e27b0");a.addColorStop(1,"#a8371800");g.fillStyle=a;
   g.beginPath();g.moveTo(xx-w,1);g.bezierCurveTo(xx-w-1,-hh*.32,tip+2,-hh*.62,tip,-hh);g.bezierCurveTo(tip+5,-hh*.58,xx+w+1,-hh*.23,xx+w,1);g.closePath();g.fill();
  }
  const core=g.createLinearGradient(0,1,0,-11*flame);core.addColorStop(0,"#ffe5a7");core.addColorStop(.3,"#fff3c0");core.addColorStop(.65,"#ffcb71bb");core.addColorStop(1,"#ffbb4600");g.fillStyle=core;g.beginPath();g.moveTo(-2.8,0);g.bezierCurveTo(-3,-7*flame,1,-6*flame,1+Math.sin(t*6)*1.5,-9*flame);g.bezierCurveTo(4,-6*flame,3.5,-2*flame,2.8,0);g.closePath();g.fill();
  if(embers)for(let i=0;i<4;i++){const f=(t*.63+i*.24)%1;g.globalAlpha=(1-f)*.76*flame;ellipse(Math.sin(i*3.1+t*.7)*3*f,-6-f*24,.35+.25*(1-f),.55,"#ffca73");}
 }
 g.globalAlpha=1;for(let i=0;i<10;i++)stone(i,true);
 g.restore();
}
function drawFuneralCamp(site=funeralCamp,lit=true){if(!site)return;const x=X(site.x),y=Y(site.y),q=runIntroduction;
 if(x<-100||x>W+100||y<-100||y>H+100)return;
 const def=FuneralSites[site.map],flame=lit?(q?clamp((q.elapsed-.48)*2.1,0,1):1):0,phase=anim*9;
 if(site===funeralCamp&&site.map===0){
  // The actual camp stays the same when the cinematic ends.
  c.save();
  for(const [a,b,n] of [[-21,-11,0],[13,-13,1],[-12,12,2]]){const gx=x+a,gy=y+b;c.fillStyle="#161817b0";c.beginPath();c.ellipse(gx,gy+2,5,2.5,0,0,Math.PI*2);c.fill();const stone=c.createLinearGradient(gx-4,gy-11,gx+4,gy);stone.addColorStop(0,"#747a6c");stone.addColorStop(.6,"#4b5349");stone.addColorStop(1,"#2c322f");c.fillStyle=stone;c.beginPath();c.moveTo(gx-4,gy+1);c.lineTo(gx-4,gy-9);c.quadraticCurveTo(gx,gy-15,gx+4,gy-10);c.lineTo(gx+4,gy+1);c.closePath();c.fill();c.strokeStyle="#272e2899";c.lineWidth=.65;c.beginPath();c.moveTo(gx,gy-9);c.lineTo(gx,gy-4);c.moveTo(gx-2,gy-7);c.lineTo(gx+2,gy-7);c.stroke();}
  c.restore();paintForestCamp(c,x,y,anim,flame,window.gameSettings?.particles!==false,1.15);if(flame>0)glow(x,y-8,43+flame*24,def.flame);return;
 }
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
 c.save();c.translate(x,y-15*rise);c.rotate(-Math.PI*.48*(1-rise));c.scale(1, .77+.23*rise);c.imageSmoothingEnabled=map===0;c.globalAlpha=.7+.3*rise;if(sprite)c.drawImage(sprite,-18,-18,36,36);else actor(0,17,-1,heroes[hero][5]);c.restore();
 if(q.elapsed>.55&&q.elapsed<2.1){
  const progress=(q.elapsed-.55)/1.55;c.save();c.globalAlpha=(1-progress)*.8;c.strokeStyle=FuneralSites[map].flame;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,10+19*progress,5+10*progress,0,0,Math.PI*2);c.stroke();c.restore();glow(x,y-9,38,FuneralSites[map].flame);
 }
 return true;
}
