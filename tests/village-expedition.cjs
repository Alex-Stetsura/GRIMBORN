const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const before=process.argv[2];assert(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view),r=a.run;
 for(const z of [a,old]){z.resetSeed();z.run("main();map=2;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render()");}
 const trace=z=>z.run("JSON.stringify({p,enemies,shots,fx,time,anim,gold,kills,save})");
 assert.equal(hash(old.nativeGame),hash(a.nativeGame),"normal Village art exact");assert.equal(trace(old),trace(a),"normal Village state exact");
 assert(r("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));
 r("main();map=2;save.ashlands=false;save.campaign.unlocked[2]=false;main()");assert(!r("Expedition.supported(2)&&Expedition.open()"));assert(!a.get("panel").innerHTML.includes("Пепел жатвы"));
 r("save.ashlands=true;save.campaign.unlocked[2]=true;map=2;save.gold=0;save.midas=false;main()");
 assert.match(a.get("panel").innerHTML,/Пепел жатвы/);assert(r("Expedition.open()"));assert.match(a.get("panel").innerHTML,/убитые внутри/);
 const gates=r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),relics=r("JSON.stringify(save.relics)");
 assert(r("Expedition.begin() && Expedition.active() && !sideQuest && !sideSecret && !soulCache && RouteChoices.markers().length===0"));
 const safe=Math.floor(r("Economy.amount(48,2,false,false)")),risk=Math.floor(r("Economy.amount(56,2,false,false)")),repeat=Math.floor(r("Economy.amount(14,2,false,false)"));
 r("spawnCD=9999;var q=Expedition.snapshot();var events=[];GameEvents.on('expedition:rite-kill',z=>events.push(z));");
 assert(r("q.sites.length===4&&q.sites.every(s=>!LocationGeometry.blocked(2,s.x,s.y,s.radius+12))&&!LocationGeometry.firstBlock(2,q.sites[2].x,q.sites[2].y,q.sites[3].x-q.sites[2].x,q.sites[3].y-q.sites[2].y,20)"));
 // Actual ordinary spawns and enemy death event, focused isolated geometry.
 r(`function openSite(){var s=q.sites[q.index];p.x=s.x;p.y=s.y;Expedition.update(1/${hz});if(!Expedition.offer())throw Error("site cannot activate");}
 function killAt(dx,dy,big=false){const s=q.sites[q.index],n=enemies.length;spawn(big);if(enemies.length!==n+1)throw Error("real spawn failed");const e=enemies.at(-1),loc=LocationGeometry.free(2,s.x+dx,s.y+dy,big?24:11);Object.assign(e,loc);hit(e,1e9);return e;}`);
 r("openSite()");assert(r("q.phase==='cleanse'&&q.sites[0].wave&&q.targets.length>0&&q.targets.every(e=>dist(e,q.sites[0])>q.sites[0].radius)&&!Expedition.offer()"));
 r("p.x=q.sites[0].x+q.sites[0].radius+130;killAt(0,0);p.x=q.sites[0].x;killAt(q.sites[0].radius+28,0);");assert.equal(r("q.sites[0].count"),0);
 r("var big=killAt(0,0,true)");assert.equal(r("q.sites[0].count"),0);assert(r("big.big&&big.dead"));
 r("var corpse=killAt(0,0);hit(corpse,1e9)");assert.equal(r("q.sites[0].count"),1);assert.equal(r("events.length"),1);
 r("pause();var count=q.sites[0].count;Expedition.update(2);");assert(r("q.sites[0].count===count"));r("resume()");
 r("while(q.phase==='cleanse')killAt(0,0)");assert(r("q.riteDone===1&&q.index===1&&q.phase==='seek'"));
 assert(!r("finish(true)"));
 r("openSite();while(q.phase==='cleanse')killAt(0,0)");assert(r("q.riteDone===2&&q.phase==='choice'&&Expedition.offer()&&state==='expedition-choice'"));
 assert(r("Expedition.choose('safe')&&!Expedition.choose('risk')"));
 r("p.x=q.camp.x;p.y=q.camp.y;Expedition.update(.04)");assert(r("Expedition.offer()&&state==='over'"));assert.equal(r("save.gold"),safe);assert(r("save.expeditionVillage.clears===1&&save.expeditionVillage.clearMask===1"));
 assert(!r("Expedition.settle(true)"));
 function fresh(){assert(r("Expedition.begin()"));r("q=Expedition.snapshot();spawnCD=9999;");}
 function two(){r("openSite();while(q.phase==='cleanse')killAt(0,0);openSite();while(q.phase==='cleanse')killAt(0,0);Expedition.offer()");}
 fresh();two();assert(r("Expedition.choose('risk')"));r("openSite();while(q.phase==='cleanse')killAt(0,0)");assert(r("q.index===3&&q.riteDone===2&&q.sites[2].count===2&&q.phase==='seek'&&!finish(true)"));
 r("openSite();while(q.phase==='cleanse')killAt(0,0)");assert(r("q.index===2&&q.sites[3].count===2&&q.phase==='seek'"));
 r("var waves=q.targets.length;openSite();");assert(r("q.targets.length===waves"));r("while(q.phase==='cleanse')killAt(0,0)");assert(r("q.index===3&&q.riteDone===3&&q.sites[2].done"));
 r("var waves=q.targets.length;openSite();");assert(r("q.targets.length===waves"));r("while(q.phase==='cleanse')killAt(0,0);p.x=q.camp.x;p.y=q.camp.y;Expedition.update(.04)");assert(r("q.riteDone===4&&Expedition.offer()&&state==='over'"));assert.equal(r("save.gold"),safe+risk);assert(r("save.expeditionVillage.risks===1&&save.expeditionVillage.riskMask===1"));
 fresh();two();r("Expedition.choose('safe');p.x=q.camp.x;p.y=q.camp.y;Expedition.offer()");assert.equal(r("save.gold"),safe+risk+repeat);
 const subtotal=safe+risk+repeat;
 for(const end of ["death","exit","timeout"]){fresh();r("openSite();killAt(0,0)");if(end==="death")r("p.hp=0;update(.04)");else if(end==="exit")r("pause();finish(false)");else r("time=720;Expedition.update(.04)");assert.equal(r("state"),"over");assert.equal(r("save.gold"),subtotal);}
 assert.equal(r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);assert(!r("save.pendingSoul"));
 r("main();level=1;Expedition.open()");assert.match(a.get("panel").innerHTML,/Запись из деревенской книги/);assert(a.get("panel").innerHTML.includes(String(Math.floor(r("Economy.amount(60,2,false,false)")))+" ◈"));
 r("main();level=0");assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionVillage)===JSON.stringify(save.expeditionVillage)"));
 console.log({view,hz,safe,risk,repeat,normalVillagePixelsExact:true,settlement:true});
}
