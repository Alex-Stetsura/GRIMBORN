const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
function canvas(){
 let h=2166136261;
 const add=(k,a)=>{const s=JSON.stringify([k,...a]);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;};
 const g=new Proxy({}, {get(o,k){if(k in o)return o[k];return (...a)=>add(k,a);},set(o,k,v){o[k]=v;add(k,[v]);return true;}});
 return {width:0,height:0,getContext(){return g},get signature(){return h.toString(16)}};
}
const ctx=vm.createContext({document:{createElement(t){return t==="canvas"?canvas():{style:{},remove(){}}},body:{appendChild(){}}},console:{log(){}},window:{gameSettings:{}},GraphicsPacks:{register(n,p){this.pack=p},select(){}},EnemyTypes:{get(){}},GameEvents:{on(){}},c:canvas().getContext(),W:800,H:600,anim:0,state:"play",p:{x:50,y:50,dx:1,dy:0},hero:0,setTimeout(){},Math:Object.assign(Object.create(Math),{random(){throw new Error("Graphics consumed RNG")}}),screenShake:0,glow(){},line(){},rect(){},X:x=>x,Y:y=>y,map:0});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,"../graphics.js"),"utf8").replace("window.graphicsLoaded=true;","window.test={detailedBossSprite,bossPose,cache};window.graphicsLoaded=true;"),ctx);
const A=ctx.window.test,sign=x=>x.signature;
for(let t=0;t<8;t++){
 for(let phase=1;phase<=3;phase++){
  const dirs=[0,1,2,3].map(d=>sign(A.detailedBossSprite(t,phase,0,0,d)));
  assert.equal(new Set(dirs).size,4,"four views "+t+"/"+phase);
  for(let d=0;d<4;d++){
   const frames=[0,1,2,3,4,5].map(f=>sign(A.detailedBossSprite(t,phase,f,0,d)));
   assert(new Set(frames).size>=4,"gait "+t+"/"+phase+"/"+d);
   assert.notEqual(sign(A.detailedBossSprite(t,phase,0,0,d)),sign(A.detailedBossSprite(t,phase,0,2,d)),"attack "+t+"/"+phase+"/"+d);
  }
  assert.equal(new Set([1,2,3].map(p=>sign(A.detailedBossSprite(t,p,0,0,1)))).size,3);
 }
 const e={x:100,y:100,type:t,phase:3};
 for(const [vx,vy,d] of [[15,0,1],[-15,0,3],[0,-15,2],[0,15,0]]){
  A.bossPose(e,t);ctx.anim+=.1;e.x+=vx;e.y+=vy;const before=JSON.stringify(e),q=A.bossPose(e,t);
  assert.equal(q.dir,d);assert.equal(JSON.stringify(e),before);
 }
 ctx.anim+=.1;assert.equal(A.bossPose(e,t).moving,false);
 if([0,3,4,5].includes(t))assert.equal(A.bossPose(e,t).frame,0,"ground boss stops stepping");
 if(t===7){e.mWarn=.8;e.mDashAngle=Math.PI;}else{e.warn=.8;e.specialAngle=Math.PI;}
 assert.equal(A.bossPose(e,t).dir,3,"locked warning direction");
}
assert(A.cache.size<=420);
console.log("PASS: 8 bosses × 3 phases × 4 cardinal models × 6 locomotion frames, real-motion facing/idle, locked attack facing, bounded atlas and no simulation mutation/RNG.");
