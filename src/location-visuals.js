// GRIMBORN | sparse landscape landmarks. World-space bounds are the exact
// same deterministic objects used for collision by the simulation.
const LocationVisuals=(()=>{
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
 function path(points,col){c.fillStyle=col;c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.fill();}
 function stroke(x,y,xx,yy,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();}
 function draw(o){
  const x=X(o.x),y=Y(o.y),w=X(o.x+o.w)-x,h=Y(o.y+o.h)-y,k=o.variant;
  if(o.map>=3){drawNight(o,x,y,w,h,k);return;}
  if(o.kind==="stream"){
   // Steep banks and rippling black water; bridge occupies an open gap.
   box(x,y,w,h,"#171f25");box(x,y,5,h,"#38403e");box(x+w-5,y,5,h,"#333c39");
   box(x+6,y,w-12,h,"#26373c");for(let j=0;j<5;j++){const v=((anim*7+j*h/5+k*11)%h+h)%h;stroke(x+10+k,y+v,x+w-9,y+v+1,"#425356");}
   for(let j=0;j<4;j++){const v=(j+.5)*h/4;box(x-2,y+v,5,4,"#67705b");box(x+w-3,y+v+9,4,3,"#545c4b");}
  }else if(o.kind==="bridge"){
   box(x-8,y,w+16,h,"#30271f");for(let yy=y;yy<y+h;yy+=7){box(x-7,yy,w+14,6,"#5a4434");box(x-5,yy,w+10,1,"#8c6c4a");}
   for(const xx of [x-7,x+w+4]){box(xx,y,3,h,"#352b22");for(let yy=y;yy<y+h;yy+=22){box(xx-1,yy-5,5,11,"#796044");box(xx,yy-5,3,2,"#b09264");}}
  }else if(o.kind==="tree"){
   box(x,y+h-4,w,6,"#20241f");const cx=x+w*.5,cy=y+h*.6;
   path([[cx-12,cy+3],[cx-5,cy-26],[cx-10,cy-49],[cx,cy-42],[cx+6,cy-59],[cx+11,cy-43],[cx+7,cy-13],[cx+13,cy+5]],"#352e2a");
   stroke(cx,cy-44,cx-3,cy+4,"#827052",4);stroke(cx-3,cy-25,cx-21,cy-43,"#5f4e3b",5);stroke(cx+4,cy-30,cx+22,cy-49,"#655440",5);
   path([[cx-25,cy-53],[cx-13,cy-66],[cx+1,cy-72],[cx+20,cy-62],[cx+27,cy-50],[cx+14,cy-44],[cx-9,cy-42]],"#28392d");
   path([[cx-22,cy-54],[cx-13,cy-64],[cx-2,cy-67],[cx+15,cy-59],[cx+19,cy-52],[cx+2,cy-49]],"#3a4b35");stroke(cx-11,cy-62,cx+4,cy-66,"#59634a",2);
   stroke(cx-3,cy+2,x+2,y+h,"#66513b",3);stroke(cx+3,cy+2,x+w-2,y+h,"#66513b",3);
  }else if(o.kind==="fallenLog"){
   box(x,y+3,w,h-3,"#282722");box(x,y-4,w,h+4,"#514334");box(x+4,y-4,w-8,3,"#746048");for(let j=0;j<4;j++)stroke(x+9,y+j*3,x+w-10,y+j*3+2,"#3d362c",1);
   box(x+w-7,y-3,7,h+2,"#827054");box(x+w-5,y+1,3,h-6,"#584936");
  }else if(o.kind==="caveWall"){
   // An irregular cave-rock mass with overlapping strata; every dark base
   // rectangle is solid and the worn passage between masses is open.
   box(x,y,w,h,"#171f25");box(x,y+h-4,w,4,"#28373c");
   const n=Math.max(2,Math.ceil(w/29));
   for(let j=0;j<n;j++){
    const a=x+j*w/n,ww=w/n+2,b=y+(j%3)*3,top=28+(j*13+k*7)%27;
    path([[a,b+h-2],[a-1,b-top*.35],[a+ww*.18,b-top],[a+ww*.52,b-top-4],[a+ww*.92,b-top*.7],[a+ww,b+4],[a+ww,b+h-2]],"#1b252c");
    path([[a+2,b+1],[a+ww*.2,b-top+3],[a+ww*.52,b-top-1],[a+ww*.89,b-top*.7+2],[a+ww-2,b+6],[a+ww*.5,b+11]],"#34434a");
    path([[a+ww*.2,b-top+3],[a+ww*.52,b-top-1],[a+ww*.69,b-top*.65],[a+ww*.48,b-8],[a+4,b+1]],"#4c6066");
    path([[a+ww*.55,b-top*.62],[a+ww*.88,b-top*.68],[a+ww-2,b+6],[a+ww*.7,b+h-6],[a+ww*.52,b+4]],"#29383e");
    stroke(a+4,b+4,a+ww-4,b+8,"#202d32",2);
    stroke(a+ww*.2,b-top+4,a+ww*.48,b-top+2,"#718283",1);
    stroke(a+ww*.45,b+13,a+ww*.7,b+h-6,"#3d5152",1);
    if((j+k)%3===0){stroke(a+ww*.4,b-6,a+ww*.47,b+8,"#68847d",1);box(a+ww*.47,b+9,4,2,"#42645e");}
   }
   for(let j=0;j<4;j++){const xx=x+(j+.3)*w/4;box(xx,y+h-6-j%2,7,3,"#2a3a3f");box(xx+2,y+h-7-j%2,4,1,"#526668");}
  }else if(o.kind==="cavePass"){
   // Tamped earth, mineral shelf and damp glints mark a navigable tunnel.
   box(x,y,w,h,"#344146");for(let j=0;j<7;j++){const xx=x+j*w/7;box(xx+2,y+h*.35,w/7-4,2,"#48565a");box(xx+6,y+h*.7,6,2,"#25353a");}
   stroke(x,y+3,x+w,y+3,"#2b363b");stroke(x,y+h-2,x+w,y+h-2,"#2a343a");
  }else if(o.kind==="stalagmite"||o.kind==="crystalClump"){
   const crystal=o.kind==="crystalClump";box(x,y+h-3,w,4,"#202b30");
   const n=crystal?4:3;
   for(let j=0;j<n;j++){
    const a=x+(j+.5)*w/n,b=y+h-(j%2)*5,d=w/n*.65,t=20+(j*11+k*5)%24;
    path([[a-d-2,b],[a-d,b-t*.35],[a+2,b-t-3],[a+d,b-t*.55],[a+d+2,b]],"#1b282e");
    path([[a-d,b-2],[a-d+2,b-t*.35],[a+2,b-t],[a+d-2,b-t*.55],[a+d,b-2]],crystal?"#405e68":"#41535a");
    path([[a-d,b-2],[a-d+2,b-t*.35],[a+2,b-t],[a+1,b-5]],crystal?"#86a5a9":"#697a7a");
    stroke(a+2,b-t+2,a+1,b-4,crystal?"#a1c3bd":"#879393");
    if(crystal)stroke(a+1,b-4,a+d-1,b-t*.54,"#6e9a98",1);
   }
  }else if(o.kind==="dripPool"){
   path([[x,y+h*.45],[x+w*.15,y+h*.17],[x+w*.55,y],[x+w*.94,y+h*.32],[x+w,y+h*.65],[x+w*.62,y+h],[x+w*.12,y+h*.85]],"#182e33");
   path([[x+5,y+h*.46],[x+w*.2,y+h*.22],[x+w*.55,y+3],[x+w*.9,y+h*.35],[x+w-6,y+h*.65],[x+w*.6,y+h-4],[x+w*.16,y+h*.8]],"#2c474c");
   const t=(anim*5+k*3)%14;stroke(x+w*.25,y+h*.42+t*.3,x+w*.68,y+h*.42+t*.3,"#5a7c7d");stroke(x+w*.35,y+h*.68,x+w*.51,y+h*.68,"#405e65");
  }else if(o.kind==="minersLantern"||o.kind==="villageCandle"){
   const xx=x+w/2,yy=y+h;box(xx-4,yy-2,8,2,"#46392d");box(xx-3,yy-13,6,11,"#705b43");
   box(xx-2,yy-11,4,8,o.kind==="minersLantern"?"#d3a66c":"#a83f4d");
   box(xx-1,yy-10-Math.round(Math.sin(anim*8+k)),2,5,o.kind==="minersLantern"?"#efd393":"#e9857f");
   box(xx-4,yy-13,8,2,"#aa8e69");box(xx-2,yy-16,4,3,"#564639");
  }else if(o.kind==="plagueHouse"){
   // Infected medieval house, boarded front door and shuttered windows.
   // Fixed world footprint; roofs and eaves don't create additional barriers.
   const wallH=28+(k%2)*5,roofH=39+(k%2)*8,roofY=y-wallH,front=y+h;
   box(x-3,y-2,w+6,h+5,"#20161c");
   box(x,y-wallH,w,h+wallH,"#3a292c");box(x+3,y-wallH+4,w-6,h+wallH-8,"#514044");
   for(let j=0;j<4;j++){const xx=x+8+j*(w-16)/3;box(xx-2,y-wallH,5,h+wallH-3,"#2d2428");box(xx,y-wallH+4,2,h+wallH-10,"#6d5350");}
   box(x,y+h-5,w,5,"#2c2025");box(x+4,y+h-7,w-8,2,"#69504d");
   const doorX=x+w*.48;
   box(doorX-12,front-32,24,32,"#221820");box(doorX-10,front-29,20,27,"#4d3636");
   for(let j=0;j<4;j++)stroke(doorX-8+j*4,front-27,doorX-8+j*4,front-3,"#302328");
   stroke(doorX-12,front-20,doorX+12,front-8,"#6f5750",4);stroke(doorX+12,front-20,doorX-12,front-8,"#6f5750",3);
   for(const wx of [x+w*.23,x+w*.77]){
    box(wx-11,front-35,22,17,"#302128");box(wx-8,front-33,16,13,"#17151c");box(wx-7,front-32,14,11,"#63333c");
    stroke(wx-8,front-32,wx+8,front-22,"#755650",3);stroke(wx-8,front-23,wx+8,front-32,"#755650",3);
    box(wx-10,front-37,20,3,"#6e5553");box(wx-11,front-18,22,3,"#3a2a2a");
   }
   // Steep timber roof with hand-laid dark blood-brown shingles.
   const peak=y-wallH-roofH,mid=x+w*.50;
   path([[x-8,roofY+14],[mid,peak-2],[x+w+8,roofY+14],[x+w+8,roofY+h*.28],[mid,peak+h*.20],[x-8,roofY+h*.28]],"#21171c");
   path([[x-5,roofY+13],[mid,peak+1],[mid,peak+h*.20],[x-5,roofY+h*.28]],k%2?"#51383b":"#4d3138");
   path([[mid,peak+1],[x+w+5,roofY+13],[x+w+5,roofY+h*.28],[mid,peak+h*.20]],"#39282f");
   for(let j=1;j<=6;j++){
    const a=j/7,xx=x-5+(mid-x+5)*a,yy=roofY+13+(peak-roofY-12)*a;
    stroke(xx,yy,xx,yy+h*.21,"#2f2228",1);stroke(xx+1,yy+1,xx+1,yy+h*.18,"#69484b",1);
    const rx=x+w+5-(x+w+5-mid)*a;stroke(rx,yy,rx,yy+h*.21,"#271e25",1);
   }
   stroke(x-7,roofY+12,mid,peak+1,"#6f5350",3);stroke(mid,peak+1,x+w+7,roofY+12,"#4c373c",3);
   stroke(x-5,roofY+h*.28,mid,peak+h*.20,"#65474b",2);
   const cx=x+w*.75,cy=roofY-11;box(cx,cy-12,14,26,"#49383a");box(cx-2,cy-14,18,4,"#695151");box(cx+2,cy-14,10,2,"#241c25");
   // Infected red-black growth creeps along lower boards, not a damage zone.
   for(let j=0;j<5;j++){const xx=x+4+j*9,yy=front-3-j%3*3;stroke(xx,yy,xx+3,yy-11-j*3,"#6b313c",2);stroke(xx+2,yy-8,xx+8,yy-13,"#853d48");box(xx-1,yy-2,4,2,"#903d4b");}
   for(let j=0;j<4;j++){const xx=x+w-6-j*11;stroke(xx,front-2,xx-2,front-13-j*2,"#66303b",2);}
  }else if(o.kind==="villageLane"){
   // Walkable street: crooked cobbles and muddy wagon tracks.
   box(x,y,w,h,"#433438");
   for(let yy=y;yy<y+h;yy+=9)for(let xx=x+((Math.floor((yy-y)/9)%2)*8);xx<x+w;xx+=17){
    box(xx,yy,Math.min(16,x+w-xx),8,"#34282d");box(xx+1,yy+1,Math.min(14,x+w-xx),6,"#5c4a4b");
    box(xx+2,yy+1,Math.min(11,x+w-xx),1,"#75605d");
   }
   stroke(x+8,y+3,x+8,y+h-5,"#33242a",3);stroke(x+w-8,y+3,x+w-8,y+h-5,"#33242a",3);
  }else if(o.kind==="villageWell"){
   const cx=x+w/2,cy=y+h*.55;path([[x,cy],[x+w*.12,y+4],[x+w*.5,y],[x+w*.92,y+4],[x+w,cy],[x+w*.88,y+h],[x+w*.12,y+h]],"#34272c");
   path([[x+3,cy],[x+w*.15,y+6],[cx,y+2],[x+w*.86,y+6],[x+w-3,cy],[x+w*.82,y+h-4],[x+w*.16,y+h-4]],"#665254");
   path([[x+8,cy-1],[x+w*.24,y+9],[cx,y+7],[x+w*.75,y+9],[x+w-8,cy-1],[cx,y+h-10]],"#241c24");
   stroke(cx-11,y+2,cx-11,y-20,"#7a594c",4);stroke(cx+11,y+2,cx+11,y-20,"#7a594c",4);stroke(cx-14,y-20,cx+14,y-20,"#8d6a53",4);stroke(cx,y-19,cx,y+3,"#9c7d61");
  }else if(o.kind==="brokenCart"){
   box(x,y+4,w,h-3,"#2a2025");box(x+2,y-3,w-4,h,"#503b35");box(x+4,y-3,w-8,2,"#8a6c58");
   for(let j=0;j<5;j++){stroke(x+4,y+j*4,x+w-3,y+j*4,"#31272b");}
   for(const wx of [x+8,x+w-8]){box(wx-5,y+h-8,10,11,"#2b2026");box(wx-3,y+h-6,6,7,"#725648");stroke(wx,y+h-6,wx,y+h+1,"#32292c");}
   stroke(x+w-2,y+h*.4,x+w+12,y+h*.4+6,"#795b48",3);
  }else if(o.kind==="villageFence"){
   box(x,y+h-3,w,3,"#322429");for(let j=0;j<Math.ceil(w/10);j++){const xx=x+j*10,hh=8+(j*7+k*3)%11;box(xx,y- hh,4,h+hh,"#46352e");box(xx,y-hh,2,h+hh-2,"#826151");}
   stroke(x,y+1,x+w,y+1,"#695045",3);stroke(x,y+h*.55,x+w,y+h*.55,"#503b36",2);
  }else if(o.kind==="bloodStain"){
   path([[x,y+h*.4],[x+w*.25,y],[x+w*.52,y+h*.13],[x+w*.75,y+h*.1],[x+w,y+h*.55],[x+w*.65,y+h],[x+w*.25,y+h*.8]],"#4d202c");
   path([[x+5,y+h*.45],[x+w*.35,y+4],[x+w*.7,y+h*.3],[x+w-6,y+h*.6],[x+w*.54,y+h-4]],"#713241");box(x+w*.32,y+h*.35,7,1,"#a04c54");
  }

 }
 // New biomes use the exact solid footprints from LocationGeometry.
 function drawNight(o,x,y,w,h,k){
  const kind=o.kind,xx=x+w/2,yy=y+h,shadow="#15141b";
  if(kind==="bogPool"||kind==="abyssRift"){
   const abyss=kind==="abyssRift",dark=abyss?"#120d21":"#15282a",rim=abyss?"#5c4064":"#485642",mid=abyss?"#36273f":"#293f3b";
   box(x,y,w,h,shadow);box(x+3,y+3,w-6,h-6,dark);
   for(let j=0;j<Math.ceil(w/14);j++){const a=x+j*14,ww=Math.min(14,x+w-a);box(a,y+(j%3)*2,ww,3,rim);box(a,yy-5-j%3,ww,3,mid);stroke(a+3,y+6,a+ww-2,y+11,mid);}
   if(abyss){for(let j=0;j<5;j++){const a=x+(j+.5)*w/5;stroke(a,y+3,a-5,y+h*.43,"#704c78");stroke(a-5,y+h*.43,a+4,yy-5,"#402e57");}}
   else{for(let j=0;j<7;j++){const a=x+(j+.5)*w/7,b=y+5+((anim*6+j*11)%(Math.max(3,h-10)));stroke(a-4,b,a+5,b+1,"#425f55");}}
  }else if(kind==="bogCrossing"||kind==="abyssBridge"){
   box(x,y,w,h,kind==="bogCrossing"?"#433c2e":"#302a3d");
   for(let j=0;j<Math.ceil(w/9);j++)box(x+j*9,y+3,Math.min(7,w-j*9),h-6,kind==="bogCrossing"?"#6a5741":"#55455f");
   for(const b of [y+2,yy-4])stroke(x,b,x+w,b,"#776450",2);
  }else if(kind==="deadRoot"){
   box(x,yy-5,w,5,"#242b27");stroke(xx,yy-5,xx-2,y-46,"#40382b",10);stroke(xx-2,y-46,xx-13,y-70,"#79614b",5);stroke(xx-1,y-31,xx+20,y-52,"#68513c",5);stroke(xx-1,y-17,xx-21,y-33,"#594c37",4);
   for(let j=0;j<4;j++)stroke(xx,yy-10,x+j*w/3,yy,"#64513c",3);
  }else if(kind==="bogReeds"){
   for(let j=0;j<11;j++){const a=x+(j+.5)*w/11,b=y+h*(.2+.65*((j*7)%11)/10);stroke(a,b,a+(j%3-1)*3,b-10-j%4*3,"#637052",2);box(a-1,b-12-j%4*3,3,5,"#85705a");}
  }else if(["fortWall","cathedralWall","cryptWall"].includes(kind)){
   const stone=kind==="fortWall"?"#56463d":kind==="cathedralWall"?"#4c4a59":"#534b3e",lite=kind==="fortWall"?"#806955":kind==="cathedralWall"?"#77758a":"#7d7058",top=y-26;
   box(x,y,w,h,shadow);box(x,top,w,h+26,stone);box(x,top,w,4,lite);for(let b=top+5;b<yy-4;b+=9)for(let a=x+((Math.floor((b-top)/9)%2)*9);a<x+w;a+=18){box(a,b,Math.min(17,x+w-a),1,"#2c2930");box(a,b+1,1,7,lite);}
   box(x,yy-5,w,5,"#2b2830");for(let j=0;j<Math.ceil(w/29);j++){const a=x+j*29,ww=Math.min(19,x+w-a);if(kind==="fortWall"){box(a,top-12,ww,15,stone);box(a,top-12,ww,2,lite);}else if(kind==="cathedralWall"){path([[a,top],[a+ww*.5,top-17],[a+ww,top]],lite);box(a+ww*.3,top+8,ww*.4,16,"#29233d");}else{box(a+2,top+7,ww-4,9,"#302a29");box(a+ww/2,top+8,1,7,lite);}}
  }else if(["fortGate","cathedralAisle","cryptPass"].includes(kind)){
   box(x,y,w,h,"#38353c");for(let j=0;j<Math.ceil(w/19);j++){const a=x+j*19;box(a,y+2,Math.min(18,x+w-a),h-4,"#4d4650");stroke(a,y+2,a,yy-3,"#29282d");}stroke(x,y+3,x+w,y+3,"#706758",2);stroke(x,yy-3,x+w,yy-3,"#615b55",2);
  }else if(kind==="fortTower"||kind==="cathedralPillar"||kind==="abyssColumn"||kind==="bogMonolith"||kind==="burialObelisk"||kind==="voidObelisk"){
   const abyss=kind==="abyssColumn"||kind==="voidObelisk",stone=abyss?"#51415e":kind==="bogMonolith"?"#465a4a":kind==="cathedralPillar"?"#5c596b":"#635749",lite=abyss?"#836b96":kind==="bogMonolith"?"#83937a":"#95846e",height=kind==="fortTower"?65:kind==="cathedralPillar"?77:53,top=y-height;
   box(x,yy-6,w,6,shadow);path([[x,yy-5],[x+4,top+10],[xx,top],[x+w-4,top+10],[x+w,yy-5]],shadow);
   path([[x+3,yy-7],[x+7,top+12],[xx,top+3],[xx,yy-7]],stone);path([[xx,top+3],[x+w-7,top+12],[x+w-3,yy-7],[xx,yy-7]],"#36323e");
   stroke(xx,top+6,xx,yy-10,lite,2);box(x+3,yy-9,w-6,4,stone);
   for(let j=0;j<5;j++){const b=top+16+j*11;stroke(x+9,b,xx-3,b+2,lite);}
   if(abyss){for(let j=0;j<4;j++){const a=xx-7+j*4,b=top+28+j%2*8;stroke(a,b,a+5,b+8,"#a887bd",2);}}
   if(kind==="fortTower"){box(x,top-12,w,13,stone);for(let j=0;j<4;j++)box(x+j*w/4,top-20,w/8,9,lite);box(xx-4,top+22,8,17,"#29252c");}
  }else if(kind==="siegeDebris"||kind==="brokenPew"){
   box(x,yy-5,w,5,shadow);box(x,y-4,w,h+2,"#4a3831");box(x+3,y-5,w-6,3,"#927456");for(let j=0;j<5;j++)stroke(x+3,y+j*h/5,x+w-5,y+j*h/5,"#392e2a",2);if(kind==="siegeDebris"){for(const a of [x+8,x+w-10]){box(a-7,yy-20,14,18,shadow);box(a-4,yy-16,8,10,"#78644e");stroke(a,yy-19,a,yy-1,"#72604e",2);}}else for(const a of [x+2,x+w-5])box(a,y-15,4,h+12,"#8d7259");
  }else if(kind==="sarcophagus"){
   box(x,yy-4,w,4,shadow);path([[x,y+5],[x+w*.15,y-16],[x+w*.85,y-16],[x+w,y+5],[x+w,yy-5],[x,yy-5]],"#4b4239");path([[x+4,y+3],[x+w*.18,y-12],[x+w*.82,y-12],[x+w-4,y+3],[x+w-4,yy-10],[x+4,yy-10]],"#776955");box(x+4,y+4,w-8,3,"#9d876b");box(xx-7,y+6,14,h-22,"#55493d");stroke(xx,y+8,xx,yy-13,"#af9a79",2);stroke(xx-8,y+12,xx+8,y+12,"#af9a79",2);
  }else if(kind==="fortBanner"){
   stroke(xx,yy,xx,y-57,"#79624b",3);box(xx-13,y-54,26,3,"#8e7359");path([[xx-11,y-51],[xx+11,y-51],[xx+9,y-22],[xx,y-28],[xx-9,y-22]],"#753739");box(xx-2,y-46,4,17,"#c0a475");box(xx-6,y-41,12,3,"#c0a475");
  }else if(kind==="cathedralCandle"){
   for(let j=0;j<3;j++){const a=x+j*w/3,b=yy-j%2*4;box(a,b-12,4,12,"#a8926b");box(a+1,b-16-Math.round(Math.sin(anim*6+j)),2,5,"#f1cb85");}
  }else if(kind==="graveSeal"||kind==="voidRune"){
   c.save();c.strokeStyle=kind==="graveSeal"?"#776e53":"#725382";c.lineWidth=2;c.beginPath();c.ellipse(xx,y+h/2,w/2,h/2,0,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(xx,y+h/2,w*.36,h*.36,0,0,Math.PI*2);c.stroke();c.restore();for(let j=0;j<6;j++){const a=j*Math.PI/3,b=j*Math.PI/3+.55;stroke(xx+Math.cos(a)*w*.36,y+h/2+Math.sin(a)*h*.36,xx+Math.cos(b)*w*.27,y+h/2+Math.sin(b)*h*.27,"#72647b");}
  }
 }
 // Draw at world-ground pass before actors; hitbox footprint stays readable.
 function world(){const left=p.x-W/2-100,right=p.x+W/2+100,top=p.y-H/.72/2-150,bottom=p.y+H/.72/2+150;
  MorbiusTrail.drawWorld();
  const visible=LocationGeometry.query(map,left,top,right,bottom,false);for(const o of visible)draw(o);
 }
 return Object.freeze({world,draw});
})();
