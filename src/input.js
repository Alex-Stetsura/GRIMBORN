// GRIMBORN | input
function release(){
stick=null;window.MobileControls?.end();
mx=my=0;
keys={};
}

canvas.addEventListener("pointerdown",e=>{
if(state!=="play"||stick)return;
const control=window.MobileControls?.start(e.clientX,e.clientY);
if(window.MobileControls&&!control)return;
stick={x:control?.x??e.clientX,y:control?.y??e.clientY,id:e.pointerId};
canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove",e=>{
if(!stick||stick.id!==e.pointerId)return;

let dx=e.clientX-stick.x;
let dy=e.clientY-stick.y;
let n=Math.max(window.MobileControls?.radius()??40,Math.hypot(dx,dy));

mx=dx/n;
my=dy/n;window.MobileControls?.move(mx,my);
// The sprite and an immediately pressed dash both follow the current joystick.
const inputLength=Math.hypot(mx,my);
if(inputLength>.05){p.dx=mx/inputLength;p.dy=my/inputLength;}
});

function end(e){
if(stick&&stick.id===e.pointerId){stick=null;mx=my=0;window.MobileControls?.end();}
}

canvas.addEventListener("pointerup",end);
canvas.addEventListener("pointercancel",end);
canvas.addEventListener("lostpointercapture",end);

$("dash").addEventListener("pointerdown",e=>{
e.preventDefault();
dash();
});

$("ultimate").addEventListener("pointerdown",e=>{e.preventDefault();ultimate();});
$("ultimate").onclick=e=>{if(e.detail===0)ultimate();};
$("pause").onclick=pause;

addEventListener("keydown",e=>{
if(window.MobileControls?.active())return;
if(state==="intro"&&["Enter","Space","Escape"].includes(e.code)){e.preventDefault();skipRunIntroduction();return;}
keys[e.code]=true;

if(e.code==="KeyE"&&!e.repeat){e.preventDefault();sideQuestInteraction();}
if(e.code==="KeyQ"&&!e.repeat){e.preventDefault();ultimate();}
if(e.code==="Space"){
e.preventDefault();
dash();
}

if(e.code==="Escape"&&!e.repeat){
if(state==="pause")resume();
else pause();
}
});

addEventListener("keyup",e=>{
keys[e.code]=false;
});

document.addEventListener("visibilitychange",()=>{
if(document.hidden){
pause();
store();
}
});
