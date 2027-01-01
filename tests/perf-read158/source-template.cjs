const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'.');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,').replace('innerWidth:viewport[0],innerHeight:viewport[1],','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2],');
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'));

const crypto=require('crypto');const baseline=path.resolve(process.argv[4]);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const rows=[];
for(const [w,h] of [[390,844],[844,390]])for(const dpr of [2,3]){
 const old=load(baseline,[w,h,dpr]),cur=load(root,[w,h,dpr]);
 for(const map of [0,1])for(const res of ['auto','sharp']){
  for(const a of [old,cur]){a.resetSeed();a.run('main();hero=2;map='+map+';save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics="high";gameSettings.renderResolution="'+res+'";resetArtDensity();p.need=p.cool=1e9;spawnCD=nextBoss=9999;time=600;anim=600;enemies=[];for(let i=0;i<8;i++){spawn();const e=enemies.at(-1),q=i*Math.PI/4;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(q)*70,p.y+Math.sin(q)*70,12));}');}
  const a=cur,ctx=a.nativeGame.getContext('2d'),orig=ctx.drawImage.bind(ctx),draws=[];
  ctx.drawImage=function(s,...d){if(d.length===4&&d[2]>=30&&d[2]<=50&&Math.abs(d[3]-d[2])<.001&&s?.width>=80)draws.push({source:[s.width,s.height],display:d[2],smoothing:ctx.imageSmoothingEnabled});return orig(s,...d)};
  for(const a of [old,cur])a.run('render()');
  assert.equal(hash(old.nativeGame),hash(cur.nativeGame),'TEST.156 vs .157 exact high canvas');
  assert(draws.some(d=>d.source[0]===160&&d.display===36&&d.smoothing),'authored smoothing hero');
  assert(draws.filter(d=>d.display>=39).every(d=>d.smoothing),'ordinary mob smoothing');
  rows.push({viewport:[w,h],dpr,map,res,draws,nativePixelExact:true});
  ctx.drawImage=orig;
 }
}
fs.writeFileSync(path.join(out,'source-draws.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify({scenes:rows.length,actorDraws:rows.reduce((s,r)=>s+r.draws.length,0),sizes:[...new Set(rows.flatMap(r=>r.draws.map(d=>d.source.join('x'))))],allPixelExact:true}));
