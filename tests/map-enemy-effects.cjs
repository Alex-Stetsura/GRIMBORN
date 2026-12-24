/* Actual loaded entry point, not a generic mocked deathSprite fallback. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),r=app.run;
function signature(type,event,t,quality="high",particles=true){
 r(`main();start();window.gameSettings.graphics="${quality}";window.gameSettings.particles=${particles};anim=10;GameEvents.emit("${event}",{type:${type},x:p.x,y:p.y,tx:p.x+15,ty:p.y+10,attackTX:p.x+15,attackTY:p.y+10,attackKind:"contact",big:${type===12},miniBoss:${type===12},phase:2});anim=10+${t};`);
 const before=r("JSON.stringify(p)");
 const sig=app.capture(()=>r(event==="enemy:death"?"AnimationState.drawDeaths()":"AnimationState.drawEnemyAttacks()"));
 assert.equal(r("JSON.stringify(p)"),before);
 return sig;
}
const types=[8,9,10,11,12];
for(const detail of ["low","medium","high"]){
 const deathSigs=types.map(type=>signature(type,"enemy:death",.42,detail,false));
 assert.equal(new Set(deathSigs).size,5);
 for(let i=0;i<deathSigs.length;i++){const sig=deathSigs[i];assert(sig.length>300);if(types[i]===8)assert(sig.includes('"drawImage"'),"goblin death uses its own cached model");else assert(!sig.includes('"drawImage"'),"new creature death must use its own model");}
}
for(const type of types){
 assert.equal(new Set([.05,.26,.54,.8].map(t=>signature(type,"enemy:death",t))).size,4);
 assert(signature(type,"enemy:death",.42).includes('"fillRect"'));
}
assert.equal(new Set(types.map(type=>signature(type,"enemy:attack",.2))).size,5);
assert.equal(new Set(types.map(type=>signature(type,"enemy:impact",.2))).size,5);
r('main();start();anim=1;for(let i=0;i<1000;i++)GameEvents.emit("enemy:death",{type:8+i%5,x:p.x,y:p.y,big:false});anim=1.4;');
const crowded=JSON.parse(app.capture(()=>r('AnimationState.drawDeaths()')));
assert(crowded.length<20000,"death effects bounded");
r('anim=50');assert.equal(JSON.parse(app.capture(()=>r('AnimationState.drawDeaths()'))).length,0);
console.log("PASS 5 new actual creature death models × 4 frames, no generic drawImage fallback, 5 distinct attacks and confirmed impacts, all qualities, particles off, bounded effects and expiry, no player mutation");
