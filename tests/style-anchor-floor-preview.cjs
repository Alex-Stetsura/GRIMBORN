// Genuine native canvas audit of the eight existing maps at both mobile
// orientations. Controlled high-detail views of actual terrain and landmarks.
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||'world-terrain-audit');fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const readQA=(dir,f)=>{let code=fs.readFileSync(path.join(root,f),'utf8');if(f==='terrain.js')code=code.replace(/const authored(?:Necropolis|Abyss|Cathedral|Fortress|Outdoor)=.*?;/g,m=>m.slice(0,m.indexOf('=')+1)+'false;');return code;};
const injected=h.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')").replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','readQA',injected+';return load;')(require,__dirname,readQA);
const labels=['FOREST','CAVE','VILLAGE','SWAMP','FORTRESS','CATHEDRAL','NECROPOLIS','ABYSS'];const report=[];
for(const [w,h] of [[390,844],[844,390]]){
 const a=load(root,[w,h]),r=a.run,cols=w>h?2:4,rows=8/cols,board=createCanvas(cols*w,rows*(h+25)),g=board.getContext('2d');
 for(let m=0;m<8;m++){
  a.resetSeed();r(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.shake=false;gameSettings.particles=false;gameSettings.lighting=true;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;time=400;anim=400;enemies=[];var qaAnchor=LocationGeometry.query(map,0,0,800,800,false).find(o=>o.kind===({0:'tree',1:'stalagmite',2:'plagueHouse',3:'bogMonolith',4:'fortTower',5:'cathedralPillar',6:'sarcophagus',7:'abyssColumn'})[map])||LocationGeometry.query(map,0,0,800,800,false)[0];var qaPoint=LocationGeometry.free(map,qaAnchor.x+qaAnchor.w*.5,qaAnchor.y+qaAnchor.h+28,12);Object.assign(p,qaPoint);render()`);
  A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);const x=m%cols*w,y=Math.floor(m/cols)*(h+25);
  g.fillStyle='#14171c';g.fillRect(x,y,w,25);g.fillStyle='#e7d4ab';g.font='bold 14px sans-serif';g.fillText((m+1)+' / '+labels[m],x+10,y+17);g.drawImage(a.nativeGame,x,y+25,w,h);
  fs.writeFileSync(path.join(out,'map-'+m+'-'+w+'.png'),a.nativeGame.toBuffer('image/png'));
  report.push(JSON.parse(r('JSON.stringify({map,view:[W,H],backing:[canvas.width,canvas.height],anchor:qaAnchor.kind,position:[p.x,p.y],geometry:LocationGeometry.query(map,p.x-300,p.y-300,p.x+300,p.y+300,false).map(o=>({kind:o.kind,x:o.x,y:o.y,w:o.w,h:o.h,solid:o.solid}))})')));
 }
 fs.writeFileSync(path.join(out,'all-maps-'+w+'.png'),board.toBuffer('image/png'));
}
console.log(JSON.stringify(report,null,2));
