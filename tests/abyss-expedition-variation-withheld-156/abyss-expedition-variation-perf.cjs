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

 // Rendering benchmark uses genuine native walking to second relay, then
 // freezes state to isolate rendering and status cost, not a gameplay FPS claim.
 for(const z of [a,old]){
  z.run("save.expeditionAbyss={clears:1,risks:0,best:1,clearMask:1,riskMask:0}");
  begin(z);first(z);to(z,"q.sites[1]");z.run("var s=q.sites[1];walk(s.routes[0][0]);walk(s.routes[0][1]);walk(s.relay);step()");use(z);
  assert(z.run("q.phase==='claimShard'&&q.echo.echoes[0].pose&&q.echo.echoes[0].delay===3.2"));
 }
 const qtile=(v,p)=>v.slice().sort((a,b)=>a-b)[Math.ceil(v.length*p)-1];
 const stat=(o,n)=>({oldMedian:qtile(o,.5),newMedian:qtile(n,.5),oldP95:qtile(o,.95),newP95:qtile(n,.95),medianRatio:qtile(n,.5)/qtile(o,.5),p95Ratio:qtile(n,.95)/qtile(o,.95)});
 const marker={view,quality:[],startup:[]};
 const sample=(z,cmd)=>{const t=performance.now();z.run(cmd);return performance.now()-t};
 for(let i=0;i<60;i++){
  const order=i%2?[a,old]:[old,a],pair={};for(const z of order)pair[z===a?"new":"old"]=sample(z,z===a?"AbyssEchoTrail.routePlan()":"AbyssEchoTrail.createSites()");marker.startup.push(pair);
 }
 const startup=stat(marker.startup.map(x=>x.old),marker.startup.map(x=>x.new)),startupMedianDelta=startup.newMedian-startup.oldMedian,startupP95Delta=startup.newP95-startup.oldP95;
 marker.startupStats={...startup,startupMedianDelta,startupP95Delta,pass:startupMedianDelta<=3&&startupP95Delta<=5};
 for(const quality of ["high","low"]){
  const cmd="render();Expedition.status()";
  for(const z of [a,old]){z.run("gameSettings.graphics='"+quality+"';resetArtDensity()");for(let i=0;i<12;i++)z.run(cmd);}
  const blocks=[],poolOld=[],poolNew=[];
  for(let block=0;block<3;block++){
   const timesOld=[],timesNew=[];
   for(let i=0;i<48;i++){const order=(i+block)%2?[a,old]:[old,a];for(const z of order)(z===a?timesNew:timesOld).push(sample(z,cmd));}
   poolOld.push(...timesOld);poolNew.push(...timesNew);const st=stat(timesOld,timesNew);blocks.push({...st,pass:st.medianRatio<=1.15&&st.p95Ratio<=1.35});
  }
  const pooled=stat(poolOld,poolNew);marker.quality.push({quality,blocks,pooled,pass:blocks.every(x=>x.pass)&&pooled.medianRatio<=1.10&&pooled.p95Ratio<=1.20});
 }
 rows.push(marker);console.log(JSON.stringify({view,startup:marker.startupStats,quality:marker.quality}));
}
fs.writeFileSync(path.join(out,"perf-results.json"),JSON.stringify(rows,null,2));
assert(rows.every(x=>x.startupStats.pass&&x.quality.every(y=>y.pass)),"predeclared performance gate failed");
