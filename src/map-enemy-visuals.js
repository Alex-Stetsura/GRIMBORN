// Distinct cave/village sprite silhouettes and world-space hazard rendering.
function drawMapCreature(e,x,y,final=false,opacity=1,deadPose=false){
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
function drawMapMobWarning(e){
 if(e.type!==8||e.big||!e.slamWarn)return;
 const x=X(e.slamX),y=Y(e.slamY);c.save();c.fillStyle="#d6b76a";c.strokeStyle="#f1ca7e";c.globalAlpha=.24;c.beginPath();c.ellipse(x,y,34,24.48,0,0,Math.PI*2);c.fill();c.globalAlpha=.85;c.setLineDash([4,3]);c.stroke();c.setLineDash([]);c.restore();
}
function drawNewGuardianHazard(q,kind,col,f){
 c.save();c.fillStyle=col;c.strokeStyle="#ffe9d0";c.lineWidth=1.5;
 if(q.shape==="disc"){const h=12+24*Math.sin(Math.PI*(.1+.8*f));c.beginPath();c.moveTo(q.x-8,q.y+4);c.lineTo(q.x,q.y-h);c.lineTo(q.x+8,q.y+4);c.closePath();c.fill();c.stroke();}
 else if(q.shape==="strip"){c.translate(q.x+Math.cos(q.a)*q.len*f,q.y+Math.sin(q.a)*q.len*f);c.rotate(q.a);c.beginPath();c.moveTo(-10,-8);c.lineTo(9,-5);c.lineTo(15,0);c.lineTo(9,5);c.lineTo(-10,8);c.closePath();c.fill();c.stroke();}
 else for(let j=0;j<7;j++){const a=q.a-q.arc+(j+.5)*2*q.arc/7,x=q.x+Math.cos(a)*(q.r-q.w*.4),y=q.y+Math.sin(a)*(q.r-q.w*.4);c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y);c.lineTo(x,y-8-7*Math.sin(f*4+j));c.closePath();c.fill();c.stroke();}
 c.restore();
}
