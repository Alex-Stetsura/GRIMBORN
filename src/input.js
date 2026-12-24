// GRIMBORN | input
function release(){
stick=null;
mx=my=0;
keys={};
}

canvas.addEventListener("pointerdown",e=>{
if(state!=="play"||stick)return;
stick={x:e.clientX,y:e.clientY,id:e.pointerId};
try{canvas.setPointerCapture(e.pointerId);}catch{}
});

canvas.addEventListener("pointermove",e=>{
if(!stick||stick.id!==e.pointerId)return;
if(e.cancelable)e.preventDefault();

let dx=e.clientX-stick.x;
let dy=e.clientY-stick.y;
let n=Math.max(40,Math.hypot(dx,dy));

mx=dx/n;
my=dy/n;
// The sprite and an immediately pressed dash both follow the current joystick.
const inputLength=Math.hypot(mx,my);
if(inputLength>.05){p.dx=mx/inputLength;p.dy=my/inputLength;}
});

function end(e){
if(stick&&stick.id===e.pointerId)release();
}

canvas.addEventListener("pointerup",end);
canvas.addEventListener("pointercancel",end);
canvas.addEventListener("lostpointercapture",end);
addEventListener("pointerup",end);
addEventListener("pointercancel",end);
addEventListener("blur",()=>{release();});

$("dash").addEventListener("pointerdown",e=>{
e.preventDefault();
dash();
});

$("pause").onclick=pause;

addEventListener("keydown",e=>{
// Text and selection controls belong to the browser, never the combat hotkeys.
const focused=e.target;
if(focused?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(focused?.tagName)||focused?.closest?.("[contenteditable=true]"))return;
if(state==="intro"&&["Enter","Space","Escape"].includes(e.code)){e.preventDefault();skipRunIntroduction();return;}
keys[e.code]=true;

if(state==="play"&&e.code==="KeyE"&&!e.repeat){e.preventDefault();sideQuestInteraction();}
if(state==="play"&&e.code==="KeyQ"&&!e.repeat){e.preventDefault();ultimate();}
if(state==="play"&&e.code==="Space"){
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
