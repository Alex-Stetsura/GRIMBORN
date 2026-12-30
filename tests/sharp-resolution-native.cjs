const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),{performance}=require("perf_hooks");
const root=path.resolve(__dirname,".."),baseline=process.argv[2];A(baseline,"exact baseline checkout required");const out=process.argv[3]||"GB90-SHARP-OPTION";
function app(dir,viewport){
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);")
 .replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
 .replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
 .replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
 .replace("innerWidth:viewport[0],innerHeight:viewport[1]","innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]")
 .replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
 return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,viewport);
}
function val(a,s){return JSON.parse(a.run("JSON.stringify("+s+")"))}
function scene(a,resolution,phase="art"){
 a.resetSeed();a.run(`main();hero=2;map=0;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});
 gameSettings.graphics="high";gameSettings.renderResolution="${resolution}";gameSettings.particles=true;gameSettings.lighting=true;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=50000;p.x=0;p.y=0;time=400;anim=400;enemies=[];
 if("${phase}"==="art"){
   for(let i=0;i<12;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/6;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*(58+i%3*12),p.y+Math.sin(angle)*(75+i%3*18),12));}
   time=1800;const g=spawnFinalGuardian();Object.assign(g,LocationGeometry.free(map,p.x+47,p.y-55,24));g.warn=0;g.attackAnim=0;
 }else{
   time=600;for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=i*Math.PI/18; Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(a)*(65+i%3*14),p.y+Math.sin(a)*(70+i%3*17),12));}
   mx=.65;my=.2;
 }
 render();
 `);
}
const profiles=[{name:"Авто",d:"auto",dir:baseline},{name:"Чётко",d:"sharp",dir:root}],rows=[];
for(const [w,h] of [[390,844],[844,390]]){
 const apps=profiles.map(v=>app(v.dir,[w,h,3]));profiles.forEach((v,i)=>scene(apps[i],v.d));
 const dims=apps.map(a=>val(a,"({W,H,w:canvas.width,h:canvas.height,artDensity,css:canvas.style.imageRendering,dpr:devicePixelRatio})"));
 A(dims.every(q=>q.W===Math.ceil(w/2)&&q.H===Math.ceil(h/2)&&q.w*q.h<=700000&&q.css==="auto"));
 // Actual full view at CSS size, followed by a physical DPR3 crop centered
 // over identical hero/boss and their surrounding ground.
 const css=createCanvas(w*2,h+34),cg=css.getContext("2d");cg.fillStyle="#15151c";cg.fillRect(0,0,css.width,css.height);
 const cropSize=540,crop=createCanvas(cropSize*2,cropSize+40),g=crop.getContext("2d");g.fillStyle="#191820";g.fillRect(0,0,crop.width,crop.height);g.imageSmoothingEnabled=true;
 for(let i=0;i<2;i++){const a=apps[i],cv=a.nativeGame,display=createCanvas(w*3,h*3),dg=display.getContext("2d");dg.imageSmoothingEnabled=true;dg.drawImage(cv,0,0,w*3,h*3);
  cg.drawImage(cv,i*w,34,w,h);cg.fillStyle="#e9dcc0";cg.font="bold 14px sans-serif";cg.fillText(profiles[i].name+" · "+dims[i].w+"×"+dims[i].h,i*w+8,22);
  const x=Math.floor(w*1.5-cropSize/2+40),y=Math.floor(h*1.5-cropSize/2-80);g.drawImage(display,x,y,cropSize,cropSize,i*cropSize,40,cropSize,cropSize);g.fillStyle="#e9dcc0";g.font="bold 21px sans-serif";g.fillText(profiles[i].name+" · "+dims[i].w+"×"+dims[i].h,i*cropSize+12,27);
 }
 fs.writeFileSync(out+"-"+w+"-CSS.png",css.toBuffer("image/png"));fs.writeFileSync(out+"-"+w+"-DPR3.png",crop.toBuffer("image/png"));
 // Paired dense-route warm timings. Same game logic and seeded spawns.
 const crowd=profiles.map(v=>app(v.dir,[w,h,3]));profiles.forEach((v,i)=>{scene(crowd[i],v.d,"crowd");crowd[i].run("for(let i=0;i<8;i++){update(1/60);render();}")});
 const times=profiles.map(()=>[]);for(let batch=0;batch<9;batch++)for(const i of [batch%2,(batch+1)%2]){const t=performance.now();crowd[i].run("for(let i=0;i<6;i++){update(1/60);render();}");times[i].push(performance.now()-t);}
 const snap=s=>val(s,`({p,time,anim,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,dead:e.dead,big:e.big})),map,level,save,W,H})`);
 A.deepEqual(snap(crowd[0]),snap(crowd[1]));
 for(const a of crowd){const before=val(a,"({w:canvas.width,h:canvas.height,W,H})");a.run("for(let i=0;i<10;i++)sampleArtDensity(30)");A.deepEqual(val(a,"({w:canvas.width,h:canvas.height,W,H})"),before);}
 rows.push({viewport:[w,h],dims,frames:54,crowd:crowd[0].run("enemies.filter(e=>!e.dead).length"),times:times.map(x=>({samples:x,ms:x.reduce((a,b)=>a+b,0),median:[...x].sort((a,b)=>a-b)[4]})),mechanicsExact:true});
}
fs.writeFileSync(out+".json",JSON.stringify(rows,null,2));console.log(JSON.stringify(rows,null,2));
