const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const native=require("./guardian-native-harness.cjs");
const a=native.load(root,[390,844]),r=a.run;
r('main();map=0;start();time=1800;spawnFinalGuardian();boss.x=0;boss.y=0;');
const before=r('JSON.stringify(boss)');
const shots=new Set();
for(let phase=1;phase<=3;phase++)for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
 r('var eTree={...boss,phase:'+phase+',warn:0.6,warnMax:1.3,specialAngle:'+angle+'};');
 shots.add(native.capture(a,'drawFinalGuardian(eTree,W/2,H/2)').hash);
}
assert.equal(shots.size,12,'all directions and phases render differently');
r('var walker={...boss,warn:0,specialActive:0};drawFinalGuardian(walker,80,130);walker.x+=3;anim+=.12;');
const walk1=native.capture(a,'drawFinalGuardian(walker,W/2,H/2)').hash;
r('walker.x+=3;anim+=.12');const walk2=native.capture(a,'drawFinalGuardian(walker,W/2,H/2)').hash;
assert.notEqual(walk1,walk2);
assert.equal(r('JSON.stringify(boss)'),before,'drawing never changes game enemy');
console.log('PASS Ancient Tree: 3 phases × 4 direction poses; walking changes; rendering does not mutate enemy');
