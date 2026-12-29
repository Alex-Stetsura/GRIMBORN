const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",h+";return load;")(require,__dirname),r=load(root).run;
const result=JSON.parse(r(`JSON.stringify((()=>{
 function inside(points,x,y){if(!points)return true;let on=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)on=!on;}return on;}
 let checked=0,blocked=0,clipped=0,errors=[],cached=0,configs=0,maxVertices=0,totalVertices=0;
 for(let land=0;land<8;land++){
  map=land;const objects=LocationGeometry.cell(land,1,1).blocks.slice(0,3);
  for(const block of objects)for(const pt of [{x:block.x-10,y:block.y+block.h/2},{x:block.x+block.w+10,y:block.y+block.h/2},{x:block.x+block.w/2,y:block.y-10},{x:block.x+block.w/2,y:block.y+block.h+10}])for(const radius of [68,88,116]){
   if(LocationGeometry.blocked(map,pt.x,pt.y,0))continue;
   const q={target:pt,radius},poly=BellPressureArt.cover(q);
   configs++;if(poly&&poly===BellPressureArt.cover(q))cached++;maxVertices=Math.max(maxVertices,poly?.length||0);totalVertices+=poly?.length||0;
   for(let j=0;j<360;j++){const a=(j+.37)*Math.PI/180;for(const f of [.25,.5,.75,.99]){
    const dx=Math.cos(a)*radius*f,dy=Math.sin(a)*radius*f,expected=!LocationGeometry.firstBlock(map,pt.x,pt.y,dx,dy,0),actual=inside(poly,pt.x+dx,pt.y+dy);
    checked++;if(!expected)blocked++;if(!actual)clipped++;
    if(expected!==actual&&errors.length<20)errors.push({map,block:block.kind,pt,radius,j,f,expected,actual});
   }}
  }
 }
 return {checked,blocked,clipped,configs,cached,maxVertices,averageVertices:totalVertices/configs,errors};})())`));
console.log(JSON.stringify(result,null,2));
assert(result.configs>200&&result.cached===result.configs&&result.blocked>10000&&result.errors.length===0);
