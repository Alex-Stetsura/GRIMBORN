// GRIMBORN | NOCTURNE LANDMARK ATLAS
// Pure render-only landmarks. Collision footprints are untouched, all visual
// bounds come from the original immutable LocationGeometry records.
// Each static prop is painted once into a bounded atlas; only water, candles,
// rune glints and flame lighting receive a tiny per-frame overlay.
const LocationVisuals=(()=>{
 const atlas=new Map(),MAX=116,PAD=34,HEAD=104,FOOT=18;
 const D="#191a1c";
 const stone=[
  ["#364039","#596056","#777d6b","#282f2a","#4e583e"],
  ["#3b4b55","#647780","#94a1a1","#27343d","#456460"],
  ["#514147","#765d5e","#aa8b7b","#302931","#6b3b40"],
  ["#3b4a3c","#596d53","#839477","#29352c","#637250"],
  ["#504746","#77685f","#a08d79","#302c2e","#94714e"],
  ["#454652","#686a7c","#999baa","#292b36","#776d86"],
  ["#4c4438","#766a55","#ab9976","#2c2926","#998356"],
  ["#40354e","#665376","#a58ab4","#211a30","#6e5580"]
 ];
 function hash(x,y,k){let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(k|0,144269);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
 function painter(g){
  const poly=(ps,col,outline=null,sw=1)=>{g.beginPath();g.moveTo(ps[0][0],ps[0][1]);for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1]);g.closePath();g.fillStyle=col;g.fill();if(outline){g.strokeStyle=outline;g.lineWidth=sw;g.lineJoin="round";g.stroke();}};
  const line=(ps,col,w=1)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.beginPath();g.moveTo(ps[0][0],ps[0][1]);for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1]);g.stroke();};
  const rect=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(x,y,w,h);};
  const ellipse=(x,y,rx,ry,col,rot=0)=>{if(rx<=0||ry<=0)return;g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fill();};
  return {poly,line,rect,ellipse};
 }
 function paint(g,o,w,h){
  const {poly,line,rect,ellipse}=painter(g),k=o.variant||0,kind=o.kind,m=o.map||0,P=stone[m]||stone[0],cx=w/2,yy=h;
  const [mid,lite,bright,dark,accent]=P;
  const rn=(a,b)=>hash(a,k*37+b,m*13+2);
  const wood=["#35291f","#614a32","#8a6e4a","#ac9062","#211e1d"];
  function shadow(){poly([[-1,-1],[w,0],[w+7,yy+3],[w+2,yy+8],[7,yy+6],[-4,yy]],"#15171a8c");}
  function bevel(x,y,ww,hh,face=mid,highlight=lite){
   rect(x,y,ww,hh,dark);poly([[x+1,y+1],[x+ww-1,y+1],[x+ww-2,y+hh-2],[x+1,y+hh-1]],face);
   line([[x+1,y+hh-2],[x+1,y+1],[x+ww-2,y+1]],highlight,.8);line([[x+ww-2,y+2],[x+ww-1,y+hh-2],[x+1,y+hh-1]],dark,.9);
  }
  function block(x,y,ww,hh,n){
   const notch=n>.45?2:0;
   poly([[x,y+1],[x+ww-notch,y],[x+ww,y+hh-2],[x+ww-notch-1,y+hh],[x+1,y+hh]],n>.55?mid:lite,dark,.8);
   line([[x+1,y+hh-2],[x+1,y+1],[x+ww-notch,y+1]],n>.6?lite:bright,.6);
   if(n>.2)line([[x+ww*.25,y+hh*.44],[x+ww*.57,y+hh*.38],[x+ww*.71,y+hh*.53]],mid,.55);
  }
  function masonry(x,y,ww,hh,bw=27,bh=12){
   rect(x,y,ww,hh,dark);
   for(let j=0;j<Math.ceil(hh/bh);j++)for(let i=-1;i<Math.ceil(ww/bw);i++){
    const a=Math.max(0,i*bw+(j%2)*bw*.5),b=Math.min(ww,(i+1)*bw+(j%2)*bw*.5);if(b<=a)continue;
    block(x+a,y+j*bh,b-a-.8,Math.min(bh-.8,hh-j*bh),rn(i+50,j+40));
   }
  }
  function pointed(x,y,ww,hh,face=dark,trim=lite){
   const ps=[[x,y+hh],[x,y+hh*.43],[x+ww*.14,y+hh*.22],[x+ww*.5,y],[x+ww*.86,y+hh*.22],[x+ww,y+hh*.43],[x+ww,y+hh]];
   poly(ps,trim,dark,1);poly(ps.map(([a,b])=>[x+ww/2+(a-x-ww/2)*.73,y+hh+(b-y-hh)*.82]),face);
  }
  function branch(ps,w0){
   line(ps,wood[4],w0+2.4);line(ps,wood[1],w0);line(ps.map(([x,y])=>[x-1.0,y-.8]),wood[2],Math.max(.7,w0*.22));
   for(let j=1;j<ps.length;j++)line([[ps[j][0]-2,ps[j][1]+3],[ps[j][0]-1,ps[j][1]+9]],wood[0],.85);
  }
  function board(x,y,ww,hh,n,vertical=false){
   bevel(x,y,ww,hh,n>.52?wood[1]:wood[0],wood[2]);
   if(vertical){line([[x+ww*.35,y+2],[x+ww*.4,y+hh*.6],[x+ww*.3,y+hh-2]],wood[2],.55);line([[x+ww*.8,y+5],[x+ww*.74,y+hh-3]],wood[4],.7);}
   else{line([[x+3,y+hh*.35],[x+ww*.46,y+hh*.44],[x+ww-3,y+hh*.27]],wood[2],.62);line([[x+ww*.14,y+hh*.77],[x+ww*.76,y+hh*.72]],wood[4],.5);}
  }
  function lantern(x,y,small=false){
   const z=small?.8:1;ellipse(x,y+1,6*z,2*z,"#161517bb");
   rect(x-5*z,y-3*z,10*z,3*z,wood[1]);rect(x-4*z,y-16*z,8*z,12*z,"#302a25");poly([[x-6*z,y-16*z],[x,y-22*z],[x+6*z,y-16*z]],wood[2],wood[4],.8);
   rect(x-2*z,y-14*z,4*z,9*z,"#b77b45");rect(x-1*z,y-12*z,2*z,6*z,"#e7b770");rect(x-4*z,y-4*z,8*z,2*z,wood[3]);
  }
  if(kind==="stream"){
   // Water is deep all across the solid rectangle: a strong bank rim
   // remains visible even at the edge of a dimly lit screen.
   rect(0,0,w,h,"#26352e");rect(4,0,w-8,h,"#1f353b");rect(10,0,w-20,h,"#293f46");
   for(let j=0;j<Math.ceil(h/9);j++){
    const v=j*9,off=rn(j,9)*3;poly([[0,v],[4+off,v-2],[7+off,v+3],[6,v+8],[0,v+9]],j%3===0?lite:mid);
    poly([[w,v],[w-4-off,v-2],[w-7-off,v+3],[w-6,v+8],[w,v+9]],j%2?dark:mid);
    line([[3,v+2],[5+off,v+4],[4,v+7]],accent,.65);
    line([[w-10,v+3],[w-15,v+4]],"#476268",.7);
   }
   for(let j=0;j<5;j++)line([[12,3+j*h/5],[w*.48,4+j*h/5],[w-9,3+j*h/5]],"#41565b88",.8);
  }else if(kind==="bridge"||kind==="bogCrossing"||kind==="abyssBridge"){
   const abyss=kind==="abyssBridge";
   shadow();
   if(abyss){rect(0,0,w,h,dark);for(let j=0;j<Math.ceil(w/17);j++)block(j*17,1,Math.min(16,w-j*17),h-2,rn(j,3));
    line([[1,2],[w-1,2]],lite,2);line([[1,h-2],[w-1,h-2]],accent,1.3);
   }else{
    if(kind==="bridge"){
     rect(0,0,w,h,wood[4]);
     for(let j=0;j<Math.ceil(w/8);j++){const xx=j*8;board(xx,0,Math.min(7.5,w-xx),h,rn(j,7));}
     for(const yy of [-4,h]){
      line([[0,yy],[w,yy]],wood[4],5);line([[0,yy-2],[w,yy-2]],wood[2],2);
      for(const xx of [2,w-2])bevel(xx-2,yy-5,4,8,wood[1],wood[3]);
     }
    }else{
    rect(-3,0,w+6,h,wood[4]);
    for(let j=0;j<Math.ceil(h/7);j++){const v=j*7;board(-1,v,w+2,Math.min(6.6,h-v),rn(j,7));
     rect(1,v+2,1.2,1.2,wood[3]);rect(w-3,v+2,1.2,1.2,wood[3]);
    }
    for(const v of [3,h-4]){line([[-5,v+1],[w+4,v+1]],wood[4],3.7);line([[-5,v],[w+4,v]],wood[2],2);
     for(const x of [-1,w*.5,w+1]){bevel(x-2,v-5,4,8,wood[1],wood[3]);rect(x-1,v-5,2,1.5,wood[3]);}}}
   }
  }else if(kind==="tree"||kind==="deadRoot"){
   shadow();const tx=cx,fy=h-4,baseY=fy;
   // Root collar is inside the solid foot; tall branch art is only overhead.
   for(let j=0;j<6;j++){const a=j*Math.PI/3,px=tx+Math.cos(a)*w*.45,py=baseY+Math.sin(a)*h*.27;branch([[tx,baseY-11],[tx+Math.cos(a)*w*.19,baseY-1],[px,py]],3.4);}
   poly([[tx-8,baseY+1],[tx-6,baseY-19],[tx-4,baseY-43],[tx-9,baseY-65],[tx,baseY-79],[tx+5,baseY-50],[tx+9,baseY-19],[tx+11,baseY+1]],wood[1],wood[4],1.6);
   poly([[tx-5,baseY-1],[tx-4,baseY-23],[tx-2,baseY-47],[tx-7,baseY-62],[tx,baseY-70],[tx+2,baseY-38],[tx+5,baseY-19],[tx+4,baseY-2]],wood[2]);
   line([[tx+4,baseY-2],[tx+2,baseY-25],[tx+4,baseY-39],[tx-1,baseY-54]],wood[0],2.2);
   for(let j=0;j<5;j++){const b=baseY-8-j*9;line([[tx-4,b],[tx-1,b-5],[tx-3,b-10]],wood[4],1);}
   branch([[tx-2,baseY-36],[tx-16,baseY-49],[tx-28,baseY-54],[tx-32,baseY-65]],7);
   branch([[tx+3,baseY-45],[tx+16,baseY-58],[tx+29,baseY-69],[tx+28,baseY-80]],6);
   branch([[tx,baseY-62],[tx-13,baseY-76],[tx-18,baseY-88]],4);
   branch([[tx+15,baseY-56],[tx+21,baseY-48],[tx+31,baseY-51]],3);
   if(kind==="tree"){
    // Fractured foliage masses, each painted as overlapping dark clusters.
    for(let j=0;j<15;j++){
     const x=tx+(rn(j,12)-.5)*57,y=baseY-62-rn(j,13)*24,rad=7+rn(j,14)*8;
     const pts=Array.from({length:8},(_,i)=>{let a=i*Math.PI/4,b=rad*(.8+rn(i+j,15)*.3);return [x+Math.cos(a)*b,y+Math.sin(a)*b*.67]});
     poly(pts,"#27362b");poly(pts.map(([xx,b])=>[x+(xx-x)*.84,y-2+(b-y)*.77]),j%3===0?"#465a3b":"#344833");
     if(j%2===0)line([[x-rad*.33,y-rad*.23],[x,y-rad*.4],[x+rad*.27,y-rad*.3]],"#697856",.8);
    }
    for(let j=0;j<9;j++){const x=tx-6+rn(j,22)*12,y=baseY-2-rn(j,23)*18;rect(x,y,2,2,j%2?"#65734c":"#3f553a");}
   }else{
    for(let j=0;j<3;j++)branch([[tx-15+j*11,baseY-55-j*6],[tx-20+j*17,baseY-68-j*9],[tx-21+j*19,baseY-72-j*11]],2.2);
    for(let j=0;j<6;j++){const x=tx-6+rn(j,22)*12,y=baseY-2-rn(j,23)*18;line([[x,y],[x+2,y-3]],accent,1.2);}
   }
  }else if(kind==="fallenLog"||kind==="brokenCart"||kind==="siegeDebris"||kind==="brokenPew"){
   shadow();
   if(kind==="fallenLog"){
    const ry=h*.46;
    poly([[0,2],[w-6,-3],[w+1,h*.3],[w,h-3],[3,h-1],[0,h*.55]],wood[1],wood[4],2);
    for(let j=0;j<5;j++){const y=2+j*h*.16;line([[2,y],[w*.36,y+rn(j,4)*2],[w*.73,y-1],[w-5,y+.5]],j%2?wood[0]:wood[2],1.3);}
    ellipse(w-3,h*.46,6,ry,wood[3]);ellipse(w-3,h*.46,4.7,ry*.76,wood[1]);ellipse(w-3,h*.46,3.8,ry*.62,wood[2]);ellipse(w-3,h*.46,2.1,ry*.31,wood[0]);
    branch([[w*.4,2],[w*.43,-4],[w*.54,-11]],3.5);
   }else{
    rect(2,2,w-4,h-1,wood[4]);
    for(let j=0;j<Math.ceil(h/7);j++)board(2,j*7-2,w-4,Math.min(7,h-j*7+2),rn(j,3));
    for(const x of [3,w-7]){board(x,-5,4,h+4,rn(x,5),true);}
    if(kind==="brokenPew"){for(const x of [2,w-7]){board(x,-17,5,h+13,.6,true);poly([[x-2,-17],[x+7,-17],[x+7,-13],[x,-12]],wood[3]);}line([[0,-16],[w*.4,-16],[w*.5,-12],[w-2,-14]],wood[2],3);}
    else{for(const x of [10,w-10]){ellipse(x,h-2,8,9,wood[4]);ellipse(x,h-2,6,7,wood[2]);ellipse(x,h-2,4,5,dark);for(let j=0;j<4;j++){const a=j*Math.PI/2+.5;line([[x,h-2],[x+5*Math.cos(a),h-2+6*Math.sin(a)]],wood[2],1.2);}ellipse(x,h-2,1.4,1.5,bright);}
      branch([[w-2,h*.2],[w+6,h*.4],[w+14,h*.35]],3.5);}
   }
  }else if(kind==="caveWall"||kind==="stalagmite"||kind==="crystalClump"){
   shadow();const crystal=kind==="crystalClump",wall=kind==="caveWall";
   const n=wall?Math.max(3,Math.ceil(w/24)):4;
   if(wall)rect(1,1,w-2,h-1,dark);
   for(let i=0;i<n;i++){
    const x=(i+.5)*w/n,y=h-2-(i%2)*3,ww=w/n*.66,ht=(wall?30:24)+rn(i,7)*(wall?32:22),lean=(rn(i,9)-.5)*9;
    const ps=[[x-ww,y],[x-ww*.97,y-ht*.53],[x+lean-ww*.25,y-ht],[x+lean+ww*.27,y-ht-(crystal?5:0)],[x+ww,y-ht*.52],[x+ww,y]];
    poly(ps,dark,"#19262e",1.3);
    poly([[x-ww+1,y-2],[x-ww*.89,y-ht*.52],[x+lean-ww*.25,y-ht+2],[x+lean+ww*.27,y-ht-1],[x+ww*.1,y-ht*.28]],crystal?"#6a8b94":lite);
    poly([[x+lean+ww*.27,y-ht-1],[x+ww*.87,y-ht*.51],[x+ww-1,y-1],[x+ww*.1,y-ht*.28]],crystal?"#324e62":mid);
    poly([[x-ww+1,y-2],[x+ww*.1,y-ht*.28],[x+ww-1,y-1]],crystal?"#416272":dark);
    line([[x-ww*.86,y-ht*.52],[x+lean-ww*.25,y-ht+2],[x+lean+ww*.27,y-ht-1]],crystal?"#b0d0ce":bright,1);
    line([[x+lean+ww*.27,y-ht+2],[x+ww*.1,y-ht*.28],[x+ww*.16,y-4]],crystal?"#91b5bd":lite,.8);
    if(wall){for(let j=0;j<3;j++){const b=y-ht*.63+j*ht*.2;line([[x-ww*.74,b],[x-ww*.24,b+3],[x+ww*.42,b-1],[x+ww*.65,b+2]],dark,1.2);line([[x-ww*.65,b-1],[x-ww*.24,b+1]],mid,.65);}}
    if(crystal&&i%2===0)line([[x+lean-1,y-ht+5],[x+ww*.08,y-ht*.4]],"#d0ddd1",.9);
   }
  }else if(kind==="cavePass"||kind==="villageLane"||kind==="fortGate"||kind==="cathedralAisle"||kind==="cryptPass"){
   // Navigable thresholds never acquire walls, steps or false pits.
   rect(0,0,w,h,kind==="cavePass"?"#3e4a4b":dark);
   if(kind==="cavePass"){for(let j=0;j<Math.ceil(w/14);j++){let x=j*14;line([[x,h*.3],[x+7,h*.31],[x+12,h*.33]],lite,.8);line([[x+2,h*.65],[x+9,h*.62]],dark,1.1);}}
   else{for(let j=0;j<Math.ceil(h/9);j++)for(let i=-1;i<Math.ceil(w/18);i++){const x=Math.max(0,i*18+(j%2)*9),end=Math.min(w,(i+1)*18+(j%2)*9);if(end>x)block(x,j*9,end-x-.4,Math.min(8.7,h-j*9),rn(i,j));}}
   line([[0,1.5],[w,1.5]],lite,1.2);line([[0,h-2],[w,h-2]],mid,1.5);
   if(kind==="cathedralAisle"){line([[0,h*.5],[w,h*.5]],accent,.8);for(let j=0;j<Math.ceil(w/24);j++){let x=j*24+7;poly([[x,h*.5-3],[x+4,h*.5],[x,h*.5+3],[x-4,h*.5]],bright);}}
  }else if(kind==="dripPool"||kind==="bogPool"||kind==="abyssRift"){
   const abyss=kind==="abyssRift",solid=kind!=="dripPool";
   if(solid){rect(0,0,w,h,abyss?"#342942":"#2a382c");}
   const edge=abyss?"#796080":kind==="bogPool"?"#667356":"#526c70",interior=abyss?"#181323":kind==="bogPool"?"#253d32":"#253e48";
   const ps=[[0,h*.3],[w*.08,0],[w*.35,2],[w*.57,0],[w*.88,4],[w,h*.33],[w-2,h*.75],[w*.85,h],[w*.46,h-2],[w*.13,h],[0,h*.72]];
   poly(ps,dark);poly(ps.map(([a,b])=>[cx+(a-cx)*.95,h*.5+(b-h*.5)*.88]),edge);
   poly(ps.map(([a,b])=>[cx+(a-cx)*.88,h*.5+(b-h*.5)*.75]),interior);
   for(let j=0;j<Math.ceil(w/14);j++){let x=j*14+4;line([[x,ySafe(h*.09)],[Math.min(w-1,x+6),h*.17],[Math.min(w-1,x+10),h*.12]],mid,.8);}
   if(abyss){
    for(let j=0;j<6;j++){const x=w*(j+.5)/6,ys=2+rn(j,7)*h*.3;line([[x,ys],[x+rn(j,11)*6-3,h*.5],[x-5,h-2]],"#4c355c",1.1);}
   }else for(let j=0;j<5;j++){const x=w*(j+.4)/5,y=5+rn(j,9)*Math.max(3,h-10);line([[x,y],[x+5,y+.6],[x+9,y]],"#5b79704c",.7);}
  }else if(kind==="bogReeds"){
   for(let j=0;j<13;j++){const x=(j+.5)*w/13,y=h*(.25+.64*rn(j,7)),len=9+rn(j,11)*16;line([[x,y],[x-2,y-len*.5],[x+2,y-len]],"#67794d",1.1);line([[x,y-len*.3],[x+6,y-len*.6]],"#98a274",.8);ellipse(x+2,y-len,1.8,3.5,"#92785a");}
  }else if(kind==="minersLantern"||kind==="villageCandle"||kind==="cathedralCandle"){
   const n=kind==="cathedralCandle"?3:1;
   for(let j=0;j<n;j++)if(kind==="minersLantern")lantern(cx,yy,false);else{const x=(j+.5)*w/n,y=yy-(j%2)*4;ellipse(x,y,4,2,dark);bevel(x-2,y-11,4,11,"#ab8c5f","#c4ac75");rect(x-1,y-13,2,2,"#292421");}
  }else if(kind==="plagueHouse"){
   shadow();const wallH=42+(k%2)*5,roofH=37+(k%2)*8,front=h,roofY=-wallH,peak=roofY-roofH;
   // Lower foundation, worn plaster between timber beams, shadowed gable.
   masonry(0,h-10,w,10,16,6);
   rect(0,-wallH,w,h+wallH-8,"#3e3030");rect(4,-wallH+3,w-8,h+wallH-12,"#5b4545");
   poly([[0,roofY],[cx,peak],[w,roofY]],"#604847","#2c242a",1.5);
   for(let j=0;j<Math.ceil(w/28);j++){const x=j*28+6;board(x-3,-wallH+1,6,h+wallH-8,.6,true);line([[x,-wallH+6],[Math.min(w-3,x+22),h-12]],wood[0],3.5);}
   for(let j=0;j<5;j++){const x=8+rn(j,7)*(w-16),y=-wallH+9+rn(j,8)*(h+wallH-24);line([[x,y],[x+4,y-4],[x+6,y-2]],"#382d30",.9);}
   board(0,h-13,w,6,.8);
   const doorX=w*.48,doorW=Math.min(27,w*.27);
   pointed(doorX-doorW/2,h-45,doorW,36,"#261d24",wood[2]);
   for(let j=0;j<4;j++)board(doorX-doorW*.35+j*doorW*.18,h-34,doorW*.17,23,.4,true);
   line([[doorX-doorW*.42,h-32],[doorX+doorW*.42,h-14]],wood[3],2.6);
   line([[doorX+doorW*.4,h-32],[doorX-doorW*.4,h-14]],wood[0],2.5);
   for(const x of [w*.2,w*.78]){
    pointed(x-10,h-39,20,20,"#211c24","#897366");
    line([[x-8,h-31],[x+9,h-22]],wood[2],2.4);line([[x+8,h-32],[x-9,h-23]],wood[0],2.7);
   }
   // Steep shingled gable. Every slate course follows the slope; darker
   // far plane and chipped ridge give depth at actual mobile game scale.
   const ps=[[-7,roofY+9],[cx,peak],[w+7,roofY+9],[w+7,roofY+29],[cx,peak+24],[-7,roofY+29]];
   poly(ps,"#2b2329","#201a20",2);
   poly([[-5,roofY+8],[cx,peak+1],[cx,peak+23],[-5,roofY+27]],"#63484a");
   poly([[cx,peak+1],[w+5,roofY+8],[w+5,roofY+27],[cx,peak+23]],"#43333c");
   for(let j=0;j<Math.ceil((cx+5)/9);j++){
    const a=j*9/(cx+5),x=-5+(cx+5)*a,y=roofY+8+(peak+1-roofY-8)*a,x2=w+5-(w+5-cx)*a;
    for(let t=0;t<3;t++){line([[x,y+t*6],[Math.min(cx,x+8),y+t*6-4]],t%2?"#3d292d":"#896263",1);line([[x2,y+t*6],[Math.max(cx,x2-8),y+t*6-4]],"#2c2630",1);}
   }
   line([[-7,roofY+8],[cx,peak+1],[w+7,roofY+8]],"#927467",2.5);
   line([[-6,roofY+27],[cx,peak+23],[w+6,roofY+27]],"#3a282d",2.6);
   const chimX=w*.73; masonry(chimX,roofY-17,14,24,7,6);bevel(chimX-2,roofY-18,18,4,mid,lite);rect(chimX+2,roofY-17,10,1.7,dark);
   for(let j=0;j<7;j++){const x=9+rn(j,31)*(w-18),y=h-4;line([[x,y],[x+4,y-9],[x+1,y-18]],"#6b3341",1.8);line([[x+4,y-9],[x+10,y-13]],"#884151",.8);}
  }else if(kind==="villageWell"){
   shadow();const cy=h*.42,rx=w/2,ry=h*.38;
   ellipse(cx,cy+4,rx,ry,dark);ellipse(cx,cy,rx-2,ry-1,lite);ellipse(cx,cy-1,rx-8,ry-5,"#201e25");
   for(let j=0;j<11;j++){const a=j*Math.PI*2/11,x=cx+Math.cos(a)*(rx-4),y=cy+Math.sin(a)*(ry-3);line([[x,y],[x+3*Math.cos(a),y+3*Math.sin(a)]],dark,1);}
   line([[cx-12,cy-2],[cx-12,cy-30]],wood[0],5);line([[cx+12,cy-2],[cx+12,cy-30]],wood[1],5);
   line([[cx-14,cy-30],[cx+14,cy-30]],wood[2],4);line([[cx,cy-29],[cx,cy-5]],wood[3],1);
  }else if(kind==="villageFence"){
   shadow();for(let j=0;j<Math.ceil(w/10);j++){const x=j*10,hh=12+rn(j,6)*8;poly([[x,yy-2],[x,ySafe(-hh+2)],[x+2,-hh],[x+5,-hh+2],[x+5,yy-1]],wood[1],wood[4],.9);line([[x+1,-hh+4],[x+1,yy-3]],wood[2],1);}
   line([[1,0],[w-1,0]],wood[4],4.6);line([[1,-.8],[w-1,-.8]],wood[2],2.2);line([[1,h*.48],[w-1,h*.48]],wood[1],3.5);
  }else if(kind==="bloodStain"){
   puddleArt();
  }else if(["fortWall","cathedralWall","cryptWall"].includes(kind)){
   shadow();const top=kind==="cathedralWall"?-36:-27;
   masonry(0,top,w,h-top,kind==="cryptWall"?25:20,kind==="cathedralWall"?13:11);
   bevel(0,top-5,w,5,mid,lite);bevel(0,h-5,w,5,mid,lite);
   if(kind==="fortWall"){
    for(let j=0;j<Math.ceil(w/31);j++){const x=j*31,ww=Math.min(17,w-x);if(ww>0){masonry(x,top-15,ww,15,12,8);bevel(x,top-16,ww,4,mid,lite);}}
    for(let j=0;j<Math.ceil(w/43);j++){const a=j*43+15;if(a>w-8)continue;pointed(a-3,top+14,6,22,"#221f23",mid);line([[a-4,top+33],[a+5,top+33]],bright,.7);}
   }else if(kind==="cathedralWall"){
    for(let j=0;j<Math.ceil(w/29);j++){const x=j*29+6,ww=Math.min(19,w-x);if(ww<8)continue;pointed(x,top-18,ww,43,"#242632",lite);
     line([[x+ww*.5,top-11],[x+ww*.5,top+24]],bright,1);line([[x+3,top+13],[x+ww-3,top+13]],mid,2);
     poly([[x+ww*.5,top+2],[x+ww*.5+3,top+8],[x+ww*.5,top+14],[x+ww*.5-3,top+8]],accent);}
   }else{
    for(let j=0;j<Math.ceil(w/37);j++){const x=j*37+6,ww=Math.min(27,w-x);if(ww<10)continue;bevel(x,top+7,ww,22,mid,lite);rect(x+3,top+10,ww-6,16,dark);
      for(let z=0;z<3;z++){const a=x+6+z*6;line([[a,top+14],[a+3,top+17],[a,top+20]],bright,.8);}line([[x+3,top+24],[x+ww-3,top+24]],accent,1.1);}
   }
  }else if(["fortTower","cathedralPillar","abyssColumn","bogMonolith","burialObelisk","voidObelisk"].includes(kind)){
   shadow();const tower=kind==="fortTower",pillar=kind==="cathedralPillar",abyss=kind==="abyssColumn"||kind==="voidObelisk",ht=tower?70:pillar?83:58,top=h-ht,b=w*.26;
   if(tower){
    masonry(1,top,w-2,h-top,24,12);poly([[w-8,top],[w,top+5],[w,h-2],[w-8,h-2]],dark);bevel(-2,top-5,w+4,7,mid,lite);
    for(let j=0;j<4;j++){const x=j*w/4;bevel(x-1,top-16,w/7,12,mid,lite);}
    pointed(cx-6,top+11,12,26,"#242124",lite);line([[cx-6,top+37],[cx+6,top+37]],bright,1);
   }else{
    const widths=pillar?[b,b,b,b]:[b*.8,b*1.1,b*1.2,b];
    poly([[cx-b-5,yy-3],[cx-b,top+6],[cx,top-2],[cx+b,top+6],[cx+b+5,yy-3]],dark);
    poly([[cx-b-2,yy-5],[cx-b+2,top+6],[cx,top+1],[cx,yy-5]],lite,mid,.6);
    poly([[cx,top+1],[cx+b-2,top+6],[cx+b+2,yy-5],[cx,yy-5]],mid,dark,.6);
    line([[cx+1,top+3],[cx,yy-6]],bright,1.2);line([[cx-b+5,top+12],[cx-b+2,yy-8]],mid,1.2);
    if(pillar){for(let j=0;j<4;j++)line([[cx-b+2+j*4,top+9],[cx-b-1+j*5,yy-7]],j%2?dark:lite,1.3);bevel(cx-b-5,top-4,2*b+10,7,mid,bright);bevel(cx-b-7,yy-9,2*b+14,5,mid,lite);}
    else if(abyss){for(let j=0;j<6;j++){const a=cx-6+(j%2)*7,y=top+11+j*7;line([[a,y],[a+4,y+3],[a,y+6]],accent,1.15);line([[a,y],[a+2,y+2]],bright,.75);}}
    else{for(let j=0;j<5;j++){const y=top+13+j*8;line([[cx-6,y],[cx-3,y-2],[cx,y+2]],accent,.9);line([[cx+2,y],[cx+6,y]],dark,.8);}}
    bevel(cx-b-6,yy-5,2*b+12,5,mid,lite);
   }
  }else if(kind==="sarcophagus"){
   shadow();const x=2,y=-13;poly([[x,3],[x+w*.15,y],[x+w*.85,y],[w-2,3],[w-2,h-4],[x,h-4]],dark);
   poly([[x+2,2],[x+w*.15,y+2],[x+w*.82,y+2],[w-4,3],[w-4,h-10],[x+2,h-10]],lite,mid,1.4);
   line([[x+3,2],[x+w*.15,y+3],[x+w*.82,y+3]],bright,1.1);
   poly([[cx-7,0],[cx-9,7],[cx-11,15],[cx-7,h-14],[cx+7,h-14],[cx+11,15],[cx+9,7],[cx+7,0]],mid,dark,.9);
   ellipse(cx,2,4,4,accent);line([[cx,7],[cx,h-17]],bright,1);line([[cx-8,10],[cx+8,10]],bright,1);
   line([[2,h-9],[w-3,h-9]],bright,.8);
  }else if(kind==="fortBanner"){
   branch([[cx,yy],[cx,yy-58]],3.3);line([[cx-13,yy-56],[cx+13,yy-56]],wood[2],3);
   poly([[cx-11,yy-54],[cx+11,yy-54],[cx+10,yy-24],[cx+3,yy-26],[cx,yy-20],[cx-4,yy-26],[cx-10,yy-25]],"#642f34","#32242a",1);
   poly([[cx-9,yy-52],[cx-2,yy-51],[cx-2,yy-29],[cx-8,yy-28]],"#963f3d");
   line([[cx,yy-48],[cx,yy-32]],"#ba9c73",1.5);line([[cx-5,yy-42],[cx+5,yy-42]],"#ba9c73",1.5);
  }else if(kind==="graveSeal"||kind==="voidRune"){
   ellipse(cx,h/2,w*.48,h*.46,dark);ellipse(cx,h/2,w*.44,h*.40,mid);ellipse(cx,h/2,w*.36,h*.33,dark);
   const ps=Array.from({length:8},(_,i)=>[cx+Math.cos(i*Math.PI/4)*w*.32,h/2+Math.sin(i*Math.PI/4)*h*.30]);line([...ps,ps[0]],accent,1.2);
   for(let j=0;j<8;j++){const a=j*Math.PI/4,x=cx+Math.cos(a)*w*.27,y=h/2+Math.sin(a)*h*.25;line([[x-2,y-3],[x+3,y],[x-2,y+3]],bright,.9);}
   poly([[cx,h*.3],[cx+w*.12,h*.5],[cx,h*.7],[cx-w*.12,h*.5]],accent,dark,1);
  }
  function ySafe(y){return y;}
  function puddleArt(){
   poly([[1,h*.4],[w*.15,h*.12],[w*.45,2],[w*.72,h*.18],[w-1,h*.47],[w*.8,h*.82],[w*.45,h-1],[w*.12,h*.83]],"#482331");
   poly([[4,h*.43],[w*.22,h*.2],[w*.5,4],[w*.75,h*.28],[w-5,h*.53],[w*.58,h-5],[w*.22,h*.77]],"#67323e");
   line([[w*.2,h*.42],[w*.4,h*.32],[w*.56,h*.37]],"#995158",.9);
  }
 }
 function get(o,w,h){
  const key=o.map+":"+o.kind+":"+o.variant+":"+w+":"+h;
  if(atlas.has(key)){const hit=atlas.get(key);atlas.delete(key);atlas.set(key,hit);return hit;}
  const cv=document.createElement("canvas");cv.width=w+PAD*2;cv.height=h+HEAD+FOOT;
  const g=cv.getContext("2d");g.imageSmoothingEnabled=false;g.translate(PAD,HEAD);paint(g,o,w,h);atlas.set(key,cv);
  while(atlas.size>MAX)atlas.delete(atlas.keys().next().value);return cv;
 }
 function live(o,x,y,w,h){
  const kind=o.kind,q=window.gameSettings?.graphics||"high",k=o.variant||0;
  if(kind==="stream"||kind==="dripPool"||kind==="bogPool"){
   const {line}=painter(c),n=q==="low"?2:4;
   c.save();c.globalAlpha=.5;
   for(let j=0;j<n;j++){const b=y+4+((anim*6+j*(h-8)/n+k*7)%(Math.max(3,h-8))),xx=x+w*(.23+rnSafe(j)*.25);
    line([[xx,b],[Math.min(x+w-4,xx+w*.25),b+.7]],kind==="stream"?"#78908c":"#789078",.72);}
   c.restore();
  }else if(kind==="minersLantern"||kind==="villageCandle"||kind==="cathedralCandle"){
   const n=kind==="cathedralCandle"?3:1;
   for(let j=0;j<n;j++){const xx=x+(j+.5)*w/n,yy=y+h-(j%2)*4-(kind==="minersLantern"?12:13),b=2+Math.sin(anim*9+j+k)*2;
    const {poly}=painter(c);poly([[xx,yy-4-b],[xx+2.5,yy+1],[xx,yy+3],[xx-2,yy]],kind==="villageCandle"?"#e58b71":"#ffc57d");
    if(q!=="low"&&window.gameSettings?.lighting!==false&&typeof glow==="function"&&j===0)glow(xx,yy,25,kind==="villageCandle"?"#b85c50":"#d6a25c");
   }
  }else if(kind==="crystalClump"||kind==="voidRune"||kind==="voidObelisk"){
   if(q!=="low"&&window.gameSettings?.lighting!==false&&typeof glow==="function")glow(x+w*.5,y+h*.45,19+Math.sin(anim*2+k)*2,kind==="crystalClump"?"#699aa1":"#79609c");
  }
  function rnSafe(j){return hash(j,k,10);}
 }
 // New regional atlas: each towering object uses an existing solid tree
 // or fallen-log footprint. Static props are pre-scaled to a small bounded
 // cache, never image-filtered per frame.
 const REGION_PROP_BOUNDS=[[1,3,254,253],[9,2,238,254],[1,96,254,160],[30,2,196,254],[10,2,236,254],[1,92,254,164],[34,2,187,254],[23,2,209,254],[8,2,239,254]];
 const regionSprites=new Map(),REGION_SPRITE_LIMIT=48;
 let regionSource=null;
 function regionSprite(id,w,h){
  const source=window.ForestBitmapArt?.["props-regions"];
  if(!source?.width)return null;
  if(regionSource!==source){regionSource=source;regionSprites.clear();}
  const scale=window.gameSettings?.graphics==="low"?1:2,dw=Math.max(2,Math.round(w/2)*2),dh=Math.max(2,Math.round(h/2)*2);
  const key=id+":"+dw+":"+dh+":"+scale;
  if(regionSprites.has(key)){const hit=regionSprites.get(key);regionSprites.delete(key);regionSprites.set(key,hit);return hit;}
  const cv=document.createElement("canvas");cv.width=dw*scale;cv.height=dh*scale;
  const g=cv.getContext("2d"),b=REGION_PROP_BOUNDS[id];g.imageSmoothingEnabled=true;
  g.drawImage(source,id%3*256+b[0],Math.floor(id/3)*256+b[1],b[2],b[3],0,0,cv.width,cv.height);regionSprites.set(key,cv);
  while(regionSprites.size>REGION_SPRITE_LIMIT)regionSprites.delete(regionSprites.keys().next().value);
  return cv;
 }
 function regionDraw(id,x,y,w,h,foot=1){
  const tile=regionSprite(id,w,h);if(!tile)return false;
  c.save();c.imageSmoothingEnabled=true;c.drawImage(tile,x-w/2,y-h*foot,w,h);c.restore();return true;
 }
 function forestDistrict(o,x,y,w,h){
  if(window.gameSettings?.worldStyle==="painted"||!window.ForestBitmapArt?.["props-regions"]?.width||!window.ForestRegions)return false;
  const region=window.ForestRegions.id(o.x+o.w/2,o.y+o.h/2);
  if(o.kind==="tree"){
   const quadrant=Math.floor(((o.x%800+800)%800)/400)+Math.floor(((o.y%800+800)%800)/400)*2;
   const shift=Math.floor(hash(Math.floor(o.x/800),Math.floor(o.y/800),601)*4);
   const v=(quadrant+shift)%4,id=region===0?[0,0,1,1][v]:region===1?[3,4,4,3][v]:region===2?[6,7,7,1][v]:[8,1,0,8][v];
   const ratios=[[3.4,3.55],[2.5,3.6],[1.5,1.3],[1.45,3.0],[1.60,3.12],[1.5,.9],[1.55,3.2],[1.45,2.7],[1.55,1.95]][id];
   const ww=w*ratios[0],hh=w*ratios[1];
   return regionDraw(id,x+w/2,y+h+3,ww,hh,1);
  }
  if(o.kind==="fallenLog"&&region===1)return regionDraw(5,x+w/2,y+h+2,w+8,w*.60,1);
  if(o.kind==="fallenLog"&&region===3)return regionDraw(8,x+w/2,y+h+2,w+5,w*.66,1);
  return false;
 }
 // The bitmap plate uses pre-cropped fixed cells (256x256), preserving the
 // collision footprint and grounding tree trunks on the original positions.
 function forestBitmap(o,x,y,w,h){
  if(o.map!==0)return false;const img=window.ForestBitmapArt?.props;
  const s=256;
  // River runs north/south. A single real east-west deck now spans X,
  // with the north/south handrails placed against the solid adjacent stream.
  // Never draw rails over the open east and west approaches.
  const ravine=window.gameSettings?.worldStyle!=="painted"&&window.ForestRegions?.id(o.x+o.w/2,o.y+o.h/2)===3;
  const stone=ravine&&window.ForestBitmapArt?.["bridge-stone"]?.width?window.ForestBitmapArt["bridge-stone"]:null;
  const horizontal=stone||window.ForestBitmapArt?.["bridge-ew"];
  if(o.kind==="bridge"){
   if(!horizontal?.width){
    // Immediate correctly oriented deck; no old vertical sprite.
    c.save();c.fillStyle="#40342c";c.fillRect(x-40,y,w+80,h);
    for(let i=0;i<w+80;i+=7){c.fillStyle=i%14===0?"#625344":"#54473a";c.fillRect(x-40+i,y,6,h);}
    for(const yy of [y-4,y+h]){c.fillStyle="#302c2a";c.fillRect(x-40,yy,w+80,5);c.fillStyle="#7b6e59";c.fillRect(x-40,yy,w+80,1);}
    c.restore();return true;
   }
   c.save();c.imageSmoothingEnabled=true;
   // Map the open plank part exactly onto the collision opening. Both
   // opaque handrail strips sit on the adjacent north/south stream cells.
   const sw=horizontal.width,sh=horizontal.height,top=Math.round(sh*(stone?.25:.28)),bottom=Math.round(sh*(stone?.54:.64));
   const left=x-40,width=w+80;
   if(stone){
    // Native stone paving should not be vertically stretched like timber.
    // Repeat the actual deck texels in mirror strips at a constant scale;
    // rail slices still occupy the exact existing north/south boundaries.
    const deckTop=Math.round(sh*.28),deckBottom=Math.round(sh*.51),deckH=deckBottom-deckTop;
    const strip=Math.max(8,deckH*width/sw);
    for(let i=0,yy=0;yy<h;i++,yy+=strip){
     const length=Math.min(strip,h-yy),sourceH=deckH*length/strip;
     c.save();
     if(i%2){c.translate(left,y+yy+length);c.scale(1,-1);c.drawImage(horizontal,0,deckBottom-sourceH,sw,sourceH,0,0,width,length);}
     else c.drawImage(horizontal,0,deckTop,sw,sourceH,left,y+yy,width,length);
     c.restore();
    }
   }else c.drawImage(horizontal,0,top,sw,bottom-top,left,y,width,h);
   c.drawImage(horizontal,0,0,sw,top,left,y-14,width,14);
   c.drawImage(horizontal,0,bottom,sw,sh-bottom,left,y+h,width,15);
   c.restore();return true;
  }
  if(forestDistrict(o,x,y,w,h))return true;
  if(!img?.width)return false;
  const depth=window.gameSettings?.worldStyle!=="painted"?window.ForestBitmapArt?.["props-depth"]:null;
  const wild=window.gameSettings?.worldStyle!=="painted"?window.ForestBitmapArt?.["props-wild"]:null;
  if(wild?.width&&["tree","fallenLog"].includes(o.kind)){
   // Existing solid footprint becomes the root or pier of a much larger
   // silhouette. No new solid object or changes to navigation.
   const cell=256,n=hash(Math.floor(o.x/70),Math.floor(o.y/70),o.variant+52);
   const quadrant=(Math.floor(((o.x%800+800)%800)/400)+(Math.floor(((o.y%800+800)%800)/400)*2));
   const phase=Math.floor(hash(Math.floor(o.x/800),Math.floor(o.y/800),953)*5);
   const index=(quadrant+phase)%4;
   const id=o.kind==="fallenLog"?(n>.48?5:2):(index<2?index:2+(phase+index)%3);
   const sw=o.kind==="fallenLog"?w+16:w*(id===2?1.86:id===3?1.65:id===4?1.7:3);
   const sh=o.kind==="fallenLog"?w*.94:w*(id===3?3.4:id===4?1.8:id===2?2.55:3.3);
   c.save();c.imageSmoothingEnabled=true;
   // Only existing fallen logs may turn into a fallen statue; do not
   // transform them into the tall arch sprite on the non-statue roll.
   if(o.kind==="fallenLog"&&id!==5){c.restore();/* old fallen log texture */ }
   else {
    c.drawImage(wild,id%3*cell,Math.floor(id/3)*cell,cell,cell,x+(w-sw)/2,y+h-sh+3,sw,sh);
    c.restore();return true;
   }
  }
  if(depth?.width&&["tree","fallenLog"].includes(o.kind)){
   const src=o.kind==="tree"?o.variant%2:o.kind==="fallenLog"?2:4;
   const sw=o.kind==="tree"?w*2.7:o.kind==="fallenLog"?w+12:w+13;
   const sh=o.kind==="tree"?w*2.8:o.kind==="fallenLog"?w*.82:h+9;
   const dx=x+(w-sw)/2,dy=o.kind==="tree"?y+h-sh+4:o.kind==="fallenLog"?y+h/2-sh*.72:y-5;
   c.save();c.imageSmoothingEnabled=true;
   if(src===4)c.drawImage(depth,256+22,256,212,256,dx,dy,sw,sh);
   else c.drawImage(depth,src%3*s,Math.floor(src/3)*s,s,s,dx,dy,sw,sh);
   c.restore();return true;
  }
  const sprite=(id,dx,dy,dw,dh)=>{c.save();c.imageSmoothingEnabled=true;c.drawImage(img,id%3*s,Math.floor(id/3)*s,s,s,dx,dy,dw,dh);c.restore();};
  if(o.kind==="tree"){
   const width=w*2.7,height=w*3.2;
   sprite(o.variant%2,x+w/2-width/2,y+h-height+3,width,height);return true;
  }
  if(o.kind==="fallenLog"){sprite(2,x-6,y+h/2-w*.39,w+12,w*.78);return true;}
  if(o.kind==="bridge"){
   // Normalize actual opaque bridge bounds instead of stretching its
   // generous transparent atlas margin across the legal crossing.
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(img,256+6,512+80,234,118,x-5,y,w+10,h);c.restore();return true;
  }
  if(o.kind==="stream"){
   const brook=ravine?window.ForestBitmapArt?.["ravine-stream"]:null;
   if(brook?.width){
    // Two halves of a single rocky channel align to the unchanged stream
    // rectangles. The image's centre is hidden by the 130-unit crossing.
    const bottom=((o.y%800+800)%800)>400,half=brook.height/2;
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.imageSmoothingEnabled=true;
    c.drawImage(brook,0,bottom?half:0,brook.width,half,x,y,w,h);
    // Tiny flowing glints only, no filters, gradients or particles arrays.
    if(window.gameSettings?.graphics!=="low"&&window.gameSettings?.particles!==false)for(let i=0;i<3;i++){
     const phase=(anim*.36+i*.31+o.variant*.08)%1,xx=x+w*(.36+i*.09),yy=y+3+phase*(h-6);
     c.globalAlpha=.10+.12*Math.sin(phase*Math.PI);c.strokeStyle="#bdced0";c.lineWidth=.65;c.beginPath();c.moveTo(xx-3,yy);c.lineTo(xx+3,yy+1);c.stroke();
    }
    c.restore();return true;
   }
   const ground=window.gameSettings?.worldStyle!=="painted"&&window.ForestBitmapArt?.["ground-depth"]?.width?window.ForestBitmapArt["ground-depth"]:window.ForestBitmapArt?.ground;if(!ground||!ground.width)return false;
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.imageSmoothingEnabled=true;
   // Painted surface fills exactly actual blocked stream. Stone banks align
   // along edges, leaving the collision boundaries apparent.
   const cell=ground.width/2;c.drawImage(ground,0,cell,cell,cell,x,y,w,h);
   const stones=Math.max(2,Math.round(h/23));
   for(let j=0;j<stones;j++){const v=window.gameSettings?.worldStyle!=="painted"?Math.sin(j*12.23+o.variant)*4:0;sprite(8,x-9+v,y+j*h/stones,24+v,24-v);sprite(3,x+w-15-v,y+j*h/stones,24-v,24+v);}
   if(ravine&&window.ForestBitmapArt?.["props-regions"]?.width){
    // True narrow ravine rim: crag facets and stone contact stay within
    // blocked water, leaving the full bridge deck and entrances clear.
    for(let j=0;j<Math.ceil(h/34);j++){
     const yy=y+j*34+24,rw=21+hash(o.variant,j,822)*6;
     regionDraw(8,x+4,yy,rw,31,.85);regionDraw(8,x+w-4,yy+11,rw,29,.85);
    }
   }
   c.restore();return true;
  }
  return false;
 }
 // Genuine cave raster props align to the *unchanged* geometry. Wide
 // walls stop exactly at the cave pass; narrow curtains repeat along
 // their existing solid footprint. No new solid silhouette in the gap.
 function caveBitmap(o,x,y,w,h){
  const im=window.CaveBitmapArt?.props;
  if(o.map!==1||!im?.width||window.gameSettings?.worldStyle==="painted")return false;
  const cell=256;
  // Atlas cells have bottom-centred sprites. Crop the known transparent
  // top margins so the physical footprint and visible contact point agree.
  function sprite(id,dx,dy,dw,dh){
   const tile=caveSprite(id,dw,dh);
   if(tile)c.drawImage(tile,dx,dy,dw,dh);
  }
  c.save();c.imageSmoothingEnabled=true;
  if(o.kind==="caveWall"){
   if(o.h>o.w*2){
    // Full 120-unit vertical curtain; both end contacts remain visible.
    const n=Math.max(2,Math.round(h/32));
    for(let i=0;i<n;i++){
     const hh=h/n,base=y+(i+1)*hh;
     sprite(4,x,base-hh-23,w,hh+23);
    }
   }else{
    const left=((o.x%800+800)%800)<400;
    const flip=hash(Math.floor(o.x/800),Math.floor(o.y/800),126)>.5;
    const id=left!==flip?3:0,sh=h+(id===3?45:32);
    sprite(id,x,y+h-sh,w,sh);
   }
  }else if(o.kind==="stalagmite"){
   const sh=68+o.variant*4;sprite(1,x-3,y+h-sh,w+6,sh);
  }else if(o.kind==="crystalClump"){
   const sh=59+o.variant*5;sprite(2,x-3,y+h-sh,w+6,sh);
   if(window.gameSettings?.graphics!=="low"&&window.gameSettings?.lighting!==false&&typeof glow==="function")
    glow(x+w*.48,y+h*.40,19+Math.sin(anim*1.6+o.variant)*2,"#527c8b");
  }else if(o.kind==="dripPool"){
   sprite(5,x,y,w,h);
  }else if(o.kind==="minersLantern"){
   sprite(6,x-3,y+h-24,w+6,24);
   if(window.gameSettings?.graphics!=="low"&&window.gameSettings?.lighting!==false&&typeof glow==="function")
    glow(x+w*.5,y+h-10,23+Math.sin(anim*4+o.variant)*2,"#c18e55");
  }else if(o.kind!=="cavePass"){c.restore();return false;}
  c.restore();return true;
 }
 // Cell bounds are normalized to the exact alpha content in the atlas.
 const CAVE_PROP_BOUNDS=[[1,121,254,135],[9,2,237,254],[1,29,254,227],[1,94,254,162],[39,2,178,254],[1,129,254,127],[1,2,254,254],[1,112,254,144],[1,114,254,142]];
 const caveSprites=new Map(),CAVE_SPRITE_LIMIT=48;
 let caveSpriteSource=null;
 function caveSprite(id,w,h){
  const source=window.CaveBitmapArt?.props;
  if(!source?.width)return null;
  if(source!==caveSpriteSource){caveSprites.clear();caveSpriteSource=source;}
  // Quantize only raster bake dimensions, not position/visible footprint.
  // High/medium atlas is pre-downscaled at 2x; low uses 1x.
  const scale=window.gameSettings?.graphics==="low"?1:2;
  const dw=Math.max(2,Math.round(w/2)*2),dh=Math.max(2,Math.round(h/2)*2);
  const key=id+":"+dw+":"+dh+":"+scale;
  if(caveSprites.has(key)){const hit=caveSprites.get(key);caveSprites.delete(key);caveSprites.set(key,hit);return hit;}
  const cv=document.createElement("canvas");cv.width=dw*scale;cv.height=dh*scale;
  const g=cv.getContext("2d"),b=CAVE_PROP_BOUNDS[id];g.imageSmoothingEnabled=true;
  g.drawImage(source,id%3*256+b[0],Math.floor(id/3)*256+b[1],b[2],b[3],0,0,cv.width,cv.height);
  caveSprites.set(key,cv);
  while(caveSprites.size>CAVE_SPRITE_LIMIT)caveSprites.delete(caveSprites.keys().next().value);
  return cv;
 }

 function draw(o){
  if(o.kind==="bridgeRail")return; // represented by the bridge bitmap itself
  const x=X(o.x),y=Y(o.y),w=Math.max(1,X(o.x+o.w)-x),h=Math.max(1,Y(o.y+o.h)-y);
  if(forestBitmap(o,x,y,w,h)||caveBitmap(o,x,y,w,h))return;
  const cv=get(o,Math.max(1,Math.round(o.w)),Math.max(1,Math.round(o.h*.72)));c.drawImage(cv,x-PAD,y-HEAD,w+PAD*2,h+HEAD+FOOT);live(o,x,y,w,h);
 }
 const tall=new Set(["tree","caveWall","stalagmite","crystalClump","plagueHouse","villageWell","villageFence","deadRoot","bogMonolith","fortWall","fortTower","fortBanner","cathedralWall","cathedralPillar","cryptWall","burialObelisk","abyssColumn","voidObelisk"]);
 let foreground=[],nextForeground=0;
 function isDepth(){return window.gameSettings?.worldStyle!=="painted";}
 // One cheap grounded cast shadow per tall landmark, no light-dependent filters.
 let shadowPlate=null;
 function castShadow(o){
  const x=X(o.x),y=Y(o.y+o.h),w=o.w,h=Math.max(8,Math.min(26,o.h*.35));
  if(o.map===0&&window.ForestBitmapArt?.["props-wild"]?.width||o.map===1&&window.CaveBitmapArt?.props?.width){
   // Static soft contact bitmap. Shadow bearing drifts slowly through day,
   // but rendering only performs one transform/blit per existing solid prop.
   if(!shadowPlate){
    shadowPlate=document.createElement("canvas");shadowPlate.width=shadowPlate.height=96;
    const g=shadowPlate.getContext("2d"),v=g.createRadialGradient(48,48,1,48,48,46);
    v.addColorStop(0,"#080b09a0");v.addColorStop(.42,"#080b096d");v.addColorStop(1,"#080b0900");
    g.fillStyle=v;g.fillRect(0,0,96,96);
   }
   const phase=o.map===0&&typeof time==="number"?Math.sin(time*.008):0;
   c.save();c.translate(x+w*.5,y-h*.28);c.rotate(-.30+phase*.28);
   c.drawImage(shadowPlate,-w*.76,-h*.86,w*2.6,h*2.25);c.restore();return;
  }
  c.save();c.fillStyle="#11161955";c.beginPath();c.moveTo(x+w*.07,y-h*.45);c.lineTo(x+w*.85,y-h*.45);c.lineTo(x+w*1.35,y+h*.6);c.lineTo(x+w*.38,y+h*.8);c.closePath();c.fill();c.restore();
 }
 // Sparse low relief plates and walkable terraces. These deliberately sit
 // beneath actors, telegraphs and pickups; they are ground, not obstacles.
 // Anchor every patch to a deterministic 180px lattice, avoid solid
 // collision footprints and keep the open bridge approach untouched.
 function forestRelief(){
  const im=window.ForestBitmapArt?.["props-wild"];if(!im?.width||map!==0||!isDepth())return;
  const q=window.gameSettings?.graphics||"high",step=q==="low"?240:180,cell=256;
  const l=Math.floor((p.x-W/2-80)/step),r=Math.ceil((p.x+W/2+80)/step);
  const t=Math.floor((p.y-H/.72/2-90)/step),b=Math.ceil((p.y+H/.72/2+90)/step);
  c.save();c.imageSmoothingEnabled=true;
  for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
   const h=hash(i,j,907);if(h>(q==="low"?.56:.70))continue;
   const wx=i*step+35+hash(i,j,908)*(step-70),wy=j*step+35+hash(i,j,909)*(step-70);
   if(LocationGeometry.blocked(0,wx,wy,34))continue;
   const around=LocationGeometry.query(0,wx-95,wy-70,wx+95,wy+70,false);
   if(around.some(o=>o.kind==="bridge"||o.kind==="stream"))continue;
   const road=Math.sin(wx*.004)*85+Math.sin(wx*.011)*24+95,dist=Math.abs(wy-road-Math.round((wy-road)/420)*420);
   if(dist<45)continue;
   const k=hash(i,j,910),id=k<.25?8:k<.57?6:7,ww=id===7?48:78+hash(i,j,911)*30,hh=id===7?38:ww*.76;
   const district=window.ForestBitmapArt?.["props-regions"]?.width?window.ForestRegions?.id(wx,wy):null;
   if(district===0&&k>.24){c.globalAlpha=.88;regionDraw(2,X(wx),Y(wy),58,37,.62);continue;}
   if(district===1&&k>.18){c.globalAlpha=.88;regionDraw(5,X(wx),Y(wy),72,30,.57);continue;}
   if(district===2&&k>.20&&window.ForestLandmarks?.groundGrave(X(wx),Y(wy),62,28))continue;
   if(district===3&&k>.40){c.globalAlpha=.87;regionDraw(5,X(wx),Y(wy),54,24,.54);continue;}
   c.globalAlpha=id===7?.86:.95;
   c.drawImage(im,id%3*cell,Math.floor(id/3)*cell,cell,cell,X(wx)-ww/2,Y(wy)-hh*.67,ww,hh);
  }
  c.restore();
 }
 function caveRelief(){
  const im=window.CaveBitmapArt?.props;if(!im?.width||map!==1||!isDepth())return;
  const quality=window.gameSettings?.graphics||"high",step=quality==="low"?230:164,cell=256;
  const l=Math.floor((p.x-W/2-60)/step),r=Math.ceil((p.x+W/2+60)/step);
  const t=Math.floor((p.y-H/.72/2-60)/step),b=Math.ceil((p.y+H/.72/2+60)/step);
  c.save();c.imageSmoothingEnabled=true;
  for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
   if(hash(i,j,615)>(quality==="low"?.44:.65))continue;
   const wx=i*step+30+hash(i,j,616)*(step-60),wy=j*step+30+hash(i,j,617)*(step-60);
   if(LocationGeometry.blocked(1,wx,wy,36))continue;
   const nx=wx-400;if(Math.abs(nx-Math.round(nx/800)*800)<90)continue;
   const id=hash(i,j,618)<.46?7:8,ww=48+Math.floor(hash(i,j,619)*3)*8,hh=ww*.48;
   c.globalAlpha=.73;
   const tile=caveSprite(id,ww,hh);if(tile)c.drawImage(tile,X(wx)-ww/2,Y(wy)-hh*.5,ww,hh);
  }
  c.restore();
 }
 function regionalGroundAccents(visible){
  if(map!==0||!isDepth()||!window.ForestBitmapArt?.["props-regions"]?.width)return;
  for(const o of visible){
   if(o.kind!=="tree")continue;
   const region=window.ForestRegions.id(o.x+o.w/2,o.y+o.h/2);
   if(region!==1&&region!==2)continue;
   // Low broken grave slabs or collapsed paving around an existing solid
   // monument. Draw beneath actors, outside paths and all blockers.
   for(const side of [-1,1]){
    const wx=o.x+o.w/2+side*(o.w*.8+15),wy=o.y+o.h+12+(side===1?10:0);
    if(LocationGeometry.blocked(0,wx,wy,5))continue;
    if(LocationGeometry.query(0,wx-24,wy-18,wx+24,wy+18,false).some(q=>q.kind==="bridge"||q.kind==="stream"))continue;
    const x=X(wx),y=Y(wy);if(x<-45||x>W+45||y<-40||y>H+40)continue;
    if(region===2)window.ForestLandmarks?.groundGrave(x,y,38,19);
    else regionDraw(5,x,y,40,20,.55);
   }
  }
 }
 function drawUntil(depth){while(nextForeground<foreground.length&&foreground[nextForeground].y+foreground[nextForeground].h<=depth){const o=foreground[nextForeground++];c.save();const wild=o.map===0&&window.ForestBitmapArt?.["props-wild"]?.width;
  const cave=o.map===1&&window.CaveBitmapArt?.props?.width;
  // Cave walls are substantially wider than tree trunks. Only fade an
  // actually overlapping silhouette; a hero in the open passage must
  // still see both intact walls on its sides.
  if(o.y+o.h>p.y&&(cave?(p.x>=o.x-5&&p.x<=o.x+o.w+5&&o.y-p.y<105):(Math.abs(o.x+o.w/2-p.x)<o.w*(wild?(window.ForestBitmapArt?.["props-regions"]?.width?1.65:1.38):.8)&&o.y-p.y<(wild?160:115))))c.globalAlpha=.24;draw(o);c.restore();}}
 function finish(){drawUntil(Infinity);foreground=[];nextForeground=0;}
 function world(){
  foreground=[];nextForeground=0;
  forestRelief();caveRelief();
  if(typeof MorbiusTrail!=="undefined")MorbiusTrail.drawWorld();
  const visible=LocationGeometry.query(map,p.x-W/2-100,p.y-H/.72/2-150,p.x+W/2+100,p.y+H/.72/2+150,false);
  // Foot-depth sorting avoids a high object covering a nearer bridge edge.
  visible.sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  regionalGroundAccents(visible);
  if(map===0)for(const o of visible)if(o.kind==="stream")draw(o);
  for(const o of visible){if(map===0&&o.kind==="stream")continue;if(isDepth()&&tall.has(o.kind)){castShadow(o);foreground.push(o);}else draw(o);}
 }
 // Preserve the familiar slow cavern mist, pre-bake its radial mask
 // once instead of allocating five gradients on every rendered frame.
 let caveMist=null;
 function caveFog(){
  if(map!==1||!isDepth()||!window.CaveBitmapArt?.ground?.width)return false;
  if(window.gameSettings?.fog===false)return true;
  if(!caveMist){
   caveMist=document.createElement("canvas");caveMist.width=caveMist.height=128;
   const g=caveMist.getContext("2d"),v=g.createRadialGradient(64,64,0,64,64,64);
   v.addColorStop(0,"#acbccc13");v.addColorStop(1,"#acbccc00");g.fillStyle=v;g.fillRect(0,0,128,128);
  }
  const n=window.gameSettings?.graphics==="low"?3:5;
  for(let i=0;i<n;i++){
   const x=(i*87+anim*5)%(W+160)-80,y=(i*71+Math.cos(anim*.25+i)*14)%H;
   c.drawImage(caveMist,x-80,y-80,160,160);
  }
  return true;
 }
 return Object.freeze({world,draw,drawUntil,finish,isDepth,caveFog,caveCacheSize:()=>caveSprites.size,regionCacheSize:()=>regionSprites.size,cacheSize:()=>atlas.size,clearCache:()=>{atlas.clear();caveSprites.clear();regionSprites.clear();}});
})();
