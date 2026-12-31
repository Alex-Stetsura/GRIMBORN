const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const before=process.argv[2];assert(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");

for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view),r=a.run;
 for(const z of [a,old]){z.resetSeed();z.run("main();map=3;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render()");}
 const trace=z=>z.run("JSON.stringify({p,enemies,shots,fx,time,anim,gold,kills})");
 assert.equal(hash(old.nativeGame),hash(a.nativeGame),"normal Swamp art exact");assert.equal(trace(old),trace(a),"normal Swamp state exact");
 assert(r("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));
 assert(r("SwampBeaconArt.N===192&&SwampBeaconArt.cacheSize()===0"));
 const manifest=JSON.parse(fs.readFileSync(path.join(root,"art/source-raster/swamp-beacons-native192-manifest.json")));
 for(let i=0;i<3;i++){const c=r("SwampBeaconArt.sprite("+i+")"),im=c.getContext("2d").getImageData(0,0,192,192).data;let visible=0,solid=0;for(let j=3;j<im.length;j+=4){if(im[j]>0)visible++;if(im[j]>=245)solid++;}assert(c.width===192&&c.height===192&&visible>2000&&solid/visible>.8);assert.equal(r("SwampBeaconArt.sourceDigest("+i+")"),manifest.props[i].sha256);}
 assert(manifest.props.every(x=>x.scale<=1)&&manifest.props[0].bbox[3]===manifest.props[1].bbox[3]);

 r("main();map=3;save.campaign.unlocked[3]=false;main();map=3");assert(!r("Expedition.supported(3)||Expedition.open()"));assert(!a.get("panel").innerHTML.includes("Огни на насыпи"));
 r("save.campaign.unlocked[3]=true;map=3;save.gold=0;save.midas=false;main()");
 assert.match(a.get("panel").innerHTML,/Огни на насыпи/);assert(r("Expedition.open()"));assert.match(a.get("panel").innerHTML,/Пламя угасает/);
 const gates=r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),relics=r("JSON.stringify(save.relics)");
 assert(r("Expedition.begin() && Expedition.active() && !sideQuest && !sideSecret && !soulCache && RouteChoices.markers().length===0"));
 const safe=Math.floor(r("Economy.amount(20,3,false,false)")),risk=Math.floor(r("Economy.amount(20,3,false,false)")),repeat=Math.floor(r("Economy.amount(4,3,false,false)"));
 r("spawnCD=9999;var q=Expedition.snapshot();var events=[];GameEvents.on('expedition:beacon-lit',z=>events.push(z));");
 assert(r("q.lamps.length===4&&q.lamps.every(s=>!LocationGeometry.blocked(3,s.x,s.y,45))"));
 assert(r("[q.lamps[0],q.lamps[1],q.lamps[2],...q.riskPath,q.lamps[3]].slice(1).every((s,i)=>{const a=[q.lamps[0],q.lamps[1],q.lamps[2],...q.riskPath][i];return !LocationGeometry.firstBlock(3,a.x,a.y,s.x-a.x,s.y-a.y,12)})"),"actual dry route");
 r(`function openAt(s){p.x=s.x;p.y=s.y;Expedition.update(1/${hz});if(!Expedition.offer())throw Error("cannot interact "+q.phase);}
 function walkTo(s){let steps=0;while(dist(p,s)>12&&steps++<5000){const d=dist(p,s),speed=Math.min(d,70/${hz});LocationGeometry.steer(3,p,(s.x-p.x)/d*speed,(s.y-p.y)/d*speed,12);time+=1/${hz};Expedition.update(1/${hz});if(LocationGeometry.blocked(3,p.x,p.y,12))throw Error("blocked");}if(steps>=5000)throw Error("stuck");}
 function activate(){if(!Expedition.offer())throw Error("cannot activate "+q.phase);}
 function lightPair(){openAt(q.lamps[0]);walkTo(q.lamps[1]);activate();walkTo(q.lamps[2]);activate();activate();}
 `);
 r("openAt(q.lamps[0]);var n=q.targets.length;var f=q.flame;time+=.2;Expedition.update(.2)");assert(r("q.phase==='carrying'&&q.index===1&&q.litCount===0&&q.waves[1]&&n>0&&!q.wet&&Math.abs(q.flame-(f-.2))<1e-6"));assert(!r("Expedition.offer()"));
 r("var wetPt;for(const o of LocationGeometry.query(3,-3000,-3000,3000,3000,true).filter(o=>o.kind==='bogPool')){for(const pt of [{x:o.x-17,y:o.y+o.h/2},{x:o.x+o.w+17,y:o.y+o.h/2},{x:o.x+o.w/2,y:o.y-17},{x:o.x+o.w/2,y:o.y+o.h+17}]){if(!LocationGeometry.blocked(3,pt.x,pt.y,12)){wetPt=pt;break;}}if(wetPt)break;}");
 assert(r("!!wetPt"),"real walkable wet bank");
 r("Object.assign(p,wetPt);f=q.flame;time+=.5;Expedition.update(.5)");assert(r("q.wet&&Math.abs(q.flame-(f-.8))<1e-6&&q.wetTime>=.5"));
 r("p.inv=0;f=q.flame;var hp=p.hp;takeDamage(2);");assert(r("p.hp<hp&&Math.abs(q.flame-(f-2.6))<1e-6&&q.hitLoss===2.6"));r("f=q.flame;takeDamage(2)");assert(r("q.flame===f"));
 r("pause();f=q.flame;Expedition.update(2)");assert(r("q.flame===f"));r("resume()");
 r("q.flame=.01;time+=.1;Expedition.update(.1)");assert(r("q.phase==='recover'&&q.litCount===0&&q.flame===0"));
 assert(!r("Expedition.offer()"));r("openAt(q.lamps[0])");assert(r("q.phase==='carrying'&&q.relights===1&&q.targets.length===n"));
 r("walkTo(q.lamps[1]);activate();walkTo(q.lamps[2]);activate();activate()");assert(r("q.litCount===2&&q.phase==='choice'&&state==='expedition-choice'&&events.length===2"));
 assert(!r("finish(true)"));assert(r("Expedition.choose('safe')&&!Expedition.choose('risk')"));
 r("openAt(q.camp)");assert(r("state==='over'&&save.expeditionSwamp.clears===1&&save.expeditionSwamp.clearMask===1"));assert.equal(r("save.gold"),safe);assert(!r("Expedition.settle(true)"));
 function fresh(){assert(r("Expedition.begin()"));r("q=Expedition.snapshot();spawnCD=9999;");}
 fresh();r("lightPair()");assert(r("Expedition.choose('risk')"));r("q.flame=.01;time+=.1;Expedition.update(.1);openAt(q.lamps[2]);");assert(r("state==='expedition-choice'&&q.phase==='recover'"));r("n=q.targets.length");assert(r("Expedition.choose('retry')&&q.relights===1&&q.targets.length===n"));
 r("for(const s of q.riskPath)walkTo(s);walkTo(q.lamps[3]);");assert(!r("Expedition.offer()"));r(`for(let i=0;i<Math.ceil(2.4*${hz});i++){time+=1/${hz};Expedition.update(1/${hz});}activate()`);assert(r("q.litCount===3&&q.phase==='return'&&events.length===5&&q.lamps.every(x=>x.lit)"));assert(!r("finish(true)"));r("openAt(q.camp)");assert.equal(r("save.gold"),safe+risk);assert(r("save.expeditionSwamp.risks===1&&save.expeditionSwamp.riskMask===1"));
 fresh();r("lightPair();Expedition.choose('risk');Object.assign(p,q.lamps[3]);time+=.7;Expedition.update(.7)");assert(r("q.finalHold>.6&&!Expedition.offer()"));r("p.x+=90;time+=.1;Expedition.update(.1)");assert(r("q.finalHold===0&&!Expedition.offer()"));r("Object.assign(p,q.lamps[3]);time+=.5;Expedition.update(.5);pause();Expedition.update(2)");assert(r("q.finalHold===.5&&!Expedition.offer()"));r("resume();p.inv=0;takeDamage(2)");assert(r("q.finalHold===0&&!Expedition.offer()"));r("q.flame=.01;time+=.1;Expedition.update(.1);openAt(q.lamps[2]);Expedition.choose('safe');openAt(q.camp)");assert.equal(r("save.gold"),safe+risk+repeat);assert(r("save.expeditionSwamp.risks===1&&save.expeditionSwamp.clears===3"));
 const subtotal=safe+risk+repeat;
 for(const end of ["death","exit","timeout"]){fresh();r("openAt(q.lamps[0])");if(end==="death")r("p.hp=0;update(.04)");else if(end==="exit")r("pause();finish(false)");else r("time=720;Expedition.update(.04)");assert.equal(r("state"),"over");assert.equal(r("save.gold"),subtotal);}
 assert.equal(r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);assert(!r("save.pendingSoul"));
 r("main();level=1;Expedition.open()");assert.match(a.get("panel").innerHTML,/Запись паромщика/);assert(a.get("panel").innerHTML.includes(String(Math.floor(r("Economy.amount(27,3,false,false)")))+" ◈"));
 r("main();level=0");assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionSwamp)===JSON.stringify(save.expeditionSwamp)"));
 console.log({view,hz,safe,risk,repeat,normalSwampPixelsExact:true,settlement:true});
}
