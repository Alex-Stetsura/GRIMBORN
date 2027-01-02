/* Exact before/after on the actual native bestiary UI and world. Fixtures only. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||''),out=path.resolve(process.argv[3]||'/tmp/grimborn-bestiary-portraits'),width=Number(process.env.QA_WIDTH)||390,dims=width===390?[390,844]:[844,390];
A(fs.existsSync(path.join(before,'index.html')),'exact baseline required');fs.mkdirSync(out,{recursive:true});
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),apps=[load(before,dims),load(root,dims)];
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const snapshots=a=>a.run('JSON.stringify({save,state,map,hero,p,time,anim,enemies,kills,gold})'),cached=a=>a.run('JSON.stringify([MobArtV2.cacheSize(),BossArtV2.cacheSize(),LateSpeciesArt.cacheSize()])');
const originalHTML=a=>a.get('panel').innerHTML,strip=h=>h.replace(/<div class="bestiary-observed"><span class="bestiary-portrait" aria-hidden="true" data-enemy-id="\d+" style="--face-x:-?\d+px;--face-y:-?\d+px"><\/span>(<div>[\s\S]*?<\/div>)<\/div>/g,'$1');
const portraitRegex=/<span class="bestiary-portrait" aria-hidden="true" data-enemy-id="(\d+)" style="--face-x:(-?\d+)px;--face-y:(-?\d+)px"><\/span>/g;
const cases=[{paid:false,kills:{0:7,1:3}},{paid:true,kills:{}},{paid:true,kills:{0:4,6:1,12:1,20:2,60:3,59:1}},{paid:true,kills:apps[1].run('Object.fromEntries([...Array.from({length:8},(_,i)=>i),...Object.keys(MapEnemyNames).map(Number)].map(i=>[i,i+1]))')}];
let panels=0,world=0;const actualCounts=[];
for(const setup of cases){
 for(let m=0;m<8;m++){
  const got=[];for(const a of apps){a.run(`main();map=${m};save.bestiary=${setup.paid};save.bestiaryKills=${JSON.stringify(setup.kills)}`);const s=snapshots(a),c=cached(a);a.run('var savedRandom=Math.random;Math.random=()=>{throw Error("bestiary consumed game RNG")};try{bestiary()}finally{Math.random=savedRandom}') ;A.equal(snapshots(a),s,'read-only bestiary state');A.equal(cached(a),c,'no decoding native art cache from menu');got.push(originalHTML(a));}
  A.equal(got[0],strip(got[1]),'exact old notes, names, count, grouping, dossier, and markup apart from known portrait wrapper');
  const marks=[...got[1].matchAll(portraitRegex)],ids=marks.map(row=>Number(row[1]));
  A.deepEqual(ids.slice().sort((a,b)=>a-b),Object.keys(setup.paid?setup.kills:{}).map(Number).sort((a,b)=>a-b));A.equal(ids.length,new Set(ids).size);
  for(const [_,id,x,y] of marks){A.equal(Number(x),-48*(Number(id)%8)||0);A.equal(Number(y),-48*Math.floor(Number(id)/8)||0);}
  if(setup.paid)A.equal((got[1].match(/class="bestiary-entry"/g)||[]).length,60);
  if(!setup.paid)A(got[1].includes('БЕСТИАРИЙ ЗАКРЫТ'));
  A.equal(snapshots(apps[0]),snapshots(apps[1]));panels++;actualCounts.push(ids.length);
  if(m===0||m===1){const name=(setup.paid?'paid':'locked')+'-'+ids.length;fs.writeFileSync(path.join(out,`${width}-${m}-${name}-before.html`),got[0]);fs.writeFileSync(path.join(out,`${width}-${m}-${name}-after.html`),got[1]);}
 }
}
// After entering/leaving the actual bestiary, run native controlled engine
// frames on Forest, Cave, and two later maps. The renderer is untouched.
const samples=[[0,[0,2,3,6]],[1,[8,9,13,16]],[2,[10,43,44,60]],[7,[37,38,53,59]]];
for(const [m,ids] of samples){for(const a of apps){a.resetSeed();a.run(`main();save.campaign.unlocked.fill(true);map=${m};hero=2;start({cinematic:false});gameSettings.graphics='high';gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.x=p.y=0;p.need=1e9;p.cool=1e9;spawnCD=nextBoss=9999;anim=time=0;enemies=${JSON.stringify(ids.map((type,i)=>({type,x:(i-1.5)*43,y:-55,hp:1000,max:1000,big:false,dead:false,speed:0,inv:0,hit:0,attackAnim:0,bladeCD:999})))}`)}
 for(let i=0;i<3;i++){for(const a of apps)a.run('anim+=.017;render()');A.equal(snapshots(apps[0]),snapshots(apps[1]));A.equal(sha(px(apps[0].nativeGame)),sha(px(apps[1].nativeGame)),'actual native gameplay frame exact');world++;}
 fs.writeFileSync(path.join(out,`${width}-map${m}-world.png`),apps[1].nativeGame.toBuffer('image/png'));
}
fs.writeFileSync(path.join(out,`results-${width}.json`),JSON.stringify({dims,panels,actualCounts,world},null,2));
console.log('PASS',dims.join('x'),panels,'actual panels (closed, empty, mixed, all), exact old entries and state,',world,'exact native world frames.');
