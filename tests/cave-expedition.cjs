const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const baseline=process.argv[2];assert(baseline);
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const out=process.env.CAVE_EXPEDITION_PROOF;
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],app=load(root)(root,view),run=app.run,b=load(baseline)(baseline,view);
 const gates=()=>run("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))");
 // Same baseline actual Forest starts, UI and phase hashes.
 for(const a of [b,app]){a.resetSeed();a.run("main();hero=2;map=0;level=0;save.gold=0;save.midas=false;main();Expedition.open();Expedition.begin();var q=Expedition.snapshot();p.x=q.fire.x;p.y=q.fire.y;Expedition.update(.04);render()");}
 const forestHash=a=>crypto.createHash("sha256").update(a.nativeGame.getContext("2d").getImageData(0,0,a.nativeGame.width,a.nativeGame.height).data).digest("hex");
 assert.equal(forestHash(app),forestHash(b));assert.equal(run("JSON.stringify(Expedition.snapshot())"),b.run("JSON.stringify(Expedition.snapshot())"));
 run("main();map=1;level=0;hero=2;save.gold=0;save.midas=false;save.forest=false;save.campaign.unlocked[1]=false;main()");
 assert(!run("Expedition.supported(1)&&Expedition.open()"));assert(!app.get("panel").innerHTML.includes("Последний спуск"));
 run("save.forest=true;save.campaign.unlocked[1]=true;map=1;main();");
 assert.match(app.get("panel").innerHTML,/Последний спуск/);
 assert(run("Expedition.open()"));assert.match(app.get("panel").innerHTML,/Мастер подземных проходов/);
 const initialGates=gates(),relics=run("JSON.stringify(save.relics)");
 assert(run("Expedition.begin() && Expedition.active() && !sideQuest && !sideSecret && !soulCache && RouteChoices.markers().length===0"));
 const easy=run("Economy.amount(38,1,false,false)"),risk=run("Economy.amount(49,1,false,false)");
 function begin(choice){
  run("spawnCD=9999;var q=Expedition.snapshot();p.x=q.mine.x;p.y=q.mine.y;time=4;anim=4;Expedition.update(.04);render()");
  assert(!app.get("sideQuestInteract").classList.contains("hidden"));assert(run("sideQuestInteraction()&&state==='expedition-choice'"));
  const t=run("time");run("update(1);resume()");assert.equal(run("time"),t);
  assert(run("Expedition.choose("+JSON.stringify(choice)+")&&!Expedition.choose('risk')"));
  assert(run("q.escort && q.escort.travel===0 && q.targets.length>=3&&q.targets.every(e=>CaveEnemyRules[e.type]&&!e.big)"));
  assert(!run("finish(true)"));
  if(out){run("render()");fs.writeFileSync(path.join(out,"rescue-"+choice+"-"+w+".png"),app.nativeGame.toBuffer("image/png"));}
 }
 function escortTo(which){
  // Focused real geometry, same native move budget, no teleporting escort.
  // Normal mobs are separately covered by the real input-driver route test.
  const result=run(`(()=>{const dt=1/${hz},dest=q[${JSON.stringify(which)}],start=q.escort.travel;
   let frames=0,worst=0;while(!Expedition.offer()&&frames<${hz}*400&&state==="play"){
    const e=q.escort,n=dist(p,e),t=n>100?e:dest,nn=dist(p,t);
    if(nn>22)LocationGeometry.steer(1,p,(t.x-p.x)/nn*Math.min(116*dt,nn),(t.y-p.y)/nn*Math.min(116*dt,nn),12,-1);
    for(const enemy of q.targets)if(!enemy.dead)hit(enemy,1e9);time+=dt;anim+=dt;Expedition.update(dt);
    if(LocationGeometry.blocked(1,e.x,e.y,12))throw Error("escort clips cave geometry");
    worst=Math.max(worst,n);frames++;
   }
   return {frames,worst,travel:q.escort.travel-start,phase:q.phase,px:p.x,py:p.y,ex:q.escort.x,ey:q.escort.y};
  })()`);
  assert(result.travel>500&&result.frames<400*hz,result);return result;
 }
 begin("safe");
 const original=run("JSON.stringify(q.escort)");
 run("p.x+=300;Expedition.update(.2)");assert(run("q.escort.waiting==='distance'&&q.escort.travel===0&&!q.escort.moving&&Expedition.markers()[0].name==='Отставший мастер'"));
 run("p.x=q.escort.x+85;p.y=q.escort.y;p.inv=0;takeDamage(2,{sourceType:13,kind:'test'});Expedition.update(.1)");
 assert(run("q.escort.coverUntil>time&&q.escort.waiting==='cover'&&q.escort.travel===0"));
 run("time+=2;p.inv=0;for(const e of q.targets)if(!e.dead)hit(e,1e9);Expedition.update(.1)");assert(run("q.escort.moving&&q.escort.travel>0"));
 if(out){run("render()");fs.writeFileSync(path.join(out,"walking-"+w+".png"),app.nativeGame.toBuffer("image/png"));}
 run("pause();var stopped=JSON.stringify(q.escort);update(2);Expedition.update(2)");assert(run("JSON.stringify(q.escort)===stopped"));run("resume()");
 const safe=escortTo("camp");assert.equal(run("state"),"over");assert.equal(run("save.gold"),Math.floor(easy));assert.equal(run("save.expeditionCave.clears"),1);
 assert(!run("Expedition.settle(true)"));assert.equal(run("save.gold"),Math.floor(easy));
 assert(run("Expedition.begin()"));begin("risk");
 const archive=escortTo("archive");assert.equal(archive.phase,"archiveGuard");assert(run("q.boss.big&&q.boss.miniBoss&&q.boss.expeditionRole==='archiveGuard'&&!q.logRecovered&&!finish(true)"));
 run("var guard=q.boss;Expedition.update(.04);var guardHold=q.escort.travel;Expedition.update(.04)");assert(run("q.escort.travel===guardHold&&q.escort.waiting==='guard'"));
 run("hit(guard,1e9);Expedition.update(.04)");assert(run("q.guardDefeated&&q.phase==='archive'&&!q.logRecovered"));run("for(const e of q.targets)if(!e.dead)hit(e,1e9);time+=2;Expedition.update(.04)");assert(run("Expedition.offer()&&q.logRecovered&&q.risk&&q.ambushes<=5"));
 assert.equal(run("save.gold"),Math.floor(easy),"no reward before extraction");
 const back=escortTo("camp");assert.equal(run("state"),"over");assert.equal(run("save.gold"),Math.floor(easy)+Math.floor(risk));assert.equal(run("save.expeditionCave.risks"),1);
 assert(run("save.expeditionCave.clearMask===1&&save.expeditionCave.riskMask===1"));
 run("main();map=1;Expedition.open()");assert(app.get("panel").innerHTML.includes(String(Math.floor(run("Economy.amount(12,1,false,false)")))+" ◈"));
 assert.equal(JSON.parse(app.storage.get("grimborn_3d_solo_save_v1")).expeditionCave.clears,2);
 assert(run("Expedition.begin()"));begin("safe");const repeated=escortTo("camp");const subtotal=Math.floor(easy)+Math.floor(risk)+Math.floor(run("Economy.amount(12,1,false,false)"));
 assert.equal(run("save.gold"),subtotal);assert.equal(run("save.expeditionCave.clears"),3);
 run("main();level=1;Expedition.open()");assert(app.get("panel").innerHTML.includes(String(Math.floor(run("Economy.amount(48,1,false,false)")))+" ◈"));
 assert.match(app.get("panel").innerHTML,/Запись из последнего журнала/);run("main();level=0");
 assert(run("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionCave)===JSON.stringify(save.expeditionCave)"));
 run("Expedition.open()");
 for(const end of ["death","exit","timeout"]){
  assert(run("Expedition.begin()"));begin("risk");
  if(end==="death")run("p.hp=0;update(.04)");else if(end==="exit")run("pause();finish(false)");else run("time=720;Expedition.update(.04)");
  assert.equal(run("state"),"over");assert.equal(run("save.gold"),subtotal);
 }
 assert.equal(gates(),initialGates);assert.equal(run("JSON.stringify(save.relics)"),relics);assert(!run("save.pendingSoul"));
 run("main();start();");assert(run("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));
 console.log({view,hz,safe,archive,back,forestPixelsExact:true,settlement:true});
}
