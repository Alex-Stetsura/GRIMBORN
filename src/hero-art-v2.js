/*
 * GRIMBORN | Character workshop · Nocturne Atlas
 * 80px hand-built, faceted pixel artwork, rendered in the game's original
 * world-space footprint. The same artwork is used for portrait, solo,
 * cooperative partner, intro and dash afterimages. No art-side game RNG.
 */
(()=>{
"use strict";
const SIZE=80,CAP=256,cache=new Map();
const INK="#11141b",DEEP="#20202a",FUR="#5a514b",IRON="#64717b",STEEL="#96a6a6",EDGE="#dae0c7",
 BRASS="#a88955",GOLD="#d6b877",BONE="#d6cfb2",WINE="#8b494c";
const palettes=[
 // Leather, wolf-grey fur, weathered bronze; bare warrior.
 {shadow:"#30282a",dark:"#49382e",mid:"#7c5940",light:"#b48b60",hi:"#d5ac80",skin:"#ba805d",skinD:"#7c5145",skinH:"#e5b389",hair:"#4b332e",hairH:"#a3764c",cape:null,trim:"#c5a474",metal:"#6d8082",accent:"#efbb7f",body:15,face:9},
 // Tomb priest, engraved violet mantle and aged bone mask.
 {shadow:"#25222f",dark:"#343049",mid:"#514768",light:"#8a78a0",hi:"#b0a1bc",skin:"#b4a98e",skinD:"#726860",skinH:"#dfd7b3",hair:"#343041",hairH:"#656176",cape:"#3c3754",trim:"#bca16b",metal:"#8b9290",accent:"#a7e6c6",body:11,face:9},
 // Oath of the forest; olive leather, green cloak, copper braid.
 {shadow:"#24302c",dark:"#34463b",mid:"#4d6650",light:"#84906b",hi:"#b3b58a",skin:"#cba18a",skinD:"#9b6c66",skinH:"#ecd0aa",hair:"#54372d",hairH:"#a57557",cape:"#394d41",trim:"#c1a06b",metal:"#8c9b8c",accent:"#c7db86",body:10,face:8},
 // Nocturnal court noble: red velvet, obsidian, pale face.
 {shadow:"#281d28",dark:"#402a3b",mid:"#644258",light:"#9e6272",hi:"#b68087",skin:"#c5b7ad",skinD:"#887480",skinH:"#e6d9cd",hair:"#242733",hairH:"#67616c",cape:"#492b3c",trim:"#bb9868",metal:"#879096",accent:"#ed788a",body:12,face:8.5},
 // Wolf-pelt berserker: ruddy war-paint, scarred full chest, axes.
 {shadow:"#302729",dark:"#484342",mid:"#766c5c",light:"#a99883",hi:"#b7a99a",skin:"#b98461",skinD:"#855347",skinH:"#e1b68c",hair:"#653a35",hairH:"#b16d53",cape:null,trim:"#d0a272",metal:"#929b98",accent:"#d86e58",body:17,face:9.5},
 // The fallen paladin, tarnished iron and green curse.
 {shadow:"#222932",dark:"#333b45",mid:"#54616b",light:"#859397",hi:"#bac7bf",skin:"#a9a297",skinD:"#77756f",skinH:"#d5d3c4",hair:"#363c46",hairH:"#777e81",cape:"#473843",trim:"#a59b85",metal:"#9eaaa5",accent:"#9cdbbc",body:14,face:9.5},
 // Sorceress of the moor: muted plum/sage, auburn curls and hat.
 {shadow:"#2b2535",dark:"#3b3347",mid:"#5a495f",light:"#90778d",hi:"#b29cae",skin:"#cfaa93",skinD:"#986e70",skinH:"#efcdb0",hair:"#543d37",hairH:"#a57658",cape:"#4a3b4e",trim:"#b8a575",metal:"#94928c",accent:"#b0d7b4",body:9.5,face:8},
 // Ashas: original dark crop and beard, indigo runic robe, dual casting.
 {shadow:"#252235",dark:"#383349",mid:"#58506e",light:"#81759b",hi:"#b3a5c5",skin:"#c39c81",skinD:"#8e695c",skinH:"#e3bc99",hair:"#2b292a",hairH:"#63524a",cape:"#40354f",trim:"#c5a76f",metal:"#9d9ba4",accent:"#98cadb",body:12,face:9},
 // Leinaad: human head on four-legged dark chitin body, brown fringe.
 {shadow:"#292936",dark:"#373745",mid:"#55495d",light:"#84758c",hi:"#b2a2b3",skin:"#cfaa91",skinD:"#9d7c6f",skinH:"#e9c7aa",hair:"#4a362c",hairH:"#9b7551",cape:null,trim:"#a592a1",metal:"#9a879b",accent:"#d9c7d7",body:8,face:9},
 // Herald: brown hair, weathered blue-green travelling coat, crimson scarf.
 {shadow:"#273237",dark:"#35464d",mid:"#536d75",light:"#83a2a3",hi:"#b5c3b6",skin:"#c49a81",skinD:"#936d60",skinH:"#e5c4a4",hair:"#47372f",hairH:"#8d694a",cape:"#435860",trim:"#ba9b69",metal:"#919f9b",accent:"#a1c9ca",body:12,face:9}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function workshop(g,mirror){
 function R(x,y,w,h,col){
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(mirror?SIZE-x-w:x,y,w,h);
 }
 function P(points,col){
  let lo=Infinity,hi=-Infinity;for(const p of points){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);}
  for(let y=Math.max(0,Math.ceil(lo));y<Math.min(SIZE,Math.ceil(hi));y++){
   const cuts=[];for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[j],b=points[i];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))cuts.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
   cuts.sort((a,b)=>a-b);for(let i=0;i+1<cuts.length;i+=2){const x=Math.ceil(cuts[i]-.5),w=Math.ceil(cuts[i+1]-.5)-x;if(w>0)R(x,y,w,1,col);}
  }
 }
 function O(x,y,rx,ry,col){
  const n=Math.max(1,ry);
  for(let i=Math.ceil(-n);i<=n;i++){const j=Math.sqrt(Math.max(0,1-(i/n)**2))*rx;R(x-j,y+i,2*j+1,1,col);}
 }
 function L(x,y,X,Y,col,w=1){
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
  for(let i=0;i<=n;i++){const s=i/n;R(x+(X-x)*s-w*.5,y+(Y-y)*s-w*.5,w,w,col);}
 }
 function S(pts,col,width=1){for(let i=1;i<pts.length;i++)L(...pts[i-1],...pts[i],col,width);}
 function shape(pts,col,stroke=INK,w=2){P(pts,col);for(let i=0,j=pts.length-1;i<pts.length;j=i++)L(...pts[j],...pts[i],stroke,w);}
 function diamond(x,y,r,col){P([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col);}
 function rim(x,y,r,col){diamond(x,y,r,INK);diamond(x,y,r-1,col);R(x-1,y-r+2,2,2,EDGE);}
 return {R,P,L,S,O,shape,diamond,rim};
}
// Weapon profiles use locally transformed, faceted blade geometry rather
// than rounded lines. Shafts always terminate in the actual hand socket.
function axe(T,x,y,a,large,accent){
 const {R,P,L,shape}=T,len=large?24:18,ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;
 let sc=1;for(const A of [-9,len+11])for(const B of [-14,9]){const xx=A*ux+B*vx,yy=A*uy+B*vy;if(xx>0)sc=Math.min(sc,(77-x)/xx);if(xx<0)sc=Math.min(sc,(x-3)/-xx);if(yy>0)sc=Math.min(sc,(77-y)/yy);if(yy<0)sc=Math.min(sc,(y-3)/-yy);}
 const pt=(A,B)=>[x+(A*ux+B*vx)*sc,y+(A*uy+B*vy)*sc];
 const poly=(ps,col,w=2)=>shape(ps.map(q=>pt(...q)),col,INK,w);
 const line=(A,B,C,D,col,w=1)=>L(...pt(A,B),...pt(C,D),col,w);
 line(-8,0,len+2,0,INK,5);line(-8,0,len+1,0,"#775941",3);line(-7,-1,len,-1,"#b29a76",1);
 for(let i=-6;i<7;i+=3)line(i,-1,i+1,1,"#3d3330");
 const h=large?12:9;
 poly([[len-7,-3],[len-3,-h],[len+5,-h-1],[len+10,-h+3],[len+7,-2],[len+2,3],[len-1,2]],IRON);
 P([[len-2,-h+2],[len+4,-h+1],[len+8,-h+3],[len+5,-4],[len+1,-1]].map(q=>pt(...q)),STEEL);
 line(len-3,-h,len+5,-h-1,EDGE);line(len+5,-h-1,len+9,-h+3,EDGE,2);
 line(len-3,-2,len+4,-7,"#4f5c65",2);line(len,-3,len+1,-5,accent,2);
 poly([[len-3,1],[len+5,1],[len+8,5],[len+4,7],[len-1,4]],"#586570");
 line(len+1,2,len+5,5,BRASS,1);
}
function sword(T,x,y,a,t){
 const {L,P,shape,diamond}=T,ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;
 let sc=1;for(const A of [-8,37])for(const B of [-8,8]){const xx=A*ux+B*vx,yy=A*uy+B*vy;if(xx>0)sc=Math.min(sc,(77-x)/xx);if(xx<0)sc=Math.min(sc,(x-3)/-xx);if(yy>0)sc=Math.min(sc,(77-y)/yy);if(yy<0)sc=Math.min(sc,(y-3)/-yy);}
 const pt=(A,B)=>[x+(A*ux+B*vx)*sc,y+(A*uy+B*vy)*sc],p=(ps,c)=>P(ps.map(q=>pt(...q)),c);
 shape([[-7,-1],[-1,-3],[1,-7],[4,-6],[5,-3],[29,-3],[36,0],[29,3],[5,3],[4,6],[1,7],[-1,3],[-7,1]].map(q=>pt(...q)),STEEL,INK,2);
 p([[5,-2],[29,-2],[34,0],[5,0]],"#d2ddd0");p([[5,0],[34,0],[29,2],[5,2]],"#657d84");
 L(...pt(6,-.5),...pt(28,-.5),t.accent,1);L(...pt(-6,0),...pt(1,0),"#53413f",3);
 L(...pt(2,-6),...pt(2,6),BRASS,2);diamond(...pt(-8,0),2,t.accent);
}
function bow(T,x,y,stage,t,back,side){
 const {L,S,P,R}=T,len=stage===1||stage===2?23:22,draw=stage===0||stage===1?10:4;
 const sign=side?1:1,ys=y-3;
 const path=[[x-5,ys-len],[x+2,ys-15],[x+6,ys-6],[x+6,ys+5],[x+2,ys+14],[x-5,ys+len]];
 S(path,INK,5);S(path,"#9f7647",3);S(path,"#dec38b",1);
 S([[x-5,ys-len],[x-draw,ys],[x-5,ys+len]],"#b2aba0",1);
 L(x+6,ys-3,x+6,ys+4,"#48443b",4);
 if(stage>=0){
  L(x-draw-3,ys,x+13,ys,BONE,1);
  P([[x+14,ys],[x+8,ys-2],[x+8,ys+2]],"#d3d9ca");
  R(x-draw-3,ys-2,2,4,BRASS);
 }
}
function staff(T,x,y,kind,stage,t){
 const {L,P,R,O,shape,diamond}=T;
 const tx=clamp(x+(stage===1||stage===2?10:3),12,66),ty=13+(stage===2?10:0);
 L(x-4,75,tx,ty+7,INK,5);L(x-4,74,tx,ty+7,"#6b5843",3);L(x-3,73,tx+1,ty+7,"#b49a6a");
 if(kind===1){
  // Mortuary bone reliquary, pale skull sockets and crowned nails.
  shape([[tx-8,ty-3],[tx-7,ty-7],[tx+2,ty-9],[tx+8,ty-3],[tx+7,ty+4],[tx+3,ty+7],[tx-4,ty+5]],"#867e69");
  P([[tx-6,ty-3],[tx-4,ty-6],[tx+3,ty-6],[tx+6,ty-2],[tx+4,ty+4],[tx-4,ty+3]],BONE);
  R(tx-4,ty-2,3,3,INK);R(tx+2,ty-2,3,3,INK);R(tx,ty+1,1,2,"#5b5048");
  for(let i=-3;i<5;i+=2)R(tx+i,ty+3,1,2,"#665a4d");
  for(let i=-6;i<=6;i+=6)L(tx+i,ty-5,tx+i*.5,ty-10,BRASS,1);
 }else{
  // Ritual wand with split thorn head and luminous jade shard.
  L(tx-4,ty+9,tx-7,ty+2,"#77654f",3);L(tx+3,ty+8,tx+8,ty-1,"#9b8664",3);
  diamond(tx,ty,stage>=0?7:5,INK);diamond(tx,ty,stage>=0?6:4,"#597b6e");diamond(tx,ty-1,3,t.accent);
  if(stage===1||stage===2){diamond(tx-7,ty-5,1.5,t.hi);diamond(tx+8,ty-5,1.5,EDGE);}
 }
}
function shield(T,x,y,t,back,side){
 const {P,L,shape,diamond,R}=T,w=side?9:13;x=clamp(x,w+4,76-w);
 shape([[x-w,y-7],[x+w,y-7],[x+w+1,y+8],[x+5,y+18],[x,y+21],[x-6,y+17],[x-w-1,y+7]],"#778b8f");
 P([[x-w+2,y-5],[x+w-2,y-5],[x+w-2,y+7],[x,y+18],[x-w+2,y+7]],t.dark);
 P([[x-w+3,y-5],[x+2,y-5],[x+2,y+13],[x,y+17],[x-w+3,y+6]],t.mid);
 L(x-w+1,y-6,x+w-1,y-6,EDGE,1);L(x-w+1,y+6,x,y+19,BRASS,2);L(x+w-1,y+6,x,y+19,BRASS,2);
 if(back){L(x-w+3,y-3,x+w-3,y+9,"#d4b28c",3);L(x+w-3,y-3,x-w+3,y+9,"#665146",3);}
 else{
  // Crusader's fractured cross with small turquoise curse stone.
  L(x,y-2,x,y+13,t.accent,2);L(x-5,y+3,x+5,y+3,t.accent,2);diamond(x,y+3,4,"#829c96");diamond(x,y+3,2,t.accent);
 }
 for(const xx of [x-w+2,x+w-2])for(const yy of [y-4,y+6])R(xx,yy,1,1,EDGE);
}
function magic(T,x,y,t,stage,kind){
 const {diamond,L,R}=T,r=stage===0?4:stage===1?6:stage===2?5:3;
 diamond(x,y,r+2,INK);diamond(x,y,r,t.mid);diamond(x,y-1,r-2,t.accent);diamond(x,y-1,1,EDGE);
 if(stage!==3){L(x-r-2,y,x-r-4,y-2,t.accent);L(x+r+1,y+1,x+r+3,y+3,t.accent);R(x-1,y-r-3,2,2,t.hi);}
}
function head(T,kind,t,x,y,side,back,stage){
 const {P,L,R,shape,diamond}=T;
 // Human head proportion: 18–21 pixels wide, 21–24 high. Broad
 // skull, readable nose/jaw in profile; no identical front/back masks.
 const w=t.face,beard=kind===0||kind===7,shout=kind===9&&(stage===1||stage===2),female=kind===2||kind===6;
 if(kind===5){
  shape([[x-w-2,y+3],[x-w+1,y-4],[x,y-8],[x+w-2,y-4],[x+w+2,y+3],[x+w,y+15],[x+3,y+21],[x-w+2,y+15]],t.mid);
  P([[x-w,y+3],[x-1,y-5],[x+2,y+2],[x+1,y+17],[x-w+2,y+13]],t.light);
  L(x-w+1,y+1,x,y-6,EDGE,2);L(x+1,y-4,x+2,y+16,t.shadow,2);
  // Raised horns remain short and integrated in the iron crown.
  L(x-w+1,y+1,x-w-4,y-6,INK,4);L(x-w+1,y+1,x-w-3,y-6,t.light,2);
  L(x+w-1,y+1,x+w+4,y-5,INK,4);L(x+w-1,y+1,x+w+3,y-5,t.light,2);
  if(back){P([[x-w+2,y+3],[x+w-2,y+3],[x+w-3,y+15],[x+1,y+19],[x-w+4,y+14]],t.dark);L(x,y+1,x,y+17,STEEL,2);for(let i=0;i<3;i++)L(x-5,y+6+i*4,x+6,y+6+i*4,t.mid);}
  else if(side){
   shape([[x-1,y+3],[x+7,y+3],[x+14,y+9],[x+9,y+16],[x+2,y+19],[x-1,y+13]],t.dark);
   P([[x+1,y+4],[x+6,y+3],[x+12,y+9],[x+6,y+10],[x+1,y+9]],t.mid);L(x+2,y+7,x+11,y+9,t.accent,2);R(x+8,y+12,1,4,t.light);
  }else{
   shape([[x-8,y+5],[x+8,y+5],[x+8,y+11],[x+4,y+18],[x-4,y+18],[x-8,y+11]],t.dark);
   L(x-7,y+7,x+7,y+7,INK,3);L(x-6,y+7,x+6,y+7,t.accent,1);
   L(x-6,y+9,x-3,y+9,STEEL);L(x+3,y+9,x+6,y+9,STEEL);
   for(let i=-4;i<=4;i+=4)R(x+i,y+14,1,3,t.light);
  }
  return;
 }
 if(kind===1){ // A deep hood frames a true ivory mask with cheekbones.
  shape([[x-w-4,y+5],[x-w-1,y-4],[x,y-9],[x+w-1,y-4],[x+w+3,y+6],[x+w+1,y+20],[x+2,y+24],[x-w-2,y+19]],t.mid);
  P([[x-w-1,y+4],[x,y-6],[x+w-2,y-2],[x+w-3,y+2],[x,y-1],[x-w+2,y+6],[x-w+1,y+17]],t.light);
  L(x-w,y+6,x-w+1,y+18,t.dark,2);L(x+w-1,y+7,x+w-1,y+19,t.shadow,2);
  if(back){L(x,y-3,x,y+19,t.dark,2);L(x-3,y-1,x-5,y+16,t.light);return;}
  if(side){P([[x+1,y+4],[x+8,y+4],[x+12,y+9],[x+7,y+15],[x+5,y+20],[x,y+17]],t.shadow);P([[x+3,y+7],[x+8,y+6],[x+10,y+10],[x+7,y+15],[x+4,y+16]],BONE);R(x+7,y+9,3,2,INK);R(x+8,y+9,1,1,t.accent);R(x+6,y+14,2,1,t.skinD);}
  else{P([[x-7,y+4],[x+7,y+4],[x+9,y+10],[x+5,y+17],[x+3,y+21],[x-3,y+21],[x-5,y+17],[x-9,y+10]],t.shadow);
   P([[x-6,y+6],[x+6,y+6],[x+7,y+10],[x+4,y+15],[x+3,y+19],[x-3,y+19],[x-4,y+15],[x-7,y+10]],BONE);
   R(x-5,y+10,4,3,INK);R(x+1,y+10,4,3,INK);R(x-3,y+11,1,1,t.accent);R(x+2,y+11,1,1,t.accent);diamond(x,y+14,1.6,"#716a5c");
   for(let i=-3;i<4;i+=2)R(x+i,y+17,1,2,"#716657");
  }
  return;
 }
 // Hair silhouette and ears. Women have distinct oval jaw + softened brow.
 shape([[x-w-1,y+2],[x-w+1,y-5],[x-w*.4,y-7],[x+w*.6,y-7],[x+w+1,y-2],[x+w+1,y+10],[x+w-1,y+16],[x+3,y+21],[x-4,y+21],[x-w,y+15]],t.hair);
 if(back){
  P([[x-w,y+1],[x-w+2,y-4],[x+w-3,y-4],[x+w-1,y+5],[x+w-3,y+15],[x-w+2,y+16]],t.hair);
  for(let i=-5;i<=5;i+=3)L(x+i,y-4,x+i+(female?1:0),y+11,t.hairH,1);
  R(x-4,y+15,8,4,t.skinD);
 }else if(side){
  shape([[x-2,y+2],[x+6,y],[x+9,y+4],[x+9,y+7],[x+13,y+10],[x+10,y+12],[x+9,y+17],[x+6,y+20],[x+1,y+18],[x-3,y+13]],t.skinD);
  P([[x,y+3],[x+6,y+2],[x+7,y+6],[x+8,y+8],[x+11,y+10],[x+8,y+11],[x+8,y+15],[x+5,y+18],[x+1,y+16]],t.skin);
  P([[x+1,y+3],[x+5,y+2],[x+6,y+6],[x+3,y+8]],t.skinH);
  R(x+3,y+7,5,1,"#493c3c");R(x+5,y+8,3,1,kind===3?t.accent:"#e9d8bd");R(x+7,y+8,1,1,kind===3?"#d05069":INK);
  R(x+8,y+10,2,1,t.skinH);R(x-3,y+9,2,4,t.skinD);R(x-2,y+9,1,2,t.skinH);
  if(beard){P([[x-2,y+13],[x+4,y+15],[x+9,y+12],[x+9,y+17],[x+5,y+22],[x,y+19],[x-2,y+17]],t.hair);L(x+4,y+16,x+6,y+20,t.hairH,1);R(x+6,y+14,2,1,t.skin);}
  else if(shout){P([[x+6,y+13],[x+10,y+13],[x+10,y+17],[x+6,y+18]],"#5b3035");R(x+7,y+13,2,1,BONE);}
  else{R(x+6,y+14,3,1,kind===3?"#985062":"#a15e63");if(kind===3)R(x+8,y+14,1,2,EDGE);}
 }else{
  const c=female?1:0;
  shape([[x-w+1,y+2],[x+w-1,y+2],[x+w,y+11],[x+w-2-c,y+16],[x+3,y+20],[x-3,y+20],[x-w+2+c,y+16],[x-w,y+10]],t.skinD);
  P([[x-w+2,y+3],[x+w-3,y+3],[x+w-1,y+10],[x+w-3,y+15],[x+2,y+18],[x-3,y+18],[x-w+3,y+14]],t.skin);
  P([[x-w+3,y+4],[x+w-4,y+4],[x+w-3,y+6],[x-1,y+8],[x-w+3,y+7]],t.skinH);
  // Small no-makeup eyes, actual nose shading, cheeks and lips.
  L(x-w+2,y+8,x-2,y+8,"#624941");L(x+2,y+8,x+w-2,y+8,"#624941");
  R(x-w+3,y+9,4,2,kind===3?t.accent:"#e2ceb3");R(x+2,y+9,4,2,kind===3?t.accent:"#e2ceb3");
  R(x-w+5,y+9,1,2,kind===3?"#a15366":INK);R(x+3,y+9,1,2,kind===3?"#a15366":INK);
  L(x,y+9,x-1,y+13,t.skinD,1);R(x,y+11,1,2,t.skinH);R(x-2,y+13,4,1,t.skinD);R(x-2,y+14,4,1,t.skin);
  if(beard){
   P([[x-w+1,y+13],[x-5,y+15],[x-1,y+14],[x+5,y+14],[x+w-1,y+12],[x+w-2,y+19],[x+2,y+23],[x-3,y+23],[x-w+2,y+19]],t.hair);
   R(x-3,y+15,6,1,"#b18370");L(x-6,y+16,x-3,y+20,t.hairH);L(x+4,y+16,x+3,y+21,t.hairH);
   if(kind===0){P([[x-5,y+20],[x+5,y+20],[x+3,y+27],[x,y+29],[x-4,y+25]],t.hair);L(x,y+20,x,y+26,t.hairH,2);R(x-2,y+26,4,2,BRASS);}
  }else if(shout){shape([[x-5,y+14],[x+5,y+14],[x+5,y+17],[x+2,y+20],[x-3,y+19],[x-5,y+17]],"#593239",t.skinD,1);R(x-3,y+14,6,1,BONE);}
  else{R(x-3,y+15,6,1,kind===3?"#975364":"#a76264");R(x-2,y+16,4,1,t.skinH);if(kind===3){R(x-3,y+16,1,2,EDGE);R(x+2,y+16,1,2,EDGE);}}
  if(kind===4){L(x-w+2,y+5,x-3,y+12,WINE,2);L(x+w-3,y+5,x+4,y+11,WINE,2);}
 }
 if(!back){
  // Hairstyles are individually described: no uniform square wig.
  if(kind===8){P([[x-w-1,y+2],[x-w+1,y-5],[x+w-2,y-6],[x+w+1,y-1],[x+w+1,y+3],[x+3,y+6],[x-1,y+2],[x-6,y+5],[x-w,y+8]],t.hair);L(x-5,y-3,x+5,y-4,t.hairH,2);L(x+3,y-3,x+w-1,y+1,t.hairH);}
  else if(female){
   P([[x-w-1,y+2],[x-w+1,y-4],[x+w-2,y-6],[x+w+2,y+1],[x+w-2,y+6],[x+3,y+3],[x-1,y+1],[x-5,y+4],[x-w,y+9]],t.hair);
   L(x-5,y-3,x+5,y-4,t.hairH,2);L(x-6,y+2,x-7,y+9,t.hairH);L(x+5,y-2,x+w-1,y+2,t.hairH);
  }else if(kind===4){
   P([[x-4,y+4],[x-6,y-5],[x-2,y-12],[x+2,y-13],[x+5,y-6],[x+4,y+3]],WINE);L(x,y-10,x+1,y+2,t.hairH,2);R(x-w+2,y+1,2,4,t.skinD);R(x+w-4,y+1,2,4,t.skinD);
  }else if(kind===3){
   P([[x-w,y+2],[x-w+2,y-4],[x-2,y-6],[x-1,y-3],[x+5,y-7],[x+w,y-2],[x+w,y+3],[x+2,y+2],[x-4,y+4],[x-w+1,y+7]],t.hair);L(x-5,y-3,x-2,y-5,t.hairH);L(x+3,y-3,x+6,y-5,t.hairH);
  }else{
   P([[x-w,y+2],[x-w+2,y-4],[x+w-2,y-6],[x+w,y-2],[x+w,y+3],[x+3,y+1],[x-3,y+3],[x-w,y+6]],t.hair);
   for(let i=-5;i<5;i+=3)L(x+i,y-3,x+i+2,y-1,t.hairH);
  }
 }
 if(female){
  // Side curl/long braid. Rear pose shows real plait / hair volume.
  const xx=side?x-7:x-w+1;
  P([[xx-3,y+5],[xx+2,y+6],[xx+3,y+15],[xx+1,y+22],[xx+3,y+28],[xx-2,y+31],[xx-4,y+22],[xx-2,y+15]],t.hair);
  for(let i=9;i<=25;i+=4)L(xx-2,y+i,xx+2,y+i+2,t.hairH,1);
  if(!side&&(kind===6||back)){P([[x+w-4,y+4],[x+w+2,y+5],[x+w+2,y+17],[x+w+4,y+25],[x+w-2,y+29],[x+w-5,y+21]],t.hair);L(x+w,y+6,x+w-1,y+25,t.hairH,1);}
  if(kind===2){R(xx-2,y+25,4,2,BRASS);diamond(xx,y+29,2,t.hairH);}
 }
 if(kind===6){
  // Weather-beaten pointed hat (asymmetric brim, moonstone clasp).
  shape([[x-22,y+3],[x-14,y-5],[x-7,y-7],[x-4,y-14],[x+4,y-17],[x+3,y-11],[x+10,y-8],[x+15,y-3],[x+21,y+3],[x+15,y+6],[x-16,y+7]],t.dark);
  P([[x-18,y+3],[x-12,y-3],[x-6,y-5],[x-3,y-13],[x+2,y-14],[x+1,y-10],[x+8,y-7],[x+11,y-3],[x+16,y+2],[x+12,y+4],[x-14,y+5]],t.mid);
  L(x-4,y-10,x+1,y-14,t.light,2);L(x-10,y-3,x+10,y-2,t.hi,2);L(x-16,y+3,x+13,y+4,t.light);
  diamond(x+(side?7:1),y-2,3,BRASS);diamond(x+(side?7:1),y-2,1,t.accent);
 }
 if(kind===2&&!back&&!side){R(x-8,y+7,1,5,BRASS);R(x+7,y+7,1,5,BRASS);}
}
function arachnid(T,t,side,back,frame,stage){
 const {P,R,L,O,shape,diamond}=T,walk=Math.sin(frame*Math.PI/3)*3,k2=-walk,hit=stage===1||stage===2,bob=frame===2||frame===5?1:0;
 const limbs=side?
 [[25,40,9,31,5,62,-1],[28,49,12,56,8,75,1],[48,42,66,34,74,60,-1],[51,51,70,56,74,74,1]]:
 [[26,42,11,30,4,59,-1],[54,42,69,30,76,59,1],[29,52,13,57,9,75,1],[51,52,67,57,71,75,-1]];
 for(const [x,y,jx,jy,fx,fy,s] of limbs){
  const d=s*walk,dx=fx<40?-1:1,up=y>=48?(hit?(stage===1?7:11):stage===0?4:stage===3?-1:0):0;
  const KX=jx+d*.5,KY=jy-up,FX=clamp(fx+d*dx,5,74),FY=clamp(fy-up+d*.5,4,75);
  L(x,y,KX,KY,INK,10);L(KX,KY,FX,FY,INK,7);L(x,y,KX,KY,t.mid,7);L(KX,KY,FX,FY,t.dark,4);
  L(x+1,y-2,KX+1,KY-2,t.light,2);L(KX+1,KY-1,FX+1,FY-1,t.light,1);
  diamond(KX,KY,4,t.shadow);diamond(KX,KY-1,2,t.hi);
  L(FX,FY,clamp(FX+dx*4,3,77),FY+2,t.hi,2);
 }
 const ax=side?23:40,ay=side?37:back?45:33;
 shape([[ax-21,ay-9],[ax-15,ay-19],[ax,ay-23],[ax+17,ay-18],[ax+23,ay-6],[ax+20,ay+10],[ax+9,ay+19],[ax-9,ay+18],[ax-22,ay+7]],t.dark);
 P([[ax-19,ay-9],[ax-13,ay-17],[ax,ay-20],[ax+13,ay-16],[ax+20,ay-5],[ax+15,ay+1],[ax,ay+5],[ax-16,ay-1]],t.mid);
 P([[ax-17,ay-8],[ax-10,ay-15],[ax-1,ay-17],[ax+5,ay-13],[ax-2,ay-6],[ax-14,ay-2]],t.light);
 // Overlapping chitin lobes and thin pale web veining.
 for(let i=0;i<3;i++){const xx=ax-12+i*11;L(xx,ay-15,xx+2,ay+12,t.shadow,2);L(xx+2,ay-12,xx+4,ay+1,t.hi,1);}
 diamond(ax,ay-5,6,"#81728a");diamond(ax,ay-5,3,t.hi);diamond(ax,ay-5,1,EDGE);
 const tx=side?46:40,ty=side?45:back?29:51;
 shape([[tx-13,ty-9],[tx-8,ty-14],[tx+9,ty-13],[tx+14,ty-5],[tx+9,ty+10],[tx,ty+13],[tx-11,ty+9]],t.mid);
 P([[tx-9,ty-8],[tx,ty-11],[tx+10,ty-5],[tx+5,ty+4],[tx-7,ty+5]],t.light);
 L(tx-9,ty-6,tx+7,ty+2,t.shadow,2);R(tx-9,ty-4,3,2,t.hi);R(tx+6,ty-4,3,2,t.hi);
 const hx=side?57:40,hy=(back?11:side?21:21)+bob-(stage===1?2:stage===2?3:stage===0?1:0);
 R(hx-4,hy+20,8,6,t.skinD);head(T,8,t,hx,hy,side,back,stage);
 if(stage===4){const x=side?6:40,y=side?36:back?56:10;diamond(x,y,5,t.hi);diamond(x,y,3,EDGE);L(x-3,y,x-9,y+(back?5:-5),BONE,1);L(x+3,y,x+8,y+(back?5:-5),BONE,1);}
}
function humanoid(T,kind,t,side,back,frame,stage){
 const {R,P,L,S,O,shape,diamond,rim}=T,
  active=stage===1||stage===2,wind=stage===0,recover=stage===3,
  stroll=[0,2,4,1,-2,-4][frame],alt=-stroll,bob=(frame===2||frame===5)?1:0,
  x=side?42:40,headY=(kind===6?19:kind===4?15:13)+bob-(wind?1:0),w=side?t.body*.69:t.body,
  shoulder=31+bob,waist=53,robe=kind===1||kind===6||kind===7,female=kind===2||kind===6,braw=kind===0||kind===4;
 const cast=kind===1||kind===3||kind===6||kind===7||kind===9;
 const cape=t.cape;
 // Billowing full-length cape around articulated body. Facing away displays
 // broad back folds; sideways silhouettes draw the cloth behind the body.
 if(cape){
  const tail=side?x-19:x-17,tw=side?14:24;
  shape([[x-w-2,shoulder-1],[x+w+1,shoulder-1],[x+w+6,54],[x+tw,70-alt],[x+9,75],[x-1,70],[tail,76+stroll*.35],[tail-7,65]],cape);
  P([[x-w,shoulder+1],[x-4,shoulder+2],[x-5,55],[tail,74+stroll*.35],[tail-4,65]],t.dark);
  P([[x+2,shoulder+2],[x+w-1,shoulder+1],[x+w+4,52],[x+tw-2,69-alt],[x+8,73],[x+3,68]],t.mid);
  L(x-w+2,shoulder+3,tail,73+stroll*.35,t.light,2);L(x+4,shoulder+4,x+7,68,t.shadow,2);L(x+w-1,shoulder+2,x+tw-3,69-alt,t.light,1);
  // Ragged woven trim and seams; backside has individual emblem.
  L(tail,73+stroll*.35,x-1,69,t.trim,1);L(x+9,74,x+tw-1,70-alt,t.trim);
  if(back){diamond(x,44,7,t.dark);diamond(x,44,5,t.trim);diamond(x,44,3,t.accent);L(x,48,x,61,t.trim,1);for(let i=0;i<3;i++)L(x-4,52+i*3,x+4,52+i*3,t.light,1);}
 }
 // Knees and boots, true stride geometry (not the whole sprite bouncing).
 const _leg=(sx,y,step,far)=>{
  const hand=far?t.dark:t.mid,light=far?t.mid:t.light,foot=clamp(y+step,65,75),lx=sx+(side?step*.7:step*.2),knee=lx-(side?step*.25:0);
  shape([[sx-5,y-15],[sx+5,y-15],[knee+5,y-8],[lx+5,foot-4],[lx+(side?9:6),foot+1],[lx-6,foot+1],[lx-6,foot-8],[knee-5,y-8]],hand);
  P([[sx-3,y-14],[sx+4,y-14],[knee+3,y-8],[lx+1,foot-5],[lx-3,foot-5]],light);
  if(kind===5){P([[knee-4,y-9],[knee+4,y-9],[knee+4,y-5],[knee,y-3],[knee-4,y-5]],t.metal);L(knee-3,y-8,knee+3,y-8,EDGE);}
  else{L(knee-4,y-8,knee+4,y-8,t.trim,1);L(lx-4,foot-7,lx+3,foot-7,t.shadow,2);}
  P([[lx-5,foot-5],[lx+4,foot-5],[lx+(side?8:5),foot],[lx-5,foot]],kind===5?t.dark:"#322d31");
  L(lx-4,foot-1,lx+(side?6:3),foot-1,t.trim,1);R(lx-3,foot-4,3,1,light);
 };
 if(side){_leg(x-5,70,alt,true);_leg(x+2,70,stroll,false);}
 else{_leg(x-7,70,stroll,false);_leg(x+7,70,alt,true);}
 // Quiver and visible flight fletching. From front only the upper arrow tips
 // are visible; from back/profile the full pouch and strap read clearly.
 if(kind===2){
  const qx=side?x-w-7:x+13,qy=back||side?27:33;
  shape([[qx-4,qy-8],[qx+3,qy-5],[qx-2,qy+22],[qx-9,qy+18]],"#5c493b");
  P([[qx-3,qy-5],[qx+1,qy-4],[qx-4,qy+17],[qx-7,qy+16]],"#96724e");L(qx-6,qy+10,qx,qy+12,BRASS,2);
  for(let i=-3;i<=3;i+=3){L(qx+i,qy-5,qx+i+4,qy-17,BONE,1);P([[qx+i+4,qy-17],[qx+i+1,qy-13],[qx+i+5,qy-12]],t.hi);}
 }
 // Split robe and cloth skirts hang over upper legs but preserve foot gait.
 if(robe||kind===3||kind===5){
  const ww=robe?15:10;
  shape([[x-ww,waist-2],[x+ww,waist-2],[x+ww+3,68-alt*.4],[x+6,72-alt*.25],[x,65],[x-7,73+stroll*.4],[x-ww-3,69+stroll*.5]],t.dark);
  P([[x-ww+2,waist],[x-3,waist],[x-4,66],[x-7,71+stroll*.4],[x-ww-1,68+stroll*.5]],t.mid);
  P([[x+3,waist],[x+ww-2,waist],[x+ww+1,67-alt*.4],[x+6,70-alt*.25]],t.mid);
  L(x-ww+3,waist+1,x-ww,68+stroll*.5,t.trim,1);L(x+ww-3,waist+1,x+ww,68-alt*.4,t.trim,1);
  if(robe){diamond(x-7,62,2,t.hi);diamond(x+7,62,2,t.hi);}
 }else if(braw){
  shape([[x-12,waist-2],[x+12,waist-2],[x+13,64],[x+3,62],[x-4,67],[x-13,63]],kind===0?"#655142":"#663c38");
  for(let i=-10;i<12;i+=4)L(x+i,waist,x+i-1,63+(i%3),t.light,2);
 }
 // Angled torso with a true tapered waist and articulated shoulder plates.
 const beltWidth=female?8:kind===4?11:10;
 const bodyPts=[[x-w-4,shoulder+3],[x-w+2,shoulder-3],[x-6,shoulder-4],[x+7,shoulder-4],[x+w-2,shoulder-2],[x+w+4,shoulder+3],[x+w-1,46],[x+beltWidth,53],[x-beltWidth,53],[x-w+1,45]];
 shape(bodyPts,braw?t.skinD:t.dark);
 if(braw){
  P([[x-w+2,shoulder+1],[x-4,shoulder-1],[x+4,shoulder-1],[x+w-2,shoulder+1],[x+w-2,44],[x+3,50],[x-7,49],[x-w+1,44]],t.skin);
  // Genuine chest or back muscles and scars, warm highlights.
  P([[x-w+3,shoulder+3],[x-2,shoulder+1],[x-2,39],[x-7,42],[x-w+4,39]],t.skinH);
  P([[x+3,shoulder+1],[x+w-3,shoulder+3],[x+w-3,39],[x+3,40]],t.skinH);
  L(x,shoulder+2,x,46,t.skinD,2);L(x-7,44,x+6,44,t.skinD);
  if(kind===4){L(x+4,36,x+9,43,"#924c43",2);L(x+5,36,x+9,42,"#d28771");}
  L(x-w+3,shoulder,x+8,51,"#43342f",5);L(x-w+3,shoulder+1,x+9,50,"#a48059",2);
 }else if(kind===5){
  // Layered gorget, ribbed cuirass, vambraces, center curse jewel.
  P([[x-w+1,shoulder+2],[x+w-1,shoulder+2],[x+w-4,43],[x+2,48],[x-w+5,45]],t.mid);
  P([[x-w+3,shoulder+3],[x-2,shoulder+1],[x+1,37],[x-w+4,42]],t.light);
  L(x-w+3,shoulder+3,x-1,36,EDGE,2);L(x+3,36,x+w-4,shoulder+3,STEEL,2);
  for(let i=0;i<3;i++){L(x-w+6,43+i*3,x+w-5,43+i*3,t.shadow,2);L(x-w+7,42+i*3,x+w-6,42+i*3,t.light);}
  if(!back){rim(x+(side?3:0),39,4,t.accent);}
 }else{
  P([[x-w+2,shoulder+1],[x-3,shoulder-1],[x+w-2,shoulder+1],[x+w-2,42],[x+beltWidth-1,51],[x-beltWidth+1,51],[x-w+2,42]],t.mid);
  P([[x-w+3,shoulder+2],[x-2,shoulder+1],[x+1,42],[x-beltWidth+2,50],[x-w+4,42]],t.light);
  if(kind===2){
   // Slim hunter's leather bodice with articulated scale panels.
   shape([[x-7,33],[x+7,33],[x+9,39],[x+6,45],[x+7,50],[x-7,50],[x-6,45],[x-9,40]],"#525e49",t.dark,1);
   L(x-7,34,x-6,41,t.hi);L(x+6,34,x+7,41,t.light);
   for(let i=0;i<4;i++){L(x-5,40+i*3,x+5,41+i*3,t.dark);R(x-3+i%2,41+i*3,2,1,t.trim);}
   L(x-w+2,shoulder,x+7,51,"#594638",4);L(x-w+3,shoulder+1,x+7,50,t.trim);
  }else if(kind===3){
   // High aristocratic collar, folded lapels, embroidered dark waistcoat.
   P([[x-w-3,shoulder-2],[x-7,shoulder-10],[x,shoulder+3],[x+7,shoulder-10],[x+w+3,shoulder-2],[x+w,39],[x+1,42],[x-w,39]],t.shadow);
   L(x-w-2,shoulder-1,x-7,shoulder-8,t.hi,2);L(x+7,shoulder-8,x+w+2,shoulder-1,t.hi,2);
   P([[x-8,33],[x,41],[x+8,33],[x+5,51],[x-5,51]],"#3d2938");L(x-7,34,x-1,40,t.light,2);L(x+7,34,x+2,40,t.light,2);
   for(let i=0;i<3;i++)rim(x,42+i*3,1.5,BRASS);
  }else if(kind===9){
   // Leather harness and crimson travelling scarf.
   P([[x-w+3,shoulder+3],[x+w-3,shoulder+3],[x+w-4,44],[x+beltWidth-1,49],[x-beltWidth+1,49]],"#81694f");
   for(let i=0;i<4;i++){L(x-8,36+i*3,x+8,36+i*3,"#5e4d44",1);R(x-5+i,37+i*3,2,1,t.trim);}
   L(x+w-4,shoulder,x-7,50,"#423633",4);L(x+w-3,shoulder,x-7,50,BRASS,1);
   P([[x-10,shoulder-2],[x+10,shoulder-2],[x+8,shoulder+4],[x-2,shoulder+3],[x-7,shoulder+9],[x-12,shoulder+7]],WINE);
   L(x-9,shoulder,x+7,shoulder,t.hi,1);rim(x+2,shoulder+3,2,BRASS);
  }else{
   // Embroidered priest/sorcerer mantles; unique center symbols.
   L(x-w+3,shoulder+1,x-6,52,t.trim,2);L(x+w-3,shoulder+1,x+6,52,t.trim,2);
   L(x-w+4,shoulder+2,x,39,t.hi,1);L(x+w-4,shoulder+2,x,39,t.hi,1);
   if(kind===6){diamond(x,39,4,t.trim);diamond(x,39,2,t.accent);L(x-5,45,x+5,45,t.light);}
   else{rim(x,41,4,kind===1?t.accent:t.hi);diamond(x,41,2,EDGE);for(let i=-5;i<=5;i+=5)R(x+i,47,2,2,t.trim);}
  }
 }
 // Independent dorsal surfaces: expose a warrior's shoulder blades and
 // strapped weapon harness, or a full embroidered cloak and heraldic plates.
 if(back){
  if(braw){
   P([[x-w+2,shoulder+1],[x-3,shoulder-1],[x+3,shoulder-1],[x+w-2,shoulder+1],[x+w-2,42],[x+beltWidth-1,50],[x-beltWidth+1,50],[x-w+2,42]],t.skinD);
   P([[x-w+3,shoulder+2],[x-2,shoulder+2],[x-2,40],[x-7,44],[x-w+4,39]],t.skin);
   P([[x+2,shoulder+2],[x+w-3,shoulder+2],[x+w-4,38],[x+6,44],[x+2,40]],t.skin);
   L(x-w+4,shoulder+3,x-4,37,t.skinH,2);L(x+4,37,x+w-4,shoulder+3,t.skinH,2);
   L(x,shoulder+2,x,49,"#67463c",2);L(x+w-4,shoulder+1,x-9,51,"#43342f",4);L(x+w-4,shoulder+1,x-9,51,BRASS,1);
   if(kind===4){L(x-8,43,x-4,47,WINE,2);L(x-7,43,x-3,46,t.skinH);}
  }else if(cape){
   const cw=kind===2?11:kind===6?12:kind===5?13:15;
   shape([[x-cw,shoulder-2],[x+cw,shoulder-2],[x+cw+2,49],[x+cw+4,66-alt],[x+5,73],[x-4,70],[x-cw-4,73+stroll*.35],[x-cw-2,50]],cape,t.shadow,2);
   P([[x-cw+1,shoulder],[x-3,shoulder+1],[x-4,56],[x-cw-3,70+stroll*.35],[x-cw,49]],t.dark);
   P([[x+2,shoulder],[x+cw-1,shoulder],[x+cw+1,49],[x+cw+2,64-alt],[x+5,70],[x+3,56]],t.mid);
   L(x-cw+1,shoulder+2,x-cw-2,69+stroll*.35,t.light,2);L(x+2,shoulder+3,x+5,68,t.shadow,2);
   L(x-cw-3,71+stroll*.35,x-4,69,t.trim,1);L(x+5,72,x+cw+2,64-alt,t.trim);
   if(kind===5){L(x,36,x,58,t.light,2);L(x-8,43,x+8,43,t.light,2);diamond(x,43,4,t.accent);}
   else if(kind===3){L(x-8,36,x,44,t.light,2);L(x+8,36,x,44,t.light,2);diamond(x,44,3,BRASS);L(x,47,x,59,t.trim);}
   else if(kind===9){L(x-10,32,x+11,59,"#645146",4);L(x-10,32,x+11,59,t.trim);rim(x+8,53,3,BRASS);}
   else{diamond(x,45,6,t.dark);diamond(x,45,4,t.trim);diamond(x,45,2,t.accent);L(x,49,x,62,t.trim);for(let i=0;i<3;i++)L(x-4,54+i*3,x+4,54+i*3,t.light);}
   if(kind===2){const qx=x+10;shape([[qx-4,28],[qx+5,31],[qx-3,57],[qx-10,54]],"#5c493b");P([[qx-3,30],[qx+3,32],[qx-4,54],[qx-8,53]],"#947452");L(qx-8,45,qx,47,BRASS,2);for(let j=-3;j<=3;j+=3){L(qx+j,30,qx+j+4,17,BONE);P([[qx+j+4,17],[qx+j+1,22],[qx+j+5,23]],t.hi);}L(x-cw+2,34,x+2,51,BRASS,2);}
  }
 }
 // Belt hardware, pouch and three visible carved buckles.
 shape([[x-beltWidth-1,50],[x+beltWidth+1,50],[x+beltWidth+1,54],[x-beltWidth-1,54]],"#443832",INK,1);
 L(x-beltWidth,51,x+beltWidth,51,t.trim);rim(x+(side?3:0),52,3,BRASS);R(x+(side?3:0),51,1,2,t.dark);
 if(!side&&!robe){R(x-12,52,3,4,t.shadow);R(x-11,52,2,1,t.light);}
 // Head atop raised neck / hood is drawn after collar, before weapon hands.
 R(x-4,headY+17,8,8,t.skinD);head(T,kind,t,side?x+1:x,headY,side,back,stage);
 // Padded articulated arms with elbow bend. True attack poses vary hand
 // radius/direction per class. Rear has nape + cloak details over cuffs.
 let hands=[];
 for(const sign of [-1,1]){
  const near=sign===1||!side;
  const ax=side?x+sign*(w-1):x+sign*(w+1),ay=shoulder+3;
  const swing=sign*stroll*.7;
  const hx=side?(sign===1?x+w+5+(active?3:0):x-w-4+(active?3:0)):x+sign*(w+5+(active?2:0));
  let hy=ay+12+swing+(wind?-6:active?(stage===1?-8:1):recover?3:0);
  if(kind===2){hy=ay+9+(wind||active?-4:0)+sign*2;}
  if(kind===9){hy=ay+11+(stage===1?-10:stage===2?-6:wind?-3:recover?2:0)+sign*2;}
  if(braw&&sign===-1&&kind===0)hy=ay+12+swing;
  if(kind===5&&sign===-1)hy=ay+9;
  const ex=(ax+hx)*.5+(side?-2:sign*3),ey=(ay+hy)*.5+3;
  L(ax,ay,ex,ey,INK,9);L(ex,ey,hx,hy,INK,8);
  L(ax,ay,ex,ey,braw?t.skinD:near?t.mid:t.dark,6);L(ex,ey,hx,hy,braw?t.skin:near?t.light:t.mid,5);
  L(ax-1,ay-1,ex-1,ey-2,braw?t.skinH:t.hi,2);
  if(kind===0||kind===4||kind===5){
   // Distinct pauldrons: fur/scales, wolf-snouted hide, forged black plate.
   if(kind===4&&sign===-1){
    shape([[ax-8,ay-4],[ax-5,ay-9],[ax+3,ay-8],[ax+7,ay-3],[ax+6,ay+6],[ax+2,ay+4],[ax-3,ay+9],[ax-8,ay+3]],FUR);
    P([[ax-6,ay-4],[ax-4,ay-7],[ax+3,ay-6],[ax+5,ay-2],[ax-4,ay+2]],"#a49985");
    R(ax-6,ay-2,3,2,INK);R(ax+3,ay,2,2,INK);R(ax-7,ay+2,2,4,BONE);
   }else{
    shape([[ax-7,ay-3],[ax-4,ay-7],[ax+5,ay-6],[ax+7,ay-2],[ax+5,ay+4],[ax,ay+7],[ax-6,ay+4]],kind===5?t.metal:"#817465");
    P([[ax-5,ay-3],[ax-3,ay-5],[ax+4,ay-4],[ax+4,ay],[ax-1,ay+2],[ax-5,ay+1]],kind===5?t.light:"#b7a18a");
    L(ax-5,ay-2,ax+4,ay-3,EDGE,1);L(ax-3,ay+3,ax+4,ay+1,t.shadow,1);
    for(let i=-4;i<=4;i+=4)R(ax+i,ay+2,1,2,BRASS);
   }
  }else{
   shape([[ax-5,ay-3],[ax-3,ay-6],[ax+4,ay-5],[ax+5,ay],[ax+3,ay+3],[ax-5,ay+2]],t.light,t.dark,1);
   L(ax-3,ay-4,ax+3,ay-4,t.trim,1);R(ax+1,ay,2,1,t.hi);
  }
  if(kind===5){R(hx-3,hy-3,6,5,t.metal);R(hx-2,hy-2,3,1,EDGE);}
  else{
   R(hx-4,hy-4,8,5,t.shadow);L(hx-3,hy-2,hx+3,hy-2,t.trim,2);R(hx-2,hy+1,5,5,t.skinD);R(hx-1,hy+1,3,3,t.skin);R(hx-1,hy+1,2,1,t.skinH);
  }
  hands.push({x:hx,y:hy+2,sg:sign});
 }
 // Directional attack pose atlas: weapon trajectory tied to the hand, and
 // the class-specific effects never obscure its human silhouette.
 const lh=hands[0],rh=hands[1],frontAngle=wind?-2.65:stage===1?-.25:stage===2?.73:recover?-1.03:-1.43;
 if(kind===0){
  axe(T,rh.x-2,rh.y,back?-1.9:side?frontAngle:frontAngle-.12,true,t.accent);
 }else if(kind===4){
  axe(T,lh.x+1,lh.y,back?-1.9:stage===1?-2.7:side?-1.7:-1.9,false,t.accent);
  axe(T,rh.x-1,rh.y,back?-1.4:frontAngle,false,t.accent);
 }else if(kind===1||kind===6)staff(T,rh.x,rh.y,kind,stage,t);
 else if(kind===2)bow(T,side?rh.x-4:rh.x-1,rh.y,stage,t,back,side);
 else if(kind===5){shield(T,lh.x,lh.y,t,back,side);sword(T,rh.x-5,rh.y,back?-1.65:frontAngle,t);}
 else if(kind===3&&stage>=0){
  const hx=rh.x+(side?5:2),hy=rh.y-2;diamond(hx,hy,4,"#743f55");diamond(hx,hy,2,t.accent);
  const a=stage===1?7:stage===2?10:4;P([[hx-a,hy-3],[hx-4,hy-4],[hx,hy],[hx+4,hy-4],[hx+a,hy-3],[hx+5,hy+4],[hx,hy+2],[hx-5,hy+4]],t.dark);
  L(hx-a,hy-3,hx-4,hy-4,t.hi);L(hx+a,hy-3,hx+4,hy-4,t.hi);diamond(hx,hy,2,t.accent);
 }else if(kind===7&&stage>=0){
  magic(T,lh.x-1,lh.y+4,t,stage,kind);magic(T,rh.x+1,rh.y+4,{...t,accent:"#b2a4d8"},stage,kind);
 }else if(kind===9&&active&&!back){
  // The hero speaks the echo: three hollow, fading waves from the mouth.
  const sx=side?x+12:x,sy=headY+16;
  for(let j=1;j<=3;j++){const v=4+j*3;if(side){S([[sx+v,sy-v*.55],[sx+v+2,sy],[sx+v,sy+v*.55]],j===1?t.accent:t.mid,1);}else{S([[sx-v,sy+v*.38],[sx-v*.5,sy+v*.75],[sx+v*.5,sy+v*.75],[sx+v,sy+v*.38]],j===1?t.accent:t.mid,1);}}
 }
}
// Hero 0 only: a hand-made faceted 80px warrior, row 3 visual direction.
function barbarianRow3(T,t,side,back,frame,stage){
 const {R,P,L,S,O,shape,diamond}=T;
 const col={ink:"#211d20",shade:"#372b29",hide:"#553a2c",leather:"#79533a",light:"#aa7850",fur:"#756353",furHi:"#c0a986",furLit:"#e2ceb0",red:"#72413b",redHi:"#a66755",steel:"#70888d",steelHi:"#cad2c4",skin:"#ba805d",skinD:"#795043",skinH:"#dba57e",hair:"#4c322c",hairH:"#80553d",brass:"#b49861"};
 const {ink,shade,hide,leather,light,fur,furHi,furLit,red,redHi,steel,steelHi,skin,skinD,skinH,hair,hairH,brass}=col;
 const phase=[0,3,5,0,-3,-5][frame],lift=[0,1,2,1,1,2][frame],inMotion=frame!==0&&frame!==3;
 const strike=stage===1||stage===2,wind=stage===0,recover=stage===3,attack=stage>=0;
 const x=side?39:39,bob=lift?1:0,lean=strike?(side?3:2):wind?-1:0;
 const h=x+lean,y=10+bob+(wind?-1:0),shoulder=30+bob,hips=50;
 // Legs: independent femur/shin/boot shapes. Alternating lift and plant.
 function leg(s,far){
   const q=s*phase;const cx=x+s*(side?4.5:6.5),ky=61+(side?Math.abs(q)*.2:q*.32),fx=side?cx+q*1.35:cx+s*q*.40;
   const fy=74-((inMotion&&q>0)?Math.abs(q)*.85:frame===3&&s===1?1:0),k=side?(cx+fx)*.5+q*.4:cx+s*.8;
   const a=far?shade:hide,b=far?hide:leather,c=far?leather:light;
   shape([[cx-5,hips-2],[cx+5,hips-2],[k+5,ky-1],[k+4,ky+1],[fx+4,fy-6],[fx+3,fy],[fx-4,fy],[fx-5,fy-7],[k-4,ky+1]],a,ink,1);
   P([[cx-3,hips],[cx+3,hips],[k+3,ky-1],[k-1,ky+2],[k-3,ky-2]],b);
   P([[k-3,ky+2],[k+3,ky+2],[fx+2,fy-7],[fx-3,fy-7]],b);
   L(k-3,ky-2,k+2,ky-1,c);L(fx-2,fy-8,fx+3,fy-7,shade);
   // Fur boot cuff, dark leather ankle and accented toe/sole.
   shape([[fx-5,fy-9],[fx-3,fy-11],[fx+3,fy-10],[fx+5,fy-7],[fx+1,fy-5],[fx-5,fy-6]],far?fur:furHi,ink,1);
   L(fx-4,fy-8,fx+2,fy-9,far?light:furLit);
   shape([[fx-4,fy-6],[fx+3,fy-6],[fx+4,fy-1],[fx+(side?8:6),fy+1],[fx+(side?7:5),fy+2],[fx-5,fy+2],[fx-6,fy]],shade,ink,1);
   P([[fx-4,fy-5],[fx+2,fy-5],[fx+3,fy-1],[fx-4,fy]],b);
   L(fx-4,fy-3,fx+2,fy-3,brass);L(fx-4,fy+1,fx+(side?6:4),fy+1,far?hide:light);
 }
 leg(side?-1:1,true);leg(side?1:-1,false);
 // Worn asymmetrical fur and cloth at waist, leaves knees visible.
 shape([[x-12,hips-3],[x+10,hips-3],[x+13,57-phase*.25],[x+8,62-phase*.3],[x+2,58],[x-3,63+phase*.3],[x-5,59],[x-12,61-phase*.25],[x-14,55]],hide,ink,1);
 P([[x-10,hips-1],[x-5,hips-1],[x-2,56],[x-6,61+phase*.25],[x-8,57],[x-13,59]],furHi);
 P([[x-10,hips],[x-5,hips],[x-5,56],[x-8,54],[x-10,57]],furLit);
 P([[x+2,hips],[x+8,hips],[x+6,63-phase*.3],[x+2,66-phase*.25],[x+1,59],[x-1,62]],red);
 L(x+3,hips+1,x+4,62-phase*.25,redHi);
 L(x-10,53,x-11,57,fur);L(x-7,54,x-5,59,fur);
 // Narrowed tapered torso, bare upper chest with strong, shallow anatomical facets.
 const w=side?10:14;
 shape([[h-w-3,shoulder+2],[h-w+1,shoulder-3],[h-6,shoulder-4],[h+6,shoulder-4],[h+w,shoulder-1],[h+w+3,shoulder+4],[h+w-1,41],[x+9,hips],[x-9,hips],[h-w+1,42]],skinD,ink,1);
 P([[h-w+1,shoulder],[h-3,shoulder-2],[h+1,31],[h+w-2,shoulder],[h+w-1,38],[h+5,42],[x+7,49],[x-7,49],[h-w+2,41]],skin);
 if(back){
   P([[h-w+2,shoulder+1],[h-2,shoulder],[h-2,39],[h-6,43],[h-w+2,39]],skinH);
   P([[h+2,shoulder],[h+w-2,shoulder+1],[h+w-2,39],[h+6,43],[h+2,39]],skinD);
   L(h,shoulder+1,x,46,shade);L(h+w-4,shoulder+1,x-8,49,hide,4);L(h+w-4,shoulder+1,x-8,49,light);
 }else{
   P([[h-w+2,shoulder+2],[h-2,shoulder],[h-1,37],[h-6,40],[h-w+2,38]],skinH);
   P([[h+2,shoulder],[h+w-2,shoulder+2],[h+w-2,37],[h+5,39],[h+2,37]],skinH);
   L(h,shoulder+1,h,39,skinD);L(h-5,42,h+5,41,skinD);
   P([[h-6,40],[h-2,41],[h-1,45],[h-5,46]],skinH);
   // Cross-body dark leather shoulder harness, bronze circular fastener.
   L(h-w+3,shoulder-1,x+8,49,ink,5);L(h-w+3,shoulder-1,x+8,49,leather,3);
   L(h-w+3,shoulder-2,x+8,48,light);
   O(h-4,shoulder+6,3,3,shade);O(h-4,shoulder+6,2,2,brass);R(h-4,shoulder+5,1,2,ink);
 }
 // Waist belt, curved leather and metal buckle; tuck swordless sash at side.
 shape([[x-10,47],[x+10,47],[x+11,51],[x+8,54],[x-9,54],[x-11,51]],shade,ink,1);
 L(x-8,49,x+9,49,light);shape([[x-3,49],[x+3,48],[x+4,52],[x-3,53]],brass,ink,1);R(x-1,50,3,2,hide);
 shape([[x-12,51],[x-7,51],[x-7,56],[x-12,57]],leather,ink,1);R(x-11,53,2,1,brass);
 // Head deliberately narrower than old square head, swept hair and pointed beard.
 let hx=h+(side?2:0);
 P([[hx-4,y+17],[hx+5,y+17],[hx+5,shoulder],[hx-5,shoulder]],skinD);
 shape([[hx-8,y+5],[hx-7,y+1],[hx-3,y-2],[hx+4,y-2],[hx+8,y+1],[hx+9,y+7],[hx+7,y+16],[hx+3,y+20],[hx-4,y+19],[hx-8,y+14]],hair,ink,1);
 if(back){
   P([[hx-7,y+4],[hx-5,y],[hx+1,y-1],[hx+6,y+1],[hx+7,y+12],[hx+3,y+17],[hx-5,y+16]],hairH);
   P([[hx-6,y+5],[hx-2,y+2],[hx+1,y+14],[hx-4,y+16]],hair);
   L(hx+3,y+2,hx+4,y+13,hair,2);P([[hx-3,y+16],[hx+3,y+16],[hx+4,y+20],[hx-4,y+20]],skinD);
 }else if(side){
   shape([[hx-2,y+4],[hx+5,y+3],[hx+8,y+6],[hx+8,y+9],[hx+11,y+11],[hx+7,y+12],[hx+8,y+16],[hx+4,y+19],[hx-1,y+17],[hx-3,y+12]],skinD,ink,1);
   P([[hx,y+4],[hx+5,y+4],[hx+6,y+8],[hx+9,y+10],[hx+5,y+11],[hx+5,y+15],[hx+1,y+15]],skin);
   L(hx+2,y+8,hx+7,y+8,shade);R(hx+5,y+9,2,1,furLit);R(hx+6,y+9,1,1,ink);
   P([[hx-2,y+11],[hx+2,y+13],[hx+7,y+12],[hx+7,y+17],[hx+4,y+22],[hx+1,y+22],[hx-2,y+18]],hair);
   L(hx+3,y+15,hx+4,y+20,hairH);R(hx-3,y+9,2,3,skin);
 }else{
   P([[hx-6,y+5],[hx+6,y+5],[hx+7,y+10],[hx+5,y+14],[hx+2,y+17],[hx-3,y+17],[hx-6,y+13]],skinD);
   P([[hx-5,y+5],[hx+5,y+5],[hx+5,y+11],[hx+3,y+13],[hx-4,y+13],[hx-5,y+10]],skin);
   P([[hx-5,y+5],[hx+4,y+5],[hx+3,y+7],[hx-4,y+8]],skinH);
   L(hx-5,y+8,hx-2,y+9,shade);L(hx+2,y+9,hx+5,y+8,shade);
   R(hx-4,y+9,2,1,furLit);R(hx+3,y+9,2,1,furLit);R(hx-3,y+9,1,1,ink);R(hx+3,y+9,1,1,ink);
   L(hx,y+9,hx-1,y+12,skinD);R(hx,y+11,1,1,skinH);
   P([[hx-6,y+12],[hx-3,y+14],[hx,y+13],[hx+3,y+14],[hx+6,y+12],[hx+6,y+17],[hx+3,y+20],[hx+1,y+23],[hx-2,y+22],[hx-5,y+19]],hair);
   L(hx-4,y+15,hx-2,y+19,hairH);L(hx+3,y+15,hx+1,y+20,hairH);R(hx-2,y+15,4,1,skinD);
 }
 // Swept irregular fringe, layered strands, not a helmet-like square cap.
 if(!back){
   P([[hx-9,y+3],[hx-7,y-1],[hx-2,y-3],[hx+4,y-2],[hx+8,y+1],[hx+7,y+5],[hx+2,y+3],[hx-1,y+5],[hx-5,y+3],[hx-8,y+7]],hair);
   S([[hx-7,y+2],[hx-3,y-1],[hx+1,y],[hx+3,y+2]],hairH);
   S([[hx-2,y-2],[hx+3,y-1],[hx+6,y+2]],light);L(hx-5,y+2,hx-1,y+1,hairH);
 }
 // Arms articulated with tapered muscle polygons and cuff/hand geometry.
 const hands=[];
 for(const sign of [-1,1]){
   const far=side&&sign<0,ax=h+sign*(w+1),ay=shoulder+2;
   let hx=side?x+sign*11+(sign===1?9:0):x+sign*(sign===1?23:17);
   let hy=47-sign*phase*.55;
   if(sign===1){if(wind){hx=x+10;hy=34;}else if(stage===1){hx=x+7;hy=38;}else if(stage===2){hx=x+4;hy=43;}else if(recover){hx=x+13;hy=48;}}
   const ex=(ax+hx)/2+sign*4,ey=(ay+hy)/2+2;
   shape([[ax-4,ay-1],[ax+3,ay-1],[ex+4,ey-2],[ex+3,ey+3],[hx+3,hy-2],[hx+4,hy+2],[hx-4,hy+3],[hx-5,hy-2],[ex-3,ey+1],[ax-4,ay+3]],far?skinD:skin,ink,1);
   P([[ax-3,ay],[ax+1,ay],[ex+1,ey-2],[ex-2,ey],[ax-3,ay+2]],far?skin:skinH);
   P([[ex-1,ey+1],[ex+2,ey+1],[hx+2,hy-1],[hx-2,hy]],far?skinD:skinH);
   // Left shoulder wears a layered shaggy pelt, right is exposed leather.
   const furSign=back?1:-1;
   if(sign===furSign){
     shape([[ax-8,ay-4],[ax-5,ay-8],[ax-2,ay-7],[ax+3,ay-8],[ax+7,ay-5],[ax+6,ay-1],[ax+8,ay+3],[ax+4,ay+2],[ax+3,ay+6],[ax,ay+3],[ax-3,ay+7],[ax-4,ay+3],[ax-8,ay+5],[ax-7,ay+1]],fur,ink,1);
     P([[ax-6,ay-4],[ax-3,ay-6],[ax+3,ay-6],[ax+5,ay-3],[ax+2,ay-1],[ax-2,ay+2],[ax-5,ay]],furHi);
     P([[ax-5,ay-4],[ax-2,ay-6],[ax+2,ay-5],[ax,ay-3],[ax-3,ay]],furLit);
     for(const [a,b] of [[-5,-1],[-2,1],[2,0],[4,-3],[-1,-3]])L(ax+a,ay+b,ax+a-1,ay+b+3,furHi);
   }else{
     shape([[ax-4,ay-3],[ax+1,ay-5],[ax+4,ay-3],[ax+4,ay+1],[ax,ay+3],[ax-4,ay+1]],hide,ink,1);
     L(ax-3,ay-3,ax+2,ay-3,light);R(ax+1,ay,1,1,brass);
   }
   shape([[hx-4,hy-4],[hx+3,hy-5],[hx+4,hy+1],[hx+2,hy+3],[hx-4,hy+2]],shade,ink,1);
   L(hx-3,hy-3,hx+3,hy-3,leather,2);L(hx-3,hy,hx+3,hy,brass);
   shape([[hx-3,hy+1],[hx+2,hy+1],[hx+3,hy+5],[hx+1,hy+6],[hx-3,hy+5]],skinD,ink,1);R(hx-2,hy+2,3,2,skin);
   hands.push({x:hx,y:hy+3});
 }
 const hand=hands[1],a=wind?-2.2:stage===1?-.7:stage===2?.88:recover?-1.05:side?-1.44:-1.55;
 // Crescent weathered blade attached to the socket, swung as one weapon.
 const ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;let scale=1;
 for(const A of [-13,36])for(const B of [-15,7]){const xx=A*ux+B*vx,yy=A*uy+B*vy;if(xx>0)scale=Math.min(scale,(78-hand.x)/xx);if(xx<0)scale=Math.min(scale,(hand.x-2)/-xx);if(yy>0)scale=Math.min(scale,(78-hand.y)/yy);if(yy<0)scale=Math.min(scale,(hand.y-2)/-yy);}
 const pt=(A,B)=>[hand.x+(A*ux+B*vx)*scale,hand.y+(A*uy+B*vy)*scale],poly=(ps,c)=>P(ps.map(q=>pt(...q)),c),line=(A,B,C,D,c,w)=>L(...pt(A,B),...pt(C,D),c,w);
 line(-13,0,30,0,ink,5);line(-12,0,31,0,hide,3);line(-12,-1,30,-1,light,1);
 for(let i=-9;i<7;i+=3)line(i,-1,i+1,1,shade,1);
 shape([[20,-1],[22,-6],[19,-13],[24,-15],[30,-15],[36,-12],[32,-8],[30,-3],[32,2],[28,6],[24,4],[23,1]].map(q=>pt(...q)),steel,ink,1);
 poly([[21,-12],[24,-14],[30,-14],[34,-12],[32,-10],[27,-10],[22,-8]],"#92a6a1");
 poly([[23,-6],[28,-7],[30,-3],[28,2],[24,2]],"#42585d");
 S([pt(20,-12),pt(24,-14),pt(30,-14),pt(35,-12)],steelHi,1);
 line(23,-7,26,-9,steelHi,1);line(24,-2,24,2,brass,2);line(27,-4,29,-5,brass,1);
 // Finger over the handle anchors the weapon to the grip.
 R(hand.x-2,hand.y-1,3,3,skin);R(hand.x-2,hand.y-1,2,1,skinH);
}

function sprite(kind,dir,frame,stage){
 if(!Number.isInteger(kind)||kind<0||kind>=palettes.length)return null;
 dir=((Number(dir)|0)%4+4)%4;frame=((Number(frame)|0)%6+6)%6;stage=clamp(Number(stage)|0,-1,4);
 const key=kind+":"+dir+":"+frame+":"+stage;
 if(cache.has(key)){const c=cache.get(key);cache.delete(key);cache.set(key,c);return c;}
 const c=document.createElement("canvas");c.width=c.height=SIZE;
 const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const t=palettes[kind],T=workshop(g,dir===3),side=dir===1||dir===3,back=dir===2;
 if(kind===0)barbarianRow3(T,t,side,back,frame,stage);else if(kind===8)arachnid(T,t,side,back,frame,stage);else humanoid(T,kind,t,side,back,frame,stage);
 cache.set(key,c);while(cache.size>CAP)cache.delete(cache.keys().next().value);
 return c;
}
window.HeroArtV2=Object.freeze({sprite,stats:()=>({entries:cache.size,limit:CAP,size:SIZE})});
})();
