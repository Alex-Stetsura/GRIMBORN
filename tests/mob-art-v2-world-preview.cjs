/* Native raster fixture: load actual game index and real renderer; eight map scenes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
const {createCanvas}=require('@napi-rs/canvas');
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
const a=new Function('require','__dirname','createCanvas',h+';return load;')(require,__dirname,createCanvas)(root,[390,844]),r=a.run;
const sheet=createCanvas(390*4,380*2),g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
const maps=[[0,1,2,3,4,5,6],[8,9,13,14,15,16,17,18,20],[10,11,12],[21,22,23,24],[25,26,27,28],[29,30,31,32],[33,34,35,36],[37,38,39,40]],names=['Лес','Пещера','Деревня','Топи','Крепость','Собор','Некрополь','Бездна'];
for(let i=0;i<8;i++){
 r(`main();hero=0;level=0;map=${i};start();map=${i};p.x=350;p.y=350;enemies.length=0;spawnCD=99999;nextBoss=99999;`);
 for(const [j,id] of maps[i].entries())r(`enemies.push({type:${id},x:p.x+(${j}%3-1)*63,y:p.y+Math.floor(${j}/3)*68-75,hp:100,max:100,attackAnim:${j%3===0?.28:0},dead:false,flankLane:${j}})`);
 r('render()');const cv=a.get('game');assert(cv.width>100&&cv.height>100);assert(cv.toBuffer('image/png').length>2500);
 const x=(i%4)*390,y=Math.floor(i/4)*380;g.drawImage(cv,0,Math.floor(cv.height*.28),cv.width,Math.floor(cv.height*.45),x,y,390,380);g.fillStyle='#dbc39c';g.font='14px serif';g.fillText(names[i],x+8,y+18);
}
fs.writeFileSync(process.env.MOB_ART_WORLD_PREVIEW||'/tmp/grimborn-mob-world-v2.png',sheet.toBuffer('image/png'));console.log('PASS real native Canvas render on all eight maps at mobile 390×844; all new ordinary models on actual game index.');
