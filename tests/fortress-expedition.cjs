const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const before=process.argv[2];assert(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");


for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view),r=a.run;
 for(const z of [a,old]){z.resetSeed();z.run("main();map=4;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render()");}
 const trace=z=>z.run("JSON.stringify({p,enemies,shots,fx,time,anim,gold,kills})");
 assert.equal(hash(old.nativeGame),hash(a.nativeGame),"normal Fortress art exact");assert.equal(trace(old),trace(a),"normal Fortress state exact");
 assert(r("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));
 r("main();map=4;save.campaign.unlocked[4]=false;main();map=4");assert(!r("Expedition.supported(4)||Expedition.open()"));assert(!a.get("panel").innerHTML.includes("Пепельный арсенал"));
 r("save.campaign.unlocked[4]=true;map=4;save.gold=0;save.midas=false;main()");
 assert.match(a.get("panel").innerHTML,/Пепельный арсенал/);assert(r("Expedition.open()"));assert.match(a.get("panel").innerHTML,/два попадания/);
 const gates=r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),relics=r("JSON.stringify(save.relics)");
 assert(r("Expedition.begin() && Expedition.active() && !sideQuest && !sideSecret && !soulCache && RouteChoices.markers().length===0"));
 const safe=Math.floor(r("Economy.amount(32,4,false,false)")),risk=Math.floor(r("Economy.amount(33,4,false,false)")),repeat=Math.floor(r("Economy.amount(8,4,false,false)"));
 r("spawnCD=9999;var q=Expedition.snapshot();var events=[];GameEvents.on('expedition:arsenal-lock',z=>events.push(z));var audio=[];GameEvents.on('expedition:arsenal-warning',z=>audio.push(z.attackKind));GameEvents.on('expedition:arsenal-shot',z=>audio.push(z.attackKind));");
 assert(r("q.sites.length===3&&q.sites.every(s=>!LocationGeometry.blocked(4,s.x,s.y,32)&&!LocationGeometry.blocked(4,s.bait.x,s.bait.y,12)&&!LocationGeometry.firstBlock(4,s.source.x,s.source.y,s.bait.x-s.source.x,s.bait.y-s.source.y,1)&&s.exits.length>0&&s.exits.every(e=>!LocationGeometry.firstBlock(4,s.bait.x,s.bait.y,e.x-s.bait.x,e.y-s.bait.y,12)))"),"real tower geometry and walkable escape");
 assert(r("(()=>{const wall=LocationGeometry.cell(4,0,0).blocks.find(o=>o.kind==='fortWall'),x=wall.x+wall.w/2,a={x,y:wall.y-40},target={x,y:wall.y+wall.h+35};const z=FortressArsenal.plan({source:a,shots:0},target);return z.length>0&&z.every(q=>!insideBossZone(q,target.x,target.y))&&LocationGeometry.firstBlock(4,a.x,a.y,target.x-a.x,target.y-a.y,1)})()"),"real wall clips tower shot");
 const manifest=JSON.parse(fs.readFileSync(path.join(root,"art/source-raster/fortress-locks-native192-manifest.json")));
 for(let i=0;i<3;i++){const c=r("FortressArsenalArt.sprite("+i+")"),im=c.getContext("2d").getImageData(0,0,192,192).data;let visible=0,solid=0;for(let j=3;j<im.length;j+=4){if(im[j]>0)visible++;if(im[j]>=245)solid++;}assert(c.width===192&&c.height===192&&visible>2000&&solid/visible>.8);assert.equal(r("FortressArsenalArt.sourceDigest("+i+")"),manifest.props[i].sha256);}
 assert(manifest.props.every(x=>x.scale<=1)&&manifest.props.every(x=>x.bbox[3]===178));
 r(`function openAt(s){p.x=s.x;p.y=s.y;Expedition.update(1/${hz});if(!Expedition.offer())throw Error("cannot interact "+q.phase);}
 function tick(){time+=1/${hz};Expedition.update(1/${hz});}
 function walkTo(s){let steps=0;while(dist(p,s)>3&&steps++<5000){const d=dist(p,s),speed=Math.min(d,70/${hz});LocationGeometry.steer(4,p,(s.x-p.x)/d*speed,(s.y-p.y)/d*speed,12);tick();}if(steps>=5000)throw Error("stuck");}
 function activate(){if(!Expedition.offer())throw Error("cannot activate "+q.phase);}
 function awaitWarn(s){let i=0;while(s.warn<=0&&s.active<=0&&i++<${hz}*8)tick();if(s.warn<=0)throw Error("no real warning");}
 function aimAndLock(s){walkTo(s.bait);awaitWarn(s);while(s.warn>OrdinaryAim.lock)tick();if(!s.zones.some(z=>insideBossZone(z,s.x,s.y)))throw Error("lock missed after aiming");}
 function shot(s,dodge){aimAndLock(s);var oldHp=p.hp,oldHits=s.lockHits,oldShots=s.shots;
  if(dodge)walkTo(s.exits[0]);let i=0;while((s.warn>0||s.active>0)&&i++<${hz}*4)tick();
  if(s.shots!==oldShots+1||s.lockHits!==oldHits+1)throw Error("one shot must be one broken chain");if(dodge&&p.hp!==oldHp)throw Error("walkable escape still took damage");
 }
 `);
 r("var s=q.sites[0];openAt(s);var n=q.targets.length");assert(r("q.phase==='bait'&&s.wave&&n>0&&!Expedition.offer()"));
 r("walkTo(s.bait);awaitWarn(s);var w=s.warn;pause();Expedition.update(5)");assert(r("s.warn===w&&s.lockHits===0"));r("resume();while(s.warn>OrdinaryAim.lock)tick()");assert(r("s.lockHits===0&&s.zones.some(z=>insideBossZone(z,s.x,s.y))"));
 r("var beforeHp=p.hp;walkTo(s.exits[0]);while(s.warn>0||s.active>0)tick()");assert(r("s.lockHits===1&&s.breached&&q.phase==='unlock'&&p.hp===beforeHp&&events.length===1&&audio.join(',')==='night-siegeBolt-warn,night-siegeBolt'"));
 r("openAt(s)");assert(r("s.opened&&q.recovered===1&&q.index===1&&q.phase==='seek'"));
 // A shot aimed away from the lock does not credit. Real active contact
 // still damages only once, then the correct new shot can open the chest.
 r("s=q.sites[1];openAt(s);Object.assign(p,s.exits[0]);awaitWarn(s);while(s.warn>0||s.active>0)tick()");assert(r("s.shots===1&&s.lockHits===0&&!s.breached&&events.length===1"));
 r("p.inv=0;beforeHp=p.hp;shot(s,false)");assert(r("s.lockHits===1&&p.hp<beforeHp&&q.phase==='unlock'&&events.length===2"));
 r("openAt(s);activate()");assert(r("q.recovered===2&&q.phase==='choice'&&state==='expedition-choice'"));assert(!r("finish(true)"));assert(r("Expedition.choose('safe')&&!Expedition.choose('risk')"));
 r("openAt(q.camp)");assert(r("state==='over'&&save.expeditionFortress.clears===1"));assert.equal(r("save.gold"),safe);assert(!r("Expedition.settle(true)"));
 function fresh(){assert(r("Expedition.begin()"));r("q=Expedition.snapshot();spawnCD=9999;");}
 function two(){r("for(let i=0;i<2;i++){s=q.sites[i];openAt(s);shot(s,true);openAt(s);}activate()");}
 fresh();two();assert(r("Expedition.choose('risk')"));r("s=q.sites[2];openAt(s);shot(s,true)");assert(r("q.phase==='bait'&&s.lockHits===1&&!s.breached&&!Expedition.offer()"));
 r("shot(s,true)");assert(r("q.phase==='unlock'&&s.lockHits===2&&s.shots===2"));r("openAt(s)");assert(r("q.recovered===3&&q.phase==='return'"));assert(!r("finish(true)"));r("openAt(q.camp)");assert.equal(r("save.gold"),safe+risk);assert(r("save.expeditionFortress.risks===1&&save.expeditionFortress.riskMask===1"));
 fresh();two();r("Expedition.choose('safe');openAt(q.camp)");assert.equal(r("save.gold"),safe+risk+repeat);
 const subtotal=safe+risk+repeat;
 for(const end of ["death","exit","timeout"]){fresh();r("openAt(q.sites[0])");if(end==="death")r("p.hp=0;update(.04)");else if(end==="exit")r("pause();finish(false)");else r("time=720;Expedition.update(.04)");assert.equal(r("state"),"over");assert.equal(r("save.gold"),subtotal);}
 assert.equal(r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);assert(!r("save.pendingSoul"));
 r("main();level=1;Expedition.open()");assert.match(a.get("panel").innerHTML,/Запись оружейника/);assert(a.get("panel").innerHTML.includes(String(Math.floor(r("Economy.amount(43,4,false,false)")))+" ◈"));
 r("main();level=0");assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionFortress)===JSON.stringify(save.expeditionFortress)"));
 console.log({view,hz,safe,risk,repeat,normalFortressPixelsExact:true,settlement:true});
}
