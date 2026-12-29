// Distinct cave/village sprite silhouettes and world-space hazard rendering.
function drawMapCreature(e,x,y,final=false,opacity=1,deadPose=false){
 if(e.type===8&&!e.big&&!e.miniBoss&&!final&&!e.finalGuardian){drawGoblinCreature(e,x,y,opacity,deadPose);return;}
 const scale=final?2.75:e.miniBoss?1.65:e.big?1.95:1;
 const t=anim*7+(e.flankLane||0)*.8,step=deadPose?0:Math.round(Math.sin(t)*2),attack=!deadPose&&e.attackAnim>0?Math.sin(anim*15)*2:0,phase=e.phase||1;
 c.save();c.translate(x,y);c.scale(scale,scale);c.globalAlpha=(e.hit>0?.48:1)*opacity;
 const r=(a,b,w,h,col)=>rect(a,b,w,h,col);
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fill();};
 c.fillStyle="#140f19";c.beginPath();c.ellipse(0,0,e.type===9?16:13,4,0,0,Math.PI*2);c.fill();
 if(e.type===8){
  // Wide, hunched stone brute with a crystal back and independently swinging fists.
  for(const s of [-1,1]){r(s*7-4,-9,8,7+step*s,"#303a31");r(s*8-5,-3+step*s,10,4,"#5a6950");
   c.save();c.translate(s*12,-21);c.rotate(s*(.12+attack*.08));r(-5,-5,10,17,"#384b38");r(-4,-4,8,9,"#708765");r(-6,8,12,8,"#485a45");r(-4,9,8,4,"#929879");c.restore();}
  poly([[-14,-10],[-17,-25],[-10,-35],[8,-35],[16,-26],[13,-11],[7,-6],[-8,-6]],"#273a31");
  poly([[-12,-23],[-7,-31],[7,-31],[12,-23],[10,-12],[-10,-12]],"#72836a");
  for(let i=0;i<4;i++){r(-10+i*6,-21,4,6,i%2?"#4a6252":"#9ea48a");}
  r(-9,-36,18,12,"#405542");r(-7,-34,14,9,"#939b7b");r(-7,-31,5,2,"#d8e6a3");r(2,-31,5,2,"#d8e6a3");r(-5,-27,10,3,"#242b25");r(-5,-27,2,4,"#d9d3bb");r(3,-27,2,4,"#d9d3bb");
  for(const s of [-1,1]){poly([[s*6,-35],[s*11,-46],[s*15,-36]],"#567d74");poly([[s*9,-37],[s*11,-44],[s*13,-37]],"#b7e9ae");}
  if(final){for(let j=0;j<5;j++){const a=-13+j*6,h=11+j%2*4+phase;poly([[a,-37],[a+3,-37-h],[a+6,-37]],"#74ac85");r(a+2,-41,2,5,"#dbffc8");}r(-5,-19,10,8,"#313d31");r(-3,-17,6,4,phase===3?"#e9ffad":"#9bd574");}
 }else if(e.type===9){
  // Squashing gelatin with dark core, trapped bubbles and bright acidic rim.
  const squash=1+Math.sin(t)*.12;c.scale(1+squash*.04,squash);
  poly([[-16,-3],[-13,-13],[-9,-22],[0,-25],[9,-22],[13,-13],[16,-3],[8,1],[-8,1]],"#24482a");
  poly([[-13,-4],[-10,-15],[-5,-21],[6,-20],[11,-13],[14,-4],[7,0],[-7,0]],"#60a63c");
  poly([[-10,-6],[-7,-14],[0,-18],[6,-13],[10,-6],[5,-2],[-5,-2]],"#9ddc60");
  r(-5,-12,4,3,"#142c21");r(2,-12,4,3,"#142c21");r(-3,-7,7,2,"#386d28");r(-8,-16,3,2,"#e3ffba");r(7,-7,2,3,"#d9f7a4");
  for(let i=0;i<3;i++){const xx=-10+i*9,yy=-2+Math.sin(t+i)*2;r(xx,yy,3,3,"#c6f97f");}
  if(e.big){r(-6,-24,12,4,"#d1fa80");r(-3,-28,6,4,"#a4e15c");}
 }else if(e.type===12){
  // An enormous severed hand locomotes on articulated fingers.
  poly([[-8,-4],[-13,-17],[-12,-28],[-7,-34],[4,-34],[11,-27],[12,-15],[8,-4]],"#40262e");
  poly([[-9,-16],[-8,-27],[-4,-30],[3,-30],[8,-26],[9,-15],[6,-9],[-6,-9]],"#a66a60");
  r(-6,-33,12,4,"#6e343c");r(-3,-34,6,2,"#d98679");r(-5,-25,10,3,"#ce8e7c");r(-3,-21,8,2,"#713b40");
  for(let i=0;i<4;i++){const xx=-11+i*7,h=8+Math.round(Math.sin(t+i*1.7)*3);poly([[xx,-15],[xx+5,-15],[xx+5,-h],[xx+3,-2],[xx,-h]],"#a16a62");r(xx+1,-h,3,3,"#d0a899");}
  r(10,-21,6,10,"#ad7465");r(12,-11,4,4,"#d0a899");
 }else{
  // Zombie and thin ghoul use different body proportions, gait and faces.
  const ghoul=e.type===11,b=ghoul?7:10,head=ghoul?7:9;
  for(const s of [-1,1]){r(s*5-3,-10,6,7+step*s,"#352c3c");r(s*5-4,-4+step*s,8,4,"#4e4143");
   if(!(final&&e.armDetached&&s===1)){
    c.save();c.translate(s*(b+1),-20);c.rotate(s*(.24+Math.sin(t+s)*.16+attack*.09));r(-3,-4,6,ghoul?17:13,"#523a3c");r(-2,-3,4,ghoul?16:11,"#94756a");r(-3,ghoul?12:8,6,4,"#c2a295");if(ghoul)r(-3,15,2,3,"#d9c0aa");c.restore();
   }else{r(b-1,-23,6,8,"#8d4849");r(b+1,-22,4,4,"#e5a099");r(b+4,-15,2,4,"#a74450");}
  }
  poly([[-b,-9],[-b-2,-24],[-b+3,-29],[b-3,-29],[b+2,-24],[b,-9]],ghoul?"#443136":"#3e2d38");
  r(-b+2,-23,b*2-4,9,ghoul?"#937467":"#77535a");r(-5,-21,10,2,"#d09a84");r(-4,-16,8,5,"#743e45");r(-b+2,-11,b*2-4,3,"#aa7263");
  r(-head,-37,head*2,12,"#43303a");r(-head+2,-36,head*2-4,9,"#aa8c7c");r(-head+2,-33,4,2,"#ff6c66");r(head-6,-33,4,2,"#ff6c66");r(-4,-28,8,3,"#612c36");r(-3,-28,2,2,"#e4c6b0");r(1,-28,2,2,"#e4c6b0");
  if(final){poly([[-11,-37],[-12,-45],[-5,-42],[0,-48],[5,-42],[12,-45],[11,-37]],"#b77c52");r(-7,-40,14,3,"#f0a77c");r(-6,-20,12,4,phase===3?"#f4726d":"#b95d64");if(phase===3){r(-7,-24,2,12,"#ec6c70");r(5,-24,2,12,"#ec6c70");}}
  else if(ghoul){r(-9,-36,3,5,"#5c3944");r(7,-35,3,4,"#5c3944");}
 }
 c.restore();if(!deadPose&&(e.big||e.type===9))glow(x,y-(e.big?30:10),e.big?38:16,e.specialColor||(e.type===9?"#91d64b":"#c26a61"));
}
function drawMapHazards(){
 for(const q of AcidTrails){
  const x=X(q.x),y=Y(q.y);if(x<-30||x>W+30||y<-30||y>H+30)continue;
  const f=Math.min(1,q.life/.45);c.save();c.globalAlpha=.78*f;c.fillStyle="#365b27";c.beginPath();c.ellipse(x,y,q.radius,q.radius*.72,0,0,Math.PI*2);c.fill();
  c.strokeStyle="#b1e569";c.lineWidth=1.5;c.stroke();c.globalAlpha=.55*f;c.fillStyle="#79bd44";c.beginPath();c.ellipse(x,y,q.radius*.77,q.radius*.50,0,0,Math.PI*2);c.fill();
  for(let i=0;i<4;i++){const a=anim*1.4+i*Math.PI/2,px=x+Math.cos(a)*q.radius*.55,py=y+Math.sin(a)*q.radius*.34;rect(px-1,py-1,3,2,"#dfff9c");}c.restore();
 }
}
function drawVillageGrab(e){
 if(!villageGrabOrdinary(e)||e.frozen>0)return;
 const d=VillageGrabRules;
 if(e.villageGrabWarn>0){
  const ox=X(e.villageGrabOX),oy=Y(e.villageGrabOY),vx=e.villageGrabTX-e.villageGrabOX,vy=e.villageGrabTY-e.villageGrabOY,len=Math.hypot(vx,vy),a=Math.atan2(vy,vx),tracking=OrdinaryAim.tracking(e.villageGrabWarn);
  c.save();c.translate(ox,oy);c.scale(1,.72);c.rotate(a);
  // Exact capsule for the committed segment, no enormous fake radius.
  c.beginPath();c.moveTo(0,-d.width);c.lineTo(len,-d.width);c.arc(len,0,d.width,-Math.PI/2,Math.PI/2);c.lineTo(0,d.width);c.arc(0,0,d.width,Math.PI/2,Math.PI*1.5);c.closePath();
  c.globalAlpha=tracking?.13:.22;c.fillStyle="#913b46";c.fill();c.globalAlpha=tracking?.62:.98;c.strokeStyle=tracking?"#d88785":"#f0a197";c.lineWidth=1.5;c.setLineDash(tracking?[4,3]:[]);c.stroke();c.setLineDash([]);
  c.globalAlpha=tracking?.4:.8;for(let i=1;i<=2;i++){const xx=len*i/3;c.beginPath();c.moveTo(xx+4,-4);c.lineTo(xx-1,0);c.lineTo(xx+4,4);c.stroke();}c.restore();
 }
 if(e.villageGrabFX>0){
  const t=1-e.villageGrabFX/d.recover,fade=1-t,x=X(e.x),y=Y(e.y)-13;
  const px=e.villageGrabLanded?e.villageGrabHitX+(e.villageGrabPullX-e.villageGrabHitX)*Math.min(1,t*3):e.villageGrabTX,py=e.villageGrabLanded?e.villageGrabHitY+(e.villageGrabPullY-e.villageGrabHitY)*Math.min(1,t*3):e.villageGrabTY;
  const u=t<.18?.8+.2*t/.18:Math.max(0,1-(t-.18)/.82),tx=x+(X(px)-x)*u,ty=y+(Y(py)-8-y)*u;
  c.save();c.globalAlpha=fade*.9;for(const sign of [-1,1]){c.beginPath();c.moveTo(x,y+sign*2);c.quadraticCurveTo((x+tx)*.5,(y+ty)*.5+sign*4,tx,ty);c.strokeStyle=sign<0?"#6e292f":"#d68a85";c.lineWidth=sign<0?2.8:1.15;c.stroke();}c.restore();
 }
}
function drawMapMobWarning(e){
 if(e.type===11){drawVillageGrab(e);return;}
 if(e.type!==8||e.big||!e.slamWarn)return;
 const x=X(e.slamX),y=Y(e.slamY);c.save();c.fillStyle="#d6b76a";c.strokeStyle="#f1ca7e";c.globalAlpha=.24;c.beginPath();c.ellipse(x,y,34,24.48,0,0,Math.PI*2);c.fill();c.globalAlpha=OrdinaryAim.tracking(e.slamWarn)?.55:.95;c.setLineDash(OrdinaryAim.tracking(e.slamWarn)?[4,3]:[]);c.stroke();c.setLineDash([]);c.restore();
}
function drawNewGuardianHazard(q,kind,col,f){
 c.save();c.fillStyle=col;c.strokeStyle="#ffe9d0";c.lineWidth=1.5;
 if(q.shape==="disc"){const h=12+24*Math.sin(Math.PI*(.1+.8*f));c.beginPath();c.moveTo(q.x-8,q.y+4);c.lineTo(q.x,q.y-h);c.lineTo(q.x+8,q.y+4);c.closePath();c.fill();c.stroke();}
 else if(q.shape==="strip"){c.translate(q.x+Math.cos(q.a)*q.len*f,q.y+Math.sin(q.a)*q.len*f);c.rotate(q.a);c.beginPath();c.moveTo(-10,-8);c.lineTo(9,-5);c.lineTo(15,0);c.lineTo(9,5);c.lineTo(-10,8);c.closePath();c.fill();c.stroke();}
 else for(let j=0;j<7;j++){const a=q.a-q.arc+(j+.5)*2*q.arc/7,x=q.x+Math.cos(a)*(q.r-q.w*.4),y=q.y+Math.sin(a)*(q.r-q.w*.4);c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y);c.lineTo(x,y-8-7*Math.sin(f*4+j));c.closePath();c.fill();c.stroke();}
 c.restore();
}
// Six cave species share neither a skin nor a locomotion silhouette.
// Native 48px assets use a small cave-specific bounded LRU.
const caveSpriteCache=new Map();
function caveArtAsset(key,size,paint){
 if(caveSpriteCache.has(key)){const hit=caveSpriteCache.get(key);caveSpriteCache.delete(key);caveSpriteCache.set(key,hit);return hit;}
 const cv=document.createElement("canvas");cv.width=cv.height=size;const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
 const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
 const poly=(ps,col)=>{g.fillStyle=col;let lo=Infinity,hi=-Infinity;for(const p of ps){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);}for(let y=Math.max(0,Math.ceil(lo));y<Math.min(size,Math.ceil(hi));y++){const cuts=[];for(let i=0,j=ps.length-1;i<ps.length;j=i++){const a=ps[j],b=ps[i];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))cuts.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]));}cuts.sort((a,b)=>a-b);for(let i=0;i+1<cuts.length;i+=2){const x=Math.ceil(cuts[i]-.5),w=Math.ceil(cuts[i+1]-.5)-x;if(w>0)g.fillRect(x,y,w,1);}}};
 const l=(x,y,xx,yy,col,width=1)=>{const n=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);for(let i=0;i<=n;i++)r(x+(xx-x)*i/n,y+(yy-y)*i/n,width,width,col);};
 paint({r,poly,l});caveSpriteCache.set(key,cv);while(caveSpriteCache.size>144)caveSpriteCache.delete(caveSpriteCache.keys().next().value);return cv;
}
const CaveArtColors=Object.freeze({
 13:["#394047","#7d8988","#bfbd9f"],14:["#343749","#767e97","#c6c2df"],
 15:["#3d283d","#85586a","#e4c09a"],16:["#44363e","#b59090","#e9b0a2"],
 17:["#243d50","#4f9fac","#c6f4ea"],18:["#464030","#a18d61","#ecd08b"],20:["#263b3b","#57776c","#b7e0b0"]
});
const caveGait=[0,2,4,0,-2,-4],caveWing=[-6,-3,1,6,3,-2];
function caveCreatureSprite(type,dir,frame,action){
 return caveArtAsset("cave-creature:"+type+":"+dir+":"+frame+":"+action,48,({r:pr,poly:pp,l:pl})=>{
  const side=dir===1||dir===3,back=dir===2,k=caveGait[frame],flap=caveWing[frame],wind=action===1,att=action===2,shadow="#161a24",pal=CaveArtColors[type],dark=pal[0],mid=pal[1],light=pal[2],cx=side?25:24;
  const r=(x,y,w,h,col)=>pr(dir===3?48-x-w:x,y,w,h,col);
  const poly=(ps,col)=>pp(dir===3?ps.map(([x,y])=>[48-x,y]):ps,col);
  const l=(x,y,xx,yy,col,w)=>pl(dir===3?47-x:x,y,dir===3?47-xx:xx,yy,col,w);
  const d=(x,y,n,col)=>poly([[x,y-n],[x+n,y],[x,y+n],[x-n,y]],col);
  if(type===13){
   // Compact rubble golem; separate boulder fists, chipped strata, and a
   // carried stone held above the head during the real throw warning.
   for(const [x,y] of [[side?17-k:14,33+k*.5],[side?25+k:28,33-k*.5]]){
    poly([[x-3,y],[x+5,y-2],[x+8,y+7],[x+5,y+11],[x-4,y+11]],shadow);
    poly([[x-2,y],[x+4,y-1],[x+6,y+7],[x+4,y+9],[x-3,y+9]],dark);r(x-1,y+1,6,4,mid);r(x-2,y+7,7,2,light);
   }
   poly([[cx-15,20],[cx-10,13],[cx+9,13],[cx+14,21],[cx+12,33],[cx+5,37],[cx-8,35]],shadow);
   poly([[cx-13,21],[cx-9,15],[cx+8,15],[cx+12,22],[cx+10,31],[cx+4,35],[cx-7,33]],dark);
   poly([[cx-9,16],[cx+2,15],[cx+6,23],[cx-2,28],[cx-11,23]],mid);poly([[cx-9,16],[cx+2,15],[cx,19],[cx-7,21]],light);
   poly([[cx+5,18],[cx+11,22],[cx+9,31],[cx+3,33],[cx,27]],"#596565");
   l(cx-2,22,cx+2,26,shadow,2);l(cx+2,26,cx-3,33,shadow,2);l(cx+3,27,cx+7,31,"#93968a");
   if(back){r(cx-5,20,10,9,mid);l(cx,20,cx-2,28,shadow,2);r(cx+2,23,2,4,"#9d9b7a");}
   const hx=cx+(side?2:0);
   poly([[hx-9,11],[hx-4,5],[hx+5,5],[hx+10,10],[hx+8,20],[hx-7,20]],shadow);
   poly([[hx-7,11],[hx-3,7],[hx+4,7],[hx+8,11],[hx+6,18],[hx-6,18]],mid);r(hx-3,7,7,2,light);
   if(back){l(hx-1,9,hx+2,17,shadow,2);r(hx-5,15,4,2,dark);}
   else if(side){r(hx+3,12,5,3,shadow);r(hx+6,12,2,2,"#f1d7a1");r(hx+5,16,3,2,dark);}
   else{r(hx-6,12,5,3,shadow);r(hx+2,12,5,3,shadow);r(hx-4,13,2,1,"#e6c982");r(hx+3,13,2,1,"#e6c982");r(hx-4,16,8,2,dark);}
   for(const sign of [-1,1]){
    const ax=cx+sign*13,ay=wind?12:att?23+sign*2:25+sign*k*.5,fx=ax+sign*(att?4:1);
    l(cx+sign*9,19,fx,ay,shadow,8);l(cx+sign*9,19,fx,ay,dark,5);
    poly([[fx-5,ay-4],[fx+4,ay-5],[fx+7,ay],[fx+4,ay+5],[fx-5,ay+4]],shadow);
    poly([[fx-4,ay-3],[fx+3,ay-3],[fx+5,ay],[fx+3,ay+4],[fx-4,ay+3]],mid);r(fx-2,ay-3,5,1,light);
   }
   if(wind){const bx=side?35:25;poly([[bx-7,5],[bx-2,1],[bx+5,2],[bx+8,7],[bx+4,13],[bx-4,13],[bx-8,9]],shadow);poly([[bx-5,5],[bx-1,3],[bx+4,4],[bx+6,7],[bx+3,11],[bx-3,11],[bx-6,8]],mid);l(bx-3,5,bx+4,5,light);l(bx,6,bx-2,10,dark);}
  }else if(type===14){
   // Stone gargoyle: huge scalloped wings, horned profile, tucked claws,
   // genuinely airborne body and six distinct wing-beat poses.
   for(const sign of [-1,1]){
    const scale=side&&sign===1?.7:1,x=v=>cx+sign*v*scale;
    const a=att?-5:wind?6:flap;
    poly([[x(5),17],[x(12),9+a],[x(20),3+a],[x(23),13+a],[x(20),31+a],[x(15),25+a],[x(12),34+a],[x(7),28]],shadow);
    poly([[x(7),17],[x(12),11+a],[x(19),5+a],[x(21),14+a],[x(19),28+a],[x(14),23+a],[x(11),31+a],[x(7),26]],dark);
    poly([[x(7),18],[x(12),11+a],[x(19),5+a],[x(15),20+a],[x(11),28]],mid);l(x(7),19,x(19),5+a,light);l(x(9),21,x(14),24+a,"#a3a6b0");l(x(8),22,x(11),30+a,"#9395a9");
   }
   poly([[cx-8,15],[cx+7,15],[cx+10,23],[cx+6,34],[cx,36],[cx-7,33],[cx-10,23]],shadow);
   poly([[cx-6,16],[cx+6,16],[cx+8,23],[cx+5,32],[cx,34],[cx-5,31],[cx-8,23]],dark);
   if(back){l(cx,17,cx,31,mid,3);for(let j=0;j<3;j++)r(cx-2,20+j*4,4,2,light);}else{poly([[cx-5,18],[cx+5,18],[cx+7,25],[cx,30],[cx-7,24]],mid);l(cx-4,20,cx+3,20,light);d(cx,25,3,"#a0a9b5");}
   for(const sign of [-1,1]){const x=cx+sign*5,y=32+(att?4:Math.abs(flap)*.35);l(x,29,x+sign*3,y,shadow,5);l(x,29,x+sign*3,y,mid,3);l(x+sign*3,y,x+sign*5,y+3,light,2);}
   const hx=cx+(side?2:0);
   poly([[hx-8,11],[hx-10,3],[hx-4,7],[hx+4,7],[hx+10,3],[hx+9,12],[hx+8,19],[hx,22],[hx-7,18]],shadow);
   poly([[hx-6,11],[hx-8,5],[hx-3,9],[hx+3,9],[hx+8,5],[hx+7,12],[hx+6,17],[hx,20],[hx-5,17]],mid);l(hx-7,6,hx-5,10,light);l(hx+7,6,hx+5,10,light);
   if(back){l(hx,10,hx,19,dark,2);r(hx-5,13,3,2,light);}
   else if(side){poly([[hx+2,11],[hx+8,12],[hx+11,16],[hx+6,19],[hx+2,17]],dark);r(hx+4,12,4,2,"#f2b5a0");r(hx+8,16,2,1,light);}
   else{r(hx-6,12,5,2,"#e3b2a1");r(hx+1,12,5,2,"#e3b2a1");r(hx-3,16,6,2,shadow);r(hx-2,17,1,2,light);r(hx+2,17,1,2,light);}
  }else if(type===15){
   // Eight individually articulated legs, enlarged abdomen, silk gland.
   const tilt=side?4:0;
   for(const sign of [-1,1])for(let i=0;i<4;i++){
    const step=caveGait[(frame+i*2+(sign===1?2:0))%6],rootX=cx+sign*7,rootY=16+i*5,
      kneeX=cx+sign*(17+(i%2)*2),kneeY=rootY+(i-1.5)*3-step*.5,footX=cx+sign*(22-(i%2)*2),footY=rootY+12+step*.65+(att&&i===0?-8:0);
    l(rootX,rootY,kneeX,kneeY,shadow,5);l(kneeX,kneeY,footX,footY,shadow,4);l(rootX,rootY,kneeX,kneeY,dark,3);l(kneeX,kneeY,footX,footY,mid,2);r(kneeX-1,kneeY-1,3,3,light);
   }
   const ax=cx-(side?7:0),ay=back?16:21;
   poly([[ax-11,ay-12],[ax,ay-16],[ax+11,ay-10],[ax+13,ay+4],[ax+6,ay+11],[ax-6,ay+11],[ax-13,ay+4]],shadow);
   poly([[ax-9,ay-11],[ax,ay-14],[ax+9,ay-9],[ax+11,ay+4],[ax+5,ay+9],[ax-5,ay+9],[ax-11,ay+3]],dark);
   poly([[ax-7,ay-8],[ax,ay-11],[ax+7,ay-7],[ax+5,ay+2],[ax-5,ay+4]],mid);l(ax-6,ay-7,ax,ay-10,light);
   d(ax,ay-2,4,"#bd7975");d(ax,ay-2,2,"#e2af97");l(ax,ay+4,ax,ay+8,"#a77b78");
   const hx=cx+(side?7:0),hy=back?10:29;
   poly([[hx-9,hy-5],[hx-4,hy-9],[hx+6,hy-9],[hx+10,hy-4],[hx+7,hy+6],[hx-7,hy+6]],shadow);
   poly([[hx-7,hy-4],[hx-3,hy-7],[hx+5,hy-7],[hx+8,hy-3],[hx+5,hy+4],[hx-5,hy+4]],mid);
   if(!back){for(let j=0;j<4;j++)r(hx-5+j*3,hy-3,2,2,j%2?"#f5d6a4":"#e9b094");l(hx-4,hy+3,hx-6,hy+(att?12:7),light,2);l(hx+4,hy+3,hx+6,hy+(att?12:7),light,2);}
   else{r(hx-4,hy,8,3,dark);r(hx-2,hy+1,4,1,light);}
   if(wind||att){const qx=side?37:24,qy=back?4:38;d(qx,qy,4,"#ded5c7");d(qx,qy,2,"#765561");}
  }else if(type===16){
   // Eyeless, exposed tendons and long hooked hands. A different gait:
   // forward hunched long steps, sensory ridges where eyes would be.
   const legs=side?[[18-k*2,31+k*.6],[27+k*2,31-k*.6]]:[[17,31+k*.6],[26,31-k*.6]];
   for(const [x,y] of legs){l(cx,28,x,y,shadow,7);l(x,y,x-1,y+9,shadow,5);l(cx,28,x,y,dark,4);l(x,y,x-1,y+9,mid,3);r(x-4,y+8,8,3,light);}
   poly([[cx-9,16],[cx-6,13],[cx+5,13],[cx+11,18],[cx+8,31],[cx-8,31]],shadow);
   poly([[cx-7,17],[cx-5,15],[cx+4,15],[cx+9,19],[cx+6,29],[cx-6,29]],dark);
   if(back){l(cx,16,cx,28,mid,3);for(let i=0;i<4;i++)r(cx-2,17+i*3,4,1,light);}
   else{for(let i=0;i<4;i++){l(cx-6,18+i*3,cx-1,20+i*3,mid,2);l(cx+6,18+i*3,cx+1,20+i*3,mid,2);}r(cx-1,18,3,10,"#794f57");}
   const hx=cx+(side?6:0);
   poly([[hx-8,10],[hx-5,5],[hx+6,5],[hx+10,10],[hx+7,19],[hx-5,20],[hx-9,16]],shadow);
   poly([[hx-6,10],[hx-4,7],[hx+5,7],[hx+8,11],[hx+5,18],[hx-4,18],[hx-7,15]],mid);
   r(hx-2,7,6,2,light);
   if(back){l(hx,9,hx,17,dark,2);r(hx-5,12,4,2,"#9f7779");}
   else{ // tightly sealed eye ridge, no glowing eyes
    r(hx-6,11,side?12:13,3,"#725359");for(let j=0;j<3;j++)r(hx-3+j*3,11,1,2,light);
    if(side){poly([[hx+2,14],[hx+10,14],[hx+9,18],[hx+5,19]],"#3a282f");r(hx+5,15,3,1,"#dbaf96");}
    else{r(hx-4,15,8,3,"#3d242d");r(hx-3,16,2,1,light);r(hx+2,16,2,1,light);}
   }
   for(const sign of [-1,1]){const ax=cx+sign*13,ay=wind?17:att?26:30+sign*k;const elbowX=cx+sign*(wind?9:13);l(cx+sign*7,17,elbowX,24,shadow,7);l(elbowX,24,ax+sign*(att?5:1),ay,shadow,5);l(cx+sign*7,17,elbowX,24,mid,4);l(elbowX,24,ax+sign*(att?5:1),ay,mid,3);for(let j=0;j<3;j++)l(ax+sign*(att?4:0)+j-1,ay,ax+sign*(att?7:1)+j,ay+5,light,1);}
  }else if(type===17){
   // Crystal sentinel levitates in angular armor, exposing beam core.
   for(const sign of [-1,1]){const x=cx+sign*((side?9:14)+(att?3:0)),y=18+(sign*flap*.3)-(wind?3:0);poly([[x-5,y],[x-4,y-10],[x+3,y-15],[x+7,y-5],[x+3,y+12],[x-4,y+8]],shadow);poly([[x-3,y],[x-2,y-9],[x+3,y-13],[x+5,y-5],[x+2,y+10],[x-3,y+7]],dark);poly([[x-2,y-9],[x+3,y-13],[x+2,y+5],[x-2,y+7]],mid);l(x+3,y-12,x+2,y+4,light);}
   poly([[cx-10,15],[cx-5,9],[cx+6,9],[cx+12,17],[cx+10,31],[cx,40-flap*.3],[cx-9,31]],shadow);
   poly([[cx-8,16],[cx-4,11],[cx+5,11],[cx+10,18],[cx+8,30],[cx,37-flap*.3],[cx-7,30]],dark);
   poly([[cx-6,17],[cx-3,12],[cx+5,12],[cx+7,21],[cx,34],[cx-7,24]],mid);l(cx-3,12,cx+5,12,light);
   if(back){l(cx,14,cx,30,dark,3);d(cx,23,3,light);}
   else{const bx=cx+(side?5:0),r0=att?8:wind?6:4;d(bx,23,r0,shadow);d(bx,23,r0-1,mid);d(bx,23,Math.max(2,r0-3),light);}
   const hx=cx+(side?4:0);poly([[hx-7,10],[hx-3,2],[hx+4,1],[hx+9,10],[hx+4,16],[hx-4,16]],shadow);
   poly([[hx-5,10],[hx-2,4],[hx+3,3],[hx+7,10],[hx+3,14],[hx-3,14]],dark);poly([[hx-2,4],[hx+3,3],[hx+2,13],[hx-3,14]],mid);l(hx+3,4,hx+2,12,light);
   if(!back){r(hx+(side?3:-4),9,side?4:8,2,light);r(hx+(side?4:-2),9,side?2:4,1,"#edf9e9");}
   for(const sign of [-1,1]){const ax=cx+sign*(12+(att?3:0));const ay=31+sign*flap*.35;d(ax,ay,4,dark);d(ax,ay,3,mid);r(ax-1,ay-2,2,2,light);}
  }else if(type===20){
   // Ancient fungus healer: skinny bent stem, hood of decayed bark, living
   // mycelial bead necklace and a tall lantern-staff. Tall, not cap-shaped.
   const stance=side?cx-1:cx,hy=6,hx=cx+(side?3:0),robe="#354741",trim="#90b6a0",flesh="#a7a78a",pale="#d0d6b1",green="#a7e6bd";
   const legs=side?[[stance-5-k,34+k*.6],[stance+3+k,34-k*.6]]:[[18,34+k*.6],[26,34-k*.6]];
   for(const [x,y] of legs){
    l(stance,29,x,y,shadow,5);l(x,y,x-1,y+9,shadow,4);l(stance,29,x,y,dark,3);l(x,y,x-1,y+9,mid,2);r(x-3,y+8,6,2,pale);
   }
   // Layered split robe and thin shoulders distinguish the shaman silhouette.
   poly([[stance-8,16],[stance+7,16],[stance+10,25],[stance+9,36-k*.5],[stance+5,40],[stance,35],[stance-6,41+k*.5],[stance-11,34]],shadow);
   poly([[stance-7,18],[stance+6,18],[stance+8,25],[stance+7,35-k*.5],[stance+4,38],[stance,33],[stance-6,39+k*.5],[stance-9,33]],robe);
   l(stance-6,19,stance-7,36+k*.5,trim,2);l(stance+5,20,stance+6,35-k*.5,mid,2);l(stance-1,24,stance-2,34,dark,2);
   if(back){l(stance,18,stance,34,trim,2);for(let i=0;i<4;i++){r(stance-2,19+i*4,4,1,green);r(stance-4,20+i*4,2,1,mid);}}
   else{l(stance-6,19,stance,25,trim,2);l(stance+6,19,stance,25,trim,2);d(stance+(side?3:0),24,wind?4:att?5:3,green);d(stance+(side?3:0),24,1,"#e3f7c8");}
   r(stance-5,28,10,2,"#5f5846");r(stance-2,28,4,2,"#b6bd92");
   // Branching living white-green threads hang from the mantle and wrists.
   for(const sign of [-1,1]){
    const ax=stance+sign*7,bx=ax+sign*(wind?6:att?8:4),ay=wind?14:att?18:24+sign*k*.45;
    l(ax,18,bx,ay,shadow,5);l(ax,18,bx,ay,flesh,3);r(bx-1,ay-1,3,3,pale);
    l(ax,20,ax+sign*2,27,trim,1);l(ax+sign*2,27,ax+sign*4,33+sign*k*.35,green,1);r(ax+sign*3,31+sign*k*.35,2,2,green);
    if(wind||att){l(bx,ay,bx+sign*3,ay-3,green,1);r(bx+sign*3,ay-4,2,2,"#e2ffd7");}
   }
   // Pointed fungal cowl and ancient hollow face beneath. No eyes/gills from rear.
   poly([[hx-9,hy+4],[hx-6,hy-2],[hx,hy-5],[hx+6,hy-2],[hx+10,hy+5],[hx+7,hy+13],[hx-7,hy+13]],shadow);
   poly([[hx-7,hy+4],[hx-5,hy],[hx,hy-3],[hx+5,hy],[hx+8,hy+5],[hx+5,hy+11],[hx-5,hy+11]],dark);
   poly([[hx-5,hy],[hx,hy-3],[hx+4,hy],[hx+3,hy+3],[hx-4,hy+4]],mid);l(hx-4,hy,hx,hy-2,trim);
   if(back){l(hx,hy+2,hx,hy+10,trim,2);r(hx-4,hy+7,2,2,green);r(hx+3,hy+7,2,2,green);}
   else if(side){
    poly([[hx+1,hy+4],[hx+6,hy+4],[hx+9,hy+7],[hx+6,hy+8],[hx+5,hy+12],[hx+1,hy+11]],flesh);
    r(hx+4,hy+6,4,1,shadow);r(hx+6,hy+6,2,1,green);r(hx+4,hy+10,2,1,pale);
   }else{
    poly([[hx-5,hy+4],[hx+5,hy+4],[hx+6,hy+8],[hx+2,hy+12],[hx-2,hy+12],[hx-6,hy+8]],flesh);
    r(hx-4,hy+6,3,2,shadow);r(hx+1,hy+6,3,2,shadow);r(hx-3,hy+6,2,1,green);r(hx+2,hy+6,2,1,green);r(hx-2,hy+10,4,1,dark);
   }
   // Beard-like branching hyphae glow and drape around the jaw, visible
   // in profile and back without hiding the narrow face.
   for(let j=0;j<3;j++){const x=hx-4+j*4,y=hy+11;l(x,y,x+(j-1)*2,y+7,trim,1);r(x+(j-1)*2,y+6,2,2,green);}
   // Walking cane / lantern-staff. Different grip and raised lantern during
   // channel and release; fixed proper silhouette in all four directions.
   const sx=side?38:36,sy=wind?3:att?6:12+k*.35;
   l(sx-3,43,sx,sy+7,shadow,4);l(sx-2,42,sx,sy+7,"#947e61",2);l(sx,sy+7,sx+3,sy+3,trim,1);
   poly([[sx-4,sy],[sx,sy-4],[sx+4,sy],[sx+5,sy+6],[sx,sy+9],[sx-5,sy+6]],shadow);
   poly([[sx-3,sy+1],[sx,sy-2],[sx+3,sy+1],[sx+3,sy+5],[sx,sy+7],[sx-3,sy+5]],wind||att?green:"#649783");
   r(sx-1,sy+1,2,4,wind||att?"#edffd1":pale);l(sx-4,sy+6,sx+4,sy+6,"#b6bc9d",1);
   if(wind||att){d(sx,sy+2,att?5:3,"#b7e9be");d(sx,sy+2,2,"#f0ffd7");for(let j=0;j<3;j++)r(sx-7+j*6,sy-3-j%2,1,2,green);}
  }else{
   // Fungal carrier: layered mottled cap with gills, lichen-covered stem,
   // tiny bent legs and distinct spore pore inflation on attack.
   const w=wind?15:att?16:13,cx0=cx,rootY=32;
   for(const sign of [-1,1]){const x=cx0+sign*6+sign*(side?k:0),y=35+sign*k*.6;l(cx0+sign*4,29,x,y,shadow,6);l(x,y,x+sign*2,y+7,shadow,5);l(cx0+sign*4,29,x,y,dark,4);l(x,y,x+sign*2,y+7,mid,3);r(x-3,y+5,7,3,light);}
   poly([[cx0-10,17],[cx0-7,14],[cx0+7,14],[cx0+10,21],[cx0+7,34],[cx0-8,34]],shadow);
   poly([[cx0-8,18],[cx0-5,16],[cx0+5,16],[cx0+8,22],[cx0+6,32],[cx0-6,32]],"#87755a");
   l(cx0-5,19,cx0-4,31,light,2);l(cx0+4,21,cx0+6,31,"#564838",2);for(let j=0;j<4;j++)r(cx0-4+(j%2)*5,19+j*3,3,2,"#6a6146");
   for(const sign of [-1,1]){const ax=cx0+sign*11,ay=wind?18:att?22:25+sign*k;l(cx0+sign*6,20,ax,ay,shadow,5);l(cx0+sign*6,20,ax,ay,mid,3);r(ax-2,ay,4,3,light);}
   const hx=cx0+(side?2:0),hy=8+(att?-1:0);
   poly([[hx-w,hy+10],[hx-w+3,hy+2],[hx-6,hy-4],[hx+5,hy-5],[hx+w-3,hy+2],[hx+w,hy+10],[hx+w-5,hy+15],[hx-w+5,hy+15]],shadow);
   poly([[hx-w+2,hy+9],[hx-w+4,hy+3],[hx-5,hy-2],[hx+4,hy-3],[hx+w-4,hy+3],[hx+w-2,hy+9],[hx+w-6,hy+13],[hx-w+6,hy+13]],"#73584b");
   poly([[hx-w+4,hy+8],[hx-6,hy+1],[hx+4,hy-2],[hx+w-4,hy+6],[hx+w-6,hy+9]],wind?"#c29863":"#a68a62");
   l(hx-w+5,hy+8,hx+w-5,hy+8,dark,2);for(let j=0;j<5;j++)r(hx-w+5+j*(w*2-10)/4,hy+10,2,3,light);
   for(let j=0;j<4;j++){const x=hx-8+j*5,y=hy+2+(j%2)*3;d(x,y,wind||att?3:2,j%2?"#d0b77e":"#d7c784");}
   if(!back){r(hx+(side?4:-5),hy+15,side?5:10,2,"#382f32");r(hx+(side?6:-4),hy+15,2,1,"#d4d69b");if(!side)r(hx+3,hy+15,2,1,"#d4d69b");}
   else{l(hx,hy-2,hx,hy+7,"#614e43",2);}
   if(att){for(let j=0;j<3;j++){r(hx-13+j*13,hy-3-(j%2)*3,2,2,light);r(hx-10+j*10,hy-6,1,1,light);}}
  }
 });
}
// Ordinary cave troll is a scraggy goblin-like humanoid. The large
// guardian keeps the original colossal crystalline brute untouched.
function goblinSprite(dir,frame,action){
 return caveArtAsset("goblin:"+dir+":"+frame+":"+action,48,({r:pr,poly:pp,l:pl})=>{
  const side=dir===1||dir===3,back=dir===2,k=caveGait[frame],wind=action===1,att=action===2,
   cx=side?24:23,hx=cx+(side?5:0),hy=9+(att?2:0),ink="#171c23",skin="#77876a",dark="#48594e",slt="#a9b08a",cloth="#54433a",clothL="#89765b",tooth="#d9d4b4";
  const r=(x,y,w,h,col)=>pr(dir===3?48-x-w:x,y,w,h,col);
  const poly=(ps,col)=>pp(dir===3?ps.map(([x,y])=>[48-x,y]):ps,col);
  const l=(x,y,xx,yy,col,w)=>pl(dir===3?47-x:x,y,dir===3?47-xx:xx,yy,col,w);
  // Knobbly knees, long bare shins and splayed feet. A lean runner rather
  // than the boss's broad stone-armored stance.
  const legs=side?[[cx-7-k*1.6,31+k*.6],[cx+3+k*1.6,31-k*.6]]:[[cx-7,31+k*.6],[cx+5,31-k*.6]];
  for(const [x,y] of legs){
   l(cx+(x<cx?-4:4),27,x,y,ink,7);l(x,y,x-1,y+9,ink,5);
   l(cx+(x<cx?-4:4),27,x,y,dark,5);l(x,y,x-1,y+9,skin,3);
   r(x-1,y,4,3,slt);r(x-3,y+8,8,3,ink);r(x-2,y+8,6,2,skin);
   r(x+2,y+8,2,1,tooth);
  }
  // Bent spine and exposed collarbones, shredded shoulder mantle + loincloth.
  poly([[cx-12,18],[cx-8,14],[cx+6,16],[cx+10,23],[cx+8,31],[cx-8,31],[cx-13,24]],ink);
  poly([[cx-10,19],[cx-7,16],[cx+5,18],[cx+8,23],[cx+6,29],[cx-7,29],[cx-11,23]],dark);
  if(back){l(cx-2,18,cx-3,28,slt,2);for(let i=0;i<3;i++){l(cx-6,19+i*3,cx-3,20+i*3,skin);l(cx+5,20+i*3,cx-1,21+i*3,skin);}}
  else{poly([[cx-9,19],[cx+4,18],[cx+7,23],[cx+2,29],[cx-6,28]],skin);l(cx-8,20,cx-1,21,slt,2);l(cx+1,19,cx+5,22,slt);for(let i=0;i<3;i++)l(cx-5,23+i*2,cx+2,24+i*2,"#5e6c55");}
  poly([[cx-10,18],[cx-13,23],[cx-10,30],[cx-6,29],[cx-7,20]],cloth);
  l(cx-10,19,cx-9,29,clothL,2);l(cx-7,18,cx+7,27,ink,3);l(cx-6,19,cx+6,26,clothL,1);
  poly([[cx-9,28],[cx+8,28],[cx+9,35],[cx+3,33],[cx,37],[cx-5,34],[cx-9,36]],ink);
  poly([[cx-7,29],[cx+6,29],[cx+7,33],[cx+2,31],[cx,35],[cx-5,32],[cx-7,34]],cloth);r(cx-7,29,13,2,clothL);r(cx-2,29,4,3,"#a49d80");
  // Long stringy arms with big bare knuckles; asymmetrical weapon hand.
  const lx=side?cx-12:8,ly=24+k*.65+(wind?-3:att?3:0),rx=side?cx+11:36,ry=wind?14:att?32:25-k*.65;
  l(cx-9,19,lx+1,23,ink,6);l(lx+1,23,lx,ly,ink,5);l(cx-9,19,lx+1,23,dark,4);l(lx+1,23,lx,ly,skin,3);r(lx-2,ly,5,4,skin);r(lx-1,ly,3,1,slt);
  l(cx+7,19,rx-2,ry-3,ink,6);l(rx-2,ry-3,rx,ry,ink,5);l(cx+7,19,rx-2,ry-3,dark,4);l(rx-2,ry-3,rx,ry,skin,3);r(rx-2,ry,5,4,skin);r(rx-1,ry,3,1,slt);
  // Oversized pointed ears and a face with triangular crooked nose, underbite
  // tusks and prominent heavy brow. Rear view has no accidental front eyes.
  const earY=hy+4;
  if(side){
   poly([[hx-6,earY-2],[hx-17,earY-8],[hx-14,earY+1],[hx-6,earY+6]],ink);
   poly([[hx-7,earY-1],[hx-15,earY-6],[hx-12,earY+1],[hx-7,earY+4]],skin);l(hx-14,earY-4,hx-8,earY+2,"#b09a83",1);
  }else for(const sign of [-1,1]){
   poly([[hx+sign*7,earY-3],[hx+sign*17,earY-8],[hx+sign*14,earY+2],[hx+sign*7,earY+6]],ink);
   poly([[hx+sign*8,earY-2],[hx+sign*15,earY-6],[hx+sign*13,earY+1],[hx+sign*8,earY+4]],skin);l(hx+sign*14,earY-4,hx+sign*8,earY+2,"#b09a83");
  }
  poly([[hx-9,hy],[hx-5,hy-5],[hx+4,hy-5],[hx+9,hy-1],[hx+10,hy+7],[hx+6,hy+13],[hx-5,hy+13],[hx-10,hy+7]],ink);
  poly([[hx-7,hy],[hx-4,hy-3],[hx+4,hy-3],[hx+7,hy],[hx+8,hy+6],[hx+5,hy+11],[hx-4,hy+11],[hx-8,hy+6]],skin);
  l(hx-4,hy-3,hx+3,hy-3,slt,2);r(hx-6,hy+1,4,2,dark);
  if(back){l(hx,hy-2,hx,hy+10,dark,3);l(hx-5,hy+3,hx-4,hy+9,slt);l(hx+4,hy+3,hx+3,hy+9,dark);r(hx-3,hy+9,6,2,"#666b58");}
  else if(side){
   poly([[hx+1,hy+2],[hx+8,hy+2],[hx+10,hy+5],[hx+15,hy+7],[hx+12,hy+9],[hx+8,hy+8],[hx+7,hy+11],[hx+3,hy+12]],ink);
   poly([[hx+3,hy+3],[hx+7,hy+3],[hx+9,hy+6],[hx+13,hy+7],[hx+12,hy+8],[hx+8,hy+7],[hx+6,hy+10],[hx+3,hy+10]],skin);
   r(hx+4,hy+3,5,2,"#35463d");r(hx+5,hy+5,3,1,"#e9c777");r(hx+6,hy+5,1,1,"#5b332e");
   l(hx+7,hy+6,hx+12,hy+7,slt);r(hx+5,hy+10,5,2,ink);r(hx+8,hy+9,2,3,tooth);r(hx+3,hy+11,4,2,dark);
  }else{
   r(hx-6,hy+3,5,2,"#34463b");r(hx+1,hy+3,5,2,"#34463b");r(hx-5,hy+5,3,1,"#e8c67b");r(hx+2,hy+5,3,1,"#e8c67b");r(hx-4,hy+5,1,1,"#60352d");r(hx+3,hy+5,1,1,"#60352d");
   poly([[hx-2,hy+5],[hx+1,hy+4],[hx+3,hy+8],[hx+1,hy+9],[hx-3,hy+8]],dark);l(hx-1,hy+5,hx+1,hy+7,slt,2);
   r(hx-5,hy+9,10,3,ink);r(hx-5,hy+8,2,4,tooth);r(hx+3,hy+8,2,4,tooth);r(hx-2,hy+11,4,1,"#8c7967");
  }
  // Brow pocks and scraps of dark hair, not a helmet or rocky growth.
  r(hx-4,hy-3,7,2,"#454b3f");r(hx-2,hy-5,3,3,"#4c5442");r(hx-6,hy,2,2,slt);
  // Solid stone mallet tied to a crooked wood handle. The locked slam
  // warning holds it overhead; the release slams low in the target direction.
  const gx=rx,gy=ry+2,wx=side?(att?40:33):(att?37:36),
   wy=wind?5:att?37:side?27:23;
  l(gx,gy,wx,wy+2,ink,4);l(gx,gy,wx,wy+2,"#887052",2);l(gx,gy,wx,wy+2,"#b69a66");
  poly([[wx-6,wy-5],[wx+2,wy-7],[wx+8,wy-3],[wx+9,wy+4],[wx+2,wy+7],[wx-7,wy+4]],ink);
  poly([[wx-5,wy-4],[wx+2,wy-5],[wx+6,wy-2],[wx+7,wy+3],[wx+1,wy+5],[wx-5,wy+3]],"#656d6a");
  poly([[wx-4,wy-4],[wx+2,wy-5],[wx+5,wy-2],[wx-2,wy]],"#a8aba0");l(wx+1,wy-2,wx-2,wy+4,"#404846",2);l(wx-1,wy-3,wx+3,wy+5,"#bb9b6b");
 });
}
const goblinPoseMemo=new WeakMap();
function goblinPose(e){
 const card=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);
 let q=goblinPoseMemo.get(e);
 if(!q){q={x:e.x,y:e.y,last:anim,gait:0,dir:card(p.x-e.x,p.y-e.y),moving:false};goblinPoseMemo.set(e,q);}
 const dx=e.x-q.x,dy=e.y-q.y,d=Math.hypot(dx,dy);
 if(d>.025){q.dir=card(dx,dy);q.gait=(q.gait+Math.min(d,35))%36;q.moving=true;}else if(anim>q.last)q.moving=false;
 q.x=e.x;q.y=e.y;q.last=anim;
 if((e.slamWarn>0||e.attackAnim>0)&&Number.isFinite(e.slamX)&&Number.isFinite(e.slamY))q.dir=card(e.slamX-e.x,e.slamY-e.y);
 q.frame=e.frozen>0?0:q.moving?Math.floor(q.gait/6)%6:0;return q;
}
function drawGoblinCreature(e,x,y,opacity=1,deadPose=false){
 const q=deadPose?{dir:0,frame:0,moving:false}:goblinPose(e),action=deadPose?0:e.slamWarn>0?1:e.attackAnim>0?2:0;
 const sprite=goblinSprite(q.dir,q.frame,action),size=44,bob=q.moving?Math.abs(caveGait[q.frame])*.38:0;
 c.save();c.globalAlpha*=opacity;c.fillStyle="#151820";c.beginPath();c.ellipse(x,y+1,12,4,0,0,Math.PI*2);c.fill();
 c.imageSmoothingEnabled=false;c.drawImage(sprite,Math.round(x-size/2),Math.round(y-size+3+bob),size,size);c.restore();
}
const cavePoseMemo=new WeakMap();
function cavePose(e){
 const card=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);
 let q=cavePoseMemo.get(e);
 if(!q){q={x:e.x,y:e.y,last:anim,gait:0,dir:card(p.x-e.x,p.y-e.y),moving:false};cavePoseMemo.set(e,q);}
 const dx=e.x-q.x,dy=e.y-q.y,d=Math.hypot(dx,dy);
 if(d>.025){q.dir=card(dx,dy);q.gait=(q.gait+Math.min(d,35))%36;q.moving=true;}else if(anim>q.last)q.moving=false;
 q.x=e.x;q.y=e.y;q.last=anim;
 if(e.type===20&&(e.caveHealWarn>0||e.caveHealFX>0)&&e.caveHealTarget&&!e.caveHealTarget.dead)q.dir=card(e.caveHealTarget.x-e.x,e.caveHealTarget.y-e.y);
 else if((e.caveWarn>0||e.caveDash>0||e.attackAnim>0)&&Number.isFinite(e.caveAngle))q.dir=card(Math.cos(e.caveAngle),Math.sin(e.caveAngle));
 const air=e.type===14||e.type===17;
 q.frame=e.frozen>0?0:air?Math.floor(anim*(e.type===14?11:5))%6:q.moving?Math.floor(q.gait/6)%6:0;
 return q;
}
function drawCaveCreature(e,x,y,opacity=1,deadPose=false){
 const q=deadPose?{dir:e.dir||0,frame:0,moving:false}:cavePose(e),
  phase=deadPose?0:e.caveWarn>0||e.caveHealWarn>0?1:e.caveDash>0||e.attackAnim>0||e.caveHealFX>0?2:0,
  size=e.big?68:e.type===20?44:e.type===15||e.type===14?44:41,
  air=e.type===14||e.type===17,bob=deadPose?0:air?-4-Math.sin(anim*(e.type===14?10:4))*2.5:q.moving?Math.abs(caveGait[q.frame])*.36:0;
 const sprite=caveCreatureSprite(e.type,q.dir,q.frame,phase);
 c.save();c.globalAlpha*=opacity;c.fillStyle="#151820";c.beginPath();c.ellipse(x,y+1,size*.31,4,0,0,Math.PI*2);c.fill();
 c.imageSmoothingEnabled=false;c.drawImage(sprite,Math.round(x-size/2),Math.round(y-size+3+bob),size,size);c.restore();
 if(!deadPose&&e.type===17)glow(x,y-19,17,"#67b6bb");
 if(!deadPose&&e.type===20)glow(x,y-25,e.caveHealWarn>0||e.caveHealFX>0?26:14,"#7bbd9e");
}
// Warnings and hazards read actual world geometry from the cave simulation.
// Transform the whole warning to the game's .72 vertical projection, so
// the attack boundaries match collision exactly (including reflected rays).
const CaveWarningColors={rock:"#d6c29d",dive:"#9baad6",web:"#e4d7cc",hunt:"#ee9a88",beam:"#71e7eb",spore:"#e4c57c"};
function drawCaveWarning(e){
 if(e.type<13||e.type>18||!e.caveKind)return;
 // Only the beam cast itself may replay its locked flash. A later
 // ordinary contact swing uses attackAnim too, but is not a new beam.
 const warn=e.caveWarn>0,beam=e.caveKind==="beam",flash=beam&&!warn&&e.attackKind==="cave-beam"&&e.attackAnim>0;
 if(!warn&&!flash)return;
 const col=CaveWarningColors[e.caveKind]||"#e2bf9e",progress=warn?Math.max(0,Math.min(1,1-e.caveWarn/(e.caveWarnMax||1))):1,
  alpha=warn?.62+.26*progress:Math.min(1,e.attackAnim/.44),tracking=warn&&e.caveKind!=="hunt"&&OrdinaryAim.tracking(e.caveWarn),locked=warn&&e.caveKind!=="hunt"&&!tracking;
 const ox=e.caveOX??e.x,oy=e.caveOY??e.y,tx=e.caveTX??e.x,ty=e.caveTY??e.y,rad=e.caveRadius||14;
 c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.strokeStyle=col;c.fillStyle=col;
 const strip=(x,y,ex,ey,width)=>{
  const dx=ex-x,dy=ey-y,n=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),nx=-dy/n*width,ny=dx/n*width;
  c.beginPath();c.moveTo(x+nx,y+ny);c.lineTo(ex+nx,ey+ny);c.arc(ex,ey,width,a+Math.PI/2,a-Math.PI/2,true);c.lineTo(x-nx,y-ny);c.arc(x,y,width,a-Math.PI/2,a+Math.PI/2,true);c.closePath();
  c.globalAlpha=alpha*(flash?.40:.16);c.fill();c.globalAlpha=alpha;c.lineWidth=flash?2.7:locked?2:1.55;c.setLineDash(flash||locked?[]:[5,4]);c.stroke();c.setLineDash([]);
  c.globalAlpha=alpha*.85;c.lineWidth=flash?3:1.1;c.strokeStyle=flash?"#e8ffff":col;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();c.strokeStyle=col;
  if(warn){const ax=x+dx*.7,ay=y+dy*.7;c.beginPath();c.moveTo(ax-6*Math.cos(a)-5*Math.sin(a),ay-6*Math.sin(a)+5*Math.cos(a));c.lineTo(ax,ay);c.lineTo(ax-6*Math.cos(a)+5*Math.sin(a),ay-6*Math.sin(a)-5*Math.cos(a));c.stroke();}
 };
 if(e.caveKind==="web"||e.caveKind==="spore"){
  c.beginPath();c.arc(tx,ty,rad,0,Math.PI*2);c.globalAlpha=alpha*.19;c.fill();c.globalAlpha=alpha;c.lineWidth=locked?2:1.65;c.setLineDash(locked?[]:[5,4]);c.stroke();c.setLineDash([]);
  if(e.caveKind==="web"){
   for(let j=0;j<6;j++){const a=j*Math.PI/3;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+Math.cos(a)*rad,ty+Math.sin(a)*rad);c.stroke();}
   c.globalAlpha=alpha*.65;c.beginPath();c.arc(tx,ty,rad*.56,0,Math.PI*2);c.stroke();
  }else{
   for(let j=0;j<6;j++){const a=j*Math.PI/3+progress,xx=tx+Math.cos(a)*rad*.58,yy=ty+Math.sin(a)*rad*.58;c.beginPath();c.arc(xx,yy,2+progress*2,0,Math.PI*2);c.stroke();}
  }
 }else if((beam||e.caveKind==="rock")&&e.caveRays?.length){
  for(const q of e.caveRays)strip(q.x,q.y,q.tx,q.ty,q.width??rad);
 }else{
  strip(ox,oy,tx,ty,rad);
  if(e.caveKind==="hunt"&&warn){
   // Sound-hunter's listening rings are decorative and deliberately inside
   // the marked origin, never presented as a larger damage area.
   c.globalAlpha=.5;c.setLineDash([2,4]);for(let i=0;i<2;i++){c.beginPath();c.arc(ox,oy,4+progress*6+i*3,0,Math.PI*2);c.stroke();}c.setLineDash([]);
  }
 }
 c.restore();
}
function drawCaveHazards(){
 if(typeof CaveHazards==="undefined")return;
 for(const q of CaveHazards){
  const x=X(q.x),y=Y(q.y),r=q.radius||10;if(x<-r-40||x>W+r+40||y<-r-40||y>H+r+40)continue;
  const f=Math.max(0,Math.min(1,q.life/.35));c.save();c.globalAlpha=f;
  if(q.kind==="rock"){
   // World radius is the actual moving stone; its collision buffer is
   // indicated unobtrusively by a small amber floor ellipse.
   c.strokeStyle="#b7a587";c.lineWidth=1.25;c.beginPath();c.ellipse(x,y,r+4,(r+4)*.72,0,0,Math.PI*2);c.stroke();
   c.translate(x,y-r*.35);c.rotate(anim*12*(q.vx<0?-1:1));
   c.fillStyle="#293139";c.beginPath();c.moveTo(-r*.8,-r*.25);c.lineTo(-r*.45,-r*.83);c.lineTo(r*.4,-r*.82);c.lineTo(r*.91,-r*.12);c.lineTo(r*.52,r*.71);c.lineTo(-r*.5,r*.76);c.closePath();c.fill();
   c.fillStyle="#7d8988";c.beginPath();c.moveTo(-r*.6,-r*.25);c.lineTo(-r*.35,-r*.65);c.lineTo(r*.33,-r*.6);c.lineTo(r*.68,-r*.1);c.lineTo(r*.33,r*.5);c.lineTo(-r*.37,r*.52);c.closePath();c.fill();
   line(-r*.24,-r*.58,r*.31,-r*.51,"#c0beaa",1.3);line(.1,-r*.38,-r*.15,r*.15,"#39464c",2);line(-r*.15,r*.15,r*.45,r*.32,"#39464c",1.3);
  }else if(q.kind==="web"){
   c.globalAlpha=f*.35;c.fillStyle="#989a9b";c.beginPath();c.ellipse(x,y,r,r*.72,0,0,Math.PI*2);c.fill();
   c.globalAlpha=f*.85;c.strokeStyle="#e1d9cc";c.lineWidth=1.2;
   for(let j=0;j<8;j++){const a=j*Math.PI/4,b=a+Math.PI/4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.72);c.stroke();for(const rr of [.34,.64,.98]){c.beginPath();c.moveTo(x+Math.cos(a)*r*rr,y+Math.sin(a)*r*rr*.72);c.quadraticCurveTo(x+Math.cos((a+b)/2)*r*rr*.87,y+Math.sin((a+b)/2)*r*rr*.62,x+Math.cos(b)*r*rr,y+Math.sin(b)*r*rr*.72);c.stroke();}}
  }else if(q.kind==="spore"){
   // Amber fungal dust is a truly damaging cloud, unlike scenic mushrooms.
   c.globalAlpha=f*.26;c.fillStyle="#a88750";c.beginPath();c.ellipse(x,y,r,r*.72,0,0,Math.PI*2);c.fill();c.globalAlpha=f*.78;c.strokeStyle="#d7bb79";c.lineWidth=1.25;c.beginPath();c.ellipse(x,y,r,r*.72,0,0,Math.PI*2);c.stroke();
   const n=window.gameSettings?.particles===false?3:window.gameSettings?.graphics==="low"?6:10;
   for(let j=0;j<n;j++){const a=j*2.399+anim*.9,rr=r*(.25+.64*((j*7%11)/11)),xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.63-Math.sin(anim*3+j)*3;rect(xx-1,yy-1,3,3,j%2?"#b69b62":"#e6d09b");}
  }
  c.restore();
 }
}
function drawCaveHealerChannel(e){
 if(e.type!==20||e.dead||e.frozen>0||!(e.caveHealWarn>0))return;
 const target=e.caveHealTarget;
 if(!target||target.dead||!(target.hp<target.max))return;
 const x=X(e.x),y=Y(e.y)-24,tx=X(target.x),ty=Y(target.y)-10;
 if((x<-80||x>W+80||y<-80||y>H+80)&&(tx<-80||tx>W+80||ty<-80||ty>H+80))return;
 const t=Math.max(0,Math.min(1,1-e.caveHealWarn/(e.caveHealWarnMax||1))),mx=(x+tx)*.5,my=(y+ty)*.5-11;
 c.save();c.globalAlpha=.72+.20*t;
 // Twin thin organic strands, not a damage-like beam or hostile warning.
 for(const sign of [-1,1]){c.strokeStyle=sign<0?"#6ca99a":"#b9ebbf";c.lineWidth=sign<0?2.2:1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my+sign*6,tx,ty);c.stroke();}
 const count=window.gameSettings?.particles===false?2:window.gameSettings?.graphics==="low"?3:6;
 for(let j=0;j<count;j++){const q=(anim*1.6+j/count)%1,one=1-q,px=one*one*x+2*one*q*mx+q*q*tx,py=one*one*y+2*one*q*my+q*q*ty;rect(px-1,py-1,2,2,j%2?"#8bcf9f":"#dcf7c9");}
 c.strokeStyle="#b9ebbf";c.lineWidth=1.6;c.beginPath();c.ellipse(tx,ty+10,8+3*t,5+2*t,0,0,Math.PI*2);c.stroke();
 // Small healing plus over the recipient, visibly filling only during channel.
 c.globalAlpha=.35+.6*t;rect(tx-1,ty-15,2,8,"#d1f6c0");rect(tx-4,ty-12,8,2,"#d1f6c0");
 // The two small seed lights show how many full restorations this ally
 // can still receive. They belong to the live channel, never a new HUD.
 const left=caveHealTargetCharges(target);for(let i=0;i<CaveHealRules.perTarget;i++){
  const xx=tx+(i-.5)*8,yy=ty-20;
  c.beginPath();c.ellipse(xx,yy,2.4,1.8,0,0,Math.PI*2);c.fillStyle=i<left?"#bdf1ad":"#455f55";c.fill();
 }
 c.restore();
}
const caveHealPulses=[];
GameEvents.on("run:beforeStart",()=>{caveHealPulses.length=0;});
GameEvents.on("enemy:heal",v=>{
 if(v?.source?.type!==20||!v.target||!Number.isFinite(v.amount)||v.amount<=0)return;
 if(caveHealPulses.length>=18)caveHealPulses.shift();
 caveHealPulses.push({target:v.target,amount:v.amount,full:v.full===true,x:v.target.x,y:v.target.y,born:anim});
});
function drawCaveHealEffects(){
 let w=0;
 for(const q of caveHealPulses){
  const age=anim-q.born;if(age<0||age>.60)continue;caveHealPulses[w++]=q;
  const t=age/.60,tx=q.target&&!q.target.dead?q.target.x:q.x,ty=q.target&&!q.target.dead?q.target.y:q.y,x=X(tx),y=Y(ty);
  if(x<-60||x>W+60||y<-60||y>H+60)continue;
  c.save();c.globalAlpha=Math.min(1,(1-t)*1.5);
  c.strokeStyle="#a9e3b2";c.lineWidth=2;c.beginPath();c.ellipse(x,y,7+14*t,4+10*t,0,0,Math.PI*2);c.stroke();
  c.strokeStyle="#67b597";c.lineWidth=1;c.beginPath();c.ellipse(x,y-8,5+9*t,7+12*t,0,0,Math.PI*2);c.stroke();
  for(let j=0;j<3;j++){const a=j*Math.PI*2/3+t,xx=x+Math.cos(a)*(9+5*t),yy=y-8-Math.sin(t*Math.PI)*18+Math.sin(a)*4;rect(xx-1,yy-3,2,6,"#c1f3b4");rect(xx-3,yy-1,6,2,"#c1f3b4");}
  c.fillStyle="#c8f4b7";c.font=q.full?"bold 11px monospace":"bold 9px monospace";c.textAlign="center";c.fillText("+"+Math.round(q.amount),x,y-24-16*t);
  c.restore();
 }
 caveHealPulses.length=w;
}
