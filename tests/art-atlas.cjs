/* Deterministic graphics-only test. Real canvas raster not emulated; checks
   exact drawing command signatures, dimensions, pose uniqueness, cache bounds. */
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
function makeCanvas(){
 let h=2166136261,count=0;
 function add(k,a){const s=JSON.stringify([k,...a.map(v=>v?.signature!==undefined?v.signature:v)]);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;count++;}
 const ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>add(k,args);},set(o,k,v){o[k]=v;add(k,[v]);return true;}});
 return {width:0,height:0,getContext(){return ctx},get signature(){return h.toString(16)+":"+count;}};
}
const ctx=vm.createContext({document:{createElement(tag){return tag==="canvas"?makeCanvas():{style:{},remove(){}}},body:{appendChild(){}}},console:{log(){}},window:{gameSettings:{}},GraphicsPacks:{register(n,p){this.pack=p},select(){}},EnemyTypes:{get(){}},GameEvents:{on(k,fn){this.events??={};this.events[k]=fn}},c:makeCanvas().getContext(),W:800,H:600,anim:0,state:"play",p:{x:0,y:0,dx:1,dy:0},hero:0,setTimeout(){},Math,screenShake:0,glow(){},line(){},rect(){},X:x=>x,Y:y=>y,map:0});
function read(name){return fs.readFileSync(path.join(root,name),"utf8");}
vm.runInContext(read("graphics.js").replace("window.graphicsLoaded=true;","window.atlasTest={directionalHero,animatedEnemySprite,detailedBossSprite,morbiusBatSprite,decorSprite,biomeDecor,cache}; window.graphicsLoaded=true;"),ctx);
vm.runInContext(read("terrain.js").replace("window.terrainLoaded=true;","window.terrainTest={createChunk,getChunk,cache};window.terrainLoaded=true;"),ctx);
const A=ctx.window.atlasTest,T=ctx.window.terrainTest;
const sig=c=>c.signature;
const chars=[];
for(let h=0;h<4;h++)for(let d=0;d<4;d++){
 const base=A.directionalHero(h,d,0,-1);chars.push(sig(base));assert.equal(base.width,48);
 assert(new Set([0,1,2,3,4,5].map(f=>sig(A.directionalHero(h,d,f,-1)))).size>=4);
 assert.equal(new Set([0,1,2,3].map(f=>sig(A.directionalHero(h,d,0,f)))).size,4);
}
assert.equal(new Set(chars).size,16);
const mob=[];
for(let t=0;t<7;t++){
 const sprite=A.animatedEnemySprite(t,0,0);assert.equal(sprite.width,48);mob.push(sig(sprite));
 assert.notEqual(sig(sprite),sig(A.animatedEnemySprite(t,0,1)));
 const boss=[1,2,3].map(p=>A.detailedBossSprite(t,p,0,1));assert(boss.every(x=>x.width===64));assert.equal(new Set(boss.map(sig)).size,3);
}
assert.equal(new Set(mob).size,7);
for(const evolved of [false,true]){const bats=[0,1,2,3,4,5].map(f=>A.morbiusBatSprite(f,evolved));assert(bats.every(b=>b.width===40));assert.equal(new Set(bats.map(sig)).size,6);}
assert.notEqual(sig(A.morbiusBatSprite(0,false)),sig(A.morbiusBatSprite(0,true)));
const props=[];
for(const group of A.biomeDecor){for(const kind of group){const a=A.decorSprite(kind,0),b=A.decorSprite(kind,1);assert.equal(a.width,64);props.push(sig(a));assert.equal(a,A.decorSprite(kind,0));}}
assert.equal(props.length,18);assert.equal(new Set(props).size,18);
for(const quality of ["low","medium","high"]){
 const terrain=[0,1,2].map(a=>T.createChunk(-2,3,a,quality));assert(terrain.every(x=>x.width===128));assert.equal(new Set(terrain.map(sig)).size,3);
 for(let a=0;a<3;a++)assert.equal(sig(terrain[a]),sig(T.createChunk(-2,3,a,quality)));
}
assert.notEqual(sig(T.createChunk(0,0,0,"low")),sig(T.createChunk(0,0,0,"high")));
for(let j=0;j<95;j++)T.getChunk(j,0,j%3,"low");assert(T.cache.size<=54);
for(let f=0;f<6;f++)for(let h=0;h<4;h++)for(let d=0;d<4;d++)for(let stage=-1;stage<4;stage++)A.directionalHero(h,d,f,stage);
assert(A.cache.size<=420);
console.log("PASS: 4×4 directional 48px hero poses, 7 distinct 48px mobs, 7×3 64px boss phases, 6×2 flap frames, 18 props, 3 deterministic biomes×3 detail levels, bounded art and terrain caches.");
