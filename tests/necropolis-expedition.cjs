const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const before=process.argv[2];assert(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");




for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view),r=a.run;
 for(const z of [a,old]){z.resetSeed();z.run("main();map=6;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render()");}
 const trace=z=>z.run("JSON.stringify({p,enemies,shots,fx,time,anim,gold,kills})");
 assert.equal(hash(old.nativeGame),hash(a.nativeGame),"normal Necropolis art exact");assert.equal(trace(old),trace(a),"normal Necropolis state exact");
 assert(r("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));
 r("main();map=6;save.campaign.unlocked[6]=false;main();map=6");assert(!r("Expedition.supported(6)||Expedition.open()"));
 r("save.campaign.unlocked[6]=true;map=6;save.gold=0;save.midas=false;main()");assert.match(a.get("panel").innerHTML,/Возвращение праха/);assert(r("Expedition.open()&&Expedition.begin()"));
 const gates=r("JSON.stringify(save.campaign)"),relics=r("JSON.stringify(save.relics)");
 assert(r("Expedition.active()&&!sideQuest&&!sideSecret&&!soulCache&&RouteChoices.markers().length===0"));
 const safe=Math.floor(r("Economy.amount(30,6,false,false)")),risk=Math.floor(r("Economy.amount(31,6,false,false)")),repeat=Math.floor(r("Economy.amount(7,6,false,false)"));
 r("spawnCD=9999;var q=Expedition.snapshot();var events=[];GameEvents.on('expedition:ash-oath-broken',z=>events.push(z));");
 assert(r("q.sites.length===3&&q.sites.every(s=>s.spawns.every(o=>!LocationGeometry.blocked(6,o.x,o.y,15)&&!LocationGeometry.firstBlock(6,o.x,o.y,s.x-o.x,s.y-o.y,12)))"),"real crypt geometry");
 r(`function openAt(s){p.x=s.x;p.y=s.y;time+=1/${hz};Expedition.update(1/${hz});if(!sideQuestInteraction())throw Error("actual interaction failed "+q.phase);}
 function activate(){if(!sideQuestInteraction())throw Error("cannot activate "+q.phase);}
 function walkGuard(s){for(const e of s.holders){const hp=e.hp,kk=kills,gg=gems.length;hit(e,1e9);if(e.hp!==hp||e.dead||kills!==kk||gems.length!==gg)throw Error("outside damage credit");}
  Object.assign(p,s.bait);p.inv=1e6;
  for(let i=0;i<${hz}*45&&s.holders.some(e=>!e.ashOath.released);i++){time+=1/${hz};updateEnemies(1/${hz});Expedition.update(1/${hz});}
  if(s.holders.some(e=>!e.ashOath.released))throw Error("real movement cannot reach seal "+JSON.stringify(s.holders.map(e=>({x:e.x,y:e.y,type:e.type,d:dist(e,s)}))));
  for(const e of s.holders){hit(e,1e9);if(!e.dead||!e.expeditionKilled)throw Error("released guard must die");}
  Expedition.update(1/${hz});if(q.phase!=="claim")throw Error("no claim");openAt(s);
 }
 function two(){for(let i=0;i<2;i++){const s=q.sites[i];openAt(s.source);walkGuard(s);}activate();}
 `);
 r("var s=q.sites[0];Object.assign(p,s);");assert(!r("Expedition.offer()"),"no claim before activation");
 r("openAt(s.source);var n=q.targets.length");assert(r("q.phase==='lure'&&s.holders.length===1&&s.started&&!Expedition.offer()"));
 r("pause();Expedition.update(5)");assert(r("q.targets.length===n&&!Expedition.offer()"));r("resume()");
 r("var guard=s.holders[0],gx=guard.x,gy=guard.y,px=p.x,py=p.y;p.x+=4000;updateEnemies(.04);p.x=px;p.y=py");assert(r("!guard.dead&&guard.hp>0"),"marked guard cannot be retired offscreen");
 r("guard.x=s.bait.x;guard.y=s.bait.y;var corrected=NecropolisAshes.lurePoint(s);guard.x=gx;guard.y=gy");assert(r("corrected!==s.bait&&(corrected.y-s.y)*(s.bait.y-s.y)<=0&& !LocationGeometry.blocked(6,corrected.x,corrected.y,15)"),"opposite guide corrects missed seal");
 r("s.currentBait=s.bait");

 r("walkGuard(s)");assert(r("s.done&&q.recovered===1&&q.index===1&&events.length===1"));
 r("s=q.sites[1];openAt(s.source);walkGuard(s);activate()");assert(r("q.recovered===2&&q.phase==='choice'&&state==='expedition-choice'"));assert(!r("finish(true)"));assert(r("Expedition.choose('safe')&&!Expedition.choose('risk')"));
 r("openAt(q.camp)");assert(r("state==='over'&&save.expeditionNecropolis.clears===1"));assert.equal(r("save.gold"),safe);assert(!r("Expedition.settle(true)"));
 function fresh(){assert(r("Expedition.begin()"));r("q=Expedition.snapshot();spawnCD=9999;");}
 fresh();r("two()");assert(r("Expedition.choose('risk')"));r("s=q.sites[2];openAt(s.source);");assert(r("s.holders.length===2&&q.phase==='lure'"));r("walkGuard(s)");assert(r("s.done&&q.recovered===3&&q.phase==='return'"));assert(!r("finish(true)"));r("openAt(q.camp)");assert.equal(r("save.gold"),safe+risk);assert(r("save.expeditionNecropolis.risks===1&&save.expeditionNecropolis.riskMask===1"));
 fresh();r("two();Expedition.choose('safe');openAt(q.camp)");assert.equal(r("save.gold"),safe+risk+repeat);
 const subtotal=safe+risk+repeat;
 for(const end of ["death","exit","timeout"]){fresh();r("openAt(q.sites[0].source)");if(end==="death")r("p.hp=0;update(.04)");else if(end==="exit")r("pause();finish(false)");else r("time=720;Expedition.update(.04)");assert.equal(r("state"),"over");assert.equal(r("save.gold"),subtotal);}
 assert.equal(r("JSON.stringify(save.campaign)"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);assert(!r("save.pendingSoul"));
 r("main();level=0");assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionNecropolis)===JSON.stringify(save.expeditionNecropolis)"));
 console.log({view,hz,safe,risk,repeat,normalNecropolisPixelsExact:true,settlement:true});
}
