// Genuine Canvas scene comparison in both phone orientations. Baseline is
// the exact earlier checkout; no screenshot or state mutation in game files.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root),out=process.argv[3]||'/tmp/grimborn-rare-cues';fs.mkdirSync(out,{recursive:true});
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('let capture=false;', "let capture=false;const nativeGame=makeCanvas(viewport[0],viewport[1]);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?makeCanvas(80,80):el(t)").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname','makeCanvas',h+';return load;')(require,__dirname,createCanvas);
const snapshot='JSON.stringify({p,time,map,level,gold,kills,state,randomEncounter,marker:encounterEventMarker(),save,encounterPlan,encounterBuffs,encounterFlight})';
const labelOffset={chapel:95,portal:73,camp:62,wagon:62,caravan:62,well:62,relic:62,altar:62,prisoner:62,knight:49,merchant:49,smith:49,saint:49,child:35};
const pix=a=>a.nativeGame.getContext('2d').getImageData(0,0,a.nativeGame.width,a.nativeGame.height).data;
const hash=a=>crypto.createHash('sha256').update(pix(a)).digest('hex');
const pos=a=>a.run('[X(randomEncounter.x),Y(randomEncounter.y),W,H,randomEncounter.def.art]');
const results=[];
for(const dims of [[390,844],[844,390]]){
 const a=load(root,dims),b=load(before,dims),apps=[b,a],r=a.run;
 function pair(s){for(const z of apps)z.run(s);A.equal(r(snapshot),b.run(snapshot));A.equal(a.get('panel').innerHTML,b.get('panel').innerHTML);}
 for(const z of apps)z.run(`var rareTrace=[];var rareTracing=false;var rawRareEllipse=weaponEllipse,rawRareGlow=glow,rawRareLine=line,rawRareRect=rect;weaponEllipse=(...args)=>{if(rareTracing)rareTrace.push(['ellipse',...args]);return rawRareEllipse(...args);};glow=(...args)=>{if(rareTracing)rareTrace.push(['glow',...args]);return rawRareGlow(...args);};line=(...args)=>{if(rareTracing)rareTrace.push(['line',...args]);return rawRareLine(...args);};rect=(...args)=>{if(rareTracing)rareTrace.push(['rect',...args]);return rawRareRect(...args);};`);
 function trace(z,old){const [x,y]=pos(z),color=z.run('randomEncounter.def.color');let t=JSON.parse(z.run('rareTrace=[];rareTracing=true;drawRandomEncounter();rareTracing=false;JSON.stringify(rareTrace)'));
  if(old){const i=t.findIndex(q=>JSON.stringify(q)===JSON.stringify(['ellipse',x,y,23,10,color,1.5]));A(i>=0,'old universal halo trace');t.splice(i,1);A.deepEqual(t.pop(),['glow',x,y-15,25,color]);if(z.run('randomEncounter.def.art')==='tracks'){for(let i=0;i<4;i++){const xx=x-21+i*14,yy=y+i%2*8;const stamps=[['rect',xx-4,yy-3,8,6,'#84644e'],...Array.from({length:3},(_,j)=>['rect',xx-4+j*3,yy-7,2,3,color])];for(const q of stamps){const at=t.findIndex(v=>JSON.stringify(v)===JSON.stringify(q));A(at>=0,'old exact placeholder print');t.splice(at,1);}}}}else{A(!t.some(q=>JSON.stringify(q)===JSON.stringify(['ellipse',x,y,23,10,color,1.5])),'no universal halo');A(!t.some(q=>JSON.stringify(q)===JSON.stringify(['glow',x,y-15,25,color])),'no generic site glow');}return t;}
 function compare(waiting){const p=pix(b),q=pix(a),[x,y,W,H,art]=pos(b),cw=b.nativeGame.width,ch=b.nativeGame.height,sx=cw/W,sy=ch/H;A.equal(p.length,q.length);let diff=0;const yy=y-(labelOffset[art]||51);
  for(let i=0;i<p.length;i+=4){if(p[i]===q[i]&&p[i+1]===q[i+1]&&p[i+2]===q[i+2]&&p[i+3]===q[i+3])continue;diff++;const o=i>>2,px=(o%cw)/sx,py=Math.floor(o/cw)/sy;
   A((px>=x-27&&px<=x+27&&py>=y-42&&py<=y+12)||(art==="tracks"&&px>=x-28&&px<=x+29&&py>=y-9&&py<=y+14)||(waiting&&px>=x-74&&px<=x+74&&py>=yy-13&&py<=yy+6),`pixel outside halo/light/label envelope event ${art} (${px},${py}) p=(${x},${y}) waiting=${waiting}`);
  }return diff;}
 function prep(i){for(const z of apps)z.resetSeed();pair(`main();hero=2;map=0;level=0;start({cinematic:false});gameSettings.graphics='high';gameSettings.renderResolution='auto';gameSettings.lighting=true;gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=999999;p.need=p.cool=1e9;p.hp=p.max=2000;enemies=[];shots=[];fx=[];time=300;anim=.18;encounterPlan=null;randomEncounter=null;gold=30;forceRandomEncounter(${i});p.x=randomEncounter.x;p.y=randomEncounter.y+72`)}
 const boards=[];for(let j=0;j<2;j++){const cv=createCanvas(1280,260*5+56),g=cv.getContext('2d');g.fillStyle='#1b1b20';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#e7d6bc';g.font='bold 20px sans-serif';g.fillText('GRIMBORN · Редкие встречи без универсальных напольных маркеров',10,24);g.font='14px sans-serif';g.fillText(dims.join('×')+' · реальные кадры · '+'до / после · без изменения масштаба',10,44);boards.push({cv,g});}
 function tile(i,old,newer,which){const g=boards[which].g,j=i%2,row=Math.floor(i/2)%5,group=Math.floor(i/10),x=j*640,y=56+row*260; if(group!==which)return; for(const [k,z] of [[0,old],[1,newer]]){const xx=x+k*320;g.fillStyle='#e7d6bc';g.font='13px sans-serif';g.fillText((i+1)+'. '+z.run('randomEncounter.def.name')+(k?' · после':' · до'),xx+4,y+14);const [px,py,W,H]=pos(z),cv=z.nativeGame,sx=cv.width/W,sy=cv.height/H,left=Math.max(0,Math.min(cv.width-320,Math.round(px*sx)-160)),top=Math.max(0,Math.min(cv.height-240,Math.round(py*sy)-200));g.drawImage(cv,left,top,320,240,xx,y+20,320,240);}}
 for(let i=0;i<20;i++){
  prep(i); // far before discovery, still onscreen
  pair(dims[0]===390?'p.y=randomEncounter.y-181;updateRandomEncounter(.01);render()':'p.x=randomEncounter.x-160;p.y=randomEncounter.y-90;updateRandomEncounter(.01);render()');
  A(!r('randomEncounter.near'));A.equal(r('randomEncounter.phase'),'waiting');const far=compare(true);A(far>0);if([0,5,9,19].includes(i))for(const [k,z] of [["old",b],["new",a]])fs.writeFileSync(path.join(out,`${dims[0]}-${i}-far-${k}.png`),z.nativeGame.toBuffer("image/png"));A.deepEqual(trace(b,true),trace(a,false));
  // Existing one-time toast, nearby label and exact marker.
  pair('p.x=randomEncounter.x;p.y=randomEncounter.y+72;updateRandomEncounter(.01);render()');A(r('randomEncounter.near&&randomEncounter.phase==="waiting"'));const near=compare(true);A(near>0);A.deepEqual(trace(b,true),trace(a,false));tile(i,b,a,i<10?0:1);
  if([0,1,2,3,7,9,11,12,13,16,19].includes(i))for(const [k,z] of [['old',b],['new',a]])fs.writeFileSync(path.join(out,`${dims[0]}-${i}-near-${k}.png`),z.nativeGame.toBuffer('image/png'));
  // At the exact automatic interaction boundary the original offer appears.
  pair('p.x=randomEncounter.x;p.y=randomEncounter.y+28;updateRandomEncounter(.01)');A.equal(r('state'),'play');pair('p.y=randomEncounter.y+27;updateRandomEncounter(.01);render()');A.equal(r('state'),'encounter');A(a.get('panel').innerHTML.includes(r('randomEncounter.def.name')));const offer=compare(false);A(offer>0);A.deepEqual(trace(b,true),trace(a,false));
  const ans=i===5?'banish':i===16?'accept':'accept';
  for(const z of apps)z.resetSeed();
  pair(`resolveRandomEncounter(randomEncounter.id,"${ans}");`);
  let active=0,finishedExact=false,traceCount=0;
  if(r('randomEncounter.phase')==='active'){
   pair('for(let j=0;j<25;j++){time+=.1;updateRandomEncounter(.1);}p.x=randomEncounter.x;p.y=randomEncounter.y+72;render()');
   if(r('randomEncounter.phase')==='active'){active=compare(false);A(active>0);let t=trace(b,true);A.deepEqual(t,trace(a,false));traceCount=t.length;}
  }else{pair('render()');A.equal(hash(a),hash(b));finishedExact=true;}
  results.push({view:dims,i,far,near,offer,active,finishedExact,traceCount,renderStateExact:true,markerOfferExact:true});console.log(JSON.stringify(results.at(-1)));
 }
 for(let j=0;j<2;j++)fs.writeFileSync(path.join(out,`${dims[0]}-rare-near-${j+1}.png`),boards[j].cv.toBuffer('image/png'));
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
}
