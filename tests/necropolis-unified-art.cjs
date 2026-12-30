const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||'dcadffe',out=process.argv[3]||'/tmp/necropolis-unified';
const BASE='qa-necropolis-baseline',changed=new Set(['src/sarcophagus-guard-art.js','src/tomb-priest-art.js','src/late-species-art-data.js']);
const cache=new Map();
function readQA(dir,f){if(dir===BASE&&changed.has(f)){if(!cache.has(f))cache.set(f,cp.execFileSync('git',['-C',root,'show',before+':'+f],{encoding:'utf8',maxBuffer:24e6}));return cache.get(f);}return fs.readFileSync(path.join(root,f),'utf8');}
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
const models=[33,34,35,36,51,52],names=['Саркофажный страж','Костяная колесница','Погребальный скарабей','Жрец гробницы','Костяной заслонщик','Песочный часовщик'];
const main=load(root,[390,844]),old=load(BASE,[390,844]),r=main.run,s=old.run;
function body(q,id,d=0,f=0,action=0){return q(id>=45?`LateSpeciesArt.sprite(${id},${d},${f})`:`MobArtV2.sprite(${id},${d},${f},${action})`);}
function size(q,id){return q(id>=45?`LateSpeciesArt.size(${id})`:`MobArtV2.displaySize(${id})`);}
function spawnSetup(q){q(`main();hero=2;map=6;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});if(state==='intro')skipRunIntroduction();gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.inv=1e9;p.speed=70;p.x=p.y=0;time=600;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;
 var targets=[];for(const [i,t] of ${JSON.stringify(models)}.entries()){spawn(false,t);var e=enemies.at(-1),angle=i*Math.PI/3;Object.assign(e,LocationGeometry.free(map,Math.cos(angle)*78,Math.sin(angle)*78,11));e.nightCD=.01;e.lateCD=0;targets.push(e);}
 for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,Math.cos(a)*280,Math.sin(a)*280,12));e.nightCD=999;e.lateCD=999;}
 var warnings={},actions={},traces={};GameEvents.on('enemy:attack',e=>{if(targets.includes(e)){warnings[e.type]=(warnings[e.type]||0)+(e.attackKind?.endsWith('-warn')?1:0);actions[e.type]=(actions[e.type]||0)+(!e.attackKind?.endsWith('-warn')?1:0);}});`);
}
(async()=>{
 let total=0;
 for(const id of [33,36,51,52]){
  const late=id>=50,N=late?128:112,source=await loadImage(path.join(root,'art/source-raster',late?`late${id}-atlas.png`:`nec${id}-unified-native112-atlas.png`)),seen=new Set();
  for(let d=0;d<4;d++)for(let f=0;f<(late?4:6);f++)for(let act=0;act<(late?1:3);act++){
   const cv=body(r,id,d,f,act),slot=late?f*4+d:r(`${id===33?'SarcophagusGuardArt':'TombPriestArt'}.slot(${d},${f},${act})`),cols=late?4:8,ref=createCanvas(N,N);
   A.equal(cv.width,N);ref.getContext('2d').drawImage(source,slot%cols*N,Math.floor(slot/cols)*N,N,N,0,0,N,N);
   const p=px(cv),b=px(ref);let cov=0,solid=0,delta=0,foot=0;
   for(let i=0;i<p.length;i+=4){A.equal(p[i+3],b[i+3]);if(p[i+3]>16){cov++;foot=Math.max(foot,Math.floor(i/4/N)+1);}if(p[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(p[i+k]-b[i+k]));}
   A(delta<=2&&cov>1500&&solid/cov>.80&&(late?foot>=N-8&&foot<=N-5:foot>=101&&foot<=104),JSON.stringify({id,d,f,act,cov,ratio:solid/cov,foot,delta}));seen.add(hash(cv));total++;
  }
  A.equal(seen.size,late?16:32);A.notEqual(hash(body(r,id)),hash(body(s,id)));A.equal(size(r,id),size(s,id));console.log('PASS',id,seen.size,'native source cells, correct action slot, actual alpha, no size change');
 }
 const kept=[0,1,2,3,5,6,8,9,13,14,15,16,17,18,20,34,35,45,46,47,48,49,50,53,54,510];let parity=0;
 for(const id of kept){let late=id>=45;for(let d=0;d<(id===510?1:4);d++)for(let f=0;f<(id===510?1:late?4:6);f++)for(let act=0;act<(late?1:3);act++){A.equal(hash(body(r,id,d,f,act)),hash(body(s,id,d,f,act)),`unchanged ${id}/${d}/${f}/${act}`);parity++;}}
 console.log('PASS',total,'runtime states; retained 34/35 and every tested anchor/other late cell =',parity,'exact');
 for(const hz of [22,60]){
  const trails=[];
  for(const src of [BASE,root]){
   const a=load(src,[390,844]),q=a.run;spawnSetup(q);const rows=[];
   for(let i=0;i<hz*5;i++){q(`time+=1/${hz};anim=time;mx=Math.sin(time*1.7);my=Math.cos(time*1.7);keys={};updatePlayer(1/${hz});updateEnemies(1/${hz});`);if(i%6===0)q('render()');
    rows.push(q('JSON.stringify({p:[p.x,p.y,p.hp,p.inv,p.damage,p.xp],kills,gold,enemies, warnings,actions,geometry:LocationGeometry.query(map,p.x-300,p.y-300,p.x+300,p.y+300,false)})'));
   }
   const result=q('JSON.stringify({warnings,actions,active:enemies.filter(e=>!e.dead).length})');console.log(hz,src===BASE?'legacy':'new',result);A(q('enemies.length>=36'));const events=JSON.parse(result);for(const id of models)A(events.warnings[id]>=1&&events.actions[id]>=1,`actual warning and release for ${id} at ${hz}Hz`);trails.push(rows);
  }
  A.deepEqual(trails[0],trails[1]);console.log('PASS',hz,'Hz native movement/crowd all six with exact gameplay state and same render interactions');
 }
 const board=createCanvas(1200,560),g=board.getContext('2d');g.fillStyle='#252329';g.fillRect(0,0,1200,560);g.fillStyle='#e7d8bd';g.font='bold 22px sans-serif';g.fillText('Некрополь · единая стилистика GRIMBORN',20,30);g.font='13px sans-serif';g.fillText('Игровой масштаб 1:1, затем детали в одинаковом увеличении. Колесница и скарабей сохранены.',20,53);
 for(const [j,id] of [0,15].entries()){const cv=body(r,id),z=size(r,id),x=90+j*144;g.drawImage(cv,x-z/2,80,z,z);g.drawImage(cv,x-z*1.4,253,z*2.8,z*2.8);g.fillStyle='#e9ddc9';g.textAlign='center';g.fillText(j?'Пещера · Паук':'Лес · Костяк',x,220);}
 for(const [j,id] of models.entries()){const z=size(r,id),x=380+j*140,prev=body(s,id),next=body(r,id);g.fillStyle='#e9ddc9';g.textAlign='center';g.font='11px sans-serif';g.fillText(names[j],x,220);g.drawImage(prev,x-z/2,80,z,z);g.drawImage(next,x-z/2,145,z,z);g.drawImage(prev,x-z*1.4,240,z*2.8,z*2.8);g.drawImage(next,x-z*1.4,398,z*2.8,z*2.8);}
 g.textAlign='left';for(const [label,y] of [['До',90],['После',155],['До',252],['После',410]])g.fillText(label,15,y);
 fs.writeFileSync(out+'-comparison.png',board.toBuffer('image/png'));
 for(const [w,h] of [[390,844],[844,390]]){const cv=createCanvas(w*2,(h+26)*2),ctx=cv.getContext('2d');for(const [col,source] of [[0,BASE],[1,root]]){const app=load(source,[w,h]),q=app.run;spawnSetup(q);
  for(let row=0;row<2;row++){q('render()');ctx.fillStyle='#211e24';ctx.fillRect(col*w,row*(h+26),w,h+26);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(`${col?'NEW native':'OLD native'} · ${row?'ordinary active attack':'all six native mob bodies'}`,col*w+8,row*(h+26)+19);ctx.drawImage(app.nativeGame,col*w,row*(h+26)+26,w,h);if(!row)q('for(let i=0;i<45;i++){time+=1/60;anim=time;updateEnemies(1/60);}');}
 }fs.writeFileSync(out+`-${w}x${h}.png`,cv.toBuffer('image/png'));}
})().catch(e=>{console.error(e);process.exit(1)});
