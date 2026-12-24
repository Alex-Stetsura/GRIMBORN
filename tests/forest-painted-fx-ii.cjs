/* Native 390×844 real cast paths; visual-only state parity and before/after proof. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),root=path.join(__dirname,'..'),base=path.resolve(process.argv[2]||path.join(root,'..','grimborn-107-forest-integration'));
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const loaded={};for(const folder of ['src/weapon-raster','src/mobs-raster','assets/realforest','assets/realcave','assets/bosses','assets/herald'])for(const name of fs.readdirSync(path.join(root,folder)))if(name.endsWith('.webp'))loaded[folder+'/'+name]=await loadImage(path.join(root,folder,name));
 for(const [name,cols,rows,n] of [['spear',3,2,128],['poison',3,3,128],['gust',3,2,160]]){const im=loaded['src/weapon-raster/'+name+'.webp'],sig=new Set();assert.equal(im.width,cols*n);assert.equal(im.height,rows*n);const cv=createCanvas(n,n),c=cv.getContext('2d');for(let j=0;j<rows*cols;j++){c.clearRect(0,0,n,n);c.drawImage(im,j%cols*n,Math.floor(j/cols)*n,n,n,0,0,n,n);const data=c.getImageData(0,0,n,n).data;let zero=0,net=0;for(let i=3;i<data.length;i+=4){if(data[i]<10)zero++;if(data[i]>35)net++;}assert(zero>n*n*.04&&net>n*n*.003,`${name} card ${j} alpha ${zero} ${net}`);sig.add(crypto.createHash('sha1').update(data).digest('hex'));}assert.equal(sig.size,cols*rows);}
 function NativeImage(){const canvas=createCanvas(1,1);Object.defineProperty(canvas,'src',{set(value){const im=loaded[value];if(!im)return;canvas.width=im.width;canvas.height=im.height;canvas.naturalWidth=im.width;canvas.naturalHeight=im.height;canvas.getContext('2d').drawImage(im,0,0);canvas.complete=true;canvas.onload?.();}});return canvas;}
 let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
 h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
 h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('document:doc,console:', 'document:doc,Image:NativeImage,console:');
 const load=new Function('require','__dirname','createCanvas','NativeImage',h+';return load;')(require,__dirname,createCanvas,NativeImage);
 const a=load(root,[390,844]),r=a.run;assert.equal(r('window.RealWeaponFX.paintedLoaded().length'),7);
 const sheet=createCanvas(390*3,500*2),g=sheet.getContext('2d');
 function equip(run,id,evo=true){run(`hero=2;level=0;map=0;start();p.x=350;p.y=350;p.damage=30;p.crit=0;p.cool=1e9;p.need=1e9;p.range=350;spawnCD=99999;nextBoss=99999;enemies=[];anim=3;`);
 run(`p.${id}=5;`);if(evo)assert(run(`p[weaponSynergies.${id}.passive]=weaponSynergies.${id}.rank;evolveRunWeapon("${id}")`));}
 const scenes=[
  ['spear','Spear · actual piercing projectile','for(let i=0;i<4;i++)updatePlayerShots(.025);anim=3.10;'],
  ['poison','Poison · actual evolved pool','shots[0].x=enemies[0].x;shots[0].y=enemies[0].y;updatePlayerShots(0);anim=3.18;'],
  ['gust','Gust · exact outward impulse radius','anim=3.18;']
 ];
 function simulate(app,id,evo,stage){const r=app.run;equip(r,id,evo);r('enemies=Array.from({length:5},(_,i)=>({x:p.x-30-i*6,y:p.y-20+(i-2)*20,hp:5000,max:5000,type:i%3,dead:false,big:false,speed:0,damage:0,hit:0,attackAnim:0}));weaponDefinitions.get("'+id+'").fire(enemies[0]);'+stage);
 const before=r('JSON.stringify({p,enemies,shots,weaponZones,poisonPools})');r('render()');assert.equal(r('JSON.stringify({p,enemies,shots,weaponZones,poisonPools})'),before);return r(`JSON.stringify({hp:enemies.map(e=>e.hp),xy:enemies.map(e=>[e.x,e.y]),cool:p.${id}CD,shots:shots.map(b=>[b.kind,b.damage,b.pierce,b.life]),pools:poisonPools,zones:weaponZones.map(z=>[z.kind,z.damage,z.arm,z.life])})`);}
 function panel(app,x,y,name){const cv=app.get('game');assert(cv.width>100&&cv.height>100);g.drawImage(cv,0,Math.floor(cv.height*.20),cv.width,Math.floor(cv.height*.59),x,y,390,500);g.fillStyle='#daccb0';g.font='13px Georgia';g.fillText(name,x+8,y+20);}
 const hasBase=fs.existsSync(path.join(base,'index.html'));
 for(const [i,[id,name,stage]] of scenes.entries()){const outcome=simulate(a,id,true,stage);panel(a,i*390,500,'AFTER · '+name);
 if(hasBase){const old=load(base,[390,844]),fresh=load(root,[390,844]);const was=simulate(old,id,true,stage);panel(old,i*390,0,'BEFORE · '+name);assert.equal(outcome,was,id+' evolved state parity');assert.equal(simulate(fresh,id,false,stage),simulate(old,id,false,stage),id+' normal state parity');}
 assert(outcome.length>30);
 }
 fs.writeFileSync('/tmp/grimborn-108-forest-fx-before-after.png',sheet.toBuffer('image/png'));
 // Actual accepted projectile impact and poison lingering ticks, both compared.
 const contactStages=[['spear','shots[0].x=enemies[0].x;shots[0].y=enemies[0].y;updatePlayerShots(0);anim=3.10;'],['poison','shots[0].x=enemies[0].x;shots[0].y=enemies[0].y;updatePlayerShots(0);updatePlayerShots(.46);anim=3.32;']];
 for(const [id,stage] of contactStages)for(const evo of [false,true]){const result=simulate(a,id,evo,stage);assert(JSON.parse(result).hp[0]<5000);if(hasBase)assert.equal(result,simulate(load(base,[390,844]),id,evo,stage),id+' contact evolution '+evo);}

 // Actual painted calls must honor quality budget, be deterministic, no random.
 r('const oldRandomForPaint=Math.random;Math.random=()=>{throw Error("visual RNG")};');
 for(const q of ['low','medium','high']){const result=r(`(()=>{window.gameSettings.graphics="${q}";RealWeaponFX.beginFrame();const cv=document.createElement("canvas"),g=cv.getContext("2d");let visible=0;for(let i=0;i<100;i++)if(RealWeaponFX.cue(g,{kind:"gust",stage:"cast",radius:130,angle:0,evo:true},100,100,.5))visible++;return visible;})()`);assert.equal(result,({low:2,medium:4,high:6})[q]);}
 r('Math.random=oldRandomForPaint;');
 const cv=createCanvas(900,800),c=cv.getContext('2d');c.fillStyle='#252728';c.fillRect(0,0,900,800);
 for(let i=0;i<3;i++){const name=['spear','poison','gust'][i],im=loaded['src/weapon-raster/'+name+'.webp'];const x=i*300;c.drawImage(im,x,25,290,im.height/im.width*290);c.fillStyle='#ddd';c.font='15px serif';c.fillText(name,x+8,15);}
 fs.writeFileSync('/tmp/grimborn-108-forest-fx-atlas.png',cv.toBuffer('image/png'));
 console.log('PASS 21 unique transparent asset frames; native index 390×844 real spear/poison/gust casts, state immutability and normal/evolved parity against original, cue quality budget and no RNG. Baseline parity:',hasBase);
})().catch(err=>{console.error(err);process.exit(1)});
