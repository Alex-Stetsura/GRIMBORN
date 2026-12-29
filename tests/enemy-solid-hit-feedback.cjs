/* A hit never erases a solid enemy's body. Genuine spectral modes are unchanged.
 * Actual spawned enemies, accepted combat hit, native full scene draw, exact state. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline,'exact baseline source required');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(1024,768);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),old=load(baseline,[1024,768]),a=load(root,[1024,768]);
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(px(cv)).digest('hex');
function capture(app){
 const g=app.nativeGame.getContext('2d'),draw=g.drawImage.bind(g),fillText=g.fillText.bind(g),fillRect=g.fillRect.bind(g),b=[],texts=[],rects=[];let active=false;
 g.drawImage=function(s,...args){if(active&&s?.getContext&&args.length===4&&args[2]===args[3]&&args[2]>=39&&args[2]<=137)b.push({s,alpha:g.globalAlpha,dim:args[2]});return draw(s,...args);};
 g.fillText=function(t,...args){if(active)texts.push(String(t));return fillText(t,...args);};g.fillRect=function(...args){if(active)rects.push({style:g.fillStyle,args});return fillRect(...args);};
 return ()=>{b.length=texts.length=rects.length=0;active=true;app.run('render()');active=false;
  const sprite=app.run(`(()=>{const q=BossArtV2.deathSnapshot(qaE);if(q)return BossArtV2.spriteForSnapshot(q);const m=MobArtV2.deathSnapshot(qaE);return MobArtV2.sprite(qaE.type,m.dir,m.frame,m.action)})()`);
  const body=b.find(v=>v.s===sprite);assert(body,'actual canonical body drawn, not unrelated effect');return {body:{alpha:body.alpha,dim:body.dim,sprite:hash(sprite)},texts:texts.slice(),rects:rects.slice(),frame:hash(app.nativeGame)};
 };
}
const before=capture(old),after=capture(a);
for(const app of [old,a])app.run(`let qaE,impacts=[];GameEvents.on("weapon:impact",e=>impacts.push({...e}));function fresh(k,mapId,type){main();hero=0;map=mapId;level=0;start();gameSettings.graphics="high";gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();p.need=1e9;p.x=p.y=0;p.cool=999;p.crit=0;mx=my=0;keys={};spawnCD=nextBoss=9999;enemies=[];time=150;qaE=null;
 if(k==="guardian"){spawnFinalGuardian();qaE=guardianRun.enemy;}
 else if(k==="morbius"){startMorbiusEncounter();qaE=enemies.find(e=>e.morbiusBoss);}
 else if(k==="boss"){for(let i=0;i<20;i++){spawn(true);qaE=enemies.find(e=>e.big&&e.type===type);if(qaE)break;enemies=[];}}
 else if(mapId>0&&type>=13){spawn(false,type);qaE=enemies[0];}
 else{for(let i=0;i<200;i++){spawn(false);qaE=enemies.find(e=>e.type===type);if(qaE)break;enemies=[];}}
 if(!qaE)throw Error("actual enemy missing "+k+"/"+mapId+"/"+type);qaE.x=65;qaE.y=0;enemies=[qaE];impacts.length=0;
 if(k==="phased")qaE.ghostPhase=.2;
 }function snap(){return JSON.stringify({enemy:qaE,player:p,impacts,fx,time,state,shots,enemyShots});}`);
const rows=[['mob',0,0],['mob',0,1],['phased',0,1],['mob',0,2],['mob',0,3],['mob',0,5],['mob',0,6],['mob',1,13],['mob',1,14],['mob',1,15],['mob',3,21],['mob',4,26],['mob',5,30],['mob',6,34],['mob',7,38],['boss',0,0],['boss',0,1],['boss',0,2],['boss',0,3],['boss',0,5],['boss',0,6],...Array.from({length:8},(_,m)=>['guardian',m,0]),['morbius',0,7]];
const out=createCanvas(1280,738),cg=out.getContext('2d');cg.fillStyle='#17171c';cg.fillRect(0,0,1280,738);cg.fillStyle='#ffe2af';cg.font='bold 20px sans-serif';cg.fillText('Native actual accepted hits · body remains solid',16,26);
let solids=0,spectral=0,steps=0,feedback=0;
for(const [k,map,type] of rows){
 for(const app of [old,a]){app.resetSeed();app.run(`fresh("${k}",${map},${type})`);}
 const same=()=>{assert.equal(old.run('snap()'),a.run('snap()'),'authoritative state '+[k,map,type]);steps++;};
 same();const firstOld=before(),firstNew=after();assert.equal(firstOld.frame,firstNew.frame,'no-hit full frame unchanged '+[k,map,type]);assert.deepEqual(firstOld.body,firstNew.body);
 const hp=a.run('qaE.hp');for(const app of [old,a])app.run('hit(qaE,5,"normal")');same();
 const bo=before(),bn=after();assert.equal(bo.body.sprite,bn.body.sprite,'exact original sprite and pose');
 if(k==='phased'){assert(a.run('qaE.hp')===hp&&a.run('impacts.length===0'));assert.equal(bo.frame,bn.frame);assert.deepEqual(bo.body,bn.body);spectral++;}
 else{
  assert(a.run('qaE.hp')<hp&&a.run('qaE.hit===.1&&impacts.length===1'));
  assert(bo.texts.includes('5')&&bn.texts.includes('5'),'existing actual damage feedback visible');
  if(type===1){assert.equal(bo.frame,bn.frame,'spectral ghost hit exact');assert.deepEqual(bo.body,bn.body);spectral++;}
  else{assert(bo.body.alpha<.81&&bn.body.alpha===1,'solid hit body fully opaque '+[k,map,type]);solids++;if(k!=='morbius'){assert(bn.rects.some(v=>v.style==='#ffcfaa'),'existing health bar hit highlight');feedback++;}}
 }
 if((k==='mob'&&[0,1].includes(type)&&map===0||k==='boss'&&type===0||k==='guardian'&&map===0)&&k!=='phased'){
  const col=k==='boss'?2:k==='guardian'?3:type;const label=['Regular skeleton','Ordinary ghost','Recurring boss','Final guardian'][col];cg.font='bold 14px sans-serif';cg.fillStyle='#ffe2af';cg.fillText(label,col*320+8,54);
  for(const [row,app] of [[0,old],[1,a]]){const c=app.nativeGame,sc=c.width/app.run('W'),x=app.run('X(qaE.x)')*sc,y=app.run('Y(qaE.y)')*sc,span=col<2?128:270;cg.drawImage(c,Math.max(0,x-span/2),Math.max(0,y-span+12),span,span,col*320,58+row*320,320,320);}
 }
 // Let the authoritative .1 hit timer expire and verify old visuals become exactly identical again.
 for(let i=0;i<8;i++){for(const app of [old,a])app.run('time+=1/60;anim+=1/60;updateEnemies(1/60)');same();}
 assert(a.run('qaE.hit<=0'));assert.equal(before().frame,after().frame,'after hit expiry full frame exact '+[k,map,type]);
}
assert(solids>=20&&spectral===3);cg.fillStyle='#ffe2af';cg.font='bold 13px sans-serif';cg.fillText('BEFORE',4,74);cg.fillText('AFTER',4,394);if(process.argv[3])fs.writeFileSync(process.argv[3],out.toBuffer('image/png'));
console.log('PASS',solids,'real solid enemies/bosses during accepted damage; ',spectral,'genuine spectral states exact,',feedback,'visible existing HP bar hit highlights;',steps,'paired authoritative snapshots; all non-hit and expired full frames pixel exact, existing impact and damage text kept.');
