const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||'chariot');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const setup=`main();hero=2;map=6;level=0;save.campaign.unlocked.fill(true);start();gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.x=p.y=0;time=360;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;spawn(false,34);var e=enemies.at(-1);Object.assign(e,LocationGeometry.free(map,-73,0,11));e.nightCD=.01;`;
(async()=>{
const a=load(root,[390,844]),r=a.run;A.equal(r('BoneChariotArt.cacheSize()'),0);const atlas=await loadImage(path.join(root,'art/source-raster/nec34-native192-atlas.png'));A.equal(atlas.width,1536);A.equal(atlas.height,768);const manifest=JSON.parse(fs.readFileSync(path.join(root,"art/source-raster/nec34-native192-manifest.json"),"utf8"));A.equal(manifest.length,32);
const old=load(before,[390,844]),all=new Set();let opaque=0,visible=0;
for(let d=0;d<4;d++){
 const walk=new Set();
 for(let f=0;f<6;f++)for(let action=0;action<3;action++){
  const cv=r(`MobArtV2.sprite(34,${d},${f},${action})`),slot=r(`BoneChariotArt.slot(${d},${f},${action})`);A.equal(cv.width,192);A.equal(cv.height,192);A(manifest[slot].scale<=1);
  const ref=createCanvas(192,192);ref.getContext('2d').drawImage(atlas,slot%8*192,Math.floor(slot/8)*192,192,192,0,0,192,192);const v=cv.getContext('2d').getImageData(0,0,192,192).data,b=ref.getContext('2d').getImageData(0,0,192,192).data;let delta=0;for(let i=0;i<v.length;i+=4){A.equal(v[i+3],b[i+3]);for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(v[i+k]-b[i+k]));}A(delta<=2);all.add(hash(cv));if(action===0)walk.add(hash(cv));
  const pix=cv.getContext('2d').getImageData(0,0,192,192).data;let foot=0;
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){const i=(y*192+x)*4;if(pix[i+3]>16){A(x>0&&x<191&&y>0&&y<191);visible++;if(pix[i+3]>=224)opaque++;foot=Math.max(foot,y+1);}else if(!pix[i+3])A.equal(pix[i]+pix[i+1]+pix[i+2],0);}
  A(foot>=172&&foot<=179);
 }
 A.equal(walk.size,5);A.notEqual(hash(r(`MobArtV2.sprite(34,${d},0,1)`)),hash(r(`MobArtV2.sprite(34,${d},0,2)`)));A.notEqual(hash(r(`MobArtV2.sprite(34,${d},0,2)`)),hash(r(`MobArtV2.sprite(34,${d},4,2)`)));
}
A.equal(all.size,32);A(opaque/visible>.85);A.equal(r('BoneChariotArt.cacheSize()'),32);A.equal(r('MobArtV2.displaySize(34)'),old.run('MobArtV2.displaySize(34)'));
for(const id of r('MobArtV2.ids').filter(i=>![34,37,38].includes(i)))A.equal(hash(r(`MobArtV2.sprite(${id},0,0,0)`)),hash(old.run(`MobArtV2.sprite(${id},0,0,0)`)),'other sprite '+id);
for(const hz of [22,60]){
 const states=[];for(const source of [before,root]){const a=load(source,[390,844]),q=a.run;q(setup);let statesOne=[],warn=0,dash=0;for(let i=0;i<hz*4;i++){q(`update(1/${hz});anim=time`);if(i%4===0)q('MobArtV2.draw(e,X(e.x),Y(e.y))');warn+=q('e.nightWarn>0')?1:0;dash+=q('e.nightDash>0')?1:0;statesOne.push(q('JSON.stringify({e,p:[p.x,p.y,p.hp,p.damage,p.xp],gold,kills,time})'));}A(warn>0&&dash>0,`${hz}Hz actual warning and dash`);states.push(statesOne);q('var bodyBefore=JSON.stringify(e);MobArtV2.drawDeath(e,0,X(e.x),Y(e.y));MobArtV2.drawDeath(e,.45,X(e.x),Y(e.y));MobArtV2.drawDeath(e,.85,X(e.x),Y(e.y));');A.equal(q('JSON.stringify(e)'),q('bodyBefore'));}A.deepEqual(states[0],states[1]);
}
for(const [w,h] of [[390,844],[844,390]]){
 const cv=createCanvas(w*2,(h+28)*2),ctx=cv.getContext('2d');
 for(const [col,source] of [[0,before],[1,root]]){const a=load(source,[w,h]),r=a.run;r(setup+'render()');A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);
  for(let row=0;row<2;row++){const x=col*w,y=row*(h+28);ctx.fillStyle='#15161b';ctx.fillRect(x,y,w,h+28);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(`${col?'NEW 192px':'OLD 112px'} / ${row?'actual committed charge':'ordinary idle'}`,x+8,y+18);ctx.drawImage(a.nativeGame,x,y+28,w,h);if(!row){r('for(let i=0;i<180&&!e.nightDash;i++)update(1/60);anim=time;render()');A(r('e.nightDash>0'));}}
 }
 fs.writeFileSync(output+`-${w}x${h}.png`,cv.toBuffer('image/png'));
}
console.log(JSON.stringify({nativeStates:72,uniqueAuthored:32,solidFraction:opaque/visible,otherMobsUnchanged:r("MobArtV2.ids.length")-3,actualHz:[22,60],worldDisplay:r("MobArtV2.displaySize(34)"),physicalIPhone:false}));
})().catch(e=>{console.error(e);process.exit(1)});
