// Dark Atlas event props, rendered in world-space without gameplay RNG.
function encounterPerson(x,y,color,kind="traveler",stride=0){
 if(kind==="traveler"&&window.ForestLandmarks?.traveler(x,y,stride))return;
 const f=Math.round(Math.sin(stride)*2),small=kind==="child",h=small?19:28;
 rect(x-7,y-2,14,4,"#15151b");
 rect(x-5,y-8+(f>0?f:0),4,8-f,"#34303b");rect(x+1,y-8+(f<0?-f:0),4,8+f,"#34303b");
 rect(x-7,y-h+7,14,h-12,"#39303c");rect(x-5,y-h+9,10,h-14,color);rect(x+3,y-h+9,3,h-9,"#62506a");
 rect(x-5,y-h,10,9,"#25222b");rect(x-3,y-h+3,6,6,"#d1ac8d");rect(x-3,y-h+5,2,1,"#282331");
 if(kind==="knight"){rect(x-7,y-h-2,14,6,"#75808a");rect(x-5,y-h+2,10,2,"#b8c5c8");rect(x+7,y-18,8,13,"#39424c");rect(x+9,y-16,4,8,"#9ba6ac");}
 if(kind==="merchant"){rect(x-9,y-h-2,18,3,"#806479");rect(x-4,y-h-7,8,5,"#544252");rect(x-11,y-15,4,11,"#836647");}
 if(kind==="prisoner"){rect(x-9,y-16,5,4,"#8d9496");rect(x+4,y-16,5,4,"#8d9496");line(x-6,y-14,x+7,y-14,"#a3a5a0",1);}
 if(kind==="smith"){rect(x+8,y-22,3,14,"#73503a");rect(x+5,y-24,9,5,"#c3a78a");}
 if(kind==="saint"){weaponEllipse(x,y-h-4,9,4,"#cdbd83",1);rect(x-1,y-16,2,8,"#e0cba6");rect(x-4,y-13,8,2,"#e0cba6");}
}
function encounterFlame(x,y,color,scale=1){const b=Math.sin(anim*8)*3;rect(x-11*scale,y-2,22*scale,5,"#4d3933");for(let j=0;j<3;j++){const h=(9+j*3+(j%2?b:-b))*scale,px=x+(j-1)*4*scale;weaponPolygon(c,j===1?"#ffebae":color,px-4*scale,y,px,y-h-5,px+4*scale,y);}glow(x,y-6,32*scale,color);}
function encounterTent(x,y,col){weaponPolygon(c,"#3d3337",x-20,y,x,y-27,x+22,y);weaponPolygon(c,col,x-17,y-2,x,y-24,x+18,y-2);weaponPolygon(c,"#43323b",x-5,y,x,y-13,x+6,y);line(x-22,y,x,y-27,"#b8a694",1);line(x,y-27,x+22,y,"#6e5f54",1);}
function encounterChest(x,y,col){rect(x-11,y-10,22,12,"#422d27");rect(x-12,y-13,24,7,"#72503a");rect(x-10,y-12,20,3,col);rect(x-8,y-8,3,10,"#98783e");rect(x+5,y-8,3,10,"#98783e");rect(x-2,y-7,4,4,"#e9c982");}
function encounterRune(x,y,col,scale=1){weaponEllipse(x,y,15*scale,8*scale,col,1.5);weaponEllipse(x,y,10*scale,5*scale,col,1);for(let i=0;i<4;i++){const a=i*Math.PI/2+anim*.4;rect(x+Math.cos(a)*12*scale-1,y+Math.sin(a)*6*scale-1,3,3,col);}}
function drawRandomEncounter(){
 const e=randomEncounter;
 if(encounterFlight&&time<encounterFlight.until){const f=encounterFlight,t=time-f.born,x=X(f.x+t*32),y=Y(f.y-t*40);c.save();c.globalAlpha=Math.min(1,(f.until-time)*1.5);encounterPerson(x,y,f.color,f.art==="camp"?"traveler":f.art,t*12);if(f.art==="camp")encounterPerson(x-16,y+7,"#978a74","traveler",t*13);c.restore();}
 if(!e||!["waiting","offer","active"].includes(e.phase))return;
 const x=X(e.x),y=Y(e.y),col=e.def.color,k=e.def.art,t=anim*2,active=e.phase==="active";
 if(!weaponVisible(x,y,180))return;
 c.save();
 if(active&&["arena","rest","siege","rain"].includes(e.mode)){
  const r=e.mode==="arena"?e.arenaRadius:e.mode==="rest"?45:e.mode==="rain"?130:85;
  c.globalAlpha=.13;weaponEllipse(x,y,r,r*.72,col,1,true);c.globalAlpha=.65;weaponEllipse(x,y,r,r*.72,col,2);
  if(e.mode==="arena")for(let i=0;i<24;i++){const a=i*Math.PI/12;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.72;if(window.ForestLandmarks?.guardianPost(px,py,col,.5,true))continue;rect(px-7,py-15,14,17,"#463957");rect(px-6,py-15,12,4,"#ad8abe");rect(px-2,py-6,4,4,"#c8a9e3");}
 }
 c.globalAlpha=.73+.2*Math.sin(t);weaponEllipse(x,y,23,10,col,1.5);c.globalAlpha=1;
 if(!window.ForestLandmarks?.eventProp(k,x,y,col))switch(k){
 case "camp":encounterTent(x-25,y-7,"#8a6c58");encounterTent(x+24,y+2,"#716858");encounterFlame(x,y+8,"#e0a266",.75);encounterPerson(x-15,y+9,"#aa886c");encounterPerson(x+11,y-4,"#b69c85");break;
 case "knight":encounterPerson(x,y,col,"knight");rect(x-14,y-4,22,2,"#8d7871");rect(x-14,y-5,3,4,"#b38b62");break;
 case "child":encounterPerson(x,y,col,"child",active?t*4:0);if(active&&e.destination){const dx=X(e.destination.x),dy=Y(e.destination.y);encounterTent(dx,dy,"#9f9779");encounterRune(dx,dy+2,col);c.setLineDash([3,5]);line(x,y,dx,dy,col,1);c.setLineDash([]);}break;
 case "chapel":rect(x-28,y-45,56,46,"#493c40");rect(x-24,y-49,48,5,"#8c7977");weaponPolygon(c,"#38313f",x-34,y-40,x,y-73,x+34,y-40);rect(x-3,y-80,6,26,"#b8a17d");rect(x-10,y-73,20,4,"#b8a17d");rect(x-13,y-25,26,26,"#241f26");rect(x-9,y-22,18,23,"#79513c");line(x,y-20,x,y,"#2b2327",2);rect(x-19,y-40,5,10,"#ae965f");rect(x+14,y-40,5,10,"#ae965f");break;
 case "merchant":encounterPerson(x,y,col,"merchant");encounterChest(x+23,y+5,col);break;
 case "prisoner":for(const dx of [-13,-7,7,13])rect(x+dx,y-35,3,37,"#77737f");encounterPerson(x,y,col,"prisoner");rect(x-16,y-37,34,4,"#8d8494");break;
 case "wagon":rect(x-26,y-19,52,16,"#6a4936");for(const dx of [-18,18]){weaponEllipse(x+dx,y,10,10,"#463b38",3);line(x+dx-5,y,x+dx+5,y,"#936a47",1);}encounterFlame(x-19,y-16,"#e68c45");encounterFlame(x+12,y-17,"#f29056");break;
 case "altar":rect(x-22,y-5,44,7,"#4c3b4e");rect(x-14,y-20,28,15,"#5e456a");rect(x-18,y-24,36,6,"#a57dba");encounterRune(x,y-28,col,.8);glow(x,y-18,36,col);break;
 case "smith":encounterPerson(x-12,y,col,"smith");rect(x+8,y-12,19,3,"#b3a5a3");rect(x+14,y-10,7,10,"#544e55");encounterFlame(x+31,y+4,"#f2a251",.7);break;
 case "tracks":for(let i=0;i<4;i++){const xx=x-21+i*14,yy=y+i%2*8;rect(xx-4,yy-3,8,6,"#84644e");for(let j=0;j<3;j++)rect(xx-4+j*3,yy-7,2,3,col);}break;
 case "grave":rect(x-15,y-4,30,6,"#534e58");weaponPolygon(c,"#756c78",x-10,y-4,x-10,y-31,x,y-42,x+10,y-31,x+10,y-4);rect(x-2,y-29,4,15,col);rect(x-7,y-25,14,3,col);break;
 case "rain":for(let i=0;i<22;i++){let xx=x+((i*37+anim*16)%180)-90,yy=y+((i*53+anim*94)%100)-65;line(xx,yy,xx-3,yy+11,col,1.6);}encounterRune(x,y,col,1.4);break;
 case "seal":encounterRune(x,y,col,1.45);line(x-8,y-6,x+2,y+1,"#322c43",3);line(x+2,y+1,x+11,y+8,"#322c43",3);break;
 case "soul":{const yy=y-20+Math.sin(t)*3;weaponPolygon(c,"#235858",x,yy-17,x+11,yy,x,yy+12,x-11,yy);weaponPolygon(c,col,x,yy-12,x+6,yy,x,yy+8,x-6,yy);glow(x,yy,34,col);break;}
 case "saint":encounterPerson(x,y,col,"saint");break;
 case "relic":rect(x-9,y-3,18,5,"#66506e");weaponPolygon(c,"#3d3252",x,y-43,x+13,y-25,x,y-9,x-13,y-25);weaponPolygon(c,col,x,y-37,x+8,y-25,x,y-14,x-8,y-25);glow(x,y-24,28,col);break;
 case "well":weaponEllipse(x,y,22,12,"#626371",4);weaponEllipse(x,y,17,8,"#252332",1,true);rect(x-22,y-28,4,22,"#75676a");rect(x+18,y-28,4,22,"#75676a");line(x-23,y-28,x+23,y-28,"#ad9990",3);line(x,y-28,x,y-7,col,1);break;
 case "fire":encounterFlame(x,y,col,1.15);for(let i=0;i<6;i++){const a=i*Math.PI/3;rect(x+Math.cos(a)*17-3,y+Math.sin(a)*8-2,7,4,"#837571");}break;
 case "caravan":rect(x-26,y-16,52,17,"#503f39");for(const dx of [-17,17])weaponEllipse(x+dx,y+4,10,10,"#867658",3);encounterChest(x,y-10,col);encounterPerson(x+32,y-1,"#878279");break;
 case "portal":weaponEllipse(x,y-17,19,31,col,3);weaponEllipse(x,y-17,12,23,"#4f2e69",5);for(let i=0;i<8;i++){const a=t+i*Math.PI/4;rect(x+Math.cos(a)*20-1,y-17+Math.sin(a)*31-1,3,3,col);}glow(x,y-17,45,col);break;
 }
 if(active)for(const q of e.points){if(q.done)continue;const qx=X(q.x),qy=Y(q.y);if(e.def.id==="wagon")encounterChest(qx,qy,col);else encounterRune(qx,qy,col);if(q.hold>0){rect(qx-14,qy+11,28,3,"#342631");rect(qx-14,qy+11,28*clamp(q.hold/e.profile.collectHold,0,1),3,col);}glow(qx,qy-5,25,col);}
 if(!active||e.mode==="defend"||e.mode==="siege"||e.mode==="escort"){
  const yy=y-(k==="chapel"?90:k==="portal"?58:51);c.font="bold 11px sans-serif";c.textAlign="center";const label=e.def.icon+" "+e.def.name,tx=window.ForestLandmarks?.ready()?clamp(x,Math.min(W/2,80),Math.max(W/2,W-80)):x;c.fillStyle="#15131ddd";c.fillRect(tx-79,yy-12,158,17);c.fillStyle=col;c.fillText(label,tx,yy);
  if(active){rect(tx-26,yy+7,52,4,"#3b2633");rect(tx-26,yy+7,52*clamp(e.hp/e.maxHp,0,1),4,"#9ad398");}
 }
 if(active&&e.mode==="rain")for(const h of e.hazards){const hx=X(h.x),hy=Y(h.y),ratio=h.hit?1:clamp((time-h.warnAt)/(h.strikeAt-h.warnAt),0,1);c.save();c.globalAlpha=h.hit?.42:.10+ratio*.12;weaponEllipse(hx,hy,h.radius,h.radius*.72,"#d84757",1,true);c.globalAlpha=h.hit?.9:.75;weaponEllipse(hx,hy,h.radius,h.radius*.72,"#ff7b82",2);weaponEllipse(hx,hy,h.radius*ratio,h.radius*.72*ratio,"#ff9b9a",1.3);if(h.hit){line(hx-11,hy-45,hx,hy+2,"#f78a88",2);line(hx+9,hy-39,hx,hy+2,"#a22439",3);glow(hx,hy,34,"#e85e6c");}c.restore();}
 c.restore();glow(x,y-15,25,col);
}
function drawEncounterEnemy(mob,x,y){if(!mob.encounterId||randomEncounter?.id!==mob.encounterId)return;const col=randomEncounter.def.color;weaponEllipse(x,y+3,mob.encounterElite?19:12,mob.encounterElite?8:5,col,1.2);if(mob.eventImpact&&mob.eventWarn>0){const q=mob.eventImpact,xx=X(q.x),yy=Y(q.y);c.save();c.globalAlpha=.22;weaponEllipse(xx,yy,q.radius,q.radius*.72,col,1,true);c.globalAlpha=.85;weaponEllipse(xx,yy,q.radius,q.radius*.72,col,2);c.restore();}if(mob.encounterElite){c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle=col;c.fillText("✦ ЭЛИТА",x,y-40);}}
