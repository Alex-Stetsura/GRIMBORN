/* Pair exact TEST.147: actual Herald 360° shout, measured authored head pose/release, unchanged area, damage and other actors. QA_WIDTH=390/844 node tests/herald-mouth-native.cjs <exact TEST.147>. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.147 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");



const setup=`let casts=[],hitsNative=[];
GameEvents.on("weapon:cast",v=>{if(v.hero===9)casts.push(v);});
GameEvents.on("analytics:damage-dealt",v=>hitsNative.push({kind:v.kind,base:v.baseKind,damage:v.appliedDamage,x:v.enemy.x,y:v.enemy.y}));
function prepare(id,dx,dy,dt,early=false,secondary=false){
 main();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};hero=id;map=0;level=0;start({cinematic:false});
 if(hero!==id||!HeroMotion.has(id===8?80:id))throw Error("actual hero did not start");
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=secondary?999:0;p.damage=30;p.crit=0;p.multi=1;p.fire=secondary?1:0;p.bolt=p.blades=0;enemies=[];anim=time=0;casts=[];hitsNative=[];
 p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};AnimationState.updateMovement();
 if(early){dash();mx=my=0;time+=dt;anim+=dt;updatePlayer(dt);AnimationState.updateMovement();}
 mx=my=0;
 const e=(x,y)=>({type:0,x:p.x+x,y:p.y+y,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});
 enemies=[e(dx*45,dy*45),e(-dx*65,-dy*65),e(dy*75,-dx*75),e(dx*145,dy*145)];p.cool=secondary?999:0;
}
function strike(){updateWeapons(0);AnimationState.updateMovement();}
function advance(dt){time+=dt;anim+=dt;updatePlayer(dt);updatePlayerShots(dt);AnimationState.updateMovement();}
function snap(){return JSON.stringify({p,enemies,shots,fx,time,state,save,casts,hitsNative,gold,kills});}
`;
for(const a of [old,app])a.run(setup);
const board=createCanvas(1395,850),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=17){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN / Глашатай — крик действительно начинается у рта",14,29,23);
label("Исходные 160px позы; прежний полный радиус крика и фактический урон сохранены.",14,55);
const zoom=createCanvas(1300,405),z=zoom.getContext("2d");z.fillStyle="#20232a";z.fillRect(0,0,zoom.width,zoom.height);z.fillStyle="#e9ddc9";z.font="bold 20px sans-serif";z.fillText("Настоящий момент попадания t=0: поза и локальное начало крика",14,29);
function closeCrop(a,x,y){const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2");z.drawImage(cv,(cx-31)*sx,(cy-41)*sy,62*sx,64*sy,x,y,145,145);}

function crop(a,x,y,w=270){const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),x0=cx-85,y0=cy-95,sw=170,sh=160;g.drawImage(cv,x0*sx,y0*sy,sw*sx,sh*sy,x,y,w,w*sh/sw);}
let comparisons=0,localChecks=0,ringChecks=0,poses=0,otherFrames=0;
function paired(code){for(const z of [old,app])z.run(code);A.equal(old.run("snap()"),app.run("snap()"),"same authoritative state");comparisons++;}
function bodies(a){
 const ctx=a.nativeGame.getContext("2d"),dr=ctx.drawImage.bind(ctx),calls=[];
 const ids=new WeakMap(),h=s=>{if(!ids.has(s))ids.set(s,hash(s));return ids.get(s);};
 ctx.drawImage=function(s,...d){if(s?.width===160&&s?.height===160&&d.length===4&&d[2]===36&&d[3]===36&&ctx.globalAlpha===1)calls.push({hash:h(s),d});return dr(s,...d);};
 try{a.run("render()");}finally{ctx.drawImage=dr;}
 return calls;
}
function local(a){
 const ctx=a.nativeGame.getContext("2d"),tr=ctx.translate.bind(ctx),st=ctx.stroke.bind(ctx),translations=[],strokes=[];let last=null;
 ctx.translate=function(x,y){last=[x,y];return tr(x,y);};
 ctx.stroke=function(...arg){if(["#d1e7e8","#8fbac9"].includes(ctx.strokeStyle)){translations.push(last);strokes.push({color:ctx.strokeStyle,width:ctx.lineWidth,alpha:ctx.globalAlpha});}return st(...arg);};
 try{a.run("GraphicsPacks.actor(W/2,H/2,-1,heroes[9][5])");}finally{ctx.translate=tr;ctx.stroke=st;}
 return {translations,strokes};
}
function ring(a){
 const ctx=a.nativeGame.getContext("2d"),el=ctx.ellipse.bind(ctx),ellipses=[];
 ctx.ellipse=function(x,y,rx,ry,...args){ellipses.push([x,y,rx,ry]);return el(x,y,rx,ry,...args);};
 try{a.run("c.clearRect(0,0,W,H);WeaponVisuals.draw()");}finally{ctx.ellipse=el;}
 return {hash:hash(a.nativeGame),ellipses};
}
const dirs=[[0,1],[1,0],[0,-1],[-1,0]],mouthRelease=[[0,-25],[7,-24],[0,-29],[-7,-25]],mouthRecovery=[[0,-24],[8,-23],[0,-29],[-8,-24]],mouthDash=[[1,-22],[11,-23],[1,-27],[-10,-23]];
for(const [dir,[dx,dy]] of dirs.entries())for(const dt of [.045,1/60])for(const early of [false,true]){
 for(const a of [old,app])a.resetSeed();paired(`prepare(9,${dx},${dy},${dt},${early})`);
 paired("strike()");
 A(app.run("casts.length===1&&casts[0].kind==='chapaEcho'&&casts[0].radius===basicAttackReach()&&hitsNative.length===3&&enemies[3].hp===10000"),"three actual hits of full radius including behind/side, outsider unchanged");
 const show=width===390&&dt===.045&&!early;
 for(const [phase,advanceBy] of [0,.20,.12].entries()){
  if(advanceBy)paired(`p.cool=999;advance(${advanceBy})`);
  const prev=bodies(old),next=bodies(app);A.equal(old.run("snap()"),app.run("snap()"));
  const slot=app.run("p.burst>0")?17:phase===0?7:phase===1?8:9;
  const wanted=hash(app.run(`HeroMotion.action(9,${dir},${slot})`));A(next.some(v=>v.hash===wanted&&v.d[0]===-18&&v.d[1]===-33),"actual authored facing/open mouth/recovery body pose");poses++;
  A.equal(wanted,hash(old.run(`HeroMotion.action(9,${dir},${slot})`)),"native source hash unchanged");
  if(show&&phase===0){const x=14+dir*320;z.font="bold 16px sans-serif";z.fillText(["Вниз","Вправо","Вверх","Влево"][dir],x,59);z.fillText("До",x,79);z.fillText("После",x+151,79);closeCrop(old,x,87);closeCrop(app,x+151,87);}
  if(show&&phase===1){const x=14+dir*342;label(["Вниз","Вправо","Вверх","Влево"][dir],x,84,20);label("До",x,107,15);crop(old,x,117,310);label("После",x,439,15);crop(app,x,449,310);}
  const prior=local(old),current=local(app);
  A(prior.translations.length>0&&Math.abs(prior.translations[0][1]-(old.run("H/2")-11))<.001,"actual old wrong waist origin");
  if(phase<2){
   const q=slot===17?mouthDash[dir]:phase===0?mouthRelease[dir]:mouthRecovery[dir];
   const expected=[Math.round(app.run("W/2"))+q[0],Math.round(app.run("H/2"))+q[1]];
   A.deepEqual(current.translations[0],expected,"true measured mouth source on current actual pose");
   A.equal(current.strokes.length,3);A(current.strokes.every(v=>v.alpha>0));localChecks++;
  }else A.equal(current.strokes.length,0,"closed-mouth recovery no false trailing shout");
  const a=ring(old),b=ring(app);A.deepEqual(a,b,"all real world ring/impact geometry and native pixels identical");
  const radius=app.run("casts[0].radius");
  A(a.ellipses.some(v=>Math.abs(v[2]-radius)<.001&&Math.abs(v[3]-radius*.72)<.001),"full actual radius preserved");ringChecks++;
 }
}
// True combined attack: primary kills the nearest target, then a secondary
// weapon selects the enemy on the opposite side on the same update. The
// older committed shout direction must not be overwritten by that shot.
for(const a of [old,app])a.resetSeed();
paired("prepare(9,1,0,.045,false,false);enemies[0].hp=1;p.fire=1;p.fireCD=0;strike()");
A(app.run("casts.length===2&&casts[0].kind==='chapaEcho'&&casts[1].kind==='fire'&&enemies[0].dead&&shots.length===1&&shots[0].kind==='fire'"));
A(app.run("WeaponVisuals.heraldPrimaryPose().dir===1&&AnimationState.direction===3"),"primary mouth faces accepted direction, secondary selected opposite direction");
bodies(old);const combo=bodies(app);A(combo.some(v=>v.hash===hash(app.run("HeroMotion.action(9,1,7)"))&&v.d[0]===-18&&v.d[1]===-33),"actual committed shout release drawn despite separate secondary");
const mouth=local(app);A.deepEqual(mouth.translations[0],[Math.round(app.run("W/2"))+7,Math.round(app.run("H/2"))-24]);
A.deepEqual(ring(old),ring(app),"combined world shout and true secondary cue pixels unchanged");
localChecks++;poses++;ringChecks++;
// Secondary-only casts are not shouts: fire actual source, animation and impact unaffected.
for(const a of [old,app])a.resetSeed();
paired("prepare(9,1,0,.045,false,true);strike()");
A(app.run("casts.length===1&&casts[0].kind==='fire'&&shots.length===1&&shots[0].kind==='fire'"));
paired("advance(.04)");const oldLocal=local(old),newLocal=local(app);
A(oldLocal.strokes.length>0);A.equal(newLocal.strokes.length,0,"secondary fire no false mouth wave");
A.deepEqual(ring(old),ring(app),"actual secondary weapon cue identical");
for(let h=0;h<10;h++)if(h!==9){for(const a of [old,app])a.resetSeed();paired(`prepare(${h},1,0,.045,false,false);strike();advance(.06)`);old.run("render()");app.run("render()");A.equal(hash(old.nativeGame),hash(app.nativeGame),"all other hero full native frame identical");otherFrames++;}
label(`Фактические парные проверки: ${comparisons} состояний; ${localChecks} источников рта; ${ringChecks} точных мировых волн; ${otherFrames} других героев.`,14,813,16);
if(width===390){fs.writeFileSync(process.argv[3]||"/tmp/gb147-herald-mouth-native-proof.png",board.toBuffer("image/png"));z.fillStyle="#e9ddc9";z.font="bold 17px sans-serif";z.fillText("Урон уже принят нативной симуляцией: рот открыт сразу, область крика прежняя.",14,268);fs.writeFileSync("/tmp/gb147-herald-mouth-closeup.png",zoom.toBuffer("image/png"));}
console.log("PASS",view.join("x"),comparisons,"exact paired gameplay states",localChecks,"actual mouth source checks",poses,"actual authorized body poses",ringChecks,"pixel-identical world radius/impact cues",otherFrames,"pixel-identical other hero frames; secondary-only retains actual fire but no false shout.");
