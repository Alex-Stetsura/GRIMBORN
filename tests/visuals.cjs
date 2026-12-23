const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const path=require("node:path").resolve(__dirname,"..")+"/";
const makeCanvas=()=>{const ops=[];const ctx=new Proxy({ops},{get(o,k){if(k in o)return o[k];return (...args)=>{ops.push([k,...args.map(a=>a?.ops?["image",a.ops]:a)]);};},set(o,k,v){o[k]=v;ops.push(["set",k,v]);return true;}});return {width:0,height:0,ops,getContext(){return ctx}}};
const main=new Proxy({},{get(o,k){return o[k]||(()=>{});},set(o,k,v){o[k]=v;return true;}});
const ctx=vm.createContext({document:{createElement(tag){return tag==="canvas"?makeCanvas():{style:{},remove(){}}},body:{appendChild(){}}},console:{log(){}},window:{gameSettings:{}},GraphicsPacks:{register(n,p){this.pack=p},select(){}},EnemyTypes:{get(){}},GameEvents:{on(k,fn){this.events??={};this.events[k]=fn}},c:main,W:800,H:600,anim:0,state:'play',p:{x:0,y:0,dx:1,dy:0},hero:0,setTimeout(){},Math,screenShake:0,glow(){},line(){},rect(){},X:x=>x,Y:y=>y});
function load(name,mut){const data=fs.readFileSync(path+name,"utf8");vm.runInContext(mut?mut(data):data,ctx);}
load("src/animation.js");
load("graphics.js", s=>s.replace("window.graphicsLoaded=true;","window.visualTest={directionalHero,animatedEnemySprite,detailedBossSprite,cache}; window.graphicsLoaded=true;"));
const {directionalHero,animatedEnemySprite,detailedBossSprite,cache}=ctx.window.visualTest;
const signature=cv=>JSON.stringify(cv.ops);
for(let h=0;h<4;h++){
 assert.equal(new Set([0,1,2,3].map(d=>signature(directionalHero(h,d,0,-1)))).size,4,"four cardinal idle poses, hero "+h);
 for(let d=0;d<4;d++){
  const walk=new Set([0,1,2,3,4,5].map(f=>signature(directionalHero(h,d,f,-1))));
  const attack=new Set([0,1,2,3].map(f=>signature(directionalHero(h,d,0,f))));
  assert(walk.size>=4, "walk cycle "+h+"/"+d+": "+walk.size);
  assert(attack.size>=4, "attack poses "+h+"/"+d+": "+attack.size);
  assert.notEqual(signature(directionalHero(h,d,0,-1)),signature(directionalHero(h,d,0,1)),"strike differs from idle");
  assert.equal(directionalHero(h,d,0,1),directionalHero(h,d,0,1),"sprite cache reuse");
 }
}
for(let t=0;t<7;t++){
 assert(new Set([0,1,2,3,4,5].map(f=>signature(animatedEnemySprite(t,f,0)))).size>=2, "enemy walk "+t);
 assert.notEqual(signature(animatedEnemySprite(t,0,0)),signature(animatedEnemySprite(t,0,1)),"enemy attack "+t);
 assert.equal(new Set([1,2,3].map(p=>signature(detailedBossSprite(t,p,0,1)))).size,3,"boss phases "+t);
}
for(const [dx,dy,d] of [[0,1,0],[1,0,1],[0,-1,2],[-1,0,3]]){
 ctx.anim+=1;ctx.p.dx=dx;ctx.p.dy=dy;vm.runInContext("AnimationState.updateMovement()",ctx);
 assert.equal(vm.runInContext("AnimationState.direction",ctx),d);
 ctx.GameEvents.events["player:shoot"]();assert.equal(vm.runInContext("AnimationState.attackDX",ctx),dx);assert.equal(vm.runInContext("AnimationState.attackDY",ctx),dy);
}
ctx.anim+=1;ctx.p.dx=1;ctx.p.dy=0;vm.runInContext("AnimationState.updateMovement()",ctx);ctx.GameEvents.events["player:shoot"]({angle:Math.PI});assert.equal(vm.runInContext("AnimationState.direction",ctx),3);ctx.anim+=1;assert.equal(vm.runInContext("AnimationState.direction",ctx),1);
console.log("PASS: 4 heroes × 4 distinct cardinal drawing poses, >=4 frames walking and >=2 attacks/view, 7 distinct creature walk and attack silhouettes, 7×3 boss phase drawing variants, cache identity, direction/event capture. Cached canvases tested:",cache.size);
