// Actual native pixel proof for tests which formerly compared only canvas
// command names (drawImage calls cannot distinguish two different sprites).
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const source=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(390,844);")
 .replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
 .replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
 .replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
 .replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',source+';return load;')(require,__dirname);
function capture(app,draw){
 const g=app.nativeGame.getContext('2d');g.clearRect(0,0,app.nativeGame.width,app.nativeGame.height);
 app.run(draw);
 const pixels=g.getImageData(0,0,app.nativeGame.width,app.nativeGame.height).data;
 let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>16)visible++;
 if(visible<100)throw Error('Guardian did not render actual body pixels');
 return {hash:crypto.createHash('sha256').update(pixels).digest('hex'),visible};
}
module.exports={load,capture};
