// Pure, deterministic expedition quest definitions and attack geometry.
const SideQuestRules=(()=>{
 const defs=[
 {id:"lostWatch",name:"Последний дозор",site:"Сломанный дозорный знак",secret:"Схрон лесного дозорного",mode:"hunt",boss:"СМОТРИТЕЛЬ ВОРОН",type:3,pattern:"cross",color:"#c1a477",desc:"Дозорный знак указывает на обезумевшего сторожа. Упокой его и верни жетон дозора.",secretHint:"У корней мёртвого дерева виднеется забытый жетон."},
 {id:"crystalEcho",name:"Эхо под камнем",site:"Разбитый шахтный фонарь",secret:"Тайник старателя",mode:"collect",boss:"КАМЕННЫЙ ПАЛАЧ",type:13,pattern:"crystal",color:"#91bfc2",desc:"Собери три осколка у старой шахты и отбей нападение Каменного палача.",secretHint:"В осыпавшейся породе спрятан мешок старателя."},
 {id:"bloodDebt",name:"Долг могильщика",site:"Погребальная повозка",secret:"Запечатанный ларец",mode:"hold",boss:"БАГРОВЫЙ МОГИЛЬЩИК",type:11,pattern:"blood",color:"#d38980",desc:"Удерживай погребальную повозку 12 секунд и уничтожь её обезумевшего стража.",secretHint:"Под разбитой доской скрыт ларец погибшего лекаря."},
 {id:"marshLights",name:"Огни на трясине",site:"Забытая болотная лампа",secret:"Схрон болотника",mode:"collect",boss:"ТОПЯНОЙ УДАВ",type:21,pattern:"bog",color:"#aace81",desc:"Зажги три утонувших светильника и прогони того, кто гасит их по ночам.",secretHint:"Рядом с пучком камыша спрятана непромокаемая сумка."},
 {id:"ashenBanner",name:"Знамя павшего легиона",site:"Обугленный штандарт",secret:"Клад казначея гарнизона",mode:"hunt",boss:"ПАЛАЧ ЛЕГИОНА",type:25,pattern:"ember",color:"#efb47f",desc:"Прорви оборону ворот или обойди стену, укрывающую от осадных болтов. Победи палача, арбалетчика и знаменосца; забери знамя за воротами.",secretHint:"Из-под расколотой каменной плиты торчит угол военного кошеля."},
 {id:"lastChime",name:"Последний звон",site:"Беззвучный колокол",secret:"Тайная ризница",mode:"hold",boss:"СЛЕПОЙ ЗВОНАРЬ",type:29,pattern:"glass",color:"#d1c5f7",desc:"Останься у колокола 12 секунд, пока его последний звон не стихнет. Упокой звонаря.",secretHint:"Под резным алтарём сохранилась малая ризница."},
 {id:"royalNames",name:"Имена забытых царей",site:"Погребальный свиток",secret:"Дар безымянного царя",mode:"collect",boss:"ХРАНИТЕЛЬ ПЕЧАТЕЙ",type:33,pattern:"bones",color:"#dfcf9e",desc:"Прочитай три надписи на поминальных камнях и сокруши хранителя печатей.",secretHint:"В погребальной нише обнаруживается маленькая царская шкатулка."},
 {id:"voidOath",name:"Последний обет",site:"Расколотый обелиск",secret:"Осколок бездны",mode:"hunt",boss:"ОТСТУПНИК ТРОНА",type:37,pattern:"void",color:"#d5a3f4",desc:"Нарушь печать Отступника и выдержи его разломы. Убей его и двух теневых воинов.",secretHint:"Между рунами мерцает забытый осколок трона."}
 ].map(Object.freeze);
 function positions(map){
  const a=(map*2.399963+1.15),b=a+1.31;
  return {quest:{x:Math.round(Math.cos(a)*2100),y:Math.round(Math.sin(a)*2100)},secret:{x:Math.round(Math.cos(b)*4550),y:Math.round(Math.sin(b)*4550)}};
 }
 function zones(pattern,phase,o,target,serial){
  const a=Math.atan2(target.y-o.y,target.x-o.x),x=o.x,y=o.y,tx=target.x,ty=target.y,z=[];
  const disc=(x,y,r,t=0,d=.25)=>z.push({shape:"disc",x,y,r,t,d});
  const strip=(x,y,a,len,w,t=0,d=.23)=>z.push({shape:"strip",x,y,a,len,w,t,d});
  const ring=(x,y,a,r,w,arc,t=0,d=.23)=>z.push({shape:"sector",x,y,a,r,w,arc,t,d});
  if(pattern==="cross"){for(let j=0;j<phase+1;j++){let b=a+j*Math.PI/2;strip(tx-Math.cos(b)*75,ty-Math.sin(b)*75,b,150,12,j*.18);}}
  else if(pattern==="crystal"){for(let j=0;j<phase+2;j++){let b=a+j*2.399;disc(tx+Math.cos(b)*35,ty+Math.sin(b)*35,20,j*.13);}disc(tx,ty,18,.52);}
  else if(pattern==="blood"){for(let j=1;j<=phase+2;j++)ring(x,y,a,j*29,23,.72,j*.14);}
  else if(pattern==="bog"){for(let j=0;j<phase+2;j++){let b=serial*.4+j*2.094;disc(tx+Math.cos(b)*40,ty+Math.sin(b)*40,22,j*.16,.3);}disc(tx,ty,20,.62);}
  else if(pattern==="ember"){for(let j=0;j<phase+2;j++)disc(x+Math.cos(a)*(j+1)*29,y+Math.sin(a)*(j+1)*29,18,j*.15);}
  else if(pattern==="glass"){for(let j=-phase;j<=phase;j++){const b=a+j*.24;strip(x,y,b,150,8,Math.abs(j)*.12);}}
  else if(pattern==="bones"){for(let j=0;j<phase+1;j++){const b=a+j*Math.PI/2;strip(tx-Math.cos(b)*62,ty-Math.sin(b)*62,b,124,18,j*.16);}}
  else{for(let j=0;j<phase+2;j++)ring(x,y,a+j*.45,45+j*26,20,.78,j*.12);if(phase>1)disc(tx,ty,23,.6);}
  return z;
 }
 return Object.freeze({defs:Object.freeze(defs),positions,zones});
})();
