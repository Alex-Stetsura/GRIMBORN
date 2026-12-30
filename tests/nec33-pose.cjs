const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..');
function hash(cv){return crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,80,80).data).digest('hex')}
function load(quality){let got=null;const fake={globalAlpha:1,save(){},restore(){},beginPath(){},ellipse(){},fill(){},drawImage(cv,x,y,w,h){got={cv,x,y,w,h}}};const ctx=vm.createContext({window:{gameSettings:{graphics:quality}},document:{createElement:()=>createCanvas(80,80)},c:fake,p:{x:-999,y:999},anim:.59,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.mob=MobArtV2;',ctx);return{a:ctx.mob,draw(e){const previous=JSON.stringify(e);got=null;assert(ctx.mob.draw(e,100,100));assert.equal(previous,JSON.stringify(e));assert(got);return got;},ctx}}
const b=load('high'),low=load('low'),dirs=[[0,150,Math.PI/2],[150,0,0],[0,-150,-Math.PI/2],[-150,0,Math.PI]];
for(let dir=0;dir<4;dir++){
 const [dx,dy,angle]=dirs[dir],e={type:33,x:0,y:0,nightKind:'tombSlab',nightAngle:angle,nightWarn:1.08,nightDash:0,nightActive:0,attackAnim:1.08,attackKind:'night-tombSlab-warn',nightTX:dx,nightTY:dy,attackTX:dx,attackTY:dy};
 const wind=b.draw(e);assert.equal(hash(wind.cv),hash(b.a.sprite(33,dir,5,1)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(33,dir,4,1)));assert.equal(wind.w,48);assert.equal(wind.h,48);assert.equal(hash(wind.cv),hash(b.draw({...e,royalRetainer:true,encounterId:"royal-test"}).cv));
 e.nightWarn=0;e.nightActive=.38;e.attackKind='night-tombSlab';e.attackAnim=.42;
 const release=b.draw(e);assert.equal(hash(release.cv),hash(b.a.sprite(33,dir,0,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(33,dir,0,2)));
 e.nightActive=.23;e.attackAnim=.27;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(33,dir,0,2)),'actual delayed slab release uses existing warning and field');
 e.nightActive=.16;e.attackAnim=.07;const rec=b.draw(e);assert.equal(hash(rec.cv),hash(b.a.sprite(33,dir,4,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(33,dir,4,2)));assert.notEqual(hash(release.cv),hash(rec.cv));
 e.attackAnim=.04;e.nightActive=0;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(33,dir,4,2)));
 e.attackAnim=0;e.nightActive=0;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(33,dir,0,0)));
}
assert.equal(b.a.owns({type:33,big:true}),false);
console.log("PASS Necropolis type33 native windup/release/recovery, all directions, same gameplay size, raised ordinary same model and no big-boss alias");
