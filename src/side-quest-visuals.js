// Low-contrast site landmarks; glowing sigils communicate actual interactions.
function drawSideQuestSites(){
 const q=sideQuest,s=sideSecret;
 function draw(q,secret){
  if(!q||!["waiting","offer","active"].includes(q.phase))return;
  const x=X(q.x),y=Y(q.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
  const col=q.def.color,pulse=.65+.22*Math.sin(anim*4),r=(x,y,w,h,c)=>rect(x,y,w,h,c);
  c.save();c.translate(x,y);if(!secret){c.fillStyle="#17151d";c.beginPath();c.ellipse(0,0,24,9,0,0,Math.PI*2);c.fill();}
  if(secret){
   // Existing authored hiding landmarks, selected from native regional
   // art to match the secret's text. Keep the original small footprint,
   // ground anchor and discovery mark (not an extra obstacle). Use the
   // same restrained contact shadow as native arena props, not the old
   // oversized opaque placeholder oval.
   // Cave/Swamp/Fortress art is the actual rubble/reeds/masonry, not a
   // generic chest standing in for a hidden bag or purse.
   const shadow=w=>{c.fillStyle="#15151b77";c.beginPath();c.ellipse(0,0,w*.40,Math.min(5,w*.12),0,0,Math.PI*2);c.fill();};
   const arena=(id,w,h)=>{const src=ArenaStageArt.sprite(id);if(!src)return false;
    const scale=Math.min(w/src.width,h/src.height),dw=src.width*scale,dh=src.height*scale;
    shadow(dw);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(src,-dw/2,1-dh,dw,dh);return true;};
   if(map===0)ForestArenaArt.draw(c,3,0,-2,36);
   else if(map===1)arena(1,34,21);
   else if(map===2){shadow(26);EncounterPropArt.draw("chest",0,1,36,19);}
   else if(map===3)arena(3,26,19);
   else if(map===4)arena(4,36,19);
   else if(map===5){shadow(20);EncounterPropArt.draw("altar",0,1,36,19);}
   else if(map===6){shadow(30);EncounterPropArt.draw("chest",0,1,34,22);}
   else if(map===7){shadow(13);EncounterPropArt.draw("relic",0,1,26,19);}
  }else if(q.fortress){
   r(-3,-27,6,27,"#574437");r(-12,-27,24,5,"#9f825b");r(-9,-22,18,8,"#7d493d");r(-6,-19,12,2,col);
  }else if(map===0||map===4){
   r(-3,-43,6,43,"#574437");r(-17,-44,34,4,"#9f825b");r(-14,-40,28,23,map===0?"#3a5544":"#783d3f");r(-12,-38,24,2,col);r(-2,-36,4,16,col);r(-7,-31,14,3,col);
  }else if(map===1||map===3){
   r(-10,-19,20,20,"#3d3a33");r(-8,-16,16,12,"#5d6554");r(-6,-14,12,8,col);r(-3,-17,6,13,"#37352f");r(-11,-22,22,4,"#7f785f");r(-4,-27,8,7,"#625d51");
  }else if(q.cart){
   r(-9,-25,18,22,"#57493b");r(-10,-25,20,3,"#a68a62");r(-6,-18,12,8,col);
  }else if(map===2){
   r(-18,-23,36,21,"#543e36");r(-16,-24,32,4,"#896952");for(let j=0;j<4;j++)r(-15,-20+j*4,30,1,"#34262d");for(const a of [-13,13]){r(a-6,-12,12,12,"#29262c");r(a-3,-9,6,6,col);}
  }else if(map===5){
   r(-17,-39,34,4,"#675d6f");r(-18,-38,4,38,"#453c4f");r(14,-38,4,38,"#453c4f");r(-10,-34,20,6,"#92785d");r(-13,-27,26,13,"#645944");r(-15,-15,30,5,col);r(-2,-12,4,6,"#b29b6e");
  }else{
   r(-18,-5,36,5,"#463e50");r(-12,-32,24,27,"#4f4850");r(-9,-32,18,3,col);r(-7,-26,14,17,"#282635");for(let j=0;j<3;j++)r(-5,-24+j*5,10,2,col);
  }
  c.restore();
  if((q.discovered||q.phase==="active")&&!(q.procession&&q.phase==="active")){c.save();c.globalAlpha=pulse;c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,secret?20:28,secret?7:10,0,0,Math.PI*2);c.stroke();c.font="bold 13px monospace";c.textAlign="center";c.fillStyle=col;c.fillText(secret?"◇":"⚑",x,y-(secret?30:51));c.restore();}
 }
 draw(q,false);draw(s,true);if(map===0)ForestCacheClue.draw();if(q?.fortress&&typeof FortressSiege!=="undefined")FortressSiege.draw(q);
 if(q?.necropolis)NecropolisEpitaphs.draw(q);
 if(q?.cart)VillageCart.draw(q);
 if(q?.procession)CathedralRouteJourney.drawQuest(q);
 if(q?.voidFold)AbyssQuestFold.draw(q);
 if(q?.phase==="active"){
  const col=q.def.color;
  if(q.def.mode==="hold"&&!q.cart&&!q.procession){c.save();c.strokeStyle=col;c.globalAlpha=.55;c.lineWidth=2;c.beginPath();c.ellipse(X(q.x),Y(q.y),55,55*.72,0,0,Math.PI*2);c.stroke();c.globalAlpha=.9;c.beginPath();c.ellipse(X(q.x),Y(q.y),55,55*.72,0,-Math.PI/2,-Math.PI/2+Math.min(1,q.hold/12)*Math.PI*2);c.stroke();c.restore();}
  for(const a of q.necropolis?[]:q.points){const x=X(a.x),y=Y(a.y);if(x<-50||x>W+50||y<-50||y>H+50)continue;rect(x-8,y-7,16,8,"#514a44");rect(x-5,y-14,10,8,a.done?col:"#777169");c.save();c.strokeStyle=col;c.globalAlpha=.75;c.beginPath();c.ellipse(x,y,22,22*.72,0,0,Math.PI*2);c.stroke();c.beginPath();c.lineWidth=3;c.ellipse(x,y,22,22*.72,0,-Math.PI/2,-Math.PI/2+Math.min(1,a.done?1:a.hold/1.2)*Math.PI*2);c.stroke();c.restore();}
 }
}
function drawSideQuestBoss(e,x,y){
 if(!e.questBoss)return;
 const col=e.specialColor;
 c.save();c.strokeStyle=col;c.globalAlpha=.65;c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,22,8,0,0,Math.PI*2);c.stroke();
 // Distinct crown around the existing native directional model, not an
 // additional collision shape.
 for(let j=0;j<5;j++){const a=j*Math.PI*2/5+anim*.45;rect(x+Math.cos(a)*25-1,y-18+Math.sin(a)*8,3,3,col);}
 c.restore();
}
function drawSideQuestImpact(q,e,f){
 const col=e.specialColor,x=q.shape==="strip"?q.x+Math.cos(q.a)*q.len*f:q.x,y=q.shape==="strip"?q.y+Math.sin(q.a)*q.len*f:q.y;
 c.save();c.translate(x,y);c.strokeStyle=col;c.fillStyle=col;c.globalAlpha=.85*(1-f*.5);c.lineWidth=2;
 if(q.shape==="disc"){for(let j=0;j<5;j++){const a=j*Math.PI*2/5+f*.4,xx=Math.cos(a)*q.r*.5,yy=Math.sin(a)*q.r*.5; c.beginPath();c.moveTo(xx-3,yy);c.lineTo(xx,yy-12-f*8);c.lineTo(xx+3,yy);c.fill();}}
 else if(q.shape==="strip"){c.rotate(q.a);for(let j=-1;j<=1;j++){c.beginPath();c.moveTo(-14,j*7-4);c.lineTo(0,j*7);c.lineTo(-14,j*7+4);c.stroke();}}
 else{c.beginPath();c.arc(0,0,q.r-3,q.a-q.arc,q.a+q.arc);c.stroke();}
 c.restore();
}
