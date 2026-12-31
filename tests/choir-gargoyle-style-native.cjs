/* Compare the current native model against exact TEST.100 (not pre-HD art). */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),git=require('node:child_process'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before='qa-before-toon-gargoyle',commit='1395cfc9e90f7c22af761fbef6eee7c99bca0c4b';
const files=[1,2,3].map(p=>`src/recurring-hd-boss-30-p${p}.js`),original=new Map(files.map(f=>[f,git.execFileSync('git',['-C',root,'show',commit+':'+f],{encoding:'utf8',maxBuffer:10e6})]));
const readQA=(dir,f)=>dir===before&&original.has(f)?original.get(f):fs.readFileSync(path.join(root,f),'utf8');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')").replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','readQA',h+';return load;')(require,__dirname,readQA),a=load(root,[390,844]),b=load(before,[390,844]),r=a.run,q=b.run;
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
for(const v of [r,q])v('main();hero=2;map=5;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});');
let changed=0,other=0;for(let p=1;p<=3;p++)for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let act=0;act<3;act++){
 const s=`BossArtV2.sprite("30",${p},${d},${f},${act})`;A.notEqual(hash(r(s)),hash(q(s)));changed++;}
for(const id of ['0','4','8','9','10','11','12','21','22','25','26','29','33','34','37','38','forest','cave','village','swamp','fortress','cathedral','necropolis','abyss']){
 for(let p=1;p<=3;p++)for(let d=0;d<4;d++)for(let act=0;act<3;act++){const s=`BossArtV2.sprite("${id}",${p},${d},0,${act})`;A.equal(hash(r(s)),hash(q(s)));other++;}}
A.equal(r('BossArtV2.labelHeight({big:true,type:30})'),q('BossArtV2.labelHeight({big:true,type:30})'));
const board=createCanvas(1070,352),g=board.getContext('2d');g.fillStyle='#24232b';g.fillRect(0,0,board.width,board.height);g.fillStyle='#e7d4be';g.font='bold 17px sans-serif';g.fillText('GRIMBORN · Горгулья хора · сравнение реальных игровых кадров, один масштаб',12,23);g.font='13px sans-serif';
for(const [i,n,id] of [[0,'Лес · Маршал','0'],[1,'Пещера · Тролль','8'],[2,'Пещера · Слизень','9']]){g.drawImage(r(`BossArtV2.sprite("${id}",1,0,0,0)`),i*125+10,45,106,106);g.fillText(n,i*125+6,163);}
g.fillText('Эталон: оригинальные карты 1–2',10,185);
for(let p=1;p<=3;p++){const x=385+(p-1)*225;g.fillText('Фаза '+p,x,42);g.drawImage(q(`BossArtV2.sprite("30",${p},0,0,0)`),x,53,106,106);g.drawImage(r(`BossArtV2.sprite("30",${p},0,0,0)`),x+106,53,106,106);g.fillText('ДО',x+35,170);g.fillText('ПОСЛЕ',x+130,170);g.drawImage(r(`BossArtV2.sprite("30",${p},0,0,2)`),x+54,193,106,106);g.fillText('Атака · тот же масштаб',x+23,315);}
fs.writeFileSync(process.argv[2]||'/tmp/GRIMBORN-gargoyle-native-before-after.png',board.toBuffer('image/png'));
console.log(JSON.stringify({changedActionStates:changed,otherBossStatesExactlyUnchanged:other,logicalSize:r('BossArtV2.labelHeight({big:true,type:30})'),physicalIPhone:false},null,2));
