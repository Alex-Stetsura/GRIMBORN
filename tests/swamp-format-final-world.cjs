const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),kind='swamp21',beforeCommit=process.argv[2]||'dcadffe',output=path.resolve(process.argv[3]||kind),type=Number(kind.slice(-2)),mapId=type===21?3:type===30?5:type===38?7:type>=33&&type<=36?6:4,full=type===21||kind.startsWith('fort')||kind==='nec33'||kind==='nec36',moduleName={swamp21:'SwampDrownedArt',cat30:'ChoirGargoyleArt',aby38:'AbyssEyeArt',fort25:'CharcoalLegionaryArt',fort26:'SiegeCrossbowArt',fort27:'AshSmithArt',fort28:'CinderBannerArt',nec33:'SarcophagusGuardArt',nec35:'BurialScarabArt',nec36:'TombPriestArt'}[kind];
const before='qa-baseline';const git=require('node:child_process');
const original=f=>fs.existsSync(beforeCommit)&&fs.statSync(beforeCommit).isDirectory()?fs.readFileSync(path.join(beforeCommit,path.basename(f)),'utf8'):git.execFileSync('git',['-C',root,'show',beforeCommit+':'+f],{encoding:'utf8',maxBuffer:128*1024*1024});
const priorIndex=original('index.html'),priorMob=original('src/mob-art-v2.js');
const readQA=(dir,f)=>dir===before&&f==='index.html'?priorIndex:dir===before&&f==='src/mob-art-v2.js'?priorMob:fs.readFileSync(path.join(root,f),'utf8');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,')
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','readQA',h+';return load;')(require,__dirname,readQA);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');

const cv=createCanvas(780,2*560),g=cv.getContext('2d');
const scenes=[[root,0,[0,3],"Forest reference"],[root,1,[8,16],"Cave reference"],[before,3,[21,22,23,24,45,46],"Swamp: original models / corrected scale"],[root,3,[21,22,23,24,45,46],"Swamp: calibrated 21,22,24,46 / corrected scale"]];
for(const [i,[src,mapId,ids,label]] of scenes.entries()){
 const a=load(src,[390,844]),r=a.run;
 a.resetSeed();r(`main();hero=2;map=${mapId};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.shake=false;gameSettings.particles=false;gameSettings.lighting=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.x=p.y=350;time=400;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;`);
 for(const [j,id] of ids.entries())r(`enemies.push({type:${id},hp:100,max:100,dead:false,x:p.x+(${j%3}-1)*60,y:p.y-130+Math.floor(${j}/3)*80,nightCD:9999,attackAnim:0,nightWarn:0,nightActive:0,nightDash:0,caveDash:0,caveWarn:0})`);
 r('render()');A.equal(a.nativeGame.width,390);A.equal(a.nativeGame.height,844);
 const x=i%2*390,y=Math.floor(i/2)*560;g.fillStyle='#192025';g.fillRect(x,y,390,560);g.fillStyle='#ead8b9';g.font='bold 14px sans-serif';g.fillText(label,x+8,y+18);g.drawImage(a.nativeGame,0,65,390,535,x,y+25,390,535);
}
fs.writeFileSync(output+'-all-six.png',cv.toBuffer('image/png'));
console.log('PASS actual native six Swamp sprite comparison with Huntress and first-two anchors.');
