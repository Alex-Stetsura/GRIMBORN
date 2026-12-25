// Forest landmarks | render-only, real raster atlas. No gameplay or RNG.
// Grounded props preserve every original interaction coordinate and radius.
(function(){
"use strict";
const images={props:null,scenes:null,arena:null,stains:null};
const cache=new Map(),LIMIT=32;
if(typeof Image==="function")for(const name of Object.keys(images)){
 const im=new Image();im.onload=()=>{images[name]=im;cache.clear();};im.src="assets/realforest/landmarks-"+name+".webp";
}
const ready=()=>typeof map==="number"&&map===0&&window.gameSettings?.worldStyle!=="painted"&&!!images.props?.width;
// Normalized source rectangles for the prepacked 256px cells. Assigned
// from isolated alpha bounds at build time, not measured per frame.
const PROPS=[[1,122,254,134],[1,67,254,189],[32,8,191,248],[1,114,254,142],[23,10,210,246],[1,114,254,142],[1,113,254,143],[1,60,254,196],[1,139,254,117]];
const SCENES=[[29,2,197,254],[1,48,254,208],[1,15,254,241],[72,2,112,254]];
const STAINS=[[1,88,254,168],[1,100,254,156],[1,83,254,173],[1,90,254,166]];
function sprite(sheet,id,w,h){
 const source=images[sheet];if(!source?.width)return null;
 const n=sheet==="props"?3:2,cells=sheet==="props"?PROPS:sheet==="stains"?STAINS:SCENES,cell=256,b=cells[id];if(!b)return null;
 const scale=window.gameSettings?.graphics==="low"?1:2,dw=Math.max(2,Math.round(w/2)*2),dh=Math.max(2,Math.round(h/2)*2);
 const key=sheet+":"+id+":"+dw+":"+dh+":"+scale;
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
 const cv=document.createElement("canvas");cv.width=dw*scale;cv.height=dh*scale;
 const g=cv.getContext("2d");g.imageSmoothingEnabled=true;
 g.drawImage(source,id%n*cell+b[0],Math.floor(id/n)*cell+b[1],b[2],b[3],0,0,cv.width,cv.height);cache.set(key,cv);
 while(cache.size>LIMIT)cache.delete(cache.keys().next().value);
 return cv;
}
function draw(sheet,id,x,y,w,h,foot=1){
 const tile=sprite(sheet,id,w,h);if(!tile)return false;
 c.save();c.imageSmoothingEnabled=true;c.drawImage(tile,x-w/2,y-h*foot,w,h);c.restore();return true;
}
function visible(x,y,pad=110){return x>=-pad&&x<=W+pad&&y>=-pad&&y<=H+pad;}
function ring(x,y,r,col,a=.68,label="",labelY=24){
 c.save();c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=1.35;
 c.beginPath();c.ellipse(x,y,r,r*.49,0,0,Math.PI*2);c.stroke();
 if(label){c.globalAlpha=.94;c.fillStyle="#151217d9";c.fillRect(x-9,y-labelY-12,18,16);c.fillStyle=col;c.font="bold 12px sans-serif";c.textAlign="center";c.fillText(label,x,y-labelY);}
 c.restore();
}
function fire(x,y,strength=1,size=27){
 if(!ready()||!images.scenes?.width)return false;
 if(strength<=0)return true;
 const f=Math.max(.12,Math.min(1,strength)),pulse=.90+.10*Math.sin(anim*8)+.055*Math.cos(anim*13);
 // Bake one fixed-size flame and vary its destination scale and alpha. At
 // most seven cheap embers; glow is the existing light atlas, never a filter.
 c.save();c.globalAlpha=Math.min(1,f*(.93+.07*Math.sin(anim*7)));
 const tile=sprite("scenes",0,size,size*1.45);
 if(tile){const ww=size*(.87+.13*f)*pulse,hh=size*1.45*f*pulse;c.imageSmoothingEnabled=true;c.drawImage(tile,x-ww/2,y-hh,ww,hh);}
 const count=window.gameSettings?.particles===false?0:window.gameSettings?.graphics==="low"?3:6;
 for(let i=0;i<count;i++){const t=(anim*.49+i*.177)%1; c.globalAlpha=(1-t)*f*.8;c.fillStyle=i%2?"#df8640":"#ffe0a0";c.fillRect(x+Math.sin(i*2.7+t*4)*size*.38*t,y-size*.25-t*size*1.4,1.2,1.2);}
 c.restore();if(typeof glow==="function")glow(x,y-9,34+f*20,"#ffab69");return true;
}
function camp(site,x,y,flame){
 if(!ready()||!images.scenes?.width||site.map!==0)return false;
 draw("props",0,x,y,78,53,.50);fire(x,y+3,flame,23);return true;
}
function altar(x,y){
 if(!ready())return false;if(!visible(x,y))return true;
 draw("props",1,x,y,38,47,.90);ring(x,y,21,"#e8c67d",.52+.16*Math.sin(anim*4),"!",52);
 if(typeof glow==="function")glow(x,y-21,39,"#efb85c");return true;
}
function soulCache(x,y){
 if(!ready())return false;
 draw("props",3,x,y,32,21,.90);ring(x,y,16,"#c49aff",.70+.14*Math.sin(anim*4),"◇",30);
 if(typeof glow==="function")glow(x,y-10,32,"#b68bff");return true;
}
function groundGrave(x,y,w,h){
 if(!ready())return false;
 // Low slab deliberately beneath actors, no new collision.
 return draw("props",8,x,y,w,h,.55);
}
function traveler(x,y,stride){
 if(!ready()||!images.scenes?.width)return false;
 const bob=Math.sin(stride)*1.25;draw("scenes",3,x,y+bob,18,37,.9);return true;
}
function site(q,secret,x,y,col,pulse){
 if(!ready())return false;
 draw("props",secret?3:2,x,y,secret?37:30,secret?24:49,.92);
 if(q.discovered||q.phase==="active")ring(x,y,secret?20:28,col,pulse,secret?"◇":"!",secret?30:52);
 return true;
}
function challenge(x,y){
 if(!ready())return false;
 draw("props",4,x,y,43,65,.93);ring(x,y,31,"#bca1ea",.65+.14*Math.sin(anim*3),"?",72);
 if(typeof glow==="function")glow(x,y-26,40,"#ac8cf4");return true;
}
function portal(x,y){
 if(!ready())return false;
 if(!visible(x,y))return true;
 draw("props",5,x,y,60,74,.91);
 // Narrow magical opening stays readable; no opaque backdrop or wall.
 const pulse=.68+.12*Math.sin(anim*4);
 c.save();c.globalAlpha=pulse;c.strokeStyle="#bd82ef";c.lineWidth=2;c.beginPath();c.ellipse(x,y-29,13,22,0,0,Math.PI*2);c.stroke();c.globalAlpha=.34;c.fillStyle="#513274";c.fill();c.restore();
 if(typeof glow==="function")glow(x,y-26,45,"#a34be8");return true;
}
function trail(q,x,y){
 if(!ready()||!images.stains?.width)return false;
 const w=q.size<=4?15:q.size<=6?19:24,h=w*.55;
 c.save();c.globalAlpha=.91;draw("stains",q.i%4,x,y,w,h,.5);c.restore();return true;
}
function morbiusScene(x,y){
 if(!ready()||!images.scenes?.width)return false;
 draw("props",8,x-13,y+8,63,29,.56);
 draw("scenes",1,x+1,y+2,61,55,.87);
 if(typeof glow==="function")glow(x+12,y-25,30,"#a93c6b");return true;
}
function morbiusArena(x,y,r,ry,col){
 if(!ready()||!images.arena?.width)return false;
 // Outer rim overlaps the physically blocked perimeter. Project the exact
 // hero-centre limit as a subtle inside marking, never a combat telegraph.
 const source=images.arena,dw=(r+7)*2,dh=(ry+15)*2,dx=x-dw/2,dy=y-dh/2;
 const l=Math.max(0,dx),t=Math.max(0,dy),rr=Math.min(W,dx+dw),bb=Math.min(H,dy+dh);
 if(rr>l&&bb>t){
  c.save();c.imageSmoothingEnabled=true;
  c.drawImage(source,(l-dx)/dw*source.width,(t-dy)/dh*source.height,(rr-l)/dw*source.width,(bb-t)/dh*source.height,l,t,rr-l,bb-t);c.restore();
 }
 c.save();c.globalAlpha=.37+.12*Math.sin(anim*2);c.strokeStyle=col;c.lineWidth=1.4;
 c.setLineDash([6,7]);c.beginPath();c.ellipse(x,y,r-28,(r-28)*.72,0,0,Math.PI*2);c.stroke();c.setLineDash([]);c.restore();return true;
}
function guardianPost(x,y,col,phase,raised){
 if(!ready())return false;
 if(raised){draw("props",7,x,y,24,33,.88);if(typeof glow==="function"&&phase>.66)glow(x,y-18,18,col);}
 else{draw("props",8,x,y,40,17,.50);ring(x,y,13,col,.45+.25*phase);}
 return true;
}
function routeMark(x,y,col){
 if(!ready())return false;draw("props",2,x,y,18,34,.91);ring(x,y,16,col,.75);return true;
}
function eventProp(k,x,y,col){
 if(!ready())return false;
 if(k==="camp"&&images.scenes?.width){
  draw("scenes",2,x,y,88,48,.65);draw("props",0,x,y+11,48,31,.50);
  fire(x,y+13,.88,17);draw("scenes",3,x-16,y+5,20,37,.90);draw("scenes",3,x+18,y-5,19,35,.90);return true;
 }
 if(k==="altar"){draw("props",1,x,y,45,46,.92);return true;}
 if(k==="grave"){draw("props",8,x,y,48,27,.56);return true;}
 if(k==="chapel"){draw("props",6,x,y,76,64,.85);return true;}
 if(k==="fire"&&images.scenes?.width){draw("props",0,x,y,55,36,.50);fire(x,y,1,25);return true;}
 if(k==="relic"){draw("props",4,x,y,33,50,.92);return true;}
 if(k==="portal")return portal(x,y);
 return false;
}
// TEST DOT uses the existing public stone artwork, with a cloth opening
// laid behind the real alpha hole. No new bitmap, geometry or gameplay.
function expeditionProp(x,y,kind,variant){
 if(!ready()||!visible(x,y))return false;
 if(kind==="camp")return camp({map:0},x,y,1);
 if(kind==="sample"){
  if(!draw("props",4,x,y,31,43,.96))return false;
  c.save();c.globalAlpha=.66;c.fillStyle=variant==="deep"?"#d59b8c":variant==="middle"?"#b69acb":"#b9c9d2";
  c.beginPath();c.moveTo(x,y-29);c.lineTo(x+2.7,y-24);c.lineTo(x,y-19);c.lineTo(x-2.7,y-24);c.closePath();c.fill();c.restore();return true;
 }
 if(kind==="echo"){
  if(!draw("props",8,x,y,43,33,.88))return false;
  c.save();c.strokeStyle="#b4d2bd";c.lineWidth=1.2;c.globalAlpha=.72;
  for(let i=0;i<3;i++){const bx=x-5+i*5;c.beginPath();c.moveTo(bx,y-14);c.lineTo(bx+1.6,y-9);c.stroke();}
  c.globalAlpha=.32;c.strokeStyle="#98c0ad";c.beginPath();c.ellipse(x,y-2,19+Math.sin(anim*2)*2,6,0,0,Math.PI*2);c.stroke();c.restore();return true;
 }
 if(kind==="breach"){
  // Repurpose only the public broken pillar atlas cell; two differently
  // oriented ruins frame a narrow fracture instead of another curtain.
  c.save();
  const g=c.createLinearGradient(x-12,0,x+12,0);
  g.addColorStop(0,"#241b28");g.addColorStop(.48,"#bca182a6");g.addColorStop(.55,"#e4d5b5bf");g.addColorStop(1,"#2b1f2c");
  c.fillStyle=g;c.beginPath();c.moveTo(x-9,y-5);c.lineTo(x-3,y-41);c.lineTo(x+2,y-31);c.lineTo(x+10,y-4);c.closePath();c.fill();
  c.strokeStyle="#c7ab8a";c.globalAlpha=.6;c.lineWidth=.8;
  c.beginPath();c.moveTo(x-2,y-37);c.lineTo(x+2,y-21);c.lineTo(x-1,y-12);c.lineTo(x+6,y-3);c.stroke();c.restore();
  const a=draw("props",7,x-18,y,34,52,.93);
  c.save();c.translate(x+17,0);c.scale(-1,1);const b=draw("props",7,0,y,28,44,.93);c.restore();
  return a&&b;
 }
 if(kind!=="gate"&&kind!=="exit")return false;
 const cold=kind==="gate",cx=x+(cold?0:-17),yy=y-(cold?13:19),half=cold?13:9,hh=cold?34:27;
 c.save();
 // Outer opening remains narrower than the stone frame. Render the moving
 // fabric before the raster, so the existing true-alpha hole occludes it.
 const fabric=c.createLinearGradient(cx-half,0,cx+half,0);
 fabric.addColorStop(0,cold?"#514e62":"#47332f");fabric.addColorStop(.28,cold?"#9d98aa":"#946c48");fabric.addColorStop(.56,cold?"#b8b2c0":"#b68c5b");fabric.addColorStop(1,cold?"#4d4a60":"#44323a");
 c.fillStyle=fabric;c.beginPath();c.moveTo(cx-half,yy);c.lineTo(cx-half,yy-hh*.7);c.quadraticCurveTo(cx,yy-hh,cx+half,yy-hh*.7);c.lineTo(cx+half,yy);
 for(let i=half;i>=-half;i-=2)c.lineTo(cx+i,yy+(cold?1.5:4)*Math.sin(anim*2+i*.55)+(cold?0:Math.abs(i%4)));c.closePath();c.fill();
 for(let i=-half+1;i<half;i+=2.5){c.beginPath();c.moveTo(cx+i,yy-hh*.75);c.quadraticCurveTo(cx+i+Math.sin(anim*2.7+i)*2.1,yy-hh*.35,cx+i,yy-1);c.globalAlpha=.22+.09*Math.sin(i);c.lineWidth=.65;c.strokeStyle=i%2?"#ede8dd":"#382d46";c.stroke();}
 c.restore();
 const ok=cold?draw("props",5,x,y,104,58,.95):draw("props",6,x,y,104,56,.93);
 // The damaged exit is a different ruin, amber leakage and torn material.
 if(ok&&!cold){
  c.save();c.strokeStyle="#b28a5d";c.globalAlpha=.42;c.lineWidth=.7;
  for(let i=0;i<5;i++){const bx=x-23+i*3,by=y-19+Math.sin(i)*3;c.beginPath();c.moveTo(bx,by);c.lineTo(bx-1,by+5);c.lineTo(bx+1,by+9);c.stroke();}
  c.restore();
 }
 return ok;
}
window.ForestLandmarks=Object.freeze({expeditionProp,ready,camp,altar,soulCache,groundGrave,traveler,site,challenge,portal,morbiusScene,morbiusArena,trail,guardianPost,routeMark,eventProp,fire,stats:()=>({ready:ready(),assets:Object.fromEntries(Object.entries(images).map(([k,v])=>[k,!!v?.width])),size:cache.size,limit:LIMIT})});
})();
