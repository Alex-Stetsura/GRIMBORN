import vm from "node:vm";import fs from "node:fs";import assert from "node:assert/strict";
let listener={},dashCount=0,ult=0,interact=0;
const el={addEventListener(){}};
const ctx=vm.createContext({canvas:el,$:()=>el,document:{addEventListener(){}},addEventListener:(name,fn)=>listener[name]=fn,stick:null,mx:0,my:0,keys:{},state:"menu",pause(){},resume(){},dash(){dashCount++},ultimate(){ult++},sideQuestInteraction(){interact++}});
vm.runInContext(fs.readFileSync(new URL("../../src/input.js",import.meta.url),"utf8"),ctx);
for(const code of ["KeyQ","KeyE","Space","KeyW","Escape"]){let blocked=0;listener.keydown({code,target:{tagName:"INPUT"},preventDefault(){blocked++}});assert.equal(blocked,0);assert.equal(ctx.keys[code],undefined);}
ctx.state="play";for(const code of ["KeyQ","KeyE","Space"]){let blocked=0;listener.keydown({code,target:{tagName:"CANVAS"},preventDefault(){blocked++}});assert.equal(blocked,1);}
assert.deepEqual([dashCount,ult,interact],[1,1,1]);console.log("PASS text inputs retain Q/E/space and combat hotkeys remain functional");
