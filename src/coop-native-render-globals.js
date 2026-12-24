// Standalone co-op renderer bridge. Load ONLY in co-op page, never alongside
// solo state.js. The unmodified original renderer modules resolve these
// presentation globals, not the live campaign, saves or the simulation.
let c=null,d=null,dark=null,W=0,H=0,hero=0,p={x:0,y:0,hp:1,max:1},
    anim=0,time=0,map=0,state="play",lights=[],AcidTrails=[];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function hash(x,y){
 let n=Math.sin(x*127.1+y*311.7)*43758.5453;
 return n-Math.floor(n);
}
const weaponDefinitions=new Map(); // renderer uses original built-in projectile branches
// A per-draw view of each server-owned actor. No client attacks or movement
// simulation. The same original directional sprite and attack-pose renderer
// can draw both heroes independently.
let coopAnimPose={moving:false,attackProgress:-1,attackDX:1,attackDY:0,dx:1,dy:0,direction:1,webVisual:-1,dashVisual:null};
const AnimationState={
 get moving(){return coopAnimPose.moving;},
 get attackProgress(){return coopAnimPose.attackProgress;},
 get attackDX(){return coopAnimPose.attackDX;},
 get attackDY(){return coopAnimPose.attackDY;},
 get dx(){return coopAnimPose.dx;},
 get dy(){return coopAnimPose.dy;},
 get direction(){return coopAnimPose.direction;},
 get webVisual(){return coopAnimPose.webVisual;},
 get dashVisual(){return coopAnimPose.dashVisual;},
 updateMovement(){},
 drawDeaths(){}
};
window.gameSettings={graphics:"medium",lighting:true,particles:true};
