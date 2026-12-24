/* Native raster preview, includes all silhouettes and 4 view/action examples. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const {createCanvas}=require('@napi-rs/canvas'),root=path.join(__dirname,'..'),ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)}});
vm.runInContext(fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.A=MobArtV2;',ctx);
const A=ctx.A,ids=A.ids,sig=v=>crypto.createHash('sha1').update(v.toBuffer('image/png')).digest('hex');
assert.equal(ids.length,39);const base=new Set();let moving=0,directional=0,attacks=0;
for(const id of ids){const v=A.sprite(id,0,0,0);base.add(sig(v));assert.equal(v.width,80);assert.equal(v,A.sprite(id,0,0,0));
 let dirs=new Set([0,1,2,3].map(d=>sig(A.sprite(id,d,0,0))));if(dirs.size===4)directional++;else console.log('directional symmetry',id,dirs.size);
 let gait=new Set([0,1,2,3,4,5].map(f=>sig(A.sprite(id,0,f,0))));if(gait.size>=3)moving++;else console.log('gait symmetry',id,gait.size);
 let act=new Set([0,1,2].map(a=>sig(A.sprite(id,0,0,a))));if(act.size===3)attacks++;else console.log('attack symmetry',id,act.size);
}
assert.equal(base.size,39);assert(moving>=36);assert(directional>=36);assert(attacks>=36);assert(A.cacheSize()<=288);
const w=1200,h=7*175+64,sheet=createCanvas(w,h),c=sheet.getContext('2d');c.fillStyle='#131219';c.fillRect(0,0,w,h);c.fillStyle='#d5bc8a';c.font='bold 22px serif';c.fillText('GRIMBORN · БЕСТИАРИЙ II',18,32);c.font='12px serif';c.fillStyle='#b8ad96';c.fillText('80 × 80 original sprites · фронт, профиль, спина, предупреждение и атака',18,51);
for(let i=0;i<ids.length;i++){let id=ids[i],x=10+(i%6)*198,y=64+Math.floor(i/6)*175;c.fillStyle='#222025';c.fillRect(x,y,189,164);c.strokeStyle='#51443d';c.strokeRect(x+.5,y+.5,188,163);c.fillStyle='#b9aa91';c.font='12px sans-serif';c.fillText(id+' · '+A.defs[id][5],x+7,y+16);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(A.sprite(id,0,2,0),x+37,y+16,114,114);for(let j=0;j<4;j++){const [dir,f,a]=[[1,0,0],[2,1,0],[3,3,1],[0,4,2]][j];c.fillStyle='#18171e';c.fillRect(x+8+j*44,y+122,40,40);c.drawImage(A.sprite(id,dir,f,a),x+8+j*44,y+122,40,40);}}
fs.writeFileSync(process.env.MOB_ART_PREVIEW||'/tmp/grimborn-mob-atlas-v2.png',sheet.toBuffer('image/png'));
console.log(`PASS ${ids.length} distinct original raster designs, ${directional} cardinal four-view models, ${moving} animated gaits/flight, ${attacks} telegraph+attack poses, bounded cache ${A.cacheSize()}/288.`);
