// Ordinary quest sites use their physical regional landmarks, not a generic
// floor halo. Interaction is still the actual near-site HUD button; combat
// warnings, secrets and active objective-radius/progress shapes are separate.
function drawQuestSiteDetail(q,x,y,detected){
 // Material details are physically present before discovery. Only their
 // motion/reflection follows the existing discovery threshold. No RNG,
 // particles, lights, new collisions, atlas markers or time/state changes.
 if(!detected&&[0,3,5,6,7].includes(map))return;
 const phase=detected?anim*2.7:0,wind=Math.sin(phase),gleam=detected ? .65+.22*Math.sin(phase+1.1) : 0;
 const stroke=(pts,color,width=1,alpha=1)=>{c.save();c.globalAlpha*=alpha;c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.beginPath();c.moveTo(...pts[0]);for(const pt of pts.slice(1))c.lineTo(...pt);c.stroke();c.restore();};
 const face=(pts,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...pts[0]);for(const pt of pts.slice(1))c.lineTo(...pt);c.closePath();c.fill();};
 c.save();
 if(map===0){
  // The fixed carved Forest shield is heavy wood, not a waving post.
  // Its own static cloth is already present before discovery. Only the
  // small tied hem and a real nail reflect/move after discovery.
  face([[-7,-18],[-3,-19],[-4+wind*.65,-14],[-7,-14]],"#667558");
  stroke([[3,-16],[6+wind*.6,-11]],"#87906b",.65,gleam);
  stroke([[-9,-41],[-7,-42]],"#d7c397",.75,gleam);
 }else if(map===1){
  // Existing crystal painter, mini native shard cluster beside the broken
  // lamp. The lamp itself remains extinguished, never a false fire source.
  c.save();c.translate(13,1);c.scale(.43,.43);c.translate(-x,-y);LocationVisuals.drawStatic({kind:"crystalClump",map:1,variant:0,x:q.x-18,y:q.y-18,w:36,h:18});c.restore();
  stroke([[12,-11],[13,-16]],"#d0e4d8",1.1,gleam);stroke([[15,-7],[17,-10]],"#90bec3",.8,gleam);
 }else if(map===2){
  // A torn mourning ribbon tied to the real wagon's near rim. Its local
  // position follows the existing cart geometry, not an imaginary circle.
  const o=q.cart?.cart;if(o)c.translate(X(o.x+o.w*.5)-x,Y(o.y+o.h)-y);
  face([[9,-17],[14,-17],[13+wind*1.5,-8],[11,-10],[8,-7]],"#854948");
  face([[9,-16],[11,-16],[10+wind,-9],[8,-7]],"#aa7661");
  stroke([[9,-17],[14,-17]],"#b99b77",.85,.9);
 }else if(map===3){
  // Reflection in the forgotten lamp's glass; not a lit beacon. A tiny
  // sweeping reflection follows the glass, with no projected ground glow.
  stroke([[-3,-17],[-2,-12]],"#a3bb83",1.25,gleam);stroke([[1,-15],[3,-13]],"#d9d4a3",.75,gleam*.9);
 }else if(map===4){
  const s=q.fortress ? .46 : .70;c.scale(s,s);
  face([[-9,-28],[-3,-26],[-4+wind*1.8,-22],[-10,-26]],"#963f3d");
  face([[4,-27],[9,-27],[8+wind*1.3,-23],[5,-26]],"#642f34");
  stroke([[-9,-27],[-7+wind,-24]],"#c89b73",1.2,.82);
 }else if(map===5){
  // The silent bell only rocks a fraction; light catches existing bronze
  // rim, not a luminous ring or a new sound.
  stroke([[-6,-12],[-3,-10],[4,-10]],"#cbb98d",.9,gleam);stroke([[-3,-22],[-4,-17]],"#ddd2b1",.8,gleam*.85);
 }else if(map===6){
  // The actual grave seal is already engraved into the stone. A faint
  // highlight travels over three existing carved-looking strokes; all
  // original tablet objects remain authoritative.
  stroke([[-5,-2],[-3,-4],[-1,-2]],"#cdbb8d",1.05,gleam);stroke([[1,1],[3,-1],[5,1]],"#b1a17f",.9,gleam);stroke([[-2,5],[1,5]],"#d3bf91",.8,gleam);
 }else if(map===7){
  // Small reflected glyph strokes on the existing fractured obelisk face.
  stroke([[-3,-20],[-1,-23],[2,-20]],"#bd9bd5",1.1,gleam);stroke([[1,-15],[0,-11],[3,-9]],"#9375ad",.9,gleam);stroke([[-3,-7],[1,-7]],"#ceacea",.8,gleam);
 }
 c.restore();
}

