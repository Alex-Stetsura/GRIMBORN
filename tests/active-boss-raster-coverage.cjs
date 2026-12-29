const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas');
const {readBossArtSource}=require('../scripts/boss-raster-source.cjs');
const root=path.resolve(__dirname,'..'),file=path.join(root,'src/boss-art-v2.js');
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const app=load(root);
const forest=app.run('JSON.stringify(EnemyTypes.bossPool())');assert.deepEqual(JSON.parse(forest),[0,1,2,3,5,6]);
const finals=[['forest',0],['cave',8],['village',10],['swamp',21],['fortress',25],['cathedral',31],['necropolis',33],['abyss',38]];
const recurring=[0,1,2,3,4,5,6,8,9,10,11,21,22,25,26,29,30,33,34,37,38];
const actual=[...recurring.map(type=>({type,big:true})),{type:7,big:true,morbiusBoss:true},{type:3,big:true,trialJudge:true},{type:13,big:true,miniBoss:true},{type:12,big:true,miniBoss:true},...finals.map(([guardianId,type])=>({type,big:true,guardianId,finalGuardian:true}))];
const source=readBossArtSource(file);
let keys=new Set(),poses=0;
for(const shape of actual){
 let decodes=0,main=createCanvas(450,450),g=main.getContext('2d');
 const ctx=vm.createContext({c:g,document:{createElement:()=>createCanvas(112,112)},p:{x:200,y:300},anim:0,atob:s=>{decodes++;return atob(s)},Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});vm.runInContext(source+';globalThis.B=BossArtV2;',ctx);
 const b=ctx.B,k=b.pickKey(shape);assert(k);keys.add(k);
 for(let phase=1;phase<=(shape.type===12?1:3);phase++)for(let d=0;d<4;d++)for(let action=0;action<3;action++){
  const before=decodes,cv=b.sprite(k,phase,d,0,action,false);assert(cv);assert(decodes>before,'Procedural fallback for actual type '+k+'/'+phase+'/'+d+'/'+action);poses++;
 }
}
assert.equal(keys.size,33);
console.log('PASS '+keys.size+' boss visual profiles (32 active plus legacy alternate4) use original raster: '+poses+' actual phase/action/direction decodes, no fallback. Forest pool verified from engine.');
