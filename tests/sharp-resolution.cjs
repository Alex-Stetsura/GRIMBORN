/* Native real setting/viewport/input regression (DOM/Canvas controlled;
   no physical iPhone claim). Exact .90 baseline for Auto comparison. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2];A(baseline,"exact baseline checkout required");
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("innerWidth:viewport[0],innerHeight:viewport[1]","innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]");
const load=new Function("require","__dirname",raw+";return load;")(require,__dirname);
const val=(a,s)=>JSON.parse(a.run("JSON.stringify("+s+")"));
const display=a=>val(a,"({W,H,w:canvas.width,h:canvas.height,dw:dark.width,dh:dark.height,artDensity,css:canvas.style.imageRendering,smoothing:c.imageSmoothingEnabled})");
function event(id,x,y){return{pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){}}}
let viewportCases=0,world=0,slow=0,rotations=0,stored=0;
for(const [w,h] of [[390,844],[844,390]])for(const dpr of [1,2,3]){
 const old=load(baseline,[w,h,dpr]),a=load(root,[w,h,dpr]),r=a.run;
 A(r('gameSettings.renderResolution==="auto"'));
 A.deepEqual(display(a),display(old));
 r('main();openSettings()');A(a.get("panel").innerHTML.includes("resolutionSharp")&&a.get("panel").innerHTML.includes("Авто"));
 r('changeRenderResolution("sharp")');const high=display(a);
 A.equal(high.W,Math.ceil(w/2));A.equal(high.H,Math.ceil(h/2));A.equal(high.dw,high.W);A.equal(high.dh,high.H);
 A(high.css==="auto"&&high.smoothing&&high.w*high.h<=700000);
 const expected=dpr===1?[w,h]:w===390?[566,1224]:[1224,566];
 A.deepEqual([high.w,high.h],expected);
 A.equal(JSON.parse(a.storage.get("grimborn_3d_solo_settings_v1")).renderResolution,"sharp");stored++;
 // Auto/low and medium retain the prior dimensions, styling, and adaptive
 // behavior, while remembered high sharp selection survives the presets.
 for(const q of ["low","medium"]){old.run(`changeGraphics("${q}")`);r(`changeGraphics("${q}")`);A.deepEqual(display(a),display(old));A(!a.get("panel").innerHTML.includes("resolutionSharp"));}
 old.run('changeGraphics("high")');r('changeGraphics("high")');A.deepEqual(display(a),high);
 // Actual starting state, pointer, movement and dash values remain exact.
 for(const b of [old,a]){b.resetSeed();b.run("main();hero=2;map=0;level=0;start({cinematic:false});spawnCD=nextBoss=9999;p.need=p.cool=1e9;");}
 const geometry='({W,H,dw:dark.width,dh:dark.height,x:X(p.x+25),y:Y(p.y+25),controls:MobileControls.apply()})';
 A.deepEqual(val(a,geometry),val(old,geometry));
 for(const b of [old,a]){
  const g=b.get("game").handlers,x=w*.5,y=h*.44;g.pointerdown(event(1,x,y));g.pointermove(event(1,x+20,y+4));
  b.run("updatePlayer(.035)");b.get("dash").handlers.pointerdown(event(2,0,0));b.run("updatePlayer(.035)");
 }
 A.deepEqual(val(a,"({p,mx,my,stick,time,enemies})"),val(old,"({p,mx,my,stick,time,enemies})"));world++;
 // Explicit high does not visually collapse at 30 FPS.
 r("for(let i=0;i<10;i++)sampleArtDensity(30)");A.deepEqual(display(a),high);slow++;
 r('pause();pauseTab("settings")');A(a.get("panel").innerHTML.includes("resolutionSharp"));
 r('changeRenderResolution("auto")');A(r('state==="pause"&&gameSettings.renderResolution==="auto"'));A.deepEqual(display(a),display(old));
 r('changeRenderResolution("sharp");resume()');A.deepEqual(display(a),high);
 // Orientation recalculates the backing and strict cap but keeps logical
 // dimensions and mobile controls independent of DPR / sharp mode.
 r(`innerWidth=${h};innerHeight=${w};resize();MobileControls.apply()`);
 const rotated=display(a);A.deepEqual([rotated.w,rotated.h],[expected[1],expected[0]]);A.equal(rotated.W,Math.ceil(h/2));A.equal(rotated.H,Math.ceil(w/2));rotations++;
 viewportCases++;
}
// Any combination, including large and odd CSS viewports that cross the
// 700k boundary after integer rounding, stays under the explicit cap.
let capped=0;
for(const [w,h] of [[393,852],[852,393],[430,932],[932,430],[1024,768],[1920,1080],[3840,2160],[2048,1536]])for(const dpr of [1,2,3]){
 const a=load(root,[w,h,dpr]);a.run('gameSettings.graphics="high";gameSettings.renderResolution="sharp";resetArtDensity()');const q=display(a);
 A(q.w*q.h<=700000&&q.w>0&&q.h>0&&q.dw===q.W&&q.dh===q.H);capped++;
}
console.log({viewportCases,world,slow,rotations,stored,capped,physicalIPhone:false});
