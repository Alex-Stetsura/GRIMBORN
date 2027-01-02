// Dark Atlas event props, rendered in world-space without gameplay RNG.
function encounterPerson(x,y,color,kind="traveler",travel=0,moving=false,face=1){
 const id=EncounterNPCArt.names.indexOf(kind),h=EncounterNPCArt.heights[Math.max(0,id)];
 c.save();c.fillStyle="#15121785";c.beginPath();c.ellipse(x,y+1,h*.22,Math.max(3,h*.071),0,0,Math.PI*2);c.fill();c.restore();
 EncounterNPCArt.draw(kind,x,y,travel,moving,face);
}
function encounterFlame(x,y,color,scale=1,base=true){
 if(base)EncounterPropArt.draw("firepit",x,y+5,35*scale,24*scale);
 c.save();c.translate(x,y-5*scale);c.scale(scale,scale);
 for(let j=0;j<3;j++){
  const px=(j-1)*4.5,b=Math.sin(anim*8.6+j*2.7),h=10+j*3+(b+1)*3,skew=Math.sin(anim*6+j)*3;
  const g=c.createLinearGradient(0,-h,0,3);g.addColorStop(0,"#a54d38");g.addColorStop(.4,color);g.addColorStop(1,"#ffdda0");c.fillStyle=g;
  c.beginPath();c.moveTo(px-4,2);c.bezierCurveTo(px-8,-4,px+skew-3,-h*.7,px+skew,-h);c.bezierCurveTo(px+skew+1,-h*.48,px+7,-7,px+4,2);c.closePath();c.fill();
  c.fillStyle="#ffedd1";c.beginPath();c.moveTo(px-1.6,2);c.quadraticCurveTo(px-3,-2,px+.6,-h*.47);c.quadraticCurveTo(px+2.6,-4,px+2,2);c.closePath();c.fill();
 }
 for(let i=0;i<5;i++){const f=(anim*.75+i*.21)%1;c.globalAlpha=(1-f)*.65;c.fillStyle=i%2?"#f1bc72":"#ce6d48";c.fillRect(Math.sin(i*2.3+f*2.1)*9,-7-f*23,1.3,1.3);}
 c.restore();glow(x,y-8*scale,32*scale,color);
}
function encounterTent(x,y,col){EncounterPropArt.draw("tent",x,y,51,46);}
function encounterChest(x,y,col){EncounterPropArt.draw("chest",x,y+2,29,25);}
function encounterRune(x,y,col,scale=1){weaponEllipse(x,y,15*scale,8*scale,col,1.5);weaponEllipse(x,y,10*scale,5*scale,col,1);for(let i=0;i<4;i++){const a=i*Math.PI/2+anim*.4;rect(x+Math.cos(a)*12*scale-1,y+Math.sin(a)*6*scale-1,3,3,col);}}
// Four staggered claw impressions, not floating UI blocks. Each is a
// pressed pad with three toes and narrow cuts into the local ground.
function encounterClawTrail(x,y){
 const earth=[["#453c30","#a19272"],["#44474a","#9c9b8b"],["#49372f","#aa8673"],["#3a4434","#92a17b"],["#49443e","#b0a089"],["#3f3d4c","#9f94a4"],["#4a4140","#b1a092"],["#493e50","#a38bb0"]][map]||["#453c30","#a19272"];
 c.save();c.lineJoin="round";c.lineCap="round";
 for(let i=0;i<4;i++){
  const xx=x-21+i*14,yy=y+i%2*8;
  c.save();c.translate(xx,yy);c.rotate(i%2?-.19:.14);
  // A ragged compressed central pad with a light soil ridge.
  c.beginPath();c.moveTo(-5,-1.1);c.quadraticCurveTo(-4.8,-3.3,-2.4,-3.5);c.quadraticCurveTo(.8,-3.1,.2,-.8);c.quadraticCurveTo(-.7,1.9,-2.2,3.1);c.quadraticCurveTo(-5,3.5,-5.1,1.1);c.closePath();c.fillStyle=earth[0];c.fill();
  c.strokeStyle=earth[1];c.lineWidth=.72;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;
  for(let j=0;j<3;j++){
   const ty=(j-1)*2.65,tx=j===1?2.45:1.55;
   c.beginPath();c.ellipse(tx,ty,1.8,1.12,-.1,0,Math.PI*2);c.fillStyle=earth[0];c.fill();
   c.strokeStyle=earth[1];c.lineWidth=.58;c.globalAlpha=.68;c.stroke();c.globalAlpha=1;
   c.beginPath();c.moveTo(tx+1.6,ty);c.lineTo(tx+3.45,ty-.38);c.strokeStyle=earth[0];c.lineWidth=1.1;c.stroke();
  }
  c.restore();
 }
 c.restore();
}
function drawRandomEncounter(){
 const e=randomEncounter;
 if(encounterFlight&&time<encounterFlight.until){const f=encounterFlight,x=X(f.x),y=Y(f.y);c.save();c.globalAlpha=Math.min(1,(f.until-time)*3);encounterPerson(x,y,f.color,f.art==="camp"?"traveler":f.art,f.visualTravel,f.visualMoving,f.visualFace);if(f.art==="camp")encounterPerson(x-18,y+7,"#978a74","elder",f.visualTravel,f.visualMoving,f.visualFace);c.restore();}
 if(!e||!["waiting","offer","active"].includes(e.phase))return;
 const x=X(e.x),y=Y(e.y),col=e.def.color,k=e.def.art,t=anim*2,active=e.phase==="active";
 if(!weaponVisible(x,y,180)&&!(active&&e.cargo&&(e.cargo.carried||e.points.some(q=>!q.done&&weaponVisible(X(q.x),Y(q.y),40))||weaponVisible(X(e.cargo.stash.x),Y(e.cargo.stash.y),60))))return;
 c.save();
 // A sortie has no stay-in-siege-area requirement; the old ellipse would
 // falsely suggest the return distance. Its actual objective is the doors.
 if(active&&!e.sortie&&(e.altarTrial||["arena","rest","siege","rain"].includes(e.mode))){
  const r=e.altarTrial?ALTAR_TRIAL.radius:e.mode==="arena"?e.arenaRadius:e.mode==="rest"?45:e.mode==="rain"?130:85;
  // The altar boundary is a real failure limit, not decorative aura.
  if(e.altarTrial){c.globalAlpha=.66;weaponEllipse(x,y,r,r*.72,col,1.35);}
  else{c.globalAlpha=.13;weaponEllipse(x,y,r,r*.72,col,1,true);c.globalAlpha=.65;weaponEllipse(x,y,r,r*.72,col,2);}
  if(e.mode==="arena")for(let i=0;i<24;i++){const a=i*Math.PI/12;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.72;rect(px-7,py-15,14,17,"#463957");rect(px-6,py-15,12,4,"#ad8abe");rect(px-2,py-6,4,4,"#c8a9e3");}
 }
 // Ordinary discovery is conveyed by the original event object and the
 // existing nearby announcement/map marker, not a universal floor ring.
 // The actual active radius, objective runes and attacks remain above/below.
 c.globalAlpha=1;
 switch(k){
 case "camp":
  if(active&&e.evacuation){
   const ox=X(e.origin.x),oy=Y(e.origin.y),s=e.evacuation.shelter,sx=X(s.x),sy=Y(s.y),ux=e.evacuation.ux,uy=e.evacuation.uy;
   encounterTent(ox-25,oy-7,"#8a6c58");encounterTent(ox+24,oy+2,"#716858");encounterFlame(ox,oy+8,"#e0a266",.75);
   encounterTent(sx,sy,"#9f9779");encounterRune(sx,sy+9,col);c.save();c.fillStyle=col;c.font="bold 10px sans-serif";c.textAlign="center";c.fillText("УКРЫТИЕ",sx,sy-41);c.restore();
   c.save();c.setLineDash([3,5]);line(x,y,sx,sy,col,1);c.restore();
   encounterPerson(X(e.x+uy*15),Y(e.y-ux*15),"#aa886c","traveler",e.visualTravel,e.visualMoving,e.visualFace);
   encounterPerson(X(e.x-uy*15),Y(e.y+ux*15),"#b69c85","elder",e.visualTravel,e.visualMoving,e.visualFace);
  }else{encounterTent(x-25,y-7,"#8a6c58");encounterTent(x+24,y+2,"#716858");encounterFlame(x,y+8,"#e0a266",.75);encounterPerson(x-15,y+9,"#aa886c");encounterPerson(x+11,y-4,"#b69c85","elder");}break;
 case "knight":encounterPerson(x,y,col,"knight");break;
 case "child":encounterPerson(x,y,col,"child",e.visualTravel,e.visualMoving,e.visualFace);if(active&&e.destination){const dx=X(e.destination.x),dy=Y(e.destination.y);encounterTent(dx,dy,"#9f9779");encounterRune(dx,dy+2,col);c.setLineDash([3,5]);line(x,y,dx,dy,col,1);c.setLineDash([]);}break;
 case "chapel":EncounterPropArt.draw("chapel",x,y,81,84);break;
 case "merchant":encounterPerson(x,y,col,"merchant");encounterChest(x+23,y+5,col);break;
 case "prisoner":encounterPerson(x,y-2,col,"prisoner");EncounterPropArt.draw("cage",x,y+2,37,50);break;
 case "wagon":EncounterPropArt.draw("wagon",x,y+4,65,57);encounterFlame(x-13,y-20,"#e68c45",.78,false);encounterFlame(x+14,y-21,"#f29056",.70,false);break;
 case "altar":EncounterPropArt.draw("altar",x,y,43,49);encounterRune(x,y-45,col,.72);glow(x,y-38,32,col);break;
 case "smith":EncounterPropArt.draw("anvil",x+17,y+2,34,32);encounterPerson(x-16,y,col,"smith");encounterFlame(x+39,y+6,"#f2a251",.70);break;
 case "tracks":encounterClawTrail(x,y);break;
 case "grave":EncounterPropArt.draw("grave",x,y+1,36,47);break;
 case "rain":for(let i=0;i<22;i++){let xx=x+((i*37+anim*16)%180)-90,yy=y+((i*53+anim*94)%100)-65;line(xx,yy,xx-3,yy+11,col,1.6);}encounterRune(x,y,col,1.4);break;
 case "seal":encounterRune(x,y,col,1.45);line(x-8,y-6,x+2,y+1,"#322c43",3);line(x+2,y+1,x+11,y+8,"#322c43",3);break;
 case "soul":{const yy=y-20+Math.sin(t)*3;weaponPolygon(c,"#235858",x,yy-17,x+11,yy,x,yy+12,x-11,yy);weaponPolygon(c,col,x,yy-12,x+6,yy,x,yy+8,x-6,yy);glow(x,yy,34,col);break;}
 case "saint":encounterPerson(x,y,col,"saint");break;
 case "relic":EncounterPropArt.draw("relic",x,y,36,51);glow(x,y-35,27,col);break;
 case "well":EncounterPropArt.draw("well",x,y+1,51,54);break;
 case "fire":encounterFlame(x,y,col,1.15);break;
 case "caravan":EncounterPropArt.draw("wagon",x,y+5,65,57);encounterChest(x,y-16,col);encounterPerson(x+32,y-1,"#878279","merchant",e.visualTravel,e.visualMoving,e.visualFace);break;
 case "portal":{const gy=y-26;const g=c.createRadialGradient(x,gy,2,x,gy,24);g.addColorStop(0,"#655589cc");g.addColorStop(.54,"#3e275dce");g.addColorStop(1,"#251b3900");c.fillStyle=g;c.beginPath();c.ellipse(x,gy,19,24,0,0,Math.PI*2);c.fill();for(let i=0;i<6;i++){const f=(i*.17+anim*.32)%1,a=t+i*Math.PI/3;c.save();c.globalAlpha=(1-f)*.62;c.fillStyle=col;c.fillRect(x+Math.cos(a)*12*f,gy+Math.sin(a)*16*f,1.4,1.4);c.restore();}EncounterPropArt.draw("portal",x,y+2,63,64);glow(x,gy,35,col);break;}

 }
 if(active&&e.cargo){const b=e.cargo.stash,bx=X(b.x),by=Y(b.y);EncounterPropArt.draw("tent",bx,by,43,39);for(let i=0,n=e.points.filter(q=>q.done).length;i<n;i++)encounterChest(bx-19+i*17,by+10,col);if(e.cargo.carried)EncounterPropArt.draw("chest",X(p.x)+(p.dx<0?-13:13),Y(p.y)-12,22,19);}
 if(active)for(const q of e.points){if(q.done||e.cargo?.carried===q)continue;const qx=X(q.x),qy=Y(q.y);if(e.def.id==="wagon")encounterChest(qx,qy,col);else encounterRune(qx,qy,col);if(q.hold>0){rect(qx-14,qy+11,28,3,"#342631");rect(qx-14,qy+11,28*clamp(q.hold/e.profile.collectHold,0,1),3,col);}glow(qx,qy-5,25,col);}
 // A waiting event is identified only within the genuine discovery range.
 // Retain full offer/active defender labels and the exact HP bars.
 const waiting=e.phase==="waiting",distance=waiting?dist(p,e):0;
 if(waiting?e.near&&distance<180:!active||e.mode==="defend"||e.mode==="siege"||e.mode==="escort"){
  const yy=y-(k==="chapel"?95:k==="portal"?73:k==="camp"?62:["wagon","caravan","well","relic","altar","prisoner"].includes(k)?62:["knight","merchant","smith","saint"].includes(k)?49:k==="child"?35:51);c.font="bold 9px sans-serif";c.textAlign="center";const label=e.def.icon+" "+e.def.name;if(waiting){
   // Compact world lettering, no permanent floating rectangular panel.
   // Fade just inside the original discovery threshold; no new state.
   c.save();c.globalAlpha*=Math.min(1,(180-distance)/24);c.strokeStyle="#15131d";c.lineWidth=1.8;c.lineJoin="round";c.strokeText(label,x,yy);c.fillStyle=col;c.fillText(label,x,yy);c.restore();
  }else{c.fillStyle="#15131ddd";c.fillRect(x-69,yy-10,138,14);c.fillStyle=col;c.fillText(label,x,yy);}
  if(active){rect(x-26,yy+7,52,4,"#3b2633");rect(x-26,yy+7,52*clamp(e.hp/e.maxHp,0,1),4,"#9ad398");}
 }
 if(active&&(e.mode==="rain"||e.altarTrial))for(const h of e.hazards){const hx=X(h.x),hy=Y(h.y),ratio=h.hit?1:clamp((time-h.warnAt)/(h.strikeAt-h.warnAt),0,1);c.save();c.globalAlpha=h.hit?.42:.10+ratio*.12;weaponEllipse(hx,hy,h.radius,h.radius*.72,"#d84757",1,true);c.globalAlpha=h.hit?.9:.75;weaponEllipse(hx,hy,h.radius,h.radius*.72,"#ff7b82",2);weaponEllipse(hx,hy,h.radius*ratio,h.radius*.72*ratio,"#ff9b9a",1.3);if(h.hit){line(hx-11,hy-45,hx,hy+2,"#f78a88",2);line(hx+9,hy-39,hx,hy+2,"#a22439",3);glow(hx,hy,34,"#e85e6c");}c.restore();}
 // Each magical/fire motif owns its genuine attached light, if any.
 c.restore();
}
function drawEncounterEnemy(mob,x,y){if(!mob.encounterId||randomEncounter?.id!==mob.encounterId)return;const col=randomEncounter.def.color;weaponEllipse(x,y+3,mob.encounterElite?19:12,mob.encounterElite?8:5,col,1.2);if(mob.eventImpact&&mob.eventWarn>0){const q=mob.eventImpact,xx=X(q.x),yy=Y(q.y);c.save();c.globalAlpha=.22;weaponEllipse(xx,yy,q.radius,q.radius*.72,col,1,true);c.globalAlpha=.85;weaponEllipse(xx,yy,q.radius,q.radius*.72,col,2);c.restore();}if(mob.encounterElite){c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle=col;c.fillText("✦ ЭЛИТА",x,y-40);}}
