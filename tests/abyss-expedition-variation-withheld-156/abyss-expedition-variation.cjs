const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),root=path.join(__dirname,".."),before=process.argv[2];assert(before);
const out=process.argv[3]||"/tmp/abyss-variation";fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=dir=>new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"));
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
const proof=(z,w,name)=>{z.run("render()");fs.writeFileSync(path.join(out,w+"-"+name+".png"),z.nativeGame.toBuffer("image/png"));};
const rows=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view);
 const r=a.run,trace=z=>z.run("JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,exp:Expedition.snapshot(),time,state})");
 const setup=land=>`main();hero=0;map=${land};level=0;save.campaign.unlocked.fill(true);gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();`;
 // The two runtimes share identical normal and first-run branches.
 for(let land=0;land<8;land++){
  for(const z of [a,old]){z.resetSeed();z.run(setup(land)+"start();for(let i=0;i<5;i++)update(.04);render()");}
  assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));
  if(land!==7){for(const z of [a,old]){z.resetSeed();z.run(setup(land)+"Expedition.open();Expedition.begin();render()");}assert.equal(trace(a),trace(old));assert.equal(hash(a.nativeGame),hash(old.nativeGame));}
 }
 const init=`var q=Expedition.snapshot(),dt=1/${hz},walking=0,trail=[],steps=0,originalSpeed=p.speed;
 var step=()=>{time+=dt;anim+=dt;const old={x:p.x,y:p.y};updatePlayer(dt);Expedition.update(dt);atlasTravel();walking+=dist(old,p);if(LocationGeometry.blocked(7,p.x,p.y,12))throw Error("terrain");if(p.speed!==originalSpeed)throw Error("speed changed");if(state!=="play")throw Error("unexpected "+state);if(steps++%Math.ceil(${hz}/4)===0)trail.push({x:p.x,y:p.y,t:time,phase:q.phase,index:q.index,echo:q.echo.echoes.map(e=>e.pose&&{x:e.pose.x,y:e.pose.y})});};
 var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v),old={x:p.x,y:p.y};mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(dist(old,p)<1e-8)throw Error("stalled");}mx=my=0;if(loops>=2400)throw Error("walk limit");};
 var findWalk=(start,end)=>{
 if(!LocationGeometry.firstBlock(7,start.x,start.y,end.x-start.x,end.y-start.y,12))return [end];
 const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j,open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
 while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
 if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(7,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const path=[end];for(let q=s;q;q=q.prev)path.push(xy(q.i,q.j));return path.reverse();}
 for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(7,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(7,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
 }return null;};var travel=v=>{const route=findWalk(p,v);if(!route)throw Error("no legal path");for(const pt of route)walk(pt)};
 `;
 function begin(z){z.resetSeed();z.run(setup(7)+"Expedition.open();if(!Expedition.begin())throw Error('refused');"+init);}
 function use(z){z.events.keydown({code:"KeyE",preventDefault(){}});z.events.keyup({code:"KeyE"});}
 function to(z,expr){z.run("travel("+expr+");step()");use(z);}
 function first(z){to(z,"q.sites[0]");assert(z.run("q.recovered===1&&q.echo.echoes.length===1&&q.echo.echoes[0].delay===3.2"));}
 function relay(z,i,mode,label){
  to(z,"q.sites["+i+"]");assert(z.run("q.phase==='relay'"));assert(!z.run("Expedition.offer()"));
  const oldHits=z.run("q.echo.hits"),oldContacts=z.run("q.echo.contacts");
  if(mode==="direct"){z.run("walk(q.sites["+i+"].relay);step()");use(z);assert(z.run("q.phase==='claimShard'"));z.run("walk(q.sites["+i+"]);step()");use(z);assert(z.run("q.echo.contacts>"+oldContacts+"&&q.echo.hits>"+oldHits));return;}
  z.run("var s=q.sites["+i+"];walk(s.routes[0][0]);walk(s.routes[0][1]);walk(s.relay);step()");use(z);assert(z.run("q.phase==='claimShard'"));
  if(label)proof(z,w,label+"-relay");
  // Opposite physical lane: no new immunity, no forced movement.
  z.run("walk(s.routes[1][1]);walk(s.routes[1][0]);walk(s);step()");use(z);assert(z.run("q.recovered==="+(i+1)));assert.equal(z.run("q.echo.hits"),oldHits,"opposite lane avoided accepted echo hit");
 }
 function mission(z,mode,label){
  first(z);relay(z,1,"lanes",label);assert(z.run("q.phase==='choice'&&!Expedition.settle(true)"));use(z);assert(z.run("state==='expedition-choice'"));assert(z.run("Expedition.choose('"+mode+"')&&!Expedition.choose('risk')"));
  if(mode==="risk"){assert(z.run("q.echo.echoes.length===2&&q.echo.echoes[1].delay===1.85"));relay(z,2,"lanes",null);}
  assert(z.run("q.phase==='return'&&!Expedition.settle(true)"));const gold=z.run("save.gold");to(z,"q.camp");assert(z.run("state==='over'&&q.settled&&!Expedition.settle(true)"));
  const info=z.run("JSON.stringify({walking,time,hp:p.hp,max:p.max,echoHits:q.echo.hits,echoContacts:q.echo.contacts,recovered:q.recovered,sites:q.sites.map(s=>({x:s.x,y:s.y,relay:s.relay})),ledger:save.expeditionAbyss,gold:save.gold,trail})"),v=JSON.parse(info);
  if(label)fs.writeFileSync(path.join(out,w+"-"+label+"-trail.json"),JSON.stringify(v));
  delete v.trail;return {...v,reward:v.gold-gold};
 }
 begin(a);begin(old);assert.equal(trace(a),trace(old));for(const z of [a,old])z.run("render()");assert.equal(hash(a.nativeGame),hash(old.nativeGame));
 const gates=r("JSON.stringify(save.campaign)"),relics=r("JSON.stringify(save.relics)");
 const firstA=mission(a,"safe",null),firstO=mission(old,"safe",null);assert.deepEqual(firstA,firstO);assert.equal(firstA.ledger.clears,1);
 // Genuine odd clear. Direct retracing produces an actual echo-body hit,
 // followed by abort: the same western route must remain available.
 begin(a);assert(r("q.westernTraces&&q.sites[1].relay.y>q.sites[1].y"));
 first(a);relay(a,1,"direct",null);const contact={contacts:r("q.echo.contacts"),hits:r("q.echo.hits"),hp:r("p.hp")};
 const pre=r("JSON.stringify({gold:save.gold,ledger:save.expeditionAbyss})");r("pause();finish(false)");assert.equal(r("JSON.stringify({gold:save.gold,ledger:save.expeditionAbyss})"),pre);
 begin(old);first(old);relay(old,1,"direct",null);old.run("pause();finish(false)");assert.equal(old.run("JSON.stringify({gold:save.gold,ledger:save.expeditionAbyss})"),pre);
 for(const [i,mode] of ["risk","risk","safe"].entries()){
  begin(a);begin(old);const west=i%2===0;assert.equal(!!r("q.westernTraces"),west);assert(!old.run("q.westernTraces"));
  if(!west){assert.equal(trace(a),trace(old));}
  assert(r("q.sites.every(s=>s.routes.length===2&&s.routes.every(([a,b])=>!LocationGeometry.firstBlock(7,a.x,a.y,b.x-a.x,b.y-a.y,12)))"));
  const am=mission(a,mode,west?(mode==="risk"?"west":"west-safe"):null),om=mission(old,mode,west&&mode==="risk"?"east":null);
  assert.equal(am.reward,om.reward);assert.deepEqual(am.ledger,om.ledger);assert.equal(am.recovered,mode==="risk"?3:2);assert(am.hp>0&&om.hp>0);if(!west)assert.deepEqual(am,om);
  if(west){const ratio=am.walking/om.walking;assert(ratio>=.90&&ratio<=1.10);}
  rows.push({view,hz,west,mode,controlOld:om,candidate:am,contact});
 }
 const bank=r("JSON.stringify({gold:save.gold,ledger:save.expeditionAbyss})");
 for(const end of ["death","exit","timeout"]){begin(a);first(a);if(end==="death")r("p.hp=0;update(.04)");else if(end==="exit")r("pause();finish(false)");else r("time=720;Expedition.update(.04)");assert.equal(r("state"),"over");assert.equal(r("JSON.stringify({gold:save.gold,ledger:save.expeditionAbyss})"),bank);}
 assert.equal(r("JSON.stringify(save.campaign)"),gates);assert.equal(r("JSON.stringify(save.relics)"),relics);r("main();level=0");assert(r("JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionAbyss)===JSON.stringify(save.expeditionAbyss)"));
 console.log("PASS",view,hz,rows.filter(x=>x.hz===hz).map(x=>[x.mode,x.west,x.controlOld.walking,x.candidate.walking,x.candidate.echoHits,x.candidate.reward]),contact);
}
fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(rows,null,2));
