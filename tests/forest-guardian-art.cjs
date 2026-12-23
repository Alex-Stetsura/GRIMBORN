const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
r('main();map=0;start();time=1800;spawnFinalGuardian();boss.x=0;boss.y=0;');
const before=r('JSON.stringify(boss)');
const shots=new Set();
for(let phase=1;phase<=3;phase++)for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
 r('var eTree={...boss,phase:'+phase+',warn:0.6,warnMax:1.3,specialAngle:'+angle+'};');
 shots.add(a.capture(()=>r('drawFinalGuardian(eTree,80,130)')));
}
assert.equal(shots.size,12,'all directions and phases render differently');
r('var walker={...boss,warn:0,specialActive:0};drawFinalGuardian(walker,80,130);walker.x+=3;anim+=.12;');
const walk1=a.capture(()=>r('drawFinalGuardian(walker,80,130)'));
r('walker.x+=3;anim+=.12');const walk2=a.capture(()=>r('drawFinalGuardian(walker,80,130)'));
assert.notEqual(walk1,walk2);
assert.equal(r('JSON.stringify(boss)'),before,'drawing never changes game enemy');
console.log('PASS Ancient Tree: 3 phases × 4 direction poses; walking changes; rendering does not mutate enemy');
