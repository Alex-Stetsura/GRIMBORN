const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib'),cp=require('node:child_process'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||'832d711',out=process.argv[3]||'/tmp/hungry-corpse-unified';
const BASE='qa-hungry-corpse-baseline',prior=cp.execFileSync('git',['-C',root,'show',before+':src/boss-art-v2.js'],{encoding:'utf8',maxBuffer:24e6});
function readQA(dir,f){if(dir===BASE&&f==='src/boss-art-v2.js')return prior;return fs.readFileSync(path.join(root,f),'utf8');}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,')
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','readQA',h+';return load;')(require,__dirname,readQA);
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=v=>crypto.createHash('sha256').update(v).digest('hex'),hash=cv=>sha(px(cv));
const a=load(root,[390,844]),old=load(BASE,[390,844]),r=a.run,s=old.run,N=112;
function setup(q){q(`main();map=2;hero=2;level=0;start({cinematic:false});if(state==="intro")skipRunIntroduction();time=540;anim=10;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=1;spawn(true);var b=boss,q=null;
 if(b.type!==11)throw Error("wrong native spawn");
 for(let i=0;i<80;i++){spawn();let e=enemies.at(-1);if(e.type===10&&!e.elite){q=e;break;}}
 if(!q)throw Error("missing native prey");
 enemies=[b,q];
 var chosen=null;for(let i=-500;i<500&&!chosen;i+=60)for(let j=-500;j<500&&!chosen;j+=60){let a={x:i,y:j},z={x:i+80,y:j},u={x:i+30,y:j-75};if(!LocationGeometry.blocked(2,a.x,a.y,24)&&!LocationGeometry.blocked(2,z.x,z.y,24)&&!LocationGeometry.blocked(2,u.x,u.y,12)&&!LocationGeometry.firstBlock(2,a.x,a.y,z.x-a.x,z.y-a.y,24)&&!LocationGeometry.firstBlock(2,a.x,a.y,u.x-a.x,u.y-a.y,12))chosen={a,z,u};}
 if(!chosen)throw Error("no genuine open street");Object.assign(b,chosen.a);Object.assign(q,chosen.z);Object.assign(p,chosen.u);
 for(let i=0;i<36;i++){spawn();let o=enemies.at(-1),angle=i*Math.PI/18;Object.assign(o,LocationGeometry.free(2,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],ends=[];GameEvents.on("boss:feast-start",v=>starts.push({boss:v.boss,prey:v.prey,at:time}));GameEvents.on("boss:feast-end",v=>ends.push({...v,at:time}));
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function tillEnd(d){for(let i=0;i<320&&b.feastState;i++){tick(d);if(LocationGeometry.blocked(2,b.x,b.y,24))throw Error("walk through wall");}}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);}
(async()=>{
 const atlas=await loadImage(path.join(root,'art/source-raster/hungry-corpse-unified-native112-atlas.png')),manifest=JSON.parse(fs.readFileSync(path.join(root,'art/source-raster/hungry-corpse-unified-native112-manifest.json'),'utf8'));
 A.equal(atlas.width,8*N);A.equal(atlas.height,12*N);A.equal(manifest.length,96);let seen=new Set(),total=0;
 const encoded=JSON.parse(fs.readFileSync(path.join(root,'src/hungry-corpse-art.js'),'utf8').split('packed=')[1].split(',cache=')[0]);
 for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let action=0;action<3;action++){
  const slot=action===0?f:action===1?6:7,idx=((phase-1)*4+d)*8+slot,cv=r(`BossArtV2.sprite("11",${phase},${d},${f},${action})`),ref=createCanvas(N,N);A.equal(cv.width,N);
  ref.getContext('2d').drawImage(atlas,slot*N,((phase-1)*4+d)*N,N,N,0,0,N,N);
  const a=px(cv),b=px(ref);let cov=0,solid=0,delta=0,foot=0;
  for(let i=0;i<a.length;i+=4){A.equal(a[i+3],b[i+3]);if(a[i+3]>16){cov++;foot=Math.max(foot,Math.floor(i/4/N)+1);}if(a[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(a[i+k]-b[i+k]));}
  A(delta<=2&&cov>1600&&solid/cov>.80&&foot>=104&&foot<=106,JSON.stringify({phase,d,f,action,cov,ratio:solid/cov,foot,delta}));
  A.equal(sha(zlib.inflateSync(Buffer.from(encoded[idx],'base64'))),manifest[idx].rawSpanSHA256);
  seen.add(hash(cv));total++;A(r('HungryCorpseArt.cacheSize()<=48'));
 }
 A.equal(seen.size,96);A.notEqual(hash(r('BossArtV2.sprite("11",2,0,0,0)')),hash(s('BossArtV2.sprite("11",2,0,0,0)')));
 A.equal(r('BossArtV2.labelHeight({big:true,type:11})'),s('BossArtV2.labelHeight({big:true,type:11})'));
 console.log('PASS',total,'actual runtime states, all 96 independently authored cells with exact lossless span SHA/source alpha, same ground anchor and world size, bounded LRU');
 const kept=['0','1','2','3','4','5','6','7','8','9','10','12','13','21','22','25','26','29','30','33','34','37','38','judge','forest','cave','village','swamp','fortress','cathedral','necropolis','abyss'];let parity=0;
 for(const id of kept)for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let action=0;action<3;action++){
  const call=`BossArtV2.sprite("${id}",${phase},${d},0,${action})`;A.equal(hash(r(call)),hash(s(call)),id);parity++;}
 // Shared Swamp Trapper art remains exact across all old motion/action slots.
 for(let phase=1;phase<=3;phase++)for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let action=0;action<3;action++){const call=`BossArtV2.sprite("22",${phase},${d},${f},${action})`;A.equal(hash(r(call)),hash(s(call)));parity++;}
 console.log('PASS all other known active/dormant/optional bosses',parity,'native states exact including full shared Trapper atlas');
 const state='JSON.stringify({p:[p.x,p.y,p.hp,p.inv,p.damage,p.xp],kills,gold,gems:gems.length,b:[b.x,b.y,b.hp,b.phase,b.feastState,b.attackAnim,b.specialActive,b.warn,b.dead,b.damage,b.speed],prey:[q.x,q.y,q.dead,q.hp],enemies:enemies.map(e=>[e.type,e.x,e.y,e.hp,e.dead,e.attackAnim,e.warn]),starts:starts.length,ends:ends.map(e=>[e.result,e.heal,e.at])})';
 for(const hz of [22,60]){
  const trails=[];
  for(const src of [BASE,root]){
   const game=load(src,[390,844]),q=game.run;setup(q);q(`trigger(1/${hz})`);A(q('b.phase===2&&b.feastState==="warn"&&starts.length===1&&enemies.length>=36'));const history=[];
   for(let i=0;i<hz*5;i++){q(`tick(1/${hz})`);if(i%4===0)q('render()');history.push(q(state));}
   A(q('ends.length===1&&ends[0].result==="fed"&&q.dead&&ends[0].heal<=b.max*.055+1e-8'));
   q(`hit(b,b.max*.40);tick(1/${hz});render()`);A(q('b.phase===3'));history.push(q(state));
   const snapshot=JSON.parse(q('JSON.stringify(BossArtV2.deathSnapshot(b))'));A.equal(snapshot.size,96);A.equal(snapshot.phase,3);
   q('var deadBody={...b,bossVisual:BossArtV2.deathSnapshot(b)};var oldBody=JSON.stringify(deadBody);BossArtV2.death(deadBody,0,100,100);BossArtV2.death(deadBody,.45,100,100);BossArtV2.death(deadBody,.85,100,100);');A.equal(q('JSON.stringify(deadBody)'),q('oldBody'));trails.push(history);
  }
  A.deepEqual(trails[0],trails[1]);console.log('PASS',hz,'Hz actual native feast, 36 mob crowd, feed, same state/rewards, phase III and death visual no entity mutation');
 }
 const cv=createCanvas(1250,430),g=cv.getContext('2d');g.fillStyle='#26232b';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#ead8bf';g.font='bold 22px sans-serif';g.fillText('Несытый мертвец · оригинальный GRIMBORN / нативный размер 96',20,31);
 g.font='13px sans-serif';g.fillText('Фазы I, II, III: исходник против обновлённого тела; размер одинаков. Эталоны первых карт и новый обычный упырь слева.',20,52);
 const refs=[['Костяной маршал',r('BossArtV2.sprite("0",2,0,0,0)'),96],['Каменный тролль',r('BossArtV2.sprite("8",2,0,0,0)'),96],['Обычный упырь',r('MobArtV2.sprite(11,0,0,0)'),r('MobArtV2.displaySize(11)')]];
 for(let i=0;i<refs.length;i++){const [name,img,z]=refs[i],x=70+i*145;g.drawImage(img,x-z/2,115,z,z);g.font='11px sans-serif';g.textAlign='center';g.fillText(name,x,222);}
 for(let phase=1;phase<=3;phase++)for(let d=0;d<2;d++){const x=470+(phase-1)*260+d*105,z=96;g.textAlign='center';g.font='12px sans-serif';g.fillText(['I','II','III'][phase-1]+(d?' · бок':' · фронт'),x,84);
  const prev=s(`BossArtV2.sprite("11",${phase},${d},0,0)`),next=r(`BossArtV2.sprite("11",${phase},${d},0,0)`);g.drawImage(prev,x-z/2,95,z,z);g.drawImage(next,x-z/2,225,z,z);
  if(d===0){const warn=r(`BossArtV2.sprite("11",${phase},0,0,1)`),act=r(`BossArtV2.sprite("11",${phase},0,0,2)`);g.drawImage(warn,x-z/2,328,z,z);g.drawImage(act,x+105-z/2,328,z,z);}
 }
 g.textAlign='left';g.fillText('До',410,110);g.fillText('После',410,240);g.fillText('Замах / атака',410,344);fs.writeFileSync(out+'-comparison.png',cv.toBuffer('image/png'));
 for(const [w,h] of [[390,844],[844,390]]){const board=createCanvas(w*2,(h+26)*3),ctx=board.getContext('2d');
 for(const [col,src] of [[0,BASE],[1,root]]){const game=load(src,[w,h]),q=game.run;setup(q);
  for(let row=0;row<3;row++){q('render()');ctx.fillStyle='#211e24';ctx.fillRect(col*w,row*(h+26),w,h+26);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(`${col?'NEW native':'OLD native'} · ${['first hunt','real prey marked phase II','phase III after feast'][row]}`,col*w+8,row*(h+26)+19);ctx.drawImage(game.nativeGame,col*w,row*(h+26)+26,w,h);if(row===0){q('trigger(1/60)');A(q('b.feastState==="warn"'));}else if(row===1){q('tillEnd(1/60);hit(b,b.max*.40);tick(1/60)');A(q('b.phase===3'));}}
 }fs.writeFileSync(out+`-${w}x${h}.png`,board.toBuffer('image/png'));}
})().catch(e=>{console.error(e);process.exit(1)});
