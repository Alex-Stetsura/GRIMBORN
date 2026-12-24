const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[390,844],[1024,768]]){
 const cap=Math.min(...viewport)<600?24:40;
 const app=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root,viewport),r=app.run;
 r('start();let before=JSON.stringify([p,time,enemies]);let oldRand=Math.random,calls=0;Math.random=()=>{calls++;return oldRand()};gameSettings.lighting=true;gameSettings.graphics="high";lights.length=0;for(let i=0;i<55;i++)glow(W/2,H/2,30,"#aa7733");lighting()');
 assert.equal(r("LightAtlas.stats().textures"),2);
 assert.equal(r("LightAtlas.stats().pool"),cap);
 const first=r("lights[0]");const repeat=app.capture(()=>r('lights.length=0;for(let i=0;i<55;i++)glow(W/2,H/2,30+i,"#aa7733");lighting()'));
 assert.equal(r("LightAtlas.stats().textures"),2);assert.equal(r("LightAtlas.stats().pool"),cap);assert.equal(r("calls"),0);assert(r("before===JSON.stringify([p,time,enemies])"));
 assert.equal((repeat.match(/drawImage/g)||[]).length,cap*2+2);assert.doesNotMatch(repeat,/createRadialGradient/);
 r('for(let i=0;i<80;i++){lights.length=0;glow(W/2,H/2,30,"#"+i.toString(16).padStart(6,"0"));lighting()}');
 assert(r("LightAtlas.stats().textures<=LightAtlas.stats().limit"));r('lights.length=0;gameSettings.graphics="low";for(let i=0;i<55;i++)glow(W/2,H/2,30,"#aa7733")');assert.equal(r("lights.length"),10);
}
console.log("Light atlas: 24–40 high lights, low cap 10, 2 cached textures, bounded 33 sprites, no gameplay RNG; logical-res coloured glows composite once");
