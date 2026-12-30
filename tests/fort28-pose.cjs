const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..');
function hash(cv){return crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,80,80).data).digest('hex')}
function load(quality){let got=null;const fake={globalAlpha:1,save(){},restore(){},beginPath(){},ellipse(){},fill(){},drawImage(cv,x,y,w,h){got={cv,x,y,w,h}}};const ctx=vm.createContext({window:{gameSettings:{graphics:quality}},document:{createElement:()=>createCanvas(80,80)},c:fake,p:{x:-999,y:999},anim:.59,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.mob=MobArtV2;',ctx);return{a:ctx.mob,draw(e){const previous=JSON.stringify(e);got=null;assert(ctx.mob.draw(e,100,100));assert.equal(previous,JSON.stringify(e));assert(got);return got;},ctx}}
const b=load('high'),low=load('low'),dirs=[[0,150,Math.PI/2],[150,0,0],[0,-150,-Math.PI/2],[-150,0,Math.PI]];
for(let dir=0;dir<4;dir++){
 const [dx,dy,angle]=dirs[dir],e={type:28,x:0,y:0,nightKind:'cinderRally',nightAngle:angle+Math.PI,nightWarn:1.12,nightSupportFX:0,nightActive:0,attackAnim:1.12,attackKind:'night-cinderRally-warn',nightTX:dx,nightTY:dy,attackTX:-dx,attackTY:-dy};
 const wind=b.draw(e);assert.equal(hash(wind.cv),hash(b.a.sprite(28,dir,5,1)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(28,dir,4,1)));assert.equal(wind.w,46);assert.equal(wind.h,46);
 const [nx,ny]=dirs[(dir+1)%4];e.nightTX=nx;e.nightTY=ny;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(28,(dir+1)%4,5,1)),'existing moving rally ally bearing retained');
 e.nightTX=dx;e.nightTY=dy;e.nightWarn=0;e.nightSupportFX=.45;e.attackKind='night-cinderRally';e.attackAnim=.45;
 const rally=b.draw(e);assert.equal(hash(rally.cv),hash(b.a.sprite(28,dir,0,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(28,dir,0,2)));
 e.nightSupportFX=.21;e.attackAnim=.21;const rec=b.draw(e);assert.equal(hash(rec.cv),hash(b.a.sprite(28,dir,4,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(28,dir,4,2)));assert.notEqual(hash(rally.cv),hash(rec.cv));
 e.attackAnim=0;e.nightSupportFX=.05;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(28,dir,4,2)));e.nightSupportFX=0;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(28,dir,0,0)));
 const cancel={type:28,x:0,y:0,nightWarn:1.12,nightSupportFX:0,attackAnim:1.12,attackKind:'night-cinderRally-warn',nightTX:dx,nightTY:dy};assert.equal(hash(b.draw(cancel).cv),hash(b.a.sprite(28,dir,5,1)));cancel.nightWarn=0;cancel.attackAnim=0;assert.equal(hash(b.draw(cancel).cv),hash(b.a.sprite(28,dir,0,0)));
}
assert.equal(b.a.owns({type:28,big:true}),false);
console.log('PASS actual moving ally rally channel and recovery/cancel, all directions high/low; 46px visual display, no big-boss alias, entity untouched');
