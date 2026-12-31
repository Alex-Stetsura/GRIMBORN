const A=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),native=require("./guardian-native-harness.cjs");
const output=process.argv[2];const names=[],all=new Set(),rows=[];
const view=[390,844],a=native.load(root,view),r=a.run;
const tileW=280,tileH=396,board=createCanvas(tileW*4,tileH*4),g=board.getContext("2d");
for(let m=0;m<8;m++){
 r(`main();map=${m};hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.shake=false;gameSettings.particles=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;time=1800;anim=1800;spawnFinalGuardian();boss.x=p.x+25;boss.y=p.y;boss.warn=0;boss.attackAnim=0;boss.specialActive=0;`);
 A(r('boss.finalGuardian&&boss.guardianMap=== '+m));
 const title=r('boss.bossTitle'),mapName=r('CampaignProgress.maps[map].name');names.push(title);
 const phases=new Set();
 for(const phase of [1,2,3]){
  r(`boss.phase=${phase};boss.hp=boss.max*${phase===1?1:phase===2?.55:.2};boss.warn=0;boss.specialActive=0;var beforeArt=JSON.stringify(boss)`);
  const result=native.capture(a,'drawFinalGuardian(boss,W/2,H/2)');A(!all.has(result.hash),'actual native body pixels repeated across guardian/phase');all.add(result.hash);phases.add(result.hash);
  A(r('JSON.stringify(boss)===beforeArt'),'native draw mutated gameplay');
  if(phase===1||phase===3){
   r('render()');
   const [x,y]=JSON.parse(r('JSON.stringify([X(boss.x)*canvas.width/W,Y(boss.y)*canvas.height/H])'));
   const col=m%4,row=Math.floor(m/4)*2+(phase===3?1:0),tx=col*tileW,ty=row*tileH;
   g.fillStyle='#15141b';g.fillRect(tx,ty,tileW,tileH);g.fillStyle='#e2d4b8';g.font='bold 14px sans-serif';g.textAlign='left';g.fillText((m+1)+'. '+mapName,tx+8,ty+17);
   g.font='12px sans-serif';g.fillStyle='#c2b9ae';g.fillText('QA · ФАЗА '+phase,tx+8,ty+32);
   const sx=Math.max(0,Math.min(view[0]-tileW,Math.round(x-tileW/2))),sy=Math.max(0,Math.min(view[1]-350,Math.round(y-280)));
   g.drawImage(a.nativeGame,sx,sy,tileW,350,tx,ty+38,tileW,350);
  }
  rows.push({map:m+1,title,phase,visible:result.visible,sha:result.hash});
 }
 A.equal(phases.size,3);
}
A.equal(new Set(names).size,8);A.equal(all.size,24);
if(output)fs.writeFileSync(output,board.toBuffer('image/png'));
console.log(JSON.stringify({distinctGuardians:names.length,phasePixels:all.size,nativeViewport:view,physicalIPhone:false,rows},null,2));
