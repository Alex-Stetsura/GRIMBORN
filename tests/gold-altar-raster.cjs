const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||'gold-altar');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
for(const [w,h] of [[390,844],[844,390]]){
 const cv=createCanvas(w*2,(h+28)*2),ctx=cv.getContext('2d');
 for(const [idx,source,owned,near,label] of [[0,before,false,true,'OLD / no map'],[1,root,false,true,'NEW / no map, natural find'],[2,root,false,false,'NEW / no map, no hint'],[3,root,true,false,'NEW / map purchased, trail marker']]){
  const a=load(source,[w,h]),r=a.run;
  r(`main();hero=2;map=0;level=0;save.mapChart=${owned};start();gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.crit=0;p.x=p.y=0;enemies=[];spawnCD=nextBoss=9999;time=360;anim=360;mx=my=0;Math.random=()=>.37;altar={x:${near?40:1400},y:${near?-60:-650},used:false};render()`);
  A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);
  const x=idx%2*w,y=Math.floor(idx/2)*(h+28);ctx.fillStyle='#15161b';ctx.fillRect(x,y,w,h+28);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(label,x+8,y+18);ctx.drawImage(a.nativeGame,x,y+28,w,h);
 }
 fs.writeFileSync(output+'-'+w+'x'+h+'.png',cv.toBuffer('image/png'));
}
const a=load(root,[390,844]),r=a.run;r("main();start();var sprite=GoldAltarArt.sprite();");A(r("sprite===GoldAltarArt.sprite()&&sprite.width===203&&sprite.height===256"));
console.log('PASS actual native high-detail renderer, old/new, hidden/owned maps, both orientations; one cached sprite');
