const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const ctx=vm.createContext({document:{createElement:()=>createCanvas(48,48)},atob,Map,Math,Object,console});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../src/village-witness-art.js'),'utf8'),ctx);
const art=vm.runInContext('VillageWitnessArt',ctx),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
(async()=>{
 const views=[[0,1],[1,0],[0,-1],[-1,0]];
 const sheet=createCanvas(384,192),g=sheet.getContext('2d');g.fillStyle='#504740';g.fillRect(0,0,384,192);
 for(const [which,id] of ['marta','savva'].entries()){
  const png=await loadImage(path.resolve(__dirname,'../art/source-raster/village-'+id+'-atlas.png'));assert.equal(png.width,192);assert.equal(png.height,192);
  const ref=createCanvas(192,192),r=ref.getContext('2d');r.drawImage(png,0,0);
  for(let d=0;d<4;d++){
   const hashes=new Set();
   for(let f=0;f<4;f++){
    const [dx,dy]=views[d],w={id,dx,dy,walking:f!==0,stride:f*Math.PI/2+.1};
    assert.equal(art.pose(w).dir,d);assert.equal(art.pose(w).frame,f);
    const cv=art.sprite(id,d,f),actual=cv.getContext('2d').getImageData(0,0,48,48).data,b=r.getImageData(f*48,d*48,48,48).data;
    hashes.add(hash(actual));let bottom=0,top=48,opaque=0,alphaDiff=0,rgbDiff=0,soft=0;
    for(let i=0;i<actual.length;i+=4){if(actual[i+3]){const y=Math.floor(i/4/48);top=Math.min(top,y);bottom=Math.max(bottom,y);opaque++;if(actual[i+3]<255)soft++;}alphaDiff+=Math.abs(actual[i+3]-b[i+3]);for(let k=0;k<3;k++)rgbDiff+=Math.abs(actual[i+k]-b[i+k])*actual[i+3]/255;}
    assert(alphaDiff===0&&rgbDiff<200);assert(opaque>200&&soft>20&&bottom<=43&&bottom>=42&&top>=4&&top<=8);
    g.save();g.translate(which*192+f*48+24,d*48+44);assert(art.draw(g,w));g.restore();
   }
   assert.equal(hashes.size,4); // independent painted walk states in each direction
  }
 }
 console.log('PASS 32 independently painted native RGBA poses, directional selection, fixed sole baseline, alpha retained, actual canvas draw; standing frame on stop');
})().catch(e=>{console.error(e);process.exit(1)});
