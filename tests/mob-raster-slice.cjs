/* Painted atlas sprite tests, actual index engine and native Canvas. */
const crypto=require('node:crypto'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
const loaded={};for(const file of fs.readdirSync(path.join(root,'src/mobs-raster')))if(file.endsWith('.webp'))loaded['src/mobs-raster/'+file]=await loadImage(path.join(root,'src/mobs-raster',file));
function NativeImage(){const canvas=createCanvas(512,512);Object.defineProperty(canvas,'src',{set(value){const im=loaded[value];if(!im)return;canvas.width=im.width;canvas.height=im.height;canvas.naturalWidth=im.width;canvas.naturalHeight=im.height;canvas.getContext('2d').drawImage(im,0,0);canvas.onload();}});return canvas;}
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('document:doc,console:', 'document:doc,Image:NativeImage,console:');
const a=new Function('require','__dirname','createCanvas','NativeImage',h+';return load;')(require,__dirname,createCanvas,NativeImage)(root,[390,844]),r=a.run;
const ids=JSON.parse(r('JSON.stringify(MobArtV2.rasterLoaded())'));assert.deepEqual(ids,[0,1,2,3,4,5,6]);
for(const id of ids){const images=new Set();for(let dir=0;dir<4;dir++)for(let frame of [0,3])for(let act of [0,1,2]){const data=JSON.parse(r(`JSON.stringify((()=>{let q=MobArtV2.rasterFrame(${id},${dir},${frame},${act});return {sx:q.sx,sy:q.sy,flip:q.flip};})())`));images.add(JSON.stringify(data));}assert.equal(images.size,16);assert.equal(r(`MobArtV2.rasterFrame(${id},0,0,0,.8).sx`),[2,3,4].includes(id)?512:384);if([2,3,4].includes(id)){for(let d=0;d<4;d++){assert.equal(r(`MobArtV2.rasterFrame(${id},${d},0,2).sy`),d*128);assert.equal(r(`MobArtV2.rasterFrame(${id},${d},0,2).flip`),false);assert.equal(r(`MobArtV2.rasterFrame(${id},${d},0,0,.8).sy`),d*128);}}}
r('main();hero=0;level=0;map=0;start();map=0;p.x=350;p.y=350;enemies.length=0;spawnCD=99999;nextBoss=99999;');
for(const id of [2,3,4]){
 const im=r(`MobArtV2.rasterFrame(${id},0,0,0).im`),sig=new Set();
 const cell=createCanvas(128,128),c=cell.getContext('2d');
 for(let row=0;row<4;row++)for(let col=0;col<5;col++){c.clearRect(0,0,128,128);c.drawImage(im,col*128,row*128,128,128,0,0,128,128);const data=c.getImageData(0,0,128,128).data;let nonzero=0;for(let i=3;i<data.length;i+=4)if(data[i]>35)nonzero++;assert(nonzero>500&&nonzero<15000);sig.add(crypto.createHash('sha1').update(data).digest('hex'));}
 assert.equal(sig.size,20);
 for(let d=0;d<4;d++){const v=[[0,-1],[1,0],[0,1],[-1,0]][d];const facing=r(`(()=>{const e={type:${id},x:p.x,y:p.y,dead:false};MobArtV2.draw(e,100,100);e.x+=${v[0]};e.y+=${-v[1]};MobArtV2.draw(e,100,100);return MobArtV2.deathDirection(e);})()`);assert.equal(facing,d); }
}

for(const [i,id] of [2,3,4].entries())for(let j=0;j<2;j++)r(`enemies.push({type:${id},x:p.x+(${j}-.5)*68,y:p.y+${i}*47-70,hp:100,max:100,attackAnim:${j%3===0?.28:0},dead:false,flankLane:${j}})`);
const before=r('JSON.stringify({enemies,p})');r('render()');assert.equal(r('JSON.stringify({enemies,p})'),before);const cv=a.get('game');
const live=createCanvas(390,844);live.getContext('2d').drawImage(cv,0,0,390,844);fs.writeFileSync('/tmp/grimborn-102-forest-live.png',live.toBuffer('image/png'));
const sheet=createCanvas(975,3*410),g=sheet.getContext('2d');g.fillStyle='#24282a';g.fillRect(0,0,975,3*410);
for(const [i,id] of [2,3,4].entries()){const im=r(`MobArtV2.rasterFrame(${id},0,0,0).im`);for(let n=0;n<20;n++){const x=8+(n%5)*194,y=i*410+Math.floor(n/5)*100;g.drawImage(im,(n%5)*128,Math.floor(n/5)*128,128,128,x,y,100,100);g.drawImage(im,(n%5)*128,Math.floor(n/5)*128,128,128,x+120,y+30,39,39);}}

assert(sheet.toBuffer('image/png').length>25000);fs.writeFileSync('/tmp/grimborn-102-forest-sprites.png',sheet.toBuffer('image/png'));
console.log('PASS actual painted sprite atlas files loaded, all cardinal poses and death frames, native actual game renderer no state mutation; gameplay-scale screenshot.');

})().catch(e=>{console.error(e);process.exit(1)});
