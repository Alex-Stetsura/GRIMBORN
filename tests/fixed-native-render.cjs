"use strict";
const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),{performance}=require("node:perf_hooks"),{createCanvas}=require("@napi-rs/canvas"),assert=require("node:assert/strict");
const asset=path.join(__dirname,"..");
const box={performance,console:{log(){}},document:{createElement(){return createCanvas(32,32)}}};box.window=box;box.globalThis=box;vm.createContext(box);
for(const s of ["src/coop-native-render-globals.js","src/events.js","src/location-geometry.js","src/location-visuals.js","src/map-enemy-visuals.js","src/guardian-visuals.js","src/weather.js","src/visual-polish.js","src/light-atlas.js","src/renderer.js","graphics.js","terrain.js","src/coop-native-visuals.js"])vm.runInContext(fs.readFileSync(path.join(asset,s),"utf8"),box,{filename:s});
const V=box.GrimbornCoopVisuals,field=createCanvas(390,844);field.style={};
const w={tick:100,renderTime:3.3,map:0,host:{hero:0,x:0,y:0,hp:100,max:100,moving:true,dx:1,dy:0},guest:{hero:2,x:0,y:10,hp:100,max:100},enemies:[],shots:[],hazards:[],gems:[]};
for(let i=0;i<20;i++){w.guest.x=i*15;w.renderTime+=.02;V.draw(field,w,"host",{width:390,height:844,graphics:"medium"});assert.equal(field.width,195);assert.equal(field.height,422);}
const stats=V.stats(field);assert.equal(stats.frames,20);assert.equal(stats.backingResizes,1);assert.equal(stats.backgroundBuilds,1);
V.draw(field,w,"guest",{width:390,height:844,graphics:"medium"});assert.equal(vm.runInContext("p.x",box),w.guest.x);
w.map=1;w.renderTime+=.02;V.draw(field,w,"guest",{width:390,height:844,graphics:"medium"});assert.equal(V.stats(field).frames,22);
console.log("PASS fixed original native resolution, one resize despite separation, every same-tick frame, independent local camera, both maps.");
