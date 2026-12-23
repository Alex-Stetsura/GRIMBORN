// GRIMBORN | animation
const AnimationState=(()=>{
const attackDurations=[.31,.24,.21,.27];
let corpses=[],stains=[],attackTimer=0,attackStart=-1,attackDuration=.24,
    attackDX=1,attackDY=0,facing=1,direction=1,dx=1,dy=0,lastPlayerX=0,lastPlayerY=0,moving=false;
function normalizeFacing(){
 const nx=Number.isFinite(p?.dx)?p.dx:1,ny=Number.isFinite(p?.dy)?p.dy:0,n=Math.hypot(nx,ny);
 if(n>.01){dx=nx/n;dy=ny/n;}
 facing=dx<0?-1:1;
 direction=Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);
}
GameEvents.on("run:beforeStart",()=>{corpses=[];stains=[];attackTimer=0;attackStart=-1;attackDX=dx=1;attackDY=dy=0;facing=direction=1;lastPlayerX=0;lastPlayerY=0;moving=false;});
GameEvents.on("player:shoot",()=>{
 normalizeFacing();
 attackDX=dx;attackDY=dy;attackDuration=attackDurations[hero]||.24;attackStart=anim;attackTimer=anim+attackDuration;
});
GameEvents.on("enemy:death",enemy=>{
  corpses.push({
   x:enemy.x,
   y:enemy.y,
   type:enemy.type,big:enemy.big,
   born:anim
  });

  if(enemy.type!==1){

   stains.push({
    x:enemy.x,
    y:enemy.y,
    color:enemy.type===0?
     "#665949":"#681f2c",
    born:anim
   });
  }

  if(corpses.length>24){
   corpses.shift();
  }

  if(stains.length>80){
   stains.shift();
  }

  if(enemy.big&&
   window.gameSettings?.shake!==false&&
   typeof screenShake!=="undefined"){

   screenShake=7;
  }
});
function updateMovement(){
 const mx=p.x-lastPlayerX,my=p.y-lastPlayerY;
 moving=state==="play"&&Math.abs(mx)+Math.abs(my)>.015;
 normalizeFacing();
 lastPlayerX=p.x;lastPlayerY=p.y;
}
function drawDeaths(){

 stains=stains.filter(
  s=>anim-s.born<20
 );

 for(let s of stains){

  let age=anim-s.born;

  let x=X(s.x);
  let y=Y(s.y);

  if(x<-25||x>W+25||
     y<-25||y>H+25)continue;

  c.save();

  c.globalAlpha=.65*
   Math.min(1,(20-age)/5);

  rect(x-4,y-2,9,4,s.color);
  rect(x-2,y-4,5,7,s.color);
  rect(x+5,y,3,2,s.color);
  rect(x-7,y+2,2,2,s.color);

  c.restore();
 }

 corpses=corpses.filter(
  s=>anim-s.born<.65
 );

 for(let s of corpses){

  let age=anim-s.born;

  c.save();

  c.globalAlpha=Math.max(
   0,1-age/.65
  );

  c.translate(X(s.x),Y(s.y));

  if(s.type===0)c.rotate(age*3.2);
  if(s.type===1){c.translate(0,-age*13);c.scale(1+age*.4,1+age*.25);}
  if(s.type===2)c.scale(1+age*.55,Math.max(.4,1-age*.6));
  if(s.type===3)c.rotate(age*1.65);
  if(s.type===5)c.rotate(-age*2.6);
  if(s.type===6)c.translate(0,-age*8);

  let sprite=GraphicsPacks.deathSprite(s.type);

  if(sprite){

   let size=s.big?54:27;

   c.drawImage(
    sprite,
    -size/2,
    -size,
    size,
    size
   );
  }

  // Separate death accents for each creature family; bounded by corpse count.
  if(window.gameSettings?.particles!==false){
   const palette=["#b7b2a1","#9bdce3","#e85a43","#8b95a9","#c8535c","#d4b377","#b79af1","#d74872"];
   c.fillStyle=palette[s.type]||"#b5a28a";
   for(let j=0;j<4;j++){const a=j*Math.PI/2+s.type*.4,dist=5+age*(s.type===1?35:25);c.fillRect(Math.cos(a)*dist,Math.sin(a)*dist-age*(s.type===6?15:6),2,2);}
  }
  c.restore();
 }
}


return Object.freeze({get attackTimer(){return attackTimer;},get attackProgress(){return attackStart<0||anim>=attackTimer?-1:(anim-attackStart)/attackDuration;},get attackDX(){return attackDX;},get attackDY(){return attackDY;},get facing(){return facing;},get direction(){return direction;},get dx(){return dx;},get dy(){return dy;},get moving(){return moving;},updateMovement,drawDeaths});
})();
