const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..');
function hash(cv){return crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,80,80).data).digest('hex')}
function load(quality){let got=null;const fake={globalAlpha:1,save(){},restore(){},beginPath(){},ellipse(){},fill(){},drawImage(cv,x,y,w,h){got={cv,x,y,w,h}}};const ctx=vm.createContext({window:{gameSettings:{graphics:quality}},document:{createElement:()=>createCanvas(80,80)},c:fake,p:{x:-999,y:999},anim:.59,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.mob=MobArtV2;',ctx);return{a:ctx.mob,draw(e){const previous=JSON.stringify(e);got=null;assert(ctx.mob.draw(e,100,100));assert.equal(previous,JSON.stringify(e));assert(got);return got;},ctx}}
const b=load('high'),low=load('low'),dirs=[[0,150,Math.PI/2],[150,0,0],[0,-150,-Math.PI/2],[-150,0,Math.PI]];
for(let dir=0;dir<4;dir++){
 const [dx,dy]=dirs[dir],e={type:20,x:0,y:0,caveKind:'heal',caveHealWarn:1.15,caveHealFX:0,attackAnim:1.15,attackKind:'cave-heal-warn',caveHealTX:dx,caveHealTY:dy,attackTX:-dx,attackTY:-dy};
 const wind=b.draw(e);assert.equal(hash(wind.cv),hash(b.a.sprite(20,dir,5,1)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(20,dir,4,1)));assert.equal(wind.w,44);assert.equal(wind.h,44);
 // Source channel follows ally identity and updates visible coordinates while old attackTX remains stale.
 const [nx,ny]=dirs[(dir+1)%4];e.caveHealTX=nx;e.caveHealTY=ny;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(20,(dir+1)%4,5,1)));
 e.caveHealTX=dx;e.caveHealTY=dy;e.caveHealWarn=0;e.attackKind='cave-heal';e.attackAnim=.44;e.caveHealFX=.45;
 const heal=b.draw(e);assert.equal(hash(heal.cv),hash(b.a.sprite(20,dir,0,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(20,dir,0,2)));
 e.attackAnim=.21;e.caveHealFX=.21;const rec=b.draw(e);assert.equal(hash(rec.cv),hash(b.a.sprite(20,dir,4,2)));assert.equal(hash(low.draw({...e}).cv),hash(low.a.sprite(20,dir,4,2)));assert.notEqual(hash(heal.cv),hash(rec.cv));
 e.attackAnim=0;e.caveHealFX=0;assert.equal(hash(b.draw(e).cv),hash(b.a.sprite(20,dir,0,0)));
 const cancel={type:20,x:0,y:0,caveHealWarn:1.15,caveHealFX:0,attackAnim:1.15,attackKind:'cave-heal-warn',caveHealTX:dx,caveHealTY:dy};assert.equal(hash(b.draw(cancel).cv),hash(b.a.sprite(20,dir,5,1)));cancel.caveHealWarn=0;cancel.attackAnim=0;assert.equal(hash(b.draw(cancel).cv),hash(b.a.sprite(20,dir,0,0)));
}
console.log('PASS actual healing channel tracks moving ally, 1.15s warning and .45s FX, cancellation immediate; all 4 directions high/low, native 44px, entity untouched');
