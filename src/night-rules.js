// Pure species and attack geometry for five late campaign locations.
const NightRules=(()=>{
 const defs=Object.freeze({
 21:{name:"Болотный утопленник",kind:"mudLunge",stats:[35,53,9],range:135,warn:.95,cool:4.2,dash:true,color:"#82a681"},
 22:{name:"Трясинный ловчий",kind:"bogSnare",stats:[30,47,7],range:140,warn:.95,cool:5.2,ranged:true,field:"bog",color:"#75ae69"},
 23:{name:"Ядовитая жаба",kind:"toadSpit",stats:[31,58,8],range:150,warn:.86,cool:4.7,field:"venom",color:"#b8bd65"},
 24:{name:"Болотная ведьма",kind:"bogWard",stats:[39,45,6],range:135,warn:1.15,cool:6.5,support:"ward",color:"#7ed0ba"},
 25:{name:"Угольный легионер",kind:"shieldRush",stats:[43,46,11],range:130,warn:1.02,cool:4.4,dash:true,color:"#d19b76"},
 26:{name:"Осадный арбалетчик",kind:"siegeBolt",stats:[31,45,9],range:205,warn:1.12,cool:4.8,ranged:true,color:"#d7bb85"},
 27:{name:"Кузнец пепла",kind:"emberLine",stats:[44,42,10],range:145,warn:1.12,cool:5.4,field:"ember",color:"#f68a54"},
 28:{name:"Пепельный знаменосец",kind:"cinderRally",stats:[37,46,7],range:140,warn:1.12,cool:7,support:"rally",color:"#e5ac67"},
 29:{name:"Безгласный монах",kind:"silentProcession",stats:[34,51,9],range:150,warn:1.05,cool:4.5,color:"#aca8d8"},
 30:{name:"Горгулья хора",kind:"choirDive",stats:[33,65,8],range:155,warn:.95,cool:4.5,dash:true,fly:true,color:"#a7c7da"},
 31:{name:"Стеклянный кантор",kind:"glassFan",stats:[37,43,9],range:190,warn:1.12,cool:5.0,ranged:true,color:"#d5d9ff"},
 32:{name:"Кадильщик",kind:"incenseHeal",stats:[38,44,6],range:135,warn:1.2,cool:7,support:"incense",field:"incense",color:"#b7b1d1"},
 33:{name:"Саркофажный страж",kind:"tombSlab",stats:[46,43,11],range:120,warn:1.08,cool:4.5,color:"#b9a784"},
 34:{name:"Костяная колесница",kind:"chariotCharge",stats:[37,56,10],range:160,warn:1.02,cool:4.6,dash:true,color:"#d5cab3"},
 35:{name:"Погребальный скарабей",kind:"scarabSwarm",stats:[23,68,6],range:125,warn:.85,cool:4.8,field:"scarab",color:"#bf9e5e"},
 36:{name:"Жрец гробницы",kind:"graveShield",stats:[40,45,7],range:140,warn:1.15,cool:7,support:"shield",color:"#d5be8c"},
 37:{name:"Бездонный рыцарь",kind:"voidFissure",stats:[45,48,11],range:150,warn:1.08,cool:4.8,color:"#a995dd"},
 38:{name:"Глаз Бездны",kind:"voidGaze",stats:[34,47,9],range:210,warn:1.16,cool:5.4,ranged:true,fly:true,color:"#c4a4ff"},
 39:{name:"Тень короны",kind:"shadowLunge",stats:[32,64,9],range:160,warn:.95,cool:4.5,dash:true,color:"#b59bd4"},
 40:{name:"Глашатай Бездны",kind:"voidWeakness",stats:[38,45,7],range:140,warn:1.15,cool:7,support:"weak",color:"#cf87ce"},
 45:{name:"Камышовый ныряльщик",kind:"reedAmbush",stats:[34,55,8],range:165,warn:1.06,cool:5.7,color:"#b8b675",area:3,late:true},
 46:{name:"Болотный мародёр",kind:"marshScavenge",stats:[26,65,6],range:90,warn:.45,cool:8.5,color:"#d6a86a",area:3,late:true},
 47:{name:"Цепной надзиратель",kind:"chainGate",stats:[41,48,9],range:145,warn:1.04,cool:7.2,color:"#dba56f",area:4,late:true},
 48:{name:"Щитовой перехватчик",kind:"paviseInterpose",stats:[44,51,9],range:170,warn:.72,cool:5.5,color:"#c7af86",area:4,late:true},
 49:{name:"Витражный отражатель",kind:"glassMirror",stats:[35,48,8],range:155,warn:1.04,cool:7.3,color:"#b7b7da",area:5,late:true},
 50:{name:"Криптовый органист",kind:"organPulse",stats:[37,45,8],range:145,warn:1.10,cool:7.2,color:"#b5b3cc",area:5,late:true},
 51:{name:"Погребальный сборщик",kind:"boneScreen",stats:[42,46,8],range:130,warn:.95,cool:7.7,color:"#b7a785",area:6,late:true},
 52:{name:"Песочный часовщик",kind:"sandRewind",stats:[34,56,9],range:145,warn:.70,cool:6.7,color:"#c8af85",area:6,late:true},
 53:{name:"Обратная тень",kind:"crossStep",stats:[32,63,9],range:170,warn:.92,cool:6.2,color:"#b7a3d8",area:7,late:true},
 54:{name:"Пожиратель света",kind:"lightDevour",stats:[41,48,8],range:155,warn:1.04,cool:7.8,color:"#b29dcd",area:7,late:true},
 55:{name:"Илистый маточник",kind:"mireBrood",stats:[43,43,9],range:145,warn:1.10,cool:8.4,color:"#a79964",area:3,late:true},
 56:{name:"Чугунный жаровник",kind:"forgePendulum",stats:[41,45,10],range:126,warn:1.13,cool:7.8,color:"#c29b6c",area:4,late:true},
 57:{name:"Затворник хора",kind:"choirGrille",stats:[35,44,7],range:145,warn:1.18,cool:10.4,color:"#b5a7a5",area:5,late:true},
 58:{name:"Костяной пленник",kind:"bonePrisoner",stats:[39,43,9],range:128,warn:1.02,cool:5.8,color:"#d1b894",area:6,late:true},
 59:{name:"Разломный переносчик",kind:"riftCarrier",stats:[39,43,8],range:145,warn:1.16,cool:7.6,color:"#bca2d8",area:7,late:true}
 });
 const guardians=Object.freeze([
  {id:"swamp",relic:"bogLantern",title:"УТОНУВШИЙ ПАТРИАРХ",type:21,kind:"guardianSwamp",color:"#98c781",hp:21000,speed:53,contact:27,damage:34,names:["Погружение","Мёртвая заводь","Голод трясины"]},
  {id:"fortress",relic:"cinderStandard",title:"ПЕПЕЛЬНЫЙ МАРШАЛ",type:25,kind:"guardianFortress",color:"#efad71",hp:22500,speed:55,contact:28,damage:35,names:["Линия осады","Огненные ворота","Последний залп"]},
  {id:"cathedral",relic:"silentBell",title:"АРХИЕПИСКОП БЕЗМОЛВИЯ",type:31,kind:"guardianCathedral",color:"#c6b5ec",hp:24000,speed:56,contact:29,damage:36,names:["Хор без голоса","Разбитый витраж","Последний звон"]},
  {id:"necropolis",relic:"graveCrown",title:"ЦАРЬ САРКОФАГОВ",type:33,kind:"guardianNecropolis",color:"#d8c29a",hp:25500,speed:57,contact:30,damage:37,names:["Печать гробницы","Костяная армия","Погребальный марш"]},
  {id:"abyss",relic:"firstEmber",title:"ВЛАДЫКА ТРОНА БЕЗДНЫ",type:38,kind:"guardianAbyss",color:"#ce98ed",hp:27000,speed:59,contact:31,damage:38,names:["Трещина трона","Взгляд Бездны","Последняя тень"]}
 ]);
 function roster(area){const first=21+(area-3)*4;if(first<21||first>37)return [];return [first,first+1,first+2,first+3,...Object.keys(defs).map(Number).filter(id=>defs[id].late&&defs[id].area===area)];}
 function areaFor(id){return defs[id]?.late?defs[id].area:defs[id]?3+Math.floor((id-21)/4):-1;}
 function typeFor(area,roll,elapsed){
  const first=21+(area-3)*4;if(first<21||first>37)return null;
  const extra=roster(area).slice(4),a=elapsed>=85&&extra[0]!==undefined?.105:0,b=elapsed>=140&&extra[1]!==undefined?.085:0,c=elapsed>=210&&extra[2]!==undefined?(area===7?0:area===6?.03:(area===4||area===5)?.045:.065):0;
  // Abyss: replace only a narrow subset of existing knight rolls.
  // Preserve every other previously validated ordinary roll instead of
  // rescaling the entire already-difficult final region population.
  if(area===7&&elapsed>=210&&extra[2]===59&&roll>=.55&&roll<.585)return 59;
  if(roll<a)return extra[0];if(roll<a+b)return extra[1];if(roll<a+b+c)return extra[2];
  roll=(roll-a-b-c)/(1-a-b-c);
  if(elapsed>=150&&roll<.045)return first+3;
  const r=elapsed>=150?(roll-.045)/.955:roll;
  if(elapsed>=55&&r<.28)return first+2;
  return r<.62?first:first+1;
 }
 function attack(kind,phase,o,target,serial=0){
  const z=[],a=Math.atan2(target.y-o.y,target.x-o.x),x=o.x,y=o.y,tx=target.x,ty=target.y;
  const disc=(x,y,r,t=0,d=.25)=>z.push({shape:"disc",x,y,r,t,d});
  const strip=(x,y,a,len,w,t=0,d=.23)=>z.push({shape:"strip",x,y,a,len,w,t,d});
  const arc=(x,y,a,r,w,span,t=0,d=.22)=>z.push({shape:"sector",x,y,a,r,w,arc:span,t,d});
  const pt=(d,b=a)=>[x+Math.cos(b)*d,y+Math.sin(b)*d];
  if(kind==="mudLunge"){strip(x,y,a,112,16);disc(...pt(106),24,.30);}
  else if(kind==="bogSnare"){disc(tx,ty,29,0,.4);}
  else if(kind==="toadSpit"){for(let j=0;j<3;j++)disc(tx+Math.cos(a+j*2.094)*26,ty+Math.sin(a+j*2.094)*26,13,j*.13);}
  else if(kind==="shieldRush"){strip(x,y,a,115,22);arc(...pt(111),a,48,23,.9,.28);}
  else if(kind==="siegeBolt"){for(let k=0;k<5;k++)strip(...pt(k*39),a,41,9,k*.07);}
  else if(kind==="emberLine"){for(let k=0;k<5;k++)disc(...pt(k*30+20),17,k*.13);}
  else if(kind==="silentProcession"){for(let k=0;k<4;k++)disc(tx+Math.cos(a)*(k-1.5)*27,ty+Math.sin(a)*(k-1.5)*27,17,k*.15);}
  else if(kind==="choirDive"){strip(x,y,a,143,13);arc(...pt(143),a+Math.PI,42,19,1.1,.35);}
  else if(kind==="glassFan"){for(let j=-1;j<=1;j++)strip(x,y,a+j*.32,180,8,Math.abs(j)*.16);}
  else if(kind==="tombSlab"){strip(tx-Math.cos(a+Math.PI/2)*45,ty-Math.sin(a+Math.PI/2)*45,a+Math.PI/2,90,25,.15);}
  else if(kind==="chariotCharge"){for(let k=0;k<4;k++)strip(...pt(k*36),a,39,19,k*.075);}
  else if(kind==="scarabSwarm"){for(let j=0;j<5;j++)disc(tx+Math.cos(j*2.399)*25,ty+Math.sin(j*2.399)*25,12,j*.09,.3);}
  else if(kind==="voidFissure"){for(let k=0;k<4;k++){const b=a+(k%2?-.20:.20);strip(...pt(k*32,b),b,36,13,k*.1);}}
  else if(kind==="voidGaze"){strip(x,y,a,200,11,.05,.35);strip(x,y,a+.21,160,8,.35,.2);}
  else if(kind==="shadowLunge"){strip(x,y,a,146,11,.05);disc(...pt(146),20,.28);}
  else if(kind==="incenseHeal"){disc(tx,ty,38,0,.1);}
  else if(kind==="voidWeakness"){disc(tx,ty,38,0,.35);}
  else if(kind==="guardianSwamp"){for(let j=0;j<phase+3;j++){const b=serial*.4+j*Math.PI*2/(phase+3);disc(tx+Math.cos(b)*68,ty+Math.sin(b)*68,23,j*.10,.33);}for(let k=1;k<=phase+2;k++)arc(x,y,a,k*35,24,.82,k*.14);}
  else if(kind==="guardianFortress"){for(let j=0;j<phase+2;j++){const b=a+(j-(phase+1)/2)*.44;strip(x,y,b,205,15,j*.12,.3);}if(phase>=2)for(let k=0;k<5;k++)disc(tx+Math.cos(a+Math.PI/2)*(k-2)*31,ty+Math.sin(a+Math.PI/2)*(k-2)*31,20,.62+k*.08);}
  else if(kind==="guardianCathedral"){for(let j=0;j<phase+3;j++){const b=serial*.2+j*Math.PI*2/(phase+3);strip(tx+Math.cos(b)*80,ty+Math.sin(b)*80,b+Math.PI,120,12,j*.11,.25);}if(phase>=2)arc(tx,ty,a+Math.PI,95,20,2.4,.74);}
  else if(kind==="guardianNecropolis"){for(let j=0;j<phase+2;j++){const b=a+j*Math.PI/2;strip(tx+Math.cos(b)*105,ty+Math.sin(b)*105,b+Math.PI,155,22,j*.16,.30);}if(phase===3)disc(tx,ty,32,.90,.30);}
  else if(kind==="guardianAbyss"){for(let k=0;k<5+phase;k++){const b=a+k*.41;arc(x,y,b,52+k*20,24,1.05,k*.095,.28);}for(let j=0;j<phase;j++)disc(tx+Math.cos(a+j*2.094)*47,ty+Math.sin(a+j*2.094)*47,22,.80+j*.1);}
  return z;
 }
 return Object.freeze({defs,guardians,roster,areaFor,typeFor,attack});
})();