function drawSideQuestSites(){
 const q=sideQuest,s=sideSecret;
 function draw(q,secret){
  if(!q||!["waiting","offer","active"].includes(q.phase))return;
  const x=X(q.x),y=Y(q.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
  const col=q.def.color,pulse=.65+.22*Math.sin(anim*4),r=(x,y,w,h,c)=>rect(x,y,w,h,c);
  c.save();c.translate(x,y);
  const detail=!secret&&!(q.procession&&q.phase==="active"),detected=detail&&(q.discovered||q.phase==="active");
  const sway=detected?Math.sin(anim*2.7):0;
  // Legacy non-layout fallback remains unchanged.
  const oldSite=!secret&&(map===2&&!q.cart||map===6&&!q.necropolis);
  if(oldSite){c.fillStyle="#17151d";c.beginPath();c.ellipse(0,0,24,9,0,0,Math.PI*2);c.fill();}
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
  }else if(map===0){
   c.save();c.translate(-x,-y);LocationVisuals.drawStatic({kind:"forestWatchSign",map:0,variant:0,x:q.x-17,y:q.y-9,w:34,h:9});c.restore();
  }else if(map===1){
   // Quest-specific broken mining lamp in the same native material and
   // footprint; never use the live lantern light overlay.
   c.save();c.translate(-x,-y);LocationVisuals.drawStatic({kind:"brokenMinersLantern",x:q.x-10,y:q.y-18,w:20,h:18,map:1,variant:0});c.restore();
  }else if(q.cart||q.necropolis){
   // The real wagon or grave seal is already part of the authored world
   // at this site. Don't obscure it with a second unrelated block model.
   // The offer/active marker below still anchors to the true interaction.
  }else if(map===2){
   // Unchanged legacy fallback outside the authored solo cart layout.
   r(-18,-23,36,21,"#543e36");r(-16,-24,32,4,"#896952");for(let j=0;j<4;j++)r(-15,-20+j*4,30,1,"#34262d");for(const a of [-13,13]){r(a-6,-12,12,12,"#29262c");r(a-3,-9,6,6,col);}
  }else if(map===3){
   SwampBeaconArt.draw(c,"unlit",0,0,29);
  }else if(map===4){
   // Keep the small entry marker distinct from the actual full-size
   // capture standard beyond the gate. Same existing regional prop.
   const scale=q.fortress ? .46 : .70;
   c.save();c.rotate(sway*.024);c.scale(scale,scale);c.translate(-x,-y);LocationVisuals.drawStatic({kind:"fortBanner",x:q.x-14,y:q.y-9,w:28,h:9,map:4,variant:0});c.restore();
  }else if(map===5){
   c.save();c.rotate(sway*.025);c.scale(.60,.60);CathedralChimeArt.draw(c,"bell",0,0);c.restore();
  }else if(map===7){
   // Existing native regional stone landmarks, not a generic drawn box.
   const src=InteriorWorldPropsArt.sprite("voidObelisk");
   if(src){const scale=Math.min(36/src.width,32/src.height),dw=src.width*scale,dh=src.height*scale;
    c.fillStyle="#15151b77";c.beginPath();c.ellipse(0,0,dw*.40,Math.min(5,dw*.12),0,0,Math.PI*2);c.fill();
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(src,-dw/2,1-dh,dw,dh);}
    else{c.fillStyle="#17151d";c.beginPath();c.ellipse(0,0,24,9,0,0,Math.PI*2);c.fill();r(-18,-5,36,5,"#463e50");r(-12,-32,24,27,"#4f4850");r(-9,-32,18,3,col);r(-7,-26,14,17,"#282635");for(let j=0;j<3;j++)r(-5,-24+j*5,10,2,col);}
  }else{
   // Unchanged legacy fallback without the authored Necropolis route.
   r(-18,-5,36,5,"#463e50");r(-12,-32,24,27,"#4f4850");r(-9,-32,18,3,col);r(-7,-26,14,17,"#282635");for(let j=0;j<3;j++)r(-5,-24+j*5,10,2,col);
  }
  if(detail)drawQuestSiteDetail(q,x,y,detected);
  c.restore();
  // Secret discovery is a separate established mechanic; leave it exact.
  if(secret&&(q.discovered||q.phase==="active")&&!(q.procession&&q.phase==="active")){c.save();c.globalAlpha=pulse;c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,20,7,0,0,Math.PI*2);c.stroke();c.font="bold 13px monospace";c.textAlign="center";c.fillStyle=col;c.fillText("◇",x,y-30);c.restore();}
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
