/* GRIMBORN | Ash & Iron — material-driven weapon atlas and world-space VFX.
   Original procedural illustration. Cached 96px assets; no simulation or RNG.
   Danger/safe area footprints always use the supplied collision coordinates. */
(function(root){
"use strict";
const PI=Math.PI,TAU=PI*2,CACHE=new Map(),MAX=288,S=96;
const P={
 iron:["#25282d","#555e63","#9ea7a4","#dedbc6"],brass:["#382e20","#8d7046","#c0a376","#f3dfb2"],
 flame:["#422829","#9a4735","#d2874e","#ffe3a3"],ice:["#273b48","#527a86","#a2bfc1","#e4e6d3"],
 poison:["#242e26","#526648","#a2ad62","#e2dca6"],void:["#28222f","#665269","#b1a1b0","#e6d8d1"],
 blood:["#2a2029","#693d48","#a8686d","#e9b9a2"],wind:["#293638","#607976","#b5c6b5","#e4e7d8"],
 bone:["#302d2d","#796e60","#bcb09a","#e9e1c4"],cloth:["#211f29","#5a515e","#a09aa2","#e2d4d0"]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const quality=()=>root.gameSettings?.graphics==="low"?0:root.gameSettings?.graphics==="medium"?1:2;
function poly(c,p,fill,stroke=null,w=1){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();
 c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin="round";c.stroke();}
}
function line(c,p,col,width=1){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=col;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";c.stroke();}
function oval(c,x,y,rx,ry,col,stroke=false,w=1){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){c.strokeStyle=col;c.lineWidth=w;c.stroke();}else{c.fillStyle=col;c.fill();}}
function grad(c,x,y,xx,yy,p){const g=c.createLinearGradient(x,y,xx,yy);g.addColorStop(0,p[0]);g.addColorStop(.31,p[1]);g.addColorStop(.55,p[2]);g.addColorStop(.70,p[3]);g.addColorStop(1,p[1]);return g;}
function atlas(key,paint){if(CACHE.has(key))return CACHE.get(key);const cv=document.createElement("canvas");cv.width=cv.height=S;const c=cv.getContext("2d");c.scale(2,2);c.translate(24,24);paint(c);CACHE.set(key,cv);if(CACHE.size>MAX)CACHE.delete(CACHE.keys().next().value);return cv;}
function plate(c,shape,p,s=1){poly(c,shape,grad(c,-6,-12,8,7,p),p[0],s);}
function blade(c,e=false,type="spear"){
 const metal=e?P.brass:P.iron;
 if(type==="arrow"){
  line(c,[-18,0,12,0],"#1b1e22",3.1);line(c,[-18,-.4,12,-.4],"#a78e69",1.3);
  for(const s of [-1,1]){poly(c,[-19,0,-18,s*4,-13,s*4,-8,0],"#876052","#30282b",.7);line(c,[-17,s*3,-11,s*.5],"#c6a37c",.7);}
  plate(c,[9,-3,19,0,9,3,11,0],metal,.8);line(c,[11,-1,18,0],metal[3],.65);
 }else if(type==="dagger"){
  line(c,[-18,0,-3,0],"#211b1b",5);line(c,[-18,0,-3,0],"#926c48",2.4);
  for(let i=0;i<4;i++)line(c,[-15+i*2,-1.3,-13+i*2,1.3],"#513a2b",.8);
  plate(c,[-7,-6,-3,-5,-2,5,-7,6],P.brass,1);
  plate(c,[-2,-3,12,-5,20,0,12,5,-2,3],metal,.9);line(c,[-1,-1,12,-3,19,0],metal[3],.6);line(c,[-1,1,16,0],metal[0],.6);
  if(e)poly(c,[3,-2,7,-4,9,-2,7,0],P.blood[2]);
 }else if(type==="spear"){
  line(c,[-23,0,8,0],"#1c1c20",4);line(c,[-22,-.5,8,-.5],"#968064",2.0);
  for(let i=0;i<3;i++)line(c,[-13+i*2,-1.6,-14+i*2,1.6],"#ccad78",1.3);
  plate(c,[2,-3,6,-3,6,3,2,3],P.brass,.75);
  plate(c,[5,-4,13,-6,23,0,13,6,5,4,8,0],metal,1);
  line(c,[8,0,23,0],metal[0],.6);line(c,[9,-1,13,-5,21,-.5],metal[3],.7);
 }
}
function faceted(c,p,kind="ice",e=false){const t=e&&kind!=="ice"?P.void:p; 
 const shape=kind==="ice"?[-18,0,-11,-7,2,-11,15,-5,20,0,7,10,-8,8]:[-15,0,-5,-8,8,-7,17,0,8,8,-4,9];
 poly(c,shape,t[0],t[0],1.7);poly(c,shape,grad(c,-10,-8,10,7,t));
 poly(c,[-11,-6,2,-10,17,-2,1,-1],t[2]);poly(c,[1,-1,17,-2,7,9,-1,5],t[1]);
 line(c,[-11,-6,2,-10,17,-2],t[3],1);line(c,[2,-10,1,-1,7,9],t[0],.85);
 if(e)for(let i=0;i<3;i++){let x=-9+i*7;poly(c,[x,-2,x+2,-5,x+4,-2,x+2,1],p[3]);}
}
function orb(c,p,e=false,fire=false){
 if(fire){
  // A burning coal with lick-shaped flames, never a ball of neon.
  poly(c,[-19,2,-14,-2,-18,-8,-7,-4,-1,-12,2,-5,10,-7,17,-1,13,8,2,11,-8,7,-18,10,-12,4],p[0]);
  poly(c,[-16,1,-7,-2,-4,-8,1,-3,9,-5,15,0,11,7,1,9,-8,5],p[1]);
  poly(c,[-9,1,-1,-5,4,-4,8,-6,12,0,7,6,0,5],p[2]);
  poly(c,[-1,-2,5,-4,11,0,5,4,0,3],p[3]);
  if(e){line(c,[-4,8,-8,12,-14,8],P.bone[2],.9);line(c,[4,-7,8,-12,12,-8],p[2],1.3);}
 }else{
  oval(c,0,0,12,9,p[0]);oval(c,0,0,10,7,grad(c,-8,-6,9,9,p));
  faceted(c,p,"magic",false);
  c.save();c.rotate(.4);oval(c,0,0,15,10,p[2],true,.8);c.restore();
  if(e){for(let j=0;j<4;j++){let a=j*PI/2;poly(c,[Math.cos(a)*17,Math.sin(a)*13,Math.cos(a+.13)*12,Math.sin(a+.13)*9,Math.cos(a-.13)*12,Math.sin(a-.13)*9],p[3]);}}
 }
}
function flask(c,e){
 c.save();c.rotate(.12);
 // Glass amphora, projecting neck and wax seal.
 const shape=[-16,0,-14,-7,-7,-11,2,-9,7,-4,12,-4,12,4,7,4,2,9,-7,11,-14,7];
 poly(c,shape,"#253b37","#1f2628",1.8);
 poly(c,[-13,0,-12,-6,-6,-9,1,-7,5,-2,11,-2,11,3,5,3,2,7,-7,9,-12,6],grad(c,-5,-9,-5,10,e?P.void:P.poison));
 poly(c,[-13,2,-5,-1,2,3,5,2,2,7,-7,9,-12,5],e?"#6d777e":"#737e39");
 line(c,[-12,-5,-8,-8,0,-6],P.poison[3],1.2);
 for(let i=0;i<3;i++)oval(c,-8+i*4,4-i*2,1.2,1.1,e?P.void[3]:P.poison[3]);
 plate(c,[11,-4,15,-3,15,3,11,4],P.brass,.8);
 line(c,[13,-2,12,2],"#633c38",1.6);
 c.restore();
}
function bird(c,e,frame,bat=false){
 const p=bat?(e?P.blood:P.void):(e?P.bone:P.cloth);
 const flap=[1,.72,.24,-.20,.32,.82][frame%6];
 function wing(s){
  const h=7+13*flap,k=s*h;
  if(bat){
   poly(c,[-5,s*2,-1,k*.58,8,k,5,k*.88,-1,k*.75,-4,k*.9,-7,k*.43,-13,k*.56,-10,s*3],p[0],p[0],1);
   poly(c,[-4,s*2,0,k*.58,7,k*.9,3,k*.77,-2,k*.66,-5,k*.79,-8,k*.36,-12,k*.47,-9,s*3],p[1]);
   line(c,[-3,s*3,0,k*.58,7,k*.9],p[2],.9);line(c,[0,k*.58,-5,k*.79],p[0],.7);
  }else{
   const feathers=[-6,-12,-17,-13,-9];
   poly(c,[-3,s*2,0,k*.58,7,k,-3,k*.9,-12,k*.82,-22,k*.36,-17,s*2],p[0],p[0],1.2);
   for(let i=0;i<feathers.length;i++){const fx=feathers[i],fy=k*(.90-i*.12);poly(c,[-3+i*.6,s*3,fx+5,fy*.88,fx,fy,fx+1,fy*.6],i%2?p[1]:p[2],p[0],.55);}
   line(c,[-3,s*2,0,k*.58,7,k],p[2],.7);
  }
 }
 wing(-1);wing(1);
 poly(c,[-18,-2,-6,-4,8,-3,13,0,7,4,-6,5,-18,2,-13,0],p[0],p[0],1);
 poly(c,[-10,-2,-2,-4,8,-2,10,1,1,3,-7,2],p[1]);line(c,[-7,-1,3,-2,8,0],p[2],.8);
 oval(c,10,0,5,4,p[0]);oval(c,10,-1,4,2.7,p[1]);if(bat){
  poly(c,[7,-2,6,-7,11,-3,13,-3,16,-7,15,-2],p[0]);poly(c,[8,-3,8,-5,10,-3],p[2]);poly(c,[14,-3,15,-5,14,-3],p[2]);
  oval(c,12,-1,1,1,"#e2af83");oval(c,13.8,-1,.75,.9,"#e2af83");
 }else{poly(c,[13,-1,21,0,14,2],P.brass[2],p[0],.55);oval(c,12,-1.7,1,1,e?"#e8c586":"#b58a73");}
}
function ringBlade(c,e){const p=e?P.brass:P.iron;
 c.beginPath();c.arc(0,0,14,0,TAU);c.arc(0,0,8,0,TAU,true);c.fillStyle=p[0];c.fill();
 c.beginPath();c.arc(0,0,13,0,TAU);c.arc(0,0,9,0,TAU,true);c.fillStyle=grad(c,-8,-9,8,10,p);c.fill();
 for(let i=0;i<(e?8:5);i++){const a=i*TAU/(e?8:5);c.save();c.rotate(a);plate(c,[8,-4,16,-3,20,0,16,3,8,4,10,0],p,.65);line(c,[11,-1,19,0],p[3],.65);c.restore();}
 oval(c,0,0,10,10,p[2],true,.65);if(e)oval(c,0,0,5,5,P.void[2],true,1.2);
}
function gear(c,kind,e){
 const p=e?P.brass:P.iron;
 if(kind==="dagger"){blade(c,e,"dagger");return;}
 if(kind==="hammer"){
  line(c,[0,20,0,-14],"#252126",6);line(c,[-.5,19,-.5,-11],"#8a6e4d",3.3);
  for(let i=0;i<6;i++)line(c,[-2,5+i*2,2,7+i*2],"#4b382d",1.1);
  plate(c,[-18,-13,-13,-17,13,-17,18,-13,18,-3,13,1,-13,1,-18,-3],p,1.2);
  poly(c,[-17,-12,-13,-15,13,-15,17,-12,-13,-11],p[2]);
  plate(c,[-5,-16,5,-16,5,1,-5,1],P.brass,.9);line(c,[-2,-9,0,-12,2,-9,0,-6,-2,-9],p[3],.8);
  if(e){plate(c,[-22,-14,-17,-16,-17,0,-22,-2],P.brass);plate(c,[22,-14,17,-16,17,0,22,-2],P.brass);}
 }else if(kind==="lantern"){
  c.beginPath();c.arc(0,-14,5,PI,TAU);c.strokeStyle=p[2];c.lineWidth=2;c.stroke();
  poly(c,[-11,-11,11,-11,13,-7,10,12,7,17,-7,17,-10,12,-13,-7],p[0],p[0],1);
  poly(c,[-9,-7,9,-7,7,12,-7,12],grad(c,-7,9,8,-7,P.flame));
  poly(c,[-2,11,-5,5,-3,1,0,-5,2,1,5,4,3,10],P.flame[3]);
  for(let x of [-7,0,7])line(c,[x,-7,x*.75,12],p[1],1.5);
  plate(c,[-13,-11,-9,-14,9,-14,13,-11,12,-8,-12,-8],p,.8);
  plate(c,[-11,12,11,12,8,17,-8,17],p,.8);
 }else if(kind==="bone"){
  poly(c,[-13,-13,0,-18,13,-13,12,5,0,19,-12,5],P.bone[0],P.iron[0],1.2);
  plate(c,[-11,-11,0,-15,11,-11,9,4,0,15,-9,4],e?P.brass:P.bone);
  oval(c,0,-2,7,8,P.bone[1]);oval(c,0,-3,6,6,P.bone[3]);oval(c,-2.8,-4,1.8,2,P.bone[0]);oval(c,2.8,-4,1.8,2,P.bone[0]);poly(c,[-1.5,0,0,-2,1.5,0],P.bone[0]);
  line(c,[-4,3,4,3],P.bone[0],1);line(c,[-2,3,-2,6],P.bone[0],.8);line(c,[2,3,2,6],P.bone[0],.8);
 }else if(kind==="mine"){
  for(let i=0;i<6;i++){c.save();c.rotate(i*PI/3);plate(c,[-2,-16,2,-16,3,-8,-3,-8],p,.8);c.restore();}
  oval(c,0,0,14,14,p[0]);oval(c,0,0,12,12,grad(c,-8,-8,8,9,p));oval(c,0,0,8,8,"#27362d");oval(c,0,0,8,8,P.poison[2],true,.8);
  line(c,[-5,4,0,-5,5,4,0,1,-5,4],e?P.brass[3]:P.poison[3],1.3);
 }else if(kind==="chain"){
  for(let i=-1;i<=1;i++){c.save();c.translate(i*10,i*3);c.rotate(i%2?.2:-.2);oval(c,0,0,8,5,p[0],true,4);oval(c,0,0,7.3,4.3,p[2],true,2);oval(c,0,-.8,6.8,3.8,p[3],true,.7);c.restore();}
 }
}
const projectileKinds=new Set(["spear","poison","ice","dragon","raven","chakram","fire","arrow","ashasArc","hex","bat","magic"]);
function projectileAsset(kind,e,frame=0,hand=1){
 if(kind==="bat"){const raster=window.HeroArtV2?.batSprite(frame,e,true);if(raster)return raster;}
 return atlas("p:"+kind+":"+e+":"+frame+":"+hand,c=>{
 if(kind==="spear"||kind==="arrow")blade(c,e,kind);
 else if(kind==="poison")flask(c,e);
 else if(kind==="ice"){faceted(c,P.ice,"ice",e);if(e){for(let i=0;i<4;i++){const a=i*PI/2;poly(c,[Math.cos(a)*20,Math.sin(a)*16,Math.cos(a+.18)*12,Math.sin(a+.18)*10,Math.cos(a-.18)*12,Math.sin(a-.18)*10],P.ice[3],P.ice[1],.8);}}}
 else if(kind==="dragon"||kind==="fire")orb(c,e?P.void:P.flame,e,true);
 else if(kind==="raven"||kind==="bat")bird(c,e,frame,kind==="bat");
 else if(kind==="chakram")ringBlade(c,e);
 else if(kind==="ashasArc")faceted(c,hand<0?P.void:P.ice,"magic",e);
 else if(kind==="hex"){orb(c,P.poison,e);for(let i=0;i<6;i++){c.save();c.rotate(i*PI/3);line(c,[10,-2,15,0,10,2],P.void[2],.85);c.restore();}}
 else orb(c,P.void,e);
});}
function material(kind,e=false){
 if(kind==="fire"||kind==="dragon")return e?P.void:P.flame;
 if(kind==="ice"||kind==="lightning")return P.ice;
 if(kind==="poison")return P.poison;
 if(kind==="bat")return P.blood;
 if(kind==="gust"||kind==="chapaEcho"||kind==="leinadWeb")return P.wind;
 if(kind==="boneShield")return P.bone;
 if(["spear","arrow","multishot","blades","melee","hammer","graveChain","runeMine","chakram","funeralLantern","dawnWard","leinadClaw"].includes(kind))return e?P.brass:P.iron;
 return P.void;
}
const drawSize={spear:39,arrow:32,poison:22,ice:28,dragon:24,raven:29,chakram:24,fire:26,ashasArc:25,hex:22,bat:31,magic:22};
function projectile(c,b,x,y,kind,e,multi,t){
 if(!projectileKinds.has(kind))return false;
 const p=material(kind,e),frame=kind==="bat"||kind==="raven"?((Math.floor(t*15)%6)+6)%6:0,hand=kind==="ashasArc"&&b.hand<0?-1:1;
 const size=drawSize[kind]*(e?1.12:1),travel=Math.atan2(b.vy*.72,b.vx);
 c.save();c.translate(x,y);c.rotate(travel);
 // Short interrupted traces, cheap path batches, no full-width overexposure.
 const len=kind==="spear"?28:kind==="arrow"?22:kind==="chakram"?15:12;
 if(kind==="bat"){
  // Organic winged body, no long missile-like trail: a small dark dust trace.
  c.globalAlpha=.18;oval(c,-9,0,4,1.3,p[1]);c.globalAlpha=1;
 }else if(kind==="raven"){
  c.globalAlpha=.35;poly(c,[-3,0,-15,-3,-22,0,-15,2],p[1]);c.globalAlpha=1;
 }else if(kind==="fire"||kind==="dragon"){
  const n=quality()===0?2:4;for(let i=0;i<n;i++){let fx=-5-i*4,fy=Math.sin(t*14+i*1.6)*2.1;oval(c,fx,fy,2+i*.5,1.2+i*.35,i%2?p[1]:p[0]);}
 }else if(kind==="poison"){
  for(let i=0;i<3;i++)oval(c,-5-i*6,Math.sin(t*8+i*2)*2,1.4+i*.35,1.05,p[i%2+1]);
 }else{
  poly(c,[-size*.25,-.8,-len-size*.2,-.25,-size*.33,1.0],p[1]);line(c,[-size*.28,-.45,-len*.58,0],p[2],1.0);
 }
 if(multi){line(c,[-20,-2.6,-9,-.6],P.brass[2],.8);line(c,[-20,2.6,-9,.6],P.brass[2],.8);}
 if(kind==="chakram")c.rotate(t*(b.returning?-12:12));
 if(kind==="poison")c.rotate(Math.sin(t*8)*.20);
 const asset=projectileAsset(kind,e,frame,hand);
 c.imageSmoothingEnabled=true;c.drawImage(asset,-size/2,-size/2,size,size);c.restore();
 return true;
}
function dragonAsset(rank,e,frame,attack){
 const stage=e?6:clamp(Math.round(rank)||1,1,5),f=((frame%6)+6)%6;
 return atlas("dragon:"+stage+":"+f+":"+ !!attack,c=>{
 const progress=(stage-1)/5,elder=stage===6;
 const ink="#1d2022",scaleP=elder?["#382929","#835548","#bd8e66","#e8cca0"]:stage===5?["#30362a","#69714c","#a7a579","#d9c99c"]:stage===4?["#283a3b","#5e7d79","#9aada2","#d7ddd0"]:["#2e3830","#667659","#9baa81","#d1d1ac"];
 const skin=elder?P.blood:stage>=4?P.cloth:["#332d34","#64545e","#9a7d80","#c5a6a0"];
 const height=[19,15,10,7,11,16][f]*(.86+.14*progress);
 // Long prehensile tail with segment joints. Baby has soft rounded hook.
 const tail=[-8,1,-13,1,-18,-2,-21,-1,-22,4,-19,7,-17,5];
 line(c,tail,ink,3.8+progress);line(c,tail,scaleP[1],2.2+progress);
 line(c,[-8,.1,-13,.1,-18,-2,-21,-1,-22,3],scaleP[2],.85);
 if(stage>=3){for(let i=0;i<3;i++){let x=-10-i*3.3;poly(c,[x,0,x-1,-3-progress,x-2,0],P.bone[2],ink,.6);}}
 if(elder)poly(c,[-21,3,-23,9,-18,7,-17,4],P.bone[2],ink,.6);
 function wing(s){
  const h=height*(s<0?.94:1),root=s*2.2,elbow=s*h*.51,tip=s*h;
  const shape=[-5,root,0,elbow,4,tip*.90,8,tip,8,tip*.68,1,tip*.74,-3,tip*.87,-5,tip*.65,-9,tip*.76,-11,tip*.49,-16,tip*.55,-13,root,-5,root];
  poly(c,shape,skin[0],ink,1.3);
  const ribs=[[0,elbow,8,tip,1,tip*.74], [0,elbow,1,tip*.74,-3,tip*.87,-5,tip*.65],[0,elbow,-5,tip*.65,-9,tip*.76,-11,tip*.49],[0,elbow,-11,tip*.49,-16,tip*.55,-13,root]];
  for(let i=0;i<ribs.length;i++){poly(c,ribs[i],i%2?skin[1]:grad(c,-10,root,5,tip,skin),skin[0],.35);}
  line(c,[-5,root,0,elbow,4,tip*.90,8,tip],scaleP[2],.9+progress*.25);
  for(const [x,y] of [[1,tip*.74],[-5,tip*.65],[-11,tip*.49]]){line(c,[0,elbow,x,y],skin[0],.9);line(c,[0,elbow,x+.3,y-s*.5],skin[2],.35);}
  if(stage>=4){poly(c,[4,tip*.91,8,tip,7,tip*.64],P.bone[2],ink,.45);line(c,[-2,elbow,-7,tip*.68],skin[2],.55);}
  if(elder)for(let i=0;i<3;i++){let x=-4-i*4,yy=tip*(.65-i*.10);poly(c,[x,yy,x-2,yy+s*3,x+1,yy+s*1],skin[2],ink,.4);}
 }
 wing(-1);wing(1);
 // Folded articulated paws and raptor talons.
 for(const s of [-1,1]){
  line(c,[-8,s*3,-7,s*7,-3,s*8,-1,s*6],ink,3.9);
  line(c,[-8,s*3,-7,s*7,-3,s*8,-1,s*6],scaleP[1],2.5);
  line(c,[2,s*3,5,s*7,8,s*5,10,s*5],ink,3.8);
  line(c,[2,s*3,5,s*7,8,s*5,10,s*5],scaleP[2],2.2);
  if(stage>=2){for(let i=0;i<2;i++){line(c,[8+i,s*5,11+i,s*5-.6],P.bone[3],.65);line(c,[-3+i,s*8,-1+i,s*9],P.bone[3],.65);}}
 }
 const chest=stage===1?4.8:5.5+progress*1.6;
 const torso=[-14,-2,-8,-chest+1,0,-chest,7,-chest+1,12,-2,13,2,7,chest-1,0,chest,-8,chest-1,-14,2];
 poly(c,torso,scaleP[0],ink,1.5);poly(c,torso,grad(c,-2,-chest,2,chest+1,scaleP));
 // Belly scutes and distinct scalloped scale plates along spine.
 for(let i=0;i<5;i++){let x=-9+i*3;line(c,[x,-chest*.78,x+1,-1,x+1,chest*.78],scaleP[0],.65);}
 if(stage>=2){for(let i=0;i<4;i++){let x=-8+i*3;poly(c,[x,-2,x+2,-4,x+4,-2,x+2,0],scaleP[2],scaleP[1],.35);}}
 if(stage>=3){for(let i=0;i<5;i++){let x=-9+i*3;poly(c,[x,-2,x+1,-5-progress,x+4,-1,x+1,0],i%2?scaleP[3]:P.bone[2],ink,.5);}}
 // Broad cheekbone, jaw, snout and expression. Hatchling round head, adult wedge.
 const neck=stage===1?10:12,headR=elder?5.8:stage===1?5:4.7,muzzle=stage===1?17:elder?22:20;
 const skull=[neck-2,-headR,neck+2,-headR-1,muzzle-2,-3,muzzle,0,muzzle-1,3,neck+1,5,neck-3,3];
 poly(c,skull,scaleP[0],ink,1.2);poly(c,skull,grad(c,neck-3,-headR,muzzle,3,scaleP));
 poly(c,[neck,-headR+1,muzzle-2,-3,muzzle-1,-1,neck+1,-2],scaleP[2]);line(c,[neck-1,-headR,neck+3,-headR,muzzle-2,-3],scaleP[3],.65);
 // The eye is amber instead of a glowing sphere, snout carries two nostrils.
 oval(c,neck+3,-2.5,1.45,1.05,ink);oval(c,neck+3,-2.5,.9,.72,"#d7aa68");oval(c,neck+3.3,-2.5,.34,.64,ink);
 oval(c,muzzle-2,-1,.6,.45,ink);
 if(stage>=2){poly(c,[neck-2,-3,neck-5,-9,neck-5,-5,neck-1,-1],scaleP[0],ink,.55);poly(c,[neck-3,-4,neck-5,-8,neck-4,-4],P.bone[2]);}
 if(stage>=4){poly(c,[neck+1,-5,neck-3,-12,neck-4,-9,neck-2,-5],P.bone[2],ink,.6);poly(c,[neck,4,neck-3,9,neck+2,5],P.bone[2],ink,.6);}
 if(elder){poly(c,[neck+3,-5,neck+2,-13,neck-1,-13,neck,-8],P.bone[3],ink,.7);line(c,[neck-4,-5,neck-2,-6,neck+1,-5],P.flame[2],.8);}
 if(attack){
  poly(c,[neck+2,1,muzzle,0,muzzle,4,muzzle-2,7,neck+1,4],ink,ink,.5);
  poly(c,[neck+3,1,muzzle-.5,.8,muzzle-1,4,neck+2,3],P.blood[1]);poly(c,[muzzle-2,1,muzzle-3,3,muzzle-4,1],P.bone[3]);
  poly(c,[neck+1,4,muzzle-1,3,muzzle-2,6,neck+2,5.5],scaleP[2]);
  oval(c,muzzle-2,2,1.1,.8,P.flame[2]);
 }else line(c,[neck+2,2,muzzle-1,1.25],ink,.8);
 });}
function groundedRing(c,x,y,r,p,t,style="ripple",e=false){
 // Ground-space footprint measured exactly at supplied radius. Arc segments
 // replace generic neon rings while preserving transparent combat space.
 const rr=r*(.28+.72*t),ry=rr*.72,detail=quality()===0?4:8;
 c.save();oval(c,x,y,rr,ry,p[0],true,e?3.5:2.5);oval(c,x,y,rr,ry,p[2],true,e?1.6:.9);
 for(let i=0;i<detail;i++){const a=i*TAU/detail+t*.30;
  if(style==="runes"){const xx=x+Math.cos(a)*rr*.85,yy=y+Math.sin(a)*ry*.85;line(c,[xx-2,yy,xx,yy-3,xx+2,yy],p[3],.9);}
  else {c.beginPath();c.ellipse(x,y,rr*.84,ry*.84,0,a,a+.26);c.lineWidth=e?2.3:1.35;c.strokeStyle=i%2?p[1]:p[3];c.stroke();}
 }
 c.restore();
}
function fragments(c,x,y,p,t,seed,style="steel",e=false,n=8){
 const count=quality()===0?Math.min(n,4):n;
 for(let i=0;i<count;i++){
  const a=i*TAU/count+(seed||0),v=5+17*t+(i%3)*3*t,dx=Math.cos(a)*v,dy=Math.sin(a)*v*.72,xx=x+dx,yy=y+dy-5-7*t*(1-t),s=(2+(i%3)*1.8)*(1-.45*t);
  if(style==="ember"){oval(c,xx,yy,s*.62,s*.52,p[1]);line(c,[xx-1.6,yy+1,xx+1,yy-1.8],p[3],.9);}
  else if(style==="smoke"){oval(c,xx,yy,s*(1+t),s*.72,p[i%2]);}
  else if(style==="blood"){poly(c,[xx,yy-s,xx+s*.58,yy,xx,yy+s,xx-s*.58,yy],p[2],p[0],.45);}
  else {poly(c,[xx+Math.cos(a)*s*1.4,yy+Math.sin(a)*s*1.4,xx+Math.cos(a+2.25)*s,yy+Math.sin(a+2.25)*s,xx+Math.cos(a-2.25)*s*.7,yy+Math.sin(a-2.25)*s*.7],i%2?p[2]:p[3],p[0],.5);}
 }
}
function drawRelic(c,kind,x,y,size,e,a=0){const sprite=atlas("gear:"+kind+":"+e,q=>gear(q,kind,e));c.save();c.translate(x,y);c.rotate(a);c.imageSmoothingEnabled=true;c.drawImage(sprite,-size/2,-size/2,size,size);c.restore();}
// Heavy impact: visual timing follows actual weapon zone arm/discharge.
let realHammer=null,realSlam=null;
if(typeof root.Image==="function"){realHammer=new root.Image();realHammer.src="assets/real-art/heavenly-hammer.webp";realSlam=new root.Image();realSlam.src="assets/real-art/hammer-slam.webp";}
function hammerSprite(c,x,y,size,e,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.imageSmoothingEnabled=true;
 if(realHammer?.complete&&realHammer.naturalWidth>0){
  const w=size*realHammer.naturalWidth/realHammer.naturalHeight;
  c.drawImage(realHammer,-w/2,-size/2,w,size);
 }else{
  const sprite=atlas("gear:hammer:"+e,q=>gear(q,"hammer",e));
  c.drawImage(sprite,-size/2,-size/2,size,size);
 }
 c.restore();
}
function dustDisc(c,x,y,rx,ry,alpha,hot=false){
 c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(1,ry/Math.max(1,rx));
 const g=c.createRadialGradient(0,0,0,0,0,Math.max(1,rx));
 g.addColorStop(0,hot?"rgba(255,215,155,.90)":"rgba(161,136,104,.45)");
 g.addColorStop(.38,hot?"rgba(209,132,73,.55)":"rgba(125,110,94,.32)");
 g.addColorStop(1,"rgba(51,40,33,0)");oval(c,0,0,rx,rx,g);c.restore();
}
function hammerWindup(c,x,y,r,z){
 const e=!!z.evolution,shock=z.kind==="hammerShock";
 const u=1-clamp(z.arm/(shock?.20:.42),0,1);
 c.save();
 // shadow tells the exact landing point; no second model attached to target.
 c.globalAlpha=.16+.18*u;
 dustDisc(c,x,y,r,r*.72,.45,false);
 for(let i=0;i<8;i++){const a=i*TAU/8;c.beginPath();c.ellipse(x,y,r,r*.72,0,a,a+.43);c.lineWidth=.85;c.strokeStyle=e?"#c3a778":"#9d8269";c.stroke();}
 if(shock){c.globalAlpha=.24+.36*u;oval(c,x,y,r*(.5+.45*u),r*(.5+.45*u)*.72,"#dfb67c",true,2);c.restore();return;}
 const size=e?78:62,height=(e?182:145)*(1-u*u),tilt=Math.PI+.29*(1-u)*Math.sin(u*2.7+.3);
 c.globalAlpha=.30+.42*u;oval(c,x,y,13+14*u,5+5*u,"#181514");
 // Head moves downward in accelerating time; tapered wake implies weight,
 // never a static hammer hovering above the marked monster.
 if(u>.16){
  const trail=10+40*u*u;
  c.globalAlpha=.24;
  poly(c,[x-9,y-height-trail,x+8,y-height-trail*.75,x+11,y-height+3,x-12,y-height+3],"#b1aa97");
  c.globalAlpha=.12;poly(c,[x-19,y-height-trail*.85,x+17,y-height-trail*.85,x+13,y-height+1,x-13,y-height+1],"#d8cbb1");
 }
 c.globalAlpha=.88+.12*u;
 hammerSprite(c,x,y-height-size*.30,size,e,tilt);
 c.restore();
}
function hammerImpact(c,e,x,y,t){
 const r=e.radius||55,shock=e.stage==="shock",evo=e.evo;
 const q=quality(),painted=realSlam?.complete&&realSlam.naturalWidth===512,n=q===0?4:q===1?8:12;
 const pulse=Math.min(1,t*(shock?1.8:1.55)),rr=r*Math.max(.06,pulse);
 c.save();
 // soft, fast core flash; dust travels outward and fades, not a static ring.
 if(!shock&&t<.22)dustDisc(c,x,y,r*(.33+.65*t/.22),r*.48,Math.pow(1-t/.22,2),true);
 dustDisc(c,x,y,rr*1.03,Math.max(1,rr*.6),.42*(1-t),false);
 // irregular ground fracture has several branching edges and a hot lip.
 if(!shock){
  c.globalAlpha*=Math.max(0,1-t*.7)*(painted?.54:1);
  for(let i=0;i<(q===0?4:8);i++){
   const a=i*TAU/(q===0?4:8)+.24*Math.sin(i*17),d=r*(.45+.53*Math.abs(Math.sin(i*1.9+1)))*Math.min(1,.17+t*4);
   const p=[x,y,x+Math.cos(a+.13)*d*.36,y+Math.sin(a+.13)*d*.26,x+Math.cos(a-.10)*d*.67,y+Math.sin(a-.10)*d*.48,x+Math.cos(a)*d,y+Math.sin(a)*d*.72];
   line(c,p,"#231b17",painted?1.6:3.3);line(c,p,"#a48059",painted?.35:.7);
   const j=4;line(c,[p[j],p[j+1],p[j]+Math.cos(a+.7)*d*.23,p[j+1]+Math.sin(a+.7)*d*.16],"#79664f",.9);
  }
  // briefly visible embedded hammer head, immediately dissolving after slam.
  if(t<.19){c.save();c.globalAlpha*=1-t/.19;hammerSprite(c,x,y-(evo?78:62)*.30,evo?78:62,evo,Math.PI);c.restore();}
 }
 // Four genuine, independently illustrated impact stages; crossfade avoids
 // wooden snap and keeps the centre readable. Scale by actual zone radius.
 if(painted){
  const pos=shock?1+2*t:Math.min(3,t*3.65),i=Math.floor(pos),mix=pos-i;
  const size=r*(shock?1.82+ .36*t:1.55+.67*Math.min(1,t*3));
  const frame=(f,a)=>{if(a<=.01)return;c.save();c.globalAlpha*=a;c.imageSmoothingEnabled=true;
   c.drawImage(realSlam,(f%2)*256,Math.floor(f/2)*256,256,256,x-size/2,y-size*.43,size,size*.84);c.restore();};
  c.save();c.globalAlpha*=shock?.82:1;frame(i,1-mix);frame(Math.min(3,i+1),mix);c.restore();
 }
 // Broken secondary pressure front on evolved strike or asset fallback.
 c.save();c.globalAlpha*=Math.max(0,1-t*.85)*(painted?(shock?.46:.12):1);
 for(let i=0;i<(q===0?5:12);i++){
  const a=i*TAU/(q===0?5:12)+.045*Math.sin(i*6);
  c.beginPath();c.ellipse(x,y,Math.max(1,rr),Math.max(1,rr*.72),0,a,a+.26+.13*Math.sin(i*8));c.strokeStyle=evo?"#f5d6a5":"#d7ad80";c.lineWidth=(shock?3.7:2.9)*(1-t)+.4;c.stroke();
  c.beginPath();c.ellipse(x,y,Math.max(1,rr*.87),Math.max(1,rr*.62),0,a+.13,a+.36);c.strokeStyle="#8b6a48";c.lineWidth=1.2;c.stroke();
 }
 c.restore();
 // ballistic shards accelerate outward, lift and fall. Capped deterministic count.
 if(root.gameSettings?.particles!==false)for(let i=0;i<n;i++){
  const a=i*2.39996323+Math.sin(i*9.7)*.28,d=r*(.24+.73*((i%5+1)/6))*Math.min(1,t*1.75);
  const sx=x+Math.cos(a)*d,sy=y+Math.sin(a)*d*.72;
  const h=(8+(i%4)*6)*4*t*(1-t),s=(2+(i%5)*.62)*(1-.30*t),ang=a+t*(i%2?7:-5);
  c.save();c.translate(sx,sy-h);c.rotate(ang);
  poly(c,[-s*.9,-s*.4,s*.25,-s*.9,s*.95,s*.2,s*.3,s,-s*.65,s*.55],"#776657","#302a23",.6);
  line(c,[-s*.9,-s*.4,s*.25,-s*.9,s*.95,s*.2],"#baaa8e",.6);c.restore();
  if(q>0&&i%3===0){c.save();c.globalAlpha*=.35*(1-t);line(c,[sx-5*Math.cos(a),sy-h-6,sx,sy-h],evo?"#f4cb90":"#d5a072",1.3);c.restore();}
 }
 c.restore();
}
function slash(c,x,y,a,r,p,t,count=1){
 c.save();c.translate(x,y);c.scale(1,.72);c.rotate(a);for(let i=0;i<count;i++){
 const rad=r*(.72+.28*t)-i*4,b=-.9+t*.20+i*.1,angle=1.0+t*.15;
 c.beginPath();c.arc(0,0,rad,b,angle);c.arc(0,0,Math.max(1,rad-(4+3*(1-t))),angle,b,true);c.closePath();
 c.fillStyle=p[i%2+1];c.fill();
 c.beginPath();c.arc(0,0,rad,b,angle-.12);c.strokeStyle=p[3];c.lineWidth=1.1;c.stroke();
 }c.restore();}
const areaKinds=new Set(["gust","chapaEcho","runeMine","hammer","vortex","boneShield","dawnWard","funeralLantern"]);
function cue(c,e,x,y,t){
 const p=material(e.kind,e.evo),a=e.angle||0,kind=e.kind,cast=e.stage==="cast",r=e.radius||24;
 if(kind==="leinadWeb"||kind==="leinadClaw"||kind==="ashasArc")return false; // original accurate spinneret, cone and hand geometry
 if(kind==="voidBeam"&&cast){
  // A ragged fold in space, turbulent ink and slashes, rather than a laser.
  const length=e.radius||120;c.save();c.translate(x,y-12);c.scale(1,.72);c.rotate(a);
  const w=e.evo?7:4,steps=quality()===0?5:8;
  const path=[];for(let i=0;i<=steps;i++){const xx=i*length/steps,yy=Math.sin(i*2.3+t*10)*w*.36;path.push(xx,yy+(i%2?w*.7:w));}
  for(let i=steps;i>=0;i--){const xx=i*length/steps,yy=Math.sin(i*2.3+t*10)*w*.36;path.push(xx,yy-(i%2?w*.7:w));}
  poly(c,path,"#19151e");line(c,path.slice(0,(steps+1)*2),p[2],1.7);line(c,path.slice((steps+1)*2),p[1],2.1);
  for(let i=1;i<steps;i++){const xx=i*length/steps;line(c,[xx-4,w*.7,xx+2,-w*.5],p[3],.75);}c.restore();return true;
 }
 if(kind==="graveChain"&&cast){const n=Math.min(15,Math.max(2,Math.floor(r/9)));for(let i=0;i<n;i++){const d=(i+.5)*r/n,yy=y+Math.sin(a)*d*.72-12;drawRelic(c,"chain",x+Math.cos(a)*d,yy,18,e.evo,Math.atan2(Math.sin(a)*.72,Math.cos(a)));}return true;}
 if(kind==="melee"||kind==="blades"){
  slash(c,x,y-8,a,cast?29:19,p,t,e.evo?2:1);if(!cast)fragments(c,x,y-8,p,t,2,"steel");return true;
 }
 if(kind==="hammer"){if(e.stage==="slam"||e.stage==="shock")hammerImpact(c,e,x,y,t);return true;}
 if(areaKinds.has(kind)){
  if(kind==="vortex"){const rr=r*(1-.5*t);oval(c,x,y,rr*.28,rr*.19,p[0]);for(let i=0;i<4;i++){const a0=a+i*PI/2+t*3;c.beginPath();c.ellipse(x,y,rr,rr*.72,0,a0,a0+.82);c.strokeStyle=p[i%2+1];c.lineWidth=e.evo?3.2:1.8;c.stroke();c.beginPath();c.ellipse(x,y,rr*.70,rr*.5,0,a0+.25,a0+.90);c.strokeStyle=p[2];c.lineWidth=1;c.stroke();}return true;}
  if(kind==="funeralLantern"){groundedRing(c,x,y,r,P.brass,t,"runes",e.evo);fragments(c,x,y,P.flame,t,a,"ember",e.evo);return true;}
  groundedRing(c,x,y,r,p,t,kind==="runeMine"||kind==="dawnWard"||kind==="boneShield"?"runes":"ripple",e.evo);

  if(kind==="boneShield")for(let i=0;i<4;i++){const u=i*PI/2+a;drawRelic(c,"bone",x+Math.cos(u)*r*t,y+Math.sin(u)*r*t*.72-3,15,e.evo);}
  if(kind==="gust"||kind==="chapaEcho")for(let i=0;i<6;i++){const u=i*PI/3+t*.3,rr=r*(.42+.58*t);line(c,[x+Math.cos(u)*(rr-7),y+Math.sin(u)*(rr-7)*.72,x+Math.cos(u)*rr,y+Math.sin(u)*rr*.72],p[2],1);}
  return true;
 }
 if(kind==="ice"&&e.evo&&e.radius){groundedRing(c,x,y,r,p,t,"ripple",true);}
 if(cast){
  const xx=x+Math.cos(a)*(9+t*8),yy=y+Math.sin(a)*(9+t*8)*.72-12;
  if(kind==="multishot"){for(let i=-1;i<=1;i++){const b=a+i*.25;line(c,[x,y-12,x+Math.cos(b)*(14+t*7),y+Math.sin(b)*(14+t*7)*.72-12],P.brass[i===0?3:2],i===0?1.5:.85);}}
  else if(kind==="chakram")drawRelic(c,"mine",xx,yy,13,e.evo,t*5);
  else if(kind==="poison")fragments(c,xx,yy,p,t,a,"smoke",e.evo,5);
  else if(kind==="fire"||kind==="dragon")fragments(c,xx,yy,p,t,a,"ember",e.evo,7);
  else if(kind==="raven"||kind==="bat"){const sprite=projectileAsset(kind,e.evo,Math.floor(t*5)%6);c.save();c.translate(xx,yy);c.rotate(a);c.drawImage(sprite,-9,-9,18,18);c.restore();}
  else fragments(c,xx,yy,p,t,a,"steel",e.evo,5);
 }else{
  const style=kind==="fire"||kind==="dragon"?"ember":kind==="poison"?"smoke":kind==="bat"?"blood":"steel";
  fragments(c,x,y-8,p,t,a,style,e.evo,kind==="raven"?5:kind==="spear"?4:kind==="arrow"?3:kind==="multishot"?6:8);
  if(kind==="ice"){groundedRing(c,x,y-4,14+t*5,p,t,"ripple",e.evo);for(let i=0;i<4;i++){const u=i*PI/2+a,xx=x+Math.cos(u)*(9+7*t),yy=y-6+Math.sin(u)*(7+4*t);poly(c,[xx,yy-5,xx+3,yy,xx,yy+2,xx-2,yy],p[2],p[0],.55);}}
  else if(kind==="poison"){oval(c,x,y-4,7+t*16,3+t*8,p[1],true,2);}
  else if(kind==="lightning"){for(let i=0;i<4;i++){const u=i*PI/2+a,xx=x+Math.cos(u)*15*t,yy=y-8+Math.sin(u)*15*t*.72;line(c,[x,y-8,xx+4,yy-3,xx,yy],p[3],1.25);}}
  else if(kind==="magic"||kind==="hex"){const q=5+11*t;line(c,[x,y-q-8,x+q,y-8,x,y+q-8,x-q,y-8,x,y-q-8],p[2],1.2);}
  if(kind==="spear"||kind==="arrow"||kind==="multishot"){
   const count=kind==="multishot"?3:1;
   for(let i=0;i<count;i++){const u=a+(i-(count-1)/2)*.38,dx=Math.cos(u),dy=Math.sin(u)*.72;line(c,[x-dx*5,y-8-dy*5,x+dx*((kind==="spear"?18:8)+t*7),y-8+dy*((kind==="spear"?18:8)+t*7)],p[3],kind==="spear"?1.8:1.0);}
  }
 }return true;
}
function pool(c,x,y,r,e,t,life){
 const p=e?P.void:P.poison;c.save();c.globalAlpha=Math.min(.57,life*.22);
 oval(c,x,y,r,r*.72,p[0]);oval(c,x,y,r*.86,r*.60,p[1]);
 const n=quality()===0?4:8;
 for(let i=0;i<n;i++){const a=i*2.39996323+t*.16,rr=r*Math.sqrt((i+.3)/n)*.78,xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.72;oval(c,xx,yy,4+i%3,2,p[0]);oval(c,xx-1,yy-.7,2.1+i%3,1,p[2]);}
 oval(c,x,y,r,r*.72,p[2],true,e?1.6:1);
 c.restore();
}
function zone(c,x,y,z,t){const r=z.radius,e=!!z.evolution,k=z.kind,p=material(k,e);
 if(k==="vortexEcho"){groundedRing(c,x,y,r,P.void,1,"ripple",true);return true;}
 if(k==="hammer"||k==="hammerShock"){hammerWindup(c,x,y,r,z);return true;}
 if(k==="runeMine"){groundedRing(c,x,y,r,P.poison,1,"runes",e);drawRelic(c,"mine",x,y-2,27,e,t*.15);return true;}
 if(k==="funeralLantern"){groundedRing(c,x,y,r,P.brass,1,"runes",e);drawRelic(c,"lantern",x,y-16,38,e);return true;}
 return false;
}
function lightning(c,x,y,x2,y2,f,e,t){
 const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,n=quality()===0?4:8,p=e?P.void:P.ice;
 const q=[x,y];for(let i=1;i<=n;i++){const u=i/n,offset=i===n?0:Math.sin(i*17.73+f.x*.06+Math.floor(t*35))*Math.min(10,len*.15);q.push(x+dx*u+nx*offset,y+dy*u+ny*offset);}
 line(c,q,p[0],e?5:3.4);line(c,q,p[2],e?2.0:1.5);line(c,q,p[3],.7);
 for(let i=2;i<n;i+=2){const j=i*2,sgn=i%4?1:-1;line(c,[q[j],q[j+1],q[j]-dx*.04+nx*sgn*5,q[j+1]-dy*.04+ny*sgn*5,q[j]-dx*.11+nx*sgn*10,q[j+1]-dy*.11+ny*sgn*10],p[2],.85);}
 fragments(c,x2,y2,p,.35,0,"steel",e,4);
}
function iconAsset(id,e=false){
 if(id==="dragon")return dragonAsset(e?5:3,e,0,false);
 if(id==="fire")return projectileAsset("fire",e);
 if(id==="spear"||id==="poison"||id==="ice"||id==="raven"||id==="chakram")return projectileAsset(id,e,0);
 return atlas("icon:"+id+":"+e,c=>{
  const p=e?P.brass:material(id);
  if(id==="blades"){c.save();c.rotate(-.8);blade(c,e,"dagger");c.rotate(1.7);blade(c,e,"dagger");c.restore();}
  else if(id==="multi"){for(let i=-1;i<=1;i++){c.save();c.translate(i*5,i*6);c.rotate(-.65);c.scale(.75,.75);blade(c,e,"arrow");c.restore();}}
  else if(id==="bolt"){poly(c,[-3,-21,-17,3,-4,1,-11,21,17,-6,3,-3,11,-21],P.ice[0],P.iron[0],1.2);poly(c,[-2,-20,-14,1,-1,-1,-8,17,14,-4,2,-1,9,-20],grad(c,-10,-15,7,10,e?P.void:P.ice));line(c,[-1,-19,-10,-2,3,-3,-5,13],P.ice[3],1);}
  else if(id==="gust"){for(let i=0;i<3;i++){const y=-11+i*9,len=17-i*4;c.beginPath();c.moveTo(-20+i*3,y);c.quadraticCurveTo(-3,y-3,8,y);c.quadraticCurveTo(len,y+2,len-3,y+7);c.strokeStyle=e?P.wind[2]:P.wind[i?2:1];c.lineWidth=e?4.1:i?2.8:4;c.stroke();c.strokeStyle=P.wind[3];c.lineWidth=.85;c.stroke();}}
  else if(id==="runeMine")gear(c,"mine",e);
  else if(id==="hammer")gear(c,"hammer",e);
  else if(id==="boneShield")gear(c,"bone",e);
  else if(id==="graveChain"){c.rotate(-.8);gear(c,"chain",e);}
  else if(id==="funeralLantern")gear(c,"lantern",e);
  else if(id==="vortex"){oval(c,0,0,19,19,P.void[0]);for(let i=0;i<5;i++){const a=i*TAU/5;c.beginPath();c.arc(0,0,16,a,a+1.05);c.strokeStyle=P.void[2];c.lineWidth=3.1;c.stroke();c.beginPath();c.arc(0,0,10,a+.4,a+1.45);c.strokeStyle=P.void[1];c.lineWidth=2.1;c.stroke();}oval(c,0,0,5,5,"#17151c");if(e)oval(c,0,0,20,20,P.brass[2],true,1.3);}
  else if(id==="voidBeam"){c.rotate(-.75);poly(c,[-21,2,-14,-4,-5,-9,-3,-6,9,-11,22,-4,12,4,5,8,-11,7],P.void[0],P.iron[0]);line(c,[-20,1,-10,-4,-5,-9,-3,-6,9,-11,22,-4],P.void[2],2);line(c,[-14,5,-2,2,4,6,12,4,19,-3],P.void[3],1.1);if(e)line(c,[-19,-7,-7,7,-4,1,7,10,19,3],P.brass[2],2.2);}
  else gear(c,"mine",e);
 });
}
root.WeaponArtV2=Object.freeze({projectile,cue,dragonAsset,projectileAsset,iconAsset,drawRelic,pool,zone,lightning,slash,fragments,groundedRing,get cacheSize(){return CACHE.size;},clear(){CACHE.clear();}});
})(window);
