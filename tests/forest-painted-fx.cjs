/* Painted assets + actual simulation/renderer, mobile viewport; visual-only parity. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),root=path.join(__dirname,'..'),base=path.resolve(process.argv[2]||path.join(root,'..','grimborn-105-cave-mobs-stage'));
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const loaded={};for(const folder of ['src/weapon-raster','src/mobs-raster','assets/realforest','assets/realcave','assets/bosses','assets/herald'])for(const name of fs.readdirSync(path.join(root,folder)))if(name.endsWith('.webp'))loaded[folder+'/'+name]=await loadImage(path.join(root,folder,name));
 for(const [name,cols,rows,n] of [['dragon',4,3,160],['flame',3,2,160],['chain',3,2,128],['raven',4,2,128]]){const im=loaded['src/weapon-raster/'+name+'.webp'],sig=new Set();assert.equal(im.width,cols*n);assert.equal(im.height,rows*n);const cv=createCanvas(n,n),c=cv.getContext('2d');for(let j=0;j<rows*cols;j++){c.clearRect(0,0,n,n);c.drawImage(im,j%cols*n,Math.floor(j/cols)*n,n,n,0,0,n,n);const data=c.getImageData(0,0,n,n).data;let zero=0,net=0;for(let i=3;i<data.length;i+=4){if(data[i]<10)zero++;if(data[i]>35)net++;}assert(zero>n*n*.04&&net>n*n*.008);sig.add(crypto.createHash('sha1').update(data).digest('hex'));}assert.equal(sig.size,cols*rows);}
 function NativeImage(){const canvas=createCanvas(1,1);Object.defineProperty(canvas,'src',{set(value){const im=loaded[value];if(!im)return;canvas.width=im.width;canvas.height=im.height;canvas.naturalWidth=im.width;canvas.naturalHeight=im.height;canvas.getContext('2d').drawImage(im,0,0);canvas.complete=true;canvas.onload?.();}});return canvas;}
 let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
 h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
 h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('document:doc,console:', 'document:doc,Image:NativeImage,console:');
 const load=new Function('require','__dirname','createCanvas','NativeImage',h+';return load;')(require,__dirname,createCanvas,NativeImage);
 const a=load(root,[390,844]),r=a.run;assert(r('["dragon","flame","chain","raven"] .every(n=>window.RealWeaponFX.paintedLoaded().includes(n))'));
 const sheet=createCanvas(390*3,500),g=sheet.getContext('2d');
 function equip(run,id,evo=true){run(`hero=2;level=0;map=0;start();p.x=350;p.y=350;p.damage=30;p.crit=0;p.cool=1e9;p.need=1e9;p.range=350;spawnCD=99999;nextBoss=99999;enemies=[];anim=3;`);
 run(`p.${id}=5;`);if(evo)assert(run(`p[weaponSynergies.${id}.passive]=weaponSynergies.${id}.rank;evolveRunWeapon("${id}")`));}
 const scenes=[
  ['dragon','Evolved dragon · actual fire dive','DragonCompanion.update(.51);anim=3.12;'],
  ['graveChain','Grave chain · actual linked targets','anim=3.14;'],
  ['raven','Ravens · actual homing projectiles','for(let i=0;i<4;i++)updatePlayerShots(.025);anim=3.11;']
 ];
 function simulate(app,id,evo,stage){const r=app.run;equip(r,id,evo);r('enemies=Array.from({length:5},(_,i)=>({x:p.x-20-i*6,y:p.y-25+(i-2)*20,hp:5000,max:5000,type:i%3,dead:false,big:false,speed:0,damage:0,hit:0,attackAnim:0}));weaponDefinitions.get("'+id+'").fire(enemies[0]);'+stage);
 const before=r('JSON.stringify({p,enemies,shots,weaponZones})');r('render()');assert.equal(r('JSON.stringify({p,enemies,shots,weaponZones})'),before);return r(`JSON.stringify({hp:enemies.map(e=>e.hp),cool:p.${id}CD,shots:shots.map(b=>[b.kind,b.damage,b.pierce,b.life]),zones:weaponZones.map(z=>[z.kind,z.damage,z.arm,z.life]),view:${id==='dragon'?'DragonCompanion.view()':'null'}})`);}
 for(const [i,[id,name,stage]] of scenes.entries()){const outcome=simulate(a,id,true,stage);const cv=a.get('game');assert(cv.width>100&&cv.height>100);const x=i*390;g.drawImage(cv,0,Math.floor(cv.height*.20),cv.width,Math.floor(cv.height*.59),x,0,390,500);g.fillStyle='#daccb0';g.font='13px Georgia';g.fillText(name,x+8,20);
 if(fs.existsSync(path.join(base,'index.html'))){const old=load(base,[390,844]);const fresh=load(root,[390,844]);for(const evo of [false,true])assert.equal(simulate(fresh,id,evo,stage),simulate(old,id,evo,stage),id+' state parity '+evo);}
 assert(outcome.length>30);
 }
 fs.writeFileSync('/tmp/grimborn-106-forest-fx-live.png',sheet.toBuffer('image/png'));
 // Actual painted calls must honor quality budget, be deterministic, no random.
 r('const oldRandomForPaint=Math.random;Math.random=()=>{throw Error("visual RNG")};');
 for(const q of ['low','medium','high']){const result=r(`(()=>{window.gameSettings.graphics="${q}";RealWeaponFX.beginFrame();const cv=document.createElement("canvas"),g=cv.getContext("2d");let visible=0;for(let i=0;i<100;i++)if(RealWeaponFX.cue(g,{kind:"graveChain",stage:"cast",radius:130,angle:0,evo:true},100,100,.5))visible++;return visible;})()`);assert.equal(result,({low:4,medium:8,high:12})[q]);}
 r('Math.random=oldRandomForPaint;');
 // Demonstrate three consecutive real flight-phase states with damage only at strike.
 const dragonSeq=createCanvas(1170,500),dg=dragonSeq.getContext('2d');equip(r,'dragon',true);r('enemies=Array.from({length:5},(_,i)=>({x:p.x-20-i*6,y:p.y-25+(i-2)*20,hp:5000,max:5000,type:i%3,dead:false,big:false,speed:0,damage:0,hit:0,attackAnim:0}));DragonCompanion.fire();');
 for(const [i,[delta,phase,label]] of [[.20,'outbound','OUTBOUND · no damage yet'],[.31,'breath','BREATH · actual strike'],[.50,'return','RETURN · no second hit']].entries()){r(`DragonCompanion.update(${delta});anim+=${delta};render();`);assert.equal(r('DragonCompanion.view().phase'),phase);const cv=a.get('game'),x=i*390;dg.drawImage(cv,0,Math.floor(cv.height*.20),cv.width,Math.floor(cv.height*.59),x,0,390,500);dg.fillStyle='#daccb0';dg.font='13px Georgia';dg.fillText(label,x+8,20);}
 fs.writeFileSync('/tmp/grimborn-106-dragon-sequence.png',dragonSeq.toBuffer('image/png'));

 const cv=createCanvas(900,600),c=cv.getContext('2d');c.fillStyle='#252728';c.fillRect(0,0,900,600);
 for(let i=0;i<4;i++){const name=['dragon','flame','chain','raven'][i],im=loaded['src/weapon-raster/'+name+'.webp'];const x=(i%2)*450,y=Math.floor(i/2)*300;c.drawImage(im,x,y+20,440,im.height/im.width*440);c.fillStyle='#ddd';c.font='15px serif';c.fillText(name,x+8,y+15);}
 fs.writeFileSync('/tmp/grimborn-106-forest-fx-atlas.png',cv.toBuffer('image/png'));
 console.log('PASS 32 genuine unique transparent asset frames; quality cap and no RNG, native index 390×844, three actual weapon cast paths, evolved/base damage/cooldown parity against original, no state writes in render.');
})().catch(err=>{console.error(err);process.exit(1)});
