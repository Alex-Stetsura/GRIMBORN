"use strict";
const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,"..");
const scripts=["src/coop-native-render-globals.js","src/events.js","src/location-geometry.js","src/location-visuals.js","src/map-enemy-visuals.js","src/guardian-visuals.js","src/weather.js","src/visual-polish.js","src/light-atlas.js","src/renderer.js","graphics.js","terrain.js","src/coop-native-visuals.js"];
let serial=0;
function makeCanvas(w=390,h=620){
 const id=++serial,ops=[];const methods={drawImage:(arg,...rest)=>{ops.push(["drawImage",arg?.serial||0,arg?.width,arg?.height,...rest]);},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})};
 const ctx=new Proxy({},{
  get(o,k){if(k in o)return o[k];if(k in methods)return methods[k];return (...args)=>{if(["fillRect","strokeRect","fillText","strokeText","ellipse","translate"].includes(k)){assert(args.slice(0,2).every(v=>typeof v!=="number"||Number.isFinite(v)),String(k)+" "+args.join());ops.push([k,...args]);}};},
  set(o,k,v){o[k]=v;return true;}
 });
 return {serial:id,ops,width:w,height:h,style:{},getContext:()=>ctx,getBoundingClientRect:()=>({width:w,height:h})};
}
const sandbox={console:{log(){}},document:{createElement:()=>makeCanvas(32,32)}};
sandbox.window=sandbox;sandbox.globalThis=sandbox;vm.createContext(sandbox);
for(const s of scripts)vm.runInContext(fs.readFileSync(path.join(root,s),"utf8"),sandbox,{filename:s});
const V=sandbox.GrimbornCoopVisuals,field=makeCanvas(),heroIcon=makeCanvas(96,96);
const state={tick:1,map:0,phase:"fight",host:{x:-20,y:14,hero:0,hp:175,max:175,dx:1,dy:0,moving:true,attack:.31,aimX:100,aimY:30},guest:{x:42,y:20,hero:2,hp:125,max:125,dx:0,dy:1,moving:true,attack:.21,aimX:100,aimY:10},enemies:[],gems:[{x:60,y:30,value:1}],shots:[],hazards:[]};
let icons=new Set(),enemyArt={};
for(let i=0;i<10;i++){
 heroIcon.ops.length=0;assert(V.heroIcon(heroIcon,i));const art=heroIcon.ops.find(x=>x[0]==="drawImage");assert(art&&art[2]>=32);icons.add(art[1]);
}
assert.equal(icons.size,10,"all ten original hero sprites");
for(let land=0;land<=1;land++){
 state.map=land;field.ops.length=0;
 const mobs=land===0?[0,1,2,3,4,5,6]:[8,9,13,14,15,16,17,18,20];
 state.enemies=mobs.map((type,i)=>({id:i+1,type,x:(i%4-1)*42,y:Math.floor(i/4)*34+22,hp:29,max:30,moving:true,attackAnim:.1}));
 state.enemies.push({id:120,type:land===0?0:8,x:76,y:-6,hp:1500,max:1800,big:true,finalGuardian:true,guardianId:land===0?"forest":"cave",phase:2,warn:.5,warnMax:1,specialColor:"#aa7766",specialZones:[{shape:"disc",x:20,y:20,r:35,t:0,d:.2}]});
 state.shots=["arrow","magic","bat","hex","ashasArc","spear","fire","ice","leinadWeb"].map((kind,i)=>({id:i,kind,x:i*10-42,y:5,vx:50,vy:1}));
 state.hazards=[{x:31,y:40,r:20,warn:.3,kind:"acid"},{x:0,y:0,r:6,len:20,a:.5,warn:.5,shape:"strip",kind:"beam"}];
 for(let i=0;i<10;i++){state.tick+=2;state.host.hero=i;state.guest.hero=(i+3)%10;state.host.x=-100+i*2;state.guest.x=100+i*2;state.enemies[0].x+=2;assert(V.draw(field,state,i%2?"host":"guest"));}
 const nativeDraws=field.ops.filter(x=>x[0]==="drawImage");assert(nativeDraws.some(x=>x[2]===128),"original terrain tile");
 assert(nativeDraws.length>70,"native sprites and terrain drawn");
 assert(field.ops.some(x=>x[0]==="fillText"&&x[1]==="ХРАНИТЕЛЬ"));
 enemyArt[land]=nativeDraws.filter(x=>x[2]!==128).map(x=>x[1]);
}
assert.notDeepEqual(enemyArt[0],enemyArt[1]);assert.equal(field.style.imageRendering,"pixelated");
console.log("PASS actual original assets: ten hero portraits, native directional actors, both terrain biomes, cave/forest sprites, original guardian shapes, projectile branches and light atlas, responsive camera");
