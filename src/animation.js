// GRIMBORN | animation
const AnimationState=(()=>{
let corpses=[],stains=[],attackTimer=0,facing=1,lastPlayerX=0,lastPlayerY=0,moving=false;
GameEvents.on("run:beforeStart",()=>{corpses=[];stains=[];attackTimer=0;facing=1;lastPlayerX=0;lastPlayerY=0;});
GameEvents.on("player:shoot",target=>{attackTimer=anim+.16;if(target)facing=target.x>=p.x?1:-1;});
GameEvents.on("enemy:death",enemy=>{
  corpses.push({
   x:enemy.x,
   y:enemy.y,
   type:enemy.type,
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
 let dx=p.x-lastPlayerX;
 let dy=p.y-lastPlayerY;

 moving=Math.abs(dx)+Math.abs(dy)>.015;

 if(dx>.015)facing=1;
 if(dx<-.015)facing=-1;

 lastPlayerX=p.x;
 lastPlayerY=p.y;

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

  c.rotate(age*2.4);

  let sprite=GraphicsPacks.deathSprite(s.type);

  if(sprite){

   let size=s.type===4?54:27;

   c.drawImage(
    sprite,
    -size/2,
    -size,
    size,
    size
   );
  }

  c.restore();
 }
}


return Object.freeze({get attackTimer(){return attackTimer;},get facing(){return facing;},get moving(){return moving;},updateMovement,drawDeaths});
})();
