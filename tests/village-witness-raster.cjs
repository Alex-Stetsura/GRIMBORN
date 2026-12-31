const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),zlib=require('node:zlib'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),N=192,ctx=vm.createContext({document:{createElement:()=>createCanvas(N,N)},window:{fflate:{unzlibSync:x=>zlib.inflateSync(x)}},atob,Uint8Array,Map,Math,Object,console});
const file=fs.readFileSync(path.join(root,'src/village-witness-art.js'),'utf8'),manifest=JSON.parse(fs.readFileSync(path.join(root,'art/source-raster/village-witness-native192-manifest.json'),'utf8'));vm.runInContext(file,ctx);
const art=vm.runInContext('VillageWitnessArt',ctx),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const packed=JSON.parse(file.match(/frames=(\{.*?\});/)[1]);
(async()=>{const views=[[0,1],[1,0],[0,-1],[-1,0]],global=new Set();
 for(const id of ['marta','savva']){
  const png=await loadImage(path.join(root,'art/source-raster/village-'+id+'-native192-atlas.png'));assert.equal(png.width,N*4);assert.equal(png.height,N*4);
  const ref=createCanvas(N*4,N*4),r=ref.getContext('2d');r.drawImage(png,0,0);
  for(let d=0;d<4;d++){
   const hashes=new Set();for(let f=0;f<4;f++){
    const [dx,dy]=views[d],w={id,dx,dy,walking:f!==0,stride:f*Math.PI/2+.1};
    assert.equal(art.pose(w).dir,d);assert.equal(art.pose(w).frame,f);const cv=art.sprite(id,d,f),actual=cv.getContext('2d').getImageData(0,0,N,N).data,b=r.getImageData(f*N,d*N,N,N).data;
    const m=manifest.frames.find(x=>x.id===id&&x.dir===d&&x.frame===f),raw=zlib.inflateSync(Buffer.from(packed[id][d*4+f][1],'base64'));assert.equal(hash(raw),m.rawSpanSHA256);const expect=Buffer.alloc(N*N*4);for(let z=0;z<raw.length;){const off=raw.readUInt16LE(z),n=raw.readUInt16LE(z+2);z+=4;raw.copy(expect,off*4,z,z+n*4);z+=n*4;}assert.equal(hash(expect),m.sha256);
    hashes.add(hash(actual));global.add(hash(actual));let bottom=0,top=N,opaque=0,clear=0,soft=0,rgbDiff=0;
    for(let i=0;i<actual.length;i+=4){assert.equal(actual[i+3],b[i+3]);assert.equal(actual[i+3],expect[i+3]);if(actual[i+3]){const y=Math.floor(i/4/N);top=Math.min(top,y);bottom=Math.max(bottom,y);}if(actual[i+3]===255)opaque++;else if(!actual[i+3])clear++;else soft++;for(let k=0;k<3;k++)rgbDiff=Math.max(rgbDiff,Math.abs(actual[i+k]-expect[i+k])*actual[i+3]/255);}
    assert(rgbDiff<=2&&opaque>3500&&opaque/(opaque+soft)>.75&&soft>20&&clear>10000&&bottom<=175&&bottom>=174&&top>=12&&top<=45,JSON.stringify({id,d,f,rgbDiff,opaque,soft,clear,bottom,top}));
    const calls=[],fake={save(){},restore(){},drawImage(...p){calls.push(p)}};assert(art.draw(fake,w));assert.deepEqual(calls[0].slice(1),[-24,-44,48,48]);assert.equal(art.pose({...w,walking:false}).frame,0);
   }assert.equal(hashes.size,4);
  }
 }assert.equal(global.size,32);console.log('PASS 32 genuine native 192px RGBA frames, four directions, exact packed/source hashes, 48 logical draw box, original ground anchor, standing frame on stop');
})().catch(e=>{console.error(e);process.exit(1)});
