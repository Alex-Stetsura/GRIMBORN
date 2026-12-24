// Dark-fantasy presentation pass: no gameplay state, timers, assets or RNG.
// A single cached vignette at screen resolution; all combat effects remain above it.
const VisualPolish=(()=>{
 const tones=[[.035,"#0b1514"],[.045,"#101a23"],[.04,"#270e14"],[.045,"#10291e"],[.04,"#321c0f"],[.045,"#1b172e"],[.045,"#2c2514"],[.055,"#241128"]];
 let tint=null,cacheKey="";
 function ground(){
  const q=window.gameSettings?.graphics||"high";
  if(q==="low"||window.gameSettings?.lighting===false||W<=0||H<=0)return;
  const m=map|0,key=W+"x"+H+":"+m;
  if(key!==cacheKey){
   tint=document.createElement("canvas");tint.width=W;tint.height=H;
   const tc=tint.getContext("2d"),a=tones[m]||tones[0],r=Math.hypot(W,H)*.56;
   if(!tc)return;
   tc.fillStyle=a[1];tc.globalAlpha=a[0];tc.fillRect(0,0,W,H);tc.globalAlpha=1;
   const g=tc.createRadialGradient(W/2,H*.49,Math.min(W,H)*.25,W/2,H*.49,r);
   g.addColorStop(0,"#00000000");g.addColorStop(.55,"#00000005");g.addColorStop(1,"#07070d43");
   tc.fillStyle=g;tc.fillRect(0,0,W,H);cacheKey=key;
  }
  c.drawImage(tint,0,0);
 }
 function ambient(sky){
  if(window.gameSettings?.graphics==="low")return sky;
  const hue=[[2,4,0],[0,2,6],[9,0,0],[0,9,3],[8,3,0],[4,2,9],[7,5,0],[5,0,11]][map]||[0,0,0];
  const forestRelief=map===0&&window.gameSettings?.worldStyle!=="painted"&&window.ForestBitmapArt?.["ground-wild"]?.width;
  const caveRelief=map===1&&window.gameSettings?.worldStyle!=="painted"&&window.CaveBitmapArt?.ground?.width;
  return {r:Math.min(255,sky.r+hue[0]),g:Math.min(255,sky.g+hue[1]),b:Math.min(255,sky.b+hue[2]),a:Math.max(forestRelief?.35:caveRelief?.34:.38,sky.a-(forestRelief?.19:caveRelief?.23:map>=3?.15:.13))};
 }
 function gem(g,x,y){
  if(x<-10||x>W+10||y<-10||y>H+10)return;
  if(window.gameSettings?.graphics==="low"){rect(x-2,y-3,5,5,"#2484a4");rect(x-1,y-5,3,5,"#8afcff");return;}
  const phase=anim*2.7+(g.x+g.y)*.035,cy=y-3+Math.sin(phase)*.7;
  c.fillStyle="#152d3c";c.fillRect(x-3,y+1,7,2);
  c.fillStyle="#286e92";c.beginPath();c.moveTo(x,cy-5);c.lineTo(x+4,cy);c.lineTo(x,cy+4);c.lineTo(x-3,cy);c.closePath();c.fill();
  c.fillStyle="#8bdde7";c.beginPath();c.moveTo(x,cy-4);c.lineTo(x+2,cy);c.lineTo(x,cy+1);c.lineTo(x-2,cy);c.closePath();c.fill();
  if(Math.sin(phase)>.80){c.fillStyle="#d6f9ed";c.fillRect(x,cy-4,1,1);}
 }
 function damageText(f,x,y){
  if(window.gameSettings?.damageNumbers===false||x<-24||x>W+24||y<-18||y>H+18)return;
  if(window.gameSettings?.graphics==="low"){c.fillStyle=f.color;c.font="bold 8px monospace";c.fillText(f.text,x,y);return;}
  c.save();c.font="bold 9px ui-monospace,monospace";c.lineWidth=2;c.strokeStyle="#171018b8";c.strokeText(f.text,x,y);c.fillStyle=f.color;c.fillText(f.text,x,y);c.restore();
 }
 function spark(f,x,y){
  if(x<-10||x>W+10||y<-10||y>H+10)return;
  if(window.gameSettings?.graphics==="low"||(!f.vx&&!f.vy)){rect(x,y,2,2,f.color);return;}
  c.strokeStyle=f.color;c.lineWidth=f.life>.2?1.5:1;c.beginPath();c.moveTo(x,y);c.lineTo(x-(f.vx||0)*.055,y-(f.vy||0)*.04);c.stroke();
  if(f.life>.25){c.fillStyle=f.color;c.fillRect(x,y,2,2);}
 }
 return Object.freeze({ground,ambient,gem,damageText,spark});
})();
