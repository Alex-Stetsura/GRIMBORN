/* All active original mob pixels, including Forest/Cave, are identical after
 * archiving unreachable legacy fallback declarations. Compare real decoder. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),git=require('node:child_process');
const root=path.resolve(__dirname,'..'),before=process.argv.includes('--before'),out=process.argv[2];
const old=before?git.execFileSync('git',['-C',root,'show','b9af36811ca38df277ff836dca37787e9871c338:src/mob-art-v2.js'],{encoding:'utf8',maxBuffer:10e6}):null;
const readQA=(dir,f)=>old&&f==='src/mob-art-v2.js'?old:fs.readFileSync(path.join(root,f),'utf8');
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')").replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','readQA',h+';return load;')(require,__dirname,readQA), a=load(root,[390,844]),r=a.run;
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const maps=[[0,1,2,3,4,5,6],[8,9,13,14,15,16,17,18,20],[10,11,12],[21,22,23,24],[25,26,27,28],[29,30,31,32],[33,34,35,36],[37,38,39,40]],result={};let cases=0;
for(let m=0;m<8;m++){
 r(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});`);A(r('state')==='play');A(r(`RegionMobArt.ready(${m})`));
 for(const id of maps[m]){const frames=[];for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let action=0;action<3;action++){
  const cv=r(`MobArtV2.sprite(${id},${d},${f},${action})`);A(cv);frames.push([cv.width,cv.height,hash(cv)]);cases++;
 }result[id]={size:r(`MobArtV2.displaySize(${id})`),frames};}
}
A(cases>=2700);if(before){fs.writeFileSync(out,JSON.stringify(result));console.log('baseline '+cases+' native states');}
else{A.deepEqual(result,JSON.parse(fs.readFileSync(out,'utf8')));console.log(JSON.stringify({nativeStatesIdentical:cases,firstTwoMapsIdentical:16*72,allCampaignMaps:8,physicalIPhone:false}));}
