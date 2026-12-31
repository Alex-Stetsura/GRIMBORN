// Current actual game art inventory at equal comparison scale, no concept art.
// Use beside the pinned maps 1/2 reference before selecting a late-model repair.
const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),out=process.argv[2]||"/tmp/grimborn-roster-review";
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,[390,844]),r=a.run;
const groups=r('[[0,1,2,3,5,6],[8,9,13,14,15,16,17,18,20],[10,11,41,42,43,44,60],...CampaignProgress.maps.slice(3).map(d=>NightRules.roster(d.id))]');
const recurring=[[0,1,2,3,5,6],[8,9],[10,11],...Array.from({length:5},(_,i)=>[21+i*4,22+i*4])],guard=["forest","cave","village","swamp","fortress","cathedral","necropolis","abyss"];
const names=r('CampaignProgress.maps.map(m=>m.name)');
A.equal(groups.reduce((n,x)=>n+x.length,0),57);A.equal(recurring.flat().length,20);
function board(w,h){const cv=createCanvas(w,h),c=cv.getContext("2d");c.fillStyle="#20232a";c.fillRect(0,0,w,h);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";return [cv,c];}
function write(c,t,x,y,size=16){c.font="bold "+size+"px sans-serif";c.fillStyle="#e9ddc9";c.fillText(t,x,y);}
for(const group of [0,1]){
 const [cv,c]=board(1700,1320);write(c,"GRIMBORN / ordinary actors · native model + exact logical gameplay size",20,30,22);
 for(let row=0;row<4;row++){const m=group*4+row,y=45+row*315;r(`main();map=${m};save.campaign.unlocked.fill(true);start({cinematic:false})`);write(c,(m+1)+". "+names[m],20,y+20,20);
  for(const [i,id] of groups[m].entries()){
   const x=17+i*185,s=r(`(${id}>=45&&${id}<=59)?LateSpeciesArt.sprite(${id},0,0):MobArtV2.sprite(${id},0,0,0)`),act=r(`(${id}>=45&&${id}<=59)?LateSpeciesArt.sprite(${id},0,3):MobArtV2.sprite(${id},0,0,1)`),size=r(`(${id}>=45&&${id}<=59)?LateSpeciesArt.size(${id}):MobArtV2.displaySize(${id})`);A(s&&act,id);
   c.drawImage(s,x+55-size/2,y+38,size,size);c.drawImage(s,x+2,y+93,124,124);c.drawImage(act,x+117,y+125,60,60);write(c,"ID "+id+" · "+s.width+"px",x+8,y+244,15);
  }
  c.strokeStyle="#4a5050";c.beginPath();c.moveTo(20,y+278);c.lineTo(1680,y+278);c.stroke();
 }fs.writeFileSync(out+"-ordinary-"+(group+1)+".png",cv.toBuffer("image/png"));
}
const [cv,c]=board(1600,1930);write(c,"GRIMBORN / recurring bosses and final Guardians · current native actual game models",20,30,22);
for(let m=0;m<8;m++){
 const y=45+m*234;r(`main();map=${m};save.campaign.unlocked.fill(true);start({cinematic:false})`);write(c,(m+1)+". "+names[m],20,y+22,20);
 for(const [i,id] of recurring[m].entries()){
  const x=15+i*180,s=r(`BossArtV2.sprite("${id}",1,0,0,0)`);A(s,id);c.drawImage(s,x+12,y+36,106,106);write(c,"ID "+id+" / "+s.width+"px",x+7,y+164,14);
 }
 const x=1145,s=r(`BossArtV2.sprite("${guard[m]}",1,0,0,0)`),s2=r(`BossArtV2.sprite("${guard[m]}",3,0,0,0)`);A(s&&s2);
 c.drawImage(s,x,y+34,160,160);c.drawImage(s2,x+180,y+34,160,160);write(c,"Guardian I · III",x,y+213,16);
 c.strokeStyle="#4a5050";c.beginPath();c.moveTo(20,y+230);c.lineTo(1580,y+230);c.stroke();
}fs.writeFileSync(out+"-bosses.png",cv.toBuffer("image/png"));
console.log("PASS actual roster 57 ordinary; 20 recurring; 8 Guardians in two phases.",out);
