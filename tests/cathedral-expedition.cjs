const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const before=process.argv[2];assert(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");



for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view),r=a.run;
 for(const z of [a,old]){z.resetSeed();z.run("main();map=5;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render()");}
 const trace=z=>z.run("JSON.stringify({p,enemies,shots,fx,time,anim,gold,kills})");
 assert.equal(hash(old.nativeGame),hash(a.nativeGame),"normal Cathedral art exact");assert.equal(trace(old),trace(a),"normal Cathedral state exact");
 assert(r("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));
 r("main();map=5;save.campaign.unlocked[5]=false;main();map=5");assert(!r("Expedition.supported(5)||Expedition.open()"));assert(!a.get("panel").innerHTML.includes("Три лика молчания"));
 r("save.campaign.unlocked[5]=true;map=5;save.gold=0;save.midas=false;main()");
 assert.match(a.get("panel").innerHTML,/Три лика молчания/);assert(r("Expedition.open()"));assert.match(a.get("panel").innerHTML,/двух подсказок/);
 const gates=r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),relics=r("JSON.stringify(save.relics)");
 assert(r("Expedition.begin() && Expedition.active() && !sideQuest && !sideSecret && !soulCache && RouteChoices.markers().length===0"));
 const safe=Math.floor(r("Economy.amount(26,5,false,false)")),risk=Math.floor(r("Economy.amount(24,5,false,false)")),repeat=Math.floor(r("Economy.amount(6,5,false,false)"));
 r("spawnCD=9999;var q=Expedition.snapshot();var events=[];GameEvents.on('expedition:cathedral-seal',z=>events.push(z));");
 assert(r("q.stages.length===3&&q.stages.every(s=>new Set(s.pedestals.map(p=>p.symbol)).size===3&&s.pedestals.every(o=>!LocationGeometry.blocked(5,o.x,o.y,24)&&!LocationGeometry.firstBlock(5,s.lectern.x,s.lectern.y,o.x-s.lectern.x,o.y-s.lectern.y,12)))"),"real Cathedral layout");
 assert(r("(()=>{const seen=new Set();for(let i=0;i<30;i++){const s=CathedralSeals.createStages();if(!s||s[0].answer===s[1].answer||s[1].answer===s[2].answer)return false;seen.add(s.map(q=>q.answer).join('-')+' '+s.map(q=>q.pedestals.map(x=>x.symbol).join('')).join('-'));}return seen.size>10})()"),"variable correct choices");
 const manifest=JSON.parse(fs.readFileSync(path.join(root,"art/source-raster/cathedral-seals-native192-manifest.json")));
 for(let i=0;i<3;i++){const c=r("CathedralSealArt.sprite("+i+")"),im=c.getContext("2d").getImageData(0,0,192,192).data;let visible=0,solid=0;for(let j=3;j<im.length;j+=4){if(im[j]>0)visible++;if(im[j]>=245)solid++;}assert(c.width===192&&c.height===192&&visible>2000&&solid/visible>.8);assert.equal(r("CathedralSealArt.sourceDigest("+i+")"),manifest.props[i].sha256);}
 assert(manifest.props.every(x=>x.scale<=1)&&manifest.props.every(x=>x.bbox[3]===178));
 r(`function openAt(s){p.x=s.x;p.y=s.y;time+=1/${hz};Expedition.update(1/${hz});if(!sideQuestInteraction())throw Error("actual interaction failed "+q.phase);}
 function activate(){if(!sideQuestInteraction())throw Error("cannot activate "+q.phase);}
 function readAll(s){openAt(s.lectern);if(s.clues.length===2)openAt(s.second);}
 function actualAnswer(s){const text=CathedralSeals.clue(s);const ids=CathedralSeals.defs.map((d,i)=>[d,i]);const wanted=text.includes("Искомый лик")?ids.filter(([d])=>text.includes(d.text)):ids.filter(([d])=>!text.includes(d.name));if(wanted.length!==1)throw Error("clue ambiguous "+text);return s.pedestals.find(v=>v.symbol===wanted[0][1]);}
 `);
 r("var s=q.stages[0],right=s.pedestals.find(x=>x.symbol===s.answer);Object.assign(p,right)");assert(!r("Expedition.offer()"),"no selection before clue");
 r("openAt(s.lectern)");assert(r("q.phase==='seal'&&s.read===1&&Expedition.markers().length===3&&actualAnswer(s)===right"));
 r("var wrong=s.pedestals.find(x=>x.symbol!==s.answer);openAt(wrong);var n=q.targets.length");assert(r("q.phase==='seal'&&s.mistakes===1&&wrong.rejected&&q.mistakes===1&&n>0&&!Expedition.offer()&&Expedition.markers().length===2"));r("pause();Expedition.update(5)");assert(r("q.targets.length===n&&!Expedition.offer()"));r("resume()");
 r("openAt(actualAnswer(s))");assert(r("s.done&&q.recovered===1&&events.length===1&&q.index===1&&q.phase==='read'"));
 r("s=q.stages[1];readAll(s);openAt(actualAnswer(s));activate()");assert(r("q.recovered===2&&q.phase==='choice'&&state==='expedition-choice'"));assert(!r("finish(true)"));assert(r("Expedition.choose('safe')&&!Expedition.choose('risk')"));
 r("openAt(q.camp)");assert(r("state==='over'&&save.expeditionCathedral.clears===1"));assert.equal(r("save.gold"),safe);assert(!r("Expedition.settle(true)"));
 function fresh(){assert(r("Expedition.begin()"));r("q=Expedition.snapshot();spawnCD=9999;");}
 function two(){r("for(let i=0;i<2;i++){s=q.stages[i];readAll(s);openAt(actualAnswer(s));}activate()");}
 fresh();two();assert(r("Expedition.choose('risk')"));r("s=q.stages[2];openAt(s.lectern);Object.assign(p,s.pedestals[0])");assert(r("q.phase==='read'&&s.read===1&&!Expedition.offer()"));
 r("openAt(s.second)");assert(r("q.phase==='seal'&&s.read===2&&actualAnswer(s).symbol===s.answer"));
 r("openAt(actualAnswer(s))");assert(r("q.recovered===3&&q.phase==='return'"));assert(!r("finish(true)"));r("openAt(q.camp)");assert.equal(r("save.gold"),safe+risk);assert(r("save.expeditionCathedral.risks===1&&save.expeditionCathedral.riskMask===1"));
 fresh();two();r("Expedition.choose('risk');s=q.stages[2];readAll(s);openAt(s.pedestals.find(v=>v.symbol!==s.answer));");assert(r("q.phase==='return'&&q.recovered===2&&!q.risk&&q.path==='safe'"));r("openAt(q.camp)");assert.equal(r("save.gold"),safe+risk+repeat);assert(r("save.expeditionCathedral.risks===1"));
 const subtotal=safe+risk+repeat;
 for(const end of ["death","exit","timeout"]){fresh();r("openAt(q.stages[0].lectern)");if(end==="death")r("p.hp=0;update(.04)");else if(end==="exit")r("pause();finish(false)");else r("time=720;Expedition.update(.04)");assert.equal(r("state"),"over");assert.equal(r("save.gold"),subtotal);}
 assert.equal(r("JSON.stringify(CampaignProgress.maps.map(m=>[CampaignProgress.isUnlocked(m.id),CampaignProgress.isCleared(m.id)]))"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);assert(!r("save.pendingSoul"));
 r("main();level=1;Expedition.open()");assert.match(a.get("panel").innerHTML,/Хроника Собора/);assert(a.get("panel").innerHTML.includes(String(Math.floor(r("Economy.amount(36,5,false,false)")))+" ◈"));
 r("main();level=0");assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionCathedral)===JSON.stringify(save.expeditionCathedral)"));
 console.log({view,hz,safe,risk,repeat,normalCathedralPixelsExact:true,settlement:true});
}
