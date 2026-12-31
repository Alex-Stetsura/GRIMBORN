/* Native source and physical form proofs for the remodeled GRIMBORN boss. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),N=192,raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=v=>crypto.createHash('sha256').update(v).digest('hex'),hash=cv=>sha(px(cv));
(async()=>{const a=load(root,[390,844]),r=a.run; r('main();map=6;hero=2;start({cinematic:false})');
 const atlas=await loadImage(path.join(root,'art/source-raster/recurring-hd-34-native192-atlas.png')),manifest=JSON.parse(fs.readFileSync(path.join(root,'art/source-raster/recurring-hd-34-native192-manifest.json'),'utf8'));A.equal(atlas.width,8*N);A.equal(atlas.height,12*N);A.equal(manifest.length,96);
 const distinct=new Set(),variants=new Set();let frames=0,wheel=0,minOpaque=1;
 const board=createCanvas(8*N,4*N),g=board.getContext('2d');g.fillStyle='#24232b';g.fillRect(0,0,board.width,board.height);g.fillStyle='#e7d4be';g.font='14px sans-serif';
 for(let phase=1;phase<=3;phase++){let src=fs.readFileSync(path.join(root,`src/recurring-hd-boss-34-p${phase}.js`),'utf8'),packs=JSON.parse(src.slice(src.indexOf('['),src.lastIndexOf(']')+1));
  for(let d=0;d<4;d++)for(let slot=0;slot<8;slot++){
   const action=slot<6?0:slot===6?1:2,f=slot<6?slot:0,ix=((phase-1)*4+d)*8+slot,q=`BossArtV2.sprite("34",${phase},${d},${f},${action})`,cv=r(q),ref=createCanvas(N,N);A.equal(cv.width,N);ref.getContext('2d').drawImage(atlas,slot*N,((phase-1)*4+d)*N,N,N,0,0,N,N);const ap=px(cv),bp=px(ref);let cov=0,solid=0,delta=0,foot=0;
   for(let i=0;i<ap.length;i+=4){A.equal(ap[i+3],bp[i+3]);if(ap[i+3]>16){cov++;foot=Math.max(foot,Math.floor(i/4/N)+1);}if(ap[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(ap[i+k]-bp[i+k]));}
   A(delta<=2&&cov>7400&&solid/cov>.84&&foot===180&&manifest[ix].scale<=1,JSON.stringify({phase,d,slot,delta,cov,solid,foot}));A.equal(sha(zlib.inflateSync(Buffer.from(packs[d*8+slot],'base64'))),manifest[ix].rawSpanSHA256);minOpaque=Math.min(minOpaque,solid/cov);distinct.add(hash(cv));frames++;
   if(phase>=2){const variant=r(`CryptRecurringTurns.formSprite(${q},"wheel",${d})`),v=px(variant);let n=0;for(let i=3;i<v.length;i+=4)n+=v[i]>16?1:0;A(n/cov>(d%2?.65:.85)&&n/cov<.98,`lost-wheel geometry ${phase}/${d}/${slot} ${n/cov}`);const snap=r('BossArtV2.spriteForSnapshot('+JSON.stringify({key:'34',phase,dir:d,frame:f,action,cryptForm:'wheel'})+')');A.equal(hash(snap),hash(variant));A.equal(hash(cv),hash(r(q)));wheel++;variants.add(hash(variant));if(slot===7){g.drawImage(cv,d*2*N,(phase-2)*2*N);g.drawImage(variant,(d*2+1)*N,(phase-2)*2*N);g.fillText('P'+phase+' '+d+' normal',d*2*N+8,(phase-2)*2*N+18);g.fillText('wheel removed',(d*2+1)*N+8,(phase-2)*2*N+18);}}
  }
 }
 A.equal(distinct.size,96);A.equal(variants.size,64);A.equal(r('BossArtV2.sourceSize("34")'),192);A(r('RecurringMarksmanGargoyleHD.cacheSize()<=48'));
 const output=process.argv[2]||'/tmp/gb98-wheel-forms.png';fs.writeFileSync(output,board.toBuffer('image/png'));console.log(JSON.stringify({genuineFrames:frames,physicalVariants:wheel,minOpaque,actualNativeSource:true,deathSnapshot:true,worldSizeUnchanged:r('BossArtV2.labelHeight({big:true,type:34})')},null,2));
})().catch(e=>{console.error(e);process.exit(1)});
