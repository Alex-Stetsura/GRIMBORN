const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
function makeCanvas(){
 let h=2166136261,n=0;
 const add=(k,a)=>{const s=JSON.stringify([k,...a]);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;n++;};
 const ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return(...args)=>add(k,args)},set(o,k,v){o[k]=v;add(k,[v]);return true}});
 return {width:0,height:0,getContext:()=>ctx,get signature(){return h+":"+n}};
}
const document={createElement:()=>makeCanvas()},context=vm.createContext({document,window:{gameSettings:{}},console,c:makeCanvas().getContext(),W:390,H:844,anim:0,p:{x:0,y:0},X:x=>x,Y:y=>y,map:0});
vm.runInContext(fs.readFileSync(path.join(root,"src/night-visuals.js"),"utf8")+";globalThis.N=NightVisuals",context);
vm.runInContext(fs.readFileSync(path.join(root,"terrain.js"),"utf8").replace("window.terrainLoaded=true;","window.terrainTest={createChunk,getChunk,cache};window.terrainLoaded=true;"),context);
const N=context.N,T=context.window.terrainTest,sign=v=>v.signature,all=[];
for(let t=21;t<=40;t++){
 const dirs=[0,1,2,3].map(d=>sign(N.sprite(t,d,0)));all.push(dirs[0]);assert.equal(new Set(dirs).size,4,"four directions "+t);
 for(let d=0;d<4;d++){
 const gait=new Set([0,1,2,3,4,5].map(f=>sign(N.sprite(t,d,f))));assert(gait.size>=3,"motion "+[t,d]);
 const acts=new Set([0,1,2].map(a=>sign(N.sprite(t,d,0,a))));assert.equal(acts.size,3,"windup and attack "+[t,d]);
 }
 for(const v of [.1,.45,.9])assert(N.death({type:t},v,120,110));
}
assert.equal(new Set(all).size,20);
for(const [id,t] of Object.entries(N.guardianTypes)){
 for(let d=0;d<4;d++)assert.equal(new Set([1,2,3].map(p=>sign(N.sprite(t,d,3,1,p)))).size,3,id);
 assert(N.draw({guardianId:id,finalGuardian:true,big:true,x:0,y:0,type:t,phase:3,warn:1},0,0));
}
for(const q of ["low","medium","high"]){const tiles=[3,4,5,6,7].map(a=>T.createChunk(-2,3,a,q));assert.equal(new Set(tiles.map(sign)).size,5);for(let a=3;a<8;a++)assert.equal(sign(T.createChunk(-2,3,a,q)),sign(tiles[a-3]));}
assert(N.cacheSize()<=260);
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root);
for(let m=3;m<=7;m++){
 app.run(`start();map=${m};enemies.length=0;spawnCD=9999;nextBoss=9999;p.x=400;p.y=400;render();`);
 for(let t=21+(m-3)*4;t<=24+(m-3)*4;t++){app.run(`enemies.push({type:${t},x:400,y:400,hp:50,max:100,attackAnim:.2,nightWarn:.4,nightZones:[{shape:"disc",x:410,y:420,r:20,t:0,d:.2},{shape:"strip",x:400,y:400,len:70,w:12,a:0,t:0,d:.3}],dead:false})`);}
 const trace=app.capture(()=>app.run("render()"));assert(trace.includes("drawImage"));
 app.run("for(const e of enemies)GameEvents.emit('enemy:death',e);enemies.length=0;anim+=.5;render()");
}
console.log("PASS: 20 species × 4 cardinal views, gait, windup and attack, 5 guardian crowns × 3 phases, all deaths, 5 terrain types × 3 quality grades, bounded cache, actual index render hooks on all five new maps.");
