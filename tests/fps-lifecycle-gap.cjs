// Actual loaded source and frame/FPS functions with controlled timestamps.
// This models background / resume order, not device GPU performance.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const a=load(root,[390,844]),r=a.run;
r('main();start();gameSettings.graphics="medium";resetArtDensity();countFPS(10)');
A.equal(r('artDensity'),1.5);
// Normal 60Hz rendering with two short isolated 90/130ms stalls must keep
// its ordinary FPS window and density (no suspension reset/downscale).
r('for(let i=1;i<=132;i++)countFPS(10+i*1000/60+(i>=20?90:0)+(i>=75?130:0))');A.equal(r('artDensity'),1.5);A.equal(r('artLowSamples'),0);A(r('parseInt(fpsCounter.textContent)>=45&&parseInt(fpsCounter.textContent)<=61'));
const dims=()=>r('JSON.stringify({w:canvas.width,h:canvas.height,W,H})'),initial=dims();
function hiddenCycle(t){r('document.hidden=true');a.events.visibilitychange({});A(r('state==="pause"'));r('document.hidden=false');a.events.visibilitychange({});r('resume()');r(`countFPS(${t})`);}
hiddenCycle(10000);hiddenCycle(20000);
A.equal(r('artDensity'),1.5,'two suspended/background RAF gaps must not reduce Medium density');A.equal(dims(),initial);
// Some page restores expose a long first-frame gap with no new explicit
// visibility signal in the current event stream. Discard these isolated gaps.
r('countFPS(20016);countFPS(30000);countFPS(30016);countFPS(40000)');A.equal(r('artDensity'),1.5);A.equal(dims(),initial);
// Paused/menu samples must never be treated as rendered time in a resumed run.
r('countFPS(40016);countFPS(41000);pause();countFPS(42000);resume();countFPS(43000)');A.equal(r('artDensity'),1.5);
// Legitimate, continuously rendered 30fps still adapts Medium after two
// windows; nine continuous seconds of 60fps restore the requested density.
r('for(let i=1;i<=75;i++)countFPS(43000+i*1000/30)');A.equal(r('artDensity'),1);A.notEqual(dims(),initial);A.match(r('fpsCounter.textContent'),/3[01] FPS/);
r('for(let i=1;i<=630;i++)countFPS(45500+i*1000/60)');A.equal(r('artDensity'),1.5);A.equal(dims(),initial);A.match(r('fpsCounter.textContent'),/6[01] FPS|59 FPS/);
// High/Sharp remain explicit. Actual continuous low frame rate and modeled
// interruptions do not change sharp backing or logical geometry/preferences.
r('gameSettings.graphics="high";gameSettings.renderResolution="sharp";resetArtDensity()');const high=dims();
for(const t of [65000,75000])hiddenCycle(t);r('for(let i=1;i<=100;i++)countFPS(75000+i*1000/30)');A.equal(dims(),high);A.equal(r('gameSettings.renderResolution'),'sharp');A.equal(r('gameSettings.graphics'),'high');
// BFCache/navigation signals also reset FPS accounting and pause play. The
// restored page remains paused until the player explicitly resumes.
r('gameSettings.graphics="medium";resetArtDensity()');a.events.pagehide({persisted:true});A.equal(r('state'),'pause');a.events.pageshow({persisted:true});A.equal(r('state'),'pause');r('resume();countFPS(90000)');A.equal(r('artDensity'),1.5);
// Repeated truly long frames are not mistaken for isolated suspension gaps.
r('countFPS(93000);countFPS(96000)');A.equal(r('artDensity'),1);
// The two other explicit presets still retain the original behavior. Low is
// deliberately 1x logical pixels and High Auto is never adaptively lowered.
r('gameSettings.graphics="low";gameSettings.renderResolution="auto";resetArtDensity();countFPS(100000)');const low=dims();r('for(let i=1;i<=480;i++)countFPS(100000+i*1000/60)');A.equal(r('artDensity'),1);A.equal(dims(),low);A.equal(r('canvas.style.imageRendering'),'pixelated');
r('gameSettings.graphics="high";resetArtDensity();countFPS(110000)');const highAuto=dims();r('for(let i=1;i<=100;i++)countFPS(110000+i*1000/30)');A.equal(dims(),highAuto);A.equal(r('artDensity'),2);A.equal(r('gameSettings.renderResolution'),'auto');A.equal(r('canvas.style.imageRendering'),'auto');
console.log('PASS 2 visibility gaps + 2 no-event idle gaps + pause/resume + pagehide/pageshow; continuous 30fps and repeated 3s frames adapt Medium, 60fps restores, explicit High/Sharp exact; modeled timestamps only');
