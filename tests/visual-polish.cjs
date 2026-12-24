const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
for(const viewport of [[390,844],[1024,768]]){
 const app=new Function("require","__dirname",harness+";return load;")(require,__dirname)(root,viewport),r=app.run;
 r('start();let polishRandoms=0,polishOriginalRandom=Math.random;Math.random=()=>{polishRandoms++;return polishOriginalRandom()};let beforePolish=JSON.stringify([p,time,enemies,gems])');
 r('gameSettings.graphics="high";gameSettings.lighting=true;');
 const high=app.capture(()=>r('VisualPolish.ground();VisualPolish.ground();VisualPolish.gem({x:0,y:0},20,20);VisualPolish.damageText({text:"25",color:"#ffaa88"},20,20);VisualPolish.spark({life:.3,vx:8,vy:7,color:"#fff"},20,20)'));
 assert.match(high,/drawImage/);assert.match(high,/strokeText/);assert.equal(r('polishRandoms'),0);assert(r('beforePolish===JSON.stringify([p,time,enemies,gems])'));
 r('gameSettings.graphics="low"');const low=app.capture(()=>r('VisualPolish.ground();VisualPolish.gem({x:0,y:0},20,20);VisualPolish.damageText({text:"25",color:"#ffaa88"},20,20)'));
 assert.doesNotMatch(low,/drawImage|strokeText/);r('gameSettings.lighting=false;gameSettings.graphics="high"');assert.doesNotMatch(app.capture(()=>r('VisualPolish.ground()')),/drawImage/);
}
console.log("Polish: bounded cached overlay, gem facets and text legibility, no RNG/state mutation, low graphics/lighting-off respected, two viewports PASS");
