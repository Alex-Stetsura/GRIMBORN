/* Native actual upgrade/arsenal card & world parity; candidate only changes menu framing. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=path.resolve(process.argv[2]||root),out=path.resolve(process.argv[3]||'/tmp/grimborn-threads-card-proof'),width=Number(process.env.QA_WIDTH)||390,view=width===390?[390,844]:[844,390];
A(fs.existsSync(path.join(baseline,'index.html')),'baseline checkout');fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),apps=[load(baseline,view),load(root,view)];
const uri=m=>m.match(/href="(data:image\/png;base64,[^"]+)"/)?.[1];const pixel=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,hash=cv=>crypto.createHash('sha256').update(pixel(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,enemies,shots,fx,time,anim,state,save,gold,kills})');
function pairs(code){for(const a of apps)a.run(code);A.equal(state(apps[0]),state(apps[1]));}

function card(a,e){const html=a.get('panel').innerHTML,m=[...html.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)].find(m=>m[2].includes('data-icon="threads"')&&m[2].includes('icon-evolved')===e);A(m,'actual legal threads upgrade');return{html,body:m[2],id:Number(m[1]),uri:uri(m[2])}}
const board=createCanvas(920,625),g=board.getContext('2d');g.fillStyle='#24252b';g.fillRect(0,0,920,625);
function label(t,x,y,size=18){g.font='bold '+size+'px sans-serif';g.fillStyle='#efdfbe';g.fillText(t,x,y)}
label('GRIMBORN / Нити Малькара: настоящие карточки улучшений',18,30,22);label('Оригинал · новая версия с объёмным артефактом · размер 54 px',18,55,15);
let frames=0,unchanged=0;
(async()=>{for(const [row,e] of [false,true].entries()){
 for(const a of apps)a.resetSeed();
 pairs(`main();hero=7;map=0;level=0;start({cinematic:false});gameSettings.graphics="high";gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.x=p.y=0;spawnCD=nextBoss=9999;p.need=1e9;p.cool=999;p.damage=30;p.crit=0;p.lv=4;p.multi=${e?6:2};p.projectileSpeed=${e?224:195};enemies=Array.from({length:6},(_,i)=>({type:0,x:75+i*5,y:(i-3)*20,hp:1000,max:1000,speed:0,big:false,dead:false,hit:0,inv:0,bladeCD:999}));anim=time=0;pause();pauseTab('build');selectWeaponPath('multi');resume();upgrade()`);
 const a=card(apps[0],e),b=card(apps[1],e);A(a.uri&&b.uri);A.equal(a.id,b.id);if(apps[0].run(`MenuIcons.icon('${e?'E':''}threads').width`)===88)A.notEqual(a.uri,b.uri);else if(baseline===root)A.equal(a.uri,b.uri);A.equal(a.html,b.html.replaceAll(b.uri,a.uri),'only actual image changes');
 const icon=apps[1].run(`MenuIcons.icon('${e?'E':''}threads')`);A.equal(icon.width,192);A.equal(icon.height,192);A.equal(b.uri,icon.toDataURL('image/png'));
 pairs(`selectSkill(${a.id});p.cool=0;updateWeapons(0)`);A(apps[1].run(`state==='play'&&p.multi===${e?6:3}&&!!p.evoMulti===${e}`));
 for(let t=0;t<6;t++){pairs('time+=.045;anim+=.045;updatePlayerShots(.045);render()');A.equal(hash(apps[0].nativeGame),hash(apps[1].nativeGame),'whole native world frame exact');frames++}
 pairs('pause();pauseTab("build")');const prior=apps[0].get('panel').innerHTML,after=apps[1].get('panel').innerHTML;A(prior.includes(a.uri)&&after.includes(b.uri));A.equal(prior,after.replaceAll(b.uri,a.uri));
 if(width===390){let y=80+row*228;label(e?'Тайное сплетение · эволюция':'Нити · обычное улучшение',18,y);label('До',18,y+28,14);label('После',210,y+28,14);for(const [j,m] of [a,b].entries()){const im=await loadImage(Buffer.from(m.uri.split(',')[1],'base64'));let x=18+j*192;g.drawImage(im,x,y+34,144,144);g.drawImage(im,x+133,y+40,54,54)}}
 fs.writeFileSync(path.join(out,`${width}-${e?'evo':'base'}-old.html`),a.html);fs.writeFileSync(path.join(out,`${width}-${e?'evo':'base'}-new.html`),b.html);
}
for(const id of apps[1].run('Array.from(MenuIcons.weaponIds)'))for(let hero=0;hero<10;hero++)for(const e of [false,true]){if(id==='multi'&&hero===7)continue;const code=`MenuIcons.arm('${id}',${e},${hero})`;A.equal(apps[0].run(code),apps[1].run(code),id);unchanged++}
for(const id of apps[1].run('Array.from(MenuIcons.passiveIds)')){const code=`MenuIcons.option(['',0,null,true,{id:'${id}',category:'passive'}],2)`;A.equal(apps[0].run(code),apps[1].run(code),id);unchanged++}
for(let id=0;id<10;id++){const code=`MenuIcons.hero(${id})`;A.equal(apps[0].run(code),apps[1].run(code));unchanged++}
if(width===390&&baseline!==root){label('Эталон: родные артефакты GRIMBORN',460,80,15);for(const [j,id] of ['EstarCompass','EfuneralLantern','hammer','EgraveChain'].entries()){const c=apps[1].run(`MenuIcons.icon('${id}')`);g.drawImage(c,460+(j%2)*210,100+Math.floor(j/2)*195,178,178)}label('Механики и кадры боя не изменены.',18,605,15);fs.writeFileSync(path.join(out,'GRIMBORN-threads-card-preview.png'),board.toBuffer('image/png'))}
console.log('PASS',view.join('x'),frames,'exact native world frames, 2 legal menu choices + unchanged arsenal after selecting,',unchanged,'other exact images');})().catch(err=>{console.error(err);process.exit(1)});
