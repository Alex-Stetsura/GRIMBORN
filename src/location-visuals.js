// GRIMBORN | sparse landscape landmarks. World-space bounds are the exact
// same deterministic objects used for collision by the simulation.
const LocationVisuals=(()=>{
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
 function path(points,col){c.fillStyle=col;c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.fill();}
 function stroke(x,y,xx,yy,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();}
 function draw(o){
  const x=X(o.x),y=Y(o.y),w=X(o.x+o.w)-x,h=Y(o.y+o.h)-y,k=o.variant;
  if(o.kind==="stream"){
   // Steep banks and rippling black water; bridge occupies an open gap.
   box(x,y,w,h,"#171f25");box(x,y,5,h,"#38403e");box(x+w-5,y,5,h,"#333c39");
   box(x+6,y,w-12,h,"#26373c");for(let j=0;j<5;j++){const v=((anim*7+j*h/5+k*11)%h+h)%h;stroke(x+10+k,y+v,x+w-9,y+v+1,"#425356");}
   for(let j=0;j<4;j++){const v=(j+.5)*h/4;box(x-2,y+v,5,4,"#67705b");box(x+w-3,y+v+9,4,3,"#545c4b");}
  }else if(o.kind==="bridge"){
   box(x-8,y,w+16,h,"#30271f");for(let yy=y;yy<y+h;yy+=7){box(x-7,yy,w+14,6,"#5a4434");box(x-5,yy,w+10,1,"#8c6c4a");}
   for(const xx of [x-7,x+w+4]){box(xx,y,3,h,"#352b22");for(let yy=y;yy<y+h;yy+=22){box(xx-1,yy-5,5,11,"#796044");box(xx,yy-5,3,2,"#b09264");}}
  }else if(o.kind==="tree"){
   box(x,y+h-4,w,6,"#20241f");const cx=x+w*.5,cy=y+h*.6;
   path([[cx-12,cy+3],[cx-5,cy-26],[cx-10,cy-49],[cx,cy-42],[cx+6,cy-59],[cx+11,cy-43],[cx+7,cy-13],[cx+13,cy+5]],"#352e2a");
   stroke(cx,cy-44,cx-3,cy+4,"#827052",4);stroke(cx-3,cy-25,cx-21,cy-43,"#5f4e3b",5);stroke(cx+4,cy-30,cx+22,cy-49,"#655440",5);
   path([[cx-25,cy-53],[cx-13,cy-66],[cx+1,cy-72],[cx+20,cy-62],[cx+27,cy-50],[cx+14,cy-44],[cx-9,cy-42]],"#28392d");
   path([[cx-22,cy-54],[cx-13,cy-64],[cx-2,cy-67],[cx+15,cy-59],[cx+19,cy-52],[cx+2,cy-49]],"#3a4b35");stroke(cx-11,cy-62,cx+4,cy-66,"#59634a",2);
   stroke(cx-3,cy+2,x+2,y+h,"#66513b",3);stroke(cx+3,cy+2,x+w-2,y+h,"#66513b",3);
  }else if(o.kind==="fallenLog"){
   box(x,y+3,w,h-3,"#282722");box(x,y-4,w,h+4,"#514334");box(x+4,y-4,w-8,3,"#746048");for(let j=0;j<4;j++)stroke(x+9,y+j*3,x+w-10,y+j*3+2,"#3d362c",1);
   box(x+w-7,y-3,7,h+2,"#827054");box(x+w-5,y+1,3,h-6,"#584936");
  }else if(o.kind==="wall"||o.kind==="pillar"){
   const height=o.kind==="pillar"?35:24;
   box(x,y,w,h,"#24272d");box(x,y-height,w,h+height-2,"#363941");
   box(x,y-height,w,h,"#53565e");box(x,y-height,w,3,"#73767b");box(x,y+h-4,w,4,"#272a30");
   for(let yy=y-height+7;yy<y+h-2;yy+=8){stroke(x,yy,x+w,yy,"#24272c");for(let xx=x+10+(Math.round(yy)%2)*6;xx<x+w;xx+=20)stroke(xx,yy-7,xx,yy,"#2f3238");}
   if(o.kind==="wall"){for(const xx of [x+3,x+w-9]){box(xx,y-height-2,7,5,"#777873");box(xx,y+h-6,9,3,"#55565a");}}
  }else if(o.kind==="breach"){
   for(let j=0;j<9;j++){const xx=x+j*w/9+3,yy=y+(j*13%Math.max(4,h-4));box(xx,yy,5+j%3,3,"#4c4e50");box(xx+1,yy,3,1,"#696b6a");}
  }else if(o.kind==="rubble"||o.kind==="boulder"||o.kind==="ridge"){
   const n=o.kind==="ridge"?5:o.kind==="rubble"?4:2;
   for(let j=0;j<n;j++){const a=x+w*j/n,b=y+h*(j%2)*.2,ww=w/n+3,hh=h*.85,top=o.kind==="ridge"?17+j%3*5:10+j%2*4;
    path([[a,b+hh],[a+2,b-top],[a+ww*.55,b-top-4],[a+ww-1,b+3],[a+ww,b+hh-1]],"#2e292a");
    path([[a+2,b+2],[a+4,b-top],[a+ww*.55,b-top-2],[a+ww-3,b+1],[a+ww*.52,b+8]],o.map===1?"#636364":"#6c5750");
    path([[a+4,b-top],[a+ww*.55,b-top-2],[a+ww-4,b+1],[a+ww*.3,b+2]],o.map===1?"#777978":"#867066");
    stroke(a+4,b+10,a+ww-3,b+5,"#403735");
   }
  }else if(o.kind==="fissure"){
   box(x,y,w,h,"#21191e");path([[x,y+4],[x+w*.21,y+7],[x+w*.44,y+2],[x+w*.68,y+9],[x+w,y+3],[x+w,y+h-6],[x+w*.72,y+h-3],[x+w*.42,y+h-9],[x,y+h-3]],"#180f16");
   stroke(x,y+2,x+w,y+2,"#826253",2);stroke(x,y+h-3,x+w,y+h-3,"#67483e",2);
   for(let j=0;j<6;j++){const a=x+(j+.5)*w/6;stroke(a,y+4,a+8,y+h*.38,"#674239");stroke(a+5,y+h-4,a-2,y+h*.61,"#674239");}
   box(x+w*.16,y+h*.52,w*.16,1,"#9f4f39");box(x+w*.65,y+h*.65,w*.18,1,"#814b38");
  }else if(o.kind==="causeway"){
   box(x,y,w,h,"#4b403c");for(let j=0;j<6;j++){const xx=x+j*w/6;box(xx+1,y+1,w/6-2,h-2,"#665650");stroke(xx+2,y+2,xx+w/6-3,y+2,"#91786a");}
  }
 }
 // Draw at world-ground pass before actors; hitbox footprint stays readable.
 function world(){const left=p.x-W/2-100,right=p.x+W/2+100,top=p.y-H/.72/2-150,bottom=p.y+H/.72/2+150;
  const visible=LocationGeometry.query(map,left,top,right,bottom,false);for(const o of visible)draw(o);
 }
 return Object.freeze({world,draw});
})();
