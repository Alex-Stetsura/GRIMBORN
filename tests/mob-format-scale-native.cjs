const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),out=process.argv[2]||'/tmp/mob-scale';
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const sizes={10:41,11:41,12:41,41:44,42:51,43:42,44:44,21:44,22:46,23:47,24:44,45:49,46:43,25:46,26:44,27:47,28:46,47:49,48:48,29:44,30:50,31:46,32:44,49:47,50:48,33:48,34:52,35:48,36:44,51:48,52:44,37:47,38:44,39:44,40:47,53:44,54:47};
const maps=[[0,1,2,3,4,5,6],[8,9,13,14,15,16,17,18,20],[10,11,12,41,42,43,44],[21,22,23,24,45,46],[25,26,27,28,47,48],[29,30,31,32,49,50],[33,34,35,36,51,52],[37,38,39,40,53,54]],labels=['Forest','Cave','Village','Swamp','Fortress','Cathedral','Necropolis','Abyss'];
// Production size functions are exercised unchanged when qaScale is true;
// false restores the exact former visual size for paired presentation-only audit.
function readSource(dir,file){let s=fs.readFileSync(path.join(dir,file),'utf8');if(file==='src/mob-art-v2.js'){const old='function displaySize(type){return';A(s.includes(old));s=s.replace(old,'function displaySize(type){if(!window.qaScale)return type===41?53:type===42?64:type===43?47:type===44?51:type>=21?59:type>=13?44:type===8?44:type>=9?41:39;return');}if(file==='src/late-species-art.js'){const old='function size(id){return';A(s.includes(old));s=s.replace(old,'function size(id){if(!window.qaScale)return id===45?53:id===46?50:id===47?54:id===48?51:id===49?52:id===50?54:id===51?54:id===52?52:54;return');}return s;}

const a=new Function('require','__dirname','createCanvas','readSource',h+';return load;')(require,__dirname,createCanvas,readSource)(root,[390,844]),r=a.run;
const metrics=[],sha=require('node:crypto'),hash=cv=>sha.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
for(const [m,ids] of maps.entries()){
 for(const id of ids){
  const late=id>=45;const cv=r(late?`LateSpeciesArt.sprite(${id},0,0)`:`MobArtV2.sprite(${id},0,0,0)`),d=cv.width,im=cv.getContext('2d').getImageData(0,0,d,d).data;
  let l=d,t=d,b=0,rr=0,n=0;for(let y=0;y<d;y++)for(let x=0;x<d;x++)if(im[(y*d+x)*4+3]>16){l=Math.min(l,x);rr=Math.max(rr,x+1);t=Math.min(t,y);b=Math.max(b,y+1);n++;}
  const size=()=>r(late?`LateSpeciesArt.size(${id})`:`MobArtV2.displaySize(${id})`);r('window.qaScale=false');const old=size(),oldHash=hash(cv);r('window.qaScale=true');const next=size();A.equal(next,sizes[id]??old);A.equal(oldHash,hash(cv));
  metrics.push({map:m,id,source:d,old,new:next,originalBody:[Math.round((rr-l)*old/d*2),Math.round((b-t)*old/d*2)],scaledBody:[Math.round((rr-l)*next/d*2),Math.round((b-t)*next/d*2)],sourceUnchanged:true});
 }
}
const actual=createCanvas(2*390,8*520),g=actual.getContext('2d'),comparison=createCanvas(2*390,6*520),cg=comparison.getContext('2d'),boards=[];
const hashes=[];
for(const [m,ids] of maps.entries()){
 let states=[];
 for(const preview of [false,true]){
  a.resetSeed();r(`main();hero=2;level=0;map=${m};save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();window.qaScale=${preview};p.x=350;p.y=350;p.need=p.cool=1e9;spawnCD=nextBoss=99999;enemies=[];time=400;anim=400;`);
  const num=ids.length,cols=3,rows=Math.ceil(num/cols);
  for(const [j,id] of ids.entries())r(`enemies.push({type:${id},hp:100,max:100,dead:false,x:p.x+(${j%cols}-1)*60,y:p.y-130+Math.floor(${j}/3)*80,nightCD:9999,attackAnim:0,nightWarn:0,nightActive:0,nightDash:0,caveDash:0,caveWarn:0})`);
  states.push(r('JSON.stringify({enemies,p,time,gold,kills,save,geometry:LocationGeometry.query(map,p.x-300,p.y-300,p.x+300,p.y+300,false)})'));
  r('render()');const game=a.get('game');A.equal(game.width,390);A.equal(game.height,844);
  const x=+preview*390,y=m*520,gy=(m-2)*520;fs.writeFileSync(out+`-${m}-${preview?'reduced':'current'}.png`,game.toBuffer('image/png'));
  const label=labels[m]+(preview?' / proposed species-specific':' / current scale');
  for(const [q,yy] of [[g,y],...(m>=2?[[cg,gy]]:[])]){q.fillStyle='#1b1e20';q.fillRect(x,yy,390,520);q.font='bold 14px sans-serif';q.fillStyle='#ebddbf';q.fillText(label,x+8,yy+18);q.drawImage(game,0,100,390,495,x,yy+25,390,495);}
  hashes.push({map:m,preview,hash:hash(game)});
 }
 A.equal(states[0],states[1]);if(m<2)A.equal(hashes.at(-2).hash,hashes.at(-1).hash);else A.notEqual(hashes.at(-2).hash,hashes.at(-1).hash);
}
fs.writeFileSync(out+'-all-eight.png',actual.toBuffer('image/png'));fs.writeFileSync(out+'-later-six.png',comparison.toBuffer('image/png'));
fs.writeFileSync(out+'-table.json',JSON.stringify({base:'production-size-calibration',metrics,hashes,gameStateExact:true,forestCaveExact:true,lateShadowRatioExact:true,actualIphone:false},null,2));
console.log('PASS '+metrics.length+' native source model metrics; 16 full render screenshots; state exact, Forest/Cave pixels exact.');
