const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.join(__dirname,"..");
const before=process.argv[2];assert(before);
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");





for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view),r=a.run;
 for(const z of [a,old]){z.resetSeed();z.run("main();map=7;hero=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render()");}
 const trace=z=>z.run("JSON.stringify({p,enemies,shots,fx,time,anim,gold,kills})");
 assert.equal(hash(old.nativeGame),hash(a.nativeGame),"normal Abyss art exact");assert.equal(trace(old),trace(a),"normal Abyss state exact");
 assert(r("!Expedition.active()&&sideQuest&&sideSecret&&RouteChoices.markers().length>0"));
 r("main();map=7;save.campaign.unlocked[7]=false;main();map=7");assert(!r("Expedition.supported(7)||Expedition.open()"));
 r("save.campaign.unlocked[7]=true;map=7;save.gold=0;save.midas=false;main()");assert.match(a.get("panel").innerHTML,/След Бездны/);assert(r("Expedition.open()&&Expedition.begin()"));
 const gates=r("JSON.stringify(save.campaign)"),relics=r("JSON.stringify(save.relics)");
 assert(r("Expedition.active()&&!sideQuest&&!sideSecret&&!soulCache&&RouteChoices.markers().length===0"));
 const safe=Math.floor(r("Economy.amount(28,7,false,false)")),risk=Math.floor(r("Economy.amount(31,7,false,false)")),repeat=Math.floor(r("Economy.amount(6,7,false,false)"));
 r("spawnCD=9999;var q=Expedition.snapshot();");
 assert(r("q.sites.length===3&&q.sites.every(s=>s.approaches.length>=2&&s.approaches.every(o=>!LocationGeometry.blocked(7,o.x,o.y,16)&&!LocationGeometry.firstBlock(7,o.x,o.y,s.x-o.x,s.y-o.y,12)))"),"real Abyss geometry");
 r(`function openAt(s){p.x=s.x;p.y=s.y;time+=1/${hz};Expedition.update(1/${hz});if(!sideQuestInteraction())throw Error("actual interaction failed "+q.phase);}
 function activate(){if(!sideQuestInteraction())throw Error("cannot activate "+q.phase);}
 function relay(i){var s=q.sites[i];openAt(s);if(q.phase!=="relay"||!s.primed||s.done)throw Error("must prime");if(Expedition.offer())throw Error("cannot claim without stone");openAt(s.relay);if(q.phase!=="claimShard"||s.done||!s.unlocked)throw Error("must unlock");openAt(s);} function two(){openAt(q.sites[0]);relay(1);activate();}
 `);
 // Original native hero motion: recolored art uses the same dimensions, with
 // unchanged solid-body alpha. Test all heroes and four Arachnid forms.
 for(const id of [0,1,2,3,4,5,6,7,9,80,81,82,83]){
  const original=r("HeroMotion.sprite("+id+",1,2,-1)"),shade=r("AbyssEchoTrail.shadow({heroId:"+id+",dir:1,frame:2})");assert(original&&shade);
  const x=original.getContext("2d").getImageData(0,0,original.width,original.height).data,y=shade.getContext("2d").getImageData(0,0,shade.width,shade.height).data;let nonzero=0,different=0;
  assert.equal(original.width,shade.width);assert.equal(original.height,shade.height);
  for(let i=3;i<x.length;i+=4){if(x[i]>0)nonzero++;assert(Math.abs(x[i]-y[i])<=1,"preserve actual body alpha");if(x[i]>200&&x[i-3]!==y[i-3])different++;}
  assert(nonzero>500&&different>100,"original pose visibly recolored");
  if(w===390&&process.env.ABYSS_ECHO_STYLE_PROOF&&[2,7,83].includes(id)){
   const dir=process.env.ABYSS_ECHO_STYLE_PROOF;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,id+"-original.png"),original.toBuffer("image/png"));fs.writeFileSync(path.join(dir,id+"-echo.png"),shade.toBuffer("image/png"));
  }
 }
 r("var wall7=LocationGeometry.cell(7,1,-1).blocks.find(o=>o.kind==='abyssRift'),wa={x:wall7.x-3,y:wall7.y+9},wb={x:wall7.x+9,y:wall7.y-3}");assert(r("dist(wa,wb)<AbyssEchoTrail.R&&!LocationGeometry.blocked(7,wa.x,wa.y,0)&&!LocationGeometry.blocked(7,wb.x,wb.y,0)&&!AbyssEchoTrail.sweptContact(wa,wa,wb,wb)"),"actual rift corner blocks contact");
 assert(r("AbyssEchoTrail.sweptContact({x:-30,y:0},{x:30,y:0},{x:0,y:-30},{x:0,y:30})&&!AbyssEchoTrail.sweptContact({x:-30,y:50},{x:30,y:50},{x:0,y:-30},{x:0,y:0})"),"continuous relative collision without tunnelling");
 assert(r("AbyssEchoTrail.sample({history:[{t:0,x:0,y:0},{t:1,x:300,y:0,gap:true}]},.5)===null"),"teleport does not fabricate a harmful path");
 r("openAt(q.sites[0]);var e=q.echo.echoes[0],echoStart=q.echo.history[0],dest=q.sites[0].approaches[0],ox=p.x,oy=p.y");assert(r("q.recovered===1&&q.echo.echoes.length===1&&e.pose===null&&!AbyssEchoTrail.activate(q.echo,1)"));
 // Advance real walkable motion, not arbitrary future prediction.
 r(`var ds=dist(p,dest),vx=(dest.x-p.x)/ds,vy=(dest.y-p.y)/ds;
 for(let i=0;i<${hz};i++){LocationGeometry.move(7,p,vx*ds/${hz},vy*ds/${hz},12);time+=1/${hz};AbyssEchoTrail.advance(q.echo);}
 var echoLast=q.echo.history.at(-1),walked=q.echo.distance;
 `);assert(r("walked>50&&e.pose===null&&Math.abs(echoLast.x-dest.x)<2&&Math.abs(echoLast.y-dest.y)<2"));
 // At t+delay, the echo is at recorded earlier coordinates.
 r(`for(let i=0;i<${hz}*3;i++){time+=1/${hz};AbyssEchoTrail.advance(q.echo);}
 var sampled=AbyssEchoTrail.sample(q.echo,time-e.delay);
 `);assert(r("e.pose&&sampled&&dist(e.pose,sampled)<.01&&Math.abs(e.pose.t-(time-e.delay))<.06"));
 // Intentional standing in own footprints: accepted damage is real and
 // subsequent overlapping echoes share a single cooldown.
 r(`p.inv=0;var hp=p.hp;for(let i=0;i<${hz}*2;i++){time+=1/${hz};AbyssEchoTrail.advance(q.echo);}`);
 assert(r("q.echo.hits>=1&&p.hp<hp&&q.echo.contacts<=3"));
 r("var samples=q.echo.history.length,contacts=q.echo.contacts;pause();AbyssEchoTrail.advance(q.echo);");assert(r("q.echo.history.length===samples&&q.echo.contacts===contacts"));r("resume()");
 r("relay(1);activate()");assert(r("q.phase==='choice'&&q.recovered===2&&state==='expedition-choice'"));assert(!r("finish(true)"));assert(r("Expedition.choose('safe')&&!Expedition.choose('risk')"));
 r("openAt(q.camp)");assert(r("state==='over'&&save.expeditionAbyss.clears===1"));assert.equal(r("save.gold"),safe);assert(!r("Expedition.settle(true)"));
 function fresh(){assert(r("Expedition.begin()"));r("q=Expedition.snapshot();spawnCD=9999;");}
 fresh();r("two()");assert(r("Expedition.choose('risk')"));assert(r("q.echo.echoes.length===2&&q.echo.echoes[1].delay<q.echo.echoes[0].delay&&q.echo.echoes[1].pose===null&&!AbyssEchoTrail.activate(q.echo,2)"));
 r(`var oldContacts=q.echo.contacts;
 for(let i=0;i<${hz}*5;i++){p.inv=0;time+=1/${hz};AbyssEchoTrail.advance(q.echo);}
 `);assert(r(`q.echo.contacts-oldContacts<=4&&q.echo.history.length<=${Math.ceil(hz*6.3)+3}`),"shared echo cooldown and finite history");
 r("relay(2)");assert(r("q.recovered===3&&q.phase==='return'"));assert(!r("finish(true)"));r("openAt(q.camp)");assert.equal(r("save.gold"),safe+risk);assert(r("save.expeditionAbyss.risks===1&&save.expeditionAbyss.riskMask===1"));
 fresh();r("two();Expedition.choose('safe');openAt(q.camp)");assert.equal(r("save.gold"),safe+risk+repeat);
 const subtotal=safe+risk+repeat;
 for(const end of ["death","exit","timeout"]){fresh();r("openAt(q.sites[0])");if(end==="death")r("p.hp=0;update(.04)");else if(end==="exit")r("pause();finish(false)");else r("time=720;Expedition.update(.04)");assert.equal(r("state"),"over");assert.equal(r("save.gold"),subtotal);}
 assert.equal(r("JSON.stringify(save.campaign)"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);assert(!r("save.pendingSoul"));
 r("main();level=0");assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionAbyss)===JSON.stringify(save.expeditionAbyss)"));
 console.log({view,hz,safe,risk,repeat,normalAbyssPixelsExact:true,settlement:true});
}
