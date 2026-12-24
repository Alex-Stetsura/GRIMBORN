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
// Production Gothic forest plate. Keep it separate from other biomes; loading
// is asynchronous, and the original renderer remains an immediate fallback.
const forestArt={ground:null,props:null,"props-depth":null,"ground-depth":null,"bridge-ew":null,"ground-wild":null,"props-wild":null,"ground-regions":null,"props-regions":null,"bridge-stone":null,"ravine-stream":null};
window.ForestBitmapArt=forestArt;
if(typeof Image==="function"){
 for(const name of ["ground","props","props-depth","ground-depth","bridge-ew","ground-wild","props-wild","ground-regions","props-regions","bridge-stone","ravine-stream"]){
  const img=new Image();
  img.onload=()=>{forestArt[name]=img;if(name.startsWith("ground"))window.clearTerrainCache?.();};
  img.src="assets/realforest/"+name+".webp";
 }
}
// The second biome has its own raster atlas. It is preloaded without
// blocking the existing fallback, and only its own ready state is used.
const caveArt={ground:null,props:null};
window.CaveBitmapArt=caveArt;
if(typeof Image==="function"){
 for(const name of ["ground","props"]){
  const img=new Image();
  img.onload=()=>{caveArt[name]=img;if(name==="ground")window.clearTerrainCache?.();};
  img.src="assets/realcave/"+name+".webp";
 }
}
// A single world-space blend field governs every sample, including tile
// boundaries. 8px lattice points align across positive and negative chunks.
const smooth01=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
// A repeating deterministic regional field, evaluated only in world units.
// The four broad districts interleave across the infinite original forest:
// ancient wood around the real spawn, east ruins, southern cemetery,
// western ravine. Soft bands are 500+ world units wide, never square tiles.
const REGION_NAMES=Object.freeze(["Древний лес","Готические руины","Старое кладбище","Скалистый овраг"]);
const REGION_CENTRES=Object.freeze([[0,0],[2150,-1050],[750,2450],[-2150,650]].map(Object.freeze));
const REGION_PERIOD=6400,REGION_BLEND=560;
function regionDistance(x,y,i){
 const q=REGION_CENTRES[i],dx=x-q[0],dy=y-q[1];
 return Math.hypot(dx-Math.round(dx/REGION_PERIOD)*REGION_PERIOD,dy-Math.round(dy/REGION_PERIOD)*REGION_PERIOD);
}
function regionWarp(x,y){
 return [(noise(x,y,920,173)-.5)*310,(noise(x,y,830,174)-.5)*310];
}
function forestRegionWeights(x,y){
 const warp=regionWarp(x,y);x+=warp[0];y+=warp[1];
 const d=REGION_CENTRES.map((_,i)=>regionDistance(x,y,i)),min=Math.min(...d);
 const weights=d.map(v=>smooth01(1-(v-min)/REGION_BLEND)),total=weights.reduce((a,b)=>a+b,0);
 return weights.map(w=>w/total);
}
function forestRegionId(x,y){
 const warp=regionWarp(x,y);x+=warp[0];y+=warp[1];let id=0,best=Infinity;
 for(let i=0;i<4;i++){const d=regionDistance(x,y,i);if(d<best){best=d;id=i;}}
 return id;
}
window.ForestRegions=Object.freeze({id:forestRegionId,weights:forestRegionWeights,names:REGION_NAMES,centres:REGION_CENTRES,period:REGION_PERIOD});
function forestBlendWeight(id,x,y){
 if(id===2||id===3){
  const [period,salt,threshold]=id===2?[252,31,.38]:[216,61,.44];
  const field=noise(x,y,period,salt)*.82+noise(x,y,59,salt+2)*.18;
  return smooth01((field-threshold)/.36)*(id===2?.86:.80);
 }
 const edge=(noise(x,y,64,87)-.5)*12,dist=Math.abs(roadOffset(x,y,0))-edge;
 // Soft outer worn stone transition, plus a clearly readable central
 // cobblestone route without any hard stencil boundaries.
 return id===4?smooth01((68-dist)/32)*.65:smooth01((40-dist)/23)*.90;
}
let forestBlendCanvas=null,forestMaskCanvas=null;
function forestPlate(g,cx,cy){
 const depth=window.gameSettings?.worldStyle!=="painted"&&forestArt["ground-depth"]?.width;
 const im=depth?forestArt["ground-depth"]:forestArt.ground;if(!im||!im.width)return false;
 const wild=depth&&forestArt["ground-wild"]?.width?forestArt["ground-wild"]:null;
 const regional=depth&&forestArt["ground-regions"]?.width?forestArt["ground-regions"]:null;
 const ox=cx*SIZE,oy=cy*SIZE,cell=im.width/2;
 // Atlas contains 4 seamlessly prepared materials. Blit at a consistent
 // world scale with wrap; no per-frame filters or procedural pixel painting.
 function layer(id,alpha=1,texture=im,target=g){
  const cell=texture.width/2,sx=(id%2)*cell,sy=Math.floor(id/2)*cell;
  const g=target;
  const px=texture===regional?[236,250,230,260][id]:texture===wild?(id===3?178:id===2?218:id===1?250:260):320,py=texture===regional||texture===wild?Math.round(px*.79):(id===1?238:276);
  g.globalAlpha=alpha;g.imageSmoothingEnabled=true;
  const startX=Math.floor(ox/px),startY=Math.floor(oy/py);
  for(let j=startY;j*py<oy+SIZE;j++)for(let i=startX;i*px<ox+SIZE;i++){
   const fx=Math.abs(i%2),fy=Math.abs(j%2);
   g.save();g.translate(i*px-ox+fx*px,j*py-oy+fy*py);g.scale(fx?-1:1,fy?-1:1);
   g.drawImage(texture,sx,sy,cell,cell,0,0,px,py);g.restore();
  }
  g.globalAlpha=1;
 }
 layer(0);
 if(wild){
  // Every regional material and road edge follows the same world lattice.
  // Bake only visible chunks. The base atlas switches cleanly in sector
  // interiors; only transitional chunks need multiple texture composites.
  layer(0,1,wild);
  forestBlendCanvas ||= document.createElement("canvas");
  forestMaskCanvas ||= document.createElement("canvas");
  if(forestBlendCanvas.width!==SIZE){forestBlendCanvas.width=forestBlendCanvas.height=SIZE;}
  if(forestMaskCanvas.width!==17){forestMaskCanvas.width=forestMaskCanvas.height=17;}
  const bg=forestBlendCanvas.getContext("2d"),mg=forestMaskCanvas.getContext("2d");
  let pixels;try{pixels=mg.createImageData?.(17,17)}catch{}
  if(pixels?.data){
   function masked(id,texture,alphaAt){
    let any=false,all=true;
    for(let j=0;j<17;j++)for(let i=0;i<17;i++){
     const a=Math.round(Math.max(0,Math.min(1,alphaAt(i,j)))*255),k=(j*17+i)*4;
     pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=255;pixels.data[k+3]=a;any=any||a!==0;all=all&&a===255;
    }
    if(!any)return;
    if(all){layer(id,1,texture,g);return;}
    bg.clearRect(0,0,SIZE,SIZE);bg.globalCompositeOperation="source-over";layer(id,1,texture,bg);
    mg.putImageData(pixels,0,0);bg.globalCompositeOperation="destination-in";bg.imageSmoothingEnabled=true;
    bg.drawImage(forestMaskCanvas,-4,-4,SIZE+8,SIZE+8);bg.globalCompositeOperation="source-over";
    g.drawImage(forestBlendCanvas,0,0,SIZE,SIZE);
   }
   if(regional){
    // A region transition is several times wider than a 128px chunk.
    // Probe centre and all four corners first; only boundary chunks need
    // the complete mask lattice. No expensive weight loop in stable interiors.
    const probes=[[0,0],[SIZE,0],[0,SIZE],[SIZE,SIZE],[SIZE/2,SIZE/2]].map(([x,y])=>forestRegionWeights(ox+x,(oy+y)/.72));
    const first=probes[0].findIndex(v=>v>.999);
    if(first>=0&&probes.every(v=>v[first]>.999)){layer(first,1,regional);}
    else{
     const samples=[];
     for(let j=0;j<17;j++)for(let i=0;i<17;i++)samples.push(forestRegionWeights(ox+i*8,(oy+j*8)/.72));
     // Exact normalized alpha-over mixing, not rectangular district tiles.
     layer(0,1,regional);
     for(let id=1;id<4;id++)masked(id,regional,(i,j)=>{
      const sample=samples[j*17+i],sum=sample.slice(0,id+1).reduce((a,b)=>a+b,0);
      return sum>0?sample[id]/sum:0;
     });
    }
    // Preserve local variation without washing the four landscape themes
    // into the same all-over floor. Existing meandering road is retained.
    masked(2,wild,(i,j)=>forestBlendWeight(2,ox+i*8,oy+j*8)*.21);
    masked(3,wild,(i,j)=>forestBlendWeight(3,ox+i*8,oy+j*8)*.16);
    masked(3,im,(i,j)=>forestBlendWeight(4,ox+i*8,oy+j*8)*.68);
    masked(1,wild,(i,j)=>forestBlendWeight(1,ox+i*8,oy+j*8)*.82);
   }else{
    for(const [id,texture,weightId] of [[2,wild,2],[3,wild,3],[3,im,4],[1,wild,1]])masked(id,texture,(i,j)=>forestBlendWeight(weightId,ox+i*8,oy+j*8));
   }
   return true;
  }
 }
 // Broad worn road, in world coordinates. Clip to a coherent path and retain
 // natural soft edge by an intermediate transition material.
 function road(width,id,alpha){
  g.save();g.beginPath();for(let x=-8;x<=136;x+=8){
   const wx=ox+x,center=roadCenter(wx,0),dy=center+Math.round((oy+64-center)/420)*420-oy;
   const taper=wild?(noise(wx,Math.round((oy+dy)/32)*32,46,87)-.5)*15:0;
   x===-8?g.moveTo(x,dy-width-taper):g.lineTo(x,dy-width-taper);
  }
  for(let x=136;x>=-8;x-=8){
   const wx=ox+x,center=roadCenter(wx,0),dy=center+Math.round((oy+64-center)/420)*420-oy;
   const taper=wild?(noise(wx,Math.round((oy+dy)/32)*32,53,88)-.5)*15:0;g.lineTo(x,dy+width+taper);
  }
  g.closePath();g.clip();layer(id,alpha,wild&&id===1?wild:im);g.restore();
 }
 if(depth){road(40,3,.77);road(23,1,.89);}else{road(64,3,.60);road(42,1,.76);}
 return true;
}
// Cave rock variation is defined in global projected coordinates. Damp
// rock, slate ribs and paths blend softly at 8-unit samples, aligned
// across both positive and negative chunks.
function caveBlendWeight(id,x,y){
 if(id===2||id===3){
  const period=id===2?190:270,salt=id===2?192:219;
  const field=noise(x,y,period,salt)*.77+noise(x,y,47,salt+2)*.23;
  return smooth01((field-(id===2?.41:.36))/.34)*(id===2?.70:.86);
 }
 // The actual cave gap is an opening centred at x=400+800n. Keep this
 // walking strip legible, regardless of scenery and without collision.
 const nx=x-400,center=nx-Math.round(nx/800)*800;
 const yLocal=((y%576)+576)%576;
 const bend=Math.sin((yLocal-265)*Math.PI*2/576)*17,dist=Math.abs(center-bend);
 return smooth01((82-dist)/43)*.84;
}
let caveBlendCanvas=null,caveMaskCanvas=null;
function cavePlate(g,cx,cy){
 const im=caveArt.ground;if(!im?.width||window.gameSettings?.worldStyle==="painted")return false;
 const ox=cx*SIZE,oy=cy*SIZE,cell=im.width/2;
 function layer(target,id){
  const px=[236,225,182,242][id],py=Math.round(px*.79),sx=(id%2)*cell,sy=Math.floor(id/2)*cell;
  target.imageSmoothingEnabled=true;
  const i0=Math.floor(ox/px),j0=Math.floor(oy/py);
  for(let j=j0;j*py<oy+SIZE;j++)for(let i=i0;i*px<ox+SIZE;i++){
   const fx=Math.abs(i%2),fy=Math.abs(j%2);
   target.save();target.translate(i*px-ox+fx*px,j*py-oy+fy*py);target.scale(fx?-1:1,fy?-1:1);
   target.drawImage(im,sx,sy,cell,cell,0,0,px,py);target.restore();
  }
 }
 layer(g,0);
 caveBlendCanvas ||= document.createElement("canvas");
 caveMaskCanvas ||= document.createElement("canvas");
 if(caveBlendCanvas.width!==SIZE)caveBlendCanvas.width=caveBlendCanvas.height=SIZE;
 if(caveMaskCanvas.width!==17)caveMaskCanvas.width=caveMaskCanvas.height=17;
 const bg=caveBlendCanvas.getContext("2d"),mg=caveMaskCanvas.getContext("2d");
 let pixels;try{pixels=mg.createImageData?.(17,17)}catch{}
 if(pixels?.data)for(const id of [3,2,1]){
  bg.clearRect(0,0,SIZE,SIZE);bg.globalCompositeOperation="source-over";layer(bg,id);
  for(let j=0;j<17;j++)for(let i=0;i<17;i++){
   const k=(j*17+i)*4;
   pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=255;
   pixels.data[k+3]=Math.round(caveBlendWeight(id,ox+i*8,oy+j*8)*255);
  }
  mg.putImageData(pixels,0,0);bg.globalCompositeOperation="destination-in";bg.imageSmoothingEnabled=true;
  bg.drawImage(caveMaskCanvas,-4,-4,SIZE+8,SIZE+8);bg.globalCompositeOperation="source-over";
  g.drawImage(caveBlendCanvas,0,0,SIZE,SIZE);
 }
 return true;
}
function createChunk(cx,cy,area,quality){
 const tile=document.createElement("canvas");
 // Real texture chunks use 2× texels on high; 1× fallback conserves memory.
 const density=terrainDensityKey(area,quality)==="2"?2:1;
 tile.width=tile.height=SIZE*density;
 const g=tile.getContext("2d");g.imageSmoothingEnabled=false;
 if(density>1)g.scale(density,density);
 if(area===1&&cavePlate(g,cx,cy))return tile;
 if(area===0&&forestPlate(g,cx,cy)){
  // Hybrid atlas already contains physically shaded relief. Add a few low-profile
  // coherent foreground chips, rather than baking a second fully procedural
  // terrain layer underneath an almost opaque texture. Keep cold tile cost small.
  if(window.gameSettings?.worldStyle!=="painted"&&forestArt["ground-depth"]?.width&&!forestArt["ground-wild"]?.width){
   for(let i=0;i<(quality==="low"?3:6);i++){
    const x=seed(cx*17+i,cy,147)*SIZE,y=seed(cx,cy*19+i,149)*SIZE;
    if(Math.abs(roadOffset(cx*SIZE+x,cy*SIZE+y,0))<28)continue;
    const ww=1.5+seed(cx+i,cy,151)*2.5;
    g.fillStyle="#141b16a0";g.beginPath();g.ellipse(x+1,y+1,ww+1,ww*.45,0,0,Math.PI*2);g.fill();
    g.fillStyle="#686b5060";g.beginPath();g.ellipse(x,y-1,ww,ww*.35,-.3,0,Math.PI*2);g.fill();
   }
  }
  return tile;
 }
 const a=BIOMES[area]?area:0,P=BIOMES[a],ox=cx*SIZE,oy=cy*SIZE,q=quality==="low"?1:quality==="medium"?2:3;
 const r=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.max(1,Math.floor(w)),Math.max(1,Math.floor(h)));};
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
 r(0,0,SIZE,SIZE,rgba(P.base,0));
 const step=q===1?8:q===2?8:4,shade=Array.from({length:65},(_,i)=>P.base.map((v,k)=>Math.round(Math.max(0,Math.min(255,v+(i-32)*(k===2?.86:1))))));
 // Bake the smooth ground tint with one upload, rather than a thousand
 // costly canvas style changes. The tiny VM command canvas exercises the
 // same deterministic fallback where ImageData isn't implemented.
 let pixels;try{pixels=g.createImageData?.(SIZE,SIZE);}catch{}
 const hasPixels=!!pixels?.data;
 for(let y=0;y<SIZE;y+=step)for(let x=0;x<SIZE;x+=step){
  const wx=ox+x,wy=oy+y,n=(noise(wx,wy,73,a+9)-.5)*22+(noise(wx,wy,23,a+89)-.5)*15+(seed(wx/step,wy/step,a+28)-.5)*5;
  const col=shade[Math.max(0,Math.min(64,Math.round(n)+32))];
  if(hasPixels){for(let j=y;j<y+step;j++){let off=(j*SIZE+x)*4;for(let i=0;i<step;i++){pixels.data[off++]=col[0];pixels.data[off++]=col[1];pixels.data[off++]=col[2];pixels.data[off++]=255;}}}
  else r(x,y,step,step,"rgb("+col.join(",")+")");
 }
 if(hasPixels){if(density===1)g.putImageData(pixels,0,0);else {const raw=document.createElement("canvas");raw.width=raw.height=SIZE;raw.getContext("2d").putImageData(pixels,0,0);g.drawImage(raw,0,0,SIZE,SIZE);}}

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
  for(let i=0;i<14*q;i++){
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
  for(let x=0;x<SIZE;x+=2){
    let mid=roadCenter(ox+x,a),period=a===1?350:420;mid+=Math.round((oy+64-mid)/period)*period;mid-=oy;
    const w=roadWidth+Math.round((noise(ox+x,oy,18,a+11)-.5)*8);
    if(mid<-w-4||mid>SIZE+w+4)continue;
    r(x,mid-w-3,2,w*2+6,P.roadD);r(x,mid-w,2,w*2,P.road);
    r(x,mid-w,2,1,P.roadL);r(x,mid+w-2,2,2,P.roadD);
    if(a===0||a===2||a===3){r(x,mid-6,2,1,P.roadD);r(x,mid+5,2,1,P.roadD);}
  }
  for(let i=0;i<20*q;i++){
    const x=rnd(i,62)*128,y=rnd(i,63)*128;if(!path(x,y))continue;
    const n=rnd(i,64),rr=roadDist(x,y);if(rr>roadWidth-3)continue;
    if(a===2&&n>.3)rock(x,y,5+n*5,3+n*2,n);
    else if(a===1&&n>.5)rock(x,y,4+n*4,2+n*2,n);
    else if(a===3&&n>.42)stroke([[x,y],[x+4,y+.5],[x+7,y-.5]],P.roadL,.75);
    else r(x,y,2+Math.floor(n*4),1,n>.52?P.roadL:P.roadD);
  }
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
 for(let i=0;i<30*q;i++){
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
 for(let i=0;i<(q===1?1:q===2?2:3);i++){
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
function terrainDensityKey(area,quality){
 const raster=area===0&&forestArt.ground?.width||area===1&&caveArt.ground?.width&&window.gameSettings?.worldStyle!=="painted";
 return raster&&quality==="high"&&typeof artDensity==="number"&&artDensity>1.01?"2":"1";
}
function getChunk(x,y,area,quality,viewportNeed=0){
 const key=x+":"+y+":"+area+":"+quality+":"+terrainDensityKey(area,quality);
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit;}
 const tile=createChunk(x,y,area,quality);cache.set(key,tile);
 // Mobile retains 54–90 tiles; wide desktop viewports retain enough for a
 // whole frame, avoiding perpetual eviction of visible chunks.
 const full=terrainDensityKey(area,quality)==="2";const limit=full?Math.max(28,Math.min(96,viewportNeed+10)):Math.max(quality==="low"?54:quality==="medium"?72:90,Math.min(230,viewportNeed+16));
 while(cache.size>limit)cache.delete(cache.keys().next().value);
 return tile;
}
function drawTerrain(){
 const quality=window.gameSettings?.graphics||"high",area=typeof map==="number"?map:0;
 const left=Math.floor((p.x-W/2)/SIZE),right=Math.floor((p.x+W/2)/SIZE),top=Math.floor((p.y*.72-H/2)/SIZE),bottom=Math.floor((p.y*.72+H/2)/SIZE);
 const need=(right-left+1)*(bottom-top+1);
 c.save();c.imageSmoothingEnabled=terrainDensityKey(area,quality)==="2";
 let cold=0;
 for(let x=left;x<=right;x++)for(let y=top;y<=bottom;y++){
  if(!cache.has(x+":"+y+":"+area+":"+quality+":"+terrainDensityKey(area,quality)))cold++;
  const tile=getChunk(x,y,area,quality,need);c.drawImage(tile,Math.round(W/2+x*SIZE-p.x),Math.round(H/2+y*SIZE-p.y*.72),SIZE,SIZE);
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
  const wanted=candidates.find(([a,b])=>!cache.has(a+":"+b+":"+area+":"+quality+":"+terrainDensityKey(area,quality)));if(wanted)getChunk(wanted[0],wanted[1],area,quality,need);
 }
}
window.drawTerrain=drawTerrain;
window.setWorldArtStyle=style=>{if(!["depth","painted"].includes(style))return false;window.gameSettings.worldStyle=style;window.clearTerrainCache();return true;};
window.clearTerrainCache=()=>{cache.clear();lastCamera=null;renderSerial=0;};
window.terrainLoaded=true;
console.log("GRIMBORN — NOCTURNE TERRAIN LOADED");
})();
