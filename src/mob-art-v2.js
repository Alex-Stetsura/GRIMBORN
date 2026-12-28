// GRIMBORN | bestiary atlas II. Hand-constructed miniature gothic illustrations.
// This module is visual-only: finite cached canvases, no enemy/AI writes.
const MobArtV2=(()=>{
 const N=80,INK='#160f17',cache=new Map(),poses=new WeakMap(),MAX=288;
 const defs={
 // body class, shadow, local color, raised material, accent, identity name
 0:['skeleton','#554736','#b5a48a','#e4d6b1','#c17958','Костяк'],
 1:['wraith','#24404a','#597f88','#b4c6b8','#b9eeee','Призрак'],
 2:['demon','#3d232c','#954a43','#c67a59','#eda868','Демон'],
 3:['knight','#33343e','#687887','#b4bbb4','#98605a','Падший рыцарь'],
 4:['root','#392a24','#77593d','#ba9e72','#d7a563','Лесной мученик'],
 5:['archer','#443328','#8c7557','#c3a97a','#d7ae75','Стрелок'],
 6:['oracle','#342b43','#665477','#a79bb5','#93dacf','Маг печатей'],
 8:['goblin','#343b2a','#6d8350','#abb181','#cea963','Пещерный гоблин'],
 9:['slime','#273e26','#719449','#b9cc7d','#e0e5a5','Кислотный слизень'],
 10:['zombie','#432b32','#8e6661','#c3a48d','#a94a4b','Мертвец'],
 11:['ghoul','#403038','#8d737b','#d3b8a5','#c46661','Упырь'],
 12:['hand','#4d292b','#a76759','#d5a180','#ca5349','Отсечённая рука'],
 13:['golem','#30373c','#68767b','#b6ad98','#ba9b69','Голем-метатель'],
 14:['gargoyle','#363747','#747384','#a7aeb7','#c2d5cf','Горгулья'],
 15:['spider','#3d2927','#805c49','#c1a68b','#d7a16d','Пещерный паук'],
 16:['blind','#413036','#8a6e6c','#cbc0ab','#ce7868','Слепой охотник'],
 17:['crystal','#273b47','#526c78','#8fb8b4','#d1efdd','Кристальный страж'],
 18:['fungus','#453a28','#8d7551','#c6ab72','#d4c38e','Грибной заразитель'],
 20:['shaman','#303d32','#71836a','#b0c2a0','#d3dd9b','Грибной шаман'],
 21:['drowned','#303d36','#657867','#a4b39b','#82a993','Болотный утопленник'],
 22:['trapper','#403c27','#807a45','#b9be7f','#d3c88b','Трясинный ловчий'],
 23:['toad','#353e26','#7b8b4b','#b6bc78','#d9d784','Ядовитая жаба'],
 24:['witch','#39303c','#756474','#b9a59d','#8fd4aa','Болотная ведьма'],
 25:['legion','#403330','#87675b','#c4b397','#df9362','Угольный легионер'],
 26:['crossbow','#45392c','#8d7b60','#c7b49b','#d7b66b','Осадный арбалетчик'],
 27:['smith','#493029','#966b49','#c9a06b','#f4ac69','Кузнец пепла'],
 28:['banner','#403233','#8a6558','#c0aa8c','#dcaa65','Пепельный знаменосец'],
 29:['monk','#35333e','#77707e','#c3beb2','#b6a7b9','Безгласный монах'],
 30:['choir','#343a49','#727d8d','#bbbfbc','#d5c6a9','Горгулья хора'],
 31:['cantor','#38404d','#708da0','#c5c6d0','#dbecef','Стеклянный кантор'],
 32:['censer','#3a3b2e','#88836c','#bfba96','#dce5b5','Кадильщик'],
 33:['tomb','#473c2e','#937d5d','#c7ac82','#ddd1a8','Саркофажный страж'],
 34:['chariot','#463b35','#937f70','#c6b7a1','#eadbc0','Костяная колесница'],
 35:['scarab','#33372d','#77754b','#ae985e','#dcbb78','Погребальный скарабей'],
 36:['priest','#423344','#8c7686','#cfb8aa','#d9bd73','Жрец гробницы'],
 37:['voidknight','#2e2f45','#666781','#b5a4cc','#ca9bde','Бездонный рыцарь'],
 38:['eye','#362b45','#7d638b','#c8b1d5','#e7b5ee','Глаз Бездны'],
 39:['shade','#322638','#6e5279','#a58ba6','#bd9bc9','Тень короны'],
 40:['herald','#49324b','#937390','#c6a1ba','#e3a8b8','Глашатай Бездны']
 };
 const IDs=Object.freeze(Object.keys(defs).map(Number));
 const flying=new Set([1,2,6,14,17,30,38]),beasts=new Set([9,12,15,23,35]),rock=new Set([13,14,17,25,30,33,37]);
 function owns(e){return !!e&&!!defs[e.type]&&!e.big&&!e.trialJudge&&!e.finalGuardian&&!e.morbiusBoss;}
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const round=n=>Math.round(n*2)/2;
 function sprite(type,dir=0,frame=0,action=0){
  if(!defs[type])return null;
  dir=((dir%4)+4)%4;frame=((frame%6)+6)%6;action=clamp(action|0,0,2);
  const key=[type,dir,frame,action].join(':');if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');
  const [kind,shadow,mid,hi,accent]=defs[type],s=dir===1||dir===3,back=dir===2,C=s?42:40,walk=[0,3,5,0,-3,-5][frame],air=[-2,-4,-1,2,4,1][frame],wind=action===1,att=action===2,bob=flying.has(type)?Math.abs(air)*.65:Math.abs(walk)*.3;
  // Art direction: deep outline and shadow core, painted three-tone material,
  // etched metallic edges, thin selective highlights. No gradients in render().
  g.save();if(dir===3){g.translate(N,0);g.scale(-1,1);}g.translate(0,-bob);
  function path(ps){g.beginPath();g.moveTo(ps[0][0],ps[0][1]);for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1]);g.closePath();}
  function fill(style){g.fillStyle=style;g.fill();}
  function grad(y0,y1,light,base,dark){const q=g.createLinearGradient(0,y0,12,y1);q.addColorStop(0,light);q.addColorStop(.38,base);q.addColorStop(1,dark);return q;}
  function poly(ps,style,outline=0){path(ps);if(outline){g.strokeStyle=INK;g.lineWidth=outline;g.lineJoin='round';g.stroke();}fill(style);}
  function sculpt(ps,light=hi,base=mid,dark=shadow,outline=2.8){const ys=ps.map(q=>q[1]);poly(ps,grad(Math.min(...ys),Math.max(...ys),light,base,dark),outline);}
  function line(ps,color,w=1){g.beginPath();g.moveTo(...ps[0]);for(let i=1;i<ps.length;i++)g.lineTo(...ps[i]);g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();}
  function ellipse(x,y,rx,ry,col,edge=0){g.beginPath();g.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,Math.PI*2);if(edge){g.strokeStyle=INK;g.lineWidth=edge;g.stroke();}fill(col);}
  function glint(x,y,r=1.5,col=hi){ellipse(x,y,r,Math.max(.7,r*.65),col);}
  function diamond(x,y,r,col,edge=0){poly([[x,y-r],[x+r*.75,y],[x,y+r],[x-r*.75,y]],col,edge);}
  function limb(ps,w0=8,base=mid,highlight=hi){
   // Jointed silhouette with tapered faceted segments, instead of tubular strokes.
   for(let j=1;j<ps.length;j++){let [ax,ay]=ps[j-1],[bx,by]=ps[j],dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,wa=w0*(j===1?.59:.51),wb=w0*(j===ps.length-1?.34:.53);
    const q=[[ax+nx*wa,ay+ny*wa],[bx+nx*wb,by+ny*wb],[bx-nx*wb,by-ny*wb],[ax-nx*wa,ay-ny*wa]];
    sculpt(q,highlight,base,shadow,2);line([[ax+nx*wa*.76,ay+ny*wa*.76],[bx+nx*wb*.72,by+ny*wb*.72]],highlight,Math.max(.7,w0*.13));
   }
  }
  function claws(x,y,sgn,n=3){for(let j=0;j<n;j++){const xx=x+sgn*j*2;line([[xx,y],[xx+sgn*3,y+3],[xx+sgn*4,y+1]],hi,1.3);}}
  function marks(x,y,w,h,n=5,col=shadow){for(let i=0;i<n;i++){let a=((type*17+i*29)%101)/101,b=((type*31+i*47)%97)/97;line([[x+w*a,y+h*b],[x+w*a+2+i%2,y+h*b+2]],col,.9);}}
  function foot(x,y,w=6){sculpt([[x-w-1,y-5],[x+w-1,y-5],[x+w+2,y-1],[x+w+2,y+2],[x-w-1,y+2]],mid,shadow,'#211d24',2);line([[x-w,y-1],[x+w,y-1]],hi,1);}
  function legs(width=8,armor=false,long=false){for(const i of [-1,1]){const xx=C+i*(s?5:10),q=walk*i*(s?1.1:.7),yy=72+q*.5,kk=xx+(s?q:i*2);limb([[xx,49],[kk,59+q*.7],[kk+q*.36,yy-3]],width,armor?mid:shadow,armor?hi:mid);if(armor)sculpt([[kk-4,56+q*.7],[kk+4,55+q*.7],[kk+4,61+q*.7],[kk,64+q*.7],[kk-4,61+q*.7]],hi,mid,shadow,1);foot(kk+q*.36,yy,long?5:6);}}
  function cloak(w=15,rag=false){const k=walk*.45,ends=rag?[[C+w+3,72],[C+7,68],[C+2,74],[C-3,67],[C-13,74],[C-w-5,69]]:[[C+w+4+k,67],[C+6,72],[C-11,70],[C-w-5+k,65]];sculpt([[C-w,28],[C+w,28],[C+w+2,47],...ends,[C-w-3,47]],mid,shadow,'#211b25',3);for(let i=0;i<5;i++){const x=C-w+3+i*(w*2-6)/4;line([[x,33],[x+walk*.16,53],[x+walk*.4,66]],i===0?hi:mid,i===0?1.2:.9);}line([[C-w+2,30],[C-w,49],[C-w-2+k,66]],hi,1.1);}
  function torso(w=14,armor=false,slender=false){const cy=30;sculpt([[C-w+4,cy-5],[C+w-4,cy-5],[C+w,cy],[C+w-3,50],[C+3,54],[C-w+3,51],[C-w,cy]],hi,mid,shadow,3);if(armor){for(let j=0;j<3;j++){const y=34+j*5;line([[C-w+5,y],[C-3,y+2],[C+w-4,y]],shadow,2);line([[C-w+5,y-1],[C-3,y+1],[C+w-4,y-1]],hi,1);}diamond(C,36,3.8,accent);for(let i of[-1,1])glint(C+i*5,47,1.2);}else{line([[C-w+4,34],[C-2,39],[C+w-4,34]],shadow,2);line([[C-w+6,34],[C-2,38],[C+w-5,34]],hi,1);marks(C-w+3,40,w*1.65,7,5);}line([[C-w+2,49],[C+w-2,49]],'#332629',4);ellipse(C,49,3.2,2.4,hi,1.2);}
  function head(form='skin',w=8,yy=19){w*=.88;const x=C+(s?3:0),c1=form==='skull'?'#d8c8a9':form==='metal'?hi:form==='hood'?mid:hi,c2=form==='skull'?'#aa987d':mid;
   if(form==='hood'){sculpt([[x-w-4,yy+9],[x-w-5,yy-2],[x-3,yy-13],[x+5,yy-11],[x+w+5,yy-2],[x+w+2,yy+10]],hi,mid,shadow,3);if(back){line([[x,yy-10],[x-2,yy+7]],hi,1);return;}sculpt([[x-w+1,yy-4],[x+w-1,yy-4],[x+w,yy+5],[x+2,yy+10],[x-w,yy+5]],shadow,'#29222d',INK,2);}
   else if(form==='metal'){sculpt([[x-w-1,yy+3],[x-w-2,yy-5],[x-4,yy-12],[x+5,yy-12],[x+w+3,yy-5],[x+w,yy+7],[x+2,yy+12],[x-w,yy+8]],hi,mid,shadow,3);line([[x-w+1,yy-5],[x,yy-8],[x+w,yy-5]],hi,1.4);if(back){line([[x+2,yy-10],[x+2,yy+10]],shadow,2);return;}poly([[x-w+2,yy],[x+w,yy-1],[x+w-1,yy+4],[x-w+2,yy+4]],INK);line([[x,yy-5],[x,yy+8]],hi,1.2);}
   else {sculpt([[x-w,yy-5],[x-4,yy-10],[x+5,yy-10],[x+w+1,yy-4],[x+w,yy+3],[x+3,yy+10],[x-3,yy+10],[x-w,yy+4]],c1,c2,shadow,2.6);if(back){marks(x-w+1,yy-6,w*1.6,13,4);return;}if(form==='skull'){poly([[x-w+1,yy-1],[x-1,yy+1],[x-4,yy+5],[x-w+2,yy+4]],INK);if(!s)poly([[x+2,yy+1],[x+w-1,yy-1],[x+w-2,yy+4],[x+4,yy+5]],INK);line([[x-4,yy+8],[x+4,yy+8]],INK,.9);for(let j=0;j<4;j++)line([[x-3+j*2,yy+6],[x-3+j*2,yy+10]],shadow,.75);}else{line([[x-w+1,yy-1],[x-2,yy+1]],shadow,2);line([[x+2,yy+1],[x+w,yy-1]],shadow,2);line([[x-3,yy+7],[x+4,yy+7]],shadow,2);}}
   if(!back){const eye=form==='skull'?accent:form==='metal'?accent:accent;if(s){glint(x+w-4,yy+1,1.4,eye);line([[x+w-1,yy+2],[x+w+3,yy+4],[x+w-2,yy+5]],hi,1);}else{glint(x-w+3,yy+1,1.4,eye);glint(x+w-3,yy+1,1.4,eye);}}
  }
  function arms(w=15,armor=false,long=false,motion=true){for(const k of[-1,1]){if(s&&k<0&&back===false){}const x=C+k*w,dy=motion?(wind?-12:att?6:walk*k*.75):0;limb([[x,30],[x+k*(long?9:5),38+dy*.5],[x+k*(att?11:7),48+dy]],long?6:7,armor?mid:shadow,armor?hi:mid);if(armor)sculpt([[x-5,28],[x+4,27],[x+k*7,33],[x+2,39],[x-4,37]],hi,mid,shadow,2);ellipse(x+k*(att?11:7),48+dy,3.9,4.2,hi,1.8);}}
  function shield(x=C-17,y=37,shape=0){const ps=shape===1?[[x-9,y-14],[x+9,y-14],[x+9,y+8],[x,y+18],[x-9,y+8]]:[[x,y-14],[x+10,y-9],[x+9,y+9],[x,y+17],[x-9,y+9],[x-10,y-9]];sculpt(ps,hi,mid,shadow,3);line([[x,y-10],[x,y+12]],shadow,2);line([[x-7,y],[x+7,y]],accent,2);diamond(x,y,4.5,hi,1.7);for(let k of[-1,1])glint(x+k*7,y-7,1.1,hi);}
  function sword(x=C+21,y=48,form=0){const end=wind?[x-7,y-35]:att?[x+13,y-12]:[x+4,y-29];line([[x,y+8],[x,y-5]],shadow,4);line([[x-5,y-5],[x+5,y-5]],accent,3);if(form===0)sculpt([[x-2,y-4],[end[0]-3,end[1]+4],[end[0],end[1]],[end[0]+4,end[1]+8],[x+3,y-4]],'#ddd3b6',hi,shadow,2);else if(form===1)sculpt([[end[0]-7,end[1]],[end[0]+7,end[1]-3],[end[0]+9,end[1]+7],[end[0]+3,end[1]+13],[end[0]-8,end[1]+7]],hi,mid,shadow,2.7);else sculpt([[end[0]-7,end[1]+1],[end[0],end[1]-7],[end[0]+8,end[1]+1],[end[0]+5,end[1]+9],[end[0]-6,end[1]+10]],hi,mid,shadow,2.7);line([[x,y-6],[end[0],end[1]+3]],hi,1.4);}
  function staff(x=C+19,y=wind?14:22,head='orb'){limb([[x-3,69],[x,y+9]],3,mid,hi);if(head==='orb'){ellipse(x,y,7,7,shadow,2);ellipse(x,y,4.5,4.5,accent);glint(x-1,y-2,2,'#efe5c3');line([[x-7,y+6],[x,y+12],[x+7,y+6]],hi,1.4);}else if(head==='crystal'){diamond(x,y,10,shadow,2);diamond(x,y,7,accent);line([[x,y-6],[x-2,y],[x,y+6]],hi,1);}else{poly([[x-7,y-5],[x+7,y-5],[x+5,y+5],[x,y+9],[x-5,y+5]],mid,2);line([[x-4,y],[x+4,y]],accent,2);glint(x,y+3,2,hi);}}
  function bow(x=C+20,y=36,cross=false){const dy=wind?-5:att?4:0;y+=dy;if(cross){limb([[x-17,y],[x,y+6],[x+17,y]],3,mid,hi);line([[x-17,y],[x,y+10],[x+17,y]],hi,1);limb([[x,y+20],[x,y-9]],5,shadow,mid);line([[x,y+10],[x,y-17]],accent,1.4);}else{line([[x-7,y-18],[x+3,y-12],[x+7,y],[x+2,y+12],[x-7,y+18]],INK,4);line([[x-7,y-18],[x+3,y-12],[x+7,y],[x+2,y+12],[x-7,y+18]],hi,2);line([[x-7,y-18],[x-(wind?15:6),y],[x-7,y+18]],'#dbd0b1',1);if(action)line([[x-14,y],[x+11,y]],accent,1.7);}}
  function wingPair(stone=false){for(let k of[-1,1]){const a=air*1.7+(wind?-6:att?8:0),root=C+k*8,tip=C+k*(s?29:32);sculpt([[root,30],[C+k*17,13+a],[tip,8+a],[tip-k*2,28+a],[C+k*23,36+a],[C+k*15,33+a],[C+k*12,43],[root,42]],stone?hi:mid,mid,shadow,3);line([[root,32],[C+k*17,15+a],[tip,9+a]],hi,stone?2:1.6);line([[C+k*18,16+a],[C+k*23,34+a]],shadow,2);line([[C+k*18,20+a],[C+k*14,39]],hi,1.2);if(stone)marks(C+k*17-4,20+a,7,14,3);}}
  function horn(k,x=C,y=13){sculpt([[x+k*5,y+5],[x+k*9,y-4],[x+k*13,y-10],[x+k*12,y+4],[x+k*8,y+12]],'#e4cbaa',hi,shadow,2);}
  // Species-specific anatomy; recognisable silhouette outranks decorative noise.
  switch(kind){
   case 'skeleton':{
    // Worn infantry: narrow bone anatomy, uneven crimson scarf, one
    // dented pauldron; articulated weapon arm, with hand on the hilt.
    const dark='#50412e',bone='#bda98b',pale='#e8d6af',cloth='#643c36',clothHi='#995c49';
    const stride=[0,3,5,1,-3,-5][frame],lift=[0,1,3,0,1,3][frame],width=s?5:10,hx=C+(s?3:0);
    const step=k=>{const f=k*stride,hip=[C+k*width,48],knee=[C+k*(width+2)+f*(s?.68:.33),59-f*.45],ankle=[C+k*(width+2)+f*(s?1.1:.6),70-(f>0?lift:0)];
     limb([hip,knee,ankle],4.6,bone,pale);ellipse(knee[0],knee[1],2.2,2,bone,1.3);
     sculpt([[ankle[0]-3,ankle[1]-3],[ankle[0]+2,ankle[1]-3],[ankle[0]+(s?6:4),ankle[1]+1],[ankle[0]+3,ankle[1]+3],[ankle[0]-4,ankle[1]+2]],pale,bone,dark,1.5);
     line([[ankle[0]-2,ankle[1]-2],[ankle[0]-1,ankle[1]+1]],dark,.9);};
    step(stride>=0?-1:1);step(stride>=0?1:-1);
    // Hollow ribcage: gaps and central spine, not a solid beige bib.
    limb([[C,23],[C-1,39],[C,49]],4.1,bone,pale);
    for(let i=0;i<5;i++){const y=28+i*3.1,w=12-i*.68,skew=s?3:0;
     for(let k of [-1,1]){if(s&&k<0)continue;line([[C+k*2,y],[C+k*(w-1)+skew,y],[C+k*w+skew,y+2],[C+k*(w-3),y+4],[C+k*2,y+4]],dark,3.8);
     line([[C+k*2,y-1],[C+k*(w-1)+skew,y-1],[C+k*w+skew,y+1],[C+k*(w-3),y+3],[C+k*2,y+3]],pale,1.55);}}
    if(back){for(let j=0;j<5;j++)ellipse(C,28+j*3.4,2.1,1.65,bone,.7);}
    sculpt([[C-8,43],[C-2,45],[C+1,49],[C+7,43],[C+10,47],[C+6,53],[C-5,53],[C-10,46]],pale,bone,dark,1.65);
    const sashShift=stride*.25;
    sculpt([[C-10,45],[C+10,47],[C+9,52],[C+6+sashShift,63],[C+3+sashShift,59],[C+sashShift,67],[C-3+sashShift,59],[C-6+sashShift,63],[C-9,52]],clothHi,cloth,'#382728',1.8);
    line([[C-7,47],[C+7,48]],'#44382c',3);ellipse(C,48,2.5,2.2,'#aa8d64',1.25);
    line([[C-7,52],[C-7+sashShift,58]],clothHi,1.1);line([[C+3,52],[C+1+sashShift,62]],'#aa6550',1);
    // Broken shoulder armour and crimson cloth wrap.  Far arm first.
    const arm=(k,weapon)=>{let x=C+k*(s?6:13),dy=walk*k*.55,elbow=[x+k*3,37+dy],hand=[x+k*6,47+dy];
     if(weapon){if(wind){elbow=[x+k*3,28];hand=[x+k*2,18];}else if(att){elbow=[x+k*5,36];hand=[x+k*10,41];}}
     limb([[x,29],elbow,hand],5.2,bone,pale);ellipse(elbow[0],elbow[1],1.9,1.85,bone,1.2);
     if(!weapon){sculpt([[x-5,26],[x+2,24],[x+5,28],[x+4,35],[x-3,35],[x-6,32]],'#acaaa1','#706e65','#403c36',1.8);line([[x-5,28],[x+1,26],[x+4,29]],'#d2c2a2',1);line([[x-2,29],[x,31],[x-1,33]],dark,.8);sculpt([[elbow[0]-3,elbow[1]+1],[elbow[0]+3,elbow[1]+1],[hand[0]+2,hand[1]-2],[hand[0]-3,hand[1]-1]],'#9f7b50','#795b42','#44382c',1.2);}
     if(weapon){const [x0,y0]=hand,angle=wind?-2.25:att?-.64:-1.44,ang=k<0?Math.PI-angle:angle,ux=Math.cos(ang),uy=Math.sin(ang),nx=-uy,ny=ux,len=wind?12:att?9:23;
      const pt=(d,v)=>[x0+ux*d+nx*v,y0+uy*d+ny*v];
      line([pt(-5,0),pt(4,0)],'#47362b',3);line([pt(3,-4),pt(3,4)],'#a38855',2.2);
      sculpt([pt(4,-2.3),pt(len,-2),pt(len+4,0),pt(len,2),pt(4,2.3)],'#f1dfb8','#9e9a87','#514d43',1.7);
      line([pt(5,-1.7),pt(len,-1.4),pt(len+3,0)],'#f5e5c4',.85);}
     ellipse(hand[0],hand[1],2.5,3,pale,1.2);line([[hand[0]-1,hand[1]+1],[hand[0]+1,hand[1]+1]],dark,.8);};
    if(s){arm(-1,false);}else arm(-1,back);
    // Neck scarf hangs on one side, folds over shoulder and scapula.
    sculpt([[C-8,22],[C+7,22],[C+12,26],[C+5,32],[C-1,29],[C-8,29],[C-14,35],[C-13,28]],clothHi,cloth,'#382728',1.5);
    line([[C-7,24],[C+2,26],[C+8,25]],'#bb795c',1.3);
    if(back){sculpt([[C-5,28],[C+5,28],[C+8,40],[C+12,47],[C+5,44],[C+1,49],[C-1,37]],clothHi,cloth,'#382728',1.45);line([[C+3,30],[C+4,42]],'#9a624f',.9);}
    // Cracked skull, hollow eyes, tapered cheekbones and teeth. Distinct profile.
    if(s){sculpt([[hx-9,11],[hx-6,6],[hx+2,5],[hx+8,9],[hx+9,14],[hx+7,17],[hx+10,18],[hx+7,21],[hx+5,24],[hx-3,24],[hx-7,19]],'#f4dfb7','#cbb58e','#927a57',1.65);poly([[hx-7,11],[hx-4,7],[hx+2,7],[hx+7,11],[hx+5,13],[hx-5,13]],'#e4cfaa');poly([[hx-6,13],[hx-3,14],[hx-1,18],[hx-4,18]],'#bba582');ellipse(hx+3,14,3,3,INK);poly([[hx+8,17],[hx+10,18],[hx+7,20]],INK);line([[hx+2,21],[hx+7,21]],dark,1);line([[hx-6,10],[hx+1,7]],'#eadbb7',1.15);}
    else {sculpt([[hx-9,10],[hx-5,5],[hx+4,5],[hx+9,9],[hx+9,16],[hx+6,20],[hx+4,24],[hx-4,24],[hx-7,19],[hx-9,16]],'#f4dfb7','#cbb58e','#927a57',1.7);poly([[hx-8,11],[hx-4,7],[hx+3,7],[hx+8,11],[hx+5,12],[hx-6,13]],'#e4cfaa');
     if(back){line([[hx-4,8],[hx-5,14],[hx-1,18],[hx-2,22]],dark,1.05);line([[hx-6,9],[hx+3,7]],pale,1.15);}
     else {poly([[hx-7,17],[hx-2,18],[hx-2,20],[hx-5,20]],'#d6c29d');poly([[hx+2,18],[hx+7,17],[hx+5,20],[hx+2,20]],'#d6c29d');poly([[hx-7,13],[hx-1,13],[hx-2,17],[hx-6,17]],INK);poly([[hx+2,13],[hx+7,12],[hx+6,17],[hx+2,17]],INK);poly([[hx,17],[hx-1.6,20],[hx+1.6,20]],INK);line([[hx-5,21],[hx+4,21]],dark,1.1);for(let i=0;i<4;i++)line([[hx-3+i*2,21],[hx-3+i*2,24]],dark,.75);line([[hx-1,6],[hx+1,9],[hx-1,11]],dark,1);line([[hx-8,10],[hx-4,7]],pale,1.1);}}
    arm(1,!back);break;}
   case 'wraith':{const k=air*2.7;sculpt([[C-11,16],[C+13,13],[C+24,36],[C+19,50],[C+28,59+k],[C+12,55],[C+16,70-k],[C,63],[C-13,73+k],[C-10,56],[C-26,65-k],[C-18,44],[C-21,31]],hi,mid,shadow,3);for(let j=0;j<4;j++)line([[C-12+j*8,33],[C-14+j*8,49],[C-18+j*10,66+k*(j%2?1:-1)]],j%2?hi:accent,1.3);head('hood',10,20);for(let k of[-1,1]){limb([[C+k*10,34],[C+k*(wind?18:24),35],[C+k*(att?30:24),42]],4,mid,hi);claws(C+k*24,42,k);}break;}
   case 'demon':{
    // Lean, horned winged demon. Warm leathery membranes, hard chitin plates,
    // curved horns and tapering digits; profile wing overlap gives volume.
    const coal='#42252a',rust='#a05a46',red='#d18463',edge='#e9a47d',wing='#824436',wingLit='#b66b4d',gold='#e2a56b';
    const flap=Math.max(-2,air*1.25+(wind?-4:att?5:0)),bend=wind?-3:att?2:0,hx=C+(s?4:0);
    function batWing(k,far=false){
     const root=C+k*7,spread=s?(far?19:31):32,tip=C+k*spread,dy=far?4:0;
     const P=[[root,30],[C+k*12,18+flap+dy],[tip-k*5,11+flap+dy],[tip,9+flap+dy],[tip-k*4,25+flap+dy],[tip-k*2,35+flap+dy],[C+k*21,30+flap+dy],[C+k*18,43+flap*.6],[C+k*13,37+flap*.5],[root,46]];
     sculpt(P,far?'#865043':wingLit,wing,coal,1.9);line([P[0],P[1],P[2],P[3]],far?'#ad7259':edge,1.35);
     for(const [u,v] of [[4,7],[5,7],[6,8]]){line([P[1],P[u],P[v]],coal,1.65);line([[P[1][0]+k,P[1][1]+1],[P[u][0]-k,P[u][1]-1]],red,.8);}
     line([[root,33],[C+k*12,38+flap*.5],[root,44]],red,1.4);
    }
    batWing(-1,s);batWing(1,false);
    // Actual limb poses, ankles move and lift in opposite phase.
    for(const k of (walk>=0?[-1,1]:[1,-1])){const q=walk*k,xx=C+k*(s?5:8),ankle=xx+k*3+q*(s?.95:.63),y=71-(q>0?Math.abs(q)*.35:0),knee=xx+k*4+q*.5;
     limb([[xx,46],[knee,55+q*.35],[ankle,65+q*.2],[ankle+k*2,y-2]],7.3,rust,red);
     sculpt([[knee-4,53+q*.35],[knee+4,52+q*.35],[knee+4,58+q*.35],[knee,61+q*.35],[knee-3,57+q*.35]],red,rust,coal,1.4);
     sculpt([[ankle-3,y-4],[ankle+2,y-4],[ankle+5+k,y],[ankle+2,y+2],[ankle-4,y+1]],red,rust,coal,1.5);line([[ankle,y-1],[ankle+3,y+1]],gold,.9);}
    // Narrow waist, segmented abdominal/chest musculature.
    sculpt([[C-10,29],[C+9,29],[C+13,34],[C+8,43],[C+5,49],[C-1,54],[C-7,49],[C-11,41],[C-13,34]],red,rust,coal,1.9);
    for(const k of [-1,1])sculpt([[C+k*2,30],[C+k*11,30],[C+k*12,34],[C+k*7,38],[C+k*2,36]],red,rust,coal,1.25);
    for(const k of [-1,1]){poly([[C+k*3,31],[C+k*9,31],[C+k*11,34],[C+k*6,35]],'#be7357');line([[C+k*8,43],[C+k*5,47]],red,1.3);}
    if(back){line([[C,26],[C,46]],coal,2);for(let i=0;i<5;i++)diamond(C,28+i*4,2.6,red,.8);}
    else {diamond(C,37,5,coal,1.1);diamond(C,36,3.2,gold,.8);for(let j=0;j<2;j++){const y=41+j*4;line([[C-6+j,y],[C,y+2],[C+6-j,y]],red,1.4);}}
    sculpt([[C-9,47],[C-4,46],[C,50],[C+5,46],[C+9,47],[C+6,55],[C+3,54],[C-1,61],[C-5,54],[C-9,55]],red,rust,coal,1.7);
    function talonArm(k,far=false){
     const xx=C+k*(s?(far?6:12):13),f=walk*k*.55,elbow=[xx+k*4,37+(wind?-5:att?2:f)],hand=[xx+k*(att?11:7),48+(wind?-12:att?4:f)];
     // Keep every hand attached to the forearm, three tapering claw fingers.
     limb([[xx,29],elbow,hand],7.2,rust,red);
     sculpt([[xx-k*4,27],[xx+k*5,25],[xx+k*7,30],[xx+k*2,36],[xx-k*3,33]],red,rust,coal,1.6);
     line([[elbow[0]-k*2,elbow[1]+1],[hand[0]-k*2,hand[1]-3]],red,1.2);
     const [a,b]=hand;ellipse(a,b,3.1,3.1,rust,1.1);
     for(let j=0;j<3;j++){const x=a+k*(j-1)*1.7;line([[x,b],[x+k*1.5,b+4],[x+k*3.5,b+5],[x+k*4.2,b+3]],coal,2.1);line([[x,b],[x+k*1.5,b+4],[x+k*3.5,b+5]],red,1.05);}
     line([[a-k,b+1],[a-k*2,b+4]],gold,.8);
    }
    talonArm(-1,s);
    // Horns rise and bend outward, then taper, instead of square ears.
    for(const k of [-1,1]){const x=hx+k*6,y=18+bend;sculpt([[x-k*2,y+2],[x+k*2,y-4],[x+k*6,y-9],[x+k*10,y-12],[x+k*9,y-7],[x+k*7,y-7],[x+k*7,y-1],[x+k*3,y+5]],edge,rust,coal,1.55);line([[x+k*2,y-3],[x+k*5,y-7],[x+k*9,y-10]],edge,1.45);line([[x+k*4,y-4],[x+k*6,y-2]],coal,.85);}
    if(s){sculpt([[hx-9,13+bend],[hx-4,8+bend],[hx+4,10+bend],[hx+8,15+bend],[hx+11,21+bend],[hx+5,26+bend],[hx-3,26+bend],[hx-8,21+bend]],red,rust,coal,1.8);line([[hx+1,16+bend],[hx+7,15+bend]],gold,1.35);poly([[hx+4,21+bend],[hx+10,21+bend],[hx+6,24+bend]],INK);line([[hx+5,21+bend],[hx+5,24+bend]],edge,.9);}
    else {sculpt([[hx-10,14+bend],[hx-6,8+bend],[hx+6,8+bend],[hx+10,14+bend],[hx+8,20+bend],[hx+4,27+bend],[hx-4,27+bend],[hx-8,20+bend]],red,rust,coal,1.8);
     if(back){line([[hx-4,12+bend],[hx,10+bend],[hx+4,12+bend]],red,1.15);line([[hx,12+bend],[hx,23+bend]],coal,2);}
     else{poly([[hx-8,14+bend],[hx-1,17+bend],[hx-5,19+bend]],INK);poly([[hx+8,14+bend],[hx+1,17+bend],[hx+5,19+bend]],INK);line([[hx-7,15+bend],[hx-2,17+bend]],gold,1.35);line([[hx+2,17+bend],[hx+7,15+bend]],gold,1.35);poly([[hx-5,22+bend],[hx+5,22+bend],[hx+3,25+bend],[hx-3,25+bend]],INK);for(const k of [-1,1])line([[hx+k*4,22+bend],[hx+k*3,25+bend]],edge,1);line([[hx,18+bend],[hx,21+bend]],red,1.1);}}
    talonArm(1,false);break;}
   case 'knight':{cloak(15,true);legs(9,true);torso(15,true);arms(15,true);head('metal',9,18);shield(C-18,wind?25:38);sword(C+21,45,1);break;}
   case 'root':{for(let k of[-1,1]){limb([[C+k*8,45],[C+k*13,57],[C+k*17+walk*k,70]],8,mid,hi);line([[C+k*14,65],[C+k*26,73]],hi,2);line([[C+k*17,65],[C+k*6,75]],hi,2);}torso(15,false);for(let i=0;i<5;i++)line([[C-10+i*5,31],[C-9+i*5,47],[C-13+i*6,57]],hi,2);head('skull',8,20);for(let k of[-1,1]){line([[C+k*7,14],[C+k*15,5],[C+k*23,3]],shadow,6);line([[C+k*7,14],[C+k*15,5],[C+k*23,3]],hi,2);line([[C+k*15,5],[C+k*21,12]],hi,2);}arms(16,false,true);diamond(C,41,5,accent);break;}
   case 'archer':{cloak(13,true);legs(6);torso(11);head('hood',8,18);limb([[C-15,52],[C-15,24]],5,mid,hi);for(let j=0;j<3;j++)line([[C-16+j*2,33],[C-22+j*4,11]],accent,1.1);arms(12);bow(C+19,36);break;}
   case 'oracle':{cloak(14);sculpt([[C-17,25],[C,29],[C+17,25],[C+10,35],[C-10,35]],hi,mid,shadow,2);head('hood',9,18);for(let i=0;i<3;i++)diamond(C,38+i*8,3,accent);arms(13);staff(C+21,wind?12:19,'orb');break;}
   case 'goblin':{legs(7);torso(13);arms(15,false,true);head('skin',10,20);for(let k of[-1,1])sculpt([[C+k*6,18],[C+k*19,12],[C+k*16,24],[C+k*9,25]],hi,mid,shadow,2);poly([[C-3,23],[C,20],[C+4,24],[C-2,26]],mid,1);for(let k of[-1,1])line([[C+k*5,27],[C+k*6,23]],'#e0d1ad',2);sword(C+21,49,1);break;}
   case 'slime':{const y=att?34:wind?44:39+air*1.5,wide=30+walk*.28;sculpt([[C-wide,69],[C-wide+4,54],[C-16,y+2],[C-7,y-7],[C+7,y-8],[C+18,y+4],[C+wide-3,57],[C+wide,69],[C+12,74],[C-15,74]],hi,mid,shadow,3);ellipse(C,y+19,14,12,shadow,1);ellipse(C,y+16,9,7,mid);for(let i=0;i<6;i++)ellipse(C-21+i*8,y+6+(i%3)*7,2+i%2,3,accent,1);if(!back){glint(C+(s?10:-7),y+17,3.2,INK);if(!s)glint(C+7,y+17,3,INK);}line([[C-18,y+6],[C-11,y-1],[C-5,y-3]],accent,2.2);break;}
   case 'zombie':case 'drowned':{const wet=kind==='drowned';legs(6);cloak(10,true);torso(13);arms(14,false,true);head('skin',9,19);line([[C-9,15],[C+1,20],[C+4,27]],shadow,2);for(let j=0;j<3;j++)line([[C-6+j*4,34+j],[C+5+j,34+j]],hi,1.6);if(wet){for(let k of[-1,1])line([[C+k*8,13],[C+k*17,30],[C+k*13,50]],accent,2);ellipse(C+8,43,5,4,shadow);}else{poly([[C-14,32],[C-4,28],[C-7,44],[C-17,48]],'#623c40',1);marks(C-12,31,9,14,5,accent);}break;}
   case 'ghoul':case 'blind':{const eyeless=kind==='blind';legs(4,false,true);sculpt([[C-13,37],[C-8,27],[C+8,27],[C+13,36],[C+8,49],[C-8,48]],hi,mid,shadow,3);arms(16,false,true);head('skin',7,25);for(let k of[-1,1])claws(C+k*(att?29:24),56+(wind?-8:0),k,4);for(let j=0;j<5;j++)line([[C-8,34+j*3],[C+8,34+j*3]],shadow,1.4);if(eyeless){poly([[C-8,21],[C+9,21],[C+8,27],[C-7,27]],INK,1);line([[C-7,22],[C+7,22]],hi,1.1);}else{line([[C-5,28],[C,33],[C+5,28]],INK,3);line([[C-5,29],[C+5,29]],hi,1.4);}break;}
   case 'hand':{for(let i=0;i<5;i++){const x=C-22+i*11,k=walk*(i%2?1:-1),y=58+k+(wind?-6:att?5:0);limb([[x,39],[x+(i-2)*2,47],[x+(i-2)*3,y],[x+(i-2)*3,y+5]],6,mid,hi);sculpt([[x+(i-2)*3-3,y],[x+(i-2)*3+3,y],[x+(i-2)*3+1,y+6]],hi,mid,shadow,1);}sculpt([[C-18,29],[C-11,19],[C+11,19],[C+18,31],[C+15,46],[C,54],[C-17,45]],hi,mid,shadow,3);ellipse(C,21,10,5,accent,2);line([[C-9,33],[C+2,40],[C+10,34]],shadow,1.8);break;}
   case 'golem':case 'crystal':{const cryst=kind==='crystal';if(!cryst)legs(12,true);else for(let k of[-1,1])diamond(C+k*9,61+air,8,mid,2);torso(17,true);for(let k of[-1,1]){sculpt([[C+k*12,29],[C+k*20,24],[C+k*27,32],[C+k*24,44],[C+k*10,45]],hi,mid,shadow,3);limb([[C+k*21,39],[C+k*25,49+(wind?-17:att?5:0)]],12,mid,hi);}head('metal',9,18);if(cryst){for(let k of[-1,1]){diamond(C+k*16,24,12,accent,1.8);line([[C+k*16,13],[C+k*17,24],[C+k*16,36]],hi,1.3);}diamond(C,38,10,accent,2);line([[C,28],[C-3,38],[C,48]],hi,2);}else{for(let j=0;j<4;j++)marks(C-12+j*6,30,5,24,3);if(action)sculpt([[C-13,1],[C+9,0],[C+16,11],[C+9,19],[C-12,15]],hi,mid,shadow,2.6);}break;}
   case 'gargoyle':case 'choir':{wingPair(true);legs(5,true);torso(12,true);arms(13,true,true);for(let k of[-1,1])horn(k,C,15);head('metal',8,20);if(kind==='choir'){ellipse(C,11,12,5,'#867d6a',1.8);line([[C-9,11],[C+9,11]],accent,1.3);for(let j=0;j<4;j++)line([[C-8+j*5,32],[C-8+j*5,44]],hi,1.5);}else{for(let j=0;j<3;j++)diamond(C-5+j*5,38,2,accent);}break;}
   case 'spider':case 'scarab':{const beetle=kind==='scarab',cy=40+(wind?4:att?-7:0),cnt=beetle?3:4;for(let k of[-1,1])for(let i=0;i<cnt;i++){const bx=C+k*(i===0?8:11),yy=cy-9+i*8,ph=walk*(i%2?1:-1)*k;limb([[bx,yy],[C+k*(18+i*2),yy-8+ph],[C+k*(28-i*.7),yy+7+ph]],beetle?3.5:3,mid,hi);}ellipse(C,cy+4,beetle?13:15,beetle?21:18,grad(cy-13,cy+21,hi,mid,shadow),3);ellipse(C,cy-16,9,8,grad(cy-23,cy-7,hi,mid,shadow),2.6);if(beetle){line([[C,cy-13],[C,cy+24]],shadow,2);for(let j=0;j<4;j++)line([[C-10,cy-4+j*5],[C+10,cy-4+j*5]],hi,.85);}else{for(let j=0;j<4;j++)diamond(C-5+j%2*10,cy-3+Math.floor(j/2)*8,3,accent,1);for(let k of[-1,1])line([[C+k*5,cy-18],[C+k*9,cy-25],[C+k*10,cy-22]],hi,2.2);}if(!back)for(let k of[-1,1])glint(C+k*4,cy-19,2,accent);break;}
   case 'fungus':case 'shaman':{const heal=kind==='shaman';cloak(heal?14:11,true);legs(heal?5:7);torso(11);arms(12,false,true);head('skin',7,29);const cy=heal?16:21+(wind?-3:att?4:0);sculpt([[C-25,cy+6],[C-21,cy-2],[C-12,cy-14],[C+2,cy-17],[C+16,cy-10],[C+25,cy+4],[C+17,cy+10],[C-17,cy+11]],hi,mid,shadow,3);for(let i=0;i<7;i++)ellipse(C-15+(i*7%30),cy-5+(i%3)*5,2.5,2,accent,1);line([[C-20,cy+6],[C,cy+10],[C+20,cy+6]],hi,1.3);if(heal){staff(C+21,wind?14:20,'orb');for(let i=0;i<3;i++)line([[C-12+i*9,44],[C-14+i*10,60],[C-10+i*8,66]],accent,1.1);}else for(let k of[-1,1])ellipse(C+k*16,43,4,7,accent,1.7);break;}
   case 'trapper':{cloak(13,true);legs(6);torso(10);head('hood',8,19);arms(13);staff(C+18,wind?14:21,'rune');const xx=C-18,y=wind?34:48;poly([[xx-9,y-8],[xx+8,y-8],[xx+10,y+9],[xx,y+13],[xx-10,y+9]],shadow,2);for(let j=0;j<4;j++){line([[xx-7+j*4,y-6],[xx-5+j*4,y+9]],hi,.9);line([[xx-7,y-5+j*4],[xx+7,y-5+j*4]],mid,1.1);}break;}
   case 'toad':{const y=att?34:wind?46:42+air;for(let k of[-1,1]){limb([[C+k*13,y+13],[C+k*24,y+18],[C+k*22,71]],9,mid,hi);for(let j=0;j<3;j++)claws(C+k*22+j*k*2,70,k,1);}ellipse(C,y+13,24,17,grad(y-4,y+29,hi,mid,shadow),3);ellipse(C,y+5,19,13,grad(y-7,y+17,hi,mid,shadow),2);for(let k of[-1,1]){ellipse(C+k*13,y-6,7,7,mid,2);ellipse(C+k*13,y-6,4,3,accent);line([[C+k*16,y-6],[C+k*10,y-6]],INK,1.8);}line([[C-15,y+10],[C,y+13],[C+16,y+10]],shadow,2);for(let i=0;i<6;i++)ellipse(C-18+i*7,y+16+i%2*6,2.8,2,shadow,1);if(action)ellipse(C,y+13,7,6,accent,1.8);break;}
   case 'witch':{cloak(15,true);arms(12);head('hood',8,23);sculpt([[C-25,19],[C-14,16],[C-1,2],[C+8,8],[C+17,17],[C+24,20],[C+10,23],[C-13,22]],hi,mid,shadow,3);line([[C-14,17],[C+13,17]],accent,2);staff(C+22,wind?10:17,'orb');for(let j=0;j<3;j++)diamond(C-8+j*8,46+j*4,2.2,accent);break;}
   case 'legion':{cloak(13);legs(9,true);torso(15,true);arms(14,true);head('metal',9,18);sculpt([[C-9,8],[C-5,1],[C+5,1],[C+11,9]],hi,mid,shadow,2);shield(C-18,wind?27:40,1);sword(C+22,47);break;}
   case 'crossbow':{legs(7,true);torso(13,true);head('metal',8,17);arms(14);bow(C+(s?14:6),37,true);for(let j=0;j<3;j++)line([[C-16+j*3,25],[C-18+j*3,9]],accent,1.3);break;}
   case 'smith':{legs(10,true);torso(17);arms(17,true);head('metal',9,20);sculpt([[C-12,37],[C+12,37],[C+10,65],[C-10,65]],mid,shadow,'#242024',3);for(let j=0;j<5;j++)line([[C-8+4*j,42],[C-8+4*j,61]],accent,1.3);sword(C+23,48,2);break;}
   case 'banner':{cloak(14,true);legs(7,true);torso(12,true);head('metal',8,18);arms(12,true);const x=C+20;limb([[x,72],[x,4]],3,mid,hi);sculpt([[x,6],[x+14,11],[x+12,32+walk],[x+4,27],[x,30]],hi,mid,shadow,2);line([[x+2,11],[x+10,13],[x+8,25]],accent,1.5);diamond(x+7,17,3,accent,1);break;}
   case 'monk':{cloak(16,true);head('hood',9,17);sculpt([[C-15,28],[C+15,28],[C+11,37],[C-11,37]],hi,mid,shadow,2);arms(10);line([[C-7,43],[C+7,43]],hi,2);line([[C,39],[C,50]],hi,1.7);for(let j=0;j<3;j++)ellipse(C,53+j*5,1.7,1.7,accent);break;}
   case 'cantor':{cloak(11,true);head('metal',8,20);arms(12);for(let k of[-1,1])for(let j=0;j<3;j++){const y=17+j*9+(action?air:0);diamond(C+k*(12+j*3),y,6,shadow,2);diamond(C+k*(12+j*3),y,4,accent);line([[C+k*(12+j*3),y-3],[C+k*(13+j*3),y+3]],hi,1);}staff(C+21,wind?10:16,'crystal');diamond(C,40,8,mid,2);diamond(C,40,4,accent);break;}
   case 'censer':{cloak(13);head('hood',8,19);arms(13);const x=C+20,y=wind?32:att?48:53;line([[x-5,39],[x-2,y-5],[x,y+2]],hi,1.3);ellipse(x,y+4,8,6,mid,2.7);line([[x-6,y+2],[x+6,y+2]],accent,1.5);for(let j=0;j<3;j++)line([[x-3+j*3,y-1],[x-6+j*6,y-9-air],[x-3+j*4,y-18-air]],accent,1);break;}
   case 'tomb':{legs(10,true);torso(16,true);arms(16,true);head('skull',10,19);sculpt([[C-14,17],[C-11,3],[C+11,3],[C+14,17],[C+8,14],[C-8,14]],hi,mid,shadow,2.5);for(let j=0;j<4;j++)line([[C-11+j*7,7],[C-11+j*7,15]],shadow,1.3);shield(C-20,38,1);sword(C+23,50,2);break;}
   case 'chariot':{for(let k of[-1,1]){const x=C+k*23,y=61;ellipse(x,y,11,11,shadow,3);ellipse(x,y,9,9,mid,1.2);for(let j=0;j<5;j++){const a=j*Math.PI*2/5+frame*Math.PI/6;line([[x,y],[x+Math.cos(a)*9,y+Math.sin(a)*9]],hi,1.5);}ellipse(x,y,3,3,accent,1);}sculpt([[C-28,45],[C+25,45],[C+18,61],[C-15,61]],hi,mid,shadow,3);torso(10,true);head('skull',8,16);arms(12,true);sword(C+20,43,1);break;}
   case 'priest':{cloak(16);head('skull',8,20);sculpt([[C-11,13],[C-13,3],[C-5,7],[C,1],[C+5,7],[C+13,3],[C+11,13]],hi,mid,shadow,2.4);arms(13);staff(C+21,wind?11:16,'orb');for(let j=0;j<4;j++)line([[C-8,37+j*5],[C+8,37+j*5]],accent,1.4);break;}
   case 'voidknight':{cloak(15,true);legs(9,true);torso(16,true);arms(15,true);head('metal',9,19);for(let k of[-1,1])horn(k,C,17);for(let k of[-1,1])line([[C+k*9,31],[C-k*2,39],[C+k*7,47]],accent,2);sword(C+21,47,1);break;}
   case 'eye':{const y=37+air*1.6+(wind?-4:att?4:0);for(let k of[-1,1])for(let j=0;j<4;j++){const xx=C+k*11,yy=y-14+j*9;line([[xx,yy],[C+k*(22+j%2*4),yy+air],[C+k*(31-j),yy+(j-2)*4]],shadow,4);line([[xx,yy],[C+k*(22+j%2*4),yy+air],[C+k*(31-j),yy+(j-2)*4]],hi,1.7);}ellipse(C,y,22,17,grad(y-15,y+17,hi,mid,shadow),3);ellipse(C,y,17,10,INK,2);ellipse(C+(s?7:0),y,10,9,accent);ellipse(C+(s?7:0),y,3,9,INK);glint(C-2+(s?7:0),y-3,2.8,'#faf0dc');for(let j=0;j<4;j++)diamond(C-12+j*8,y+18,2,accent);break;}
   case 'shade':{cloak(17,true);head('metal',8,19);for(let k of[-1,1]){sculpt([[C+k*5,12],[C+k*7,2],[C+k*14,10],[C+k*10,16]],hi,mid,shadow,2);limb([[C+k*12,32],[C+k*21,43+(wind?-7:0)],[C+k*(att?29:23),51]],5,mid,hi);claws(C+k*25,51,k,3);}for(let j=0;j<5;j++)line([[C-12+j*6,50],[C-14+j*7,70+walk*(j%2?1:-1)]],accent,1);break;}
   case 'herald':{cloak(16,true);torso(12);head('hood',9,18);arms(13);for(let k of[-1,1])sculpt([[C+k*9,32],[C+k*20,18],[C+k*24,23],[C+k*16,42]],hi,mid,shadow,2.4);for(let j=0;j<4;j++)diamond(C-9+j*6,32,3,accent,1);staff(C+22,wind?10:18,'rune');ellipse(C,48,4,4,accent,1.8);break;}
  }
  // Species-specific weathering and engraved material details. At gameplay
  // scale these are sparse readable marks, not random uniform pixel noise.
  const armorKinds=new Set(['knight','legion','crossbow','smith','banner','gargoyle','choir','golem','crystal','tomb','voidknight']);
  if(armorKinds.has(kind)){
   if(!back){line([[C-10,31],[C-5,28],[C+4,29]],hi,1.3);line([[C-9,43],[C-4,46],[C+3,45]],hi,1.05);}
   for(let j=0;j<4;j++){const x=C-9+j*6,y=31+j%2*4;ellipse(x,y,1.2,1.2,shadow);glint(x-.45,y-.5,.65,hi);}
   const ox=C+(kind==='tomb'?-11:5),oy=kind==='smith'?53:40;
   line([[ox-6,oy-7],[ox-2,oy-3],[ox+4,oy-1]],shadow,1.4);line([[ox-5,oy-7],[ox-1,oy-4],[ox+3,oy-2]],hi,.85);
   for(let k of[-1,1]){line([[C+k*13,29],[C+k*17,30],[C+k*19,34]],hi,1.2);line([[C+k*13,33],[C+k*16,36]],shadow,1.5);}
   if(kind==='golem'||kind==='crystal'||kind==='gargoyle'||kind==='choir')for(let k of[-1,1]){line([[C+k*13,32],[C+k*17,33],[C+k*14,40],[C+k*20,42]],shadow,1.1);}
  }else if(['archer','oracle','witch','monk','censer','trapper','priest','herald','shade','shaman','cantor'].includes(kind)){
   for(let k of[-1,1]){line([[C+k*4,50],[C+k*6,58],[C+k*9,67]],mid,.8);line([[C+k*10,49],[C+k*12,56],[C+k*14,65]],shadow,.95);}
   if(!back){diamond(C,30,2.1,hi,.8);line([[C-11,28],[C-7,30]],hi,1);line([[C+7,30],[C+11,28]],hi,1);}
   for(let j=0;j<4;j++)line([[C-8+j*5,64+j%2],[C-7+j*5,67+j%2]],accent,.8);
  }
  if(kind==='goblin'&&!back){const x=C+(s?4:0);sculpt([[x-4,21],[x+2,19],[x+5,23],[x+2,26],[x-4,25]],hi,mid,shadow,1.2);line([[x-6,27],[x+5,27]],INK,1.1);for(let k of[-1,1])line([[x+k*4,28],[x+k*6,24]],'#e3d1a0',1.6);line([[x-8,15],[x-4,14],[x-1,15]],shadow,2);}
  if(['zombie','drowned','ghoul','blind'].includes(kind)){
   const x=C+(s?3:0),yy=(kind==='ghoul'||kind==='blind')?25:19;if(!back&&kind!=='blind'){line([[x-5,yy+7],[x+4,yy+7]],INK,2);for(let j=0;j<3;j++)line([[x-3+j*3,yy+6],[x-3+j*3,yy+9]],'#d5c7a6',1);}
   if(kind==='drowned'){for(let j=0;j<4;j++)line([[C-15+j*6,26+j%2*4],[C-14+j*6,37],[C-16+j*6,48+j]],accent,1.25);}
   if(kind==='zombie')for(let j=0;j<5;j++)line([[C-9+j*4,35+j%2],[C-7+j*4,41]],'#ae6258',1.2);
  }
  if(kind==='slime'){for(let j=0;j<5;j++){const x=C-16+j*8,yy=53+j%2*7;ellipse(x,yy,2.5,2.2,shadow,.5);glint(x-.8,yy-.7,1.1,accent);}}
  if(kind==='spider'||kind==='scarab'){for(let k of[-1,1])line([[C+k*7,30],[C+k*10,41],[C+k*8,51]],hi,1.15);if(kind==='scarab')diamond(C,37,5,accent,1.2);}
  if(kind==='fungus'||kind==='shaman'){const cy=kind==='shaman'?16:21+(wind?-3:att?4:0);for(let j=0;j<6;j++)line([[C-15+j*6,cy+6],[C-13+j*5,cy+9]],shadow,1.1);line([[C-15,cy-7],[C-8,cy-12],[C-3,cy-13]],hi,1.7);}
  // Unshared silhouettes and etched heraldry, hand-painted over the base rigs.
  // Ragged hoods, open jaws, fixed crests and split robes survive mobile scaling.
  switch(kind){
   case 'golem':for(let k of[-1,1]){sculpt([[C+k*13,23],[C+k*25,22],[C+k*29,31],[C+k*25,36],[C+k*17,35]],hi,mid,shadow,2);line([[C+k*20,24],[C+k*17,29],[C+k*23,33]],INK,1.3);line([[C+k*17,29],[C+k*14,33]],hi,.85);}for(let j=0;j<3;j++){line([[C-13,33+j*6],[C-4,36+j*6],[C+4,32+j*6],[C+13,35+j*6]],INK,1.4);line([[C-12,32+j*6],[C-4,35+j*6],[C+4,31+j*6]],hi,.9);}break;
   case 'goblin':if(!back){sculpt([[C-9,11],[C-5,8],[C+3,10],[C+8,13],[C+6,15],[C-8,15]],shadow,mid,shadow,1);line([[C-8,17],[C-4,19],[C-1,18]],INK,1.7);line([[C+3,17],[C+8,16]],INK,1.5);sculpt([[C-4,27],[C+4,27],[C+2,32],[C-4,30]],hi,mid,shadow,1.3);}sculpt([[C-14,32],[C-8,30],[C-6,43],[C-15,47]],mid,shadow,'#231e1a',2);line([[C-12,34],[C-8,39],[C-12,43]],hi,.9);break;
   case 'ghoul':if(!back){sculpt([[C-8,26],[C-6,23],[C+4,23],[C+8,27],[C+6,33],[C+2,36],[C-5,33]],mid,shadow,INK,1.3);poly([[C-6,28],[C+6,28],[C+4,33],[C-3,33]],INK);for(let j=0;j<4;j++)line([[C-5+j*3,28],[C-5+j*3,31]],hi,1.25);}for(let k of[-1,1])line([[C+k*9,33],[C+k*12,43],[C+k*9,53]],INK,1.4);break;
   case 'blind':sculpt([[C-10,23],[C-8,16],[C,12],[C+9,16],[C+10,25],[C+4,29],[C-4,29]],hi,mid,shadow,2);if(!back){poly([[C-9,21],[C+9,21],[C+8,25],[C-8,25]],INK);line([[C-7,20],[C+7,20]],hi,1);line([[C-5,28],[C-3,31],[C+3,31]],INK,1.5);}for(let k of[-1,1]){line([[C+k*9,25],[C+k*12,15],[C+k*16,13]],mid,2);line([[C+k*10,26],[C+k*16,19],[C+k*19,21]],shadow,1.2);}break;
   case 'oracle':sculpt([[C-16,25],[C-13,15],[C-10,10],[C-7,18],[C-9,32]],hi,mid,shadow,1.5);sculpt([[C+16,25],[C+13,15],[C+10,10],[C+7,18],[C+9,32]],hi,mid,shadow,1.5);line([[C-5,36],[C-2,49],[C-9,67]],hi,1.1);line([[C+5,36],[C+2,49],[C+9,67]],shadow,1.1);break;
   case 'archer':if(!back){sculpt([[C-11,13],[C-6,7],[C+4,7],[C+10,12],[C+8,16],[C-8,16]],hi,mid,shadow,1.3);line([[C-7,16],[C+6,16]],INK,2);}for(let j=0;j<3;j++)line([[C-8+j*4,33],[C+9-j*3,46]],shadow,1.15);break;
   case 'monk':if(!back){sculpt([[C-8,13],[C-4,5],[C+4,7],[C+9,15],[C+6,26],[C-7,26]],mid,shadow,INK,1.5);line([[C-6,16],[C+5,16]],hi,.8);line([[C,18],[C,23]],shadow,1);}sculpt([[C-6,35],[C+6,35],[C+5,67],[C-1,72],[C-6,64]],mid,shadow,INK,1.2);line([[C-1,39],[C-2,66]],hi,1);break;
   case 'censer':if(!back){sculpt([[C-11,12],[C,3],[C+10,8],[C+12,19],[C+6,17],[C-7,19]],hi,mid,shadow,1.5);line([[C-6,19],[C+6,20]],INK,1.45);}line([[C-10,30],[C-7,53],[C-12,68]],hi,1.3);line([[C+8,35],[C+5,51],[C+13,64]],shadow,1.3);break;
   case 'trapper':sculpt([[C-14,11],[C+3,7],[C+13,12],[C+8,19],[C-12,21]],mid,shadow,INK,1.7);for(let j=0;j<4;j++)line([[C-13+j*3,24],[C-17+j*4,41],[C-14+j*3,48]],mid,1.3);break;
   case 'knight':sculpt([[C-16,27],[C-20,32],[C-17,41],[C-8,36],[C-10,28]],hi,mid,shadow,2);line([[C-16,27],[C-11,28],[C-9,32]],hi,1.3);if(!back)line([[C-5,13],[C+3,13],[C+5,20]],shadow,1.7);break;
   case 'legion':sculpt([[C-5,8],[C-3,0],[C+3,0],[C+5,8]],'#ae6547','#824337','#48282d',1.8);sculpt([[C+10,27],[C+21,29],[C+20,38],[C+13,41]],hi,mid,shadow,2);line([[C+13,29],[C+20,31]],accent,1);break;
   case 'voidknight':for(let k of[-1,1]){sculpt([[C+k*12,28],[C+k*19,19],[C+k*23,23],[C+k*18,35],[C+k*10,39]],hi,mid,shadow,2);line([[C+k*17,25],[C+k*15,32]],accent,1.3);}break;
   case 'smith':sculpt([[C-11,32],[C-5,35],[C-7,46],[C-14,49],[C-18,38]],hi,mid,shadow,1.5);line([[C-13,34],[C-8,38]],hi,1.2);if(!back){line([[C-7,17],[C+7,17]],INK,2.1);line([[C-6,24],[C+5,24]],hi,1);}break;
   case 'crossbow':sculpt([[C-8,10],[C-13,16],[C-9,25],[C+6,23],[C+10,16],[C+7,11]],hi,mid,shadow,1.8);if(!back){line([[C-8,18],[C+7,18]],INK,2);line([[C-6,23],[C+5,23]],hi,1);}break;
   case 'herald':if(!back){sculpt([[C-9,17],[C-3,7],[C+5,8],[C+10,18],[C+4,25],[C-4,25]],mid,shadow,INK,1.5);line([[C-5,16],[C+5,16]],accent,1.15);line([[C,17],[C,23]],hi,1);}break;
  }
  // Engraved seam detail doubles as subtle facing cue on the four views.
  if(back&&!beasts.has(type)&&!['eye','skeleton','demon'].includes(kind)){line([[C-3,31],[C,34],[C+3,31]],shadow,1.4);diamond(C,35,2.3,hi,.8);}
  if(back&&beasts.has(type)){ellipse(C,43,4,3,shadow,1);line([[C-5,47],[C,49],[C+5,47]],hi,1.3);}
  if(back&&kind==='eye'){ellipse(C,37+air*1.6,13,9,mid,2);diamond(C,37+air*1.6,7,shadow);line([[C-6,38],[C,34],[C+6,38]],hi,1.1);}
  if(action&& !beasts.has(type)&&!['eye','skeleton','demon'].includes(kind)){const xx=s?C+16:C+10,yy=wind?28:40;glint(xx,yy,wind?1.5:2,accent);}
  g.restore();
  // Native pixel material pass: sixteen-level luminance bands with deterministic
  // sparse stipple only inside solid colored pixels. Retains anti-aliased shape
  // edges, but removes plastic gradient gloss at actual 80px resolution.
  if(typeof g.getImageData==='function'&&typeof g.putImageData==='function'){
   const im=g.getImageData(0,0,N,N),px=im&&im.data;if(px&&px.length===N*N*4){for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=(y*N+x)*4;if(px[q+3]<230)continue;
     const l=(px[q]*3+px[q+1]*6+px[q+2])/10;if(l<38||l>220)continue;
     const h=(Math.imul(x+type*13,374761393)+Math.imul(y+type*7,668265263))>>>0,v=((h^(h>>>13))>>>0)%23;let jitter=v===0?13:v===1?-15:v<5?-6:0;
     const delta=Math.round((l+jitter)/11)*11-l;for(let k=0;k<3;k++)px[q+k]=clamp(Math.round(px[q+k]+delta),0,255);
    }g.putImageData(im,0,0);}
  }
  cache.set(key,cv);while(cache.size>MAX)cache.delete(cache.keys().next().value);return cv;
 }
 function card(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);}
 function pose(e){const old=poses.get(e),dx=e.x-(old?.x??e.x),dy=e.y-(old?.y??e.y),m=Math.hypot(dx,dy)>.015,attack=(e.nightWarn||e.caveWarn||e.caveHealWarn||e.shootWarn||e.pursuitWarn||e.ghostPhaseWarn||0)>0?1:(e.nightActive||e.caveDash||e.caveHealFX||e.attackAnim||e.pursuitDash||e.nightSupportFX||e.shieldTarget&&!e.shieldTarget.dead?2:0);let dir=old?.dir??card(p.x-e.x,p.y-e.y);
  if(m)dir=card(dx,dy);if(attack){const tx=e.nightTX??e.caveTX??e.attackTX??e.shotTX??e.pursuitTX??p.x,ty=e.nightTY??e.caveTY??e.attackTY??e.shotTY??e.pursuitTY??p.y;dir=card(tx-e.x,ty-e.y);}
  const gait=(old?.gait??0)+(m?Math.min(18,Math.hypot(dx,dy)):0),frame=e.frozen>0?0:flying.has(e.type)?Math.floor(anim*(e.type===14?10:7)+(e.flankLane||0))%6:m?Math.floor(gait/4)%6:attack?Math.floor(anim*10)%6:0;
  poses.set(e,{x:e.x,y:e.y,dir,gait});return {dir,frame,attack};}
 function displaySize(type){return type>=21?59:type>=13?44:type===8?44:type>=9?41:39;}
 function draw(e,x,y){if(!owns(e))return false;const q=pose(e),size=displaySize(e.type),air=flying.has(e.type)?-3-Math.sin(anim*(e.type===2?9:4)+(e.flankLane||0))*2:0,cv=sprite(e.type,q.dir,window.gameSettings?.graphics==="low"?Math.floor(q.frame/2)*2:q.frame,q.attack);
  c.save();const a=c.globalAlpha;c.globalAlpha=a*.65;c.fillStyle='#100c16';c.beginPath();c.ellipse(x,y+1,size*.26,Math.max(2.5,size*.079),0,0,Math.PI*2);c.fill();c.globalAlpha=a;c.imageSmoothingEnabled=true;c.imageSmoothingQuality=window.gameSettings?.graphics==='low'?'low':'medium';c.drawImage(cv,Math.round(x-size/2),Math.round(y-size+3+air),size,size);c.restore();
  if(e.type===6&&e.shieldTarget&&!e.shieldTarget.dead&&window.gameSettings?.particles!==false){c.save();c.globalAlpha*=.34+.1*Math.sin(anim*7);c.strokeStyle='#a48ae8';c.lineWidth=1;c.beginPath();c.moveTo(x,y-12);c.lineTo(X(e.shieldTarget.x),Y(e.shieldTarget.y)-10);c.stroke();c.restore();}return true;}
 function drawDeath(e,t,x,y){if(!owns(e))return false;const [kind,shadow,mid,hi,accent]=defs[e.type],size=displaySize(e.type),body=sprite(e.type,0,0,0),dir=((e.seed||e.type)%2)?1:-1,air=flying.has(e.type),blob=beasts.has(e.type),solid=rock.has(e.type),k=clamp(t,0,1),n=window.gameSettings?.particles===false?3:7;
  c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(1-k)*3.6);
  if(k<.84){c.save();c.translate(dir*k*(solid?8:5),air?-k*9:blob?k*3:k*8);c.rotate(dir*k*(solid?1.1:air?.21:blob?.36:.87));c.scale(1+blob*k*.32,Math.max(.12,1-k*(blob?.97:air?.57:.7)));c.drawImage(body,-size/2,-size+3,size,size);c.restore();}
  for(let i=0;i<n;i++){const a=i*2.399+e.type*.71,rad=(5+i*3.4)*k,xx=Math.cos(a)*rad,yy=Math.sin(a)*rad*.52-Math.sin(k*Math.PI)*(solid?9:air?17:11);c.fillStyle=i%3===0?accent:i%3===1?mid:hi;c.fillRect(Math.round(xx),Math.round(yy-(1-k)*13),solid?3:blob?2.8:1.8,solid?2.8:air?4:2);}
  // Type-specific death material: vertebrae, drifting ribbons, ash, chitin,
  // crystal fragments, dried mud or cloth strips, without changing damage.
  c.strokeStyle=shadow;c.lineWidth=1.1;for(let j=0;j<2+(e.type%3);j++){const a=e.type*.3+j*2.1,rr=k*(10+j*3);c.beginPath();c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr*.5);c.lineTo(Math.cos(a)*(rr+4),Math.sin(a)*(rr+4)*.5+(air?-k*7:blob?2:0));c.stroke();}
  c.restore();return true;}
 return Object.freeze({ids:IDs,defs,owns,sprite,draw,drawDeath,displaySize,cacheSize:()=>cache.size});
})();
