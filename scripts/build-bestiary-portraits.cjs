/* GRIMBORN | Create the static bestiary sheet from EXISTING native front poses.
   Authoring only. No source-art revisions, external inputs, or gameplay calls.
   Lossless webp; CSS crops a cell only after a recorded kill. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),cell=96,cols=8,rows=8,fit=88;
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'));
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function bounds(data,w,h){let l=w,t=h,r=-1,b=-1,count=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(data[(y*w+x)*4+3]>0){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++;}}A(count>0);return[l,t,r-l+1,b-t+1,count];}
async function build(){
 const a=load(root,[390,844]),r=a.run;
 const groups=r('[[0,1,2,3,5,6,4,7],[8,9,13,14,15,16,17,18,20],[10,11,41,42,43,44,60,12],...CampaignProgress.maps.slice(3).map(d=>NightRules.roster(d.id))]');
 const names=r('Object.assign({0:"Скелет",1:"Призрак",2:"Кровавый демон",3:"Падший рыцарь",4:"Лесной мученик",5:"Пепельный рейдер",6:"Хранитель оберега",7:"Морбиус"},MapEnemyNames)');
 A.equal(groups.flat().length,60);A.equal(new Set(groups.flat()).size,60);
 const cv=createCanvas(cell*cols,cell*rows),g=cv.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const manifest=[];
 for(const [region,ids] of groups.entries()){
  // Native regional registrars are loaded by the authoring VM, and native
  // start confirms the exact region owns the selected body.
  r(`main();map=${region};save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';resetArtDensity();p.x=0;p.y=0;`);
  for(const id of ids){
   const boss=[4,7,12].includes(id),late=id>=45&&id<=59,call=boss?`BossArtV2.sprite('${id}',1,0,0,0)`:`${late?'LateSpeciesArt':'MobArtV2'}.sprite(${id},0,0${late?'':',0'})`;
   const s=r(call);A(s&&s.width>0&&s.height>0,`${id} native source`);
   A(r(boss?`BossArtV2.pickKey({type:${id},big:true})==='${id}'`:late?`LateSpeciesArt.draw({type:${id},x:0,y:-30,frozen:1},0,0)`:`MobArtV2.owns({type:${id}})`),`actual renderer source ownership ${id}`);
   const bytes=px(s),[l,t,sw,sh,count]=bounds(bytes,s.width,s.height),k=fit/Math.max(sw,sh),w=sw*k,h=sh*k,x0=(id%cols)*cell,y0=Math.floor(id/cols)*cell;
   // Full (alpha > 0) native silhouette: preserve antialiasing and leave
   // four physical pixels around each 48 CSS-pixel preview.
   g.drawImage(s,l,t,sw,sh,x0+(cell-w)/2,y0+(cell-h)/2,w,h);
   manifest.push({id,region,name:names[id],source:call,sourceWidth:s.width,sourceHeight:s.height,sourceSha256:sha(bytes),crop:[l,t,sw,sh],visiblePixels:count});
  }
 }
 const png=cv.toBuffer('image/png'),webp=await sharp(png).webp({lossless:true,effort:6}).toBuffer();
 const details={cell,cols,rows,fit,atlasSha256:sha(webp),atlasBytes:webp.length,faces:manifest.sort((a,b)=>a.id-b.id)};
 return{webp,png,details};
}
if(require.main===module)build().then(({webp,png,details})=>{const output=path.resolve(process.argv[2]||root);fs.mkdirSync(path.join(output,'art'),{recursive:true});fs.writeFileSync(path.join(output,'art/bestiary-portraits.webp'),webp);fs.writeFileSync(path.join(output,'art/bestiary-portraits-provenance.json'),JSON.stringify(details,null,2)+'\n');if(process.env.QA_ATLAS_PNG)fs.writeFileSync(process.env.QA_ATLAS_PNG,png);console.log('PASS',details.faces.length,'native front poses,',details.atlasBytes,'bytes',details.atlasSha256)}).catch(e=>{console.error(e);process.exit(1)});
module.exports={build};
