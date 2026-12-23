const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
let seq=0,ops=[];
function canvas(){
 const ctx=new Proxy({}, {get(o,k){if(k in o)return o[k];return ()=>{};},set(o,k,v){o[k]=v;return true;}});
 return {width:0,height:0,id:++seq,getContext(){return ctx}};
}
const main=new Proxy({}, {get(o,k){if(k in o)return o[k];return (...a)=>ops.push([k,...a.map(v=>v?.id?{id:v.id,width:v.width}:v)]);},set(o,k,v){o[k]=v;ops.push([k,v]);return true;}});
const ctx=vm.createContext({document:{createElement(t){return t==="canvas"?canvas():{style:{},remove(){}}},body:{appendChild(){}}},console:{log(){}},window:{gameSettings:{}},GraphicsPacks:{register(n,p){this.pack=p},select(){}},GameEvents:{on(k,fn){this.events??={};this.events[k]=fn}},EnemyTypes:{get(){}},c:main,W:800,H:600,anim:0,state:"play",p:{x:50,y:50,dx:1,dy:0,burst:.17},hero:0,setTimeout(){},Math:Object.assign(Object.create(Math),{random(){throw new Error("Graphics must not consume RNG");}}),screenShake:0,glow(){},line(){},rect(){},X:x=>x,Y:y=>y});
function load(name){vm.runInContext(fs.readFileSync(path.resolve(__dirname,"..",name),"utf8"),ctx);}
load("src/animation.js");load("graphics.js");
const ev=ctx.GameEvents.events,evalCode=s=>vm.runInContext(s,ctx),poses=[];
for(let h=0;h<4;h++){
 ev["run:beforeStart"]();ctx.hero=h;ctx.anim=1;ctx.p={x:50,y:50,dx:1,dy:0,burst:.17,dash:3,inv:.32,speed:130};
 ev["player:dash"]({hero:h});const signatures=[];
 for(let i=0;i<9;i++){
  ctx.anim+=.018;ctx.p.x+=9;ctx.p.burst-=.018;
  const before=JSON.stringify(ctx.p);evalCode("AnimationState.updateMovement()");
  ops=[];ctx.GraphicsPacks.pack.actor(ctx.p.x,ctx.p.y,-1,null,1);
  assert.equal(JSON.stringify(ctx.p),before);
  signatures.push(JSON.stringify(ops));
  const d=evalCode("AnimationState.dashVisual");
  assert(d.active);assert(d.points.length<=8);assert.equal(d.points.at(-1).x,ctx.p.x);
  if(h===3)assert(ops.some(a=>a[0]==="drawImage"&&a[1].width===40&&a[4]===59),"vampire giant bat during burst");
 }
 assert(new Set(signatures).size>=6);poses.push(signatures[5]);
 ctx.p.burst=0;ctx.anim+=.02;evalCode("AnimationState.updateMovement()");
 assert.equal(evalCode("AnimationState.dashVisual.active"),false);
 ops=[];ctx.anim+=.07;ctx.GraphicsPacks.pack.actor(ctx.p.x,ctx.p.y,-1,null,1);
 if(h===3){assert(ops.some(a=>a[0]==="drawImage"&&a[1].width===40));assert(ops.some(a=>a[0]==="drawImage"&&a[1].width===48));}
 ctx.anim+=.5;evalCode("AnimationState.updateMovement()");assert.equal(evalCode("AnimationState.dashVisual"),null);
}
assert.equal(new Set(poses).size,4);
ctx.window.gameSettings={graphics:"low",particles:false};ctx.hero=3;ctx.p.burst=.17;ev["player:dash"]({hero:3});
for(let i=0;i<10;i++){ctx.anim+=.01;ctx.p.x+=8;evalCode("AnimationState.updateMovement()");}
assert(evalCode("AnimationState.dashVisual.points.length")<=4);
ops=[];ctx.GraphicsPacks.pack.actor(ctx.p.x,ctx.p.y,-1,null,1);
assert(ops.some(a=>a[0]==="drawImage"&&a[1].width===40&&a[4]===59),"core transformation works with particles disabled");
ev["run:beforeStart"]();assert.equal(evalCode("AnimationState.dashVisual"),null);
console.log("PASS: four distinct dash animations, multiple real-position frames, Morbius large bat + reformation, bounded low-quality trails, particle-off transformation, reset, no RNG or player mutation");
