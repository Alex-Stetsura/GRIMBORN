/* Native actual side-secret camera and interaction parity. QA_WIDTH=390/844 node tests/side-secret-vessels-native.cjs <exact TEST.149> [proof] */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root),only=process.env.QA_BEFORE==='1',view=Number(process.env.QA_WIDTH)===844?[844,390]:[390,844];
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),old=load(before,view),app=only?null:load(root,view),apps=only?[old]:[old,app];
const snap=`JSON.stringify({p,sideQuest:{id:sideQuest.id,phase:sideQuest.phase,discovered:sideQuest.discovered,x:sideQuest.x,y:sideQuest.y},sideSecret,markers:sideQuestMarkers(),gold,state,time,save})`;
const prep=m=>`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.renderResolution='auto';gameSettings.lighting=false;gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=999999;p.need=p.cool=1e9;enemies=[];shots=[];fx=[];time=300;anim=.18;encounterPlan=null;randomEncounter=null;p.x=sideSecret.x;p.y=sideSecret.y+56;`;
const names=['Лес','Пещера','Деревня','Болота','Крепость','Собор','Некрополь','Бездна'];
const board=createCanvas(only?640:1280,950),g=board.getContext('2d');g.fillStyle='#20232a';g.fillRect(0,0,board.width,board.height);g.fillStyle='#e9ddc9';g.font='bold 20px sans-serif';g.fillText('GRIMBORN · Тайники экспедиций · реальные кадры',12,24);g.font='14px sans-serif';g.fillText('Охотница и реальные тайники на каждой карте; одинаковые координаты, размеры и камера',12,46);
function xy(a){return a.run('[X(sideSecret.x),Y(sideSecret.y),W,H]');}
function pixels(a){const cv=a.nativeGame;return cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;}
function crop(a,x,y){const cv=a.nativeGame,[xx,yy,W,H]=xy(a),sx=cv.width/W,sy=cv.height/H;const sw=143,sh=101;g.imageSmoothingEnabled=false;g.drawImage(cv,(xx-sw/2)*sx,(yy-45)*sy,sw*sx,sh*sy,x,y,310,204);}
let steps=0,frames=0;
function pair(code){for(const a of apps)a.run(code);if(!only)A.equal(old.run(snap),app.run(snap));steps++;}
function compare({changed=true}={}){if(only)return;const [x,y,W,H]=xy(old),a=pixels(old),b=pixels(app),cw=old.nativeGame.width,ch=old.nativeGame.height,sx=cw/W,sy=ch/H;A.equal(pixels(app).length,a.length);let diff=0;for(let i=0;i<a.length;i+=4){if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3])continue;diff++;const o=i>>2,px=(o%cw)/sx,py=Math.floor(o/cw)/sy;A(px>=x-27&&px<=x+27&&py>=y-30&&py<=y+11,`unexpected render change outside secret footprint (${px},${py}) vs (${x},${y})`);}A(changed?diff>10:diff===0,`expected ${changed?'visible cache change':'exact unchanged frame'}, diff=${diff}`);frames++;}
for(let m=0;m<8;m++){
 for(const a of apps)a.resetSeed();pair(prep(m));A(old.run('sideSecret.phase==="waiting"&&!sideSecret.discovered&&sideQuestMarkers().length===0'));
 pair('render()');compare();const row=Math.floor(m/2),col=m%2,xx=col*(only?320:640),yy=65+row*220;g.font='bold 15px sans-serif';g.fillStyle='#e9ddc9';g.fillText(names[m]+' · До',xx+4,yy);crop(old,xx+4,yy+7);if(!only){g.fillText(names[m]+' · После',xx+324,yy);crop(app,xx+324,yy+7);}
 // Legal discovery at original radius 115, real interact only inside 29.
 pair('sideQuestUpdate(.04);render()');A(old.run('sideSecret.discovered&&sideQuestMarkers().some(q=>q.symbol==="◇")&&!sideQuestInteraction()'));compare();
 pair('p.x=sideSecret.x;p.y=sideSecret.y+12;sideQuestUpdate(.04)');A(old.run('sideQuestInteraction()&&state==="sideQuest"'));if(!only)A(app.run('sideQuestInteraction()&&state==="sideQuest"'));if(!only)A.equal(old.run(snap),app.run(snap));
 const prev=old.run('[gold,p.xp]');pair('resolveSideQuest(sideSecret.id,true)');A(old.run('sideSecret.phase==="done"&&sideSecret.rewarded'));A.equal(old.run('gold'),prev[0]+old.run('Economy.amount(20)'));A.equal(old.run('p.xp'),prev[1]+8);pair('sideQuestGrant(sideSecret);render()');A.equal(old.run('gold'),prev[0]+old.run('Economy.amount(20)'));compare({changed:false});
 // The ordinary quest location and all unrelated props stay pixel exact.
 pair('p.x=sideQuest.x;p.y=sideQuest.y+60;render()');compare({changed:false});
 console.log('PASS map',m+1,names[m], 'cache discovery/reward/ordinary site');
}
if(process.argv[3])fs.writeFileSync(process.argv[3],board.toBuffer('image/png'));
console.log(`PASS ${view.join('×')}: ${steps} actual paired states, ${frames} native frame comparisons, eight one-time rewards and original unrelated quest frames.`);
