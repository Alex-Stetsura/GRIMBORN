/* Pair exact TEST.148 actual Arachnid claw sources, independent venom/web/secondary priority and unchanged real cone; QA_WIDTH=390/844 node tests/claw-source-native.cjs <exact TEST.148>. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.148 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");




const setup=`let clawCasts=[],damageEvents=[],webCasts=[],spitCasts=[];
GameEvents.on("weapon:cast",v=>{if(v.hero===8){if(v.kind==="leinadClaw")clawCasts.push(v);if(v.kind==="leinadWeb")webCasts.push(v);if(v.kind==="spiderSpit")spitCasts.push(v);}});
GameEvents.on("analytics:damage-dealt",v=>damageEvents.push({kind:v.kind,base:v.baseKind,damage:v.appliedDamage,x:v.enemy.x,y:v.enemy.y}));
function target(x,y){return {type:0,x:p.x+x,y:p.y+y,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0};}
// The same legal visible far distance uses the long camera axis.
function farTarget(d){return W>H?target(d,0):target(0,-d);}
function prepare(form,dx,dy,dt,early=false){
 main();hero=8;map=0;level=0;start({cinematic:false});
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=0;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p.spitCD=p.leinadWebCD=999;enemies=[];anim=0;time=[0,90,270,600][form];clawCasts=[];damageEvents=[];webCasts=[];spitCasts=[];
 Archanit.update(0);if(Archanit.stage(p)!==form)throw Error("actual mutation did not reach form");
 p.dx=dx;p.dy=dy;mx=0;my=0;keys={};AnimationState.updateMovement();
 if(early){dash();time+=dt;anim+=dt;updatePlayer(dt);AnimationState.updateMovement();}
 enemies=[target(dx*45,dy*45),target(dx*70+dy*15,dy*70-dx*15),target(-dx*45,-dy*45)];
}
function strike(){updateWeapons(0);AnimationState.updateMovement();}
function advance(dt){time+=dt;anim+=dt;updatePlayer(dt);updatePlayerShots(dt);AnimationState.updateMovement();}
function snap(){return JSON.stringify({p,enemies,shots,fx,time,state,save,clawCasts,damageEvents,webCasts,spitCasts,gold,kills});}
`;
for(const a of [old,app])a.run(setup);
const board=createCanvas(1395,850),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=17){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN / Арахнид — удар когтями действительно позой каждой формы",14,29,23);
label("Исходные 160px модели, прежние 36/41/48/57px размеры и точный мировой конус 98 × 1,12 сохранены.",14,55);
function crop(a,x,y){const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),x0=cx-82,y0=cy-68,sw=164,sh=140;g.drawImage(cv,x0*sx,y0*sy,sw*sx,sh*sy,x,y,310,160);}
let comparisons=0,localChecks=0,coneChecks=0,poses=0;
function paired(code){for(const z of [old,app])z.run(code);A.equal(old.run("snap()"),app.run("snap()"),"same authoritative state");comparisons++;}
function bodies(a){
 const ctx=a.nativeGame.getContext("2d"),dr=ctx.drawImage.bind(ctx),calls=[],dim=a.run("Archanit.size(p)");
 const ids=new WeakMap(),h=s=>{if(!ids.has(s))ids.set(s,hash(s));return ids.get(s);};
 ctx.drawImage=function(s,...d){if(s?.width===160&&s?.height===160&&d.length===4&&d[2]===dim&&d[3]===dim&&ctx.globalAlpha===1)calls.push({hash:h(s),d});return dr(s,...d);};
 try{a.run("render()");}finally{ctx.drawImage=dr;}
 return calls;
}
function local(a){
 const ctx=a.nativeGame.getContext("2d"),tr=ctx.translate.bind(ctx),st=ctx.stroke.bind(ctx),translations=[],strokes=[];let last=null;
 ctx.translate=function(x,y){last=[x,y];return tr(x,y);};
 ctx.stroke=function(...arg){if(["#e2dac7","#9eaeb1"].includes(ctx.strokeStyle)){translations.push(last);strokes.push({color:ctx.strokeStyle,width:ctx.lineWidth,alpha:ctx.globalAlpha});}return st(...arg);};
 try{a.run("GraphicsPacks.actor(W/2,H/2,-1,heroes[8][5])");}finally{ctx.translate=tr;ctx.stroke=st;}
 return {translations,strokes};
}
function effects(a,spit=false){
 const ctx=a.nativeGame.getContext("2d"),ar=ctx.arc.bind(ctx),arcs=[];
 ctx.arc=function(x,y,r,start,end,...args){arcs.push([x,y,r,start,end]);return ar(x,y,r,start,end,...args);};
 try{a.run("c.clearRect(0,0,W,H);WeaponVisuals.draw()"+(spit?";ArsenalFX.draw()":""));}finally{ctx.arc=ar;}
 return {hash:hash(a.nativeGame),arcs};
}
const dirs=[[0,1],[1,0],[0,-1],[-1,0]],tipRelease=[
 [[-11,-16],[15,-16],[-15,-21],[-15,-16]], [[-10,-18],[17,-21],[-13,-23],[-18,-20]], [[-6,-22],[20,-30],[13,-35],[-20,-28]], [[-9,-15],[22,-24],[-10,-45],[-22,-25]]
],tipRecovery=[
 [[-10,-16],[15,-17],[-14,-21],[-15,-16]], [[-9,-17],[18,-19],[12,-22],[-17,-19]], [[-2,-19],[21,-28],[16,-35],[-20,-27]], [[-13,-15],[22,-16],[-10,-45],[-22,-17]]
],tipDash=[
 [[3,-13],[16,-17],[14,-22],[-16,-17]], [[3,-16],[16,-19],[17,-23],[-17,-20]], [[13,-23],[19,-27],[-16,-29],[-19,-30]], [[-15,-22],[20,-12],[-10,-37],[-21,-13]]
];
for(let form=0;form<4;form++)for(const [dir,[dx,dy]] of dirs.entries())for(const dt of [.045,1/60])for(const early of [false,true]){
 for(const a of [old,app])a.resetSeed();paired(`prepare(${form},${dx},${dy},${dt},${early})`);paired("strike()");
 A(app.run("clawCasts.length===1&&clawCasts[0].kind==='leinadClaw'&&clawCasts[0].radius===98&&clawCasts[0].halfArc===1.12&&damageEvents.length===2&&damageEvents.every(v=>v.damage===30)&&enemies[2].hp===10000"),"actual two hits and outside target unchanged");
 const show=width===390&&dt===.045&&!early&&dir===1;
 for(const [phase,advanceBy] of [0,.13].entries()){
  if(advanceBy)paired(`p.cool=999;advance(${advanceBy})`);
  const prev=bodies(old),next=bodies(app);A.equal(old.run("snap()"),app.run("snap()"));
  const slot=app.run("p.burst>0")?17:phase===0?7:8,dim=app.run("Archanit.size(p)");
  const wanted=hash(app.run(`HeroMotion.action(${80+form},${dir},${slot})`));A(next.some(v=>v.hash===wanted&&v.d[0]===-dim/2&&v.d[1]===-dim+3),"actual authored facing/claw release/recovery body pose");poses++;
  A.equal(wanted,hash(old.run(`HeroMotion.action(${80+form},${dir},${slot})`)),"native source hash unchanged");
  if(show){const x=14+phase*690,y=77+form*185;label("Форма "+(form+1)+" / "+dim+"px — "+(phase===0?"момент попадания":"восстановление"),x,y,16);label("До",x+8,y+18,14);label("После",x+340,y+18,14);crop(old,x+4,y+22);crop(app,x+336,y+22);}
  const prior=local(old),current=local(app);
  A(prior.translations.length>0&&Math.abs(prior.translations[0][1]-(old.run("H/2")-11))<.001,"actual old universal local origin");
  const q=(slot===17?tipDash:phase===0?tipRelease:tipRecovery)[form][dir],expected=[Math.round(app.run("W/2"))+q[0],Math.round(app.run("H/2"))+q[1]];
  A.deepEqual(current.translations[0],expected,"true measured front claw source on current actual pose");
  A.equal(current.strokes.length,3);A(current.strokes.every(v=>v.alpha>0));localChecks++;
  const a=effects(old),b=effects(app);A.deepEqual(a,b,"all real world cone/impact geometry and native pixels identical");
  A(a.arcs.some(v=>Math.abs(v[2]-98)<.001&&Math.abs(v[3]+1.12)<.001&&Math.abs(v[4]-1.12)<.001),"full actual radius/half arc preserved");coneChecks++;
 }
}
// Real full venom spit while outside claw range in every mutation; no
// local claw is invented, not even alongside the native dash pose.
for(let form=0;form<4;form++){
 for(const a of [old,app])a.resetSeed();paired(`prepare(${form},0,-1,.045,true);p.cool=999;p.spitCD=0;enemies=[farTarget(150)];arachnidSpit(.01);advance(.15);arachnidSpit(.01)`);
 A(app.run("spitCasts.length===1&&shots.some(b=>b.kind==='spiderSpit')&&clawCasts.length===0"));
 const a=bodies(old),b=bodies(app);A.deepEqual(b,a,"venom-only authored body draw untouched");A.equal(hash(old.nativeGame),hash(app.nativeGame),"actual venom-only full frame exact");
}
// True spinneret-only and real simultaneous spinneret/claw: no new local
// claw passes through the priority web body, true cone and web both retained.
for(const form of [2,3])for(const combined of [false,true]){
 for(const a of [old,app])a.resetSeed();
 paired(`prepare(${form},1,0,.045,false);p.spitCD=999;p.leinadWebCD=0;p.cool=${combined?0:999};enemies=[target(45,0),farTarget(140)];strike()`);
 A(app.run(`webCasts.length===1&&shots.some(b=>b.kind==='leinadWeb')&&clawCasts.length===${combined?1:0}`));
 const a=bodies(old),b=bodies(app);A.deepEqual(b,a,"real priority spinneret body exact");if(!combined)A.equal(hash(old.nativeGame),hash(app.nativeGame));
 A.equal(local(app).strokes.length,0,"no simulated claw while actual spinneret body active");
 A.deepEqual(effects(old),effects(app),"simultaneous web and ground cone cues exact");
}
// Real simultaneous venom+claw: the existing actual spit body remains
// authoritative; its projectile and cue are not replaced with the claw.
for(let form=0;form<4;form++){
 for(const a of [old,app])a.resetSeed();
 paired(`prepare(${form},1,0,.045,false);p.cool=999;p.spitCD=0;enemies=[farTarget(150)];arachnidSpit(.01);advance(.15);enemies.push(target(45,0));p.cool=0;strike()`);
 A(app.run("spitCasts.length===1&&clawCasts.length===1&&shots.some(b=>b.kind==='spiderSpit')"));
 const a=bodies(old),b=bodies(app);A.deepEqual(b,a,"actual venom body priority preserved");
 A.equal(local(app).strokes.length,0,"no fake local claw through actual venom pose");A.deepEqual(effects(old,true),effects(app,true),"actual same venom and accepted ground cone");
}
// Secondary-only fire still uses its own true weapon cue, no generic claw.
for(const a of [old,app])a.resetSeed();paired("prepare(2,1,0,.045,false);p.cool=999;p.fire=1;p.fireCD=0;strike();advance(.04)");
A(app.run("clawCasts.length===0&&shots.length===1&&shots[0].kind==='fire'"));A(local(old).strokes.length>0);A.equal(local(app).strokes.length,0);A.deepEqual(effects(old),effects(app));
label(`Парные проверки: ${comparisons} состояний; ${localChecks} источников когтей; ${coneChecks} точных мировых конусов. Плевок/паутина сохранены.`,14,840,16);
if(width===390)fs.writeFileSync(process.argv[3]||"/tmp/gb148-claw-native-proof.png",board.toBuffer("image/png"));
console.log("PASS",view.join("x"),comparisons,"exact paired gameplay states",localChecks,"actual claw source checks",poses,"actual authorized body poses",coneChecks,"pixel-identical world cones/impact cues; 4 venom-only, 4 web-only/combined, 4 venom+claw priority cases, actual secondary fire intact.");
