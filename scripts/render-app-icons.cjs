const fs=require('node:fs'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'app');(async()=>{
const svg=await loadImage(fs.readFileSync(path.join(dir,'icon.svg')));
for(const n of [180,192,512]){const cv=createCanvas(n,n),g=cv.getContext('2d');g.drawImage(svg,0,0,n,n);fs.writeFileSync(path.join(dir,`icon-${n}.png`),cv.toBuffer('image/png'));}
})().catch(e=>{console.error(e);process.exit(1)});
