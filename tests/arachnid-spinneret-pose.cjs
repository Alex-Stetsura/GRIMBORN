/* Native actual runtime raster and real attack event audit. No simulation edits. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]&&path.resolve(process.argv[2]);assert(baseline,'Pass exact published .52 checkout');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const harness=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(600,600);").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const load=new Function('require','__dirname',harness+';return load;')(require,__dirname),old=load(baseline),now=load(root);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const sprite=(app,f,d,k,attack)=>app.run(`ArchanitArt.sprite(${f},${d},${k},${attack})`);
function bounds(cv){const px=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let minx=112,miny=112,maxx=-1,maxy=-1,count=0;for(let i=0;i<px.length;i+=4)if(px[i+3]){const x=i/4%112,y=Math.floor(i/448);minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);count++;}return {minx,miny,maxx,maxy,count};}
// Read raw RGBA PNG pixels, not browser-decoder premultiplied colors.
function pngRGBA(file){const data=fs.readFileSync(file),chunks=[];let i=8,w,h;while(i<data.length){const n=data.readUInt32BE(i),type=data.toString('ascii',i+4,i+8),b=data.subarray(i+8,i+8+n);i+=n+12;if(type==='IHDR'){w=b.readUInt32BE(0);h=b.readUInt32BE(4);assert(b[8]===8&&b[9]===6&&b[12]===0);}else if(type==='IDAT')chunks.push(b);}const z=require('zlib').inflateSync(Buffer.concat(chunks)),stride=w*4,out=Buffer.alloc(stride*h);const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c};let o=0;for(let y=0;y<h;y++){const f=z[o++];for(let x=0;x<stride;x++){const a=x>=4?out[y*stride+x-4]:0,b=y?out[(y-1)*stride+x]:0,c=y&&x>=4?out[(y-1)*stride+x-4]:0;out[y*stride+x]=(z[o++]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}}return {w,h,out};}
function rgbaCell(atlas,d,f){const out=new Uint8ClampedArray(112*112*4);for(let y=0;y<112;y++)out.set(atlas.out.subarray(((f*112+y)*atlas.w+d*112)*4,((f*112+y)*atlas.w+d*112+112)*4),y*112*4);return out;}
(async()=>{
const atlas=pngRGBA(path.join(root,'art/source-raster/arachnid-web-spinneret-atlas.png'));assert.equal(atlas.w,448);assert.equal(atlas.h,224);const packed=JSON.parse(fs.readFileSync(path.join(root,'graphics.js'),'utf8').match(/const WEB_DATA=(\[.*?\]);/)[1]);
let equal=0,changed=0;const webHashes=new Set();
for(let f=0;f<4;f++)for(let d=0;d<4;d++)for(let k=0;k<6;k++)for(let attack=-1;attack<=4;attack++){
 const a=sprite(old,f,d,k,attack),b=sprite(now,f,d,k,attack);
 if(f>=2&&attack===4){
  assert.notEqual(hash(a),hash(b),'dedicated new release raster');assert.notEqual(hash(b),hash(sprite(now,f,d,k,1)),'web differs from actual claw');
  const raw=rgbaCell(atlas,d,f-2),[pal,seq]=packed[(f-2)*4+d].map(v=>Buffer.from(v,'base64')),decoded=[];for(let i=0;i<seq.length;){const n=seq[i++];if(n>=128){const v=seq[i++];for(let j=0;j<n-127;j++)decoded.push(...pal.subarray(v*4,v*4+4));}else for(let j=0;j<=n;j++){const v=seq[i++];decoded.push(...pal.subarray(v*4,v*4+4));}}assert.deepEqual(Buffer.from(decoded),Buffer.from(raw),'inline encoding matches canonical alpha/RGBA exactly');const native=createCanvas(112,112),ctx=native.getContext('2d'),im=ctx.createImageData(112,112);im.data.set(raw);ctx.putImageData(im,0,0);const ref=createCanvas(112,112),g=ref.getContext('2d');g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(56,110);g.rotate(0);g.scale(1,1);g.drawImage(native,-56,-110,112,112);g.restore();assert.equal(hash(b),hash(ref),'native runtime shows independently decoded canonical source raster');
  const bb=bounds(b);assert(bb.minx>=1&&bb.maxx<=110&&bb.miny>=3&&bb.maxy>=105&&bb.maxy<=107&&bb.count>=3200&&bb.count<=6000,JSON.stringify(bb));webHashes.add(hash(b));changed++;
 }else{assert.equal(hash(a),hash(b),`unrelated pose ${f}/${d}/${k}/${attack}`);equal++;}
}
assert.equal(webHashes.size,8);assert.equal(changed,48);assert.equal(equal,528);
for(let h=0;h<10;h++)if(h!==8)for(let d=0;d<4;d++)for(const attack of [-1,0,2]){const get=app=>app.run(`GraphicsPacks.heroSprite(${h},${d},0,${attack})`);assert.equal(hash(get(old)),hash(get(now)));}
console.log('PASS 528 exact unchanged Arachnid raster states, 48 new stage3/4 web states from eight distinct canonical cells, 108 other hero raster states exact, alpha bounds and feet anchor');
// Actual capture of drawImage canvas identity and native game pixels. Wrap only test canvas method.
for(const app of [old,now])app.run(`let drawn=[];const originalDraw=c.drawImage.bind(c);c.drawImage=(img,...args)=>{drawn.push(img);return originalDraw(img,...args)};function bodyFrame(){drawn.length=0;c.clearRect(0,0,600,600);GraphicsPacks.actor(W/2,H/2,-1,heroes[hero][5]);return c.getImageData(0,0,600,600).data}function found(form,dir,frame,attack){return drawn.includes(ArchanitArt.sprite(form,dir,frame,attack))}function dummy(dx,dy){return {type:0,x:p.x+dx,y:p.y+dy,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}}function fresh(form,dir){main();hero=8;map=0;level=0;start();p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.archanit.stage=form;p.dx=dir===1?1:dir===3?-1:0;p.dy=dir===0?1:dir===2?-1:0;mx=0;my=0;keys={};enemies=[];anim=2;}let log=[];GameEvents.on('weapon:cast',e=>log.push(e));`);
const rgba=(app)=>crypto.createHash('sha256').update(app.run('bodyFrame()')).digest('hex');
const snap=app=>app.run('JSON.stringify({p,shots,log,keys,mx,my,time,anim})');
for(let f=2;f<4;f++)for(let d=0;d<4;d++){
 for(const a of [old,now])a.run(`fresh(${f},${d});log.length=0;enemies=[dummy(p.dx*110,p.dy*110)];if(!shootLeinadWeb())throw Error('real web cast failed');`);
 assert.equal(snap(old),snap(now),'actual web cast unchanged');const before=snap(now);const release=rgba(now);assert.equal(snap(now),before,'body rendering does not mutate live state');assert(now.run(`found(${f},${d},0,4)`),'actual native renderer selected web cell');assert.notEqual(release,rgba(old));
 now.run('anim+=.08');const settle=rgba(now);assert.notEqual(release,settle,'web body visibly settles');assert(now.run(`found(${f},${d},0,4)`));
 now.run('anim+=.13');old.run('anim+=.21');assert.equal(rgba(old),rgba(now),'fully expired web returns exact original render');assert(!now.run(`found(${f},${d},0,4)`));
 // Basic claw in same update: actual web and claw events, both readable in native renderer.
 for(const a of [old,now])a.run(`fresh(${f},${d});log.length=0;enemies=[dummy(p.dx*50,p.dy*50)];p.cool=0;updateWeapons(.01);`);
 assert.equal(snap(old),snap(now),'same actual simultaneous cast events and damage');assert(now.run(`log.some(e=>e.kind==='leinadWeb')&&log.some(e=>e.kind==='leinadClaw')`));rgba(now);assert(now.run(`found(${f},${d},0,4)`),'web visible at simultaneous release');
 now.run('anim+=.12');rgba(now);assert(now.run(`found(${f},${d},0,2)`),'underlying claw pose resumes while its real attack remains active');
 // Actual far shot winds up then fires while web window active; native spit body resumes.
 for(const a of [old,now])a.run(`fresh(${f},${d});log.length=0;enemies=[dummy(p.dx*150,p.dy*150)];p.cool=999;updateWeapons(.01);time+=.15;anim+=.15;updateWeapons(.15);`);
 assert.equal(snap(old),snap(now),'same spit projectile, web, clocks');assert(now.run(`log.some(e=>e.kind==='leinadWeb')&&log.some(e=>e.kind==='spiderSpit')&&p.spitPose.fired`));rgba(now);assert(now.run(`found(${f},${d},0,2)`),'spit body resumes during overlapping web recovery');
 // Actual dash+web body remains native old dash silhouette. Separate cue is visible.
 for(const a of [old,now])a.run(`fresh(${f},${d});log.length=0;enemies=[dummy(p.dx*110,p.dy*110)];dash();shootLeinadWeb();`);
 assert.equal(snap(old),snap(now),'same native dash and web gameplay');const dashOld=rgba(old),dashNew=rgba(now);assert(now.run(`found(${f},${d},0,1)&&!found(${f},${d},0,4)`),'ordinary dash body retained');assert.notEqual(dashOld,dashNew,'separate local spinneret cue visible during dash');
}
console.log('PASS actual 8 directional casts: distinct release and settle, exact after expiry; simultaneous real claw/spit preserved and body resumes; dash body unchanged while cue visible; gameplay snapshots identical');
})().catch(e=>{console.error(e);process.exit(1)});
