/* Native actual upgrade/arsenal card & world parity; candidate only changes menu framing. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=path.resolve(process.argv[2]||''),out=path.resolve(process.argv[3]||'/tmp/grimborn-raven-card-proof'),width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
A(fs.existsSync(path.join(baseline,'index.html')),'exact TEST.166 baseline');fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),apps=[load(baseline,view),load(root,view)];
const uri=m=>m.match(/href="(data:image\/png;base64,[^"]+)"/)?.[1];const pixel=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(pixel(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,enemies,shots,fx,time,anim,state,save,gold,kills})');
function pairs(code){for(const a of apps)a.run(code);A.equal(state(apps[0]),state(apps[1]));}
const native=apps[1].run('document'),orig=native.createElement,draws=[];
native.createElement=function(...args){const result=orig.apply(native,args);if(args[0]==='canvas'){const ctx=result.getContext('2d'),old=ctx.drawImage.bind(ctx);ctx.drawImage=function(src,...d){if(result.width===192&&result.height===192)draws.push({src,d});return old(src,...d)}}return result};
function actualCard(a,e){const html=a.get('panel').innerHTML,m=[...html.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)].find(m=>m[2].includes('data-icon="raven"')&&m[2].includes('icon-evolved')===e);A(m,'real offered Raven');return{html,body:m[2],id:Number(m[1]),uri:uri(m[2])}}
function bounds(cv){const p=pixel(cv);let l=cv.width,t=cv.height,r=-1,b=-1,count=0;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(p[(y*cv.width+x)*4+3]>16){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++}return{l,t,r,b,w:r-l+1,h:b-t+1,count}}
const gboard=createCanvas(1000,530),bg=gboard.getContext('2d');bg.fillStyle='#24252b';bg.fillRect(0,0,1000,530);bg.fillStyle='#efdfbe';bg.font='bold 22px sans-serif';bg.fillText('GRIMBORN / настоящие карточки «Чёрные вороны»',20,31);bg.font='15px sans-serif';bg.fillText('Действительные PNG из выбора улучшения; рядом — тот же кадр игры.',20,56);
let frames=0,unchanged=0;
(async()=>{for(const [row,e] of [false,true].entries()){
 for(const a of apps)a.resetSeed();
 const d0=draws.length;
 pairs(`main();hero=2;map=0;level=0;start({cinematic:false});gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.lv=4;p.raven=${e?5:1};p.farHunt=${e?3:0};p.ravenCD=999;enemies=Array.from({length:6},(_,i)=>({type:0,x:75+i*5,y:(i-3)*20,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}));anim=time=0;pause();pauseTab('build');selectWeaponPath('raven');resume();upgrade()`);
 const a=actualCard(apps[0],e),b=actualCard(apps[1],e);A(a.uri&&b.uri);A.equal(a.id,b.id);A.notEqual(a.uri,b.uri);A.equal(a.html,b.html.replaceAll(b.uri,a.uri),'only actual image changes');
 const src=apps[1].run(`WeaponPhysicalArt.sprite('raven',${e},0)`),oldSrc=apps[0].run(`WeaponPhysicalArt.sprite('raven',${e},0)`);A.equal(hash(src),hash(oldSrc),'native approved source exact');
 const cardPrev=apps[0].run(`MenuIcons.icon('${e?'E':''}raven')`),cardNext=apps[1].run(`MenuIcons.icon('${e?'E':''}raven')`);A.equal(a.uri,cardPrev.toDataURL('image/png'));A.equal(b.uri,cardNext.toDataURL('image/png'));
 const sourceCalls=draws.slice(d0).filter(x=>x.src===src);A.equal(sourceCalls.length,1,'actual card constructed exactly once from native source');A.equal(sourceCalls[0].d.length,8,'alpha crop');A(Math.abs(sourceCalls[0].d[6]/sourceCalls[0].d[7]-sourceCalls[0].d[2]/sourceCalls[0].d[3])<1e-8,'aspect ratio preserved');
 const x=bounds(cardPrev),y=bounds(cardNext);A(y.count>x.count*2&&y.h>x.h*1.8&&Math.abs((y.l+y.r)/2-95.5)<2&&Math.abs((y.t+y.b)/2-95.5)<2,'readable larger centred silhouette');
 console.log('actual card',String(e),x,y);
 pairs(`selectSkill(${a.id});p.ravenCD=0;updateWeapons(0)`);A(apps[1].run(`state==='play'&&p.raven===${e?5:2}&&p.evoRaven===${e}&&shots.some(s=>s.kind==='raven'&&!!s.evolution===${e})`));
 for(let t=0;t<6;t++){pairs('time+=.045;anim+=.045;updatePlayerShots(.045);render()');A.equal(hash(apps[0].nativeGame),hash(apps[1].nativeGame),'whole native world frame exact');frames++}
 pairs('pause();pauseTab("build")');const prior=apps[0].get('panel').innerHTML,after=apps[1].get('panel').innerHTML;A(prior.includes(a.uri)&&after.includes(b.uri));A.equal(prior,after.replaceAll(b.uri,a.uri));
 if(width===390){const yy=80+row*222;bg.fillStyle='#efdfbe';bg.font='bold 18px sans-serif';bg.fillText(e?'Погребальная стая · эволюция':'Чёрные вороны · обычное',20,yy);bg.font='14px sans-serif';bg.fillText('До',20,yy+22);bg.fillText('После',205,yy+22);bg.fillText('Реальный бой (пиксели совпали)',410,yy+22);
  for(const [j,m] of [a,b].entries()){const im=await loadImage(Buffer.from(m.uri.split(',')[1],'base64'));const xx=20+j*185;bg.drawImage(im,xx,yy+30,144,144);bg.drawImage(im,xx+130,yy+32,40,40);}
  const cv=apps[1].nativeGame,r=apps[1].run,sx=cv.width/r('W'),sy=cv.height/r('H');bg.drawImage(cv,(r('W')/2-35)*sx,(r('H')/2-62)*sy,145*sx,124*sy,410,yy+28,360,170);}
 fs.writeFileSync(path.join(out,`${width}-${e?'evo':'base'}-old.html`),a.html);fs.writeFileSync(path.join(out,`${width}-${e?'evo':'base'}-new.html`),b.html);
}
for(const id of apps[1].run('Array.from(MenuIcons.weaponIds)'))for(let hero=0;hero<10;hero++)for(const e of [false,true]){if(id==='raven')continue;const code=`MenuIcons.arm('${id}',${e},${hero})`;A.equal(apps[0].run(code),apps[1].run(code),id);unchanged++}
for(const id of apps[1].run('Array.from(MenuIcons.passiveIds)')){const code=`MenuIcons.option(['',0,null,true,{id:'${id}',category:'passive'}],2)`;A.equal(apps[0].run(code),apps[1].run(code),id);unchanged++}
for(let id=0;id<10;id++){const code=`MenuIcons.hero(${id})`;A.equal(apps[0].run(code),apps[1].run(code));unchanged++}
if(width===390)fs.writeFileSync(path.join(out,'raven-menu-proof.png'),gboard.toBuffer('image/png'));
console.log('PASS',view.join('x'),frames,'exact native world frames, 2 legal menu choices + unchanged arsenal after selecting,',unchanged,'other exact images');})().catch(err=>{console.error(err);process.exit(1)});
