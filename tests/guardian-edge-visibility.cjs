/* True rendered guardian bodies and health labels must not pop at bottom edge.
 * Compare optimized culling against the exact same native renderer with only
 * its bottom-body cull disabled. Warnings drawn before cull stay unchanged. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),uncull='qa-unculled',out=process.argv[2]||'/tmp/gb101-guardian-edge';
function readQA(dir,f){let s=fs.readFileSync(path.join(root,f),'utf8');if(dir===uncull&&f==='src/renderer.js'){const q='if(x<-90||x>W+90||y<-90||y>H+(e.big?100:65))continue;';const next='if(x<-90||x>W+90||y<-90||y>H+(e.big?Math.max(100,BossArtV2.labelHeight(e)+24):65))continue;';A(s.includes(q)||s.includes(next));s=s.replace(s.includes(q)?q:next,'if(x<-90||x>W+90||y<-90)continue;');}return s;}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,')
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','readQA',h+';return load;')(require,__dirname,readQA),hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
const view=process.env.QA_WIDTH==='844'?[844,390]:[390,844],apps=[load(root,view),load(uncull,view)],report=[];
for(let m=0;m<8;m++){
 for(const a of apps){a.resetSeed();a.run(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=20000;p.x=p.y=0;time=1800;anim=1800;enemies=[];var edgeG=spawnFinalGuardian();if(!edgeG)throw Error('real final guardian missing');edgeG.hp=edgeG.max*.9;edgeG.phase=1;edgeG.x=p.x;edgeG.y=p.y+(H/2+106)/.72;var edgeState=()=>JSON.stringify({p,edgeG,save,kills,gold,time});`);}
 const states=apps.map(a=>a.run('edgeState()'));A.equal(states[0],states[1]);
 for(const a of apps){a.run('render()');A.equal(a.run('edgeState()'),states[0]);}
 A.equal(hash(apps[0].nativeGame),hash(apps[1].nativeGame),'bottom-edge native pixels match no-body-culling reference map '+m+' '+view);
 if(m===7){const c=createCanvas(view[0]*2,160),g=c.getContext('2d');g.fillStyle='#24232b';g.fillRect(0,0,c.width,c.height);g.fillStyle='#eee1cb';g.font='13px sans-serif';g.fillText('optimized actual',8,16);g.fillText('unculled reference',view[0]+8,16);for(let i=0;i<2;i++)g.drawImage(apps[i].nativeGame,0,view[1]-136,view[0],136,i*view[0],24,view[0],136);fs.writeFileSync(out+'-'+view[0]+'.png',c.toBuffer('image/png'));}
 // Once fully outside, source cull must still avoid native body work. Reference
 // still invokes body renderer, but native pixels remain identical.
 for(const a of apps)a.run('var farG={...edgeG,x:p.x,y:p.y+(H/2+220)/.72};edgeG.dead=true;enemies=[farG];guardianRun.enemy=farG;boss=farG;render()');
 A(!apps[0].run('BossArtV2.deathSnapshot(farG)'));A.equal(hash(apps[0].nativeGame),hash(apps[1].nativeGame));
 report.push({map:m,edgeNativeExact:true,farCulled:true});
}
console.log(JSON.stringify({view,report,physicalIPhone:false},null,2));
