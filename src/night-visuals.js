// Dark Atlas II — visual-only, cached native pixel sprites. No simulation writes.
const NightVisuals=(()=>{
 const colors=[
 ["#303f36","#718773","#a2bb91"],["#403d2a","#777343","#b1bc6c"],["#384731","#748b43","#b5da57"],["#332d3d","#766c87","#a3d8a4"],
 ["#3c3130","#8e6961","#e4a46f"],["#413934","#91816e","#e8ba86"],["#492f29","#a26946","#ffb368"],["#403032","#87716c","#cbb272"],
 ["#35323e","#8c8599","#d3c8bd"],["#3a3b47","#77788b","#c1becf"],["#344251","#7298b1","#a9e8fc"],["#424036","#a09576","#f3d9a2"],
 ["#4c4539","#98856b","#e3d4a0"],["#493e37","#b09b7e","#e4d7b4"],["#3a4039","#817f57","#d0ca82"],["#463a49","#a18d99","#d5d3b6"],
 ["#282b40","#777a9b","#c3a9e7"],["#312b42","#8e6eac","#efb6fb"],["#32263e","#81708b","#cf9acf"],["#413046","#a079a2","#f0b5cf"]
 ];
 const guardianTypes={swamp:24,fortress:25,cathedral:31,necropolis:33,abyss:37};
 const atlas=new Map(),poses=new WeakMap(),gait=[0,2,4,0,-2,-4];
 function sprite(type,dir,frame,action=0,phase=0){
  const key=[type,dir,frame,action,phase].join(":");if(atlas.has(key)){const v=atlas.get(key);atlas.delete(key);atlas.set(key,v);return v;}
  const cv=document.createElement("canvas");cv.width=cv.height=64;const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  const [base,mid,hi]=colors[type-21]||colors[0],ink="#15131c",edge="#28242c",k=gait[frame%6],wind=action===1,att=action===2,side=dir===1||dir===3,back=dir===2,center=side?34:32;
  const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(Math.round(dir===3?64-x-w:x),Math.round(y),Math.round(w),Math.round(h));};
  function poly(ps,col){g.fillStyle=col;const lo=Math.max(0,Math.ceil(Math.min(...ps.map(p=>p[1])))),hiY=Math.min(64,Math.ceil(Math.max(...ps.map(p=>p[1]))));for(let y=lo;y<hiY;y++){let a=[];for(let i=0,j=ps.length-1;i<ps.length;j=i++){const p=ps[i],q=ps[j];if((p[1]<=y+.5&&q[1]>y+.5)||(q[1]<=y+.5&&p[1]>y+.5))a.push(p[0]+(y+.5-p[1])*(q[0]-p[0])/(q[1]-p[1]));}a.sort((x,y)=>x-y);for(let i=0;i+1<a.length;i+=2){const x=Math.ceil(a[i]-.5);r(x,y,Math.ceil(a[i+1]-.5)-x,1,col);}}}
  const line=(x,y,xx,yy,col,w=1)=>{const n=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);for(let i=0;i<=n;i++)r(x+(xx-x)*i/n,y+(yy-y)*i/n,w,w,col);};
  const diamond=(x,y,n,col)=>poly([[x,y-n],[x+n,y],[x,y+n],[x-n,y]],col);
  const c=center,bodyY=phase?24:26,weaponY=wind?14:att?31:35;
  function legs(w=7){for(const s of [-1,1]){const x=c+s*6-3,dy=s*k*.65;r(x,45+dy,w,13,ink);r(x+1,46+dy,w-2,9,base);r(x+1,46+dy,w-4,5,mid);r(x-1,55+dy,w+3,4,mid);r(x-1,58+dy,w+3,2,edge);}}
  function robe(w=12){poly([[c-w,25],[c+w,25],[c+w+4+k*.45,51],[c+w+6,58],[c-2,55],[c-w-5,59],[c-w-3,46]],ink);poly([[c-w+2,28],[c+w-2,28],[c+w+1+k*.45,52],[c+w+4,55],[c-1,53],[c-w-3,56]],base);for(let i=0;i<4;i++){const x=c-w+3+i*(w*2-6)/3;line(x,30,x+k*.5,52,mid,2);}r(c-w+2,39,2*w-4,3,edge);r(c-2,38,5,4,hi);}
  function torso(w=10){poly([[c-w,27],[c-w+4,23],[c+w-4,23],[c+w,28],[c+w-2,44],[c-w+2,44]],ink);poly([[c-w+2,28],[c+w-2,28],[c+w-3,42],[c-w+3,42]],base);r(c-w+3,29,2*w-6,5,mid);r(c-w+3,40,2*w-6,2,mid);if(back){line(c-5,29,c+5,41,edge,2);line(c+5,29,c-5,41,edge,2);}else diamond(c,35,3,hi);}
  function head(kind="hood"){const w=side?7:9;poly([[c-w,25],[c-w-1,17],[c-w+3,9],[c+w-3,9],[c+w+1,16],[c+w,24]],ink);poly([[c-w+2,23],[c-w+1,17],[c-w+4,11],[c+w-4,11],[c+w-1,17],[c+w-2,23]],base);r(c-w+3,12,2*w-6,3,mid);if(back){r(c-2,16,3,8,mid);return;}if(kind==="skull"){r(c-w+3,17,2*w-6,7,mid);r(c-3,22,6,3,hi);r(c-1,22,1,3,ink);}else if(kind==="helm"){r(c-w+2,17,2*w-4,5,edge);r(c-1,15,2,10,mid);}if(side){r(c+2,17,4,2,hi);r(c+5,20,3,2,mid);}else{r(c-5,17,3,2,hi);r(c+2,17,3,2,hi);}if(kind==="hood")poly([[c-w,15],[c,7],[c+w,15],[c+w-3,17],[c,12],[c-w+3,17]],mid);}
  function arms(w=10){for(const s of [-1,1]){const x=c+s*w,dy=wind?-9:att?5:s*k;line(x,28,x+s*4,37+dy,ink,6);line(x,28,x+s*4,37+dy,base,4);r(x+s*4,35+dy,4,4,mid);}}
  function staff(y=weaponY,form=0){const x=side?c+11:c+14;line(x,55,x+2,y,ink,5);line(x+1,54,x+2,y,mid,2);if(form===0){diamond(x+2,y-2,6,edge);diamond(x+2,y-2,4,hi);r(x+2,y-3,1,2,"#eee2cb");}else if(form===1){poly([[x-5,y],[x+10,y-4],[x+8,y+5],[x-3,y+7]],ink);r(x-3,y,11,4,mid);r(x+6,y-2,3,6,hi);}else{r(x-4,y-8,11,10,ink);r(x-3,y-7,9,8,mid);r(x,y-5,3,4,hi);}}
  function shield(){let x=side?c+9:c-14,y=wind?19:31;poly([[x-8,y],[x+8,y],[x+7,y+13],[x,y+20],[x-7,y+13]],ink);poly([[x-6,y+2],[x+6,y+2],[x+5,y+12],[x,y+17],[x-5,y+12]],mid);r(x-2,y+4,4,10,base);r(x-5,y+7,10,3,hi);}
  function wings(stone=false){for(const s of [-1,1]){const flap=k*1.6+(wind?-6:att?4:0),xx=c+s*11;poly([[xx,22],[c+s*20,13+flap],[c+s*29,17+flap],[c+s*27,36+flap],[c+s*19,31+flap],[c+s*14,40],[xx,30]],ink);poly([[xx,24],[c+s*20,16+flap],[c+s*26,19+flap],[c+s*24,31+flap],[c+s*19,27+flap],[c+s*14,35]],base);line(xx,25,c+s*20,17+flap,mid,2);line(c+s*20,17+flap,c+s*24,31+flap,mid);if(stone)r(c+s*19,20+flap,3,3,hi);}}
  if(type===21){legs(6);torso(9);arms(9);head("skull");for(let i=0;i<5;i++){line(c-8+i*4,32,c-11+i*5,49,base,2);r(c-8+i*4,29+i%2*4,3,2,hi);}if(att)line(c+11,31,c+22,38,mid,5);}
  else if(type===22){legs(6);robe(11);head();arms();staff(weaponY,1);poly([[c-18,wind?31:42],[c-9,wind?26:37],[c-3,wind?37:48],[c-14,wind?45:56]],ink);for(let j=0;j<4;j++)line(c-16+j*3,40,c-12+j*3,49,mid);}
  else if(type===23){let y=att?29:wind?43:37+Math.abs(k);poly([[c-24,54],[c-18,y+8],[c-14,y],[c-9,y-7],[c+9,y-7],[c+15,y],[c+22,y+10],[c+25,55],[c+10,59],[c-11,59]],ink);poly([[c-20,53],[c-15,y+7],[c-10,y-3],[c+10,y-3],[c+17,y+8],[c+21,53],[c+10,56],[c-10,56]],base);r(c-10,y+3,20,10,mid);for(const s of [-1,1]){r(c+s*12-3,y-6,6,6,mid);if(!back)r(c+s*12-1,y-5,3,2,hi);r(c+s*18-4,52,9,5,mid);}if(!back)r(c-7,y+9,14,3,ink);if(att)diamond(c+(side?19:0),y+9,5,hi);}
  else if(type===24){robe(12);arms();head();poly([[c-15,13],[c-10,10],[c-1,2],[c+7,9],[c+15,13],[c+8,15],[c-13,15]],base);r(c-12,13,24,2,mid);staff(weaponY,0);for(let j=0;j<3;j++)diamond(c-5+j*5,43+j%2*5,2,hi);}
  else if(type===25){legs(8);torso(12);arms(12);head("helm");shield();staff(weaponY,1);r(c-6,8,12,3,hi);for(let j=0;j<3;j++)r(c-8,30+j*4,16,1,mid);}
  else if(type===26){legs(6);torso(9);arms();head("helm");const y=wind?25:att?28:39,x=side?c+10:c;line(x-13,y,x+13,y,ink,6);line(x-13,y,x+13,y,mid,3);line(x-12,y,x,y+7,hi);line(x+12,y,x,y+7,hi);line(x,y-7,x,y+10,base,3);}
  else if(type===27){legs(9);torso(14);arms(13);head("helm");staff(weaponY,2);r(c-9,33,18,19,edge);r(c-7,34,14,15,base);for(let j=0;j<4;j++)r(c-6+j*4,37,2,10,hi);r(c-3,14,8,2,hi);}
  else if(type===28){legs();robe(9);head("helm");arms();const x=c+14;line(x,57,x,6,mid,3);poly([[x,7],[x+14,11],[x+14,30+k],[x+6,24],[x,27]],ink);poly([[x+2,10],[x+12,13],[x+12,26+k],[x+6,22],[x+2,24]],base);diamond(x+7,16,3,hi);}
  else if(type===29){robe(12);head();arms(8);r(c-6,20,12,4,mid);line(c-5,35,c+5,35,hi,2);line(c,30,c,43,mid,2);for(let j=0;j<3;j++)diamond(c,45+j*4,1,hi);}
  else if(type===30){wings(true);legs();torso();head("helm");for(const s of [-1,1])poly([[c+s*5,12],[c+s*12,4],[c+s*10,16]],mid);arms();r(c-5,37,10,2,hi);}
  else if(type===31){robe(11);head("helm");arms();staff(weaponY,0);for(let j=0;j<5;j++){const x=c-13+j*6;diamond(x,17+j%2*5,5,ink);diamond(x,17+j%2*5,3,j%2?hi:mid);}diamond(c,36,6,mid);diamond(c,36,3,hi);}
  else if(type===32){robe(10);head();arms();const x=c+14,y=weaponY+11;line(x,32,x+3,y,mid);line(x+3,y,x-5,y+7,hi);line(x+3,y,x+10,y+7,hi);poly([[x-5,y+7],[x+10,y+7],[x+8,y+14],[x-2,y+14]],ink);r(x-2,y+8,9,4,hi);for(let j=0;j<3;j++)r(x+j*3,y-5-j*3,2,2,mid);}
  else if(type===33){legs(9);torso(13);arms(12);head("skull");shield();r(c-10,9,20,4,mid);r(c-10,6,4,5,hi);r(c+6,6,4,5,hi);for(let j=0;j<4;j++)r(c-7+j*4,30,2,10,hi);}
  else if(type===34){for(const s of [-1,1]){const x=c+s*16;diamond(x,49,12,ink);diamond(x,49,9,mid);diamond(x,49,6,edge);line(x-6,49+k,x+6,49-k,hi,2);line(x,43,x,55,hi,2);}poly([[c-20,34],[c+20,34],[c+14,48],[c-14,48]],base);r(c-18,34,36,3,mid);head("skull");torso(7);staff(weaponY,1);}
  else if(type===35){const y=39+(att?-6:wind?4:k*.35);for(let s of [-1,1])for(let j=0;j<3;j++){line(c+s*9,y+j*6,c+s*(16+j*2),y+j*7-4+s*k,ink,4);line(c+s*(16+j*2),y+j*7-4+s*k,c+s*(22+j),y+j*7+3,mid,2);}poly([[c-14,y-4],[c-9,y-12],[c+9,y-12],[c+14,y-4],[c+13,y+13],[c,y+18],[c-13,y+13]],ink);poly([[c-11,y-3],[c-7,y-10],[c+7,y-10],[c+11,y-3],[c+10,y+11],[c,y+15],[c-10,y+11]],base);line(c,y-9,c,y+13,hi,2);for(let j=0;j<3;j++)line(c-9,y+j*5,c+9,y+j*5,mid,2);if(!back){r(c-5,y-12,3,2,hi);r(c+2,y-12,3,2,hi);}}
  else if(type===36){robe(12);head("skull");arms();staff(weaponY,0);poly([[c-12,12],[c-8,4],[c-4,7],[c,2],[c+4,7],[c+8,4],[c+12,12]],mid);r(c-10,10,20,2,hi);for(let j=0;j<3;j++)r(c-8,33+j*5,16,1,hi);}
  else if(type===37){legs(8);torso(12);arms(11);head("helm");staff(weaponY,1);poly([[c-12,14],[c-15,5],[c-7,11],[c+8,11],[c+14,4],[c+13,15]],base);line(c-8,32,c+8,42,hi,2);line(c+8,32,c-8,42,hi,2);}
  else if(type===38){const y=26+k*.6+(wind?-3:att?3:0);for(let s of [-1,1])for(let j=0;j<3;j++)line(c+s*12,y-7+j*8,c+s*(19+j*3),y-13+j*12+k,mid,2);diamond(c,y,19,ink);diamond(c,y,16,base);poly([[c-16,y],[c-8,y-7],[c+8,y-7],[c+16,y],[c+8,y+7],[c-8,y+7]],mid);if(back)diamond(c,y,6,edge);else{diamond(c+(side?6:0),y,6,hi);r(c+(side?6:0)-1,y-5,3,10,ink);}if(wind||att)for(let j=0;j<4;j++)diamond(c-16+j*11,y+20,2,hi);}
  else if(type===39){robe(13);head("helm");arms();poly([[c-11,13],[c-11,5],[c-5,9],[c,3],[c+5,9],[c+11,5],[c+11,13]],mid);r(c-10,12,20,2,hi);for(let j=0;j<4;j++)line(c-8+j*4,43,c-14+j*8+k,60,base,2);if(att)line(c+9,32,c+24,37,hi,3);}
  else {robe(13);head();arms();staff(weaponY,0);for(let j=0;j<5;j++)diamond(c-8+j*4,27+j%2*3,2,hi);for(const s of [-1,1])poly([[c+s*9,27],[c+s*19,18],[c+s*15,37]],mid);}
  // Guardians have independent heraldic crowns, phase-torn armor and enormous silhouettes.
  if(phase){
    for(let s of [-1,1]){poly([[c+s*10,31],[c+s*23,22],[c+s*25,33],[c+s*18,41],[c+s*10,38]],ink);poly([[c+s*12,31],[c+s*22,25],[c+s*22,32],[c+s*17,38]],mid);line(c+s*14,31,c+s*22,29,hi,2);}
    if(type===24){for(let j=0;j<5;j++)line(c-12+j*6,10,c-20+j*10,3+j%2*4,mid,3);}
    else if(type===31){for(let j=0;j<7;j++)diamond(c-15+j*5,6+j%2*3,3,j%2?hi:mid);}
    else{poly([[c-12,11],[c-14,3],[c-6,7],[c,0],[c+6,7],[c+14,3],[c+12,11]],mid);r(c-10,9,20,2,hi);}
    diamond(c,34,phase+3,ink);diamond(c,34,phase+1,hi);if(phase>1)for(let j=0;j<phase*2;j++){const xx=c-12+j*5;line(xx,37,xx+3,45+j%2*5,hi,1);}
  }
  atlas.set(key,cv);while(atlas.size>260)atlas.delete(atlas.keys().next().value);return cv;
 }
 function draw(e,x,y){
  const type=guardianTypes[e.guardianId]||e.type;if(type<21||type>40)return false;
  const phase=e.big?e.phase||1:0,old=poses.get(e),dx=e.x-(old?.x??e.x),dy=e.y-(old?.y??e.y),move=Math.hypot(dx,dy)>.015;
  let a=(e.nightWarn>0||e.warn>0)?Math.atan2((e.nightTY??e.ty??p.y)-e.y,(e.nightTX??e.tx??p.x)-e.x):move?Math.atan2(dy,dx):old?.a??Math.atan2(p.y-e.y,p.x-e.x);
  const dir=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)>0?1:3):(Math.sin(a)>0?0:2),fly=[30,38].includes(type)||e.finalGuardian&&["cathedral","abyss"].includes(e.guardianId),frame=Math.floor(anim*(move?10:fly?7:3)+(e.flankLane||0))%6;
  poses.set(e,{x:e.x,y:e.y,a});const action=(e.nightWarn>0||e.warn>0)?1:(e.nightActive>0||e.specialActive>0||e.attackAnim>0||e.nightSupportFX>0)?2:0;
  const scale=e.finalGuardian?2.05:e.big?1.55:1,dyFly=fly?7+Math.sin(anim*5)*3:0;
  c.save();c.fillStyle="#120f19";c.globalAlpha*=.7;c.beginPath();c.ellipse(x,y,14*scale,4*scale,0,0,Math.PI*2);c.fill();c.restore();
  c.save();c.imageSmoothingEnabled=false;c.drawImage(sprite(type,dir,frame,action,phase),Math.round(x-32*scale),Math.round(y-60*scale-dyFly),64*scale,64*scale);c.restore();
  return true;
 }
 function death(s,t,x,y){
  const type=guardianTypes[s.guardianId]||s.type;if(type<21||type>40)return false;const [base,mid,hi]=colors[type-21],scale=s.big?1.7:1,fly=[24,30,31,32,36,38,39,40].includes(type),blob=[23,35].includes(type),armor=[25,26,27,28,33,34,37].includes(type),v=sprite(type,0,0,0,s.big?s.phase||1:0);c.save();c.translate(x,y);c.scale(scale,scale);c.globalAlpha=Math.min(1,(1-t)*3);
  if(t<.78){c.save();c.translate((armor?1:-1)*t*9,blob?t*2:fly?-t*16:t*8);c.rotate(armor?t*1.25:fly?t*.25:t*1.1);c.scale(1+blob*t*.7,Math.max(.09,1-t*(blob?1.3:fly?.55:1)));c.drawImage(v,-32,-60);c.restore();}
  const n=window.gameSettings?.particles===false?3:7;for(let i=0;i<n;i++){const a=i*2.399+type,rad=(5+i*2)*t,xx=Math.cos(a)*rad,yy=Math.sin(a)*rad*.5-(fly?25:armor?10:18)*Math.sin(t*Math.PI);c.fillStyle=i%3===0?hi:i%3===1?mid:base;const sz=armor?4:blob?3:2;c.fillRect(Math.round(xx),Math.round(yy-(1-t)*15),sz,sz);if(fly){c.fillRect(Math.round(xx)-2,Math.round(yy)-2,1,5);}}
  c.restore();return true;
 }
 function zone(q,col,alpha,active=false,swept=false,locked=false){
  c.save();c.translate(X(q.x),Y(q.y));c.scale(1,.72);c.fillStyle=col;c.strokeStyle=col;c.lineWidth=2;c.beginPath();
  if(q.shape==="disc")c.arc(0,0,q.r,0,Math.PI*2);
  else if(q.shape==="strip"){c.rotate(q.a);
   // Ordinary dash damage samples distance to a swept segment, including
   // both endpoint caps. Only dash corridors use this capsule; timed
   // non-dash strips retain their exact existing rectangular geometry.
   if(swept){const w=q.w,len=Math.max(0,q.len);c.moveTo(0,w);c.lineTo(len,w);c.arc(len,0,w,Math.PI/2,-Math.PI/2,true);c.lineTo(0,-w);c.arc(0,0,w,-Math.PI/2,Math.PI/2,true);c.closePath();}
   else c.rect(0,-q.w,q.len,q.w*2);
  }
  else if(q.shape==="sector"){c.arc(0,0,q.r,q.a-q.arc,q.a+q.arc);c.arc(0,0,Math.max(0,q.r-q.w),q.a+q.arc,q.a-q.arc,true);c.closePath();}
  else {c.restore();return;}
  c.globalAlpha=alpha*(active?.36:.17);c.fill();c.globalAlpha=alpha*(active?.84:.68);if(!active&&!locked)c.setLineDash([5,4]);c.stroke();c.restore();
 }
 // The center of every impact is the actual locked disc/strip/sector.
 // Biome-specific energy treatment; never expands the hazard outline.
 function burst(q,type,col,f){
  const area=Math.floor((type-21)/4),angle=q.a||0;
  let xx=q.x,yy=q.y;if(q.shape==="strip"){xx+=Math.cos(angle)*q.len*f;yy+=Math.sin(angle)*q.len*f;}
  if(q.shape==="sector"){xx+=Math.cos(angle)*(q.r-q.w*.35);yy+=Math.sin(angle)*(q.r-q.w*.35);}
  c.save();c.translate(xx,yy);c.globalAlpha=.85*(1-f*.6);c.fillStyle=col;c.strokeStyle=col;c.lineWidth=2;
  for(let j=0;j<5;j++){const a=j*Math.PI*2/5+f*.4,rr=5+f*10,x=Math.cos(a)*rr,y=Math.sin(a)*rr,h=9+f*10;
   if(area===0){c.beginPath();c.arc(x,y-h*.4,3+f,0,Math.PI*2);c.stroke();c.fillRect(x-1,y-h,2,7);}
   else if(area===1){c.beginPath();c.moveTo(x-3,y);c.lineTo(x+2,y-h);c.lineTo(x+5,y);c.closePath();c.fill();}
   else if(area===2){c.beginPath();c.moveTo(x,y-h);c.lineTo(x+3,y-h*.5);c.lineTo(x,y);c.lineTo(x-3,y-h*.5);c.closePath();c.stroke();}
   else if(area===3){c.fillRect(x-2,y-h,4,h);c.fillRect(x-4,y-h,8,3);}
   else{c.beginPath();c.moveTo(x-3,y);c.lineTo(x+2,y-h*.45);c.lineTo(x-1,y-h);c.stroke();}
  }c.restore();
 }
 function guardianBurst(q,e,col,f){const type=guardianTypes[e.guardianId];if(!type)return false;burst(q,type,col,f);return true;}
 function warnings(e){
  if(e.type<21||e.type>40||e.finalGuardian)return;
  const col=e.type===32?NightRules.defs[32].color:colors[e.type-21][2],swept=!!NightRules.defs[e.type]?.dash;
  if(e.nightDash>0){const q=e.nightZones?.[0];if(q){zone({...q,x:e.x,y:e.y,len:Math.hypot(e.nightTX-e.x,e.nightTY-e.y)},col,.9,true,swept);}}
  if(e.nightWarn>0||e.type!==32&&e.nightActive>0&&!e.nightDash){for(const q of e.nightZones||[]){const active=e.nightActive>0,elapsed=e.nightElapsed||0;if(active&&elapsed>q.t+q.d)continue;const live=active&&elapsed>=q.t;zone(q,col,live?1:.75+.15*Math.sin(anim*12),live,swept&&e.nightWarn>0&&q===e.nightZones[0],!e.big&&e.nightWarn>0&&!OrdinaryAim.tracking(e.nightWarn));if(live&&e.type!==32){c.save();c.translate(X(0),Y(0));c.scale(1,.72);burst(q,e.type,col,Math.min(1,(elapsed-q.t)/(q.d||.2)));c.restore();}}}
  const ally=e.nightSupportTarget;if(ally&&!ally.dead&&(e.nightWarn>0||e.nightSupportFX>0)){
   c.save();c.strokeStyle=col;c.globalAlpha=e.nightSupportFX>0?.95:.65;c.lineWidth=2;c.setLineDash([4,3]);c.beginPath();c.moveTo(X(e.x),Y(e.y)-25);c.lineTo(X(ally.x),Y(ally.y)-12);c.stroke();c.setLineDash([]);c.beginPath();c.ellipse(X(ally.x),Y(ally.y),15+Math.sin(anim*7)*2,7,0,0,Math.PI*2);c.stroke();c.restore();
  }
 }
 function statuses(e,x,y){
  if(e.type<21||e.type>40||e.big)return;
  const effects=[[e.nightWardUntil,"#7ed0ba",0],[e.nightRallyUntil,"#e5ac67",1],[e.nightShieldUntil,"#d5be8c",2]];
  for(const [until,col,kind] of effects)if(until>time&&(kind!==2||e.nightShield>0)){
   c.save();c.strokeStyle=col;c.globalAlpha=.72;c.lineWidth=1.5;
   if(kind===1){for(let j=0;j<3;j++){c.beginPath();c.moveTo(x-9+j*9,y-43);c.lineTo(x-5+j*9,y-48);c.lineTo(x-1+j*9,y-43);c.stroke();}}
   else{c.beginPath();c.ellipse(x,y-17,kind===2?18:15,kind===2?23:6,0,0,Math.PI*2);c.stroke();}
   c.restore();
  }
 }
 function drawCenserField(h,x,y,r,col){
  const f=Math.min(1,h.life/.35);c.save();c.translate(x,y);c.scale(1,.72);c.globalAlpha=.16*f;c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.globalAlpha=.82*f;c.strokeStyle=col;c.lineWidth=1.5;c.stroke();c.restore();
  c.save();c.strokeStyle=col;c.lineCap="round";c.lineWidth=2;for(let i=0;i<5;i++){const a=i*2.399+anim*.38,xx=x+Math.cos(a)*r*.58,yy=y+Math.sin(a)*r*.42;const w=Math.sin(anim*2+i)*6;c.globalAlpha=(.12+.05*(i%2))*f;c.beginPath();c.moveTo(xx,yy);c.bezierCurveTo(xx-7+w,yy-7,xx+9-w,yy-13,xx+w,yy-22-i%3*3);c.stroke();}
  if(nightCenserFieldFactor()<1){c.globalAlpha=f;c.fillStyle="#191724";c.textAlign="center";c.font="bold 9px sans-serif";c.fillRect(x-48,y+r*.72+3,96,12);c.fillStyle="#ddd9ed";c.fillText("ИСЦЕЛЕНИЕ −55%",x,y+r*.72+12);}c.restore();
 }
 function hazards(){if(typeof NightHazards==="undefined")return;for(const h of NightHazards){if(!Number.isFinite(h.x)||!Number.isFinite(h.y))continue;const x=X(h.x),y=Y(h.y);if(x<-100||x>W+100||y<-100||y>H+100)continue;const rr=h.radius||h.r||8,col=h.color||({bog:"#75ae69",venom:"#b8bd65",ember:"#f68a54",scarab:"#bf9e5e"})[h.kind]||colors[Math.max(0,Math.min(19,(h.sourceType||21)-21))][2];if(h.kind==="incense"){drawCenserField(h,x,y,rr,col);continue;}zone({shape:"disc",x:h.x,y:h.y,r:rr},col,Math.min(1,h.life/.25),true);c.save();c.globalAlpha=.7;c.fillStyle=col;for(let j=0;j<4;j++){const a=j*Math.PI/2+anim*1.4;c.fillRect(x+Math.cos(a)*rr*.63,y+Math.sin(a)*rr*.45-3,3,3);}c.restore();}}
 function playerMark(x,y){
  if(state!=="play"||nightPlayerDamageFactor()===1)return;
  const f=Math.min(1,Math.max(0,(p.nightWeakUntil-time)/.25));c.save();c.globalAlpha=.88*f;c.strokeStyle="#d6a0d8";c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+3,14,6,0,0,Math.PI*2);c.stroke();
  // Pointed sigil follows the marked body, not the original attack field.
  c.beginPath();c.moveTo(x-14,y-2);c.lineTo(x-8,y+5);c.lineTo(x,y+10);c.lineTo(x+8,y+5);c.lineTo(x+14,y-2);c.stroke();
  c.globalAlpha=f;c.fillStyle="#1a1220";c.fillRect(x-35,y+13,70,12);c.textAlign="center";c.font="bold 9px sans-serif";c.fillStyle="#ead2eb";c.fillText("УРОН −25%",x,y+22);c.restore();
 }
 return Object.freeze({draw,death,warnings,hazards,statuses,sprite,guardianBurst,guardianTypes,playerMark,colors,cacheSize:()=>atlas.size});
})();
