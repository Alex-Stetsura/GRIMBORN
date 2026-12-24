// GRIMBORN | unique hero ultimate visuals. Read-only simulation state; no
// gameplay random numbers, timer, damage or extra loop.
function drawUltimateAxe(x,y,a,color){
 c.save();c.translate(x,y);c.rotate(a);
 line(-15,0,9,0,"#39262b",3.8);line(-14,0,9,0,"#956644",2);
 rect(-13,-2,4,4,"#e1bd7b");weaponPolygon(c,"#302731",1,-4,12,-10,18,-7,18,7,12,10,1,4);
 weaponPolygon(c,"#9f9290",4,-3,13,-8,16,-6,16,6,13,8,4,3);
 weaponPolygon(c,color,11,-7,16,-6,16,6,11,7,14,0);
 c.restore();
}
function drawFallenAlly(a,u){
 const x=X(a.x),y=Y(a.y),t=anim*12+a.id*2,walk=Math.round(Math.sin(t)*2),born=clamp((time-a.spawned)/.35,0,1),fade=clamp((u.ends-time)/.4,0,1);
 if(!weaponVisible(x,y,40))return;c.save();c.globalAlpha=.94*born*fade;
 weaponEllipse(x,y+3,9,4,"#be9fff",1.3);
 // Fine pixel layers: torn violet shroud, articulated bone feet, skull,
 // green ally eyes and a soul-forged sword. Separate from enemy models.
 rect(x-6,y-2,12,4,"#34273e");rect(x-5,y-7+walk,3,7,"#bbb7ab");rect(x+2,y-7-walk,3,7,"#bbb7ab");
 weaponPolygon(c,"#392a57",x-8,y-5,x-8,y-19,x-5,y-23,x+5,y-23,x+8,y-19,x+8,y-5,x+3,y-9,x,y-5,x-3,y-9);
 rect(x-5,y-20,10,10,"#6b577f");rect(x-4,y-20,8,2,"#d7c6de");rect(x-4,y-16,8,1,"#e4d7e9");
 rect(x-6,y-30,12,10,"#322c3e");rect(x-4,y-29,8,8,"#e4d8c6");rect(x-3,y-26,2,2,"#66f3bb");rect(x+1,y-26,2,2,"#66f3bb");rect(x-2,y-22,4,2,"#98889b");
 const dir=a.dx<0?-1:1,attack=a.attackEnd>time;
 const tx=x+dir*11,ty=y-13;
 line(x+dir*5,y-15,tx,ty,"#b8aaca",2.5);
 if(attack){const qx=X(a.tx),qy=Y(a.ty);line(tx,ty,qx,qy-10,"#dbcbff",2.4);weaponEllipse(qx,qy-4,9,5,"#d6afff",1.4);}
 else {line(tx,ty,tx+dir*7,ty-15,"#51446c",4);line(tx,ty,tx+dir*7,ty-15,"#c6a9ec",2);line(tx-dir*3,ty-5,tx+dir*5,ty-2,"#e4cbe9",1.5);}
 c.restore();glow(x,y-15,20,"#9f7de8");
}
function drawUltimateArrowZone(z,def){
 const x=X(z.x),y=Y(z.y),r=z.radius,t=clamp((time-z.born)/(z.strikeAt-z.born),0,1);
 if(!weaponVisible(x,y,75))return;c.save();
 if(!z.hit){
  c.globalAlpha=.25;weaponEllipse(x,y,r,r*.72,def.color,1,true);c.globalAlpha=.82;weaponEllipse(x,y,r,r*.72,def.color,1.8);
  const sx=x-18*(1-t),sy=y-90*(1-t)-3;
  line(sx-8,sy-19,sx,sy,"#eeedb7",2);weaponPolygon(c,"#fff4c4",sx-4,sy-5,sx,sy+6,sx+3,sy-7);
  line(sx-13,sy-25,sx,sy-4,"#87c99c80",1.3);
 }else{
  c.globalAlpha=clamp((z.ends-time)/.32,0,1);
  weaponEllipse(x,y,r,r*.72,"#d8efac",2.2);for(let i=0;i<6;i++){const a=i*Math.PI/3;line(x,y-3,x+Math.cos(a)*r,y+Math.sin(a)*r*.72-3,"#bad897",1);}
  line(x,y,x-5,y-14,"#d9b675",2);weaponPolygon(c,"#e8ebbf",x-3,y-4,x,y+2,x+2,y-5);
 }
 c.restore();glow(x,y-7,25,def.color);
}
function drawHeroUltimateVisuals(){
 const u=p.ultimateState;if(!u||u.hero===9&&window.HeraldShouts)return;
 const def=HeroUltimateDefs[u.hero];if(!def)return;const x=X(p.x),y=Y(p.y),t=time-u.started;
 c.save();
 if(u.kind==="berserk"){
  const spin=t*11,fade=clamp((u.ends-time)/.30,0,1);
  c.globalAlpha=.72*fade;weaponEllipse(x,y,def.radius,def.radius*.72,"#cf9051",1.6);
  for(let i=0;i<3;i++){const a=spin+i*Math.PI*2/3;c.beginPath();c.ellipse(x,y-5,61+i*8,(61+i*8)*.72,0,a,a+.86);c.strokeStyle=i===1?"#ffecd0":"#d58d43";c.lineWidth=i===1?3.3:2;c.stroke();}
  c.globalAlpha=fade;for(let i=0;i<2;i++){const a=spin+i*Math.PI;const ax=x+Math.cos(a)*54,ay=y+Math.sin(a)*54*.72-9;drawUltimateAxe(ax,ay,Math.atan2(Math.sin(a)*.72,Math.cos(a))+Math.PI/2,"#ffe0a2");}
  if(window.gameSettings?.particles!==false)for(let i=0;i<8;i++){const a=spin*.8+i*Math.PI/4;rect(x+Math.cos(a)*76-1,y+Math.sin(a)*55-1,3,3,"#f8cb85");}
  glow(x,y-12,54,"#e49c46");
 }else if(u.kind==="fallen"){for(const a of u.allies)drawFallenAlly(a,u);weaponEllipse(x,y,22,10,"#8874c4",1);glow(x,y-12,30,def.color);}
 else if(u.kind==="arrowstorm"){for(const z of u.zones)drawUltimateArrowZone(z,def);}
 else if(u.kind==="bats"){
  const quality=window.gameSettings?.graphics;for(let i=0;i<u.bats.length;i++){const b=u.bats[i],bx=X(b.x),by=Y(b.y)-10;if(!weaponVisible(bx,by,24))continue;
   c.save();c.translate(bx,by);c.rotate(Math.atan2(b.vy*.72,b.vx));c.globalAlpha=clamp(b.life/.2,0,1);
   c.scale(.75,.75);if(window.drawMorbiusBat){c.rotate(-Math.atan2(b.vy*.72,b.vx));window.drawMorbiusBat(Math.floor(anim*18+i),true);}
   else{const f=Math.sin(anim*15+i)*4;weaponPolygon(c,"#8d466a",0,-2,-3,-5,-12,-6-f,-7,4,-3,2,0,5,3,2,7,4,12,-6+f,3,-5);rect(-1,-2,2,4,"#e5809f");}
   c.restore();if(quality!=="low"&&i%3===0)glow(bx,by,16,def.color);
  }
  if(t<.35)glow(x,y-12,50,def.color);
 }
 else if(u.kind==="rampage"){
  const spin=t*14;
  for(let i=0;i<2;i++){const a=spin+i*Math.PI;drawUltimateAxe(x+Math.cos(a)*62,y+Math.sin(a)*44-8,a+Math.PI/2,def.color);}
  weaponEllipse(x,y,def.radius,def.radius*.72,def.color,2);glow(x,y-10,46,def.color);
 }else if(u.kind==="bastion"){
  weaponEllipse(x,y,def.radius,def.radius*.72,def.color,1.8);
  for(let i=0;i<6;i++){const a=t*1.6+i*Math.PI/3,xx=x+Math.cos(a)*45,yy=y+Math.sin(a)*32;weaponPolygon(c,"#385f55",xx-7,yy-12,xx+7,yy-12,xx+6,yy+1,xx,yy+7,xx-6,yy+1);line(xx,yy-10,xx,yy+4,def.color,2);}
  glow(x,y-12,52,def.color);
 }else if(u.kind==="coven"){
  for(const z of u.zones){const xx=X(z.x),yy=Y(z.y),r=z.radius;if(!weaponVisible(xx,yy,r))continue;c.save();c.globalAlpha=z.hit?.42:.8;weaponEllipse(xx,yy,r,r*.72,def.color,2);for(let i=0;i<5;i++){const a=t+i*Math.PI*2/5,b=a+Math.PI*4/5;line(xx+Math.cos(a)*r,yy+Math.sin(a)*r*.72,xx+Math.cos(b)*r,yy+Math.sin(b)*r*.72,def.color,1.6);}c.restore();glow(xx,yy-5,z.hit?45:24,def.color);}
 }
 c.restore();
 for(const q of u.pulses){const f=clamp((time-q.born)/(q.ends-q.born),0,1),xx=X(q.x),yy=Y(q.y);if(!weaponVisible(xx,yy,q.radius))continue;c.save();c.globalAlpha=(1-f)*.75;
  const r=q.radius*(.45+.55*f);
  if(q.kind==="leinadClaw"){
   c.translate(xx,yy);c.scale(1,.72);c.strokeStyle=def.color;c.lineWidth=3;
   for(let j=0;j<3;j++){c.beginPath();c.arc(0,0,r*(.85+j*.075),(q.angle||0)-1.3,(q.angle||0)+1.3);c.stroke();}
  }else if(q.kind==="ashasArc"){
   weaponEllipse(xx,yy,r,r*.72,"#77bbff",2.4);weaponEllipse(xx,yy,r*.86,r*.62,"#d4a9ff",2);
   for(let j=0;j<8;j++){const a=j*Math.PI/4+f;line(xx+Math.cos(a)*r*.62,yy+Math.sin(a)*r*.45,xx+Math.cos(a)*r,yy+Math.sin(a)*r*.72,j%2?"#d4a9ff":"#77bbff",1.4);}
  }else if(q.kind==="chapaEcho"){
   for(let j=0;j<3;j++){const rr=r*(1-j*.16);weaponEllipse(xx,yy,rr,rr*.72,j===0?"#ffe2a0":def.color,j===0?2.7:1.7);}
  }else weaponEllipse(xx,yy,r,r*.72,def.color,q.kind==="axe"?2.4:1.6);
  if(q.kind==="bone"){for(let j=0;j<4;j++){const a=j*Math.PI/2+f;rect(xx+Math.cos(a)*r-1,yy+Math.sin(a)*r*.72-1,3,3,"#e6d9fc");}}
  if(q.kind==="blood")weaponEllipse(xx,yy,r*.75,r*.54,"#f086ad",1.2);
  c.restore();
 }
}
