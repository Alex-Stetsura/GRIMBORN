/* Actual native raster coverage for every current ordinary spawn identity.
   This supersedes the obsolete 37 × 80px assertion: the approved current
   roster has native 80,112,128 and 192px models at independent game scales. */
const A=require("node:assert/strict"),path=require("node:path"),crypto=require("node:crypto"),root=path.resolve(__dirname,".."),native=require("./guardian-native-harness.cjs");
const a=native.load(root,[390,844]),r=a.run;
const groups=JSON.parse(r('JSON.stringify([[0,1,2,3,5,6],[8,9,13,14,15,16,17,18,20],[10,11,41,42,43,44,60],...CampaignProgress.maps.slice(3).map(d=>NightRules.roster(d.id))])'));
const row=groups.flat(),allIdle=new Set(),dimensions={},coverage=[];
function digest(cv){
 A(cv&&[80,112,128,192].includes(cv.width)&&cv.width===cv.height);
 const px=cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data;
 let visible=0;for(let i=3;i<px.length;i+=4)if(px[i]>16)visible++;
 A(visible>50,"missing actual body pixels");
 dimensions[cv.width]=(dimensions[cv.width]||0)+1;
 return crypto.createHash('sha256').update(px).digest('hex');
}
A.equal(row.length,57);A.equal(new Set(row).size,57);
for(const id of row){
 const late=id>=45&&id<=59,walkCounts=[],attackCounts=[];
 if(!late){A(r(`MobArtV2.owns({type:${id},big:false})`));A(!r(`MobArtV2.owns({type:${id},big:true})`));}
 const frame=(d,f,action=0)=>digest(r(late?`LateSpeciesArt.sprite(${id},${d},${f})`:`MobArtV2.sprite(${id},${d},${f},${action})`));
 for(let d=0;d<4;d++){
  const walk=new Set();for(let i=0;i<(late?2:6);i++)walk.add(frame(d,i));
  const idle=frame(d,0),prep=late?frame(d,2):frame(d,0,1),release=late?frame(d,3):frame(d,1,2);
  A(walk.size>=2,`ordinary ${id} facing ${d} lacks moving bodies`);
  A(prep!==idle&&release!==idle&&prep!==release,`ordinary ${id} facing ${d} lacks two distinct actual attack poses`);
  if(!d){A(!allIdle.has(idle),"ordinary identity reuses exact idle pixels "+id);allIdle.add(idle);}
  walkCounts.push(walk.size);attackCounts.push(2);
 }
 coverage.push({id,walkCounts,attackCounts});
}
A.equal(allIdle.size,57);
A.deepEqual(JSON.parse(r('JSON.stringify(MobArtV2.ids.filter(x=>![0,1,2,3,5,6,8,9,10,11,13,14,15,16,17,18,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,60].includes(x)))')),[4,12]);
console.log(JSON.stringify({ordinary:57,directions:228,minimumWalkPoses:2,distinctPrepRelease:456,dimensions,coverage},null,2));
