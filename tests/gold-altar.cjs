/* Native simulation clock: exact 22/60Hz update() boundaries and purchased-map
 * visibility/guide policy. No real-device or organic full-run claim. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function init(a,m=0,owned=false){
 a.run(`main();hero=0;level=0;map=${m};save.mapChart=${owned};start();spawnCD=nextBoss=1e9;p.hp=p.max=2000;p.regen=0;p.need=p.cool=1e9;enemies=[];clearProjectiles();gems=[];encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;var altarNotices=[];toast=s=>altarNotices.push(s);`);
}
function boundary(a,minute,hz,reset=true){
 const r=a.run;
 r(`time=${minute*60-.5};${reset?'altar=null;':''}Math.random=()=>.08;`);
 for(let i=0;i<Math.ceil(.5*hz)+2;i++)r(`update(1/${hz})`);
}
const cases=[];
for(const hz of [22,60])for(let m=0;m<8;m++){
 const a=load(root,[390,844]),r=a.run;init(a,m,false);
 A.equal(r("GoldAltar.firstMinute"),5);A.equal(r("GoldAltar.interval"),2);
 for(let minute=1;minute<=5;minute++){
  boundary(a,minute,hz,true);
  A.equal(r("!!altar"),minute===5,"earliest actual clock crossing");
  A.equal(r("altarRollMinute"),minute);
 }
 const dist=r("dist(p,altar)");
 A(dist>=180&&dist<=430,"free terrain location remains a meaningful discovery");
 A(r("!LocationGeometry.blocked(map,altar.x,altar.y,30)"));
 A(!r("GoldAltar.marker()")&&!r("atlasMarkers(true).some(a=>a.name==='Золотой алтарь')"),"hidden coordinates");
 A.equal(r("altarNotices.filter(s=>s.includes('ЗОЛОТОЙ АЛТАРЬ')).length"),0,"no hidden spawn notification");
 r("var pending=altar");boundary(a,6,hz,false);boundary(a,7,hz,false);
 A(r("altar===pending"),"no duplicate pending object");
 boundary(a,8,hz,true);A(!r("altar"),"no intervening roll");
 boundary(a,9,hz,true);A(r("!!altar"),"next spaced opportunity");
 cases.push({hz,map:m,dist});
}
const a=load(root,[390,844]),r=a.run;init(a,0,false);
 A.deepEqual(JSON.parse(r("JSON.stringify(Array.from({length:36},(_,m)=>m).filter(GoldAltar.eligible))")),[5,7,9,11,13,15,17,19,21,23,25,27,29]);
 r("time=300;altarRollMinute=4;Math.random=()=>.09;GoldAltar.tick()");A(!r("altar"));
 r("time=420;Math.random=()=>.08999;GoldAltar.tick()");A(r("!!altar"));
 r("altar=null;time=1800;Math.random=()=>0;GoldAltar.tick()");A(!r("altar"));
 r("time=1860;GoldAltar.tick()");A(!r("altar"));
 // Real expedition gate and new-run reset.
 const ex=load(root),exr=ex.run; exr("main();map=0;level=0;hero=0;save.gold=0;save.midas=false;save.mapChart=false;main();Expedition.open();Expedition.begin();time=300;Math.random=()=>.08;GoldAltar.tick()");
 A(exr("Expedition.active()&&!altar"));
 init(a,0,true);boundary(a,5,60);A(r("!!altar&&altarNotices.some(s=>s.includes('НА КАРТЕ ОТМЕЧЕН ЗОЛОТОЙ АЛТАРЬ'))"));
 for(const view of [[390,844],[844,390],[320,568],[1024,768]]){
  const b=load(root,view),q=b.run;init(b,0,false);
  q("altar={x:p.x+1200,y:p.y+700,used:false};");
  A.equal(q("GoldAltar.draw()"),false);
  A.equal(b.capture(()=>q("GoldAltar.drawGuide()")),"[]");
  A.equal(q("GoldAltar.position()"),null);
  A(!q("atlasMarkers(true).some(a=>a.name==='Золотой алтарь')"));
  q("pause();pauseTab('map')");A(!q("Atlas.full"));q("resume()");
  q("altar={x:p.x+40,y:p.y,used:false};");A.equal(q("GoldAltar.draw()"),true,"unmapped local prop");
  A.equal(b.capture(()=>q("GoldAltar.drawGuide()")),"[]","no local locator either");
  // Actual menu purchase writes the old save format and is still one-time.
  q("main();save.gold=Economy.prices.mapChart;purchaseItem('mapChart');");
  A(q("save.mapChart&&save.gold===0&&JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')).mapChart"));
  q("purchaseItem('mapChart');");A.equal(q("save.gold"),0);
  q("main();start();spawnCD=nextBoss=1e9;p.need=p.cool=1e9;enemies=[];morbiusEncounterDone=true;");
  q("altar={x:p.x+1200,y:p.y+700,used:false};");
  A(q("atlasMarkers(true).filter(a=>a.name==='Золотой алтарь').length===1&&GoldAltar.marker().track"));
  A(q("GoldAltar.position().x>=Math.min(24,W*.08)&&GoldAltar.position().x<=W-Math.min(24,W*.08)&&GoldAltar.position().y>=Math.min(90,H*.25)&&GoldAltar.position().y<=H-Math.min(112,H*.28)&&GoldAltar.drawGuide()"));
  const draw=b.capture(()=>q("GoldAltar.drawGuide()"));A(draw!=="[]","actual gold directional glyph");
  q("pause();pauseTab('map');");A(q("Atlas.full&&state==='pause'"));q("resume()");
  q("altar={x:p.x+40,y:p.y,used:false};");A.equal(q("GoldAltar.position()"),null);
  A.equal(q("GoldAltar.draw()"),true);
  q("main();start()");A(q("!altar&&altarRollMinute===0&&!GoldAltar.marker()"));
 }
// Actual ledger and one-time altar collection; unchanged values including map/Midas/portal.
for(const hz of [22,60])for(const [m,midas,portal] of [[0,false,false],[4,true,false],[7,true,true]]){
 const b=load(root),q=b.run;init(b,m,false);
 q(`save.midas=${midas};portalMode=${portal};p.hp=1200;p.regen=0;gold=0;altar={x:p.x,y:p.y,used:false};var expectedGain=Economy.amount(Economy.altar),baseDamage=p.damage;Math.random=()=>.99;`);
 const dt=1/hz;
 q(`update(${dt})`);
 A(q("!altar&&p.hp===p.max&&p.damage===baseDamage*1.15&&save.awards.includes(4)"));
 const delta=q("gold-expectedGain"),base=q(`Economy.income[level]*Economy.multiplier()*(portalMode?2:1)*${dt}/1800`);
 A(Math.abs(delta-base)<1e-8,"unchanged passive income plus exact altar reward");
 const before=q("gold");q(`update(${dt})`);
 A(Math.abs(q("gold")-before-base)<1e-8,"no repeat reward");
 A(q("p.damage===baseDamage*1.15"));
}
console.log(JSON.stringify({actualClock:cases,eligibleMinutes:13,chance:.09,viewports:4,collectionCases:6,physicalIPhone:false},null,2));
