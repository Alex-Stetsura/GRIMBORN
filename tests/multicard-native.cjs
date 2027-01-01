/* Pair exact TEST.144 and candidate: actual legal Multi skill selection, authored card sources, pause inventory and unchanged live combat. QA_WIDTH=390/844 node tests/multicard-native.cjs <exact TEST.144>. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]&&path.resolve(process.argv[2]);A(baseline,"exact TEST.144 baseline");
const width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),old=load(baseline,view),app=load(root,view);

const setup=`let multiEvents=[];GameEvents.on("weapon:cast",v=>{if(v.kind==="multishot")multiEvents.push(v);});
function multiStart(id,evo){
 main();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};hero=id;map=0;level=0;start({cinematic:false});
 if(hero!==id||!HeroMotion.has(id))throw Error("QA-only unlocked hero did not start");
 gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();
 p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.fire=p.bolt=p.blades=0;p.multi=evo?6:2;p.projectileSpeed=evo?224:195;
 enemies=[{type:0,x:75,y:0,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}];anim=time=0;multiEvents=[];
 p.dx=1;p.dy=0;mx=1;my=0;keys={};AnimationState.updateMovement();
 if(evo&&!canEvolveWeapon("multi"))throw Error("actual evolution not eligible");upgrade();
}
function multiAttack(){p.cool=0;updateWeapons(0);AnimationState.updateMovement();}
function multiTick(dt){time+=dt;anim+=dt;updatePlayerShots(dt);AnimationState.updateMovement();}
function multiSnap(){return JSON.stringify({p,enemies,shots,fx,time,state,save,multiEvents,gold,kills});}
`;

const pixel=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash("sha256").update(pixel(cv)).digest("hex");
for(const a of [old,app])a.run(setup);
// Instrument actual card canvas construction, not a reconstruction of its
// geometry. The test verifies the exact source canvas object of each symbol.
const doc=app.run("document"),originalCreate=doc.createElement,sourceDraws=[];
doc.createElement=function(...args){
 const cv=originalCreate.apply(doc,args);
 if(args[0]==="canvas"){
  const ctx=cv.getContext("2d"),original=ctx.drawImage.bind(ctx);
  ctx.drawImage=function(s,...d){if(cv.width===152&&cv.height===152)sourceDraws.push({source:s,d});return original(s,...d);};
 }
 return cv;
};
const board=createCanvas(1395,850),g=board.getContext("2d");g.fillStyle="#20232a";g.fillRect(0,0,board.width,board.height);
function label(text,x,y,size=17){g.font="bold "+size+"px sans-serif";g.fillStyle="#e9ddc9";g.fillText(text,x,y);}
label("GRIMBORN / Мультивыстрел: карточки теперь показывают реальные снаряды героя",12,29,22);
label("Это PNG из настоящего выбора улучшений, рядом — кадр реальной атаки. Механики и кадр боя не изменены.",12,55,17);
const {loadImage}=require("@napi-rs/canvas"),uriFrom=html=>html.match(/href="(data:image\/png;base64,[^"]+)"/)?.[1];
const image=uri=>loadImage(Buffer.from(uri.split(",")[1],"base64"));
const cardFrom=(a,evo)=>{
 const html=a.get("panel").innerHTML,options=[...html.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)];
 const choice=options.find(m=>m[2].includes('data-icon="multi"')===true&&m[2].includes("icon-evolved")===evo);
 A(choice,"actual Multi card offered by engine");const uri=uriFrom(choice[2]);A(uri,"actual native PNG in upgrade control");
 return {html,choice:choice[2],id:Number(choice[1]),uri};
};
const drawCrop=(a,x,y)=>{const cv=a.nativeGame,r=a.run,sx=cv.width/r("W"),sy=cv.height/r("H"),cx=r("W/2"),cy=r("H/2"),x0=cx-35,y0=cy-62,sw=125,sh=112;g.drawImage(cv,x0*sx,y0*sy,sw*sx,sh*sy,x,y,310,197);};
let paired=0,renderPairs=0,sourceCount=0,cards=0,unchangedCards=0;
function compare(code){for(const z of [old,app])z.run(code);A.equal(old.run("multiSnap()"),app.run("multiSnap()"),"exact authoritative snapshot");paired++;}
(async()=>{
for(const [row,[id,kind,name]] of [[1,"magic","Некромант"],[3,"bat","Морбиус"],[6,"hex","Ведьма"]].entries())for(const [col,evo] of [false,true].entries()){
 for(const a of [old,app])a.resetSeed();const from=sourceDraws.length;
 compare(`multiStart(${id},${evo})`);
 const a=cardFrom(old,evo),b=cardFrom(app,evo);
 A.equal(a.id,b.id);A.notEqual(a.uri,b.uri);A.equal(a.html,b.html.replaceAll(b.uri,a.uri),"only native card art changes, exact titles, recipes, controls and choices");
 A.equal(a.uri,old.run(`MenuIcons.icon("${evo?"Emulti":"multi"}")`).toDataURL("image/png"));
 // All three/six actual badge draw calls use the identical live projectile assets.
 const sources=sourceDraws.slice(from),frames=evo?[0,1,2,3,4,5]:[1,5,3];A.equal(sources.length,frames.length,"three/six original source draws, no other art or procedural geometry");
 for(const [j,f] of frames.entries()){
  const frame=kind==="bat"?f:0,expected=app.run(`WeaponArtV2.projectileAsset("${kind}",${evo},${frame})`);
  A.equal(sources[j].source,expected,"native card is drawn directly from actual source canvas");
  A.equal(hash(expected),hash(old.run(`WeaponArtV2.projectileAsset("${kind}",${evo},${frame})`)),"approved sprite source pixels unchanged");
  A.equal(sources[j].d.length,8,"exact visible alpha crop; no procedural symbol");sourceCount++;
 }
 const freshDrawCount=sourceDraws.length;A.equal(uriFrom(app.run(`MenuIcons.arm("multi",${evo},${id})`)),b.uri);A.equal(sourceDraws.length,freshDrawCount,"cached native composition reused");
 compare(`selectSkill(${a.id});multiAttack()`);
 const count=evo?6:3;A(app.run(`hero===${id}&&state==="play"&&p.multi===${count}&&p.evoMulti===${evo}&&shots.length===${count}&&shots.every(b=>b.kind==="${kind}"&&!!b.evolution===${evo})&&multiEvents.length===1`),"actual skill, real projectile count and kind");
 const damage=app.run("shots[0].damage");A(Math.abs(damage-(id===3?32.4:30)*(evo?1.35:1))<1e-8);
 for(let i=0;i<4;i++)compare("multiTick(.045)");
 for(const z of [old,app])z.run("render()");A.equal(hash(app.nativeGame),hash(old.nativeGame),"actual combat pixels unchanged");A.equal(old.run("multiSnap()"),app.run("multiSnap()"));renderPairs++;
 if(width===390){
  const x=12+col*690,y=77+row*242;
  label(name+" — "+(evo?"Тайная очередь":"Мультивыстрел"),x,y,20);
  const oldImage=await image(a.uri),newImage=await image(b.uri);
  label("До",x+8,y+28,15);label("После",x+140,y+28,15);label("Бой (тот же)",x+301,y+28,15);
  g.drawImage(oldImage,x+2,y+36,116,116);g.drawImage(newImage,x+134,y+36,116,116);
  // Actual SVG art has a 30×30 viewBox slot; show source at that scale too.
  g.drawImage(oldImage,x+44,y+160,30,30);g.drawImage(newImage,x+176,y+160,30,30);
  drawCrop(app,x+290,y+28);label(`${count} снар. · ${damage.toFixed(2)} урона / шт.`,x+292,y+223,15);
 }
 for(let i=0;i<32&&app.run("enemies[0].hp===1000");i++)compare("multiTick(1/60)");
 A(app.run("enemies[0].hp<1000"),"actual impact, not a card mockup");
 compare('pause();pauseTab("build")');
 const oldPanel=old.get("panel").innerHTML,newPanel=app.get("panel").innerHTML;
 A(oldPanel.includes(a.uri)&&newPanel.includes(b.uri),"same real composition in pause arsenal");A.equal(oldPanel,newPanel.replaceAll(b.uri,a.uri),"pause changes only same icon");
 cards++;
}
// Every unchanged weapon card (all 10 heroes including Huntress/Malkar),
// and all passive cards, remain byte-for-byte identical HTML/PNG.
for(const id of app.run("Array.from(MenuIcons.weaponIds)"))for(let h=0;h<10;h++)for(const e of [false,true]){
 if(id==="multi"&&[1,3,6].includes(h))continue;
 const js=`MenuIcons.arm("${id}",${e},${h})`;A.equal(app.run(js),old.run(js),"unchanged weapon card "+id+"/"+h+"/"+e);unchangedCards++;
}
for(const id of app.run("Array.from(MenuIcons.passiveIds)")){
 const js=`MenuIcons.option(["",0,null,true,{id:"${id}",category:"passive"}],2)`;A.equal(app.run(js),old.run(js),"unchanged passive "+id);unchangedCards++;
}
const artURIs=[];
for(const h of [1,3,6])for(const e of [false,true])artURIs.push(uriFrom(app.run(`MenuIcons.arm("multi",${e},${h})`)));
A.equal(new Set(artURIs).size,6,"all three classes and their real evolved variants distinct");
label("Охотница и Малькар: родные карточки сохранены. Остальные "+unchangedCards+" карточки также без изменений.",12,817,17);
label("Подтверждены 6 реальных выборов улучшений, "+sourceCount+" исходных спрайтов, "+paired+" точных пар состояний.",12,840,16);
if(width===390)fs.writeFileSync(process.argv[3]||"/tmp/gb144-multicard-native-proof.png",board.toBuffer("image/png"));
console.log("PASS",view.join("x"),cards,"real upgrade selections and pause inventory",sourceCount,"exact native source draws",paired,"exact gameplay snapshots",renderPairs,"pixel-identical actual combat frames",unchangedCards,"unchanged other weapon/passive cards; six unique native images and cached source composition.");
})().catch(e=>{console.error(e);process.exit(1)});
