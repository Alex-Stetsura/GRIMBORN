// Memory-bounded actual region-only comparison. Non-target atlas bytes are
// verified via manifests, not reconstructed/decoded across 4,000 canvases.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||'');A(before!==process.cwd());
const TAG=Buffer.from('GBNECR224v1').toString('base64'),assetName='ancientNecropolisGuardianRaster';
const manifest=dir=>JSON.parse(fs.readFileSync(path.join(dir,'src/boss-raster-manifest.json'),'utf8')).assets;
const oldM=manifest(before),newM=manifest(root);let untouched=0;
for(const a of oldM)if(a.name!==assetName){A.deepEqual(newM.find(x=>x.name===a.name),a);for(const q of a.files){const buf=fs.readFileSync(path.join(root,'src',q.path));A.equal(crypto.createHash('sha256').update(buf).digest('hex'),q.sha256);}untouched++;}
const pack=dir=>manifest(dir).find(x=>x.name===assetName).files.map(f=>fs.readFileSync(path.join(dir,'src',f.path),'utf8')).join('\n');
function make(dir,withPack=true){const native=createCanvas(450,450),g=native.getContext('2d'),calls=[];const c=new Proxy(g,{get(o,k){const v=o[k];return typeof v==='function'?(...a)=>{if(k==='drawImage')calls.push({image:[a[0].width,a[0].height],args:a.slice(1),transform:o.getTransform().toString()});return v.apply(o,a);}:v;},set(o,k,v){o[k]=v;return true;}});
 const ctx=vm.createContext({c,canvas:native,W:450,H:450,lights:[],gameSettings:{graphics:'high'},document:{createElement:()=>createCanvas(112,112)},p:{x:200,y:300},anim:0,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});const core=fs.readFileSync(path.join(dir,'src/boss-art-v2.js'),'utf8');vm.runInContext((withPack?pack(dir):'')+'\n'+core+';globalThis.B=BossArtV2;',ctx);
 const cine=fs.readFileSync(path.join(dir,'src/seal-cinematics.js'),'utf8');vm.runInContext(cine.slice(cine.indexOf(' function captureGuardian(e){'),cine.indexOf(' function drawHero('))+';globalThis.capture=captureGuardian;',ctx);
 return {ctx,B:ctx.B,g,calls};
}
const old=make(before),fresh=make(root);A.equal(old.B.sourceSize('necropolis'),112);A.equal(fresh.B.sourceSize('necropolis'),224);A.equal(fresh.B.SIZE,112);A.equal(fresh.B.readyRegion(6),true);A.equal(fresh.B.readyRegion(0),false);
let live=0,cinematics=0,deathZero=0;
for(const quality of ['high','low'])for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(const action of [0,1,2]){
 const ang=[Math.PI/2,0,-Math.PI/2,Math.PI][d],shape={type:33,guardianId:'necropolis',guardianMap:6,finalGuardian:true,big:true,phase,x:200,y:250,specialAngle:ang,warn:action===1?.4:0,specialActive:action===2?.5:0},pair=[];
 for(const a of [old,fresh]){a.ctx.gameSettings.graphics=quality;a.ctx.p={x:200+Math.cos(ang)*100,y:250+Math.sin(ang)*100};const e={...shape},snap=JSON.stringify(e);a.calls.length=0;A(a.B.draw(e,e.x,e.y));A.equal(JSON.stringify(e),snap);const shot=a.B.deathSnapshot(e),draw=a.calls.at(-1);A.equal(shot.size,116);A.equal(a.B.labelHeight(e),118);A.equal(shot.action,action);A.equal(shot.dir,d);const capture=a.ctx.capture(e);A.equal(capture.width,a===old?144:288);A.equal(JSON.stringify(e),snap);cinematics++;
  a.calls.length=0;A(a.B.death({...e,bossVisual:shot},0,e.x,e.y));const death=a.calls.at(-1);A.equal(JSON.stringify(e),snap);pair.push({shot:JSON.parse(JSON.stringify(shot)),draw,death});}
 A.deepEqual(pair[0].shot,pair[1].shot);A.deepEqual(pair[0].draw.args,pair[1].draw.args);A.equal(pair[0].draw.transform,pair[1].draw.transform);A.deepEqual(pair[0].death.args,pair[1].death.args);A.equal(pair[0].death.transform,pair[1].death.transform);live++;deathZero++;
}
const invalid=make(root,false),test=Array.from({length:96},()=>[TAG,'AAAA']);A.equal(invalid.B.registerRegion(0,test),false);A.equal(invalid.B.brokenRegion(0),true);const mixed=test.slice();mixed[4]=['AAAA','BBBB'];A.equal(invalid.B.registerRegion(6,mixed),false);A.equal(invalid.B.brokenRegion(6),true);
const malformed=test.map(q=>q.slice());malformed[0]=[TAG,Buffer.from([255,255,1,0,1,2,3,4]).toString('base64')];A.equal(invalid.B.registerRegion(6,malformed),true);A.throws(()=>invalid.B.sprite('necropolis',1,0,0,0),/span damaged/);
console.log(JSON.stringify({nonTargetAssetsExact:untouched,liveGeometryExact:live,deathInitialGeometryExact:deathZero,cinematicCaptures:cinematics,invalidPackGuards:true},null,2));
