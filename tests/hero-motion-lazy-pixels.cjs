const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,'exact eager full-roster baseline required');
const read=(p,old)=>fs.readFileSync(path.join(old?baseline:root,p),'utf8');
function load(old){const ctx=vm.createContext({window:{},document:{createElement:()=>createCanvas(160,160)},atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,Promise,console,performance:{now:()=>0}});vm.runInContext(read('src/hero-motion-art.js',old),ctx);ctx.HeroMotion=ctx.window.HeroMotion;if(!old){vm.runInContext(read('src/hero-motion-thumbnails.js',false),ctx);vm.runInContext(read('src/hero-motion-data-malkar.js',false),ctx);}for(const f of fs.readdirSync(path.join(root,'src')).filter(x=>/^hero-motion-data-.*\.js$/.test(x)&&!x.includes('malkar')))vm.runInContext(read('src/'+f,old),ctx);return ctx.HeroMotion;}
const old=load(true),now=load(false),hash=s=>crypto.createHash('sha256').update(s.getContext('2d').getImageData(0,0,s.width,s.height).data).digest('hex');let n=0;
for(const [id,count] of [[0,18],[1,18],[2,18],[3,18],[4,18],[5,18],[6,18],[7,18],[9,18],[80,20],[81,20],[82,22],[83,22],[90,6]]){
 for(let d=0;d<(id===90?1:4);d++)for(let f=0;f<count;f++){const a=old.action(id,d,f),b=now.action(id,d,f);A.equal(hash(a),hash(b),'pixel '+id+'/'+d+'/'+f);n++;}
 A(old.cacheSize()<=84&&now.cacheSize()<=84);
}
for(let id=0;id<10;id++){const i=id===8?80:id;A.equal(hash(old.action(i,0,0)),hash(now.thumbnail(id)));A(now.readyHero(id));for(let d=0;d<4;d++)for(const p of [0,.2,.6,1]){A.equal(JSON.stringify(old.castHand(id,d,p,false)),JSON.stringify(now.castHand(id,d,p,false)));A.equal(old.attackStage(id,p),now.attackStage(id,p));}}
A.equal(n,990);console.log('PASS',n,'all exact native RGBA frames, 10 exact eager thumbs, all anchors/attack phases unchanged, bounded cache');
