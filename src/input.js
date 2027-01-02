// GRIMBORN | input
let liveSpaceHeld=false;
function release(){
stick=null;window.MobileControls?.end();
mx=my=0;
keys={};liveSpaceHeld=false;
}

// Prevent browser gestures on the play surface only. Menus retain normal scrolling.
const stopPlayGesture=e=>{if(state==="play"&&e.cancelable)e.preventDefault();};
canvas.addEventListener("touchmove",stopPlayGesture,{passive:false});
canvas.addEventListener("gesturestart",stopPlayGesture,{passive:false});
canvas.addEventListener("gesturechange",stopPlayGesture,{passive:false});
canvas.addEventListener("pointerdown",e=>{
if(state!=="play")return;
if(e.cancelable)e.preventDefault();
if(stick)return;
const control=window.MobileControls?.start(e.clientX,e.clientY);
if(window.MobileControls&&!control)return;
stick={x:control?.x??e.clientX,y:control?.y??e.clientY,id:e.pointerId};
try{canvas.setPointerCapture(e.pointerId);}catch{}
});

canvas.addEventListener("pointermove",e=>{
if(!stick||stick.id!==e.pointerId)return;
if(e.cancelable)e.preventDefault();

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
addEventListener("pointerup",end);
addEventListener("pointercancel",end);
addEventListener("blur",()=>{release();});

const dashInputButton=$("dash");
let dashClickGuardUntil=-Infinity,dashPointerOwner=null;
const dashClickClock=()=>window.performance?.now?.()??Date.now();
function guardDashClick(){dashClickGuardUntil=dashClickClock()+350;}
dashInputButton.addEventListener("pointerdown",e=>{
e.preventDefault();
dashPointerOwner=e.pointerId??null;guardDashClick();
dash();
});
function endDashPointer(e){
 if(dashPointerOwner===null||dashPointerOwner!==e.pointerId)return;
 dashPointerOwner=null;guardDashClick();
}
dashInputButton.addEventListener("pointerup",endDashPointer);
dashInputButton.addEventListener("pointercancel",endDashPointer);
dashInputButton.addEventListener("lostpointercapture",endDashPointer);
// Native touch/mouse/pen already fired on pointerdown. A keyboard or
// assistive activation can supply a detail=0 click without a pointer event.
// Suppress pointer-origin metadata and a brief follow-up lacking metadata,
// so one touch cannot instantly send Malkar back to his newly made echo.
dashInputButton.onclick=e=>{
 if(e.detail!==0||e.pointerType||e.sourceCapabilities?.firesTouchEvents||dashClickClock()<dashClickGuardUntil)return;
 dash();
};
dashInputButton.addEventListener("keydown",e=>{
 if(e.code==="Enter"&&!e.repeat)dashClickGuardUntil=-Infinity;
});

$("ultimate").addEventListener("pointerdown",e=>{e.preventDefault();ultimate();});
$("ultimate").onclick=e=>{if(e.detail===0)ultimate();};
$("pause").onclick=pause;

addEventListener("keydown",e=>{
const focused=e.target;
if(focused?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(focused?.tagName)||focused?.closest?.("[contenteditable=true]"))return;
if(window.MobileControls?.active())return;
// Space is the free-play dash shortcut, except while a different visible
// HUD action has keyboard focus. Let that real button's native activation
// run once on keyup instead of spending a dash (or returning to Malkar's
// echo) and canceling the pause, ultimate, quest or portal action.
if(state==="play"&&e.code==="Space"&&["ultimate","pause","sideQuestInteract","portalEnter"].some(id=>focused===$(id)&&!focused.classList.contains("hidden")))return;
if(state==="intro"&&["Enter","Space","Escape"].includes(e.code)){e.preventDefault();skipRunIntroduction();return;}
// Auto-repeat is not a new press. A held key that skipped the intro,
// crossed a pause/upgrade, or lost its input owner must not spend a dash
// on returning to play. Preserve uninterrupted live-play Space holds.
if(state==="play"&&e.code==="Space"){
 if(e.repeat&&!liveSpaceHeld){e.preventDefault();return;}
 if(!e.repeat)liveSpaceHeld=true;
}
// Only a fresh movement press in live play may acquire a movement key.
// A pause/level-up/blur releases input; stale OS repeats must not restart
// walking, and a key pressed while a menu is open is not gameplay input.
if(["KeyA","KeyD","KeyW","KeyS","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.code)){
 if(state!=="play")return;
 if(e.repeat&&!keys[e.code]){e.preventDefault();return;}
}
keys[e.code]=true;

if(state==="play"&&e.code==="KeyE"&&!e.repeat){e.preventDefault();sideQuestInteraction();}
if(state==="play"&&e.code==="KeyQ"&&!e.repeat){e.preventDefault();ultimate();}
if(state==="play"&&e.code==="Space"&&!(hero===7&&e.repeat)){
e.preventDefault();
if(focused===dashInputButton)guardDashClick();
dash();
}

if(e.code==="Escape"&&!e.repeat){
if(state==="pause")resume();
else pause();
}
});

addEventListener("keyup",e=>{
keys[e.code]=false;
if(e.code==="Space")liveSpaceHeld=false;
if(e.code==="Space"&&e.target===dashInputButton)guardDashClick();
});

// Browser navigation/BFCache may deliver pagehide in addition to, or without
// a visibility event. One suspended interval owns one save attempt; the
// normal store() path still protects another tab's more recent profile.
let inputPageSuspended=false;
function suspendInputPage(){
 if(state==="play")pause();else{
  release();
  // A visible level-up panel keeps the score playing; intro has its own
  // effects while transport is paused. Silence either on suspension.
  if((state==="upgrade"||state==="intro")&&!inputPageSuspended)soundtrack.pause();
 }
 if(inputPageSuspended)return;
 inputPageSuspended=true;store();
}
document.addEventListener("visibilitychange",()=>{
 if(document.hidden)suspendInputPage();else inputPageSuspended=false;
});
addEventListener("pagehide",suspendInputPage);
addEventListener("pageshow",e=>{
 if(!e.persisted)return; // fresh pageshow is not a suspended run
 // A restored page must never carry an old finger or resume play on its own.
 // Backstop a navigation whose earlier hide callback was not delivered.
 if(state==="play")suspendInputPage();else release();
 inputPageSuspended=!!document.hidden;
});
