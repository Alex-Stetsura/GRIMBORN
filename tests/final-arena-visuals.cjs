"use strict";
const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const calls=[];
const c=new Proxy({},{
 get(o,k){if(k in o)return o[k];return (...args)=>{assert(args.filter(v=>typeof v==="number").every(Number.isFinite),String(k));calls.push([k,...args]);};},
 set(o,k,v){assert(typeof v!=="number"||Number.isFinite(v),String(k));o[k]=v;calls.push([k,v]);return true;}
});
const sandbox={c,W:390,H:640,cameraX:450,cameraY:0,anim:12.4};
sandbox.Math=Object.create(Math);sandbox.Math.random=()=>{throw Error("visuals consumed gameplay RNG")};
sandbox.X=x=>Math.round(sandbox.W/2+x-sandbox.cameraX);
sandbox.Y=y=>Math.round(sandbox.H/2+(y-sandbox.cameraY)*.72);
sandbox.GuardianArena={buffed:e=>!!e.buffed};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,"../src/final-arena-visuals.js"),"utf8"),sandbox);
const V=vm.runInContext("FinalArenaVisuals",sandbox),arena={active:true,x:0,y:0,radius:470,map:0,startedAt:1800,auraActive:false,auraRadius:340,auraX:430,auraY:0};
let signatures=[];
for(let map=0;map<8;map++){
 arena.map=map;calls.length=0;assert(V.ground(arena));assert(V.overlay(arena));assert(calls.some(a=>a[0]==="fillRect"));assert(calls.some(a=>a[0]==="translate"));assert(calls.length<2800,"draw only visible elements");
 const trace=JSON.stringify(calls);signatures.push(trace);calls.length=0;V.ground(arena);V.overlay(arena);assert.equal(JSON.stringify(calls),trace,"deterministic paint");
}
assert.equal(new Set(signatures).size,8,"eight distinct thematic visuals");
arena.active=false;calls.length=0;assert(!V.ground(arena));assert(!V.overlay(arena));assert.equal(calls.length,0);
arena.active=true;sandbox.cameraX=0;sandbox.W=200;sandbox.H=240;calls.length=0;assert(V.ground(arena));assert(V.overlay(arena));assert.equal(calls.length,0,"camera deep inside arena should not paint boundary");
sandbox.cameraX=450;sandbox.W=390;sandbox.H=640;arena.auraActive=true;calls.length=0;assert(V.overlay(arena));assert(calls.some(a=>a[0]==="ellipse"&&a[3]===46),"visible Guardian halo independent of boundary");
calls.length=0;assert(V.buffed({x:460,y:0,buffed:true},arena));assert(calls.some(a=>a[0]==="ellipse"&&a[3]===24),"visible boss buff marker");
calls.length=0;assert(!V.buffed({x:460,y:0,buffed:false},arena));assert.equal(calls.length,0);
arena.auraActive=false;assert(!V.buffed({x:460,y:0,buffed:true},arena));assert.equal(calls.length,0);
console.log("PASS all 8 map-specific perimeter styles, visibility culling, deterministic no-RNG drawing, guardian aura and buffed boss chevrons");
