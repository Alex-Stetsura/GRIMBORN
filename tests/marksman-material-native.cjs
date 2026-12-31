const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),zlib=require("zlib"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),BASE=process.env.GB_MARKSMAN_BASE||'qa-before-marksman-material';
const baseline=new Map(),gitExec=require('node:child_process').execFileSync;let baseCommit='c85ce4263ac0ad25edcdd69fbddbc798c9457c2e';try{gitExec('git',['-C',root,'cat-file','-e',baseCommit+'^{commit}'],{stdio:'ignore'});}catch{baseCommit='9679eec89611b8d94291f413044fa101bbba46e9';}function readQA(dir,f){if(dir!=='qa-before-marksman-material')return fs.readFileSync(path.join(dir,f),'utf8');if(/^src\/recurring-hd-boss-26-p[123]\.js$/.test(f)){if(!baseline.has(f))baseline.set(f,require('node:child_process').execFileSync('git',['-C',root,'show',baseCommit+':'+f],{encoding:'utf8',maxBuffer:10e6}));return baseline.get(f);}return fs.readFileSync(path.join(root,f),'utf8');}
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,")
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function("require","__dirname","readQA",h+";return load;")(require,__dirname,readQA);
function setup(id,crowd=true,viewport=[390,844],source=root){
 const a=load(source,viewport),r=a.run;
 r(`main();map=${({26:4,30:5})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=1;spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
  let a={x,y},z={x,y:y-100};if(LocationGeometry.blocked(map,z.x,z.y,24)||LocationGeometry.blocked(map,x,y,12)||LocationGeometry.firstBlock(map,z.x,z.y,0,190,24)||LocationGeometry.firstBlock(map,x,y,80,0,12)||LocationGeometry.firstBlock(map,x,y,-80,0,12))continue;
  if(LocationGeometry.firstBlock(map,x,y,0,70,12)||LocationGeometry.firstBlock(map,x,y,0,-70,12)||LocationGeometry.firstBlock(map,x-85,y,170,0,12)||LocationGeometry.blocked(map,x-75,y,12)||LocationGeometry.blocked(map,x+75,y,12))continue;
  found=a;
 }
 if(!found)throw Error("no clear test lane");Object.assign(p,found);Object.assign(b,{x:p.x,y:p.y-100});
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}

 var starts=[],ends=[],live=[],hurts=[],intercepts=[],shatters=[];GameEvents.on("boss:siege-shell-start",v=>starts.push(v));GameEvents.on("boss:siege-shell-end",v=>ends.push(v));GameEvents.on("boss:siege-shell-stage",v=>live.push(v));GameEvents.on("boss:armor-intercept",v=>intercepts.push(v));GameEvents.on("boss:pavise-shatter",v=>shatters.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<480&&!list.length;i++)tick(d);}
 `);return a;
}
const N=192,out=process.argv[2]||'/tmp/gb95-recurring-hd';fs.mkdirSync(out,{recursive:true});
const mode=process.argv[3];if(!mode){for(const args of [['--art'],['--hz','22','26'],['--hz','60','26'],['--visual','26','390'],['--visual','26','844']])require('node:child_process').execFileSync(process.execPath,[__filename,out,...args],{stdio:'inherit'});process.exit(0);}
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=v=>crypto.createHash('sha256').update(v).digest('hex'),hash=cv=>sha(px(cv));
(async()=>{
 const ids=[26];
 if(mode==='--art'){const a=load(root,[390,844]),base=load(BASE,[390,844]),r=a.run,s=base.run;
 const other=['0','1','2','3','4','5','6','7','8','9','10','11','12','13','21','22','25','29','30','33','34','37','38','judge','forest','cave','village','swamp','fortress','cathedral','necropolis','abyss'];
 for(const id of ids){
  const atlas=await loadImage(path.join(root,`art/source-raster/recurring-hd-${id}-native192-atlas.png`)),manifest=JSON.parse(fs.readFileSync(path.join(root,`art/source-raster/recurring-hd-${id}-native192-manifest.json`),'utf8'));
  assert.equal(atlas.width,8*N);assert.equal(atlas.height,12*N);assert.equal(manifest.length,96);const seen=new Set();let total=0;if(id===30)assert.equal(new Set(manifest.map(m=>m.scale)).size,1,"gargoyle body scale fixed across all phases and poses");
  for(let phase=1;phase<=3;phase++){
   const src=fs.readFileSync(path.join(root,`src/recurring-hd-boss-${id}-p${phase}.js`),'utf8');const packed=JSON.parse(src.slice(src.indexOf('['),src.lastIndexOf(']')+1));
   for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let action=0;action<3;action++){
    const slot=action===0?f:action===1?6:7,idx=((phase-1)*4+d)*8+slot,cv=r(`BossArtV2.sprite("${id}",${phase},${d},${f},${action})`),ref=createCanvas(N,N);assert.equal(cv.width,N);
    ref.getContext('2d').drawImage(atlas,slot*N,((phase-1)*4+d)*N,N,N,0,0,N,N);const ap=px(cv),bp=px(ref);let cov=0,solid=0,delta=0,foot=0;
    for(let i=0;i<ap.length;i+=4){assert.equal(ap[i+3],bp[i+3]);if(ap[i+3]>16){cov++;foot=Math.max(foot,Math.floor(i/4/N)+1);}if(ap[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(ap[i+k]-bp[i+k]));}
    assert(delta<=2&&cov>2200&&solid/cov>.80&&foot>=175&&foot<=184,JSON.stringify({id,phase,d,f,action,cov,ratio:solid/cov,foot,delta}));
    const m=manifest[idx];assert(m.scale<=1);assert.equal(sha(zlib.inflateSync(Buffer.from(packed[d*8+slot],'base64'))),m.rawSpanSHA256);seen.add(hash(cv));total++;assert(r('RecurringMarksmanGargoyleHD.cacheSize()<=48'));
   }
  }
  assert.equal(seen.size,96);assert.equal(r(`BossArtV2.sourceSize("${id}")`),N);assert.equal(s(`BossArtV2.sourceSize("${id}")`),192);assert.equal(r(`BossArtV2.labelHeight({big:true,type:${id}})`),s(`BossArtV2.labelHeight({big:true,type:${id}})`));console.log('PASS',id,total,'actual runtime states, 96 independent native192 source poses, native alpha and lossless packed bytes exact, no author enlargement, bounded LRU, same world scale');
 }
 let parity=0;for(const id of other)for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let action=0;action<3;action++){
  const call=`BossArtV2.sprite("${id}",${phase},${d},0,${action})`;assert.equal(hash(r(call)),hash(s(call)),id);parity++;
 }
 console.log('PASS other bosses',parity,'native states exact');
 const board=createCanvas(1250,560),g=board.getContext('2d');g.fillStyle='#24232b';g.fillRect(0,0,board.width,board.height);g.fillStyle='#e7d4be';g.font='bold 20px sans-serif';g.fillText('GRIMBORN · original 3D cartoon · siege marksman BEFORE / AFTER',20,27);
 const refs=[['Forest Marshal',r('BossArtV2.sprite("0",2,0,0,0)'),96],['Cave Troll',r('BossArtV2.sprite("8",2,0,0,0)'),96]];
 for(let i=0;i<refs.length;i++){const [name,img,z]=refs[i],x=82+i*135;g.drawImage(img,x-z/2,80,z,z);g.font='12px sans-serif';g.textAlign='center';g.fillText(name,x,190);}
 for(let k=0;k<ids.length;k++){const id=ids[k],y=65+k*230;g.textAlign='left';g.font='14px sans-serif';g.fillText(id===26?'Siege marksman':'Choir gargoyle',320,y);for(let d=0;d<4;d++)for(let col=0;col<2;col++){
  const x=330+d*222+col*106,cv=(col?r:s)(`BossArtV2.sprite("${id}",2,${d},0,0)`);g.drawImage(cv,x,y+12,106,106);
  if(d==0||d==1){const pose=(col?r:s)(`BossArtV2.sprite("${id}",2,${d},0,${d+1})`);g.drawImage(pose,x,y+116,106,106);}
  g.font='11px sans-serif';g.fillText(col?'HD':'OLD',x+34,y+10);
 }}fs.writeFileSync(path.join(out,'same-world-comparison.png'),board.toBuffer('image/png'));return;}
 if(mode==='--hz'){const state='JSON.stringify({p:[p.x,p.y,p.hp,p.inv,p.damage,p.xp],kills,gold,gems:gems.length,b:[b.x,b.y,b.hp,b.phase,b.siegeShellState,b.attackAnim,b.specialActive,b.warn,b.dead,b.damage,b.speed,b.gargoyleLift],enemies:enemies.map(e=>[e.type,e.x,e.y,e.hp,e.dead,e.attackAnim,e.warn]),starts:starts.length,ends:ends.map(e=>[e.result,e.hit])})';
 const hz=Number(process.argv[4]),id=Number(process.argv[5]);{
  const histories=[];
  for(const src of [BASE,root]){
   const game=setup(id,true,[390,844],src),q=game.run;q(`gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();trigger(1/${hz})`);assert(q('starts.length===1&&b.phase===2&&enemies.length>=36'));const history=[];
   q('var safe=starts[0].safe;');for(let i=0;i<hz*6;i++){q(`walk(safe,1/${hz});tick(1/${hz});`);if(i===Math.floor(hz*2))q('render()');history.push(q(state));}
   assert(q('ends.length===1&&ends[0].result==="completed"&&!ends[0].hit'));
   q(`hit(b,b.max*.40);tick(1/${hz});render()`);assert(q('b.phase===3'));history.push(q(state));const snapshot=JSON.parse(q('JSON.stringify(BossArtV2.deathSnapshot(b))'));assert.equal(snapshot.size,106);assert.equal(snapshot.phase,3);
   q('var deadBody={...b,bossVisual:BossArtV2.deathSnapshot(b)};var oldBody=JSON.stringify(deadBody);BossArtV2.death(deadBody,0,100,100);BossArtV2.death(deadBody,.45,100,100);BossArtV2.death(deadBody,.85,100,100);');assert(q('oldBody===JSON.stringify(deadBody)'));
   q(`var k=kills;hit(b,1e9);hit(b,1e9);tick(1/${hz});`);assert(q('b.dead&&kills===k+1'));history.push(q(state));histories.push(history);
  }
  assert.deepEqual(histories[0],histories[1]);console.log('PASS',hz,id,'real native siege/shell phases with 36 crowd and moving hero, same state/reward/HP/motion/death and same world size');
 }
 return;}
 if(mode==='--visual'){const id=Number(process.argv[4]),w=Number(process.argv[5]);{const h=w===390?844:390,board=createCanvas(w*2,(h+24)*4),g=board.getContext('2d');for(const [col,source] of [[0,BASE],[1,root]]){
  const game=setup(id,true,[w,h],source),q=game.run;q('gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();');
  for(let row=0;row<4;row++){if(row===1)q('trigger(1/60);b.hit=0');if(row===2)q('for(let i=0;i<200&&!live.length;i++)tick(1/60);for(let i=0;i<24;i++)tick(1/60)');if(row===3)q(`for(let i=0;i<200&&b.siegeShellState!==${JSON.stringify(id===26?'reel':'roll')};i++)tick(1/60);for(let i=0;i<26;i++)tick(1/60)`);q('render()');g.fillStyle='#231f25';g.fillRect(col*w,row*(h+24),w,24);g.font='bold 14px sans-serif';g.fillStyle='#e0ceb3';g.fillText(`${col?'HD native':'OLD native'} · ${['initial','warning','release','return/roll'][row]}`,col*w+8,row*(h+24)+16);g.drawImage(game.nativeGame,col*w,row*(h+24)+24,w,h);}
 }fs.writeFileSync(path.join(out,`${id}-${w}x${h}.png`),board.toBuffer('image/png'));}
}
})().catch(e=>{console.error(e);process.exit(1)});
