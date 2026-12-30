const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),vm=require("vm"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),a=load(root);
const ids=[10,11,41,42,43,44],names=["Мертвец","Упырь","Звонарь могил","Гробовщик","Праховик","Ночной вылазчик"];
const dims={10:41,11:41,41:44,42:51,43:42,44:44};
const bytes=cv=>cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash("sha256").update(bytes(cv)).digest("hex");
function slot(id,f,action){return id<40?(action===1?3:action===2?(f>=4?7:6):[0,4,1,0,5,2][f]):action===1?2:action===2?3:f>=3?1:0;}
(async()=>{
 let total=0;
 for(const id of ids){
  const img=await loadImage(path.join(root,"art/source-raster/village"+id+"-unified-native112-atlas.png")),hashes=new Set(),cols=id<40?8:4;
  A.equal(img.width,112*cols);A.equal(img.height,448);
  for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let action=0;action<3;action++){
   const actual=a.run(`MobArtV2.sprite(${id},${d},${f},${action})`);A.equal(actual.width,112);
   const cv=createCanvas(112,112);cv.getContext("2d").drawImage(img,slot(id,f,action)*112,d*112,112,112,0,0,112,112);
   const p=bytes(actual),q=bytes(cv);let cov=0,solid=0,delta=0,foot=0;
   for(let i=0;i<p.length;i+=4){A.equal(p[i+3],q[i+3]);if(p[i+3]>16){cov++;foot=Math.max(foot,Math.floor(i/4/112));}if(p[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(p[i+k]-q[i+k]));}
   A(delta<=2&&cov>1800&&solid/cov>.80&&foot>=103&&foot<=106,JSON.stringify({id,d,f,action,delta,cov,ratio:solid/cov,foot}));hashes.add(hash(actual));total++;
  }
  A.equal(hashes.size,cols*4);
  console.log("PASS",id,hashes.size,"independently authored opaque native states with preserved gait/telegraph/release/recovery mapping and ground anchor");
 }
 // First two maps still render their original exact 80px data; compare current
 // runtime and untouched canonical original MobArtV2 module without Village.
 const baseline=vm.createContext({window:{},document:{createElement:()=>createCanvas(80,80)},atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});
 vm.runInContext(fs.readFileSync(path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.mob=MobArtV2;',baseline);
 let anchors=0;
 for(const id of [0,1,2,3,5,6,8,9,13,14,15,16,17,18,20])for(let dir=0;dir<4;dir++)for(let frame=0;frame<6;frame++)for(let action=0;action<3;action++){
  A.equal(hash(a.run(`MobArtV2.sprite(${id},${dir},${frame},${action})`)),hash(baseline.mob.sprite(id,dir,frame,action)));anchors++;
 }
 console.log("PASS",total,"runtime Village states, 128 unique source cells; first two maps",anchors,"states exact legacy bytes");
 // Native current actual sprite, compared to preserved pre-unification art at
 // ROOT's approved world display size as well as a shared detailed enlargement.
 const out=process.argv[2];if(!out)return;
 const cv=createCanvas(1180,560),g=cv.getContext("2d");g.fillStyle="#262329";g.fillRect(0,0,cv.width,cv.height);
 g.fillStyle="#e9ddc9";g.font="bold 22px sans-serif";g.fillText("Кровавая деревня · единый стиль GRIMBORN",20,30);
 g.font="13px sans-serif";g.fillText("Одинаковые физические размеры по таблице: сверху игровой масштаб 1:1, ниже детали 2.8×. Слева эталон, старые и новые модели.",20,53);
 const refs=[0,8],labels=["Лес · Костяк","Пещера · Гоблин"];
 for(let j=0;j<2;j++){const im=a.run(`MobArtV2.sprite(${refs[j]},0,0,0)`),s=j?44:39,x=90+j*144;g.drawImage(im,x-s/2,80,s,s);g.drawImage(im,x-s*1.4,253,s*2.8,s*2.8);g.fillStyle="#e9ddc9";g.textAlign="center";g.fillText(labels[j],x,220);}
 for(let j=0;j<ids.length;j++){let id=ids[j],d=dims[id],x=380+j*140,oldN=id<40?80:112,old=await loadImage(path.join(root,`art/source-raster/village${id}${id<40?'':'-native112'}-atlas.png`)),im=a.run(`MobArtV2.sprite(${id},0,0,0)`);g.textAlign="center";g.fillStyle="#e9ddc9";g.fillText(names[j],x,220);
  g.drawImage(old,0,0,oldN,oldN,x-d/2,80,d,d);g.drawImage(im,x-d/2,145,d,d);
  g.drawImage(old,0,0,oldN,oldN,x-d*1.4,240,d*2.8,d*2.8);g.drawImage(im,x-d*1.4,398,d*2.8,d*2.8);
 }
 g.textAlign="left";g.fillText("До",15,90);g.fillText("После",15,155);g.fillText("До",15,252);g.fillText("После",15,410);
 fs.writeFileSync(out,cv.toBuffer("image/png"));
})().catch(e=>{console.error(e);process.exit(1)});
