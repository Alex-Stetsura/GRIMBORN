const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname),app=load(root),r=app.run;
r("map=1;start();anim=1;");
const directions=[];
for(let d=0;d<4;d++){
 const sig=(f,a)=>app.capture(()=>r(`caveSpriteCache.clear();goblinSprite(${d},${f},${a})`));
 assert(new Set([0,1,2,3,4,5].map(f=>sig(f,0))).size>=4);
 assert.equal(new Set([0,1,2].map(a=>sig(0,a))).size,3);
 directions.push(sig(0,0));
}
assert.equal(new Set(directions).size,4);
r("globalThis.regular={type:8,x:p.x+22,y:p.y+24,hp:100,max:100,big:false,dead:false,hit:0,slamWarn:.7,slamX:p.x+50,slamY:p.y};globalThis.giant={...regular,big:true,finalGuardian:true,phase:3};");
const ordinary=app.capture(()=>r("drawMapCreature(regular,X(regular.x),Y(regular.y))")),boss=app.capture(()=>r("drawMapCreature(giant,X(giant.x),Y(giant.y),true)"));
assert(ordinary.includes('"drawImage"'));assert(!boss.includes('"drawImage"'));assert.notEqual(ordinary,boss);
r("enemies=[regular];");const before=r("JSON.stringify({p,enemies})");assert(app.capture(()=>r("render()")).includes('"drawImage"'));assert.equal(r("JSON.stringify({p,enemies})"),before);
const death=(t,big)=>{r(`start();anim=10;GameEvents.emit('enemy:death',{type:8,x:p.x,y:p.y,big:${big},finalGuardian:${big}});anim=10+${t};`);return app.capture(()=>r("AnimationState.drawDeaths()"));};
assert.equal(new Set([.05,.26,.54,.8].map(t=>death(t,false))).size,4);assert.notEqual(death(.4,false),death(.4,true));
console.log("PASS: regular cave troll goblin 4 views, six gait frames and windup/slam, real sprite and unique bodily collapse, original colossal guardian model and death stay differentiated, real renderer and no gameplay mutation.");
