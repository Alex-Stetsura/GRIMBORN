const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),out=process.argv[2]||"crypt-native",only=process.argv[3];
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
function setup(id,w,h,crowd=true){
 const a=load(root,[w,h]),r=a.run;
 r(`main();map=${id===38?7:6};hero=2;level=0;start({cinematic:false});if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=${id===33?0:1};spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 if(${id}!==38){
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50)for(let d=0;d<4&&!found;d++){
  const angle=d*Math.PI/2;Object.assign(p,{x,y});Object.assign(b,{x:x-Math.cos(angle)*104,y:y-Math.sin(angle)*104});
  if(LocationGeometry.blocked(map,p.x,p.y,12)||LocationGeometry.blocked(map,b.x,b.y,24))continue;
  const q=CryptRecurringTurns.preview(b);if(q)found={x:p.x,y:p.y,bx:b.x,by:b.y};
 }
 }else{
 const cols=LocationGeometry.query(map,-700,-700,700,700,true).filter(o=>o.kind==="abyssColumn"||o.kind==="voidObelisk");
 for(const o of cols){if(found)break;const cx=o.x+o.w/2,cy=o.y+o.h/2;for(let i=0;i<16&&!found;i++){const a=i*Math.PI/8;Object.assign(p,{x:cx+Math.cos(a)*110,y:cy+Math.sin(a)*110});if(LocationGeometry.blocked(map,p.x,p.y,12))continue;
 for(let j=0;j<16&&!found;j++){const v=j*Math.PI/8;Object.assign(b,{x:p.x+Math.cos(v)*105,y:p.y+Math.sin(v)*105});if(LocationGeometry.blocked(map,b.x,b.y,24))continue;const q=CryptRecurringTurns.preview(b);if(q)found={x:p.x,y:p.y,bx:b.x,by:b.y};}
 }}
 }
 if(!found)throw Error("no clear actual route "+${id});Object.assign(p,{x:found.x,y:found.y});Object.assign(b,{x:found.bx,y:found.by});
 if(${crowd})for(let i=0;i<36;i++){const n=enemies.length;spawn();if(enemies.length===n)spawn(false,map===6?33:37);if(enemies.length===n)throw Error("crowd rejected");const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*255,p.y+Math.sin(angle)*255,12));}
 var starts=[],ends=[],live=[],locks=[],recover=[],hurts=[];GameEvents.on("boss:crypt-turn-start",v=>starts.push(v));GameEvents.on("boss:crypt-turn-end",v=>ends.push(v));GameEvents.on("boss:crypt-turn-live",v=>live.push(v));GameEvents.on("boss:crypt-lens-lock",v=>locks.push(v));GameEvents.on("boss:crypt-turn-recover",v=>recover.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<500&&!list.length;i++)tick(d);}
 `);return a;
}

const summary=[];
for(const [w,h] of (only==="390"?[[390,844]]:only==="844"?[[844,390]]:[[390,844],[844,390]]))for(const id of [33,34,38]){
 const a=setup(id,w,h),r=a.run;
 r('gameSettings.graphics="high";gameSettings.particles=false;gameSettings.lighting=true;gameSettings.shake=false;resetArtDensity();render()');A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);
 const cv=createCanvas(w*3,h+32),g=cv.getContext('2d');
 function capture(i,t){g.fillStyle="#15161b";g.fillRect(i*w,0,w,32);g.fillStyle="#e9ddc9";g.font="bold 14px sans-serif";g.fillText(t,i*w+10,20);g.drawImage(a.nativeGame,i*w,32,w,h);}
 capture(0,"1 · Исходный бой");
 r('trigger(1/60);for(let i=0;i<27;i++)tick(1/60);render()');
 capture(1,id===33?"2 · Крышка гробницы":id===34?"2 · Сломанная ось":"2 · Ирис летит к обелиску");
 if(id===38){r('till(1/60,locks);till(1/60,live);for(let i=0;i<5;i++)tick(1/60);render()');}
 else {r('till(1/60,live);for(let i=0;i<24&&!ends.length;i++)tick(1/60);render()');}
 A(r('CryptRecurringTurns.active()'));
 capture(2,id===33?"3 · Реальная крышка укрытия":id===34?"3 · Поворот вокруг оси":"3 · Луч с реального обелиска");
 if(id===34||id===38){
  const q=r('BossArtV2.deathSnapshot(b)'),actual=r('BossArtV2.spriteForSnapshot(BossArtV2.deathSnapshot(b))'),original=r('(()=>{const q=BossArtV2.deathSnapshot(b);return BossArtV2.sprite(q.key,q.phase,q.dir,q.frame,q.action,q.armDetached)})()');A(q.cryptForm===(id===34?"wheel":"iris"));if(id===34||q.dir!==2)A.notEqual(hash(actual),hash(original));A.equal(actual.width,original.width);A.equal(hash(actual),hash(r('BossArtV2.spriteForSnapshot(BossArtV2.deathSnapshot(b))')));
  summary.push({id,viewport:[w,h],actualForm:q.cryptForm,dir:q.dir,fromSource:true});
 }
 fs.writeFileSync(out+"-"+id+"-"+w+".png",cv.toBuffer("image/png"));
}
console.log(JSON.stringify({summary,nativeRenderer:true,physicalIPhone:false},null,2));
