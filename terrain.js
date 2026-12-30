// GRIMBORN | NOCTURNE TERRAIN — art-only, world-coordinate material atlas.
// All 8 distinct biomes are baked once per 128px chunk. No gameplay, RNG,
// collision, actors or frame timers are involved. Roads are visual decoration.
(()=>{
"use strict";
const SIZE=128,cache=new Map();
let lastCamera=null,renderSerial=0;
const BIOMES=[
 {base:[42,48,38],dark:"#20261d",mid:"#394537",light:"#59604b",road:"#4e4435",roadD:"#322e27",roadL:"#6c5942",stone:"#53594f",edge:"#727563",moss:"#42563c",dust:"#68543a",water:"#283a36",glint:"#4c6761",accent:"#78865a"},
 {base:[43,48,53],dark:"#20272d",mid:"#3b4850",light:"#64727a",road:"#42464a",roadD:"#30363c",roadL:"#58646a",stone:"#4c5a60",edge:"#7d8988",moss:"#354943",dust:"#48474d",water:"#283d46",glint:"#587c83",accent:"#6f9290"},
 {base:[51,39,39],dark:"#2d2429",mid:"#53403d",light:"#77615a",road:"#534743",roadD:"#332a2b",roadL:"#75625a",stone:"#6b5b54",edge:"#8c7566",moss:"#474638",dust:"#886452",water:"#411f2b",glint:"#7f4148",accent:"#6b313c"},
 {base:[39,49,39],dark:"#1c2a23",mid:"#394936",light:"#6a7050",road:"#514936",roadD:"#302f26",roadL:"#746a49",stone:"#424e3f",edge:"#708060",moss:"#536445",dust:"#655a42",water:"#243c35",glint:"#4e6a51",accent:"#78835a"},
 {base:[54,48,47],dark:"#292629",mid:"#554a43",light:"#7e6a58",road:"#5f5045",roadD:"#3e3430",roadL:"#847361",stone:"#635b56",edge:"#958578",moss:"#504a3b",dust:"#7a6956",water:"#3b3332",glint:"#7d644d",accent:"#b28351"},
 {base:[45,46,57],dark:"#22252f",mid:"#484955",light:"#747286",road:"#535362",roadD:"#34333e",roadL:"#817789",stone:"#585968",edge:"#8f8995",moss:"#4c4a48",dust:"#655d5a",water:"#303441",glint:"#68657a",accent:"#927b5e"},
 {base:[55,50,42],dark:"#2a261f",mid:"#554d3e",light:"#85745b",road:"#675845",roadD:"#39332b",roadL:"#968065",stone:"#746653",edge:"#a28c6d",moss:"#504937",dust:"#877354",water:"#3f3830",glint:"#776448",accent:"#a68e58"},
 {base:[40,35,51],dark:"#1b1625",mid:"#3c354d",light:"#5e526e",road:"#52465f",roadD:"#312837",roadL:"#766480",stone:"#494057",edge:"#8a789b",moss:"#47354c",dust:"#645164",water:"#30233e",glint:"#70537c",accent:"#80648a"}
];
function seed(x,y,s=0){let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,144269);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function noise(x,y,period,s){
 const ix=Math.floor(x/period),iy=Math.floor(y/period),fx=x/period-ix,fy=y/period-iy;
 const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=seed(ix,iy,s),b=seed(ix+1,iy,s),c=seed(ix,iy+1,s),d=seed(ix+1,iy+1,s);
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
}
// Preserve original winding visual roads on maps 0–2; distinct, soft paths
// for swamp, and material paving (not a collision grid) on architectural maps.
function roadCenter(x,a){return Math.sin(x*.004)*85+Math.sin(x*.011)*24+95+(a===1?Math.sin(x*.001)*25:a===2?Math.sin(x*.006)*20:0);}
function roadOffset(x,y,a){const v=roadCenter(x,a),period=a===1?350:420;return y-v-Math.round((y-v)/period)*period;}
function createChunk(cx,cy,area,quality){
 const tile=document.createElement("canvas"),density=quality==="high"?2:1,physical=SIZE*density;tile.width=tile.height=physical;
 const g=tile.getContext("2d");g.imageSmoothingEnabled=density>1;g.scale(density,density);
 const a=BIOMES[area]?area:0,P=BIOMES[a],ox=cx*SIZE,oy=cy*SIZE,q=quality==="low"?1:quality==="medium"?2:3;
 const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;if(density>1)g.fillRect(x,y,w,h);else g.fillRect(Math.floor(x),Math.floor(y),Math.max(1,Math.floor(w)),Math.max(1,Math.floor(h)));};
 const rnd=(i,s)=>seed(cx*327+i,cy*573+s,a+42);
 function rgba(base,n){const o=base.map((v,k)=>Math.round(Math.max(0,Math.min(255,v+n*(k===2?.86:1)))));return "rgb("+o.join(",")+")";}
 function poly(pts,color){g.fillStyle=color;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fill();}
 function stroke(pts,color,w=1){g.strokeStyle=color;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.stroke();}
 function ellipse(x,y,rx,ry,col,angle=0){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill();}
 const roadWidth=a===1?19:a===2?18:a===3?15:16;
 const roadDist=(x,y)=>Math.abs(roadOffset(ox+x,oy+y,a));
 const path=(x,y)=>a<=3&&roadDist(x,y)<roadWidth+4;
 // Organic continuous light and soil erosion. Coarse grade is deterministic
 // across chunks; fine grain is anchored to world pixels, never tile RNG.
 // The new authored high-detail Necropolis material is a single cached
 // native source crop. It covers the whole chunk, so skip the procedural
 // base tint work rather than adding an expensive extra surface pass.
 const authoredNecropolis=a===6&&q===3&&typeof NecropolisFloorArt!=="undefined"&&NecropolisFloorArt.drawChunk(g,cx,cy);
 const authoredAbyss=a===7&&q===3&&typeof AbyssFloorArt!=="undefined"&&AbyssFloorArt.drawChunk(g,cx,cy);
 const authoredCathedral=a===5&&q===3&&typeof CathedralFloorArt!=="undefined"&&CathedralFloorArt.drawChunk(g,cx,cy);
 const authoredFortress=a===4&&q===3&&typeof FortressFloorArt!=="undefined"&&FortressFloorArt.drawChunk(g,cx,cy);
 const authoredFloor=authoredNecropolis||authoredAbyss||authoredCathedral||authoredFortress;
 const authoredOutdoor=a===2&&q===3&&typeof VillageFloorArt!=="undefined"&&VillageFloorArt.drawChunk(g,cx,cy)||a===3&&q===3&&typeof SwampFloorArt!=="undefined"&&SwampFloorArt.drawChunk(g,cx,cy);
 if(!authoredFloor&&!authoredOutdoor){
 r(0,0,SIZE,SIZE,rgba(P.base,0));
 const step=q===1?8:q===2?8:4,shade=Array.from({length:65},(_,i)=>P.base.map((v,k)=>Math.round(Math.max(0,Math.min(255,v+(i-32)*(k===2?.86:1))))));
 // Bake the smooth ground tint with one upload, rather than a thousand
 // costly canvas style changes. The tiny VM command canvas exercises the
 // same deterministic fallback where ImageData isn't implemented.
 let pixels;try{pixels=g.createImageData?.(physical,physical);}catch{}
 const hasPixels=!!pixels?.data;
 const grade=(x,y)=>{const wx=ox+x,wy=oy+y,n=(noise(wx,wy,73,a+9)-.5)*22+(noise(wx,wy,23,a+89)-.5)*15+(seed(wx/step,wy/step,a+28)-.5)*5;
  return shade[Math.max(0,Math.min(64,Math.round(n)+32))];};
 // High-quality ground previously copied a tint sample into a solid 8×8
 // backing-pixel square. Those squares remain visible on a high-DPR phone
 // even when its CSS canvas and all sprites are correctly smoothed.
 // Bake only this base tint as a bilinear field at the *same* tile size.
 // Shared samples at exact world cell boundaries prevent new seam lines;
 // all original detailed stones/roads/foliage and low/medium pixels remain.
 if(q===3&&hasPixels){
  const count=SIZE/step+1,unit=step*density,grid=Array.from({length:count},(_,y)=>Array.from({length:count},(_,x)=>grade(x*step,y*step)));
  for(let y=0;y<count-1;y++)for(let x=0;x<count-1;x++){
   const a0=grid[y][x],a1=grid[y][x+1],b0=grid[y+1][x],b1=grid[y+1][x+1];
   for(let j=0;j<unit;j++){
    const v=j/unit,rr=a0[0]+(b0[0]-a0[0])*v,gg=a0[1]+(b0[1]-a0[1])*v,bb=a0[2]+(b0[2]-a0[2])*v;
    const dr=(a1[0]+(b1[0]-a1[0])*v-rr)/unit,dg=(a1[1]+(b1[1]-a1[1])*v-gg)/unit,db=(a1[2]+(b1[2]-a1[2])*v-bb)/unit;
    let off=((y*unit+j)*physical+x*unit)*4;
    for(let i=0;i<unit;i++){pixels.data[off++]=rr+dr*i;pixels.data[off++]=gg+dg*i;pixels.data[off++]=bb+db*i;pixels.data[off++]=255;}
   }
  }
 }else for(let y=0;y<SIZE;y+=step)for(let x=0;x<SIZE;x+=step){
  const col=grade(x,y);
  if(hasPixels){for(let j=y*density;j<(y+step)*density;j++){let off=(j*physical+x*density)*4;for(let i=0;i<step*density;i++){pixels.data[off++]=col[0];pixels.data[off++]=col[1];pixels.data[off++]=col[2];pixels.data[off++]=255;}}}
  else r(x,y,step,step,"rgb("+col.join(",")+")");
 }
 if(hasPixels)g.putImageData(pixels,0,0);
 }

 // Worn irregular stones with chips, weathered side facets and upper-left rim.
 function rock(x,y,w,h,n){
  const col=n>.48?P.mid:P.stone;
  poly([[x-1,y+h*.5],[x+w*.15,y+h*.13],[x+w*.64,y-1],[x+w+1,y+h*.45],[x+w*.82,y+h+2],[x+w*.12,y+h+1]],P.dark);
  poly([[x,y+h*.45],[x+w*.18,y+h*.1],[x+w*.63,y],[x+w,y+h*.43],[x+w*.77,y+h*.82],[x+w*.14,y+h*.9]],col);
  poly([[x+w*.63,y],[x+w,y+h*.43],[x+w*.77,y+h*.82],[x+w*.51,y+h*.62]],P.dark);
  stroke([[x+2,y+h*.4],[x+w*.2,y+h*.15],[x+w*.6,y+1]],P.edge,.7);
  if(q>1&&n>.55)stroke([[x+w*.28,y+h*.45],[x+w*.42,y+h*.3],[x+w*.58,y+h*.52]],P.light,.6);
 }
 function puddle(x,y,w,h,i){
  const pts=Array.from({length:11},(_,j)=>{const t=j*Math.PI*2/11,rad=.77+.23*rnd(i,j+194);return [x+Math.cos(t)*w*rad,y+Math.sin(t)*h*rad]});
  poly(pts,P.dark);poly(pts.map(([xx,yy])=>[x+(xx-x)*.84,y+(yy-y)*.77]),P.water);
  stroke([[x-w*.44,y-h*.33],[x+w*.08,y-h*.26],[x+w*.51,y-h*.34]],P.glint,.75);
  if(q>1)stroke([[x-w*.28,y+h*.18],[x+w*.2,y+h*.16]],P.glint,.55);
 }
 function root(x,y,w,h,i){
  const pts=[[x,y],[x+w*.25,y+h*.3],[x+w*.52,y+h*.22],[x+w*.67,y+h*.75],[x+w,y+h]];
  stroke(pts,P.dark,3);stroke(pts,P.dust,1.3);stroke([[x+w*.25,y+h*.3],[x+w*.15,y+h*.8],[x+w*.2,y+h]],P.mid,1);
 }
 // Natural ground cover: moss clumps, silt, loose slate and leaf litter.
 if(a<=3){
  for(let i=0;i<(authoredOutdoor?5:14)*q;i++){
    const x=rnd(i,1)*128,y=rnd(i,2)*128,w=5+rnd(i,3)*18,h=2+rnd(i,4)*10,n=rnd(i,5);
    if(path(x,y))continue;
    if(a===0||a===3){
     if(n<.37){for(let j=0;j<(q===1?2:4);j++){const xx=x+(rnd(i,j+20)-.5)*w,yy=y+(rnd(i,j+31)-.5)*h;ellipse(xx,yy,2+rnd(i,j+42)*5,1+rnd(i,j+50)*2.5,j%2?P.moss:P.mid);if(q>1)r(xx-1,yy-1,2,1,P.light);}}
     else if(n<.55){root(x,y,w,h,i);}
     else if(n<.78)rock(x,y,w*.55,h,n);
     else if(n<.89)puddle(x,y,w*.6,h*.5,i);
     else stroke([[x,y],[x+5,y-2],[x+7,y-1]],P.dust,1.2);
    }else if(a===1){
     if(n<.55)rock(x,y,w,h,n);
     else if(n<.78){stroke([[x-w*.4,y],[x,y-3],[x+w*.4,y+1],[x+w*.6,y+4]],P.dark,2);stroke([[x-w*.4,y-1],[x,y-4],[x+w*.4,y]],P.light,.8);}
     else if(n<.88)puddle(x,y,w*.65,h*.5,i);
     else {stroke([[x,y],[x+4,y-5],[x+9,y-4]],P.accent,1);if(q>2)r(x+4,y-5,1,1,P.edge);}
    }else{
     if(n<.45)rock(x,y,w*.65,h*.8,n);
     else if(n<.71){stroke([[x,y],[x+w*.3,y-2],[x+w*.5,y+4],[x+w,y+2]],P.dark,1);stroke([[x+w*.3,y-2],[x+w*.45,y-7]],P.mid,.9);}
     else if(n<.89)puddle(x,y,w*.7,h*.5,i);
     else {poly([[x,y],[x+10,y-4],[x+16,y-2],[x+5,y+4]],P.dust);stroke([[x+2,y],[x+11,y-3]],P.edge,.7);}
    }
  }
  // Seamless winding road edges, compacted ruts and irregular cobbles.
  // Terrain is projected ground decoration; true traversable bridges still use LocationGeometry.
  if(density>1){
   // Art-only continuous road strips at native double resolution. World
   // center and base width still come from the original terrain functions.
   const road=[];for(let x=-1;x<=SIZE+1;x++){
    let mid=roadCenter(ox+x,a),period=a===1?350:420;mid+=Math.round((oy+64-mid)/period)*period;mid-=oy;
    const w=roadWidth+(noise(ox+x,oy,18,a+11)-.5)*8;road.push({x,mid,w});
   }
   const strip=(lo,hi,col)=>poly(road.map(v=>[v.x,lo(v)]).concat(road.slice().reverse().map(v=>[v.x,hi(v)])),col);
   const roadTone=(col,alpha)=>authoredOutdoor?col+alpha:col;
   strip(v=>v.mid-v.w-3,v=>v.mid+v.w+3,roadTone(P.roadD,"B0"));strip(v=>v.mid-v.w,v=>v.mid+v.w,roadTone(P.road,"95"));
   strip(v=>v.mid-v.w,v=>v.mid-v.w+1,roadTone(P.roadL,"85"));strip(v=>v.mid+v.w-2,v=>v.mid+v.w,roadTone(P.roadD,"A0"));
   if(a===0||a===2||a===3){strip(v=>v.mid-6,v=>v.mid-5,roadTone(P.roadD,"80"));strip(v=>v.mid+5,v=>v.mid+6,roadTone(P.roadD,"80"));}
  }else for(let x=0;x<SIZE;x+=2){
    let mid=roadCenter(ox+x,a),period=a===1?350:420;mid+=Math.round((oy+64-mid)/period)*period;mid-=oy;
    const w=roadWidth+Math.round((noise(ox+x,oy,18,a+11)-.5)*8);
    if(mid<-w-4||mid>SIZE+w+4)continue;
    r(x,mid-w-3,2,w*2+6,P.roadD);r(x,mid-w,2,w*2,P.road);
    r(x,mid-w,2,1,P.roadL);r(x,mid+w-2,2,2,P.roadD);
    if(a===0||a===2||a===3){r(x,mid-6,2,1,P.roadD);r(x,mid+5,2,1,P.roadD);}
  }
  for(let i=0;i<(authoredOutdoor?7:20)*q;i++){
    const x=rnd(i,62)*128,y=rnd(i,63)*128;if(!path(x,y))continue;
    const n=rnd(i,64),rr=roadDist(x,y);if(rr>roadWidth-3)continue;
    if(a===2&&n>.3)rock(x,y,5+n*5,3+n*2,n);
    else if(a===1&&n>.5)rock(x,y,4+n*4,2+n*2,n);
    else if(a===3&&n>.42)stroke([[x,y],[x+4,y+.5],[x+7,y-.5]],P.roadL,.75);
    else r(x,y,2+Math.floor(n*4),1,n>.52?P.roadL:P.roadD);
  }
 }else if(authoredFloor){
  // Sparse little loose fragments are still original ground decorations.
  // The detailed stone and engravings are in the authored texture, so do
  // not pile the old repetitive flecks on top of it.
  for(let i=0;i<4*q;i++){const x=rnd(i,81)*128,y=rnd(i,82)*128,n=rnd(i,83);if(n>.78)rock(x,y,3+n*5,2+n*2,n);else if(n>.50)stroke([[x,y],[x+2.5,y-1.5],[x+4.5,y+.2]],rgba(P.base,-5),.6);}
 }else{
  // Architectural floors with biome-specific stone types, alternating
  // masonry, individual beveled tiles and interrupted inlay/engraving.
  const tw=a===4?30:a===5?38:a===6?46:37,th=a===4?18:a===5?30:a===6?25:32;
  for(let wy=Math.floor((oy-th)/th)*th;wy<oy+SIZE;wy+=th){
   const row=Math.floor(wy/th),shift=(a===4||a===6)?((row%2+2)%2)*tw/2:0;
   for(let wx=Math.floor((ox-shift-tw)/tw)*tw+shift;wx<ox+SIZE;wx+=tw){
    const x=wx-ox,y=wy-oy,f=seed(wx,wy,a+15),j=seed(wx,wy,a+61),n=(f-.5)*18+(noise(wx,wy,110,a+2)-.5)*8,w=tw-1,h=th-1;
    const pts=[[x+1,y+1],[x+w-1,y],[x+w,y+h-2],[x+w-4-j*3,y+h],[x+1,y+h-1]];
    poly(pts,rgba(P.base,n));stroke([[x+1,y+h-1],[x+1,y+1],[x+w-1,y]],P.edge,.65);
    stroke([[x+3,y+h],[x+w-3,y+h],[x+w,y+h-2]],P.dark,1.1);
    // Mottled abrasions, veins and chipping.
    if(q>1){stroke([[x+4,y+4],[x+w*.34,y+3+j*3],[x+w*.55,y+9],[x+w*.8,y+5]],P.mid,.8);
      if(f>.3)stroke([[x+w-4,y+h-3],[x+w*.7,y+h-6],[x+w*.6,y+h-12]],P.dark,.8);}
    if(a===4){
     if(f>.35){stroke([[x+3,y+h*.38],[x+w*.7,y+h*.36]],P.light,.65);r(x+w*.58,y+h*.7,3,1,P.dust);}
     if(j>.8){stroke([[x+4,y+1],[x+8,y+5],[x+5,y+10]],P.dark,1.2);r(x+8,y+5,1,1,P.accent);}
    }else if(a===5){
     const xc=x+w/2,yc=y+h/2;
     if((row+Math.floor(wx/tw))%3===0){stroke([[xc,y+4],[x+w-5,yc],[xc,y+h-4],[x+5,yc],[xc,y+4]],P.light,.85);stroke([[xc,y+7],[x+w-9,yc],[xc,y+h-7],[x+9,yc],[xc,y+7]],P.mid,.6);r(xc-1,yc-1,3,3,P.accent);}
     else {stroke([[x+3,y+h*.3],[x+w*.5,y+h*.43],[x+w-3,y+h*.7]],P.light,.75);if(f>.7)stroke([[x+1,y+1],[x+w-2,y+h-1]],P.mid,.8);}
    }else if(a===6){
     if(j>.25){stroke([[x+5,y+5],[x+w-5,y+5],[x+w-5,y+h-5],[x+5,y+h-5],[x+5,y+5]],P.mid,1);
      const xx=x+w*.34;for(let k=0;k<3;k++)stroke([[xx+k*7,y+9],[xx+k*7+3,y+12],[xx+k*7,y+h-8]],P.dust,.6);}
    }else{
     const crack=[[x+1,y+h*.2],[x+w*.28,y+h*.46],[x+w*.55,y+h*.34],[x+w*.7,y+h*.8],[x+w-2,y+h*.68]];
     if(f>.31){stroke(crack,P.dark,2.1);if(j>.65)stroke(crack,P.glint,.65);else stroke([crack[1],[x+w*.4,y+h*.8]],P.dark,1);}
    }
   }
  }
  for(let i=0;i<12*q;i++){const x=rnd(i,81)*128,y=rnd(i,82)*128,n=rnd(i,83);if(n>.6)rock(x,y,3+n*9,2+n*4,n);else stroke([[x,y],[x+3,y-2],[x+5,y+.2]],P.dust,.6);}
 }
 // Sparse material-specific grain, subtle fern blades, soot or flakes.
 // Never create a large solid-looking prop on walkable terrain.
 for(let i=0;i<(authoredFloor||authoredOutdoor?8:30)*q;i++){
   const x=rnd(i,92)*128,y=rnd(i,93)*128,n=rnd(i,94);
   if(a===0||a===3){
    if(n<.27&&!path(x,y)){stroke([[x,y+3],[x-3,y-2],[x,y],[x+3,y-4]],P.accent,.7);}
    else r(x,y,1+(n>.65?1:0),1,n>.5?P.moss:P.dust);
   }else if(a===1){r(x,y,2,1,n>.86?P.accent:P.dark);if(n>.9&&q>1)r(x+1,y-1,1,1,P.edge);}
   else if(a===2){r(x,y,2,1,n>.65?P.roadL:P.dark);}
   else {r(x,y,n>.6?3:1,1,n>.87?P.accent:n>.4?P.mid:P.dark);}
 }
 // Small thematic debris is baked into the ground, below actors. Size
 // stays below the hero's collision radius and never implies a solid wall.
 for(let i=0;i<(authoredFloor?2:q===1?1:q===2?2:3);i++){
  const x=12+rnd(i,133)*104,y=12+rnd(i,134)*104,n=rnd(i,135);
  if(path(x,y))continue;
  if(a===0){
   if(n<.5){for(let j=0;j<4;j++)stroke([[x,y],[x+(j-2)*3,y-1-Math.abs(j-2)*2],[x+(j-2)*4,y-6]],j%2?P.moss:P.accent,.8);}
   else {poly([[x-4,y],[x,y-2],[x+5,y+1],[x+2,y+4]],P.dust);stroke([[x-2,y],[x+2,y+2]],P.roadD,.7);}
  }else if(a===1){
   poly([[x-4,y+2],[x,y-5],[x+3,y-2],[x+4,y+2]],P.dark);poly([[x-3,y+1],[x,y-4],[x+1,y+1]],P.glint);stroke([[x,y-4],[x+2,y]],P.accent,.65);
  }else if(a===2){
   poly([[x-5,y+2],[x+4,y-4],[x+8,y-2],[x-3,y+4]],P.dark);poly([[x-4,y+1],[x+3,y-3],[x+7,y-2],[x-3,y+3]],P.dust);stroke([[x-1,y],[x+5,y-2]],P.edge,.7);
   if(n>.6)ellipse(x-4,y+4,3.8,1.9,P.water);
  }else if(a===3){
   for(let j=0;j<6;j++){const v=x+(j-3)*2.1,h=3+rnd(i,j+151)*5;stroke([[v,y+2],[v+1,y-h],[v+3,y-h-1]],P.accent,.7);if(j%2===0)ellipse(v+3,y-h-1,.8,1.8,P.dust);}
  }else if(a===4){
   // Weathered fragments of once-fortified ironwork, never obstacles.
   if(n<.5){poly([[x-5,y+2],[x-3,y-4],[x+4,y-3],[x+7,y+1],[x+2,y+5]],P.dark);poly([[x-3,y+1],[x-2,y-2],[x+3,y-2],[x+5,y+1],[x+1,y+3]],P.mid);stroke([[x-2,y-2],[x+3,y-2]],P.edge,.8);}
   else {stroke([[x-5,y+3],[x+6,y-3]],P.dark,2);stroke([[x-4,y+2],[x+4,y-2]],P.dust,1);poly([[x+2,y-4],[x+8,y-4],[x+7,y+1]],P.stone);}
  }else if(a===5){
   // Small fallen shard of a stained glass mosaic.
   poly([[x-5,y+2],[x-2,y-4],[x+5,y-3],[x+4,y+4]],P.dark);poly([[x-3,y+1],[x-1,y-3],[x+4,y-1]],P.glint);poly([[x-2,y+1],[x+4,y-1],[x+3,y+4]],P.accent);
  }else if(a===6){
   stroke([[x-5,y+2],[x+6,y-2]],P.dark,3.1);stroke([[x-5,y+1],[x+5,y-3]],P.dust,1.6);ellipse(x-5,y+1,1.5,1.7,P.light);ellipse(x+5,y-3,1.5,1.5,P.light);
  }else{
   poly([[x-4,y+2],[x-1,y-6],[x+5,y-1],[x+4,y+4]],P.dark);poly([[x-3,y+1],[x-1,y-5],[x+2,y]],P.glint);stroke([[x-1,y-5],[x+1,y]],P.edge,.85);
  }
 }
 return tile;
}
function getChunk(x,y,area,quality,viewportNeed=0){
 const key=x+":"+y+":"+area+":"+quality;
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
 const tile=createChunk(x,y,area,quality);cache.set(key,tile);
 // Mobile retains 54–90 tiles; wide desktop viewports retain enough for a
 // whole frame, avoiding perpetual eviction of visible chunks.
 const limit=quality==="high"?Math.max(54,Math.min(110,viewportNeed+16)):Math.max(quality==="low"?54:72,Math.min(230,viewportNeed+16));
 while(cache.size>limit)cache.delete(cache.keys().next().value);
 return tile;
}
function drawTerrain(){
 const quality=window.gameSettings?.graphics||"high",area=typeof map==="number"?map:0;
 const left=Math.floor((p.x-W/2)/SIZE),right=Math.floor((p.x+W/2)/SIZE),top=Math.floor((p.y*.72-H/2)/SIZE),bottom=Math.floor((p.y*.72+H/2)/SIZE);
 const need=(right-left+1)*(bottom-top+1);
 c.save();c.imageSmoothingEnabled=quality!=="low";
 let cold=0;
 for(let x=left;x<=right;x++)for(let y=top;y<=bottom;y++){
  if(!cache.has(x+":"+y+":"+area+":"+quality))cold++;
  const tile=getChunk(x,y,area,quality,need);const dx=Math.round(W/2+x*SIZE-p.x),dy=Math.round(H/2+y*SIZE-p.y*.72);if(quality==="high")c.drawImage(tile,dx,dy,SIZE,SIZE);else c.drawImage(tile,dx,dy);
 }
 c.restore();
 // Scroll-ahead atlas: one imminent tile every third frame. A moving
 // player never synchronously bakes an entire new column if it can be
 // prewarmed over the preceding few dozen frames. No timers/extra loops.
 const x=p.x,y=p.y*.72,previous=lastCamera;lastCamera={x,y,area,quality};
 renderSerial++;
 if(cold||renderSerial%3!==0||!previous||previous.area!==area||previous.quality!==quality)return;
 const dx=x-previous.x,dy=y-previous.y;if(Math.abs(dx)+Math.abs(dy)<.05||Math.abs(dx)+Math.abs(dy)>150)return;
 const candidates=[];
 if(dx>.025&&(right+1)*SIZE-(x+W/2)<82)for(let j=top;j<=bottom;j++)candidates.push([right+1,j]);
 else if(dx<-.025&&(x-W/2)-left*SIZE<82)for(let j=top;j<=bottom;j++)candidates.push([left-1,j]);
 if(dy>.025&&(bottom+1)*SIZE-(y+H/2)<82)for(let j=left;j<=right;j++)candidates.push([j,bottom+1]);
 else if(dy<-.025&&(y-H/2)-top*SIZE<82)for(let j=left;j<=right;j++)candidates.push([j,top-1]);
 if(candidates.length){
  const wanted=candidates.find(([a,b])=>!cache.has(a+":"+b+":"+area+":"+quality));if(wanted)getChunk(wanted[0],wanted[1],area,quality,need);
 }
}
// Only idle menu work: prepare one visible tile at a time around the
// exact native spawn. No movement, RNG, render, or simulation mutation.
window.terrainWarmJobs=(area)=>{
 const quality=window.gameSettings?.graphics;
 if(quality!=="high"||!BIOMES[area]||!Number.isFinite(W)||!Number.isFinite(H)||typeof LocationGeometry==="undefined")return [];
 const spawn=LocationGeometry.free(area,0,0,12),x=spawn.x,y=spawn.y*.72;
 const left=Math.floor((x-W/2)/SIZE),right=Math.floor((x+W/2)/SIZE),top=Math.floor((y-H/2)/SIZE),bottom=Math.floor((y+H/2)/SIZE),need=(right-left+1)*(bottom-top+1),jobs=[];
 for(let cx=left;cx<=right;cx++)for(let cy=top;cy<=bottom;cy++)jobs.push(()=>getChunk(cx,cy,area,quality,need));
 return jobs;
};
window.drawTerrain=drawTerrain;
window.clearTerrainCache=()=>{cache.clear();lastCamera=null;renderSerial=0;};
window.terrainLoaded=true;
console.log("GRIMBORN — NOCTURNE TERRAIN LOADED");
})();
