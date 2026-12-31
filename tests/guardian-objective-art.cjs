const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||'guardian-objectives'),hudOnly=process.argv.includes('--hud-only');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const setup=(map,hz)=>`main();hero=2;map=${map};level=0;save.campaign.unlocked.fill(true);start();gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.inv=0;p.crit=0;enemies=[];time=1800;anim=time;var g=spawnFinalGuardian();var ar=GuardianArena.snapshot();var a0=NaN;for(let i=0;i<32;i++){const a=i*Math.PI/16,x=ar.x+Math.cos(a)*150,y=ar.y+Math.sin(a)*150;if(!LocationGeometry.blocked(map,ar.x,ar.y,24)&&!LocationGeometry.blocked(map,x,y,12)){a0=a;break;}}if(!Number.isFinite(a0))throw Error('fixture legal position');Object.assign(p,{x:ar.x+Math.cos(a0)*150,y:ar.y+Math.sin(a0)*150,dx:-Math.sin(a0),dy:Math.cos(a0)});Object.assign(g,{x:ar.x,y:ar.y,hp:g.max*.69,attack:999});hit(g,g.max*.03,'normal',{terrainDamage:true});updateEnemies(1/${hz});`;
const snapshot=`JSON.stringify({p:[p.x,p.y,p.hp,p.damage,p.xp],g:[g.x,g.y,g.hp,g.phase,g.warn,g.specialActive],roots:g.rootHearts,relay:g.choirRelay,gold,kills,time,targets:GuardianTransformations.targets().map(pt=>[pt.id,pt.hp]),factor:GuardianTransformations.factor(g),status:GuardianTransformations.status(),prompt:GuardianTransformations.prompt()})`;
for(const hz of [22,60])for(const map of [0,5]){
 const old=load(before,[390,844]),updated=load(root,[390,844]);const states=[];
 for(const a of [old,updated]){
  const r=a.run;r(setup(map,hz));A(r(map===0?'g.rootHearts?.points.length===2':'g.choirRelay?.points.length===2'));
  const s0=r(snapshot);for(let n=0;n<12;n++){r('GuardianTransformations.draw();GuardianTransformations.labels()');A.equal(r(snapshot),s0);}
  if(map===0)r('var target=g.rootHearts.points[0];GuardianTransformations.hitRoot(target,target.hp)');
  else r(`for(let n=0;n<${hz*14}&&g.choirRelay&&g.choirRelay.index===0;n++){time+=1/${hz};updateEnemies(1/${hz});}`);
  A(r(map===0?'g.rootHearts?.points[0].cut&&g.rootHearts.points.filter(pt=>!pt.cut).length===1':'g.choirRelay?.index===1'));
  const s1=r(snapshot);r('GuardianTransformations.draw();GuardianTransformations.labels()');A.equal(r(snapshot),s1);states.push([s0,s1]);
 }
 if(hudOnly&&map===0){for(let i=0;i<2;i++){const a=JSON.parse(states[0][i]),b=JSON.parse(states[1][i]);A.match(b.status,/НЕУЯЗВИМ · КОРНИ/);A.notEqual(a.status,b.status);delete a.status;delete b.status;A.deepEqual(a,b);}}else A.deepEqual(states[0],states[1]);
}
for(const [w,h] of [[390,844],[844,390]]){
 for(const map of [0,5]){
  const cv=createCanvas(w*2,(h+28)*2),ctx=cv.getContext('2d'),frames=[];
  for(const [col,source] of [[0,before],[1,root]]){
   const a=load(source,[w,h]),r=a.run;r(setup(map,60));if(map===5)r("Object.assign(p,LocationGeometry.free(map,65,0,12));");r('render()');A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);
   for(let row=0;row<2;row++){
    if(hudOnly){const digest=crypto.createHash('sha256').update(a.nativeGame.getContext('2d').getImageData(0,0,w,h).data).digest('hex');if(col===0)frames[row]=digest;else A.equal(digest,frames[row],'actual native root/choir art changed');}const x=col*w,y=row*(h+28);ctx.fillStyle='#15161b';ctx.fillRect(x,y,w,h+28);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(`${col?'NEW':'OLD'} / ${map===0?(row?'one heart cut':'two live hearts'):(row?'second station activated':'first choir station active')}`,x+8,y+18);ctx.drawImage(a.nativeGame,x,y+28,w,h);
    if(row===0){if(map===0)r('var target=g.rootHearts.points[0];GuardianTransformations.hitRoot(target,target.hp)');else r('for(let n=0;n<840&&g.choirRelay&&g.choirRelay.index===0;n++){time+=1/60;updateEnemies(1/60);}for(let n=0;n<150&&g.choirRelay&&g.choirRelay.index===1&&g.y>45;n++){time+=1/60;updateEnemies(1/60);}');r('anim=time;render()');}
   }
  }
  fs.writeFileSync(output+`-${map===0?'forest':'choir'}-${w}x${h}.png`,cv.toBuffer('image/png'));
 }
}
const a=load(root,[390,844]),r=a.run;r("main();start();");A.equal(r('GuardianObjectiveArt.cacheSize()'),0);
for(let i=0;i<4;i++){r(`var art${i}=GuardianObjectiveArt.sprite(${i})`);A(r(`art${i}===GuardianObjectiveArt.sprite(${i})&&art${i}.width===224&&art${i}.height===224`));}
A.equal(r('GuardianObjectiveArt.cacheSize()'),4);A.equal(r('GuardianObjectiveArt.sprite(9)'),null);
console.log('PASS actual renderer state equality baseline 4 cases × before/after × 12 renders; 8 native before/after stages × two viewport orientations; lazy cache max4, no extra simulation changes');
