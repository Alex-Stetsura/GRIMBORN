const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=fs.readFileSync(require("node:path").resolve(__dirname,"../src/animation.js"),"utf8");
const ctx=vm.createContext({console,Math,window:{gameSettings:{graphics:"high",particles:true}},anim:0,state:"play",p:{x:240,y:220,dx:1,dy:0},hero:0,screenShake:0,W:500,H:500,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),X:x=>x,Y:y=>y,GameEvents:{events:{},on(k,f){(this.events[k]??=[]).push(f)},emit(k,e){for(const f of this.events[k]||[])f(e)}},GraphicsPacks:{deathSprite(type,big,phase){return {width:big?48:32,height:big?48:32,type,phase}}}});
const ops=[];
ctx.c=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>ops.push([k,...args]);},set(o,k,v){o[k]=v;ops.push(["set",k,v]);return true;}});
vm.runInContext(code,ctx);
function drawAt(type,event,t,kind,graphics="high",particles=true){
 ctx.window.gameSettings={graphics,particles};
 ctx.GameEvents.emit("run:beforeStart");ctx.anim=10;
 const payload={type,x:200,y:200,tx:240,ty:220,attackTX:240,attackTY:220,attackKind:kind,big:type===7,phase:3,shieldTarget:{x:240,y:220},specialAngle:.8,mPattern:2};
 ctx.GameEvents.emit(event,payload);ctx.anim=10+t;ops.length=0;
 vm.runInContext(event==="enemy:death"?"AnimationState.drawDeaths()":"AnimationState.drawEnemyAttacks()",ctx);
 return JSON.stringify(ops);
}
const dtypes=[0,1,2,3,4,5,6,7];
for(const detail of ["low","medium","high"]){
 const deathSigs=dtypes.map(type=>drawAt(type,"enemy:death",.46,"contact",detail,true));
 assert.equal(new Set(deathSigs).size,8);
 for(const sig of deathSigs)assert(sig.length>300);
}
const kinds=["contact","contact","contact","contact","contact","ranged","shield","boss"];
const attacks=dtypes.map(type=>drawAt(type,type===7?"boss:attack":"enemy:attack",.2,kinds[type]));
assert.equal(new Set(attacks).size,8);
const impacts=dtypes.map(type=>drawAt(type,"enemy:impact",.2,kinds[type]));
assert.equal(new Set(impacts).size,8);
for(const type of dtypes){
 const deathFrames=[.05,.26,.54,.8].map(t=>drawAt(type,"enemy:death",t,"contact","high",true));
 assert.equal(new Set(deathFrames).size,4,"death choreography "+type);
 assert(drawAt(type,"enemy:death",.46,"contact","low",false).length>100,"particles disabled still has death");
}
ctx.GameEvents.emit("run:beforeStart");ctx.anim=15;
for(let i=0;i<1000;i++)ctx.GameEvents.emit("enemy:attack",{type:i%8,x:200,y:200,attackKind:"contact",attackTX:240,attackTY:220});
ctx.anim=15.1;ops.length=0;vm.runInContext("AnimationState.drawEnemyAttacks()",ctx);
assert(ops.length<2200,"bounded attack workload "+ops.length);
ctx.anim=17;ops.length=0;vm.runInContext("AnimationState.drawEnemyAttacks()",ctx);assert.equal(ops.length,0);
ctx.GameEvents.emit("run:beforeStart");ctx.anim=20;
for(let i=0;i<1000;i++)ctx.GameEvents.emit("enemy:death",{type:i%8,x:200,y:200,big:false});
ctx.anim=20.4;ops.length=0;vm.runInContext("AnimationState.drawDeaths()",ctx);
assert(ops.length<5200,"bounded death workload "+ops.length);
ctx.anim=50;ops.length=0;vm.runInContext("AnimationState.drawDeaths()",ctx);assert.equal(ops.length,0);
console.log("PASS: 8 unique death choreographies x 4 frames, 8 unique attack silhouettes, 8 unique actual-impact signatures, low/medium/high + particles off, caps and expiry, reset");
