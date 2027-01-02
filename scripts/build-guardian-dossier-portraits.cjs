/* Native already-authored phase bodies, for the earned field dossier only. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),cell=144,cols=6,rows=4,fit=136;
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'));
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function bounds(data,w,h){let l=w,t=h,r=-1,b=-1,count=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(data[(y*w+x)*4+3]>0){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++;}}A(count>0);return[l,t,r-l+1,b-t+1,count];}
async function build(){
 const a=load(root,[390,844]),r=a.run;
 const cv=createCanvas(cell*cols,cell*rows),g=cv.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const manifest=[];
 for(let m=0;m<8;m++){
  a.resetSeed();r(`main();save.campaign.unlocked.fill(true);hero=2;map=${m};level=0;startNormalRun(false);encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;p.hp=p.max=3000;p.need=p.cool=1e9;p.crit=0;time=1799.99;update(.04);var qBoss=guardianRun.enemy;gameSettings.graphics='high';resetArtDensity();`);
  A(r('qBoss.finalGuardian&&qBoss.guardianMap===map&&GuardianArena.active()'));
  for(let phase=1;phase<=3;phase++){
   if(phase>1)r(`if(${phase}===3&&qBoss.rootHearts)for(const pt of GuardianTransformations.targets().slice())hit(pt,pt.hp,'normal');hit(qBoss,Math.max(1,qBoss.hp-qBoss.max*${phase===2?.55:.25}),'normal',{terrainDamage:true});for(var attempt=0;qBoss.phase<${phase}&&attempt<1000;attempt++)update(.04);`);
   A.equal(r('qBoss.phase'),phase);const key=r('BossArtV2.pickKey(qBoss)'),detached=!!r('qBoss.armDetached');A.equal(detached,m===2&&phase>1);
   const call=`BossArtV2.sprite('${key}',${phase},0,0,0,${detached})`,s=r(call);A(s&&s.width>0&&s.height>0,`${m}/${phase} native front pose`);
   const bytes=px(s),[l,t,sw,sh,count]=bounds(bytes,s.width,s.height),k=fit/Math.max(sw,sh),w=sw*k,h=sh*k,id=m*3+phase-1,x0=(id%cols)*cell,y0=Math.floor(id/cols)*cell;
   g.drawImage(s,l,t,sw,sh,x0+(cell-w)/2,y0+(cell-h)/2,w,h);
   manifest.push({map:m,phase,id,title:r('qBoss.bossTitle'),key,detached,source:call,sourceWidth:s.width,sourceHeight:s.height,sourceSha256:sha(bytes),crop:[l,t,sw,sh],visiblePixels:count});
  }
 }
 A.equal(new Set(manifest.map(x=>x.sourceSha256)).size,24);
 const png=cv.toBuffer('image/png'),webp=await sharp(png).webp({lossless:true,effort:6}).toBuffer();
 const details={cell,cols,rows,fit,atlasSha256:sha(webp),atlasBytes:webp.length,faces:manifest};return{webp,png,details};
}
if(require.main===module)build().then(({webp,png,details})=>{fs.writeFileSync(path.join(root,'art/guardian-dossier-portraits.webp'),webp);fs.writeFileSync(path.join(root,'art/guardian-dossier-portraits-provenance.json'),JSON.stringify(details,null,2)+'\n');if(process.env.QA_ATLAS_PNG)fs.writeFileSync(process.env.QA_ATLAS_PNG,png);console.log('PASS',details.faces.length,'native phase bodies,',details.atlasBytes,'bytes',details.atlasSha256)}).catch(e=>{console.error(e);process.exit(1)});
module.exports={build};
