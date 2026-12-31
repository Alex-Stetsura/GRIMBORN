const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')"),load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=v=>crypto.createHash('sha256').update(v).digest('hex');
(async()=>{const a=load(root,[390,844]),r=a.run;r('main();hero=2;map=7;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});');
const body=fs.readFileSync(path.join(root,'src/abyss-late-hd.js'),'utf8'),packs=JSON.parse(body.slice(body.indexOf('packed=')+7,body.indexOf(',cache=new Map')));
const report=[];for(const id of [53,54]){const source=await loadImage(path.join(root,'art/source-raster',`late${id}-toon-native192-atlas.png`)),manifest=JSON.parse(fs.readFileSync(path.join(root,'art/source-raster',`late${id}-toon-native192-manifest.json`),'utf8')),unique=new Set();let minOpaque=1;
 for(let slot=0;slot<4;slot++)for(let d=0;d<4;d++){const cv=r(`LateSpeciesArt.sprite(${id},${d},${slot})`),ref=createCanvas(192,192),m=manifest[slot*4+d];A.equal(cv.width,192);ref.getContext('2d').drawImage(source,d*192,slot*192,192,192,0,0,192,192);const v=px(cv),b=px(ref);let cov=0,solid=0,delta=0,foot=0;
 for(let i=0;i<v.length;i+=4){A.equal(v[i+3],b[i+3]);if(v[i+3]>16){cov++;foot=Math.max(foot,Math.floor(i/4/192)+1);}if(v[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(v[i+k]-b[i+k]));}A(delta<=2&&cov>5000&&solid/cov>.84&&foot===m.bbox[3]&&m.scale<=1);A.equal(sha(zlib.inflateSync(Buffer.from(packs[id][slot*4+d],'base64'))),m.rawSHA256);minOpaque=Math.min(minOpaque,solid/cov);unique.add(sha(v));}
 A.equal(unique.size,16);A.equal(r(`LateSpeciesArt.size(${id})`),id===53?44:47);report.push({id,genuineFrames:16,minOpaque,worldSize:r(`LateSpeciesArt.size(${id})`)});
}
A.equal(r('AbyssLateHD.cacheSize()'),32);console.log(JSON.stringify({report,actualNativeSource:true,anchoredDisplay:true,physicalIPhone:false},null,2));
})().catch(e=>{console.error(e);process.exit(1)});
