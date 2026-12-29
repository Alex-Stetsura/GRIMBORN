const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function load(f,w,h,q){
const cv={width:0,height:0,style:{},getContext(){return c}},c={imageSmoothingEnabled:false,setTransform(...v){this.transform=v}},dark={width:0,height:0,getContext(){return {}}};
const ctx=vm.createContext({document:{getElementById:()=>cv,createElement:()=>dark},innerWidth:w,innerHeight:h,addEventListener(){},Math});
ctx.window=ctx;ctx.gameSettings={graphics:q};ctx.state='play';
vm.runInContext(fs.readFileSync(f,'utf8').split('const rnd=')[0]+';globalThis.snapshot=()=>({W,H,artDensity,width:canvas.width,height:canvas.height,darkW:dark.width,darkH:dark.height,css:canvas.style.imageRendering,smoothing:c.imageSmoothingEnabled,transform:c.transform});globalThis.sample=sampleArtDensity;',ctx);
return ctx;
}
for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]]){
 const a=load(process.argv[2]+'/src/state.js',w,h,'high'),b=load(require('node:path').resolve(__dirname,'../src/state.js'),w,h,'high');let first=JSON.stringify(b.snapshot());
 for(let n=0;n<10;n++){a.sample(30);b.sample(30)}
 let before=a.snapshot(),after=b.snapshot();
 assert.equal(before.artDensity,1);assert.equal(before.css,'pixelated');assert.equal(JSON.stringify(after),first);
 assert.equal(after.W,before.W);assert.equal(after.H,before.H);assert.equal(after.darkW,before.darkW);assert.equal(after.darkH,before.darkH);
 assert.equal(after.css,'auto');assert(after.smoothing);
 b.gameSettings.graphics='low';vm.runInContext('resetArtDensity()',b);assert.equal(b.snapshot().artDensity,1);
 b.gameSettings.graphics='high';vm.runInContext('resetArtDensity()',b);assert.equal(JSON.stringify(b.snapshot()),first);
 console.log('PASS',w,h,'old after 10 30fps samples',before.width,before.height,before.css,'candidate',after.width,after.height,after.css,'logical and darkness same, explicit low still works');
}
