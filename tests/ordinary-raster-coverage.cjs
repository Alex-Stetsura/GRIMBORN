const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8');
let decoded=0;const native=vm.createContext({window:{},document:{createElement:()=>createCanvas(80,80)},atob:s=>{decoded++;return atob(s)},Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(source+';globalThis.mob=MobArtV2;',native);
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0],load=new Function('require','__dirname',h+';return load;')(require,__dirname),r=load(root).run;
const cave=JSON.parse(r('JSON.stringify(Object.keys(CaveEnemyRules).map(Number))')),night=JSON.parse(r('JSON.stringify(Object.keys(NightRules.defs).map(Number))'));
// The Forest ordinary spawn bounds are 0..3 + conditional 5/6; 4 is a
// legacy entry only. Village's hand 12 is an actual boss-only spawn.
const live=[0,1,2,3,5,6,8,9,10,11,...cave,...night];
assert.equal(new Set(live).size,37);
for(const id of live){
 const before=decoded,sprite=native.mob.sprite(id,0,0,0);assert(decoded>before,'No real decoded raster '+id);
 assert.equal(sprite.width,80);assert.equal(sprite.height,80);assert(native.mob.owns({type:id,big:false}));assert(!native.mob.owns({type:id,big:true}));
}
assert.deepEqual([...native.mob.ids].filter(x=>!live.includes(x)),[4,12]);console.log('PASS every 37 active ordinary identity decodes actual original raster; excludes legacy4 and boss-only hand12; ordinary/boss dispatch separate.');
