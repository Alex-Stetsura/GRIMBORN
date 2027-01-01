const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const baseline=path.resolve(process.argv[2]),candidate=path.resolve(process.argv[3]);
const raw=fs.readFileSync(path.join(baseline,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]');
const load=new Function('require','__dirname',raw+';return load;')(require,path.join(baseline,'tests'));
const snap=a=>JSON.parse(a.run('JSON.stringify({fpsFrames,fpsLast,fpsPrevious,fpsWasPlaying,fpsWasLongGap,fpsResetPending,artLowSamples,artHighSamples,artDensity,W,H,w:canvas.width,h:canvas.height,settings:gameSettings,state,p:{x:p.x,y:p.y,hp:p.hp},text:fpsCounter.textContent,display:fpsCounter.style.display})'));
let cases=0,offSamples=0,onSamples=0,clipped=0;
for(const dims of [[320,568,3],[844,390,3]])for(const [quality,mode] of [['low','auto'],['medium','auto'],['medium','sharp'],['high','auto'],['high','sharp']]){
 const old=load(baseline,dims),a=load(candidate,dims);
 for(const q of [old,a])q.run(`main();hero=2;start({cinematic:false});gameSettings.graphics="${quality}";gameSettings.renderResolution="${mode}";gameSettings.fps=false;resetArtDensity();countFPS(10)`);
 a.run('globalThis.qReads=0;globalThis.qPlaces=0;const ov=fpsVisibleViewport,op=fpsPlace;fpsVisibleViewport=function(){qReads++;return ov()};fpsPlace=function(v){qPlaces++;return op(v)}');
 const stored=a.storage.get('grimborn_3d_solo_settings_v1');
 for(let i=1;i<=75;i++){for(const q of [old,a])q.run('countFPS('+(10+i*1000/30)+')');if(i%15===0){A.deepEqual(snap(a),snap(old));A(a.run('qReads===0&&qPlaces===0'));offSamples++;}}
 // The displayed pixels must be sampled AFTER the existing adaptive change.
 for(const q of [old,a])q.run('gameSettings.fps=true');
 for(let i=76;i<=150;i++){for(const q of [old,a])q.run('countFPS('+(10+i*1000/30)+')');if(i%15===0){let av=snap(a),bv=snap(old),lines=av.text.split('\n');A.equal(lines[0],bv.text);delete av.text;delete bv.text;A.deepEqual(av,bv);if(lines.length===2){A(lines[1].includes('РЕНДЕР '+av.w+'×'+av.h));A(lines[1].includes('ЭКРАН '+dims[0]+'×'+dims[1]));A(lines[1].endsWith((quality==='high'?'ВЫС':quality==='medium'?'СРЕД':'НИЗ')+'/'+(quality==='high'&&mode==='sharp'?'ЧЁТК':'АВТО')));onSamples++;}}}
 const [vw,vh]=dims.map((x,i)=>i===0?x-20:i===1?x-40:x);
 for(const q of [old,a])q.run(`window.visualViewport={offsetLeft:7,offsetTop:10,width:${vw},height:${vh}};countFPS(6010);for(let i=1;i<=65;i++)countFPS(6010+i*1000/60)`);
 A(a.run(`fpsCounter.textContent.includes("ЭКРАН ${vw}×${vh}")`));clipped++;
 for(const q of [old,a])q.run('pause();countFPS(8000)');A.deepEqual(snap(a),snap(old));A.equal(a.run('fpsCounter.textContent'),'— FPS');
 for(const q of [old,a])q.run('resume();countFPS(9000)');A.deepEqual(snap(a),snap(old));A.equal(a.run('fpsCounter.textContent'),'— FPS');
 A.equal(a.storage.get('grimborn_3d_solo_settings_v1'),stored);cases++;
}
console.log(JSON.stringify({cases,offSamples,onSamples,clipped,defaultOffNoExtraReads:true,exactSampleAndAdaptiveParity:true,physicalIPhone:false}));
