const fs=require("fs"),path=require("path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),out=process.argv[2]||"/tmp/recurring-distinct-turns";
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const setupSource=fs.readFileSync(path.join(__dirname,"recurring-distinct-turns.cjs"),"utf8").split("function setup(id,crowd=true)")[1].split("for(const hz of [22,60])")[0];
const setup=new Function("load","path","__dirname","return function setup(id,crowd=true)"+setupSource)(load,path,__dirname);
function prepare(id){const a=setup(id),r=a.run;r('gameSettings.graphics="high";gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();render()');A.equal(a.nativeGame.width,390);A.equal(a.nativeGame.height,844);return a;}
function board(n){const cv=createCanvas(390*n,844+30),g=cv.getContext("2d");return{cv,capture(i,a,label){a.run('render()');g.fillStyle="#15161b";g.fillRect(i*390,0,390,30);g.fillStyle="#e9ddc9";g.font="bold 14px sans-serif";g.fillText(label,i*390+10,20);g.drawImage(a.nativeGame,i*390,30,390,844);}};}
const dt=1/60;
let a=prepare(2),r=a.run,b=board(4);
b.capture(0,a,"1 · Пепельный палач");
r('trigger(1/60);until(land,1/60)');A(r('land.length===1'));b.capture(1,a,"2 · Уголёк заряжается");
r('var emberAt=land[0].point,dashDx=emberAt.x-p.x,dashDy=emberAt.y-p.y,dashD=Math.hypot(dashDx,dashDy);mx=dashDx/dashD;my=dashDy/dashD;dash();for(let i=0;i<30&&!kicks.length;i++)tick(1/60);stop();for(let i=0;i<3;i++)tick(1/60)');A(r('kicks.length===1&&!flares.length'));b.capture(2,a,"3 · Реальный рывок отбрасывает");
a=prepare(2);r=a.run;r('trigger(1/60);until(flares,1/60);for(let i=0;i<6;i++)tick(1/60)');A(r('flares.length===1'));b.capture(3,a,"4 · Если не сбить — осколки");
fs.writeFileSync(out+"-ash.png",b.cv.toBuffer("image/png"));
a=prepare(3);r=a.run;b=board(4);b.capture(0,a,"1 · Падший маршал");
r('trigger(1/60);render()');A(r('starts.length===1'));b.capture(1,a,"2 · Фиксирует щит / направление");
r('until(live,1/60);var s=shoot();for(let i=0;i<120&&!blocks.length;i++)tick(1/60)');A(r('blocks.length===1&&s.life<=0'));b.capture(2,a,"3 · Реальная стрела блокируется");
r('var safe=starts[0].safe;for(let i=0;i<50&&RecurringDistinctTurns.active();i++)walk(safe,1/60);var before=b.hp,flank=shoot();for(let i=0;i<45&&flank.life>0;i++)walk(safe,1/60)');A(r('b.hp<before'));b.capture(3,a,"4 · Обход и попадание сбоку");
fs.writeFileSync(out+"-marshal.png",b.cv.toBuffer("image/png"));
a=prepare(21);r=a.run;b=board(4);b.capture(0,a,"1 · Великий утопленник");
r('trigger(1/60)');A(r('starts.length===1'));b.capture(1,a,"2 · Открывает текущий канал");
r('until(live,1/60);var carrier=enemies.find(e=>!e.big&&!e.elite&&e.type===21);Object.assign(carrier,{x:starts[0].a.x,y:starts[0].a.y+25});for(let i=0;i<25;i++)tick(1/60)');A(r('currentContacts.some(v=>v.player)&&currentContacts.some(v=>v.actor)'));b.capture(2,a,"3 · Реальные тела сносит течением");
a=prepare(21);r=a.run;r('trigger(1/60);var safe=starts[0].safe;for(let i=0;i<72;i++)walk(safe,1/60);stop();until(live,1/60);for(let i=0;i<10;i++)tick(1/60)');A(r('!currentContacts.some(v=>v.player)&&dist(p,safe)<3'));b.capture(3,a,"4 · Выход в сторону без сноса");
fs.writeFileSync(out+"-drowned.png",b.cv.toBuffer("image/png"));
console.log("PASS actual native 390x844 full renderer for 3 unique turn paths, real dash, physical arrow and active channel.");
