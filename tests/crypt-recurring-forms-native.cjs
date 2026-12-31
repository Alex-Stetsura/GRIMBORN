const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),out=process.argv[2]||"crypt-native",only=process.argv[3];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');

const a=load(root,[390,844]),r=a.run,report=[];r('main();map=6;hero=2;start({cinematic:false})');
for(const [id,form] of [[34,"wheel"],[38,"iris"]]){
 r(`main();map=${id===34?6:7};hero=2;start({cinematic:false})`);
 for(const phase of [2,3])for(const dir of [0,1,2,3])for(const action of [1,2]){
  const original=r(`BossArtV2.sprite("${id}",${phase},${dir},0,${action})`),before=hash(original),variant=r(`CryptRecurringTurns.formSprite(BossArtV2.sprite("${id}",${phase},${dir},0,${action}),"${form}",${dir})`);
  A.equal(variant.width,original.width);A.equal(variant.height,original.height);A.equal(hash(original),before);A.equal(hash(variant),hash(r(`CryptRecurringTurns.formSprite(BossArtV2.sprite("${id}",${phase},${dir},0,${action}),"${form}",${dir})`)));
  const d=variant.getContext("2d").getImageData(0,0,variant.width,variant.height).data,old=original.getContext("2d").getImageData(0,0,original.width,original.height).data;
  if(form==="iris"){for(let j=3;j<d.length;j+=4)A.equal(d[j],old[j],"iris effect preserves exact original alpha");A.equal(hash(variant)===before,dir===2);}
  else{A.notEqual(hash(variant),before);let present=0,was=0;for(let j=3;j<d.length;j+=4){present+=d[j]>16?1:0;was+=old[j]>16?1:0;}A(present/was>(dir%2?.65:.85)&&present/was<.98,"one wheel removed, body remains opaque");}
  report.push({id,phase,dir,action,sourceUnchanged:true,variant:true,irisAlphaExact:form==="iris"});
 }
}
console.log(JSON.stringify({report,actualNativeSource:true},null,2));