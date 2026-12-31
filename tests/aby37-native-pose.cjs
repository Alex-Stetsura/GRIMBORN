const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..');
function hash(cv){return crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex')}
function load(quality){let got=null;const fake={globalAlpha:1,save(){},restore(){},beginPath(){},ellipse(){},fill(){},drawImage(cv,x,y,w,h){got={cv,x,y,w,h}}};const ctx=vm.createContext({window:{gameSettings:{graphics:quality}},document:{createElement:()=>createCanvas(80,80)},c:fake,p:{x:-999,y:999},anim:.59,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(fs.readFileSync(path.join(root,'scripts/vendor/fflate-0.8.2.umd.js'),'utf8'),ctx);ctx.window.fflate=ctx.fflate;vm.runInContext(fs.readFileSync(path.join(root,'src/obsidian-knight-art.js'),'utf8'),ctx);vm.runInContext(fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.mob=MobArtV2;',ctx);return{a:ctx.mob,draw(e){const previous=JSON.stringify(e);got=null;assert(ctx.mob.draw(e,100,100));assert.equal(previous,JSON.stringify(e));assert(got);return got;},ctx}}
const b=load('high'),low=load('low'),dirs=[[0,150,Math.PI/2],[150,0,0],[0,-150,-Math.PI/2],[-150,0,Math.PI]];
for(let dir=0;dir<4;dir++){
 const [dx,dy,angle]=dirs[dir],e={type:37,x:0,y:0,nightKind:'voidFissure',nightAngle:angle,nightWarn:1.08,nightDash:0,nightActive:0,attackAnim:1.08,attackKind:'night-voidFissure-warn',nightTX:dx,nightTY:dy,attackTX:dx,attackTY:dy};
 const wind=b.draw(e);assert.equal(hash(wind.cv),hash(b.a.sprite(37,dir,5,1)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(37,dir,4,1)));assert.equal(wind.w,47);assert.equal(wind.h,47);
 e.nightWarn=0;e.nightActive=.53;e.attackKind='night-voidFissure';e.attackAnim=.42;
 const release=b.draw(e);assert.equal(hash(release.cv),hash(b.a.sprite(37,dir,0,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(37,dir,0,2)));
 e.nightActive=.27;e.attackAnim=.17;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(37,dir,0,2)),'early staggered field remains under existing active state');
 e.nightActive=.16;e.attackAnim=.07;const rec=b.draw(e);assert.equal(hash(rec.cv),hash(b.a.sprite(37,dir,4,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(37,dir,4,2)));assert.notEqual(hash(release.cv),hash(rec.cv));
 e.attackAnim=0;e.nightActive=.05;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(37,dir,4,2)));
 e.nightActive=0;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(37,dir,0,0)));
}
assert.equal(b.a.owns({type:37,big:true}),false);
console.log("PASS Abyss type37 authored native192 windup/release/recovery, all directions, same gameplay size and no big-boss alias");
